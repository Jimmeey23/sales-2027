/* Email copies, written as Jimmeey's notes to the team. The output is a complete HTML email that
   uses inline styles only (table layout, no <style> blocks, no classes), so it survives Gmail,
   Outlook and any ESP. Copy puts the HTML source on the clipboard as plain text (so it pastes as
   code into an email tool or editor) and also as text/html (so it pastes formatted into Gmail). */

const esc = (s: unknown) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const SIGNATURE = {
  name: 'Jimmeey Gondaa',
  title: 'Head - Sales & Client Servicing',
  company: 'Physique 57 India',
};

const F = "font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;";
const SERIF = "font-family:Georgia,'Times New Roman',serif;";
const C = {
  ink: '#1d1b1f',
  muted: '#6f6a72',
  line: '#e7e2e8',
  soft: '#f6f3f7',
  accent: '#4b2e5c',
  accentSoft: '#efe8f3',
  page: '#f3f1ee',
};

export interface EmailTable {
  title?: string;
  head: string[];
  rows: (string | number)[][];
  foot?: (string | number)[];
  numeric?: number[];
}
export interface EmailSection {
  heading: string;
  intro?: string;
  bullets?: string[];
  table?: EmailTable;
  pairs?: [string, string][];
  callout?: string;
}
export interface EmailDoc {
  subject: string;
  preheader?: string;
  eyebrow: string;
  title: string;
  greeting?: string;
  opening: string[];
  stats?: [string, string][];
  sections: EmailSection[];
  closing?: string[];
  footnote?: string;
}

function table(t: EmailTable) {
  const num = new Set(t.numeric || []);
  const td = (v: unknown, i: number, head = false, foot = false) =>
    `<td style="${F}font-size:${head ? '10.5' : '13'}px;line-height:1.45;padding:${head ? '8px 10px' : '9px 10px'};border-bottom:1px solid ${C.line};text-align:${num.has(i) ? 'right' : 'left'};vertical-align:top;color:${head ? C.muted : C.ink};${head ? 'text-transform:uppercase;letter-spacing:0.6px;font-weight:bold;' : ''}${foot || (i === 0 && !head) ? 'font-weight:bold;' : ''}">${esc(v)}</td>`;
  return `${t.title ? `<p style="${F}font-size:13px;font-weight:bold;color:${C.ink};margin:16px 0 6px 0;">${esc(t.title)}</p>` : ''}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;border:1px solid ${C.line};">
<tr style="background-color:${C.soft};">${t.head.map((h, i) => td(h, i, true)).join('')}</tr>
${t.rows.map((r, k) => `<tr style="background-color:${k % 2 ? '#fcfbfd' : '#ffffff'};">${r.map((v, i) => td(v, i)).join('')}</tr>`).join('\n')}
${t.foot ? `<tr style="background-color:${C.accentSoft};">${t.foot.map((v, i) => td(v, i, false, true)).join('')}</tr>` : ''}
</table>`;
}

