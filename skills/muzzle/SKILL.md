---
name: muzzle
description: AI agent access check that shows whether one bad command could destroy live data and its backups. Use when AI coding agents or MCP servers work on a project with live data, before giving an agent new access, after an agent deleted or changed something it should not have, or when asked what an agent could break, leak or delete. Also when asked for Muzzle by name.
---

# Muzzle, the AI agent access check

Answers one question first: **could one bad command destroy the live data and its backups?** Then it lists what else the agents could reach.

## 1. Get the facts first

Run in the project folder: `node <this skill's folder>/scripts/brief.mjs`

- It lists what to look up and what to ask. Look up first. Then send the user **every** question in one numbered message, with what happens without it, and wait.
- Save answers with `--set id=value --from user` (or `--from <file>` where you found it), all in one run. Save only what you were told or found, never a guess.
- Start only when it prints `READY`. To go on without an answer the user must say so: then `--skip id`. Pass on its heads-up first.
- No shell? Read `brief.json` and follow the same rule by hand.

## 2. Scan

Run `node <this skill's folder>/scripts/scan-access.mjs .` and add `--home` only if the user agreed. It reports settings and key **names**. Do not open env or credential files yourself, and never print a value.

## 3. Answer the main question

| Can the agent delete live data? | Can the same login or key delete the backups? | Answer |
|---|---|---|
| Yes | Yes or unknown | **Yes, everything can be lost.** Fix today |
| Yes | No | Data can be lost, then restored. Fix this week |
| No | Any | Contained |

"Can delete" includes: a shell with a logged-in hosting tool, an admin or service key in an env file, a database server that is not read-only, and a rule that lets a runner such as `npx` or `docker exec` start anything. A backup inside the same project or account counts as "same login" until shown otherwise.

## 4. Fix in this order

1. **Backups out of reach:** a copy in a separate account the agent has no login for. Restore it once to prove it.
2. **Keys:** the agent gets a test database. Live keys leave the project folder. Any key found in git is replaced, not just deleted.
3. **Database servers:** read-only, limited to one project, and pointed at test data.
4. **Rules:** remove "allow everything". Deny the delete and deploy commands. Ask before push, migrate and deploy.
5. **Real walls:** rules match text, so `git -C . push` can slip past a `git push` rule, and a script can read a file that a read rule blocks. Use a sandbox or a separate account for anything that must never happen.

Change agent settings only if the user said to fix, and show each change first. Never loosen a rule. The user replaces keys and moves backups themselves.

## 5. Report

The answer to the main question in one sentence, then the HIGH items with their fix, then a count of the rest. List what was not checked. If the repo is public, give this in chat or save it in `.syrozen/`, never in the repo.
