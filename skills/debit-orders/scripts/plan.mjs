#!/usr/bin/env node
// Will the debit orders clear? Usage: node plan.mjs plan.json
// plan.json: {"start":"2026-01-01","balance":1500,"lowest":200,"otherSpend":4000,
//   "income":[{"name":"Salary","amount":18000,"day":25}],
//   "orders":[{"name":"Phone","amount":899,"day":20,"canMove":true}]}   day is 1-31 or "last"
import { readFileSync } from 'node:fs';
import { addDays, cents, day, holiday, iso, rand } from './money.mjs';

const die = (m) => { console.error(m); process.exit(2); };
if (!process.argv[2]) die('Usage: node plan.mjs plan.json');
const input = JSON.parse(readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, ''));
const problems = [];
const need = (ok, msg) => ok || problems.push(msg);
need(/^\d{4}-\d{2}-\d{2}$/.test(input.start ?? ''), 'start: the date the balance was checked, as YYYY-MM-DD');
need(cents(input.balance) !== null, 'balance: what is in the account on that date');
need(input.income?.length, 'income: at least one payment with an amount and a day');
need(input.orders?.length, 'orders: at least one debit order');
const okDay = (d) => d === 'last' || (Number.isInteger(d) && d >= 1 && d <= 31);
for (const [kind, list] of [['income', input.income ?? []], ['orders', input.orders ?? []]])
  for (const x of list) {
    need(cents(x.amount) > 0, `${kind} "${x.name ?? '?'}": amount`);
    need(okDay(x.day), `${kind} "${x.name ?? '?'}": day of the month (1 to 31, or "last")`);
  }
if (problems.length) die(`MISSING. Ask the user for:\n- ${problems.join('\n- ')}`);

const start = day(input.start), lowest = cents(input.lowest ?? 0), MONTHS = 3;
const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + MONTHS, start.getUTCDate()));
const daysIn = (d) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
const falls = (x, d) => d.getUTCDate() === (x.day === 'last' ? daysIn(d) : Math.min(x.day, daysIn(d)));
const spend = cents(input.otherSpend ?? 0);

// Worst case: debits go off before income that lands on the same day.
function run(orders) {
  let bal = cents(input.balance), low = { bal, date: start };
  const trouble = [], moved = [];
  for (let d = start; d < end; d = addDays(d, 1)) {
    bal -= Math.round(spend / daysIn(d));
    for (const o of orders.filter((x) => falls(x, d))) {
      const amount = cents(o.amount);
      if (d.getUTCDay() === 0 || holiday(d)) moved.push(`${o.name} ${iso(d)}`);
      if (bal - amount < 0) trouble.push({ o, date: iso(d), kind: 'BOUNCES', short: amount - bal });
      else { bal -= amount; if (bal < lowest) trouble.push({ o, date: iso(d), kind: 'TOO LOW', short: lowest - bal }); }
    }
    if (bal < low.bal) low = { bal, date: d };
    for (const i of input.income.filter((x) => falls(x, d))) bal += cents(i.amount);
  }
  return { trouble, moved, low, bal };
}

const sum = (l) => l.reduce((t, x) => t + cents(x.amount), 0);
const [inc, out] = [sum(input.income), sum(input.orders)];
const now = run(input.orders);
console.log(`PER MONTH: in ${rand(inc)} | debit orders ${rand(out)}${spend ? ` | other spending ${rand(spend)}` : ''} | left ${rand(inc - out - spend)}`);
if (!spend) console.log('BEST CASE ONLY: other spending was not given.');
if (!now.trouble.length) console.log(`ALL CLEAR for ${MONTHS} months. Lowest point: ${rand(now.low.bal)} on ${iso(now.low.date)}.`);
else {
  console.log(`PROBLEMS in the next ${MONTHS} months:`);
  for (const t of now.trouble) console.log(`- ${t.date} ${t.o.name} ${rand(cents(t.o.amount))}: ${t.kind}, short by ${rand(t.short)}`);
  if (inc - out - spend < 0) console.log(`MOVING DATES WILL NOT FIX THIS: more goes out than comes in, by ${rand(out + spend - inc)} a month.`);
  else {
    // Move the fewest orders: try each troubled order alone, then together, on the days after each payday.
    const pay = [...input.income].sort((a, b) => cents(b.amount) - cents(a.amount))[0];
    const base = pay.day === 'last' ? 0 : pay.day;
    const slots = Array.from({ length: 27 }, (_, k) => ((base + k) % 28) + 1);
    const names = [...new Set(now.trouble.map((t) => t.o))];
    const groups = [...names.map((n) => [n]), ...(names.length > 1 ? [names] : [])].filter((g) => g.every((o) => o.canMove !== false));
    // The coming month may already be lost, so judge a new date from the first payday onward.
    const firstPay = Array.from({ length: 40 }, (_, k) => addDays(start, k)).find((d) => falls(pay, d));
    let fix;
    for (const g of groups) { for (const s of slots) {
      const r = run(input.orders.map((o) => (g.includes(o) ? { ...o, day: s } : o)));
      if (!r.trouble.some((t) => t.date > iso(firstPay))) { fix = { g, s }; break; }
    } if (fix) break; }
    if (fix) {
      console.log(`SMALLEST FIX: move ${fix.g.map((o) => o.name).join(' and ')} to day ${fix.s} (${pay.name} lands on day ${pay.day}).`);
      const before = now.trouble.filter((t) => t.date <= iso(firstPay));
      if (before.length) console.log(`STILL AT RISK before the change can help: ${before.map((t) => `${t.o.name} on ${t.date}, needs ${rand(t.short)} more`).join('; ')}.`);
    } else console.log('NO SINGLE DATE FIXES THIS. Talk to the providers about splitting or lowering an amount.');
  }
}
if (now.moved.length) console.log(`MAY MOVE (Sunday or public holiday), ask the provider if it goes off earlier or later: ${now.moved.join(', ')}`);