function section(s: EmailSection) {
  return [
    `<tr><td style="padding:26px 32px 0 32px;">`,
    `<p style="${F}font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:${C.accent};font-weight:bold;margin:0 0 8px 0;">${esc(s.heading)}</p>`,
    s.intro
      ? `<p style="${F}font-size:14px;line-height:1.65;color:${C.ink};margin:0 0 10px 0;">${esc(s.intro)}</p>`
      : '',
    s.callout
      ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin:0 0 10px 0;"><tr><td style="background-color:${C.accentSoft};border-left:3px solid ${C.accent};padding:12px 14px;${F}font-size:15px;line-height:1.55;color:${C.ink};font-weight:bold;">${esc(s.callout)}</td></tr></table>`
      : '',
    s.pairs
      ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin:0 0 10px 0;">${s.pairs
          .map(
            ([k, v]) =>
              `<tr><td style="${F}font-size:13px;color:${C.muted};padding:4px 18px 4px 0;vertical-align:top;white-space:nowrap;">${esc(k)}</td><td style="${F}font-size:13px;color:${C.ink};padding:4px 0;font-weight:bold;">${esc(v)}</td></tr>`,
          )
          .join('')}</table>`
      : '',
    s.bullets?.length
      ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin:0 0 6px 0;">${s.bullets
          .map(
            b =>
              `<tr><td width="18" style="${F}font-size:12px;line-height:1.9;color:${C.accent};vertical-align:top;padding:2px 0;">&#9670;</td><td style="${F}font-size:14px;line-height:1.6;color:${C.ink};padding:2px 0 6px 0;">${esc(b)}</td></tr>`,
          )
          .join('')}</table>`
      : '',
    s.table ? table(s.table) : '',
    `</td></tr>`,
  ].join('');
}

export function emailHtml(d: EmailDoc) {
  const stats = d.stats?.length
    ? `<tr><td style="padding:22px 32px 0 32px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;"><tr>${d.stats
        .map(
          ([k, v], i) =>
            `<td style="background-color:${C.soft};padding:14px;${i ? 'border-left:4px solid #ffffff;' : ''}vertical-align:top;"><p style="${F}font-size:10.5px;letter-spacing:0.8px;text-transform:uppercase;color:${C.muted};margin:0 0 4px 0;font-weight:bold;">${esc(k)}</p><p style="${F}font-size:19px;line-height:1.2;color:${C.ink};margin:0;font-weight:bold;">${esc(v)}</p></td>`,
        )
        .join('')}</tr></table></td></tr>`
    : '';
  const para = (p: string) =>
    `<p style="${F}font-size:14px;line-height:1.65;color:${C.ink};margin:0 0 12px 0;">${esc(p)}</p>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:${C.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.page};">${esc(d.preheader || d.title)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;background-color:${C.page};">
<tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="680" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;max-width:680px;background-color:#ffffff;border:1px solid ${C.line};">
<tr><td style="background-color:${C.accent};padding:18px 32px;">
<p style="${F}font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#efe6f4;margin:0;font-weight:bold;">PHYSIQUE 57 INDIA</p>
<p style="${F}font-size:12px;color:#d9c9e3;margin:4px 0 0 0;">${esc(d.eyebrow)}</p>
</td></tr>
<tr><td style="padding:28px 32px 0 32px;">
<h1 style="${SERIF}font-size:26px;line-height:1.25;color:${C.ink};margin:0 0 18px 0;font-weight:normal;">${esc(d.title)}</h1>
${para(d.greeting || 'Hi team,')}
${d.opening.map(para).join('\n')}
</td></tr>
${stats}
${d.sections.map(section).join('\n')}
<tr><td style="padding:26px 32px 8px 32px;">
${(d.closing || []).map(para).join('\n')}
${para('Thanks,')}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;"><tr><td style="border-left:3px solid ${C.accent};padding:2px 0 2px 12px;">
<p style="${SERIF}font-size:17px;color:${C.ink};margin:0;">${esc(SIGNATURE.name)}</p>
<p style="${F}font-size:12.5px;color:${C.muted};margin:3px 0 0 0;">${esc(SIGNATURE.title)}</p>
<p style="${F}font-size:12.5px;color:${C.accent};margin:2px 0 0 0;font-weight:bold;">${esc(SIGNATURE.company)}</p>
</td></tr></table>
</td></tr>
${d.footnote ? `<tr><td style="padding:16px 32px 24px 32px;border-top:1px solid ${C.line};"><p style="${F}font-size:11.5px;line-height:1.55;color:${C.muted};margin:0;">${esc(d.footnote)}</p></td></tr>` : '<tr><td style="padding:0 0 16px 0;"></td></tr>'}
</table>
</td></tr>
</table>
</body>
</html>`;
}

/** Copies the email's HTML source as plain text, plus the same HTML as text/html. Call from a click handler. */
export async function copyEmail(d: EmailDoc): Promise<boolean> {
  const html = emailHtml(d);
  try {
    if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/plain': new Blob([html], { type: 'text/plain' }),
          'text/html': new Blob([html], { type: 'text/html' }),
        }),
      ]);
      return true;
    }
  } catch {
    /* fall back to plain text */
  }
  try {
    await navigator.clipboard.writeText(html);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = html;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}
