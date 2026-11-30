import React from 'react';
import {
  Apple,
  CalendarDays,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Download,
  LayoutGrid,
  Sparkles,
} from 'lucide-react';
import { parseWhen } from '../../lib/whenParse';
import { REQUIREMENTS_2027 } from '../../data/activationRequirements2027';
import { int, lakh, pct, growth, type BMonth } from './BoardSections';

/* The offers calendar: a real month grid (Monday-first weeks, prev/next/today controls) with
   short-window offers drawn as bars across their dates and activations as markers, an all-month
   ribbon for offers that run the whole month, and an infographic panel with the month's target,
   coverage, funnel and offer mix. Year mode shows twelve mini calendars as a heatmap. */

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
const ABBR: Record<string, number> = {
  Jan: 1,
  Feb: 2,
  Mar: 3,
  Apr: 4,
  May: 5,
  Jun: 6,
  Jul: 7,
  Aug: 8,
  Sep: 9,
  Oct: 10,
  Nov: 11,
  Dec: 12,
};
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const KIND_LABEL: Record<string, string> = {
  new: 'New clients',
  winback: 'Win-back',
  renewal: 'Renewal',
  early: 'Early renewal',
  upsell: 'Upsell',
  flash: 'Flash',
  referral: 'Referral',
  other: 'Other',
};

export interface CalGroup {
  key: string;
  month: number;
  name: string;
  alt: string;
  kind: string;
  revenue: number;
  buyers: number;
  start: string | null; // YYYY-MM-DD
  end: string | null;
  when: string;
  sugState: string | null;
}

const dim = (y: number, m: number) => new Date(y, m, 0).getDate();
const iso = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const dayOf = (s: string) => Number(s.slice(8, 10));
const monOf = (s: string) => Number(s.slice(5, 7));

export { parseWhen };

function rangeIn(g: CalGroup, month: number, year: number): [number, number] {
  const last = dim(year, month);
  if (!g.start || !g.end) return [1, last];
  const s = monOf(g.start) < month ? 1 : monOf(g.start) > month ? last + 1 : dayOf(g.start);
  const e = monOf(g.end) > month ? last : monOf(g.end) < month ? 0 : dayOf(g.end);
  return [s, e];
}

function Donut({ value, label, sub }: { value: number; label: string; sub: string }) {
  const r = 46,
    c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="oc-donut">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r={r} className="oc-donut-track" />
        <circle
          cx="60"
          cy="60"
          r={r}
          className="oc-donut-val"
          strokeDasharray={`${v * c} ${c}`}
          transform="rotate(-90 60 60)"
        />
      </svg>
      <div>
        <b>{label}</b>
        <small>{sub}</small>
      </div>
    </div>
  );
}

