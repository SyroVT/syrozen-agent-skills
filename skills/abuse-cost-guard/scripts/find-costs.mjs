#!/usr/bin/env node
// Lists code that costs money or can be abused, and which guards appear in the same file.
// node find-costs.mjs [project folder]   Reads only. "no" means "not seen in this file", so check shared middleware too.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, extname, join, relative, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? '.');
const SKIP = new Set(['node_modules', '.git', 'dist', 'build', 'out', '.next', '.nuxt', '.svelte-kit', 'vendor', 'coverage', '.venv', 'venv', '__pycache__', 'test', 'tests', '__tests__', 'evals', '.syrozen']);
const CODE = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.py', '.rb', '.php', '.go', '.java', '.cs', '.vue', '.svelte']);
// Only a real import, API address or call counts. A model or company name in a string does not.
const uses = (names, rest) => new RegExp(`(?:^|\\n)\\s*(?:import|from|const|let|var|require|use|using)\\b[^\\n]*['"\\s@/.](?:${names})(?:['"/.\\s;-]|$)|${rest}`, 'i');
const COSTS = {
  AI: uses('openai|anthropic|@anthropic-ai|groq|groq-sdk|mistralai|cohere|cohere-ai|replicate|elevenlabs|@ai-sdk|google-genai|generativeai|vertexai|genai|litellm|ollama-cloud', String.raw`api\.(?:openai|anthropic|groq|mistral|cohere|replicate|elevenlabs)\.(?:com|ai|io)|openrouter\.ai\/api|generativelanguage\.googleapis|aiplatform\.googleapis|bedrock-?runtime|chat\.completions\.create|\b(?:streamText|generateText|generateObject)\(`),
  email: uses('resend|@sendgrid|sendgrid|postmark|mailgun|nodemailer|smtplib', String.raw`api\.(?:resend|sendgrid|mailgun|postmarkapp)\.|SendEmailCommand|messages\.send\(|\bmail\(`),
  SMS: uses('twilio|vonage|messagebird|africastalking|clickatell', String.raw`api\.twilio\.com|clickatell\.com|bulksms\.com|smsportal\.com|africastalking\.com`),
  storage: uses('multer|formidable|busboy', String.raw`PutObjectCommand|\.storage\.from\(|getSignedUrl|put_object\(|upload_fileobj\(`),
  maps: /maps\.googleapis\.com\/maps\/api|api\.mapbox\.com/i,
};
const OPEN = { signup: /sign-?up|register/i, 'password or code': /forgot|reset-?password|send-?(otp|code)|verify-?(email|phone)|magic-?link/i, contact: /contact|enquir|feedback/i, invite: /invit/i, export: /export|report|download/i, upload: /upload|import/i, search: /search/i };
const GUARDS = {
  signin: /getServerSession|getSession|currentUser|requireAuth|requireUser|auth\(\)|auth\.getUser|verifyToken|verifyIdToken|jwt\.verify|req\.user|login_required|get_current_user|before_action :authenticate/i,
  rate: /rate[-_ ]?limit|ratelimit|throttl|limiter|slowapi|rack[-_]attack/i,
  cap: /max_?(output_?|completion_?)?tokens|quota|usage_?limit|daily_?limit|monthly_?limit|credits?_?(left|remaining)|content-length|maxFileSize|fileSize|MAX_[A-Z_]*(SIZE|LENGTH|COUNT)/i,
};
const LOOP = /while\s*\(\s*true|for\s*\(\s*;\s*;|while True:|setInterval|maxRetries|retry\(/;

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const path = join(dir, name); let st;
    try { st = statSync(path); } catch { continue; }
    if (st.isDirectory()) walk(path);
    else if (CODE.has(extname(name)) && st.size < 400000 && !/\.(test|spec|d)\.[a-z]+$/.test(name)) files.push(path);
  }
})(root);

const rows = [], shared = [], hosts = new Map();
const KNOWN = /openai|anthropic|groq|mistral|cohere|replicate|elevenlabs|openrouter|googleapis|resend|sendgrid|mailgun|postmark|twilio|clickatell|bulksms|smsportal|africastalking|mapbox|github|example|localhost/i;
for (const path of files) {
  const text = readFileSync(path, 'utf8'), rel = relative(root, path).replaceAll('\\', '/');
  const body = text.replace(/^\s*(\/\/|#|\*).*$/gm, ''); // comments prove nothing
  const costs = Object.keys(COSTS).filter((k) => COSTS[k].test(body));
  for (const [, h] of body.matchAll(/https:\/\/((?:api|gateway|graph)[\w-]*\.[\w.-]+\.[a-z]{2,}|[\w.-]+\.[a-z]{2,}(?=\/(?:api|v\d)\b))/gi)) if (!KNOWN.test(h) && !hosts.has(h)) hosts.set(h, rel);
  const route = /(^|\/)(api|routes?|controllers?|handlers?|functions|views|server)(\/|\.)|\+server\.|route\.[jt]s$/i.test(rel) || /\b(app|router)\.(get|post|put|patch|delete)\(|@app\.(route|get|post)|export (async )?function (GET|POST|PUT|PATCH|DELETE)/.test(body);
  const name = rel.replace(/^.*?(api|routes?|controllers?|handlers?|functions)\//i, '');
  const open = route ? Object.keys(OPEN).filter((k) => OPEN[k].test(name)) : [];
  const has = Object.fromEntries(Object.keys(GUARDS).map((g) => [g, GUARDS[g].test(body)]));
  if (/middleware|proxy\.[jt]s$/i.test(basename(path)) || (!costs.length && !open.length && has.rate)) shared.push(`${rel} (${Object.keys(has).filter((g) => has[g]).join(', ') || 'no guard words'})`);
  if (!costs.length && !open.length) continue;
  const re = costs.length ? COSTS[costs[0]] : /./;
  const line = body.split('\n').findIndex((l) => re.test(l)) + 1;
  const gaps = Object.keys(has).filter((g) => !has[g]).length;
  rows.push({ rel, line, what: [...costs, ...open].join('+'), has, loop: costs.length && LOOP.test(body), score: gaps + costs.length * 2 + (route ? 2 : 0) + (costs.length && LOOP.test(body) ? 1 : 0) });
}
rows.sort((a, b) => b.score - a.score || a.rel.localeCompare(b.rel));
const yn = (b) => (b ? 'yes' : 'no');
console.log(`READ ${files.length} code files. ${rows.length} can cost money or be abused.`);
for (const r of rows.slice(0, 40)) console.log(`${r.rel}:${r.line} | ${r.what} | sign-in ${yn(r.has.signin)} | rate limit ${yn(r.has.rate)} | cap ${yn(r.has.cap)}${r.loop ? ' | has a loop or retry' : ''}`);
if (rows.length > 40) console.log(`and ${rows.length - 40} more, lower risk`);
console.log(shared.length ? `SHARED GUARDS to read, they may cover the rows above: ${shared.slice(0, 10).join('; ')}` : 'SHARED GUARDS: none found');
if (hosts.size) console.log(`OTHER OUTSIDE SERVICES, ask the user if any charge per use: ${[...hosts].slice(0, 12).map(([h, f]) => `${h} (${f})`).join('; ')}`);
