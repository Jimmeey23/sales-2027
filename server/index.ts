import { planSeedEnabled } from './lib/seedPolicy.js';
import express from 'express';
import compression from 'compression';
import { jsonRequestBody } from './lib/requestBody.js';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import path from 'node:path';
import { db, initSchema } from './db.js';
import { authenticate, requireAuth } from './lib/auth.js';
import { ensureCommercialSeed } from './lib/commercialSeed.js';
import { ensureBaselineData, ensureHistoricalCohorts } from './lib/historicalBaseline.js';
import { enforceSharedCredentialPolicy } from './lib/sharedCredentials.js';
import { recalculateSegments } from './lib/segments.js';
import { syncBreakdownFunnels } from './lib/targetBreakdown.js';
import { flushOutbox, pullRemoteChanges, startSupabaseSync } from './lib/supabaseSync.js';
import registerAuthRoutes from './routes/auth.js';
import registerWorkspaceRoutes from './routes/workspace.js';
import registerTargetsRoutes from './routes/targets.js';
import registerOffersRoutes from './routes/offers.js';
import registerCopilotRoutes from './routes/copilot.js';
import registerStudioAiRoutes from './routes/studioAi.js';
import registerStudioPlansRoutes from './routes/studioPlans.js';
import registerCampaignsRoutes from './routes/campaigns.js';
import registerImportsRoutes from './routes/imports.js';
import registerReportsRoutes from './routes/reports.js';
import registerAdminRoutes from './routes/admin.js';
import registerCalendarRoutes, { registerPublicCalendarRoutes } from './routes/calendar.js';
import { registerPublicBoardRoutes, registerBoardLinkRoute } from './routes/publicBoard.js';
import registerCrmCalendarRoutes, { registerPublicCrmCalendarRoutes } from './routes/crmCalendar.js';
import registerPlanBundleRoutes from './routes/planBundle.js';
import registerPlanExportRoutes from './routes/planExport.js';
import registerOfferImportRoutes from './routes/offerImport.js';
import registerPlanImportRoutes from './routes/planImport.js';
import registerPackInsightsRoutes from './routes/packInsights.js';
import { clearJsonCache } from './lib/httpCache.js';
import { ensureProvisionedAdmins } from './lib/provisionedAdmins.js';
initSchema();
if (process.env.NODE_ENV === 'production') {
  if (process.env.DIRECT_WORKSPACE === 'true')
    throw new Error(
      'Refusing production startup with DIRECT_WORKSPACE=true; this grants every visitor administrator access.',
    );
  // A production database must never serve an account that accepts the published
  // demonstration password. Rather than refuse to start and strand the operator, the
  // affected accounts are re-keyed before anything is served (see lib/sharedCredentials).
  enforceSharedCredentialPolicy();
}
ensureBaselineData();
ensureProvisionedAdmins();
if (planSeedEnabled()) ensureCommercialSeed();
// Keep stored funnel volumes in step with the one target per location (see lib/targetBreakdown).
if (planSeedEnabled()) syncBreakdownFunnels(2027);
// Load planning data from Supabase (or migrate it there on first run) before serving requests.
// Called once per process: by server/main.ts locally and by api/index.ts on Vercel.
let initialising: Promise<void> | null = null;
export function initApp() {
  return (initialising ||= startSupabaseSync().then(counts => {
    if (counts) {
      console.log(
        'Supabase sync ready:',
        Object.entries(counts)
          .map(([t, c]) => `${t} ${c.action} ${c.local}`)
          .join(' · '),
      );
      // Supabase syncs planning tables only; ensure local historical cohorts & lifecycle segments remain populated.
      const adminId =
        Number(
          (db.prepare("SELECT id FROM users WHERE role='administrator' AND active=1 ORDER BY id LIMIT 1").get() as any)
            ?.id || 0,
        ) || null;
      if (planSeedEnabled()) ensureHistoricalCohorts(adminId);
      if (planSeedEnabled()) syncBreakdownFunnels(2027);
      if (Number((db.prepare('SELECT COUNT(*) n FROM segment_snapshots').get() as any)?.n || 0) === 0) {
        recalculateSegments();
      }
      // Remote users replaced the local table: re-assert the named administrators.
      ensureProvisionedAdmins();
      // Reads were served from the pre-sync file while this ran; drop what they cached.
      clearJsonCache();
    }
  }));
}
const app = express();
const port = Number(process.env.PORT || 3001);
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  next();
});
// JSON planning payloads compress about 8:1 (a year of offers is ~1 MB of mostly repeated
// keys and copy). This is the single biggest transfer win on a slow connection.
app.use(compression({ threshold: 1024 }));
app.use(jsonRequestBody);
app.use(cookieParser());
// Serverless (Vercel): several short-lived instances share Supabase. Each request first applies
// changes made elsewhere, and a write only answers once its changes are safely in Supabase.
// Locally the pull runs on the sync timer instead (see startSupabaseSync), so requests skip the round trip.
// Requests that arrive while the startup sync runs wait for it (a failed sync still lets them through).
// Locally only writes wait: reads answer from the SQLite file at once, and the reload swaps each table
// in one synchronous transaction, so a read never sees a half-loaded table.
app.use('/api', (req, _res, next) => {
  if (!process.env.VERCEL && (req.method === 'GET' || req.method === 'HEAD')) return next();
  (initialising || Promise.resolve()).then(
    () => next(),
    () => next(),
  );
});
if (process.env.DATABASE_URL && process.env.VERCEL)
  app.use((req, res, next) => {
    if (process.env.VERCEL && req.method !== 'GET') {
      const end = res.end.bind(res);
      (res as any).end = (...args: any[]) => {
        flushOutbox()
          .catch(() => false)
          .then(saved => {
            // The write only lives in this instance's SQLite copy; don't report success for it.
            if (!saved && !res.headersSent && res.statusCode < 400) {
              res.statusCode = 503;
              for (const h of ['Content-Length', 'ETag']) res.removeHeader(h);
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.setHeader('Retry-After', '5');
              return end(
                JSON.stringify({ error: 'Your change could not be saved to the database. Please try again.' }),
              );
            }
            end(...args);
          });
        return res;
      };
    }
    pullRemoteChanges().then(() => next(), next);
  });
