import crypto from 'node:crypto';
import { db } from '../db.js';
import { currentScenario } from '../lib/targetScenarios.js';
import { POPUP_PARENT } from '../lib/plan2027.js';
import { UNIT_GROUPS, targetBreakdown } from '../lib/targetBreakdown.js';
import { bodyError } from '../http.js';
import type { Express } from 'express';
import { REQUIREMENTS_2027 } from '../../src/data/activationRequirements2027.js';
import { parseWhen, daysIn } from '../../src/lib/whenParse.js';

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
  registerPublicBoardCalendar(app);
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

/* ---------- Calendar feed of the board: every offer and activation as all-day events ---------- */

const CORE = ['Kemps Corner', 'Bandra', 'Kenkere House'];
const icsEscape = (s: unknown) =>
  String(s ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, ';');
const fold = (line: string) => {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    out.push(rest.slice(0, 74));
    rest = ' ' + rest.slice(74);
  }
  out.push(rest);
  return out.join('\r\n');
};
const ymd = (s: string) => s.replace(/-/g, '');
const nextDay = (s: string) => {
  const d = new Date(`${s}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};
const pad2 = (n: number) => String(n).padStart(2, '0');

export function boardCalendar(year: number, loc: string | null) {
  const rows = db
    .prepare(
      `SELECT o.name, o.month, o.headline, o.mechanics, o.validity_start, o.validity_end, s.name AS studio
       FROM offers o JOIN studios s ON s.id = o.studio_id
       WHERE o.year = ? AND o.month IS NOT NULL AND s.name IN (${LOCATIONS.map(() => '?').join(',')})`,
    )
    .all(year, ...LOCATIONS) as any[];
  const groups = new Map<
    string,
    {
      name: string;
      month: number;
      start: string;
      end: string;
      simple: string;
      alt: string;
      when: string;
      studios: string[];
    }
  >();
  for (const r of rows) {
    if (loc && r.studio !== loc) continue;
    const key = `${r.month}|${r.name}`;
    let m: any = {};
    try {
      m = JSON.parse(r.mechanics || '{}');
    } catch {}
    const g = groups.get(key) || {
      name: r.name,
      month: r.month,
      start: r.validity_start || `${year}-${pad2(r.month)}-01`,
      end: r.validity_end || `${year}-${pad2(r.month)}-${pad2(daysIn(year, r.month))}`,
      simple: m.simple || r.headline || '',
      alt: m.altName || '',
      when: m.when || '',
      studios: [] as string[],
    };
    g.studios.push(r.studio);
    groups.set(key, g);
  }
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d+Z$/, 'Z');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Physique 57 India//2027 Offers Board//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsEscape(`P57 ${year} offers & activations${loc ? ` · ${loc}` : ''}`)}`,
    'X-WR-TIMEZONE:Asia/Kolkata',
    'REFRESH-INTERVAL;VALUE=DURATION:PT12H',
    'X-PUBLISHED-TTL:PT12H',
  ];
  const ev = (uid: string, start: string, end: string, summary: string, desc: string, cat: string) =>
    lines.push(
      'BEGIN:VEVENT',
      `UID:${uid}@offers-board.p57`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(start)}`,
      `DTEND;VALUE=DATE:${ymd(nextDay(end))}`,
      fold(`SUMMARY:${icsEscape(summary)}`),
      fold(`DESCRIPTION:${icsEscape(desc)}`),
      `CATEGORIES:${cat}`,
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
    );
  for (const g of groups.values()) {
    const where = g.studios.length >= 4 ? 'All four locations' : g.studios.join(', ');
    ev(
      `offer-${year}-${g.month}-${g.name.replace(/[^A-Za-z0-9]+/g, '-').toLowerCase()}${loc ? `-${loc.replace(/\W+/g, '').toLowerCase()}` : ''}`,
      g.start,
      g.end,
      `Offer: ${g.name}`,
      [g.alt && `Team name: ${g.alt}`, g.simple, g.when && `When: ${g.when}`, `Where: ${where}`]
        .filter(Boolean)
        .join('\n'),
      'Offer',
    );
  }
  for (const p of REQUIREMENTS_2027) {
    for (const a of p.activations) {
      const applies = !loc || !a.studios || (a.studios === 'core' ? CORE.includes(loc) : a.studios.includes(loc));
      if (!applies) continue;
      const r = parseWhen(a.when, p.month, year) || [1, daysIn(year, p.month)];
      ev(
        `act-${year}-${p.month}-${a.name.replace(/[^A-Za-z0-9]+/g, '-').toLowerCase()}`,
        `${year}-${pad2(p.month)}-${pad2(r[0])}`,
        `${year}-${pad2(p.month)}-${pad2(r[1])}`,
        `Activation: ${a.name}`,
        `${a.what}\nWhen: ${a.when}\nTheme: ${p.theme}`,
        'Activation',
      );
    }
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

export function registerPublicBoardCalendar(app: Express) {
  app.get('/api/public/offers-board.ics', (req, res) => {
    const year = Number(req.query.year || 2027);
    if (!Number.isInteger(year) || year < 2020 || year > 2100) throw bodyError('Invalid planning year.');
    if (!valid(year, req.query.key)) throw bodyError('This calendar link is not valid.', 403);
    const loc = typeof req.query.loc === 'string' && LOCATIONS.includes(req.query.loc) ? req.query.loc : null;
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `inline; filename="p57-offers-${year}${loc ? '-' + loc.replace(/\W+/g, '-').toLowerCase() : ''}.ics"`,
    );
    res.setHeader('Cache-Control', 'public, max-age=900');
    res.send(boardCalendar(year, loc));
  });
}
