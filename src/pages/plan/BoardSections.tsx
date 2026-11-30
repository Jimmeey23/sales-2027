import React from 'react';
import { Check, Code2 } from 'lucide-react';
import { api } from '../../api';
import { useLoad } from '../../hooks';
import { REQUIREMENTS_2027, type ReqItem } from '../../data/activationRequirements2027';
import { copyEmail, type EmailDoc } from '../../lib/emailCopy';
import { crmPlan, touchesPerPerson, AUDIENCE_LABEL, type CrmSend } from '../../lib/crmPlan';
import { daysIn } from '../../lib/whenParse';

/* Planning views of the shareable offers page: the sales-target breakdown and the month-wise
   operational and collateral requirements. Every block can be copied as an HTML email, written
   as Jimmeey's note to the team. */

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const STUDIOS = ['Kemps Corner', 'Bandra', 'Kenkere House', 'Pop-up'];
const CORE = ['Kemps Corner', 'Bandra', 'Kenkere House'];
const SHORT: Record<string, string> = { 'Kemps Corner': 'KC', Bandra: 'BA', 'Kenkere House': 'KH', 'Pop-up': 'PU' };
export const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
export const lakh = (n: number) => `₹${(n / 1e5).toLocaleString('en-IN', { maximumFractionDigits: 1 })}L`;
export const crore = (n: number) => `₹${(n / 1e7).toFixed(2)} Cr`;
export const int = (n: number) => Math.round(n).toLocaleString('en-IN');
export const pct = (n: number | null | undefined, d = 0) =>
  n == null || !Number.isFinite(n) ? '—' : `${(n * 100).toFixed(d)}%`;
export const growth = (n: number | null | undefined) =>
  n == null || !Number.isFinite(n) ? '—' : `${n >= 0 ? '+' : ''}${(n * 100).toFixed(0)}%`;

export interface BoardGroup {
  key: string;
  month: number;
  name: string;
  alt: string;
  kind: string;
  simple: string;
  when: string;
  rows: { studio: string; price: number; buyers: number; revenue: number; discount: number }[];
  start?: string | null;
  end?: string | null;
  audience?: string;
}

export function CopyEmailButton({
  build,
  label = 'Copy email HTML',
  toast,
}: {
  build: () => EmailDoc;
  label?: string;
  toast: (m: string, k?: any) => void;
}) {
  const [done, setDone] = React.useState(false);
  return (
    <button
      type="button"
      className="po-btn is-ghost po-copymail"
      title="Copies the email as HTML code with inline styles"
      onClick={async e => {
        e.stopPropagation();
        const ok = await copyEmail(build());
        if (ok) {
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        } else toast('Copy failed: your browser blocked clipboard access.', 'error');
      }}
    >
      {done ? <Check size={14} /> : <Code2 size={14} />} {done ? 'HTML copied' : label}
    </button>
  );
}

