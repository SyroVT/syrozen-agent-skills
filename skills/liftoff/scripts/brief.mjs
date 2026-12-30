#!/usr/bin/env node
// Information gate. Prints what is still missing, so no skill starts half-informed.
// Same file in every skill: edit shared/brief.mjs, then run `node shared/sync.mjs`.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args[i + 1]; };
const fail = (msg) => { console.error(msg); process.exit(1); };

const skillDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const project = resolve(opt('--project') ?? '.');
const store = join(project, '.syrozen', 'brief.json');
const route = opt('--route');

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, '')); // Windows tools can add a hidden first character
const load = (dir) => readJson(join(dir, 'brief.json'));
const own = load(skillDir);
const fields = new Map(own.fields.map((f) => [f.id, f]));
const notInstalled = [];
for (const name of (opt('--with') ?? '').split(',').filter(Boolean)) {
  const dir = join(skillDir, '..', name);
  if (!existsSync(join(dir, 'brief.json'))) { notInstalled.push(name); continue; }
  for (const f of load(dir).fields) {
    const seen = fields.get(f.id);
    if (!seen) fields.set(f.id, f);
    else if (f.need === 'required' && seen.need !== 'required') fields.set(f.id, { ...seen, need: 'required' });
  }
}

const routes = own.routes ?? [];
if (routes.length && !routes.includes(route)) fail(`Choose a route: --route ${routes.join(' | --route ')}`);

let answers = {};
if (existsSync(store)) {
  try { answers = readJson(store); } catch { fail(`Cannot read ${store}. Fix or delete it, then run again.`); }
}
const save = () => {
  mkdirSync(dirname(store), { recursive: true });
  writeFileSync(join(dirname(store), '.gitignore'), '*\n'); // answers never get committed
  writeFileSync(store, JSON.stringify(answers, null, 2) + '\n');
};
const known = (id) => fields.has(id) || fail(`Unknown id "${id}". Known: ${[...fields.keys()].join(', ')}`);
const today = new Date().toISOString().slice(0, 10);

// Refuse anything that looks like a secret or an account, card, ID or phone number.
const secret = /(sk|rk|pk|whsec)_\w{6,}|sk-[A-Za-z0-9-]{16,}|-----BEGIN|eyJ[\w-]{20,}|AKIA[0-9A-Z]{16}|gh[pousr]_\w{20,}|github_pat_\w{20,}|glpat-[\w-]{16,}|xox[abprs]-[\w-]{10,}|AIza[\w-]{30,}|\bpassw(or)?d\s*[:=]|:\/\/[^\s/:]+:[^\s/@]+@|(?<![\d.])\d(?:[ -]?\d){8,18}(?![\d.])/i;

// Several answers can be saved in one run: --set a=1 --from user --set b=2 --from README.md
const sets = args.flatMap((a, i) => (a === '--set' ? [{ pair: args[i + 1] ?? '', from: args[i + 2] === '--from' ? args[i + 3] : undefined }] : []));
for (const { pair, from } of sets) {
  const cut = pair.indexOf('=');
  if (cut < 1) fail('Use --set id=value --from user, or --from <file where you found it>');
  const [id, value] = [pair.slice(0, cut), pair.slice(cut + 1).trim()];
  known(id);
  if (!value) fail(`No value given for "${id}".`);
  if (!from) fail(`Say where "${id}" came from: --from user, or --from <file>. A guess is not an answer.`);
  if (from !== 'user' && !existsSync(resolve(project, from.replace(/:\d+$/, '')))) fail(`"${from}" does not exist. Use --from user, or the file you found it in.`);
  if (secret.test(value.replace(/\d{4}-\d{2}-\d{2}/g, ''))) fail(`REFUSED: "${id}" looks like it holds a key, password, or an account, card, ID or phone number. Describe it instead, for example "Stripe test key is set up".`);
  answers[id] = { value, from, date: today };
}
if (sets.length) save();
const skips = (opt('--skip') ?? '').split(',').filter(Boolean);
for (const id of skips) { known(id); answers[id] = { skipped: true, from: 'user', date: today }; }
if (skips.length) save();

// "when" drops questions that an earlier answer made pointless, for example no file paths when nothing is being matched.
const applies = (f) => !f.when || !answers[f.when[0]]?.value || new RegExp(f.when[1], 'i').test(answers[f.when[0]].value);
const wanted = [...fields.values()].filter((f) => (!f.route || f.route === route) && applies(f));
const missing = wanted.filter((f) => !answers[f.id]);
const required = missing.filter((f) => f.need === 'required');
const line = (f) => `${f.ask} [${f.id}]${f.without ? ` Without it: ${f.without}` : ''}`;
const label = own.skill + (route ? ` / ${route}` : '');
if (notInstalled.length) console.log(`NOT INSTALLED, so not checked: ${notInstalled.join(', ')}`);

if (required.length) {
  console.log(`NOT READY (${label}): ${required.length} needed answer${required.length > 1 ? 's' : ''} missing`);
  const look = missing.filter((f) => f.find);
  const ask = missing.filter((f) => !f.find);
  if (look.length) {
    console.log('LOOK FIRST. Ask only for what you cannot find:');
    for (const f of look) console.log(`- ${f.id}: look in ${f.find}. If not there, ask: ${line(f)}`);
  }
  if (ask.length) {
    console.log('ASK THE USER, all in one numbered message:');
    ask.sort((a, b) => (a.need === 'required' ? 0 : 1) - (b.need === 'required' ? 0 : 1));
    ask.forEach((f, i) => console.log(`${i + 1}. ${f.need === 'required' ? '' : '(optional) '}${line(f)}`));
  }
  console.log('Then save the answers in one run: --set id=value --from user|<file>, repeated. Do not start until this prints READY.');
  process.exit(2);
}

console.log(`READY (${label})`);
for (const f of wanted) {
  const a = answers[f.id];
  if (a && !a.skipped) console.log(`- ${f.id}: ${a.value} (${a.from}, ${a.date})`);
}
const gaps = wanted.filter((f) => !answers[f.id] || answers[f.id].skipped);
if (gaps.length) {
  console.log('HEADS-UP. Tell the user before you start:');
  for (const f of gaps) console.log(`- no ${f.id}: ${f.without ?? 'nothing is lost'}`);
}
