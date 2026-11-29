import React from 'react';
import { Check, Mail } from 'lucide-react';
import { api } from '../../api';
import { useLoad } from '../../hooks';
import { REQUIREMENTS_2027, type ReqItem } from '../../data/activationRequirements2027';
import { copyEmail, type EmailDoc } from '../../lib/emailCopy';

/* The two planning views of the shareable offers page: the sales-target breakdown for every
   location and the month-wise operational and collateral requirements. Each block has a
   one-click "Copy as email" that puts a structured HTML email on the clipboard. */

const MONTHS = [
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
const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const lakh = (n: number) => `₹${(n / 1e5).toLocaleString('en-IN', { maximumFractionDigits: 1 })}L`;
const crore = (n: number) => `₹${(n / 1e7).toFixed(2)} Cr`;
const int = (n: number) => Math.round(n).toLocaleString('en-IN');
const pct = (n: number | null | undefined, d = 0) =>
  n == null || !Number.isFinite(n) ? '—' : `${(n * 100).toFixed(d)}%`;
const growth = (n: number | null | undefined) =>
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
}

function CopyEmailButton({
  build,
  label = 'Copy as email',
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
      onClick={async () => {
        const ok = await copyEmail(build());
        if (ok) {
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        } else toast('Copy failed: your browser blocked clipboard access.', 'error');
      }}
    >
      {done ? <Check size={14} /> : <Mail size={14} />} {done ? 'Copied' : label}
    </button>
  );
}

