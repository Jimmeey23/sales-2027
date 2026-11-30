/* The month's CRM calendar, kept to the fewest sends that still carry every offer and activation.

   Rules, in order:
   1. One launch per audience (new leads, lapsed clients, members), on the day its first offer goes
      live. It carries every offer for that audience that is live in the first ten days; the members'
      launch also carries the month's activations and event dates.
   2. At most one more send per audience, and only when something can't wait for the launch: an
      offer that starts later in the month (second wave) or closes before the month ends (last call,
      three days before it closes). Both go in the same send when they fall within a week.
   3. All-list alerts only for short windows: flash offers of five days or fewer, and activations
      marked as alerts (9:09 on 9 Apr, the July red-alert day, the 26 Nov countdown). An alert that
      falls on an audience's launch day is folded into that launch.
   WhatsApp and email go out together with the same message, so each send is one touch. */

import { REQUIREMENTS_2027 } from '../data/activationRequirements2027';
import { daysIn, parseWhen } from './whenParse';

export type Audience = 'leads' | 'lapsed' | 'members';
export const AUDIENCE_LABEL: Record<Audience, string> = { leads: 'New leads', lapsed: 'Lapsed clients', members: 'Members' };
const AUD_OF: Record<string, Audience> = { new: 'leads', winback: 'lapsed', renewal: 'members', early: 'members', upsell: 'members', referral: 'members', other: 'members' };
const CORE = ['Kemps Corner', 'Bandra', 'Kenkere House'];

export interface CrmOffer {
  key: string;
  month: number;
  name: string;
  kind: string;
  when: string;
  start: string | null;
  end: string | null;
  rows: { studio: string }[];
  audience?: string;
}
export interface CrmSend {
  day: number | null; // null = sent on the trigger day (red alert)
  type: 'launch' | 'follow-up' | 'alert';
  title: string;
  audiences: Audience[];
  carries: string[];
  why: string;
}

// The offer's real window: its "when" text first (validity dates are often the whole month).
const rangeOf = (o: CrmOffer, month: number, year: number): [number, number] => {
  const last = daysIn(year, month);
  if (/dhanteras/i.test(o.when) && month === 10) return [27, 27]; // Diwali 2027 is 29 Oct
  const w = o.when ? parseWhen(o.when, month, year) : null;
  if (w) return w;
  const mon = (s: string) => Number(s.slice(5, 7));
  const day = (s: string) => Number(s.slice(8, 10));
  const s = !o.start ? 1 : mon(o.start) < month ? 1 : day(o.start);
  const e = !o.end ? last : mon(o.end) > month ? last : day(o.end);
  return [Math.max(1, s), Math.min(last, Math.max(s, e))];
};