/* ---------------- Target breakdown data ---------------- */
type UnitKey = 'm1' | 'm3' | 'm6' | 'annual' | 'packs' | 'singles' | 'intro' | 'privates';
export interface BMonth {
  month: number;
  target: number;
  lastYear: number;
  growth: number | null;
  newRevenue: number;
  existingRevenue: number;
  newPaying: number;
  firstVisits: number;
  leads: number;
  existingPaying: number;
  totalPaying: number;
  avgSpend: number;
  leadsPerWeek: number;
  retailRevenue: number;
  units: Record<UnitKey, number>;
}
export interface BLocation {
  studio: { id: number; name: string };
  assumptions: any;
  venues: Array<{ studio: { name: string } }>;
  months: BMonth[];
  total: BMonth;
}
export interface BResponse {
  scenario: string;
  unitGroups: Array<{ key: UnitKey; label: string }>;
  locations: BLocation[];
}
const SUM_KEYS: (keyof BMonth)[] = [
  'target',
  'lastYear',
  'newRevenue',
  'existingRevenue',
  'newPaying',
  'firstVisits',
  'leads',
  'existingPaying',
  'totalPaying',
  'leadsPerWeek',
  'retailRevenue',
];
function addM(a: BMonth, b: BMonth): BMonth {
  const o: any = { ...a, units: { ...a.units } };
  for (const k of SUM_KEYS) o[k] = (a as any)[k] + (b as any)[k];
  for (const k of Object.keys(o.units) as UnitKey[]) o.units[k] = (a.units[k] || 0) + (b.units[k] || 0);
  o.growth = o.lastYear > 0 ? o.target / o.lastYear - 1 : null;
  o.avgSpend = o.totalPaying ? o.target / o.totalPaying : 0;
  return o;
}
function combined(locs: BLocation[]): BLocation {
  return {
    studio: { id: 0, name: 'All locations' },
    assumptions: null,
    venues: [],
    months: Array.from({ length: 12 }, (_, i) =>
      locs.slice(1).reduce((s, l) => addM(s, l.months[i]), locs[0].months[i]),
    ),
    total: locs.slice(1).reduce((s, l) => addM(s, l.total), locs[0].total),
  };
}
/** Supplied by the public, read-only board: the data arrives in one signed request instead of the API. */
export const PublicBoardContext = React.createContext<{ offers: any[]; breakdown: BResponse; key?: string } | null>(
  null,
);
export function useBreakdown(year: number) {
  const pub = React.useContext(PublicBoardContext);
  const live = useLoad<BResponse>(
    () => (pub ? Promise.resolve(pub.breakdown) : api(`/targets/breakdown?year=${year}`)),
    [year, pub],
  );
  return pub ? { ...live, data: pub.breakdown, loading: false, error: null } : live;
}
/** The breakdown for one location, or all four combined. */
export function scopeBreakdown(data: BResponse | null, loc?: string): BLocation | null {
  if (!data) return null;
  const locs = data.locations.filter(l => STUDIOS.includes(l.studio.name));
  if (!locs.length) return null;
  if (loc) return locs.find(l => l.studio.name === loc) || null;
  return combined(locs);
}

const TARGET_HEAD = [
  'Month',
  'Target',
  'Last year',
  'Growth',
  'New-client revenue',
  'Existing revenue',
  'Leads',
  'Leads / week',
  'Trials',
  'New buyers',
  'Existing paying',
  'Total paying',
  'Avg spend',
];
const targetRow = (m: BMonth, label: string) => [
  label,
  lakh(m.target),
  lakh(m.lastYear),
  growth(m.growth),
  lakh(m.newRevenue),
  lakh(m.existingRevenue),
  int(m.leads),
  int(m.leadsPerWeek),
  int(m.firstVisits),
  int(m.newPaying),
  int(m.existingPaying),
  int(m.totalPaying),
  inr(m.avgSpend),
];
const CONVERSION_NOTE =
  'Conversion rates are planning assumptions based on each studio’s last twelve months. We will check leads, trials and conversions against them every month in 2027.';

function locationEmail(l: BLocation, units: BResponse['unitGroups'], year: number): EmailDoc {
  const t = l.total;
  const best = [...l.months].sort((a, b) => b.target - a.target)[0];
  return {
    subject: `${l.studio.name}: ${year} sales targets`,
    preheader: `${crore(t.target)} for the year, ${growth(t.growth)} on last year.`,
    eyebrow: `${year} sales targets · ${l.studio.name}`,
    title: `${l.studio.name}: ${crore(t.target)} for ${year}`,
    opening: [
      `Here is the ${year} plan for ${l.studio.name}: ${crore(t.target)} for the year, ${growth(t.growth)} on last year. I have worked every month back from the target, so you can see exactly how much has to come from new clients, how much from renewals and existing members, and how many leads, trials and buyers it takes.`,
      `${MONTHS[best.month - 1]} is our biggest month at ${lakh(best.target)}. Please go through the month-by-month numbers and the units we need to sell, and tell me now if anything doesn't match what you see on the floor.`,
    ],
    stats: [
      ['Target', crore(t.target)],
      ['New clients', lakh(t.newRevenue)],
      ['Existing clients', lakh(t.existingRevenue)],
      ['New buyers', int(t.newPaying)],
    ],
    sections: [
      {
        heading: 'The funnel we need',
        callout: `${int(t.leads)} leads → ${int(t.firstVisits)} trials → ${int(t.newPaying)} new buyers`,
        pairs: [
          ['Lead to trial', pct(t.leads ? t.firstVisits / t.leads : 0)],
          ['Trial to buyer', pct(t.firstVisits ? t.newPaying / t.firstVisits : 0)],
          ['Average monthly paying clients', int(t.totalPaying / 12)],
        ],
      },
      {
        heading: 'Month by month',
        table: {
          head: TARGET_HEAD,
          rows: l.months.map(m => targetRow(m, MONTHS[m.month - 1].slice(0, 3))),
          foot: targetRow(t, 'Total'),
          numeric: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        },
      },
      {
        heading: 'Units to sell',
        table: {
          head: ['Month', ...units.map(u => u.label)],
          rows: l.months.map(m => [MONTHS[m.month - 1].slice(0, 3), ...units.map(u => int(m.units[u.key] || 0))]),
          foot: ['Total', ...units.map(u => int(t.units[u.key] || 0))],
          numeric: units.map((_, i) => i + 1),
        },
      },
    ],
    closing: [
      'Every trial has to be logged and followed up within 48 hours. That is the one habit that decides whether these numbers happen.',
    ],
    footnote: CONVERSION_NOTE,
  };
}

