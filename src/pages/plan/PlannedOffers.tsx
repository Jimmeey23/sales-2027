import React from 'react';
import {
  ArrowUpRight,
  CalendarHeart,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Plus,
  StickyNote,
  Tag,
  ChevronDown,
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  Gift,
  Printer,
  KeyRound,
  RefreshCcw,
  Search,
  Sparkles,
  UserPlus,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { api } from '../../api';
import { useApp } from '../../App';
import { Loading } from '../../components/ui';
import ReceiptOfferArt from '../../components/ReceiptOfferArt';
import '../../styles/planned-offers.css';
import {
  TargetsView,
  RequirementsView,
  CopyEmailButton,
  offerEmail,
  useBreakdown,
  scopeBreakdown,
  growth as growthTxt,
  int as intTxt,
} from './BoardSections';
import OfferCalendar from './OfferCalendar';
import { OFFER_ART } from '../../data/offerArt';
import { PublicBoardContext } from './BoardSections';
import { SUGGESTIONS, SUGGESTION_KIND_LABEL, type OfferSuggestion } from '../../data/offerSuggestions2027';

/* Planned offers: every offer in the year's month plans, on one page. Same-named offers across
   locations are folded into one card with a per-location split, so the year reads as a set of
   ideas rather than 200 rows. Offer terms are edited in the month plans; quick notes and tags are
   edited right on the card and saved to every location's copy of the offer. */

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
const SHORT: Record<string, string> = { 'Kemps Corner': 'KC', Bandra: 'BA', 'Kenkere House': 'KH', 'Pop-up': 'PU' };

type Kind = 'new' | 'winback' | 'renewal' | 'early' | 'upsell' | 'flash' | 'referral' | 'other';
const KINDS: Record<Kind, { label: string; brief: string; icon: React.ReactNode }> = {
  new: { label: 'New clients', brief: 'Turns a first class into a first purchase.', icon: <UserPlus size={14} /> },
  winback: {
    label: 'Win-back',
    brief: 'Brings lapsed clients back on a committed plan.',
    icon: <RefreshCcw size={14} />,
  },
  renewal: {
    label: 'Renewal',
    brief: 'Keeps members renewing, ideally on a longer plan.',
    icon: <CalendarHeart size={14} />,
  },
  early: { label: 'Early renewal', brief: 'Pulls next months’ renewals into this one.', icon: <Sparkles size={14} /> },
  upsell: { label: 'Upsell', brief: 'Moves members to a bigger or longer product.', icon: <KeyRound size={14} /> },
  flash: { label: 'Flash', brief: 'A short, loud window that drives a spike.', icon: <Zap size={14} /> },
  referral: { label: 'Referral', brief: 'Pays members for friends who buy.', icon: <Users size={14} /> },
  other: { label: 'Other', brief: 'Gifting, corporate and seasonal plays.', icon: <Gift size={14} /> },
};
const kindOf = (o: any): Kind => {
  const s = String(o.plan_slot || '').toLowerCase();
  if (/newcomer|new_client/.test(s)) return 'new';
  if (/lapsed|reactivation|winback/.test(s)) return 'winback';
  if (/early/.test(s)) return 'early';
  if (/renewal|retention/.test(s)) return 'renewal';
  if (/upsell|upgrade/.test(s)) return 'upsell';
  if (/flash|spot/.test(s)) return 'flash';
  if (/referral/.test(s)) return 'referral';
  return 'other';
};

/* Order inside a month: newcomers, then lapsed, then renewals; everything else after, flash sales last. */
const KIND_ORDER: Kind[] = ['new', 'winback', 'renewal', 'early', 'upsell', 'referral', 'other', 'flash'];
const kindRank = (k: Kind) => KIND_ORDER.indexOf(k);

/** The plain-English summary stored on the offer (mechanics.bullets). */
const bulletsOf = (o: any): string[] =>
  Array.isArray(o?.mechanics?.bullets) ? o.mechanics.bullets.map(String).filter(Boolean) : [];

const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const lakh = (n: number) => `₹${(n / 100000).toLocaleString('en-IN', { maximumFractionDigits: 1 })}L`;

interface Group {
  key: string;
  ids: number[];
  notes: string;
  tags: string[];
  month: number;
  name: string;
  alt: string;
  kind: Kind;
  headline: string;
  simple: string;
  objective: string;
  benefit: string;
  bullets: string[];
  audience: string;
  when: string;
  rules: string;
  rationale: string;
  revenue: number;
  buyers: number;
  discount: number;
  rows: { id: number; studio: string; price: number; buyers: number; revenue: number; discount: number }[];
  raw: any[];
  start: string | null;
  end: string | null;
  sug: OfferSuggestion | null;
  sugState: 'pending' | 'applied' | 'discarded' | null;
}

/* Suggestions: matched by "month|name" (or "*|name"), applied only when someone presses Apply.
   Discard is a shared planning tag, so the whole team sees the same decision. */
const DISCARD_TAG = 'Suggestion discarded';
const APPLIED_TAG = 'Suggestion applied';
export interface AiOption extends OfferSuggestion {
  title: string;
  angle: string;
}
function suggestionFor(month: number, name: string) {
  return SUGGESTIONS[`${month}|${name}`] || SUGGESTIONS[`*|${name}`] || null;
}
function suggestionBody(o: any, sug: OfferSuggestion) {
  const body: any = {};
  const mech = { ...(o.mechanics || {}) };
  let mechChanged = false;
  for (const [k, v] of Object.entries(sug.mech || {}))
    if (JSON.stringify(mech[k]) !== JSON.stringify(v)) (mech[k] = v), (mechChanged = true);
  for (const [k, v] of Object.entries(sug.text || {}))
    if ((o as any)[k] !== v) {
      body[k] = v;
      if (k === 'benefit') body.customerCopy = v;
    }
  const pr = sug.prices?.[o.studio];
  if (pr) {
    if (Number(o.expected_asp) !== pr[0]) body.expected_asp = pr[0];
    if (Number(o.effective_discount) !== pr[1]) body.effective_discount = pr[1];
  }
  if (mechChanged) body.mechanics = mech;
  return body;
}
const sugImpact = (g: Group) =>
  g.rows.reduce((n, r) => {
    const pr = g.sug?.prices?.[r.studio];
    return pr ? n + (pr[0] - r.price) * r.buyers : n;
  }, 0);
const signedLakh = (n: number) => (Math.abs(n) < 500 ? '±₹0' : `${n > 0 ? '+' : '−'}${lakh(Math.abs(n))}`);

type Row = Record<string, string | number>;
const COLUMNS = [
  'Month',
  'Offer',
  'Team name',
  'Type',
  'Location',
  'The offer',
  'Who it is for',
  'When',
  'Price (₹)',
  'Effective discount (%)',
  'Buyers',
  'Planned revenue (₹)',
  'Full mechanics',
  'Why we run it',
  'Rules',
  'The data behind it',
];
function exportRows(list: Group[]): Row[] {
  return list.flatMap(g =>
    g.rows.map(r => ({
      Month: MONTHS[g.month - 1],
      Offer: g.name,
      'Team name': g.alt,
      Type: KINDS[g.kind].label,
      Location: r.studio,
      'The offer': g.simple,
      'Who it is for': g.audience,
      When: g.when,
      'Price (₹)': Math.round(r.price),
      'Effective discount (%)': r.discount,
      Buyers: r.buyers,
      'Planned revenue (₹)': Math.round(r.revenue),
      'Full mechanics': g.benefit,
      'Why we run it': g.objective,
      Rules: g.rules,
      'The data behind it': g.rationale,
    })),
  );
}
function save(name: string, blob: Blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const cell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
async function exportAs(kind: 'xlsx' | 'csv' | 'md' | 'json' | 'pdf', list: Group[], base: string) {
  const rows = exportRows(list);
  if (kind === 'pdf') return window.print();
  if (kind === 'csv') {
    const csv = [COLUMNS.map(cell).join(','), ...rows.map(r => COLUMNS.map(c => cell(r[c])).join(','))].join('\n');
    return save(`${base}.csv`, new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
  }
  if (kind === 'json')
    return save(`${base}.json`, new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' }));
  if (kind === 'md') {
    const md = [`# ${base.replace(/-/g, ' ')}`, ''];
    for (const g of list) {
      md.push(`## ${MONTHS[g.month - 1]} · ${g.name}`, '');
      if (g.alt) md.push(`*Team name: ${g.alt}*`, '');
      md.push(`**${KINDS[g.kind].label}.** ${g.simple}`, '');
      if (g.audience) md.push(`- **Who it is for:** ${g.audience}`);
      if (g.when) md.push(`- **When:** ${g.when}`);
      md.push('', '| Location | Price | Eff. | Buyers | Revenue |', '|---|---|---|---|---|');
      for (const r of g.rows)
        md.push(`| ${r.studio} | ${inr(r.price)} | ${r.discount}% | ${r.buyers} | ${lakh(r.revenue)} |`);
      md.push('', `**Full mechanics.** ${g.benefit}`, '');
      if (g.objective) md.push(`**Why we run it.** ${g.objective}`, '');
      if (g.rules) md.push(`**Rules.** ${g.rules}`, '');
      if (g.rationale) md.push(`**The data behind it.** ${g.rationale}`, '');
    }
    return save(`${base}.md`, new Blob([md.join('\n')], { type: 'text/markdown' }));
  }
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Planned offers', { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = COLUMNS.map(c => ({
    header: c,
    key: c,
    width: /mechanics|Why|data|Rules|The offer/.test(c) ? 60 : c === 'Offer' || c === 'Team name' ? 34 : 16,
  }));
  rows.forEach(r => ws.addRow(r));
  ws.getRow(1).font = { bold: true };
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF3F1EC' } };
  ws.eachRow((row, i) => i > 1 && (row.alignment = { vertical: 'top', wrapText: true }));
  ws.getColumn('Price (₹)').numFmt = '#,##,##0';
  ws.getColumn('Planned revenue (₹)').numFmt = '#,##,##0';
  ws.autoFilter = { from: 'A1', to: { row: 1, column: COLUMNS.length } };
  const buf = await wb.xlsx.writeBuffer();
  save(`${base}.xlsx`, new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
}

function ExportMenu({ onPick }: { onPick: (k: 'xlsx' | 'csv' | 'md' | 'json' | 'pdf') => void }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  const items: [any, string, string, React.ReactNode][] = [
    ['xlsx', 'Excel', '.xlsx · one row per offer and location', <FileSpreadsheet size={15} />],
    ['csv', 'CSV', '.csv · for Sheets or any tool', <FileText size={15} />],
    ['pdf', 'PDF', 'Print or save as PDF', <Printer size={15} />],
    ['md', 'Markdown', '.md · for docs and Notion', <FileText size={15} />],
    ['json', 'JSON', '.json · for systems', <FileJson size={15} />],
  ];
  return (
    <div className="po-export" ref={ref}>
      <button type="button" className="po-btn" onClick={() => setOpen(o => !o)} aria-expanded={open}>
        <Download size={14} /> Export <ChevronDown size={13} />
      </button>
      {open && (
        <div className="po-menu" role="menu">
          {items.map(([k, label, hint, icon]) => (
            <button key={k} type="button" role="menuitem" onClick={() => (setOpen(false), onPick(k))}>
              {icon}
              <span>
                <b>{label}</b>
                <small>{hint}</small>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function parseTags(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String);
  try {
    const a = JSON.parse(String(v || '[]'));
    return Array.isArray(a) ? a.map(String) : [];
  } catch {
    return [];
  }
}

/* Quick note + tags, edited in place on a card. Clicks here never open the drawer. */
function CardMarks({
  group,
  allTags,
  onSave,
  onTag,
}: {
  group: Group;
  allTags: string[];
  onSave: (patch: { notes?: string; tags?: string[] }) => Promise<void>;
  onTag: (t: string) => void;
}) {
  const [note, setNote] = React.useState(group.notes);
  const [adding, setAdding] = React.useState(false);
  const [draft, setDraft] = React.useState('');
  React.useEffect(() => setNote(group.notes), [group.notes]);
  const listId = `po-tags-${group.key.replace(/\W/g, '')}`;
  const addTag = () => {
    const t = draft.trim();
    setDraft('');
    setAdding(false);
    if (t && !group.tags.includes(t)) onSave({ tags: [...group.tags, t] });
  };
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();
  return (
    <div className="po-marks" onClick={stop} onKeyDown={stop}>
      <div className="po-tags">
        <Tag size={12} aria-hidden="true" />
        {group.tags.map(t => (
          <span key={t} className="po-tag">
            <button type="button" className="po-tag-name" onClick={() => onTag(t)} title={`Show offers tagged “${t}”`}>
              {t}
            </button>
            <button
              type="button"
              className="po-tag-x"
              aria-label={`Remove tag ${t}`}
              onClick={() => onSave({ tags: group.tags.filter(x => x !== t) })}
            >
              <X size={10} />
            </button>
          </span>
        ))}
        {adding ? (
          <>
            <input
              className="po-tag-input"
              autoFocus
              list={listId}
              value={draft}
              maxLength={40}
              placeholder="Tag"
              onChange={e => setDraft(e.target.value)}
              onBlur={addTag}
              onKeyDown={e => {
                if (e.key === 'Enter') addTag();
                if (e.key === 'Escape') setDraft(''), setAdding(false);
              }}
            />
            <datalist id={listId}>
              {allTags
                .filter(t => !group.tags.includes(t))
                .map(t => (
                  <option key={t} value={t} />
                ))}
            </datalist>
          </>
        ) : (
          <button type="button" className="po-tag-add" onClick={() => setAdding(true)} aria-label="Add tag">
            <Plus size={11} /> Tag
          </button>
        )}
      </div>
      <label className="po-note">
        <StickyNote size={12} aria-hidden="true" />
        <textarea
          rows={1}
          value={note}
          maxLength={3000}
          placeholder="Add a quick note…"
          onChange={e => setNote(e.target.value)}
          onBlur={() => note.trim() !== group.notes.trim() && onSave({ notes: note })}
          aria-label={`Note for ${group.name}`}
        />
      </label>
    </div>
  );
}

/* Rules text: drop the "When:" line (shown separately) and the boilerplate every offer carries,
   which the sheet states once in its footer instead. */
const BOILERPLATE = /No stacking with standing perks\.?\s*Max effective discount 25%\.?/gi;
function cleanRules(v: unknown): string {
  return String(v || '')
    .split('\n')
    .filter(l => l && !/^When:/i.test(l))
    .join(' ')
    .replace(BOILERPLATE, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
const range = (xs: number[], f: (n: number) => string) => {
  const v = xs.filter(n => Number.isFinite(n));
  if (!v.length) return '—';
  const lo = Math.min(...v),
    hi = Math.max(...v);
  return Math.round(lo * 10) === Math.round(hi * 10) ? f(lo) : `${f(lo)}–${f(hi)}`;
};
const tidyBenefit = (v: unknown) =>
  String(v || '')
    .replace(/^\s*How it works:\s*/i, '')
    .trim();
const pctTxt = (n: number) => `${Math.round(n * 10) / 10}%`;

function briefText(g: Group, year: number) {
  const lines = [
    `*${g.name}*${g.alt ? ` (${g.alt})` : ''}`,
    `${KINDS[g.kind].label} · ${MONTHS[g.month - 1]} ${year}`,
    '',
    ...(g.bullets.length ? ['*The offer:*', ...g.bullets.map(b => `• ${b}`)] : [`*The offer:* ${g.simple || g.benefit}`]),
  ];
  if (g.audience) lines.push(`*Who it is for:* ${g.audience}`);
  if (g.when) lines.push(`*When:* ${g.when}`);
  lines.push('', '*By location*');
  for (const r of g.rows)
    lines.push(
      `• ${r.studio}: ${r.price ? inr(r.price) : '—'} · ${pctTxt(r.discount)} eff. · ${r.buyers} buyers · ${r.revenue ? lakh(r.revenue) : '—'}`,
    );
  if (g.benefit && g.benefit !== g.simple) lines.push('', `*How it works:* ${g.benefit}`);
  if (g.objective) lines.push('', `*Why we run it:* ${g.objective}`);
  if (g.rules) lines.push('', `*Rules:* ${g.rules}`);
  lines.push('', '_One offer per purchase. No stacking with standing perks. Max 25% effective discount._');
  return lines.join('\n');
}

/* The offer sheet: a centred, print-ready brief for one offer, meant to be shared with the
   studio teams as is. ← → step through the offers in view; Esc closes. */
function OfferSheet({
  group: g,
  year,
  theme,
  list,
  onPick,
  onClose,
  toast,
  busy,
  onApply,
  onDiscard,
  onRestore,
  aiOptions = [],
  readOnly = false,
  aiBusy,
  onAskAi,
  onApplyOption,
  onDismissOption,
}: {
  group: Group;
  year: number;
  theme?: string;
  list: Group[];
  onPick: (g: Group) => void;
  onClose: () => void;
  toast: (msg: string, kind?: any) => void;
  busy?: boolean;
  onApply?: () => void;
  onDiscard?: () => void;
  onRestore?: () => void;
  aiOptions?: AiOption[];
  readOnly?: boolean;
  aiBusy?: boolean;
  onAskAi?: (brief: string) => void;
  onApplyOption?: (o: AiOption) => void;
  onDismissOption?: (index: number) => void;
}) {
  const [brief, setBrief] = React.useState('');
  const [aiOpen, setAiOpen] = React.useState(false);
  const at = list.findIndex(x => x.key === g.key);
  const prev = at > 0 ? list[at - 1] : null,
    next = at >= 0 && at < list.length - 1 ? list[at + 1] : null;
  const [copied, setCopied] = React.useState(false);
  const body = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input, textarea, select')) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && prev) onPick(prev);
      if (e.key === 'ArrowRight' && next) onPick(next);
    };
    window.addEventListener('keydown', k);
    document.body.classList.add('po-sheet-open');
    return () => {
      window.removeEventListener('keydown', k);
      document.body.classList.remove('po-sheet-open');
    };
  }, [prev, next, onPick, onClose]);
  React.useEffect(() => {
    body.current?.scrollTo({ top: 0 });
    setCopied(false);
  }, [g.key]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(briefText(g, year));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast('Copy failed: your browser blocked clipboard access.', 'error');
    }
  };
  const tot = { buyers: g.rows.reduce((n, r) => n + r.buyers, 0), revenue: g.rows.reduce((n, r) => n + r.revenue, 0) };
  return (
    <div className="po-scrim" onClick={onClose}>
      <div
        className={`po-sheet po-k-${g.kind}`}
        role="dialog"
        aria-modal="true"
        aria-label={g.name}
        onClick={e => e.stopPropagation()}
      >
        <header className="po-sheet-head">
          <div className="po-sheet-meta">
            <span className="po-chip">
              {KINDS[g.kind].icon}
              {KINDS[g.kind].label}
            </span>
            <span className="po-sheet-when">
              {MONTHS[g.month - 1]} {year}
              {theme ? ` · ${theme}` : ''}
            </span>
          </div>
          <button type="button" className="po-close" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </header>

        <div className="po-sheet-body" ref={body}>
          <div className="po-sheet-title">
            <h3>{g.name}</h3>
            {g.alt && (
              <p className="po-alt">
                <span>Team name</span>
                {g.alt}
              </p>
            )}
            {g.headline && <p className="po-quote">“{g.headline}”</p>}
          </div>

          {g.month === 4 && <ReceiptOfferArt name={g.name} />}
          {(OFFER_ART[g.name] || []).length > 0 && (
            <div className="po-art">
              {OFFER_ART[g.name].map(img => (
                <figure key={img.src}>
                  <a href={img.src} target="_blank" rel="noreferrer" title="Open full size">
                    <img src={img.src} alt={img.alt} loading="lazy" />
                  </a>
                  <figcaption>{img.caption}</figcaption>
                </figure>
              ))}
            </div>
          )}

          {!readOnly && g.sug && g.sugState === 'pending' && (
            <section className={`po-sugpanel is-${g.sug.kind}`}>
              <header>
                <span className={`po-sugkind is-${g.sug.kind}`}>
                  Suggested change · {SUGGESTION_KIND_LABEL[g.sug.kind]}
                </span>
                <span className="po-sugimpact">Revenue {signedLakh(sugImpact(g))}</span>
              </header>
              <p>{g.sug.why}</p>
              {g.rows.some(r => g.sug!.prices?.[r.studio]) && (
                <table className="po-split po-sugtable">
                  <thead>
                    <tr>
                      <th>Location</th>
                      <th>Price now</th>
                      <th>Suggested</th>
                      <th>Eff. now</th>
                      <th>Suggested</th>
                    </tr>
                  </thead>
                  <tbody>
                    {g.rows
                      .filter(r => g.sug!.prices?.[r.studio])
                      .map(r => {
                        const [p, d] = g.sug!.prices[r.studio];
                        return (
                          <tr key={r.studio}>
                            <td>{r.studio}</td>
                            <td>{inr(r.price)}</td>
                            <td>
                              <b>{inr(p)}</b>
                            </td>
                            <td>{pctTxt(r.discount)}</td>
                            <td>
                              <b>{pctTxt(d)}</b>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              )}
              {g.sug.mech?.simple && g.sug.mech.simple !== g.simple && (
                <p className="po-sugnew">
                  <span>Suggested offer</span>
                  {g.sug.mech.simple}
                </p>
              )}
              {g.sug.text?.headline && g.sug.text.headline !== g.headline && (
                <p className="po-sugnew">
                  <span>Suggested headline</span>“{g.sug.text.headline}”
                </p>
              )}
              {g.sug.text?.benefit && (
                <details>
                  <summary>Suggested full mechanics</summary>
                  <p>{g.sug.text.benefit}</p>
                </details>
              )}
              <div className="po-sugbtns">
                <button type="button" className="po-btn is-ghost" disabled={busy} onClick={onDiscard}>
                  Discard
                </button>
                <button type="button" className="po-btn" disabled={busy} onClick={onApply}>
                  {busy ? 'Applying…' : 'Apply to all locations'}
                </button>
              </div>
            </section>
          )}
          {!readOnly && g.sug && g.sugState === 'discarded' && (
            <p className="po-sugnote-line">
              A suggested change for this offer was discarded.{' '}
              <button type="button" className="po-linkbtn" onClick={onRestore}>
                Show it again
              </button>
            </p>
          )}
          {!readOnly && g.sug && g.sugState === 'applied' && (
            <p className="po-sugnote-line">The suggested change has been applied.</p>
          )}

          {onAskAi && !readOnly && (
            <section className={`po-ai ${aiOpen || aiOptions.length ? 'is-open' : ''}`}>
              <header>
                <span className="po-ai-title">
                  <Sparkles size={14} /> New options with AI
                </span>
                {!aiOpen && !aiOptions.length && (
                  <button type="button" className="po-btn is-ghost" onClick={() => setAiOpen(true)}>
                    Ask AI for options
                  </button>
                )}
              </header>
              {(aiOpen || aiOptions.length > 0) && (
                <form
                  className="po-ai-form"
                  onSubmit={e => {
                    e.preventDefault();
                    onAskAi(brief.trim());
                  }}
                >
                  <label htmlFor={`po-ai-${g.key}`} className="po-ai-label">
                    Brief (optional)
                  </label>
                  <textarea
                    id={`po-ai-${g.key}`}
                    rows={2}
                    maxLength={1000}
                    value={brief}
                    placeholder="e.g. make it bolder for April, protect the cash price, or focus on 6-month upgrades"
                    onChange={e => setBrief(e.target.value)}
                  />
                  <button type="submit" className="po-btn" disabled={aiBusy}>
                    {aiBusy ? 'Thinking…' : aiOptions.length ? 'Get new options' : 'Get options'}
                  </button>
                </form>
              )}
              {aiOptions.map((o, idx) => (
                <article key={`${o.title}-${idx}`} className={`po-aiopt is-${o.angle}`}>
                  <header>
                    <b>{o.title}</b>
                    <span className="po-aiangle">{o.angle}</span>
                  </header>
                  <p className="po-aisimple">{o.mech?.simple}</p>
                  {o.text?.headline && <p className="po-quote">“{o.text.headline}”</p>}
                  <p className="po-aiwhy">{o.why}</p>
                  {Object.keys(o.prices || {}).length > 0 && (
                    <table className="po-split po-sugtable">
                      <thead>
                        <tr>
                          <th>Location</th>
                          <th>Price now</th>
                          <th>Option</th>
                          <th>Eff. now</th>
                          <th>Option</th>
                        </tr>
                      </thead>
                      <tbody>
                        {g.rows
                          .filter(r => o.prices[r.studio])
                          .map(r => (
                            <tr key={r.studio}>
                              <td>{r.studio}</td>
                              <td>{inr(r.price)}</td>
                              <td>
                                <b>{inr(o.prices[r.studio][0])}</b>
                              </td>
                              <td>{pctTxt(r.discount)}</td>
                              <td>
                                <b>{pctTxt(o.prices[r.studio][1])}</b>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  )}
                  <details>
                    <summary>Full mechanics</summary>
                    <p>{o.text?.benefit}</p>
                  </details>
                  <div className="po-sugbtns">
                    <button
                      type="button"
                      className="po-btn is-ghost"
                      disabled={busy}
                      onClick={() => onDismissOption?.(idx)}
                    >
                      Discard
                    </button>
                    <button type="button" className="po-btn" disabled={busy} onClick={() => onApplyOption?.(o)}>
                      {busy ? 'Applying…' : 'Apply this option'}
                    </button>
                  </div>
                </article>
              ))}
            </section>
          )}

          <dl className="po-facts">
            <div>
              <dt>Planned revenue</dt>
              <dd>{tot.revenue ? lakh(tot.revenue) : '—'}</dd>
            </div>
            <div>
              <dt>Buyers</dt>
              <dd>{tot.buyers || '—'}</dd>
            </div>
            <div>
              <dt>Effective discount</dt>
              <dd>
                {range(
                  g.rows.map(r => r.discount),
                  pctTxt,
                )}
              </dd>
            </div>
            <div>
              <dt>Locations</dt>
              <dd>{g.rows.length === 4 ? 'All four' : g.rows.map(r => SHORT[r.studio]).join(' · ')}</dd>
            </div>
          </dl>

          <section className="po-offer">
            <h5>
              <Gift size={13} /> The offer
            </h5>
            {g.bullets.length ? (
              <ul className="po-offer-bullets">
                {g.bullets.map(b => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            ) : (
              <p>{g.simple || g.benefit}</p>
            )}
          </section>

          {(g.audience || g.when) && (
            <div className="po-two">
              {g.audience && (
                <section>
                  <h5>
                    <Users size={13} /> Who it is for
                  </h5>
                  <p>{g.audience}</p>
                </section>
              )}
              {g.when && (
                <section>
                  <h5>
                    <CalendarHeart size={13} /> When
                  </h5>
                  <p>{g.when}</p>
                </section>
              )}
            </div>
          )}

          <section className="po-table-wrap">
            <h5>By location</h5>
            <table className="po-split">
              <thead>
                <tr>
                  <th>Location</th>
                  <th>Price</th>
                  <th>Eff. discount</th>
                  <th>Buyers</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {g.rows.map(r => (
                  <tr key={r.studio}>
                    <td>{r.studio}</td>
                    <td>{r.price ? inr(r.price) : '—'}</td>
                    <td>
                      <span className={`po-disc ${r.discount > 20 ? 'is-high' : ''}`}>{pctTxt(r.discount)}</span>
                    </td>
                    <td>{r.buyers}</td>
                    <td>{r.revenue ? lakh(r.revenue) : '—'}</td>
                  </tr>
                ))}
              </tbody>
              {g.rows.length > 1 && (
                <tfoot>
                  <tr>
                    <td>Total</td>
                    <td />
                    <td />
                    <td>{tot.buyers}</td>
                    <td>{tot.revenue ? lakh(tot.revenue) : '—'}</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </section>

          <div className="po-more">
            {g.benefit && g.benefit !== g.simple && (
              <section>
                <h5>How it works</h5>
                <p>{g.benefit}</p>
              </section>
            )}
            {g.objective && (
              <section>
                <h5>Why we run it</h5>
                <p>{g.objective}</p>
              </section>
            )}
            {g.rules && (
              <section>
                <h5>Rules</h5>
                <p>{g.rules}</p>
              </section>
            )}
            {g.rationale && (
              <section>
                <h5>The evidence</h5>
                <p>{g.rationale}</p>
              </section>
            )}
          </div>
          <p className="po-fine">
            One offer per purchase. No stacking with standing perks. Effective discount never above 25%, with extras
            valued at list price.
          </p>
        </div>

        <footer className="po-sheet-foot">
          <div className="po-step">
            <button
              type="button"
              className="po-btn"
              disabled={!prev}
              onClick={() => prev && onPick(prev)}
              aria-label="Previous offer"
            >
              <ChevronLeft size={15} />
            </button>
            <span>
              {at + 1} of {list.length}
            </span>
            <button
              type="button"
              className="po-btn"
              disabled={!next}
              onClick={() => next && onPick(next)}
              aria-label="Next offer"
            >
              <ChevronRight size={15} />
            </button>
          </div>
          <div className="po-step">
            <button type="button" className="po-btn" onClick={() => window.print()}>
              <Printer size={14} /> Print
            </button>
            <CopyEmailButton toast={toast} label="Copy as email" build={() => offerEmail(g, year)} />
            <button type="button" className="po-btn is-primary" onClick={copy}>
              {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy for WhatsApp'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

/* Signed-in users copy the shareable, read-only link (opens without signing in). */
function ShareLinkButton({ year, toast }: { year: number; toast: (m: string, k?: any) => void }) {
  const [done, setDone] = React.useState(false);
  return (
    <button
      type="button"
      className="po-btn is-ghost"
      title="Copies a read-only link that opens without signing in"
      onClick={async () => {
        try {
          const r = await api(`/offers-board/share-link?year=${year}`);
          await navigator.clipboard.writeText(r.url);
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        } catch (e: any) {
          toast(`Could not copy the link: ${e?.message || e}`, 'error');
        }
      }}
    >
      {done ? <Check size={14} /> : <ArrowUpRight size={14} />} {done ? 'Link copied' : 'Copy share link'}
    </button>
  );
}

function useYearOffers(year: number) {
  const pub = React.useContext(PublicBoardContext);
  const [rows, setRows] = React.useState<any[] | null>(
    pub ? pub.offers.filter(o => o.month && STUDIOS.includes(o.studio)) : null,
  );
  const [error, setError] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (pub) return;
    let live = true;
    (async () => {
      const all: any[] = [];
      for (let page = 1; page < 20; page++) {
        const r = await api(`/offers?year=${year}&limit=100&page=${page}`);
        all.push(...r.rows);
        if (r.rows.length < 100) break;
      }
      if (live) setRows(all.filter(o => o.month && STUDIOS.includes(o.studio)));
    })().catch(e => live && setError(String(e?.message || e)));
    return () => {
      live = false;
    };
  }, [year]);
  return { rows, error, setRows };
}

type View = 'cards' | 'table' | 'calendar' | 'types' | 'locations' | 'targets' | 'requirements' | 'suggestions';
const VIEWS: [View, string][] = [
  ['cards', 'Cards'],
  ['table', 'Table'],
  ['calendar', 'Calendar'],
  ['types', 'By type'],
  ['locations', 'By location'],
  ['targets', 'Targets'],
  ['requirements', 'Requirements'],
  ['suggestions', 'Suggestions'],
];
const viewFromHash = (): View => {
  const h = (typeof location !== 'undefined' ? location.hash : '').replace('#', '');
  return (VIEWS.find(([v]) => v === h)?.[0] as View) || 'cards';
};

export default function PlannedOffers({
  themes,
  standalone = false,
}: {
  themes: Record<number, string>;
  standalone?: boolean;
}) {
  const { boot, studioId, year, toast } = useApp();
  const pubBoard = React.useContext(PublicBoardContext);
  const readOnly = Boolean(pubBoard);
  // The signed key behind the shareable link also signs the calendar feed (Google / Apple / .ics).
  const [boardKey, setBoardKey] = React.useState<string | null>(pubBoard?.key || null);
  // Kemps Corner's plan opens by default; ?loc=Bandra (or loc=all) in the link picks another view.
  const [loc, setLoc] = React.useState<string>(() => {
    const q = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('loc');
    if (q === 'all') return '';
    return q && STUDIOS.includes(q) ? q : 'Kemps Corner';
  });
  const studioName = standalone ? loc || undefined : boot.studios.find(s => s.id === studioId)?.name;
  const [view, setViewState] = React.useState<View>(standalone ? viewFromHash() : 'cards');
  if (readOnly && view === 'suggestions') setViewState('cards');
  const setView = (v: View) => {
    setViewState(v);
    if (standalone) history.replaceState(null, '', `#${v}`);
  };
  React.useEffect(() => {
    if (!standalone) return;
    const f = () => setViewState(viewFromHash());
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, [standalone]);
  const { rows, error, setRows } = useYearOffers(year);
  React.useEffect(() => {
    if (boardKey || readOnly || view !== 'calendar') return;
    api(`/offers-board/share-link?year=${year}`)
      .then(r => setBoardKey(r.key))
      .catch(() => {});
  }, [boardKey, readOnly, view, year]);
  const bd = useBreakdown(year);
  const saveMarks = React.useCallback(
    async (g: Group, patch: { notes?: string; tags?: string[] }) => {
      const body: any = {};
      if ('notes' in patch) body.performanceNotes = patch.notes ?? '';
      if ('tags' in patch) body.tags = patch.tags;
      const ids = new Set(g.ids);
      // Optimistic: every location's copy of the offer carries the same note and tags.
      setRows(prev =>
        (prev || []).map(o =>
          ids.has(Number(o.id))
            ? {
                ...o,
                ...('notes' in patch ? { performance_notes: patch.notes?.trim() || null } : {}),
                ...('tags' in patch ? { plan_tags: JSON.stringify(patch.tags) } : {}),
              }
            : o,
        ),
      );
      try {
        await Promise.all(
          g.ids.map(id => api(`/offers/${id}/planning`, { method: 'PATCH', body: JSON.stringify(body) })),
        );
      } catch (e: any) {
        toast(`Could not save: ${e?.message || e}`, 'error');
      }
    },
    [setRows, toast],
  );
  // Every location's copy of each offer, regardless of the location filter: Apply and Discard act on all of them.
  const allByKey = React.useMemo(() => {
    const m = new Map<string, any[]>();
    for (const o of rows || []) {
      const k = `${o.month}|${o.name}`;
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(o);
    }
    return m;
  }, [rows]);
  const tagAll = async (g: Group, edit: (tags: string[]) => string[]) => {
    const every = allByKey.get(g.key) || g.raw;
    const next = new Map(every.map(o => [Number(o.id), edit(parseTags(o.plan_tags))]));
    setRows(prev =>
      (prev || []).map(o => (next.has(Number(o.id)) ? { ...o, plan_tags: JSON.stringify(next.get(Number(o.id))) } : o)),
    );
    const res = await Promise.allSettled(
      [...next].map(([id, tags]) => api(`/offers/${id}/planning`, { method: 'PATCH', body: JSON.stringify({ tags }) })),
    );
    if (res.some(r => r.status === 'rejected')) toast('Some locations could not be updated. Try again.', 'error');
  };
  /* Apply writes the new terms to every location's copy of the offer (versioned and audited by the
     offer route), then marks them all "Suggestion applied" so the suggestion stops showing. */
  const applySuggestion = async (g: Group, sug: OfferSuggestion | null = g.sug, label = 'the suggestion') => {
    if (!sug) return;
    setBusy(g.key);
    const every = allByKey.get(g.key) || g.raw;
    const updated = new Map<number, any>();
    const results = await Promise.allSettled(
      every.map(async o => {
        const body = suggestionBody(o, sug);
        if (!Object.keys(body).length) return;
        body.reason = `Applied ${label} from Planned offers`;
        const after = await api(`/offers/${o.id}`, { method: 'PATCH', body: JSON.stringify(body) });
        updated.set(Number(o.id), {
          ...o,
          ...after,
          studio: o.studio,
          mechanics: typeof after.mechanics === 'string' ? JSON.parse(after.mechanics || '{}') : after.mechanics,
        });
      }),
    );
    if (updated.size) setRows(prev => (prev || []).map(o => updated.get(Number(o.id)) || o));
    const failed = results.filter(r => r.status === 'rejected') as PromiseRejectedResult[];
    if (failed.length) {
      toast(
        `Could not apply to ${failed.length} location${failed.length === 1 ? '' : 's'}: ${failed[0].reason?.message || failed[0].reason}`,
        'error',
      );
    } else {
      await tagAll(g, t => [...t.filter(x => x !== DISCARD_TAG && x !== APPLIED_TAG), APPLIED_TAG]);
      toast(`Applied ${label} to ${g.name} at ${every.length} location${every.length === 1 ? '' : 's'}.`, 'success');
    }
    setBusy(null);
  };
  const discardSuggestion = (g: Group) => tagAll(g, t => [...t.filter(x => x !== DISCARD_TAG), DISCARD_TAG]);
  const restoreSuggestion = (g: Group) => tagAll(g, t => t.filter(x => x !== DISCARD_TAG && x !== APPLIED_TAG));
  const [aiOptions, setAiOptions] = React.useState<Record<string, AiOption[]>>({});
  const [aiBusy, setAiBusy] = React.useState<string | null>(null);
  const askAi = async (g: Group, brief: string) => {
    setAiBusy(g.key);
    try {
      const ids = (allByKey.get(g.key) || g.raw).map(o => Number(o.id));
      const r = await api('/copilot/offer-suggestions', {
        method: 'POST',
        body: JSON.stringify({ offerIds: ids, brief }),
      });
      setAiOptions(prev => ({ ...prev, [g.key]: r.options || [] }));
      if (!r.options?.length) toast('The AI returned no options. Try a different brief.', 'error');
    } catch (e: any) {
      toast(e?.message || String(e), 'error');
    } finally {
      setAiBusy(null);
    }
  };
  const [month, setMonth] = React.useState<number | null>(null);
  const [kinds, setKinds] = React.useState<Set<Kind>>(new Set());
  const [q, setQ] = React.useState('');
  const [openKey, setOpenKey] = React.useState<string | null>(null);
  const setOpen = (g: Group | null) => setOpenKey(g ? g.key : null);
  const [sortBy, setSortBy] = React.useState<{ k: 'month' | 'name' | 'revenue' | 'discount' | 'buyers'; dir: 1 | -1 }>({
    k: 'month',
    dir: 1,
  });
  const [busy, setBusy] = React.useState<string | null>(null);

  const groups = React.useMemo(() => {
    const map = new Map<string, Group>();
    for (const o of rows || []) {
      if (studioName && o.studio !== studioName) continue;
      const key = `${o.month}|${o.name}`;
      let g = map.get(key);
      if (!g) {
        const rules = cleanRules(o.redemption_conditions);
        g = {
          key,
          ids: [],
          notes: '',
          tags: [],
          month: o.month,
          name: o.name,
          alt: String(o.mechanics?.altName || ''),
          kind: kindOf(o),
          headline: o.headline || '',
          simple: o.mechanics?.simple || '',
          objective: o.objective || '',
          benefit: tidyBenefit(o.benefit),
          bullets: bulletsOf(o),
          audience: o.audience || '',
          when: o.mechanics?.when || '',
          rules,
          rationale: o.rationale || '',
          revenue: 0,
          buyers: 0,
          discount: 0,
          rows: [],
          raw: [],
          start: o.validity_start || null,
          end: o.validity_end || null,
          sug: null,
          sugState: null,
        };
        map.set(key, g);
      }
      // The card's words come from the first location in STUDIOS order (Kemps Corner's prices).
      if (g.rows.length && STUDIOS.indexOf(o.studio) < Math.min(...g.rows.map(r => STUDIOS.indexOf(r.studio)))) {
        Object.assign(g, {
          headline: o.headline || g.headline,
          alt: o.mechanics?.altName || g.alt,
          simple: o.mechanics?.simple || g.simple,
          objective: o.objective || g.objective,
          benefit: tidyBenefit(o.benefit) || g.benefit,
          bullets: bulletsOf(o).length ? bulletsOf(o) : g.bullets,
          audience: o.audience || g.audience,
          when: o.mechanics?.when || g.when,
          rationale: o.rationale || g.rationale,
          kind: kindOf(o),
        });
      }
      g.ids.push(Number(o.id));
      if (!g.notes && o.performance_notes) g.notes = String(o.performance_notes);
      for (const t of parseTags(o.plan_tags)) if (!g.tags.includes(t)) g.tags.push(t);
      const rev = Number(o.expected_revenue || 0),
        b = Number(o.target_purchases || 0);
      g.revenue += rev;
      g.buyers += b;
      g.raw.push(o);
      g.rows.push({
        id: Number(o.id),
        studio: o.studio,
        price: Number(o.expected_asp || 0),
        buyers: b,
        revenue: rev,
        discount: Number(o.effective_discount || 0),
      });
    }
    for (const g of map.values()) {
      g.rows.sort((a, b) => STUDIOS.indexOf(a.studio) - STUDIOS.indexOf(b.studio));
      g.discount = Math.max(...g.rows.map(r => r.discount));
      // A flash sale at any location is a flash sale on the board, whatever slot the others use.
      if (g.raw.some(o => kindOf(o) === 'flash')) g.kind = 'flash';
      g.sug = suggestionFor(g.month, g.name);
      if (g.sug) {
        // The decision is saved as a tag on every location's copy, so it survives later edits and filters.
        const every = allByKey.get(g.key) || g.raw;
        const tags = every.flatMap(o => parseTags(o.plan_tags));
        const done = every.every(o => Object.keys(suggestionBody(o, g.sug!)).length === 0);
        g.sugState =
          tags.includes(APPLIED_TAG) || done ? 'applied' : tags.includes(DISCARD_TAG) ? 'discarded' : 'pending';
      }
    }
    return [...map.values()].sort(
      (a, b) => a.month - b.month || kindRank(a.kind) - kindRank(b.kind) || b.revenue - a.revenue,
    );
  }, [rows, studioName, allByKey]);

  const shown = groups.filter(
    g =>
      (month === null || g.month === month) &&
      (kinds.size === 0 || kinds.has(g.kind)) &&
      (!q ||
        `${g.name} ${g.alt} ${g.headline} ${g.benefit} ${g.audience} ${g.notes} ${g.tags.join(' ')}`
          .toLowerCase()
          .includes(q.toLowerCase())),
  );
  const byMonth = MONTHS.map((_, i) => groups.filter(g => g.month === i + 1));
  const peak = Math.max(1, ...byMonth.map(m => m.reduce((n, g) => n + g.revenue, 0)));
  const total = groups.reduce((n, g) => n + g.revenue, 0);
  const allTags = React.useMemo(() => [...new Set(groups.flatMap(g => g.tags))].sort(), [groups]);

  const open = openKey ? groups.find(g => g.key === openKey) || null : null;
  const scope = scopeBreakdown(bd.data, studioName);
  const annualTarget = scope?.total.target || 0;
  const tPeak = Math.max(peak, ...(scope?.months.map(m => m.target) || [0]));
  const pendingAll = readOnly ? [] : groups.filter(g => g.sugState === 'pending');
  const sorted = [...shown].sort((a, b) => {
    const k = sortBy.k;
    const v =
      k === 'name'
        ? a.name.localeCompare(b.name)
        : k === 'month'
          ? a.month - b.month || kindRank(a.kind) - kindRank(b.kind) || b.revenue - a.revenue
          : (a as any)[k] - (b as any)[k];
    return v * sortBy.dir;
  });
  const sortHead = (k: typeof sortBy.k, label: string, num = false) => (
    <th
      className={num ? 'num' : ''}
      aria-sort={sortBy.k === k ? (sortBy.dir === 1 ? 'ascending' : 'descending') : 'none'}
    >
      <button
        type="button"
        onClick={() => setSortBy(s => ({ k, dir: s.k === k ? (s.dir === 1 ? -1 : 1) : num ? -1 : 1 }))}
      >
        {label}
        {sortBy.k === k ? (sortBy.dir === 1 ? ' ↑' : ' ↓') : ''}
      </button>
    </th>
  );
  const sugBadge = (g: Group) =>
    !readOnly && g.sugState === 'pending' ? (
      <span className={`po-sugbadge is-${g.sug!.kind}`} title={g.sug!.why}>
        Suggestion
      </span>
    ) : null;
  const priceRange = (g: Group) => {
    const ps = g.rows.map(r => r.price).filter(Boolean);
    if (!ps.length) return '—';
    const lo = Math.min(...ps),
      hi = Math.max(...ps);
    return lo === hi ? inr(lo) : `${inr(lo)}–${inr(hi)}`;
  };

  if (error) return <p className="po-empty">Could not load the offers: {error}</p>;
  if (!rows) return <Loading label="Gathering the year's offers…" />;

  const toggle = (k: Kind) =>
    setKinds(prev => {
      const n = new Set(prev);
      n.has(k) ? n.delete(k) : n.add(k);
      return n;
    });

  return (
    <div className="po">
      <header className="po-hero">
        <div className="po-hero-copy">
          <span className="po-eyebrow">
            {studioName || 'All four locations'} · {year} sales plan
          </span>
          <h2>{standalone ? `${year} Planned Offers` : 'Planned offers'}</h2>
          <p>
            Every offer, target and activation in the {year} plan.
            {pendingAll.length > 0 && (
              <>
                {' '}
                <button type="button" className="po-linkbtn" onClick={() => setView('suggestions')}>
                  {pendingAll.length} suggested change{pendingAll.length === 1 ? '' : 's'} to review
                </button>
              </>
            )}
          </p>
        </div>
        {standalone && !readOnly && <ShareLinkButton year={year} toast={toast} />}
        <ExportMenu
          onPick={k =>
            exportAs(
              k,
              shown,
              `p57-planned-offers-${year}${studioName ? '-' + studioName.toLowerCase().replace(/\s+/g, '-') : ''}${month ? '-' + MONTHS[month - 1].toLowerCase() : ''}`,
            )
          }
        />
      </header>
      <div className="po-kpis">
        <div className="po-kpi is-hero">
          <span>{year} target</span>
          <b>{annualTarget ? `₹${(annualTarget / 1e7).toFixed(2)} Cr` : '—'}</b>
          <small>{scope ? `${growthTxt(scope.total.growth)} on last year` : 'Loading targets…'}</small>
        </div>
        <div className="po-kpi">
          <span>Planned offer revenue</span>
          <b>{lakh(total)}</b>
          <small>{annualTarget ? `${Math.round((total / annualTarget) * 100)}% of target` : ' '}</small>
        </div>
        <div className="po-kpi">
          <span>Funnel needed</span>
          <b>{scope ? `${intTxt(scope.total.leads)} → ${intTxt(scope.total.newPaying)}` : '—'}</b>
          <small>leads → new buyers</small>
        </div>
        <div className="po-kpi">
          <span>Offers</span>
          <b>{groups.length}</b>
          <small>{groups.reduce((n, g) => n + g.buyers, 0).toLocaleString('en-IN')} planned buyers</small>
        </div>
        {readOnly ? (
          <div className="po-kpi">
            <span>Locations</span>
            <b>4</b>
            <small>Mumbai and Bengaluru</small>
          </div>
        ) : (
          <div className="po-kpi">
            <span>Suggestions</span>
            <b>{pendingAll.length}</b>
            <small>open to review</small>
          </div>
        )}
      </div>

      <div className="po-viewbar">
        <nav className="po-views" aria-label="View">
          {VIEWS.filter(([v]) => !readOnly || v !== 'suggestions').map(([v, label]) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
              {label}
              {v === 'suggestions' && pendingAll.length > 0 && <em>{pendingAll.length}</em>}
            </button>
          ))}
        </nav>
        {standalone && (
          <label className="po-loc">
            <span>Location</span>
            <select value={loc} onChange={e => setLoc(e.target.value)}>
              <option value="">All four</option>
              {STUDIOS.map(s => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="po-ribbon" role="tablist" aria-label="Months">
        <button type="button" className={month === null ? 'is-on' : ''} onClick={() => setMonth(null)}>
          <b>All</b>
          <small>{groups.length} offers</small>
        </button>
        {MONTHS.map((m, i) => {
          const rev = byMonth[i].reduce((n, g) => n + g.revenue, 0);
          return (
            <button
              key={m}
              type="button"
              className={`${month === i + 1 ? 'is-on' : ''} ${i === 3 ? 'is-anniv' : ''}`}
              onClick={() => setMonth(month === i + 1 ? null : i + 1)}
              title={`${themes[i + 1] || m}${scope ? ` · target ${lakh(scope.months[i].target)} · offers ${lakh(rev)}` : ''}`}
            >
              {scope && (
                <span
                  className="po-bar is-target"
                  style={{ height: `${Math.max(3, (scope.months[i].target / tPeak) * 30)}px` }}
                />
              )}
              <span className="po-bar" style={{ height: `${Math.max(3, (rev / tPeak) * 30)}px` }} />
              <b>{m.slice(0, 3)}</b>
              <small>{byMonth[i].length}</small>
            </button>
          );
        })}
      </div>

      <div className="po-filters">
        <div className="po-kinds">
          {(Object.keys(KINDS) as Kind[])
            .filter(k => groups.some(g => g.kind === k))
            .map(k => (
              <button
                key={k}
                type="button"
                className={`po-kind po-k-${k} ${kinds.has(k) ? 'is-on' : ''}`}
                onClick={() => toggle(k)}
                title={KINDS[k].brief}
              >
                {KINDS[k].icon}
                {KINDS[k].label}
                <em>{groups.filter(g => g.kind === k).length}</em>
              </button>
            ))}
        </div>
        <label className="po-search">
          <Search size={14} />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search offers, perks, audiences" />
        </label>
      </div>

      {view === 'cards' &&
        MONTHS.map((m, i) => {
          const list = shown.filter(g => g.month === i + 1);
          if (!list.length) return null;
          const rev = list.reduce((n, g) => n + g.revenue, 0);
          return (
            <section key={m} className={`po-month ${i === 3 ? 'is-anniv' : ''}`}>
              <header>
                <span className="po-mnum">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{m}</h3>
                  {themes[i + 1] && <p>{themes[i + 1]}</p>}
                </div>
                <span className="po-msum">
                  {list.length} offers · {lakh(rev)}
                </span>
              </header>
              {scope && (
                <div className="po-mtarget">
                  <div className="po-mt-main">
                    <span>Month target</span>
                    <b>{lakh(scope.months[i].target)}</b>
                    <small>
                      {growthTxt(scope.months[i].growth)} on {lakh(scope.months[i].lastYear)}
                    </small>
                  </div>
                  <div className="po-mt-cov">
                    <span>
                      Offers cover <b>{Math.round((rev / scope.months[i].target) * 100)}%</b>
                    </span>
                    <i>
                      <em style={{ width: `${Math.min(100, (rev / scope.months[i].target) * 100)}%` }} />
                    </i>
                  </div>
                  {(
                    [
                      ['Leads', scope.months[i].leads],
                      ['Trials', scope.months[i].firstVisits],
                      ['New buyers', scope.months[i].newPaying],
                      ['Existing paying', scope.months[i].existingPaying],
                    ] as [string, number][]
                  ).map(([l, v]) => (
                    <div key={l} className="po-mt-fig">
                      <span>{l}</span>
                      <b>{intTxt(v)}</b>
                    </div>
                  ))}
                  <div className="po-mt-fig">
                    <span>New / existing</span>
                    <b>
                      {lakh(scope.months[i].newRevenue)} / {lakh(scope.months[i].existingRevenue)}
                    </b>
                  </div>
                </div>
              )}
              <div className="po-grid">
                {list.map((g, k) => (
                  <div
                    key={g.key}
                    role="button"
                    tabIndex={0}
                    className={`po-card po-k-${g.kind}`}
                    style={{ animationDelay: `${k * 40}ms` }}
                    onClick={() => setOpen(g)}
                    onKeyDown={e =>
                      (e.key === 'Enter' || e.key === ' ') &&
                      e.target === e.currentTarget &&
                      (e.preventDefault(), setOpen(g))
                    }
                  >
                    <span className="po-card-kind">
                      {KINDS[g.kind].icon}
                      {KINDS[g.kind].label}
                      {sugBadge(g)}
                    </span>
                    {g.kind === 'flash' && g.when && (
                      <span className="po-flash-when">
                        <Zap size={12} /> {g.when}
                      </span>
                    )}
                    <h4>{g.name}</h4>
                    {g.alt && <p className="po-card-alt">{g.alt}</p>}
                    {g.bullets.length ? (
                      <ul className="po-card-bullets">
                        {g.bullets.map(b => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    ) : (
                      (g.benefit || g.simple || g.headline) && (
                        <p className="po-card-line">{g.benefit || g.simple || g.headline}</p>
                      )
                    )}
                    <dl className="po-card-facts">
                      {g.audience && (
                        <div>
                          <dt>For</dt>
                          <dd>{g.audience}</dd>
                        </div>
                      )}
                      {g.when && g.kind !== 'flash' && (
                        <div>
                          <dt>When</dt>
                          <dd>{g.when}</dd>
                        </div>
                      )}
                      <div>
                        <dt>Price</dt>
                        <dd>
                          {g.rows
                            .map(r => `${g.rows.length > 1 ? `${SHORT[r.studio]} ` : ''}${r.price ? inr(r.price) : '—'}`)
                            .join(' · ')}
                        </dd>
                      </div>
                    </dl>
                    <div className="po-card-figs">
                      <span>
                        <b>{g.revenue ? lakh(g.revenue) : '—'}</b>
                        <small>planned</small>
                      </span>
                      <span>
                        <b>{g.buyers || '—'}</b>
                        <small>buyers</small>
                      </span>
                      <span>
                        <b>{g.discount ? `${Math.round(g.discount)}%` : '0%'}</b>
                        <small>eff. disc.</small>
                      </span>
                    </div>
                    <span className="po-dots">
                      {STUDIOS.map(s => (
                        <i key={s} className={g.rows.some(r => r.studio === s) ? 'on' : ''} title={s}>
                          {SHORT[s]}
                        </i>
                      ))}
                      <ArrowUpRight size={14} className="po-go" />
                    </span>
                    {!readOnly && <CardMarks group={g} allTags={allTags} onSave={p => saveMarks(g, p)} onTag={setQ} />}
                  </div>
                ))}
              </div>
            </section>
          );
        })}

      {view === 'table' && shown.length > 0 && (
        <div className="po-tablewrap">
          <table className="po-table">
            <thead>
              <tr>
                {sortHead('month', 'Month')}
                {sortHead('name', 'Offer')}
                <th>Type</th>
                <th>Locations</th>
                <th className="num">Price</th>
                {sortHead('discount', 'Eff. disc.', true)}
                {sortHead('buyers', 'Buyers', true)}
                {sortHead('revenue', 'Revenue', true)}
              </tr>
            </thead>
            <tbody>
              {sorted.map(g => (
                <tr
                  key={g.key}
                  className={`po-k-${g.kind}`}
                  onClick={() => setOpen(g)}
                  tabIndex={0}
                  onKeyDown={e => e.key === 'Enter' && setOpen(g)}
                >
                  <td>{MONTHS[g.month - 1].slice(0, 3)}</td>
                  <td>
                    <b>{g.name}</b> {sugBadge(g)}
                    {g.alt && <span className="po-sub">{g.alt}</span>}
                  </td>
                  <td>
                    <span className="po-typedot">{KINDS[g.kind].label}</span>
                  </td>
                  <td className="po-nowrap">{g.rows.map(r => SHORT[r.studio]).join(' · ')}</td>
                  <td className="num po-nowrap">{priceRange(g)}</td>
                  <td className="num">
                    <span className={`po-disc ${g.discount > 20 ? 'is-high' : ''}`}>{pctTxt(g.discount)}</span>
                  </td>
                  <td className="num">{g.buyers}</td>
                  <td className="num">{g.revenue ? lakh(g.revenue) : '—'}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={6}>{shown.length} offers</td>
                <td className="num">{shown.reduce((n, g) => n + g.buyers, 0)}</td>
                <td className="num">{lakh(shown.reduce((n, g) => n + g.revenue, 0))}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {view === 'calendar' && (
        <OfferCalendar
          icsUrl={
            boardKey
              ? `${window.location.origin}/api/public/offers-board.ics?year=${year}&key=${encodeURIComponent(boardKey)}${studioName ? `&loc=${encodeURIComponent(studioName)}` : ''}`
              : null
          }
          scopeLabel={studioName || 'All four locations'}
          groups={groups.filter(g => !q || shown.includes(g))}
          year={year}
          initialMonth={month}
          targets={scope?.months || null}
          kindsOn={kinds as Set<string>}
          onOpen={k => setOpenKey(k)}
          themes={themes}
        />
      )}

      {view === 'types' && (
        <div className="po-board">
          {(Object.keys(KINDS) as Kind[])
            .filter(k => shown.some(g => g.kind === k))
            .map(k => {
              const list = shown.filter(g => g.kind === k);
              return (
                <section key={k} className={`po-col po-k-${k}`}>
                  <header>
                    <b>{KINDS[k].label}</b>
                    <small>
                      {list.length} · {lakh(list.reduce((n, g) => n + g.revenue, 0))}
                    </small>
                  </header>
                  {list.map(g => (
                    <button key={g.key} type="button" className="po-mini" onClick={() => setOpen(g)}>
                      <span className="po-mini-meta">
                        <span>{MONTHS[g.month - 1].slice(0, 3)}</span>
                        <span>{lakh(g.revenue)}</span>
                      </span>
                      <b>{g.name}</b>
                      {g.alt && <span className="po-sub">{g.alt}</span>}
                      <span className="po-mini-meta">
                        <span>{g.rows.map(r => SHORT[r.studio]).join(' · ')}</span>
                        <span className={`po-disc ${g.discount > 20 ? 'is-high' : ''}`}>{pctTxt(g.discount)}</span>
                      </span>
                      {sugBadge(g)}
                    </button>
                  ))}
                </section>
              );
            })}
        </div>
      )}

      {view === 'locations' && (
        <div className="po-locgrid">
          {STUDIOS.filter(s => !studioName || s === studioName).map(s => {
            const list = shown.filter(g => g.rows.some(r => r.studio === s));
            const rs = list.map(g => ({ g, r: g.rows.find(r => r.studio === s)! }));
            return (
              <section key={s} className="po-locbox">
                <header>
                  <h3>{s}</h3>
                  <small>
                    {list.length} offers · {lakh(rs.reduce((n, x) => n + x.r.revenue, 0))}
                  </small>
                </header>
                <div className="po-tablewrap is-inner">
                  <table className="po-table">
                    <thead>
                      <tr>
                        <th>Month</th>
                        <th>Offer</th>
                        <th className="num">Price</th>
                        <th className="num">Eff.</th>
                        <th className="num">Buyers</th>
                        <th className="num">Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rs.map(({ g, r }) => (
                        <tr
                          key={g.key}
                          onClick={() => setOpen(g)}
                          tabIndex={0}
                          onKeyDown={e => e.key === 'Enter' && setOpen(g)}
                        >
                          <td>{MONTHS[g.month - 1].slice(0, 3)}</td>
                          <td>
                            {g.name} {sugBadge(g)}
                          </td>
                          <td className="num">{r.price ? inr(r.price) : '—'}</td>
                          <td className="num">
                            <span className={`po-disc ${r.discount > 20 ? 'is-high' : ''}`}>{pctTxt(r.discount)}</span>
                          </td>
                          <td className="num">{r.buyers}</td>
                          <td className="num">{r.revenue ? lakh(r.revenue) : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {view === 'targets' && <TargetsView year={year} loc={studioName} month={month} toast={toast} />}

      {view === 'requirements' && (
        <RequirementsView year={year} groups={groups} loc={studioName} month={month} toast={toast} />
      )}

      {view === 'suggestions' && !readOnly && (
        <div className="po-suglist">
          <p className="po-sugintro">
            Suggested changes to prices, perks and copy. Nothing changes until someone presses <b>Apply</b>.{' '}
            <b>Discard</b> hides a suggestion for everyone; you can bring it back from the offer.
          </p>
          {shown.filter(g => g.sug && g.sugState !== 'applied').length === 0 && (
            <p className="po-empty">No open suggestions for these filters.</p>
          )}
          {shown
            .filter(g => g.sug && g.sugState !== 'applied')
            .sort(
              (a, b) => Number(a.sugState === 'discarded') - Number(b.sugState === 'discarded') || a.month - b.month,
            )
            .map(g => {
              const newMax = Math.max(...g.rows.map(r => g.sug!.prices?.[r.studio]?.[1] ?? r.discount));
              const imp = sugImpact(g);
              return (
                <article
                  key={g.key}
                  className={`po-sugrow po-k-${g.kind} ${g.sugState === 'discarded' ? 'is-discarded' : ''}`}
                >
                  <div className="po-sugrow-main">
                    <span className={`po-sugkind is-${g.sug!.kind}`}>{SUGGESTION_KIND_LABEL[g.sug!.kind]}</span>
                    <h4>
                      <button type="button" className="po-linkbtn" onClick={() => setOpen(g)}>
                        {g.name}
                      </button>
                      <small>
                        {MONTHS[g.month - 1]} · {g.rows.map(r => SHORT[r.studio]).join(' · ')}
                      </small>
                    </h4>
                    <p>{g.sug!.why}</p>
                    {g.sug!.mech?.simple && (
                      <p className="po-sugnew">
                        <span>Suggested offer</span>
                        {g.sug!.mech.simple}
                      </p>
                    )}
                  </div>
                  <div className="po-sugrow-side">
                    <div className="po-sugnums">
                      <span>
                        <small>Eff. discount</small>
                        <b>
                          {pctTxt(g.discount)}
                          {newMax !== g.discount && <> → {pctTxt(newMax)}</>}
                        </b>
                      </span>
                      <span>
                        <small>Revenue</small>
                        <b>{signedLakh(imp)}</b>
                      </span>
                    </div>
                    {g.sugState === 'discarded' ? (
                      <div className="po-sugbtns">
                        <span className="po-sugnote">Discarded</span>
                        <button type="button" className="po-btn is-ghost" onClick={() => restoreSuggestion(g)}>
                          Restore
                        </button>
                      </div>
                    ) : (
                      <div className="po-sugbtns">
                        <button
                          type="button"
                          className="po-btn is-ghost"
                          disabled={busy === g.key}
                          onClick={() => discardSuggestion(g)}
                        >
                          Discard
                        </button>
                        <button
                          type="button"
                          className="po-btn"
                          disabled={busy === g.key}
                          onClick={() => applySuggestion(g)}
                        >
                          {busy === g.key ? 'Applying…' : 'Apply'}
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
        </div>
      )}
      {!shown.length && !['suggestions', 'targets', 'requirements'].includes(view) && (
        <p className="po-empty">No offers match. Clear a filter or the search.</p>
      )}

      {open && (
        <OfferSheet
          group={open}
          year={year}
          theme={themes[open.month]}
          list={shown.length ? shown : groups}
          onPick={setOpen}
          onClose={() => setOpen(null)}
          toast={toast}
          busy={busy === open.key}
          readOnly={readOnly}
          onApply={() => applySuggestion(open)}
          aiOptions={aiOptions[open.key] || []}
          aiBusy={aiBusy === open.key}
          onAskAi={brief => askAi(open, brief)}
          onApplyOption={o => applySuggestion(open, o, `the AI option “${o.title}”`)}
          onDismissOption={idx =>
            setAiOptions(prev => ({ ...prev, [open.key]: (prev[open.key] || []).filter((_, i) => i !== idx) }))
          }
          onDiscard={() => discardSuggestion(open)}
          onRestore={() => restoreSuggestion(open)}
        />
      )}
    </div>
  );
}