export function crmPlan(month: number, year: number, offers: CrmOffer[], loc?: string): CrmSend[] {
  const last = daysIn(year, month);
  const plan = REQUIREMENTS_2027.find(p => p.month === month);
  const list = offers.filter(o => o.month === month && (!loc || o.rows.some(r => r.studio === loc)));
  const applies = (st?: 'core' | string[]) => !loc || !st || (st === 'core' ? CORE.includes(loc) : st.includes(loc));
  const sends: CrmSend[] = [];

  // Alerts: short flash windows and activations flagged as alerts.
  const alerts = new Map<string, { day: number | null; items: string[]; why: string; aud: Set<Audience> }>();
  const addAlert = (day: number | null, item: string, why: string, aud: Audience[]) => {
    const k = String(day);
    const a = alerts.get(k) || { day, items: [], why, aud: new Set<Audience>() };
    a.items.push(item);
    aud.forEach(x => a.aud.add(x));
    alerts.set(k, a);
  };
  // Who a short-window offer is for, from its audience line; "everyone" means every list.
  const audiencesOf = (o: CrmOffer): Audience[] => {
    const t = (o.audience || '').toLowerCase();
    if (!t || /everyone|anyone/.test(t)) return ['leads', 'lapsed', 'members'];
    const out: Audience[] = [];
    if (/new|first-time|first time|newcomer|lead/.test(t)) out.push('leads');
    if (/lapsed|return/.test(t)) out.push('lapsed');
    if (/member|pack|renew|buyer/.test(t)) out.push('members');
    return out.length ? out : ['leads', 'lapsed', 'members'];
  };
  const regular: CrmOffer[] = [];
  for (const o of list) {
    const [s, e] = rangeOf(o, month, year);
    if (/red[- ]alert/i.test(o.when)) addAlert(null, o.name, 'Goes out on the first IMD red-alert day; the date is set by the weather.', audiencesOf(o));
    else if (e - s <= 4 && (o.kind === 'flash' || /everyone|anyone/i.test(o.audience || '')))
      addAlert(s, o.name, `A ${e - s + 1}-day window needs an alert on the day it opens.`, audiencesOf(o));
    else regular.push(o);
  }
  for (const a of plan?.activations || []) {
    if (!(a as any).alert || !applies(a.studios)) continue;
    const r = parseWhen(a.when, month, year);
    addAlert(r ? r[0] : null, a.name, 'Short buying window announced to every list.', ['leads', 'lapsed', 'members']);
  }

  // Launch + at most one follow-up per audience.
  const launchDay: Partial<Record<Audience, number>> = {};
  for (const aud of ['leads', 'lapsed', 'members'] as Audience[]) {
    const mine = regular.filter(o => (AUD_OF[o.kind] || 'members') === aud).map(o => ({ o, r: rangeOf(o, month, year) }));
    const acts = aud === 'members' ? (plan?.activations || []).filter(a => !(a as any).alert && applies(a.studios)) : [];
    if (!mine.length && !acts.length) continue;
    const first = mine.length ? Math.min(...mine.map(x => x.r[0])) : 1;
    launchDay[aud] = first;
    const early = mine.filter(x => x.r[0] <= first + 9);
    const late = mine.filter(x => x.r[0] > first + 9);
    const closing = mine.filter(x => x.r[1] <= last - 4);
    sends.push({
      day: first,
      type: 'launch',
      title: `${AUDIENCE_LABEL[aud]}: month launch`,
      audiences: [aud],
      carries: [...early.map(x => x.o.name), ...acts.map(a => `${a.name} (${a.when})`)],
      why:
        aud === 'members'
          ? 'One message with every member offer and the month’s activations and event dates.'
          : `One message with every ${aud === 'leads' ? 'new-client' : 'win-back'} offer live this month.`,
    });
    if (late.length || closing.length) {
      const day = late.length ? Math.min(...late.map(x => x.r[0])) : Math.max(first + 3, Math.min(...closing.map(x => x.r[1])) - 3);
      const reminders = closing.filter(x => x.r[1] >= day && x.r[1] <= day + 7 && !late.includes(x));
      sends.push({
        day,
        type: 'follow-up',
        title: `${AUDIENCE_LABEL[aud]}: ${late.length ? 'second wave' : 'last call'}`,
        audiences: [aud],
        carries: [...late.map(x => `${x.o.name} (opens ${x.r[0]})`), ...reminders.map(x => `${x.o.name} (closes ${x.r[1]})`)],
        why: late.length ? 'An offer opens after the launch, so it needs its own send; closing deadlines ride along.' : 'An offer closes before month end; one reminder three days before.',
      });
    }
  }

  // Alerts: fold into any send the audience already gets that day; a launch one day earlier moves to
  // the alert's day and carries it. Only the remaining audiences get a separate alert.
  for (const a of alerts.values()) {
    const rest: Audience[] = [];
    for (const aud of a.aud) {
      let host = a.day === null ? undefined : sends.find(s => s.audiences.includes(aud) && s.day === a.day);
      if (!host && a.day !== null) {
        const l = sends.find(s => s.type === 'launch' && s.audiences[0] === aud && s.day !== null && a.day! - s.day >= 0 && a.day! - s.day <= 1);
        if (l) {
          l.day = a.day;
          host = l;
        }
      }
      if (host) host.carries.push(...a.items.map(i => `${i} (alert)`));
      else rest.push(aud);
    }
    if (rest.length)
      sends.push({ day: a.day, type: 'alert', title: rest.length === 3 ? 'All lists: flash alert' : `Flash alert: ${rest.map(r => AUDIENCE_LABEL[r]).join(', ')}`, audiences: rest, carries: a.items, why: a.why });
  }
  return sends.sort((x, y) => (x.day ?? 99) - (y.day ?? 99) || x.type.localeCompare(y.type));
}

/** Most messages any one person receives this month (members usually). */
export const touchesPerPerson = (sends: CrmSend[]) => Math.max(0, ...(['leads', 'lapsed', 'members'] as Audience[]).map(a => sends.filter(s => s.audiences.includes(a)).length));