app.use(authenticate);

app.get('/api/health', (_req, res) => res.json({ ok: true, database: true, time: new Date().toISOString() }));
registerAuthRoutes(app);
// A calendar feed is opened from a phone by scanning a QR, so it cannot carry a session.
// It is guarded by a signed token instead and serves campaign dates only.
registerPublicCalendarRoutes(app);
registerPublicCrmCalendarRoutes(app);
// The shared offers board opens without signing in: read-only, guarded by a signed key.
registerPublicBoardRoutes(app);
app.use('/api', requireAuth);
// Any write makes the cached reads stale; dropping them here keeps every GET honest.
app.use('/api', (req, _res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') clearJsonCache();
  next();
});
registerWorkspaceRoutes(app);
registerBoardLinkRoute(app);
registerTargetsRoutes(app);
registerOffersRoutes(app);
registerCopilotRoutes(app);
registerStudioAiRoutes(app);
registerStudioPlansRoutes(app);
registerCampaignsRoutes(app);
registerImportsRoutes(app);
registerReportsRoutes(app);
registerAdminRoutes(app);
registerCalendarRoutes(app);
registerCrmCalendarRoutes(app);
registerPlanBundleRoutes(app);
registerPlanExportRoutes(app);
registerOfferImportRoutes(app);
registerPlanImportRoutes(app);
registerPackInsightsRoutes(app);

app.use('/api', (req, res) => res.status(404).json({ error: `API route not found: ${req.method} ${req.path}` }));
app.use((error: any, _req: any, res: any, _next: any) => {
  console.error(error);
  const status = error.status || (error instanceof multer.MulterError ? 400 : 500);
  res
    .status(status)
    .json({ error: error.message || 'Unexpected server error.', code: error.code, conflicts: error.conflicts });
});
if (process.env.NODE_ENV === 'production') {
  const dist = path.resolve('dist');
  // Vite fingerprints every file under /assets, so those can be cached forever; index.html
  // must always be revalidated or a deploy strands browsers on the old bundle.
  app.use(
    express.static(dist, {
      setHeaders: (res, filePath) => {
        if (filePath.includes(`${path.sep}assets${path.sep}`))
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        else if (filePath.endsWith('index.html')) res.setHeader('Cache-Control', 'no-cache');
      },
    }),
  );
  app.use((req, res, next) =>
    req.method === 'GET' && !req.path.startsWith('/api') ? res.sendFile(path.join(dist, 'index.html')) : next(),
  );
}
export { app, port };
export default app;