/* ---------------- Targets ---------------- */
type UnitKey = 'm1' | 'm3' | 'm6' | 'annual' | 'packs' | 'singles' | 'intro' | 'privates';
interface BMonth {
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
interface BLocation {
  studio: { id: number; name: string };
  assumptions: any;
  venues: Array<{ studio: { name: string } }>;
  months: BMonth[];
  total: BMonth;
}
interface BResponse {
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

function locationEmail(l: BLocation, units: BResponse['unitGroups'], year: number, scenario: string): EmailDoc {
  const t = l.total;
  return {
    eyebrow: `Physique 57 · ${year} sales targets`,
    title: `${l.studio.name}: ${year} target ${crore(t.target)}`,
    intro: `${scenario === 'stretch' ? 'Stretch' : 'Standard'} targets, reverse-engineered month by month into new-client and existing-client revenue, the funnel each month needs, and the products that carry it.`,
    sections: [
      {
        heading: 'The year at a glance',
        pairs: [
          ['Annual target', crore(t.target)],
          ['Last year', `${crore(t.lastYear)} (${growth(t.growth)})`],
          ['New-client revenue', `${lakh(t.newRevenue)} (${pct(t.target ? t.newRevenue / t.target : 0)})`],
          [
            'Existing-client revenue',
            `${lakh(t.existingRevenue)} (${pct(t.target ? t.existingRevenue / t.target : 0)})`,
          ],
          ['Leads → trials → new buyers', `${int(t.leads)} → ${int(t.firstVisits)} → ${int(t.newPaying)}`],
          [
            'Lead → trial / trial → buyer',
            `${pct(t.leads ? t.firstVisits / t.leads : 0)} / ${pct(t.firstVisits ? t.newPaying / t.firstVisits : 0)}`,
          ],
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
    footer:
      'Conversion rates are planning assumptions measured on each location’s trailing twelve months; lead-to-trial tracking should be checked monthly in 2027.',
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
  const { data, loading, error } = useLoad<BResponse>(() => api(`/targets/breakdown?year=${year}`), [year]);
  const [pick, setPick] = React.useState<string>('all');
  if (loading && !data) return <p className="po-empty">Loading the target breakdown…</p>;
  if (error || !data)
    return <p className="po-empty">Could not load the target breakdown{error ? `: ${error}` : ''}.</p>;
  const locs = data.locations.filter(l => STUDIOS.includes(l.studio.name));
  const all = combined(locs);
  const sel = loc || pick;
  const current = sel === 'all' ? all : locs.find(l => l.studio.name === sel) || all;
  const t = current.total;
  const allEmail = (): EmailDoc => ({
    eyebrow: `Physique 57 · ${year} sales targets`,
    title: `${year} targets: ${crore(all.total.target)} across four locations`,
    intro:
      'Each location’s target, split into new-client and existing-client revenue, with the funnel it needs. Full month-by-month tables follow for every location.',
    sections: [
      {
        heading: 'By location',
        table: {
          head: [
            'Location',
            'Target',
            'Last year',
            'Growth',
            'New-client',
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
            crore(all.total.target),
            crore(all.total.lastYear),
            growth(all.total.growth),
            lakh(all.total.newRevenue),
            lakh(all.total.existingRevenue),
            int(all.total.leads),
            int(all.total.firstVisits),
            int(all.total.newPaying),
          ],
          numeric: [1, 2, 3, 4, 5, 6, 7, 8],
        },
      },
      {
        heading: 'Monthly targets by location',
        table: {
          head: ['Month', ...locs.map(l => SHORT[l.studio.name]), 'Total'],
          rows: all.months.map((m, i) => [
            MONTHS[i].slice(0, 3),
            ...locs.map(l => lakh(l.months[i].target)),
            lakh(m.target),
          ]),
          foot: ['Total', ...locs.map(l => lakh(l.total.target)), lakh(all.total.target)],
          numeric: locs.map((_, i) => i + 1).concat(locs.length + 1),
        },
      },
      ...locs.flatMap(l =>
        locationEmail(l, data.unitGroups, year, data.scenario)
          .sections.slice(1, 2)
          .map(s => ({ ...s, heading: `${l.studio.name}: month by month` })),
      ),
    ],
    footer:
      'Conversion rates are planning assumptions measured on each location’s trailing twelve months; lead-to-trial tracking should be checked monthly in 2027.',
  });
  return (
    <div className="po-targets">
      <div className="po-sectionbar">
        {!loc && (
          <nav className="po-views is-small" aria-label="Location">
            {['all', ...STUDIOS].map(s => (
              <button key={s} type="button" aria-pressed={sel === s} onClick={() => setPick(s)}>
                {s === 'all' ? 'All locations' : s}
              </button>
            ))}
          </nav>
        )}
        <span className="po-scen">{data.scenario === 'stretch' ? 'Stretch' : 'Standard'} targets</span>
        <div className="po-sectionbar-right">
          <CopyEmailButton toast={toast} label="Copy all locations as email" build={allEmail} />
          {current !== all && (
            <CopyEmailButton
              toast={toast}
              label={`Copy ${current.studio.name} as email`}
              build={() => locationEmail(current, data.unitGroups, year, data.scenario)}
            />
          )}
        </div>
      </div>

      <dl className="po-tgt-tiles">
        <div>
          <dt>{year} target</dt>
          <dd>{crore(t.target)}</dd>
          <small>
            {growth(t.growth)} on {crore(t.lastYear)}
          </small>
        </div>
        <div>
          <dt>New-client revenue</dt>
          <dd>{lakh(t.newRevenue)}</dd>
          <small>{pct(t.target ? t.newRevenue / t.target : 0)} of target</small>
        </div>
        <div>
          <dt>Existing-client revenue</dt>
          <dd>{lakh(t.existingRevenue)}</dd>
          <small>{pct(t.target ? t.existingRevenue / t.target : 0)} of target</small>
        </div>
        <div>
          <dt>Funnel for the year</dt>
          <dd>
            {int(t.leads)} → {int(t.firstVisits)} → {int(t.newPaying)}
          </dd>
          <small>leads → trials → new buyers</small>
        </div>
        <div>
          <dt>Conversion used</dt>
          <dd>
            {pct(t.leads ? t.firstVisits / t.leads : 0)} · {pct(t.firstVisits ? t.newPaying / t.firstVisits : 0)}
          </dd>
          <small>lead → trial · trial → buyer</small>
        </div>
      </dl>

      {current === all && (
        <div className="po-tablewrap">
          <table className="po-table">
            <thead>
              <tr>
                <th>Location</th>
                <th className="num">Target</th>
                <th className="num">Last year</th>
                <th className="num">Growth</th>
                <th className="num">New-client</th>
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
                <tr key={m.month} className={month === m.month ? 'is-hl' : ''}>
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
                <tr key={m.month} className={month === m.month ? 'is-hl' : ''}>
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
      <p className="po-fine">
        Conversion rates are planning assumptions measured on each location’s trailing twelve months. Lead-to-trial
        tracking should be checked against actuals every month in 2027.
      </p>
    </div>
  );
}

/* ---------------- Requirements ---------------- */
const appliesTo = (it: { studios?: 'core' | string[] }, loc?: string) =>
  !loc || !it.studios || (it.studios === 'core' ? CORE.includes(loc) : it.studios.includes(loc));
const whereText = (it: { studios?: 'core' | string[] }) =>
  !it.studios ? 'All' : it.studios === 'core' ? 'KC · BA · KH' : it.studios.map(s => SHORT[s] || s).join(' · ');
const fmtDue = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;

function offerKits(groups: BoardGroup[], month: number, year: number, loc?: string): ReqItem[] {
  const creative = fmtDue(new Date(year, month - 1, 1 - 14));
  return groups
    .filter(g => g.month === month && (!loc || g.rows.some(r => r.studio === loc)))
    .map(g => ({
      item: `Offer kit: ${g.name}${g.alt ? ` (${g.alt})` : ''}`,
      detail:
        'Hero creative (IG 4:5 + Story 9:16), WhatsApp broadcast, email banner, desk card with T&Cs, trainer talking points. No prices on public creatives.',
      owner: 'Marketing' as const,
      due: creative,
      studios: g.rows.length === 4 ? undefined : g.rows.map(r => r.studio),
    }));
}

function monthEmail(month: number, year: number, groups: BoardGroup[], loc?: string): EmailDoc {
  const p = REQUIREMENTS_2027.find(r => r.month === month)!;
  const acts = p.activations.filter(a => appliesTo(a, loc));
  const ops = p.ops.filter(i => appliesTo(i, loc));
  const col = [...p.collateral.filter(i => appliesTo(i, loc)), ...offerKits(groups, month, year, loc)];
  const offers = groups.filter(g => g.month === month && (!loc || g.rows.some(r => r.studio === loc)));
  const reqRows = (xs: ReqItem[]) => xs.map(i => [i.item, i.detail, i.owner, i.due, whereText(i)]);
  return {
    eyebrow: `Physique 57 · ${MONTHS[month - 1]} ${year} activation brief${loc ? ` · ${loc}` : ''}`,
    title: `${MONTHS[month - 1]}: ${p.theme}`,
    intro: `What we run in ${MONTHS[month - 1]}, what each studio needs in place, and the collateral to produce, with owners and due dates.`,
    sections: [
      { heading: 'Activations', bullets: acts.map(a => `${a.name} (${a.when}): ${a.what}`) },
      {
        heading: 'Offers live this month',
        table: {
          head: ['Offer', 'Team name', 'The offer', 'Locations'],
          rows: offers.map(g => [g.name, g.alt, g.simple, g.rows.map(r => SHORT[r.studio]).join(' · ')]),
        },
      },
      {
        heading: 'Operational requirements',
        table: { head: ['Item', 'Detail', 'Owner', 'Due', 'Where'], rows: reqRows(ops) },
      },
      {
        heading: 'Collateral requirements',
        table: { head: ['Asset', 'Formats / detail', 'Owner', 'Due', 'Where'], rows: reqRows(col) },
      },
    ],
  };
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
              <td className="po-nowrap">{i.owner}</td>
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
    const docs = months.map(p => monthEmail(p.month, year, groups, loc));
    return {
      eyebrow: `Physique 57 · ${year} activation requirements${loc ? ` · ${loc}` : ''}`,
      title: month ? docs[0].title : `${year}: month-wise operational and collateral requirements`,
      intro: 'Activations, operational requirements and collateral for each month, with owners and due dates.',
      sections: docs.flatMap(d => [
        { heading: d.title, intro: '' },
        ...d.sections.map(s => ({ ...s, heading: `${s.heading}` })),
      ]),
    };
  };
  return (
    <div className="po-reqs">
      <div className="po-sectionbar">
        <p className="po-sugintro">
          Operational items cover physical kit, events, capacity and staffing. Each planned offer also gets an offer kit
          (creative, WhatsApp, email, desk card, trainer talking points), due two weeks before the month.
        </p>
        <div className="po-sectionbar-right">
          <CopyEmailButton
            toast={toast}
            label={month ? 'Copy this month as email' : 'Copy all months as email'}
            build={allEmail}
          />
        </div>
      </div>
      {months.map(p => {
        const acts = p.activations.filter(a => appliesTo(a, loc));
        const ops = p.ops.filter(i => appliesTo(i, loc));
        const col = [...p.collateral.filter(i => appliesTo(i, loc)), ...offerKits(groups, p.month, year, loc)];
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
              <CopyEmailButton toast={toast} build={() => monthEmail(p.month, year, groups, loc)} />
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
            <h4 className="po-reqh">Collateral requirements</h4>
            <ReqTable items={col} kind="col" />
          </section>
        );
      })}
    </div>
  );
}

/* Offer email copy, used by the offer sheet. */
export function offerEmail(
  g: BoardGroup & { headline: string; benefit: string; objective: string; audience: string; rules: string },
  year: number,
): EmailDoc {
  return {
    eyebrow: `Physique 57 · ${MONTHS[g.month - 1]} ${year} offer`,
    title: `${g.name}${g.alt ? ` (${g.alt})` : ''}`,
    intro: g.headline ? `“${g.headline}”` : undefined,
    sections: [
      { heading: 'The offer', intro: g.simple || g.benefit },
      {
        heading: 'Details',
        pairs: [
          ['Who it is for', g.audience || '—'],
          ['When', g.when || '—'],
        ],
      },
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
      ...(g.objective ? [{ heading: 'Why we run it', intro: g.objective }] : []),
      ...(g.rules ? [{ heading: 'Rules', intro: g.rules }] : []),
    ],
    footer:
      'One offer per purchase. No stacking with standing perks. Effective discount never above 25%, with extras valued at list price.',
  };
}
export { CopyEmailButton };