function allLocationsEmail(data: BResponse, year: number): EmailDoc {
  const locs = data.locations.filter(l => STUDIOS.includes(l.studio.name));
  const all = combined(locs);
  const t = all.total;
  return {
    subject: `${year} sales targets: ${crore(t.target)} across our four studios`,
    preheader: `Targets, funnel and monthly numbers for every location.`,
    eyebrow: `${year} sales targets · All locations`,
    title: `${year}: ${crore(t.target)} across four studios`,
    opening: [
      `Sharing our ${year} targets for all four locations. Every number below is worked back from the target: what has to come from new clients, what has to come from renewals and existing members, and how many leads, trials and buyers each month needs.`,
      'Please go through your own location first, then the monthly split. If something looks off, flag it this week so we can fix it before the year starts, not halfway through.',
    ],
    stats: [
      [`${year} target`, crore(t.target)],
      ['vs last year', growth(t.growth)],
      ['New buyers', int(t.newPaying)],
      ['Leads needed', int(t.leads)],
    ],
    sections: [
      {
        heading: 'By location',
        table: {
          head: [
            'Location',
            'Target',
            'Last year',
            'Growth',
            'New clients',
            'Existing',
            'Leads',
            'Trials',
            'New buyers',
          ],
          rows: locs.map(l => [
            l.studio.name,
            crore(l.total.target),
            crore(l.total.lastYear),
            growth(l.total.growth),
            lakh(l.total.newRevenue),
            lakh(l.total.existingRevenue),
            int(l.total.leads),
            int(l.total.firstVisits),
            int(l.total.newPaying),
          ]),
          foot: [
            'Total',
            crore(t.target),
            crore(t.lastYear),
            growth(t.growth),
            lakh(t.newRevenue),
            lakh(t.existingRevenue),
            int(t.leads),
            int(t.firstVisits),
            int(t.newPaying),
          ],
          numeric: [1, 2, 3, 4, 5, 6, 7, 8],
        },
      },
      {
        heading: 'Monthly targets by location',
        table: {
          head: ['Month', ...locs.map(l => SHORT[l.studio.name]), 'Total', 'Leads', 'Trials', 'Buyers'],
          rows: all.months.map((m, i) => [
            MONTHS[i].slice(0, 3),
            ...locs.map(l => lakh(l.months[i].target)),
            lakh(m.target),
            int(m.leads),
            int(m.firstVisits),
            int(m.newPaying),
          ]),
          foot: [
            'Total',
            ...locs.map(l => lakh(l.total.target)),
            lakh(t.target),
            int(t.leads),
            int(t.firstVisits),
            int(t.newPaying),
          ],
          numeric: Array.from({ length: locs.length + 4 }, (_, i) => i + 1),
        },
      },
    ],
    closing: [
      'Studio managers: I will send each of you your own month-by-month sheet separately. Let’s make April our first ₹1 Cr month.',
    ],
    footnote: CONVERSION_NOTE,
  };
}

