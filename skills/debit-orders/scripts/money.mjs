// Shared helpers: money in cents, South African dates and holidays, CSV.
export function cents(text) {
  if (typeof text === 'number') return Number.isFinite(text) ? Math.round(text * 100) : null;
  let s = String(text ?? '').replace(/ZAR|R|\s|\u00a0/gi, '');
  const negative = /^\(.*\)$|^-|-$/.test(s);
  s = s.replace(/[()-]/g, '');
  if (!/^\d[\d.,]*$/.test(s)) return null;
  const decimal = s.match(/[.,](\d{1,2})$/);
  const whole = (decimal ? s.slice(0, -decimal[0].length) : s).replace(/[.,]/g, '');
  const value = Number(whole) * 100 + Number((decimal?.[1] ?? '0').padEnd(2, '0'));
  return negative ? -value : value;
}
export const rand = (c) => `${c < 0 ? '-' : ''}R${Math.floor(Math.abs(c) / 100).toString().replace(/\B(?=(\d{3})+$)/g, ' ')}.${String(Math.abs(c) % 100).padStart(2, '0')}`;

export const day = (iso) => new Date(`${iso}T00:00:00Z`);
export const iso = (d) => d.toISOString().slice(0, 10);
export const addDays = (d, n) => new Date(d.getTime() + n * 86400000);
export function parseDate(text) {
  const s = String(text ?? '').trim();
  let y, m, d;
  let hit = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (hit) [, y, m, d] = hit;
  else if ((hit = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/))) [, d, m, y] = hit; // day first, as used in South Africa
  else if ((hit = s.match(/^(\d{4})(\d{2})(\d{2})$/))) [, y, m, d] = hit;
  else return null;
  const out = new Date(Date.UTC(+y, +m - 1, +d));
  return out.getUTCMonth() === +m - 1 && out.getUTCDate() === +d ? out : null;
}

export function holiday(date) {
  const y = date.getUTCFullYear();
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, e = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const f = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - e - (c % 4)) % 7, g = Math.floor((a + 11 * e + 22 * f) / 451);
  const n = e + f - 7 * g + 114;
  const easter = new Date(Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1));
  const fixed = ['01-01', '03-21', '04-27', '05-01', '06-16', '08-09', '09-24', '12-16', '12-25', '12-26'];
  const md = iso(date).slice(5);
  if (fixed.includes(md)) return true;
  if (date.getUTCDay() === 1 && fixed.includes(iso(addDays(date, -1)).slice(5))) return true; // Sunday holidays move to Monday
  return [iso(addDays(easter, -2)), iso(addDays(easter, 1))].includes(iso(date));
}

export function csv(text) {
  const src = text.replace(/^\uFEFF/, '');
  const head = src.split(/\r?\n/, 1)[0];
  const sep = [',', ';', '\t'].sort((a, b) => head.split(b).length - head.split(a).length)[0];
  const rows = [[]]; let cell = '', quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) { if (ch === '"' && src[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') quoted = false; else cell += ch; }
    else if (ch === '"') quoted = true;
    else if (ch === sep) { rows.at(-1).push(cell.trim()); cell = ''; }
    else if (ch === '\n') { rows.at(-1).push(cell.trim()); cell = ''; rows.push([]); }
    else if (ch !== '\r') cell += ch;
  }
  rows.at(-1).push(cell.trim());
  const [header, ...body] = rows.filter((r) => r.some(Boolean));
  return { header: header ?? [], rows: body.map((r, i) => ({ line: i + 2, cells: r })) };
}
