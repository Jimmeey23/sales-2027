/* Structured HTML email copies. Everything is inline-styled tables, so the copy pastes cleanly
   into Gmail, Outlook and Apple Mail. copyEmail puts both text/html and a plain-text fallback
   on the clipboard; it must be called from a click handler. */

const esc = (s: unknown) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const FONT = 'font-family:Arial,Helvetica,sans-serif;';
const INK = '#1d1b1f';
const MUTED = '#6f6a72';
const LINE = '#e6e2e6';
const ACCENT = '#4b2e5c';

export interface EmailTable {
  title?: string;
  head: string[];
  rows: (string | number)[][];
  foot?: (string | number)[];
  numeric?: number[]; // column indexes to right-align
}
export interface EmailSection {
  heading: string;
  intro?: string;
  bullets?: string[];
  table?: EmailTable;
  pairs?: [string, string][];
}
export interface EmailDoc {
  eyebrow: string;
  title: string;
  intro?: string;
  sections: EmailSection[];
  footer?: string;
}

function tableHtml(t: EmailTable) {
  const num = new Set(t.numeric || []);
  const cell = (v: unknown, i: number, tag: 'td' | 'th', extra = '') =>
    `<${tag} style="${FONT}font-size:13px;padding:7px 10px;border-bottom:1px solid ${LINE};text-align:${num.has(i) ? 'right' : 'left'};vertical-align:top;${extra}">${esc(v)}</${tag}>`;
  return [
    t.title
      ? `<p style="${FONT}font-size:13px;font-weight:bold;color:${INK};margin:14px 0 6px;">${esc(t.title)}</p>`
      : '',
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;border:1px solid ${LINE};">`,
    `<tr style="background:#f4f1f5;">${t.head.map((h, i) => cell(h, i, 'th', `font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:${MUTED};`)).join('')}</tr>`,
    ...t.rows.map(r => `<tr>${r.map((v, i) => cell(v, i, 'td', `color:${INK};`)).join('')}</tr>`),
    t.foot
      ? `<tr style="background:#faf8fb;">${t.foot.map((v, i) => cell(v, i, 'td', `font-weight:bold;color:${INK};`)).join('')}</tr>`
      : '',
    '</table>',
  ].join('');
}

export function emailHtml(d: EmailDoc) {
  const sec = d.sections
    .map(s =>
      [
        `<h2 style="${FONT}font-size:16px;color:${ACCENT};margin:24px 0 8px;">${esc(s.heading)}</h2>`,
        s.intro
          ? `<p style="${FONT}font-size:14px;line-height:1.55;color:${INK};margin:0 0 8px;">${esc(s.intro)}</p>`
          : '',
        s.pairs
          ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin:0 0 8px;">${s.pairs
              .map(
                ([k, v]) =>
                  `<tr><td style="${FONT}font-size:13px;color:${MUTED};padding:3px 14px 3px 0;vertical-align:top;">${esc(k)}</td><td style="${FONT}font-size:13px;color:${INK};padding:3px 0;font-weight:bold;">${esc(v)}</td></tr>`,
              )
              .join('')}</table>`
          : '',
        s.bullets?.length
          ? `<ul style="${FONT}font-size:14px;line-height:1.55;color:${INK};margin:0 0 8px;padding-left:20px;">${s.bullets.map(b => `<li style="margin:0 0 4px;">${esc(b)}</li>`).join('')}</ul>`
          : '',
        s.table ? tableHtml(s.table) : '',
      ].join(''),
    )
    .join('');
  return `<div style="max-width:720px;${FONT}color:${INK};">
<div style="border-top:4px solid ${ACCENT};padding:16px 0 4px;">
<p style="${FONT}font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:${ACCENT};margin:0 0 4px;font-weight:bold;">${esc(d.eyebrow)}</p>
<h1 style="${FONT}font-size:22px;color:${INK};margin:0 0 8px;">${esc(d.title)}</h1>
${d.intro ? `<p style="${FONT}font-size:14px;line-height:1.55;color:${INK};margin:0;">${esc(d.intro)}</p>` : ''}
</div>${sec}
<p style="${FONT}font-size:12px;color:${MUTED};margin:24px 0 0;border-top:1px solid ${LINE};padding-top:10px;">${esc(d.footer || 'Physique 57 India · 2027 sales plan')}</p>
</div>`;
}

export function emailText(d: EmailDoc) {
  const out = [d.eyebrow.toUpperCase(), d.title, ''];
  if (d.intro) out.push(d.intro, '');
  for (const s of d.sections) {
    out.push(s.heading.toUpperCase());
    if (s.intro) out.push(s.intro);
    for (const [k, v] of s.pairs || []) out.push(`${k}: ${v}`);
    for (const b of s.bullets || []) out.push(`• ${b}`);
    if (s.table) {
      if (s.table.title) out.push(s.table.title);
      out.push(s.table.head.join(' | '));
      for (const r of s.table.rows) out.push(r.join(' | '));
      if (s.table.foot) out.push(s.table.foot.join(' | '));
    }
    out.push('');
  }
  out.push(d.footer || 'Physique 57 India · 2027 sales plan');
  return out.join('\n');
}

export async function copyEmail(d: EmailDoc): Promise<boolean> {
  const html = emailHtml(d);
  const text = emailText(d);
  try {
    if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([text], { type: 'text/plain' }),
        }),
      ]);
      return true;
    }
  } catch {
    /* fall through to the selection copy */
  }
  try {
    const box = document.createElement('div');
    box.contentEditable = 'true';
    box.style.cssText = 'position:fixed;left:-9999px;top:0;';
    box.innerHTML = html;
    document.body.appendChild(box);
    const range = document.createRange();
    range.selectNodeContents(box);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    const ok = document.execCommand('copy');
    sel?.removeAllRanges();
    box.remove();
    return ok;
  } catch {
    return false;
  }
}
