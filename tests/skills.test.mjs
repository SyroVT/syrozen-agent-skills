// Run in this repo's folder: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const skills = join(root, 'skills');
const temp = () => mkdtempSync(join(tmpdir(), 'syrozen-'));
const run = (cwd, script, args = [], env = {}) => {
  const r = spawnSync('node', [join(skills, script), ...args], { cwd, encoding: 'utf8', env: { ...process.env, ...env } });
  return { code: r.status, out: r.stdout + r.stderr };
};
const brief = (dir, skill, ...args) => run(dir, `${skill}/scripts/brief.mjs`, args);
const all = readdirSync(skills);
const withBrief = all.filter((s) => existsSync(join(skills, s, 'brief.json')));
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.name === '.git' || e.name === 'node_modules' ? [] : e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));

test('works for anyone: no personal details, home folders or keys in any file', () => {
  const allowed = /example\.(com|net|org)|noreply|@v\d|u:p@|u:pw@/;
  const bad = {
    'an email address': /[\w.+-]+@[\w-]+\.[a-z]{2,}/gi, 'a home folder': /(\/Users\/|\/home\/|C:\\Users\\)[a-z][\w.-]+/gi,
    'a phone number': /(?<![\w.-])(\+\d{2}|0)\d{2}[ -]?\d{3}[ -]?\d{4}(?![\w-])/g, 'a private key': /-----BEGIN [A-Z ]*PRIVATE KEY-----\n[A-Za-z0-9+/=]{20}/g,
    'a key': /AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30,}|sk_live_[A-Za-z0-9]{10,}|AIza[\w-]{35}/g,
  };
  for (const f of files(root)) {
    if (f.includes(`${join('tests', 'skills.test.mjs')}`)) continue; // holds made-up bad values on purpose
    const t = readFileSync(f, 'utf8');
    for (const [what, re] of Object.entries(bad)) for (const [hit] of t.matchAll(re)) assert.ok(allowed.test(hit), `${f} holds ${what}: ${hit}`);
  }
});

