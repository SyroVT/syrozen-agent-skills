#!/usr/bin/env node
// Match what should have been collected with what the provider reports.
// node reconcile.mjs --expected due.csv --results provider.csv [--window 10]
//   [--expected-cols ref=Contract,amount=Amount,date=Due] [--results-cols ref=..,amount=..,date=..,status=..,code=..]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { addDays, cents, csv, iso, parseDate, rand } from './money.mjs';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i < 0 ? undefined : args[i + 1]; };
const die = (m) => { console.error(m); process.exit(2); };
if (!opt('--expected') || !opt('--results')) die('MISSING. Needs --expected <csv> and --results <csv>.');
const WINDOW = Number(opt('--window') ?? 10); // DebiCheck tracking can move a collection by up to 10 days
const CODES = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'references', 'codes.json'), 'utf8'));
const NEXT = {
  retry: 'try again on the next agreed date', stop02: 'STOP: unpaid twice in a row. Get a new mandate first',
  details: 'STOP: get new account details and a new mandate', talk: 'STOP: talk to the customer. New mandate before any retry',
  card: 'get new or corrected card details', blocked: 'STOP: blocked until there is a new signed mandate', provider: 'ask the provider what happened',
};

const NAMES = {
  ref: /^(ref|reference|contract|contract ?ref(erence)?|account ?ref(erence)?|customer ?(ref|reference|id|code)|mandate ?(ref|reference|id))$/i,
  amount: /^(amount|value|instal?ment|collected ?amount|debit ?amount)$/i,
  date: /^(date|due|due ?date|action ?date|collection ?date|processed ?(date|at)|transaction ?date)$/i,
  status: /^(status|result|outcome|state)$/i, code: /^(code|unpaid ?code|reason ?code|response ?code|error ?code)$/i,
};
function table(file, mapping, needed, optional) {
  const { header, rows } = csv(readFileSync(file, 'utf8'));
  const chosen = Object.fromEntries((mapping ?? '').split(',').filter(Boolean).map((p) => p.split('=').map((s) => s.trim())));
  const at = {}, unsure = [];
  for (const key of [...needed, ...optional]) {
    const hits = header.map((h, i) => [h, i]).filter(([h]) => (chosen[key] ? h === chosen[key] : NAMES[key].test(h.replace(/_/g, ' '))));
    if (hits.length === 1) at[key] = hits[0][1];
    else if (needed.includes(key) || hits.length > 1) unsure.push(`${key} (${hits.length ? `could be ${hits.map((h) => h[0]).join(' or ')}` : 'not found'})`);
  }
  if (unsure.length) die(`NEEDS COLUMNS for ${file}: ${unsure.join('; ')}\nColumns are: ${header.join(' | ')}\nConfirm with the user, then pass --expected-cols or --results-cols.`);
  const good = [], bad = [];
  for (const { line, cells } of rows) {
    const r = { line, ref: cells[at.ref], amount: cents(cells[at.amount]), date: parseDate(cells[at.date]), status: (cells[at.status] ?? '').toLowerCase(), code: (cells[at.code] ?? '').trim() };
    (r.ref && r.amount !== null && r.date ? good : bad).push(r);
  }
  return { good, bad };
}

const due = table(opt('--expected'), opt('--expected-cols'), ['ref', 'amount', 'date'], []);
const got = table(opt('--results'), opt('--results-cols'), ['ref', 'amount', 'date'], ['status', 'code']);

const codeKey = (c) => (/^\d+$/.test(c) ? String(Number(c)).padStart(2, '0') : '');
function outcome(r) {
  const k = codeKey(r.code);
  if (/disput|revers|recall|charge ?back/.test(r.status)) return 'disputed';
  if (k && k !== '00') return 'unpaid';
  if (/unpaid|fail|reject|return|declin|unsuccess/.test(r.status)) return 'unpaid';
  if (/paid|success|collected|settled|complete/.test(r.status) || k === '00') return 'paid';
  if (/pend|track|process|submit/.test(r.status)) return 'pending';
  return 'unclear';
}

due.good.sort((a, b) => a.date - b.date);
for (const e of due.good) e.results = [];
const extra = [];
for (const r of got.good.sort((a, b) => a.date - b.date)) {
  r.is = outcome(r);
  const gap = (e) => Math.abs(e.date - r.date) / 86400000;
  // A dispute can arrive weeks after the payment (60 days, plus time to report it), so look back further for those.
  const near = (e) => (r.is === 'disputed' ? e.date <= r.date && gap(e) <= 75 : gap(e) <= WINDOW);
  const best = due.good.filter((e) => e.ref === r.ref && near(e)).sort((a, b) => gap(a) - gap(b))[0];
  best ? best.results.push(r) : extra.push(r);
}

