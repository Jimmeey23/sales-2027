import crypto from 'node:crypto';
import { db } from '../db.js';
import { currentScenario } from '../lib/targetScenarios.js';
import { POPUP_PARENT } from '../lib/plan2027.js';
import { UNIT_GROUPS, targetBreakdown } from '../lib/targetBreakdown.js';
import { bodyError } from '../http.js';
import type { Express } from 'express';

/* The shareable offers board (/offers-board/<key>) opens without signing in. It is read-only and
   guarded by a signed key, like the calendar feed: the key is an HMAC of the year, so it can't be
   guessed, and rotating CALENDAR_SECRET (or MEMBER_HASH_SALT) revokes every shared link. Internal
   notes are never included; nothing here can change data. */

const SECRET = process.env.CALENDAR_SECRET || process.env.MEMBER_HASH_SALT || 'p57-calendar-feed';
export const boardKey = (year: number) =>
  crypto.createHmac('sha256', SECRET).update(`offers-board:${year}`).digest('base64url').slice(0, 24);
const valid = (year: number, key: unknown) => {
  const want = Buffer.from(boardKey(year));
  const got = Buffer.from(String(key || ''));
  return got.length === want.length && crypto.timingSafeEqual(got, want);
};
const LOCATIONS = ['Kemps Corner', 'Bandra', 'Kenkere House', POPUP_PARENT];

export function registerPublicBoardRoutes(app: Express) {
  app.get('/api/public/offers-board', (req, res) => {
    const year = Number(req.query.year || 2027);
    if (!Number.isInteger(year) || year < 2020 || year > 2100) throw bodyError('Invalid planning year.');
    if (!valid(year, req.query.key)) throw bodyError('This link is not valid. Ask for a new one.', 403);
    const offers = (
      db
        .prepare(
          `SELECT o.id, o.name, o.month, o.year, o.headline, o.benefit, o.objective, o.audience, o.rationale,
             o.redemption_conditions, o.mechanics, o.expected_asp, o.expected_revenue, o.target_purchases,
             o.effective_discount, o.plan_slot, o.plan_tags, o.validity_start, o.validity_end, s.name AS studio
           FROM offers o JOIN studios s ON s.id = o.studio_id
           WHERE o.year = ? AND o.month IS NOT NULL AND s.name IN (${LOCATIONS.map(() => '?').join(',')})`,
        )
        .all(year, ...LOCATIONS) as any[]
    ).map(o => {
      let mechanics: any = {};
      try {
        mechanics = JSON.parse(o.mechanics || '{}');
      } catch {}
      return { ...o, mechanics };
    });
    const ids = LOCATIONS.map(n => (db.prepare('SELECT id FROM studios WHERE name=?').get(n) as any)?.id).filter(
      Boolean,
    ) as number[];
    const breakdown = {
      year,
      scenario: currentScenario(),
      unitGroups: UNIT_GROUPS,
      locations: ids.map(sid => targetBreakdown(sid, year)).filter(Boolean),
    };
    const kc = ids[0];
    const themes = Object.fromEntries(
      (db.prepare('SELECT month, theme FROM monthly_plans WHERE studio_id=? AND year=?').all(kc, year) as any[])
        .filter(r => r.theme)
        .map(r => [r.month, r.theme]),
    );
    res.setHeader('Cache-Control', 'private, max-age=60');
    res.json({ year, offers, breakdown, themes });
  });
}

/** Signed-in route: the shareable link for a year. */
export function registerBoardLinkRoute(app: Express) {
  app.get('/api/offers-board/share-link', (req, res) => {
    const year = Number(req.query.year || 2027);
    const origin = `${req.headers['x-forwarded-proto'] || req.protocol}://${req.headers['x-forwarded-host'] || req.get('host')}`;
    res.json({ year, key: boardKey(year), url: `${origin}/offers-board/${boardKey(year)}` });
  });
}
