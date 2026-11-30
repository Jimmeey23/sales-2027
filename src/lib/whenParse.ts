/* Reads an activation's "when" text ("13 Feb", "2–31 Jan", "From 1 Feb", "1 Aug–15 Aug",
   "All August", "February (30 days)") into a day range inside its month. Shared by the offers
   board calendar and its .ics feed so both show the same dates. Returns null when the text has
   no usable date; callers treat that as the whole month. */

const ABBR: Record<string, number> = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
export const daysIn = (year: number, month: number) => new Date(year, month, 0).getDate();

export function parseWhen(when: string, month: number, year: number): [number, number] | null {
  const last = daysIn(year, month);
  const clamp = (d: number) => Math.max(1, Math.min(last, d));
  let m = when.match(/(\d{1,2})\s+([A-Z][a-z]{2})\w*\s*[–-]\s*(\d{1,2})\s+([A-Z][a-z]{2})/);
  if (m) {
    const a = ABBR[m[2]] === month ? Number(m[1]) : 1;
    const b = ABBR[m[4]] === month ? Number(m[3]) : last;
    return [clamp(a), clamp(b)];
  }
  m = when.match(/(\d{1,2})\s*[–-]\s*(\d{1,2})\s+([A-Z][a-z]{2})/);
  if (m && ABBR[m[3]] === month) return [clamp(Number(m[1])), clamp(Number(m[2]))];
  const by = when.match(/\bby\s+(\d{1,2})\s+([A-Z][a-z]{2})/i);
  if (by && ABBR[by[2]] === month) return [1, clamp(Number(by[1]))];
  m = when.match(/From\s+(\d{1,2})\s+([A-Z][a-z]{2})/i);
  if (m && ABBR[m[2]] === month) return [clamp(Number(m[1])), last];
  m = when.match(/(\d{1,2})\s+([A-Z][a-z]{2})/);
  if (m && ABBR[m[2]] === month) return [clamp(Number(m[1])), clamp(Number(m[1]))];
  if (/^all\b|\(30 days\)|^[A-Z][a-z]+ \(/i.test(when)) return [1, last];
  return null;
}
