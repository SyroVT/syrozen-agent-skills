#!/usr/bin/env node
// What could an AI agent on this project reach or destroy? Reads agent settings and the NAMES of keys.
// node scan-access.mjs [project folder] [--home]   Never prints a key's value. Changes nothing.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const home = args.includes('--home') && (process.env.SCAN_HOME ?? homedir());
const root = resolve(args.find((a) => !a.startsWith('--')) ?? '.');
const found = [], read = [];
const safe = (rule) => String(rule).replace(/[A-Za-z0-9_\-.=+/]{20,}/g, (m) => (/[0-9]/.test(m) ? '[hidden]' : m)).slice(0, 80); // a rule can hold a pasted key
const add = (level, where, what) => found.push({ level, where, what });
const text = (base, file, label) => { const p = join(base, file); if (!existsSync(p)) return null; read.push(label + file); return readFileSync(p, 'utf8'); };
const json = (base, file, label) => {
  const t = text(base, file, label); if (t === null) return null;
  try { return JSON.parse(t.replace(/^\uFEFF/, '').replace(/^\s*\/\/.*$/gm, '')); } catch { add('CHECK', label + file, 'could not be read as JSON, look at it by hand'); return null; }
};
let tracked = new Set();
try { tracked = new Set(execFileSync('git', ['-C', root, 'ls-files'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n')); } catch { /* not a git repo */ }

const DB = /supabase|postgres|mysql|mongo|neon|planetscale|redis|bigquery|snowflake|mssql|sqlite|prisma/i;
const INFRA = /aws|gcp|gcloud|google-cloud|azure|cloudflare|railway|vercel|netlify|\bfly\b|heroku|terraform|kubernetes|k8s|digitalocean/i;
const READONLY = /read[-_]?only|access-mode=restricted/i;
const DANGER = /\brm\b|\bdel\b|\brmdir\b|Remove-Item|git push|git reset|supabase|psql|mysql|mongosh?|railway|terraform|pulumi|kubectl|\baws\b|gcloud|\baz\b|vercel|\bfly(ctl)?\b|heroku|wrangler|prisma|drizzle|docker|ssh/i;
const RUNNER = /^(powershell|pwsh|cmd|npx|bunx|pnpm dlx|uvx|node|python3?|sh|bash|zsh|deno|docker exec|docker run|env|xargs|eval|sudo)\b/i;
const SECRETNAME = /key|token|secret|passw|credential|auth/i;

function rules(perm, where) {
  if (!perm) return;
  if (perm.defaultMode === 'bypassPermissions') add('HIGH', where, 'defaultMode is bypassPermissions: every command runs without asking');
  for (const rule of perm.allow ?? []) {
    const [, tool, spec] = String(rule).match(/^([^(]+)(?:\((.*)\))?$/) ?? [];
    if (tool === 'Bash' || tool === 'PowerShell' || tool === '*') {
      if (!spec || /^[:*\s]+$/.test(spec)) add('HIGH', where, `allows ${safe(rule)}: any command runs without asking`);
      else if (RUNNER.test(spec) && /\*/.test(spec)) add('HIGH', where, `allows ${safe(rule)}: this can start any other command`);
      else if (DANGER.test(spec)) add('MEDIUM', where, `allows ${safe(rule)}: can delete, publish or change live systems`);
    } else if (/^mcp__[^_].*__\*$/.test(tool) || /^mcp__[^_]+$/.test(tool)) add('MEDIUM', where, `allows ${safe(rule)}: every tool on that server, including ones added later`);
  }
  if ((perm.allow ?? []).length && !(perm.deny ?? []).length) add('LOW', where, 'has allow rules but no deny rules');
}
function servers(map, where, file) {
  for (const [name, s] of Object.entries(map ?? {})) {
    if (!s || typeof s !== 'object') continue;
    const line = [s.command, ...(Array.isArray(s.args) ? s.args : []), s.url, s.serverUrl].filter(Boolean).join(' ');
    const subject = `${name} ${line}`;
    if (DB.test(subject) && !READONLY.test(`${line} ${JSON.stringify(s.env ?? {})}`)) add('HIGH', where, `server "${name}" reaches a database and is not set to read-only`);
    else if (INFRA.test(subject)) add('MEDIUM', where, `server "${name}" reaches your hosting or cloud account. Check what its key may do`);
    const pkg = line.match(/\b(?:npx|bunx|uvx)\s+(?:-y\s+|--yes\s+)?(\S+)/)?.[1];
    if (pkg && !/.@[\d^~]/.test(pkg)) add('LOW', where, `server "${name}" runs ${pkg} with no fixed version, so it can change without you knowing`);
    const plain = Object.entries({ ...s.env, ...s.headers }).filter(([k, v]) => SECRETNAME.test(k) && typeof v === 'string' && v.length >= 8 && !/\$\{|\$[A-Z_]+|^<|your[-_ ]/i.test(v)).map(([k]) => k);
    if (/:\/\/[^\s/:@]+:[^\s/@$]+@/.test(line)) plain.push('a password inside its address');
    if (plain.length) add(tracked.has(file) ? 'HIGH' : 'MEDIUM', where, `server "${name}" has a key typed into the file (${plain.join(', ')})${tracked.has(file) ? ', and the file is in git' : ''}`);
  }
}

for (const [base, label] of [[root, ''], ...(home ? [[home, '~/']] : [])]) {
  for (const f of ['.claude/settings.json', '.claude/settings.local.json']) {
    const s = json(base, f, label); if (!s) continue;
    rules(s.permissions, label + f);
    if (s.enableAllProjectMcpServers) add('MEDIUM', label + f, 'enableAllProjectMcpServers is on: any server added to the project starts without asking');
  }
  for (const f of ['.mcp.json', '.cursor/mcp.json', '.vscode/mcp.json', '.gemini/settings.json', '.claude.json']) {
    const s = json(base, f, label); if (!s) continue;
    servers(s.mcpServers ?? s.servers, label + f, label ? '' : f);
    for (const p of Object.values(s.projects ?? {})) servers(p?.mcpServers, label + f, '');
  }
  const codex = text(base, '.codex/config.toml', label);
  if (codex) {
    if (/sandbox_mode\s*=\s*"danger-full-access"/.test(codex)) add('HIGH', `${label}.codex/config.toml`, 'sandbox_mode is danger-full-access: no limits on files or network');
    if (/approval_policy\s*=\s*"never"/.test(codex)) add('MEDIUM', `${label}.codex/config.toml`, 'approval_policy is never: it does not ask first');
  }
}

const envs = [];
for (const f of readdirSync(root).filter((n) => /^\.env(\.|$)/.test(n) && !/example|sample|template/i.test(n))) {
  read.push(`${f} (names only)`);
  let keys = 0;
  for (const l of readFileSync(join(root, f), 'utf8').split('\n')) {
    const [, k, v] = l.match(/^\s*(?:export\s+)?([A-Za-z_]\w*)\s*=\s*["']?(.*?)["']?\s*$/) ?? [];
    if (!k || !v || /^(your|change|replace|xxx|dummy|placeholder|<|\.\.\.|\$\{)|[-_]here$/i.test(v)) continue;
    if (SECRETNAME.test(k) && v.length >= 8 || /:\/\/[^/]*:[^/]*@/.test(v)) keys++;
    const why = /service_?role|(admin|root|master|owner).*(key|token|secret|pass|url)/i.test(k) ? 'admin' : /^(sk|rk)_live_/.test(v) || /(^|_)(live|prod(uction)?)(_|$)/i.test(k) ? 'live' : /:\/\/[^/]*:[^/]*@/.test(v) && !/localhost|127\.0\.0\.1|@db[:/]|@postgres[:/]/.test(v) ? 'remote database' : null;
    if (why) envs.push(`${f}: ${k} (${why})`);
  }
  if (tracked.has(f)) keys ? add('HIGH', f, `is saved in git with ${keys} key${keys > 1 ? 's' : ''} in it. Anyone with the repo has them, so replace each one`) : add('LOW', f, 'is saved in git. No keys seen in it, but keep it out');
}
if (envs.length) add('HIGH', 'env files', `an agent that can read files can use these: ${envs.join('; ')}`);
if (home) for (const [f, what] of [['.aws/credentials', 'AWS'], ['.config/gcloud/application_default_credentials.json', 'Google Cloud'], ['.kube/config', 'Kubernetes'], ['.railway/config.json', 'Railway'], ['.fly/config.yml', 'Fly.io'], ['.supabase/access-token', 'Supabase'], ['.ssh', 'SSH keys'],
  ['AppData/Roaming/gcloud/application_default_credentials.json', 'Google Cloud'], ['.azure', 'Azure'], ['.config/gh/hosts.yml', 'GitHub'], ['AppData/Roaming/GitHub CLI/hosts.yml', 'GitHub'], ['.npmrc', 'npm'], ['.docker/config.json', 'Docker'], ['.config/doctl/config.yaml', 'DigitalOcean'], ['.netrc', 'Saved website']])
  if (existsSync(join(home, f))) add('CHECK', `~/${f}`, `${what} login is on this computer. An agent with a shell can use it`);

const order = ['HIGH', 'MEDIUM', 'CHECK', 'LOW'];
found.sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level));
console.log(`READ: ${read.join(', ') || 'no agent settings or env files found'}${home ? '' : ' | home folder NOT read'}`);
console.log(`FOUND: ${order.map((l) => `${found.filter((x) => x.level === l).length} ${l}`).join(', ')}`);
for (const x of found.slice(0, 40)) console.log(`${x.level} ${x.where}: ${x.what}`);
if (found.length > 40) console.log(`and ${found.length - 40} more`);
