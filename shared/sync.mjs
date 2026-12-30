#!/usr/bin/env node
// Copies shared/brief.mjs into every skill that has a brief.json, so each skill still works on its own.
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
for (const name of readdirSync(join(root, 'skills'))) {
  const dir = join(root, 'skills', name);
  if (!existsSync(join(dir, 'brief.json'))) continue;
  mkdirSync(join(dir, 'scripts'), { recursive: true });
  copyFileSync(join(root, 'shared', 'brief.mjs'), join(dir, 'scripts', 'brief.mjs'));
  console.log(`synced ${name}`);
}