export default function OfferCalendar({
  groups,
  year,
  initialMonth,
  targets,
  kindsOn,
  onOpen,
  themes,
  icsUrl,
  scopeLabel,
}: {
  groups: CalGroup[];
  year: number;
  initialMonth: number | null;
  targets: BMonth[] | null;
  kindsOn: Set<string>;
  onOpen: (key: string) => void;
  themes: Record<number, string>;
  icsUrl?: string | null;
  scopeLabel?: string;
}) {
  const now = new Date();
  const todayMonth = now.getFullYear() === year ? now.getMonth() + 1 : 1;
  const [month, setMonth] = React.useState<number>(initialMonth || todayMonth);
  const [mode, setMode] = React.useState<'month' | 'year'>('month');
  const [hover, setHover] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (initialMonth) setMonth(initialMonth);
  }, [initialMonth]);
  React.useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input, textarea, select, [role="dialog"]')) return;
      if (mode !== 'month') return;
      if (e.key === 'ArrowLeft') setMonth(m => Math.max(1, m - 1));
      if (e.key === 'ArrowRight') setMonth(m => Math.min(12, m + 1));
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [mode]);

  const visible = groups.filter(g => kindsOn.size === 0 || kindsOn.has(g.kind));
  const isToday = (m: number, d: number) =>
    now.getFullYear() === year && now.getMonth() + 1 === m && now.getDate() === d;

  const toolbar = (
    <div className="oc-toolbar">
      <div className="oc-nav">
        <button
          type="button"
          className="oc-iconbtn"
          aria-label="Previous month"
          disabled={mode === 'month' ? month === 1 : true}
          onClick={() => setMonth(m => m - 1)}
        >
          <ChevronLeft size={16} />
        </button>
        <h3>{mode === 'month' ? `${MONTHS[month - 1]} ${year}` : `${year} at a glance`}</h3>
        <button
          type="button"
          className="oc-iconbtn"
          aria-label="Next month"
          disabled={mode === 'month' ? month === 12 : true}
          onClick={() => setMonth(m => m + 1)}
        >
          <ChevronRight size={16} />
        </button>
        <button type="button" className="oc-today" onClick={() => (setMode('month'), setMonth(todayMonth))}>
          {now.getFullYear() === year ? 'Today' : 'January'}
        </button>
      </div>
      {mode === 'month' && themes[month] && (
        <span className="oc-theme">
          <Sparkles size={13} /> {themes[month]}
        </span>
      )}
      <div className="oc-mode" role="group" aria-label="Calendar view">
        <button type="button" aria-pressed={mode === 'month'} onClick={() => setMode('month')}>
          <CalendarDays size={14} /> Month
        </button>
        <button type="button" aria-pressed={mode === 'year'} onClick={() => setMode('year')}>
          <LayoutGrid size={14} /> Year
        </button>
      </div>
      <div className="oc-export" aria-label="Add this calendar to your calendar app">
        {icsUrl ? (
          <>
            <a
              className="oc-exp is-google"
              href={`https://calendar.google.com/calendar/render?cid=${encodeURIComponent(icsUrl.replace(/^https?:\/\//, 'webcal://'))}`}
              target="_blank"
              rel="noreferrer"
              title={`Subscribe in Google Calendar${scopeLabel ? ` (${scopeLabel})` : ''}`}
            >
              <CalendarPlus size={14} /> Google Calendar
            </a>
            <a
              className="oc-exp is-apple"
              href={icsUrl.replace(/^https?:/, 'webcal:')}
              title={`Subscribe in Apple Calendar${scopeLabel ? ` (${scopeLabel})` : ''}`}
            >
              <Apple size={14} /> Apple Calendar
            </a>
            <a className="oc-exp" href={icsUrl} download title="Download a .ics file for Outlook or any calendar">
              <Download size={14} /> .ics
            </a>
          </>
        ) : (
          <span className="oc-exp is-wait">Preparing calendar link…</span>
        )}
      </div>
    </div>
  );

  if (mode === 'year') {
    return (
      <div className="oc">
        {toolbar}
        <div className="oc-year">
          {MONTHS.map((M, i) => {
            const m = i + 1;
            const last = dim(year, m);
            const first = (new Date(year, i, 1).getDay() + 6) % 7;
            const list = visible.filter(g => g.month === m);
            const counts = Array.from(
              { length: last },
              (_, d) =>
                list.filter(g => {
                  const [s, e] = rangeIn(g, m, year);
                  return d + 1 >= s && d + 1 <= e;
                }).length,
            );
            const peak = Math.max(1, ...counts);
            const low = Math.min(...counts);
            const acts = new Set(
              (REQUIREMENTS_2027.find(r => r.month === m)?.activations || [])
                .map(a => parseWhen(a.when, m, year))
                .filter((r): r is [number, number] => !!r && r[1] - r[0] < 10)
                .flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, k) => a + k)),
            );
            const t = targets?.[i];
            const planned = list.reduce((n, g) => n + g.revenue, 0);
            return (
              <button
                key={M}
                type="button"
                className={`oc-mini ${m === 4 ? 'is-anniv' : ''}`}
                onClick={() => (setMonth(m), setMode('month'))}
              >
                <header>
                  <b>{M}</b>
                  <small>{t ? lakh(t.target) : `${list.length} offers`}</small>
                </header>
                <div className="oc-mini-grid">
                  {DOW.map(d => (
                    <i key={d} className="oc-mini-dow">
                      {d[0]}
                    </i>
                  ))}
                  {Array.from({ length: first }, (_, k) => (
                    <i key={`b${k}`} />
                  ))}
                  {counts.map((c, d) => (
                    <i
                      key={d}
                      className={`oc-mini-day ${acts.has(d + 1) ? 'has-act' : ''}`}
                      style={
                        {
                          ['--h' as string]: String(
                            c === 0 ? 0 : 0.12 + 0.88 * (peak === low ? 0.5 : (c - low) / (peak - low)),
                          ),
                        } as React.CSSProperties
                      }
                      title={`${d + 1} ${M}: ${c} offer${c === 1 ? '' : 's'} live`}
                    >
                      {d + 1}
                    </i>
                  ))}
                </div>
                <footer>
                  <span>{list.length} offers</span>
                  {t && (
                    <span className="oc-cov">
                      <i style={{ width: `${Math.min(100, (planned / t.target) * 100)}%` }} />
                    </span>
                  )}
                  <span>{t ? pct(planned / t.target) : lakh(planned)}</span>
                </footer>
              </button>
            );
          })}
        </div>
        <p className="oc-key">
          <span className="oc-heat" /> Shade = offers live that day · <span className="oc-dotkey" /> activation day ·
          bar = share of the month's target covered by planned offer revenue
        </p>
      </div>
    );
  }

  // ---------- Month mode ----------
  const last = dim(year, month);
  const first = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const list = visible.filter(
    g => g.month === month || (g.start && g.end && monOf(g.start) <= month && monOf(g.end) >= month),
  );
  const plan = REQUIREMENTS_2027.find(r => r.month === month);
  const acts = (plan?.activations || []).map(a => ({
    a,
    r: parseWhen(a.when, month, year) || ([1, last] as [number, number]),
  }));
  const marked = acts.filter(x => x.r[1] - x.r[0] < 10);
  // Every offer and every activation is a bar in the grid. Longer items take the top lanes.
  type Item = {
    id: string;
    label: string;
    title: string;
    r: [number, number];
    kind: string;
    act: boolean;
    key?: string;
    sug?: boolean;
  };
  const items: Item[] = [
    ...list.map(g => ({
      id: g.key,
      label: g.name,
      title: `${g.name}${g.alt ? ` (${g.alt})` : ''} · ${g.when || 'All month'}`,
      r: rangeIn(g, month, year),
      kind: g.kind,
      act: false,
      key: g.key,
      sug: g.sugState === 'pending',
    })),
    ...acts.map(x => ({
      id: `act:${x.a.name}`,
      label: x.a.name,
      title: `${x.a.name} · ${x.a.when}: ${x.a.what}`,
      r: x.r,
      kind: 'act',
      act: true,
    })),
  ]
    .filter(it => it.r[1] >= 1 && it.r[0] <= last)
    .sort((p, q) => q.r[1] - q.r[0] - (p.r[1] - p.r[0]) || p.r[0] - q.r[0] || Number(p.act) - Number(q.act));
  const cells = Math.ceil((first + last) / 7) * 7;
  const weeks = Array.from({ length: cells / 7 }, (_, w) => Array.from({ length: 7 }, (_, d) => w * 7 + d - first + 1));
  const t = targets?.[month - 1];
  const planned = list.filter(g => g.month === month).reduce((n, g) => n + g.revenue, 0);
  const mix = Object.entries(
    list
      .filter(g => g.month === month)
      .reduce<Record<string, number>>((acc, g) => ((acc[g.kind] = (acc[g.kind] || 0) + g.revenue), acc), {}),
  ).sort((a, b) => b[1] - a[1]);
  const mixTotal = mix.reduce((n, [, v]) => n + v, 0) || 1;

  return (
    <div className="oc">
      {toolbar}
      <div className="oc-body">
        <div className="oc-main">
          <div className="oc-legend">
            <span>
              <i className="is-offer" /> Offer
            </span>
            <span>
              <i className="is-act" /> Activation
            </span>
            <span className="oc-legend-note">{items.length} items this month · click an offer for its details</span>
          </div>
          <div className="oc-grid" role="grid" aria-label={`${MONTHS[month - 1]} ${year}`}>
            <div className="oc-dow" role="row">
              {DOW.map((d, i) => (
                <span key={d} role="columnheader" className={i > 4 ? 'is-we' : ''}>
                  {d}
                </span>
              ))}
            </div>
            {weeks.map((days, w) => {
              const wStart = days[0],
                wEnd = days[6];
              const segs = items
                .filter(it => it.r[0] <= wEnd && it.r[1] >= wStart)
                .map(it => ({ it, s: Math.max(it.r[0], wStart, 1), e: Math.min(it.r[1], wEnd, last) }))
                .filter(sg => sg.s <= sg.e);
              const lanes: number[] = [];
              const placed = segs.map(sg => {
                let lane = lanes.findIndex(endAt => endAt < sg.s);
                if (lane === -1) lane = lanes.length;
                lanes[lane] = sg.e;
                return { ...sg, lane };
              });
              return (
                <div
                  key={w}
                  className="oc-week"
                  role="row"
                  style={{ ['--lanes' as string]: String(Math.max(1, lanes.length)) } as React.CSSProperties}
                >
                  {days.map((d, i) => {
                    const inMonth = d >= 1 && d <= last;
                    return (
                      <div
                        key={i}
                        role="gridcell"
                        className={`oc-day ${inMonth ? '' : 'is-out'} ${i > 4 ? 'is-we' : ''} ${inMonth && isToday(month, d) ? 'is-today' : ''}`}
                        style={{ gridColumn: i + 1 }}
                      >
                        <span className="oc-num">
                          {inMonth ? d : d < 1 ? dim(year, month - 1 || 12) + d : d - last}
                        </span>
                      </div>
                    );
                  })}
                  {placed.map(({ it, s: st, e, lane }) => {
                    const col = ((st + first - 1) % 7) + 1;
                    const startsHere = st === it.r[0];
                    const endsHere = e === it.r[1];
                    return (
                      <button
                        key={`${it.id}-${w}`}
                        type="button"
                        className={`oc-bar ${it.act ? 'is-act' : `po-k-${it.kind}`} ${hover === it.id ? 'is-hover' : ''} ${startsHere ? '' : 'is-cont-l'} ${endsHere ? '' : 'is-cont-r'}`}
                        style={
                          {
                            gridColumn: `${col} / span ${e - st + 1}`,
                            ['--lane' as string]: String(lane),
                          } as React.CSSProperties
                        }
                        onMouseEnter={() => setHover(it.id)}
                        onMouseLeave={() => setHover(null)}
                        onClick={() => it.key && onOpen(it.key)}
                        title={it.title}
                        tabIndex={it.act ? -1 : 0}
                      >
                        <span>
                          {it.act ? '◆ ' : ''}
                          {it.label}
                        </span>
                        {it.sug && <i className="po-sugdot" aria-label="Has a suggestion" />}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        <aside className="oc-side" aria-label="Month at a glance">
          {t ? (
            <>
              <section className="oc-card">
                <h4>Month target</h4>
                <div className="oc-target">
                  <b>{lakh(t.target)}</b>
                  <small>
                    {growth(t.growth)} on {lakh(t.lastYear)} last year
                  </small>
                </div>
                <Donut
                  value={planned / t.target}
                  label={pct(planned / t.target)}
                  sub={`of target in planned offer revenue (${lakh(planned)})`}
                />
                <div className="oc-split" title="New-client vs existing-client revenue">
                  <i className="is-new" style={{ width: `${(t.newRevenue / t.target) * 100}%` }} />
                  <i className="is-ex" style={{ width: `${(t.existingRevenue / t.target) * 100}%` }} />
                </div>
                <div className="oc-split-key">
                  <span>
                    <i className="is-new" /> New {lakh(t.newRevenue)}
                  </span>
                  <span>
                    <i className="is-ex" /> Existing {lakh(t.existingRevenue)}
                  </span>
                </div>
              </section>
              <section className="oc-card">
                <h4>Funnel this month</h4>
                {[
                  ['Leads', t.leads, `${int(t.leadsPerWeek)} a week`],
                  ['Trials', t.firstVisits, `${pct(t.leads ? t.firstVisits / t.leads : 0)} of leads`],
                  ['New buyers', t.newPaying, `${pct(t.firstVisits ? t.newPaying / t.firstVisits : 0)} of trials`],
                  ['Existing paying', t.existingPaying, `${int(t.totalPaying)} paying in total`],
                ].map(([label, v, sub], k) => (
                  <div key={String(label)} className="oc-fun">
                    <div className="oc-fun-top">
                      <span>{label}</span>
                      <b>{int(Number(v))}</b>
                    </div>
                    <span className={`oc-fun-bar is-${k}`}>
                      <i style={{ width: `${Math.max(4, (Number(v) / Math.max(1, t.leads)) * 100)}%` }} />
                    </span>
                    <small>{sub}</small>
                  </div>
                ))}
              </section>
            </>
          ) : (
            <section className="oc-card">
              <h4>Month target</h4>
              <p className="oc-muted">Loading targets…</p>
            </section>
          )}
          <section className="oc-card">
            <h4>Offer mix</h4>
            <div className="oc-mix">
              {mix.map(([k, v]) => (
                <i
                  key={k}
                  className={`po-k-${k}`}
                  style={{ width: `${(v / mixTotal) * 100}%` }}
                  title={`${KIND_LABEL[k] || k}: ${lakh(v)}`}
                />
              ))}
            </div>
            <ul className="oc-mix-list">
              {mix.map(([k, v]) => (
                <li key={k} className={`po-k-${k}`}>
                  <span>{KIND_LABEL[k] || k}</span>
                  <b>{lakh(v)}</b>
                </li>
              ))}
            </ul>
          </section>
          {marked.length > 0 && (
            <section className="oc-card">
              <h4>Key dates</h4>
              <ul className="oc-dates">
                {marked
                  .sort((a, b) => a.r[0] - b.r[0])
                  .map(x => (
                    <li key={x.a.name}>
                      <span className="oc-date">
                        <b>{x.r[0]}</b>
                        <small>{MONTHS[month - 1].slice(0, 3)}</small>
                      </span>
                      <span>
                        <b>{x.a.name}</b>
                        <small>{x.a.what}</small>
                      </span>
                    </li>
                  ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