export function TargetsView({
  year,
  loc,
  month,
  toast,
}: {
  year: number;
  loc?: string;
  month: number | null;
  toast: (m: string, k?: any) => void;
}) {
  const { data, loading, error } = useBreakdown(year);
  const [pick, setPick] = React.useState<string>('all');
  if (loading && !data) return <p className="po-empty">Loading the target breakdown…</p>;
  if (error || !data)
    return <p className="po-empty">Could not load the target breakdown{error ? `: ${error}` : ''}.</p>;
  const locs = data.locations.filter(l => STUDIOS.includes(l.studio.name));
  const all = combined(locs);
  const sel = loc || pick;
  const current = sel === 'all' ? all : locs.find(l => l.studio.name === sel) || all;
  const t = current.total;
  const peak = Math.max(...current.months.map(m => Math.max(m.target, m.lastYear)));
  return (
    <div className="po-targets">
      <div className="po-sectionbar">
        {!loc && (
          <nav className="po-seg" aria-label="Location">
            {['all', ...STUDIOS].map(s => (
              <button key={s} type="button" aria-pressed={sel === s} onClick={() => setPick(s)}>
                {s === 'all' ? 'All locations' : s}
              </button>
            ))}
          </nav>
        )}
        <span className="po-scen">{data.scenario === 'stretch' ? 'Stretch' : 'Standard'} targets</span>
        <div className="po-sectionbar-right">
          <CopyEmailButton toast={toast} label="Email: all locations" build={() => allLocationsEmail(data, year)} />
          {current !== all && (
            <CopyEmailButton
              toast={toast}
              label={`Email: ${current.studio.name}`}
              build={() => locationEmail(current, data.unitGroups, year)}
            />
          )}
        </div>
      </div>

      <div className="po-kpis">
        <div className="po-kpi is-hero">
          <span>{year} target</span>
          <b>{crore(t.target)}</b>
          <small>
            {growth(t.growth)} on {crore(t.lastYear)} last year
          </small>
        </div>
        <div className="po-kpi">
          <span>New clients</span>
          <b>{lakh(t.newRevenue)}</b>
          <small>{pct(t.target ? t.newRevenue / t.target : 0)} of target</small>
        </div>
        <div className="po-kpi">
          <span>Existing clients</span>
          <b>{lakh(t.existingRevenue)}</b>
          <small>{pct(t.target ? t.existingRevenue / t.target : 0)} of target</small>
        </div>
        <div className="po-kpi">
          <span>Funnel</span>
          <b>
            {int(t.leads)} → {int(t.firstVisits)} → {int(t.newPaying)}
          </b>
          <small>leads → trials → new buyers</small>
        </div>
        <div className="po-kpi">
          <span>Conversion</span>
          <b>
            {pct(t.leads ? t.firstVisits / t.leads : 0)} · {pct(t.firstVisits ? t.newPaying / t.firstVisits : 0)}
          </b>
          <small>lead → trial · trial → buyer</small>
        </div>
      </div>

      <section className="po-panel">
        <header className="po-panel-head">
          <h3>{current.studio.name}: target vs last year</h3>
          <span className="po-legend">
            <i className="is-ly" /> Last year <i className="is-tg" /> {year} target
          </span>
        </header>
        <div
          className="po-tchart"
          role="img"
          aria-label={`Monthly target compared with last year for ${current.studio.name}`}
        >
          {current.months.map(m => (
            <div
              key={m.month}
              className={`po-tcol ${month === m.month ? 'is-hl' : ''} ${m.month === 4 ? 'is-anniv' : ''}`}
            >
              <small className="po-tval">{lakh(m.target)}</small>
              <div className="po-tbars">
                <span className="is-ly" style={{ height: `${(m.lastYear / peak) * 100}%` }} />
                <span className="is-tg" style={{ height: `${(m.target / peak) * 100}%` }} />
              </div>
              <b>{MONTHS[m.month - 1].slice(0, 3)}</b>
              <small>{growth(m.growth)}</small>
            </div>
          ))}
        </div>
      </section>

      {current === all && (
        <div className="po-tablewrap">
          <table className="po-table">
            <thead>
              <tr>
                <th>Location</th>
                <th className="num">Target</th>
                <th className="num">Last year</th>
                <th className="num">Growth</th>
                <th className="num">New clients</th>
                <th className="num">Existing</th>
                <th className="num">Leads</th>
                <th className="num">Trials</th>
                <th className="num">New buyers</th>
              </tr>
            </thead>
            <tbody>
              {locs.map(l => (
                <tr
                  key={l.studio.name}
                  onClick={() => setPick(l.studio.name)}
                  tabIndex={0}
                  onKeyDown={e => e.key === 'Enter' && setPick(l.studio.name)}
                >
                  <td>
                    <b>{l.studio.name}</b>
                    {l.venues.length > 0 && (
                      <span className="po-sub">{l.venues.map(v => v.studio.name).join(' · ')}</span>
                    )}
                  </td>
                  <td className="num">{crore(l.total.target)}</td>
                  <td className="num">{crore(l.total.lastYear)}</td>
                  <td className="num">{growth(l.total.growth)}</td>
                  <td className="num">{lakh(l.total.newRevenue)}</td>
                  <td className="num">{lakh(l.total.existingRevenue)}</td>
                  <td className="num">{int(l.total.leads)}</td>
                  <td className="num">{int(l.total.firstVisits)}</td>
                  <td className="num">{int(l.total.newPaying)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <section className="po-tgt-block">
        <h3>{current.studio.name}: month by month</h3>
        <div className="po-tablewrap">
          <table className="po-table">
            <thead>
              <tr>
                {TARGET_HEAD.map((h, i) => (
                  <th key={h} className={i ? 'num' : ''}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {current.months.map(m => (
                <tr key={m.month} className={`is-static ${month === m.month ? 'is-hl' : ''}`}>
                  {targetRow(m, MONTHS[m.month - 1].slice(0, 3)).map((v, i) => (
                    <td key={i} className={i ? 'num' : ''}>
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                {targetRow(t, 'Total').map((v, i) => (
                  <td key={i} className={i ? 'num' : ''}>
                    {v}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section className="po-tgt-block">
        <h3>Units to sell</h3>
        <div className="po-tablewrap">
          <table className="po-table">
            <thead>
              <tr>
                <th>Month</th>
                {data.unitGroups.map(u => (
                  <th key={u.key} className="num">
                    {u.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {current.months.map(m => (
                <tr key={m.month} className={`is-static ${month === m.month ? 'is-hl' : ''}`}>
                  <td>{MONTHS[m.month - 1].slice(0, 3)}</td>
                  {data.unitGroups.map(u => (
                    <td key={u.key} className="num">
                      {int(m.units[u.key] || 0)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>Total</td>
                {data.unitGroups.map(u => (
                  <td key={u.key} className="num">
                    {int(t.units[u.key] || 0)}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
      <p className="po-fine">{CONVERSION_NOTE}</p>
    </div>
  );
}

/* ---------------- Requirements ---------------- */
const appliesTo = (it: { studios?: 'core' | string[] }, loc?: string) =>
  !loc || !it.studios || (it.studios === 'core' ? CORE.includes(loc) : it.studios.includes(loc));
const whereText = (it: { studios?: 'core' | string[] }) =>
  !it.studios ? 'All' : it.studios === 'core' ? 'KC · BA · KH' : it.studios.map(s => SHORT[s] || s).join(' · ');
const fmtDue = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;

/** One row for the whole month's offer kits, instead of one identical row per offer. */
function offerKitRow(groups: BoardGroup[], month: number, year: number, loc?: string): ReqItem | null {
  const list = groups.filter(g => g.month === month && (!loc || g.rows.some(r => r.studio === loc)));
  if (!list.length) return null;
  const where = new Set(list.flatMap(g => g.rows.map(r => r.studio)));
  return {
    item: `Offer kits × ${list.length}`,
    detail: `One kit per offer: hero creative (IG 4:5 + Story 9:16), WhatsApp broadcast, email banner, desk card with T&Cs and trainer talking points. No prices on public creatives. Offers: ${list.map(g => g.name).join(', ')}.`,
    owner: 'Marketing',
    due: fmtDue(new Date(year, month - 1, 1 - 14)),
    studios: where.size === 4 ? undefined : [...where],
  };
}
function monthLists(month: number, year: number, groups: BoardGroup[], loc?: string) {
  const p = REQUIREMENTS_2027.find(r => r.month === month)!;
  const kit = offerKitRow(groups, month, year, loc);
  return {
    p,
    acts: p.activations.filter(a => appliesTo(a, loc)),
    ops: p.ops.filter(i => appliesTo(i, loc)),
    col: [...(kit ? [kit] : []), ...p.collateral.filter(i => appliesTo(i, loc))],
    offers: groups.filter(g => g.month === month && (!loc || g.rows.some(r => r.studio === loc))),
  };
}
const reqRows = (xs: ReqItem[]) => xs.map(i => [i.item, i.detail, i.owner, i.due, whereText(i)]);

const crmFor = (month: number, year: number, groups: BoardGroup[], loc?: string) =>
  crmPlan(
    month,
    year,
    groups.map(g => ({
      key: g.key,
      month: g.month,
      name: g.name,
      kind: g.kind,
      when: g.when,
      start: g.start ?? null,
      end: g.end ?? null,
      rows: g.rows,
      audience: g.audience,
    })),
    loc,
  );
const sendDay = (s: CrmSend, month: number) =>
  s.day === null ? 'On the day' : `${s.day} ${MONTHS[month - 1].slice(0, 3)}`;
const sendTo = (s: CrmSend) =>
  s.audiences.length === 3 ? 'Everyone' : s.audiences.map(a => AUDIENCE_LABEL[a]).join(', ');

function monthSections(month: number, year: number, groups: BoardGroup[], loc?: string, prefix = '') {
  const { acts, ops, col, offers } = monthLists(month, year, groups, loc);
  return [
    { heading: `${prefix}What we're running`, bullets: acts.map(a => `${a.name} (${a.when}): ${a.what}`) },
    {
      heading: `${prefix}Offers live`,
      table: {
        head: ['Offer', 'Team name', 'The offer', 'Where'],
        rows: offers.map(g => [g.name, g.alt, g.simple, g.rows.map(r => SHORT[r.studio]).join(' · ')]),
      },
    },
    {
      heading: `${prefix}Operational requirements`,
      table: { head: ['Item', 'Detail', 'Owner', 'Due', 'Where'], rows: reqRows(ops) },
    },
    {
      heading: `${prefix}Collateral`,
      table: { head: ['Asset', 'Formats / detail', 'Owner', 'Due', 'Where'], rows: reqRows(col) },
    },
    (() => {
      const sends = crmFor(month, year, groups, loc);
      return {
        heading: `${prefix}CRM calendar`,
        intro: `${sends.length} sends this month, and nobody gets more than ${touchesPerPerson(sends)}. WhatsApp and email go out together with the same message.`,
        table: {
          head: ['Date', 'Send', 'To', 'What it carries'],
          rows: sends.map(s => [sendDay(s, month), s.title, sendTo(s), s.carries.join(', ')]),
        },
      };
    })(),
  ];
}

function monthEmail(month: number, year: number, groups: BoardGroup[], loc?: string): EmailDoc {
  const { p, ops, col, offers } = monthLists(month, year, groups, loc);
  const M = MONTHS[month - 1];
  const firstDue = [...ops, ...col].map(i => i.due).sort()[0];
  return {
    subject: `${M} ${year}: activations, ops and collateral${loc ? ` · ${loc}` : ''}`,
    preheader: `${p.theme}: ${offers.length} offers, ${ops.length} ops items, ${col.length} collateral items.`,
    eyebrow: `${M} ${year} activation brief${loc ? ` · ${loc}` : ''}`,
    title: `${M}: ${p.theme}`,
    opening: [
      `${M} is “${p.theme}”. Below is everything we need in place to run it well: what we're running, the offers going live, the operational kit and the collateral, each with an owner and a due date.`,
      `I've kept the CRM to the minimum: one launch message per audience, a second only where an offer opens late or closes early, and alerts only for short windows.`,
      `Please check your items and put the dates in your calendar now. If anything is at risk, tell me at least two weeks before it's due, not on the day. Design briefs need to land on time for us to launch on day one.`,
    ],
    stats: [
      ['Offers live', String(offers.length)],
      ['Ops items', String(ops.length)],
      ['Collateral', String(col.length)],
      ['CRM sends', String(crmFor(month, year, groups, loc).length)],
      ['First due', firstDue || '—'],
    ],
    sections: monthSections(month, year, groups, loc),
    closing: ['Let’s make this month run like clockwork.'],
  };
}

/* The month's CRM calendar: a day strip with every send marked, then the list of sends. */
function CrmCalendar({ month, year, sends }: { month: number; year: number; sends: CrmSend[] }) {
  const last = daysIn(year, month);
  const first = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const per = touchesPerPerson(sends);
  return (
    <section className="po-crm">
      <header>
        <h4 className="po-reqh">CRM calendar</h4>
        <span className="po-crm-sum">
          <b>{sends.length}</b> sends · max <b>{per}</b> per person · WhatsApp + email together
        </span>
      </header>
      <div className="po-crm-strip" role="list" aria-label="Sends by day">
        {Array.from({ length: last }, (_, i) => {
          const d = i + 1;
          const today = sends.filter(s => s.day === d);
          const dow = (first + i) % 7;
          return (
            <div
              key={d}
              role="listitem"
              className={`po-crm-day ${dow > 4 ? 'is-we' : ''} ${today.length ? 'has-send' : ''}`}
              title={today.map(s => `${s.title}: ${s.carries.join(', ')}`).join('\n')}
            >
              <span>{d}</span>
              <div>
                {today.map((s, k) => (
                  <i
                    key={k}
                    className={`po-crm-dot is-${s.type} ${s.audiences.length === 3 ? 'is-all' : `is-${s.audiences[0]}`}`}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="po-crm-legend">
        <span>
          <i className="po-crm-dot is-leads" /> New leads
        </span>
        <span>
          <i className="po-crm-dot is-lapsed" /> Lapsed
        </span>
        <span>
          <i className="po-crm-dot is-members" /> Members
        </span>
        <span>
          <i className="po-crm-dot is-all" /> All lists
        </span>
      </div>
      <ol className="po-crm-list">
        {sends.map((s, k) => (
          <li key={k} className={`is-${s.type}`}>
            <span className="po-crm-date">
              <b>{s.day ?? '★'}</b>
              <small>{s.day === null ? 'on the day' : MONTHS[month - 1].slice(0, 3)}</small>
            </span>
            <span className="po-crm-body">
              <b>{s.title}</b>
              <small>
                To {sendTo(s)} · {s.why}
              </small>
              <span className="po-crm-carries">
                {s.carries.map(c => (
                  <em key={c}>{c}</em>
                ))}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ReqTable({ items, kind }: { items: ReqItem[]; kind: 'ops' | 'col' }) {
  if (!items.length) return <p className="po-cm-empty">Nothing extra this month.</p>;
  return (
    <div className="po-tablewrap is-flat">
      <table className="po-table">
        <thead>
          <tr>
            <th>{kind === 'ops' ? 'Item' : 'Asset'}</th>
            <th>{kind === 'ops' ? 'Detail' : 'Formats / detail'}</th>
            <th>Owner</th>
            <th>Due</th>
            <th>Where</th>
          </tr>
        </thead>
        <tbody>
          {items.map((i, k) => (
            <tr key={k} className="is-static">
              <td>
                <b>{i.item}</b>
              </td>
              <td>{i.detail}</td>
              <td className="po-nowrap">
                <span className={`po-owner is-${i.owner.split(' ')[0].toLowerCase()}`}>{i.owner}</span>
              </td>
              <td className="po-nowrap">{i.due}</td>
              <td className="po-nowrap">{whereText(i)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function RequirementsView({
  year,
  groups,
  loc,
  month,
  toast,
}: {
  year: number;
  groups: BoardGroup[];
  loc?: string;
  month: number | null;
  toast: (m: string, k?: any) => void;
}) {
  const months = REQUIREMENTS_2027.filter(p => month === null || p.month === month);
  const allEmail = (): EmailDoc => {
    if (months.length === 1) return monthEmail(months[0].month, year, groups, loc);
    return {
      subject: `${year} activation plan: month-wise ops and collateral${loc ? ` · ${loc}` : ''}`,
      eyebrow: `${year} activation requirements${loc ? ` · ${loc}` : ''}`,
      title: `${year}: what each month needs`,
      opening: [
        `Here is the full ${year} activation plan, month by month: what we're running, the offers going live, the operational kit and the collateral, each with an owner and a due date.`,
        'Please block the due dates in your calendars now. I will send each month again as its own brief about six weeks ahead.',
      ],
      sections: months.flatMap(p => monthSections(p.month, year, groups, loc, `${MONTHS[p.month - 1]} · `)),
      closing: ['If anything here doesn’t work for your studio, tell me early and we’ll fix it together.'],
    };
  };
  return (
    <div className="po-reqs">
      <div className="po-sectionbar">
        <p className="po-crm-year">
          CRM for the year:{' '}
          <b>{REQUIREMENTS_2027.reduce((n, p) => n + crmFor(p.month, year, groups, loc).length, 0)}</b> sends in total,
          kept to the minimum that still carries every offer and activation.
        </p>
        <p className="po-sugintro">
          Ops covers physical kit, events, capacity and staffing. Each month's offer kits are grouped into a single
          collateral row, due two weeks before the month.
        </p>
        <div className="po-sectionbar-right">
          <CopyEmailButton toast={toast} label={month ? 'Email: this month' : 'Email: all months'} build={allEmail} />
        </div>
      </div>
      {months.map(p => {
        const { acts, ops, col } = monthLists(p.month, year, groups, loc);
        return (
          <section key={p.month} className={`po-reqmonth ${p.month === 4 ? 'is-anniv' : ''}`}>
            <header>
              <span className="po-mnum">{String(p.month).padStart(2, '0')}</span>
              <div>
                <h3>{MONTHS[p.month - 1]}</h3>
                <p>{p.theme}</p>
              </div>
              <span className="po-msum">
                {ops.length} ops · {col.length} collateral
              </span>
              <CopyEmailButton toast={toast} label="Email" build={() => monthEmail(p.month, year, groups, loc)} />
            </header>
            <div className="po-acts">
              {acts.map(a => (
                <div key={a.name} className="po-act">
                  <b>{a.name}</b>
                  <small>{a.when}</small>
                  <p>{a.what}</p>
                </div>
              ))}
            </div>
            <h4 className="po-reqh">Operational requirements</h4>
            <ReqTable items={ops} kind="ops" />
            <h4 className="po-reqh">Collateral</h4>
            <ReqTable items={col} kind="col" />
            <CrmCalendar month={p.month} year={year} sends={crmFor(p.month, year, groups, loc)} />
          </section>
        );
      })}
    </div>
  );
}

/* Offer brief email, used by the offer sheet. */
export function offerEmail(
  g: BoardGroup & { headline: string; benefit: string; bullets?: string[]; objective: string; audience: string; rules: string },
  year: number,
): EmailDoc {
  const M = MONTHS[g.month - 1];
  return {
    subject: `${g.name}: offer brief for ${M} ${year}`,
    preheader: g.simple || g.headline,
    eyebrow: `${M} ${year} offer brief`,
    title: g.alt ? `${g.name} (${g.alt})` : g.name,
    opening: [
      `Sharing the brief for ${g.name}${g.alt ? `, our ${g.alt.toLowerCase()}` : ''}, live in ${M}${g.when ? ` (${g.when})` : ''}. Please make sure the desk and trainers know it inside out before launch: what it is, who it's for, and what it isn't.`,
    ],
    stats: [
      ['Planned buyers', int(g.rows.reduce((n, r) => n + r.buyers, 0))],
      ['Planned revenue', lakh(g.rows.reduce((n, r) => n + r.revenue, 0))],
      ['Locations', g.rows.length === 4 ? 'All four' : g.rows.map(r => SHORT[r.studio]).join(' · ')],
    ],
    sections: [
      g.bullets?.length
        ? { heading: 'The offer', bullets: g.bullets }
        : { heading: 'The offer', callout: g.simple || g.benefit },
      ...(g.headline ? [{ heading: 'The line we lead with', intro: `“${g.headline}”` }] : []),
      { heading: 'Who it is for', intro: g.audience || '—' },
      {
        heading: 'By location',
        table: {
          head: ['Location', 'Price', 'Eff. discount', 'Buyers', 'Revenue'],
          rows: g.rows.map(r => [
            r.studio,
            r.price ? inr(r.price) : '—',
            `${Math.round(r.discount * 10) / 10}%`,
            int(r.buyers),
            r.revenue ? lakh(r.revenue) : '—',
          ]),
          numeric: [1, 2, 3, 4],
        },
      },
      ...(g.benefit && g.benefit !== g.simple ? [{ heading: 'How it works', intro: g.benefit }] : []),
      ...(g.objective ? [{ heading: 'Why we are running it', intro: g.objective }] : []),
      ...(g.rules ? [{ heading: 'Rules', intro: g.rules }] : []),
    ],
    closing: [
      'One offer per purchase, no stacking with standing perks, and never above 25% effective. If a client pushes for more, the answer is a kind no.',
    ],
  };
}