test('every skill asks the user for what it needs before it starts', () => {
  for (const s of all) assert.match(readFileSync(join(skills, s, 'SKILL.md'), 'utf8'), /^##+ .*(get the facts first|get what you need|ask first|ask, then|know the setup|the profile|load the day profile|who you are scouting for)/im, `${s} has no step that asks first`);
});

test('README, plugin list and folders name the same skills', () => {
  const plugin = JSON.parse(readFileSync(join(root, '.claude-plugin/marketplace.json'), 'utf8'));
  assert.deepEqual(plugin.plugins[0].skills.map((x) => x.replace('./skills/', '')).sort(), [...all].sort());
  const readme = readFileSync(join(root, 'README.md'), 'utf8');
  for (const s of all) assert.ok(readme.includes(`(skills/${s}/SKILL.md)`), `README has no row for ${s}`);
  assert.match(readFileSync(join(root, 'CHANGELOG.md'), 'utf8'), new RegExp(`^## ${plugin.metadata.version.replaceAll('.', '\\.')} `, 'm'));
});


test('every brief.mjs is the shared one', () => {
  const shared = readFileSync(join(root, 'shared/brief.mjs'), 'utf8');
  for (const s of withBrief) assert.equal(readFileSync(join(skills, s, 'scripts/brief.mjs'), 'utf8'), shared, `${s}: run node shared/sync.mjs`);
});

test('every skill is well formed and points only at files that exist', () => {
  for (const s of all) {
    const md = readFileSync(join(skills, s, 'SKILL.md'), 'utf8');
    assert.equal(md.match(/^name: (.*)$/m)[1], s);
    const d = md.match(/^description: (.*)$/m)[1];
    assert.ok(d.length <= 1024 && !/[<>]/.test(d), `${s} description`);
    for (const [, f] of md.matchAll(/`((?:references|scripts|playbooks)\/[\w./-]+\.\w+)`/g)) assert.ok(existsSync(join(skills, s, f)), `${s} -> ${f}`);
  }
});

test('each short name is explained: in the title, first in the description, and in the README', () => {
  const readme = readFileSync(join(root, 'README.md'), 'utf8');
  for (const s of all) {
    const md = readFileSync(join(skills, s, 'SKILL.md'), 'utf8');
    const title = md.match(/^# (\w+), the .+$/m)?.[1];
    assert.equal(title?.toLowerCase(), s, `${s}: the title must be "Name, the what it does"`);
    assert.doesNotMatch(md.match(/^description: (.*)$/m)[1], /^Use when/, `${s}: say what it is before when to use it`);
    assert.ok(readme.includes(`[${title}](skills/${s}/SKILL.md)`), `README does not call it ${title}`);
  }
});

test('no file still uses an old skill name', () => {
  const old = /(?<![\w-])(saas-launch-check|full-site-check|route-access-audit|payment-webhook-safety|abuse-cost-guard|support-access-check|agent-access-check|debit-orders|tech-guide|future-setup|story-voice|living-plans|evergreen|live-logo|zen-interface|start-my-day)(?![\w-])/;
  for (const f of files(root)) if (!/CHANGELOG\.md$|skills\.test\.mjs$/.test(f)) assert.doesNotMatch(readFileSync(f, 'utf8'), old, f);
});

test('the new skills stay small', () => {
  for (const s of ['debbie', 'fuse', 'muzzle', 'grant', 'liftoff'])
    assert.ok(readFileSync(join(skills, s, 'SKILL.md'), 'utf8').length / 4 < 1000, `${s} is over about 1000 tokens`);
});

test('gate: every skill refuses to start with nothing', () => {
  for (const s of withBrief) {
    const args = s === 'debbie' ? ['--route', 'pay'] : [];
    const r = brief(temp(), s, ...args);
    assert.equal(r.code, 2, s); assert.match(r.out, /^NOT READY/); assert.match(r.out, /Do not start/);
  }
});

test('gate: half the answers is still not ready, and it says what is left', () => {
  const d = temp();
  const r = brief(d, 'bouncer', '--set', 'stack=Next.js on Vercel', '--from', 'user', '--set', 'may_fix=report only', '--from', 'user');
  assert.equal(r.code, 2); assert.match(r.out, /3 needed answers missing/); assert.match(r.out, /\[access_rules\]/); assert.doesNotMatch(r.out, /\[stack\]/);
});

test('gate: no guesses, no made-up files, no secrets', () => {
  const d = temp();
  assert.match(brief(d, 'bouncer', '--set', 'stack=probably Rails').out, /A guess is not an answer/);
  assert.match(brief(d, 'bouncer', '--set', 'stack=Rails', '--from', 'Gemfile').out, /does not exist/);
  for (const bad of ['sk_test_abcdef123456', 'password: hunter2', 'my card is 4111 1111 1111 1111', 'postgres://u:pw@db.example.com/x', '8001015009087', 'xoxb-123456789012-abc', `AIza${'a1'.repeat(18)}`, `github_pat_${'a1'.repeat(12)}`])
    assert.match(brief(d, 'bouncer', '--set', `access_rules=${bad}`, '--from', 'user').out, /REFUSED/, bad);
  assert.ok(!existsSync(join(d, '.syrozen')), 'nothing was saved');
  for (const fine of ['Rent R12 500 on the 1st, phone R899 on the 20th', 'launch on 2027-02-01', '2020/123456/07'])
    assert.doesNotMatch(brief(d, 'bouncer', '--set', `access_rules=${fine}`, '--from', 'user').out, /REFUSED/, fine);
});

test('files saved by Windows tools still read: hidden first character, and Windows line ends', () => {
  const d = temp();
  brief(d, 'bouncer', '--set', 'stack=Rails', '--from', 'user');
  const store = join(d, '.syrozen/brief.json');
  writeFileSync(store, '\uFEFF' + readFileSync(store, 'utf8').replaceAll('\n', '\r\n'));
  assert.doesNotMatch(brief(d, 'bouncer').out, /Cannot read|\[stack\]/);
  writeFileSync(join(d, 'p.json'), '\uFEFF' + JSON.stringify({ start: '2026-12-30', balance: 900, income: [{ amount: 1000, day: 25 }], orders: [{ name: 'A', amount: 100, day: 26 }] }));
  assert.match(run(d, 'debbie/scripts/plan.mjs', ['p.json']).out, /ALL CLEAR/);
  writeFileSync(join(d, 'a.csv'), '\uFEFFref;amount;date\r\nA;1,50;2026-01-01\r\n');
  assert.match(run(d, 'debbie/scripts/reconcile.mjs', ['--expected', 'a.csv', '--results', 'a.csv']).out, /EXPECTED 1 \(R1\.50\)/);
});

test('logo analyser: says plainly what is wrong instead of crashing', () => {
  const d = temp(); writeFileSync(join(d, 'x.png'), 'not an svg');
  assert.match(run(d, 'wink/scripts/analyze-logo.mjs').out, /^Usage/); assert.match(run(d, 'wink/scripts/analyze-logo.mjs', ['x.png']).out, /not an SVG/);
});

test('gate: skipping is allowed, but the heads-up says what is lost', () => {
  const d = temp();
  const set = ['stack=x', 'spend_ceiling=R500', 'normal_use=20 chats', 'may_fix=yes'].flatMap((a) => ['--set', a, '--from', 'user']);
  brief(d, 'fuse', ...set);
  const r = brief(d, 'fuse', '--skip', 'test_env');
  assert.equal(r.code, 0); assert.match(r.out, /^READY/); assert.match(r.out, /HEADS-UP/); assert.match(r.out, /no test_env: findings come from reading the code only/); assert.match(r.out, /no plan_limits/);
  assert.equal(readFileSync(join(d, '.syrozen/.gitignore'), 'utf8'), '*\n');
});

test('gate: launch check asks for everything once and shares the answers', () => {
  const d = temp();
  const r = brief(d, 'liftoff', '--with', 'fuse,bouncer,not-a-skill');
  assert.match(r.out, /NOT INSTALLED, so not checked: not-a-skill/);
  for (const id of ['stage', 'spend_ceiling', 'access_rules']) assert.equal(r.out.split(`[${id}]`).length, 2, `${id} asked once`);
  assert.equal(r.out.split('[may_fix]').length, 2);
  brief(d, 'liftoff', '--set', 'stack=Next.js', '--from', 'user');
  assert.doesNotMatch(brief(d, 'fuse').out, /\[stack\]/);
});

test('gate: debit orders needs a route, and building does not ask for files', () => {
  const d = temp();
  assert.match(brief(d, 'debbie').out, /--route pay/);
  assert.match(brief(d, 'debbie', '--route', 'collect').out, /\[results_file\]/);
  assert.doesNotMatch(brief(d, 'debbie', '--route', 'collect', '--set', 'job=build billing', '--from', 'user').out, /\[results_file\]/);
});

const planned = (plan) => { const d = temp(); writeFileSync(join(d, 'p.json'), JSON.stringify(plan)); return run(d, 'debbie/scripts/plan.mjs', ['p.json']); };
test('plan: finds the bounce, the smallest fix and what is too late to fix', () => {
  const r = planned({ start: '2026-12-30', balance: 14000, lowest: 200, otherSpend: 4000, income: [{ name: 'Salary', amount: 18000, day: 25 }], orders: [{ name: 'Rent', amount: 9000, day: 1 }, { name: 'Phone', amount: 899, day: 20 }, { name: 'Car', amount: 3500, day: 24 }] });
  assert.match(r.out, /2027-01-24 Car R3 500.00: BOUNCES/); assert.match(r.out, /SMALLEST FIX: move Car to day 26/); assert.match(r.out, /STILL AT RISK .*Car on 2027-01-24/); assert.match(r.out, /MAY MOVE .*Rent 2027-01-01/);
});
test('plan: says when moving dates cannot help, and refuses missing numbers', () => {
  assert.match(planned({ start: '2026-12-30', balance: 0, income: [{ amount: 1000, day: 25 }], orders: [{ name: 'A', amount: 1500, day: 26 }] }).out, /MOVING DATES WILL NOT FIX THIS.*R500\.00 a month/);
  const r = planned({ orders: [{ name: 'A' }] });
  assert.equal(r.code, 2); assert.match(r.out, /MISSING/); assert.match(r.out, /orders "A": amount/);
});

test('reconcile: every planted problem is found', () => {
  const r = run(root, 'debbie/scripts/reconcile.mjs', ['--expected', 'tests/data/due.csv', '--results', 'tests/data/results.csv']).out;
  assert.match(r, /EXPECTED 10 \(R5 100\.50\) \| paid 4 .* unpaid 4 .* disputed 1 .* no result 1/);
  assert.match(r, /C003 .*12 account closed -> STOP/); assert.match(r, /C002 2026-12-01 .*unpaid twice in a row/);
  assert.match(r, /C007 2026-11-01/); // disputed 19 days later, still tied to its payment
  assert.match(r, /C005 .*collected 2 times/); assert.match(r, /C006 .*more than agreed/);
  assert.match(r, /NO RESULT[\s\S]*C010/); assert.match(r, /NOT EXPECTED[\s\S]*C099/); assert.match(r, /line 10 C009/); assert.match(r, /unpaid 44\.4% \(limit 10%\) OVER/);
});
test('reconcile: asks when a column is unclear instead of guessing', () => {
  const d = temp();
  writeFileSync(join(d, 'a.csv'), 'client,amount,value,when\nA,1,2,2026-01-01\n'); writeFileSync(join(d, 'b.csv'), 'ref,amount,date\nA,1,2026-01-01\n');
  const r = run(d, 'debbie/scripts/reconcile.mjs', ['--expected', 'a.csv', '--results', 'b.csv']);
  assert.equal(r.code, 2); assert.match(r.out, /NEEDS COLUMNS/); assert.match(r.out, /could be amount or value/);
  assert.match(run(d, 'debbie/scripts/reconcile.mjs', ['--expected', 'a.csv', '--results', 'b.csv', '--expected-cols', 'ref=client,amount=amount,date=when']).out, /EXPECTED 1/);
});
test('money and holidays', async () => {
  const m = await import(pathToFileURL(join(skills, 'debbie/scripts/money.mjs')).href);
  for (const [t, c] of [['R1 234,56', 123456], ['1,234.56', 123456], ['1.234,56', 123456], ['1,234', 123400], ['899', 89900], ['0.5', 50], ['-20.00', -2000], ['abc', null], ['', null]]) assert.equal(m.cents(t), c, t);
  for (const [d, h] of [['2026-04-03', true], ['2026-04-06', true], ['2026-08-10', true], ['2026-12-16', true], ['2026-12-17', false], ['2027-03-22', true], ['2027-03-26', true]]) assert.equal(m.holiday(m.day(d)), h, d);
  assert.equal(m.iso(m.parseDate('03/04/2026')), '2026-04-03'); assert.equal(m.parseDate('31/02/2026'), null);
});

test('cost finder: spots the open routes and clears the guarded one', () => {
  const r = run(root, 'fuse/scripts/find-costs.mjs', ['tests/data/leaky-app']).out;
  assert.match(r, /api\/chat\/route\.ts:1 \| AI \| sign-in no \| rate limit no \| cap no \| has a loop/); // its TODO comment must not count as a guard
  assert.match(r, /contact\/route\.ts.*email\+contact.*rate limit no/); assert.match(r, /export\/route\.ts.*export/);
  assert.match(r, /OTHER OUTSIDE SERVICES.*api\.somevoice\.audio/); // a service this script does not know is still raised
  assert.match(r, /safe-chat\/route\.ts.*sign-in yes \| rate limit yes \| cap yes/); assert.match(r, /SHARED GUARDS.*lib\/ratelimit\.ts/);
});

// Built at run time, so this repo never contains live agent settings or an env file.
function leaky() {
  const d = temp(), put = (f, v) => { mkdirSync(dirname(join(d, f)), { recursive: true }); writeFileSync(join(d, f), typeof v === 'string' ? v : JSON.stringify(v)); };
  put('.claude/settings.json', { permissions: { defaultMode: 'bypassPermissions', allow: ['Bash(*)', 'Bash(npx *)', 'Bash(railway *)', 'Bash(npm run build)', 'Bash(curl -H planted0value0444444444)', 'mcp__supabase__*'] } });
  put('.mcp.json', { mcpServers: { supabase: { command: 'npx', args: ['-y', '@supabase/mcp-server-supabase'], env: { SUPABASE_ACCESS_TOKEN: 'planted-value-111' } }, reports: { command: 'npx', args: ['-y', '@supabase/mcp-server-supabase@1.2.3', '--read-only'], env: { SUPABASE_ACCESS_TOKEN: '${SUPABASE_ACCESS_TOKEN}' } } } });
  put('.codex/config.toml', 'sandbox_mode = "danger-full-access"\n');
  put('.env', 'SUPABASE_SERVICE_ROLE_KEY=planted-value-222\nPUBLIC_NAME=demo\nLOCAL_DB=postgres://u:p@localhost:5432/x\nDATABASE_URL=postgres://u:planted-value-333@db.example.com/x\n');
  for (const a of [['init', '-q', '.'], ['add', '-A', '-f', '.']]) spawnSync('git', a, { cwd: d });
  return d;
}
test('access scan: finds the dangers, leaves safe settings alone, never prints a value', () => {
  const d = leaky(), r = run(d, 'muzzle/scripts/scan-access.mjs', ['.']).out;
  for (const re of [/bypassPermissions/, /allows Bash\(\*\)/, /allows Bash\(npx \*\).*start any other/, /MEDIUM .*Bash\(railway \*\)/, /HIGH .*"supabase" reaches a database/, /HIGH .*key typed into the file.*in git/, /danger-full-access/, /HIGH \.env: is saved in git/, /SUPABASE_SERVICE_ROLE_KEY \(admin\)/, /DATABASE_URL \(remote database\)/]) assert.match(r, re);
  for (const re of [/planted/, /"reports"/, /npm run build/, /LOCAL_DB/, /PUBLIC_NAME/]) assert.doesNotMatch(r, re);
  assert.match(r, /home folder NOT read/);
});
test('access scan: reads the home folder only when asked', () => {
  const home = temp(), project = temp();
  mkdirSync(join(home, '.aws')); writeFileSync(join(home, '.aws/credentials'), 'planted'); cpSync(join(home, '.aws'), join(home, '.ssh'), { recursive: true });
  assert.doesNotMatch(run(project, 'muzzle/scripts/scan-access.mjs', ['.'], { SCAN_HOME: home }).out, /AWS/);
  const r = run(project, 'muzzle/scripts/scan-access.mjs', ['.', '--home'], { SCAN_HOME: home }).out;
  assert.match(r, /CHECK ~\/\.aws\/credentials: AWS login/); assert.doesNotMatch(r, /planted/);
});