const groups = { paid: [], unpaid: [], disputed: [], pending: [], unclear: [], none: [] };
const twice = [], wrong = [], unpaidRun = {};
for (const e of due.good) {
  const paid = e.results.filter((r) => r.is === 'paid');
  const last = e.results.at(-1);
  e.is = !last ? 'none' : e.results.some((r) => r.is === 'disputed') ? 'disputed' : paid.length ? 'paid' : last.is;
  e.last = last;
  if (paid.length > 1) twice.push(`${e.ref} ${iso(e.date)}: collected ${paid.length} times (${paid.map((r) => rand(r.amount)).join(', ')})`);
  for (const r of paid) if (r.amount !== e.amount) wrong.push(`${e.ref} ${iso(e.date)}: expected ${rand(e.amount)}, collected ${rand(r.amount)}${r.amount > e.amount ? ' (more than agreed)' : ''}`);
  const is02 = e.is === 'unpaid' && codeKey(last.code) === '02';
  unpaidRun[e.ref] = is02 ? (unpaidRun[e.ref] ?? 0) + 1 : e.is === 'none' || e.is === 'pending' ? unpaidRun[e.ref] ?? 0 : 0;
  e.repeat = unpaidRun[e.ref];
  groups[e.is].push(e);
}

const total = (l) => rand(l.reduce((t, e) => t + e.amount, 0));
const n = due.good.length, answered = n - groups.none.length - groups.pending.length - groups.unclear.length;
const print = (title, lines, max = 40) => { if (!lines.length) return; console.log(`\n${title} (${lines.length})`); lines.slice(0, max).forEach((l) => console.log(`- ${l}`)); if (lines.length > max) console.log(`- and ${lines.length - max} more`); };

console.log(`EXPECTED ${n} (${total(due.good)}) | paid ${groups.paid.length} (${total(groups.paid)}) | unpaid ${groups.unpaid.length} (${total(groups.unpaid)}) | disputed ${groups.disputed.length} | pending ${groups.pending.length} | no result ${groups.none.length} (${total(groups.none)})`);
if (answered) {
  const pct = (l, limit) => { const p = (l.length / answered) * 100; return `${p.toFixed(1)}% (limit ${limit}%)${p > limit ? ' OVER' : ''}`; };
  console.log(`RATES by count: unpaid ${pct(groups.unpaid, 10)} | disputed ${pct(groups.disputed, 0.5)}`);
}
const newestUnpaid = Object.fromEntries(groups.unpaid.map((e) => [e.ref, e])); // sorted by date, so the last one wins
print('UNPAID: what to do', groups.unpaid.map((e) => {
  if (newestUnpaid[e.ref] !== e) return `${e.ref} ${iso(e.date)} ${rand(e.amount)}: unpaid again later, see the newer line`;
  const k = codeKey(e.last.code), [why, kind] = CODES[k] ?? [e.last.code ? `code ${e.last.code} is not in the list` : 'no code given', 'provider'];
  return `${e.ref} ${iso(e.date)} ${rand(e.amount)}: ${k ? `${k} ` : ''}${why} -> ${kind === 'retry' && e.repeat >= 2 ? NEXT.stop02 : NEXT[kind]}`;
}));
print('DISPUTED: stop collecting, find the mandate, contact the customer', groups.disputed.map((e) => `${e.ref} ${iso(e.date)} ${rand(e.amount)}`));
print('NO RESULT: ask the provider before collecting again', groups.none.map((e) => `${e.ref} ${iso(e.date)} ${rand(e.amount)}`));
print('COLLECTED TWICE: refund check', twice);
print('AMOUNT DIFFERENT', wrong);
print('NOT EXPECTED: collected or tried without a due item', extra.map((r) => `${r.ref} ${iso(r.date)} ${rand(r.amount)} ${r.is}`));
print('STATUS NOT UNDERSTOOD: ask what it means', groups.unclear.map((e) => `${e.ref} ${iso(e.date)}: "${e.last.status || 'blank'}"`));
print('ROWS I COULD NOT READ', [...due.bad.map((r) => `expected file, line ${r.line} ${r.ref ?? ''}`), ...got.bad.map((r) => `results file, line ${r.line} ${r.ref ?? ''}`)]);
const newest = groups.paid.flatMap((e) => e.results.filter((r) => r.is === 'paid')).map((r) => r.date).sort((a, b) => b - a)[0];
if (newest) console.log(`\nCustomers can still dispute the newest payment until ${iso(addDays(newest, 60))} (60 days).`);
