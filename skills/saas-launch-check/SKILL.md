---
name: saas-launch-check
description: Use when asked if an app or SaaS product is ready to launch, safe to open to customers, or what to fix before taking payments, and when more than one Syrozen check is needed at once.
---

# SaaS launch check

Asks for everything once, runs only the checks that apply, and gives one answer: **Go**, **Fix first** or **Not enough information**. The checks live in their own skills. This one only picks, orders and joins them.

## 1. Pick the checks

Look at the code, then confirm with the user:

| If the app | Run |
|---|---|
| has more than one user or company | `route-access-audit` |
| takes card or subscription payments | `payment-webhook-safety` |
| uses AI, email or SMS, or has open sign-up | `abuse-cost-guard` |
| lets staff open customer accounts | `support-access-check` |
| is worked on by AI agents | `agent-access-check` |
| collects by debit order | `debit-orders` (its own questions, route `collect`) |
| has a public website, any app | `full-site-check` |

## 2. Get the facts first, once

Run in the project folder: `node <this skill's folder>/scripts/brief.mjs --with <the checks you picked, separated by commas>`

- It lists what to look up and what to ask. Look up first. Then send the user **every** question in one numbered message, with what happens without it, and wait.
- Save answers with `--set id=value --from user` (or `--from <file>` where you found it), all in one run. Save only what you were told or found, never a guess.
- Start only when it prints `READY`. To go on without an answer the user must say so: then `--skip id`. Pass on its heads-up first.
- No shell? Read `brief.json` and follow the same rule by hand.

The answers are shared, so the other skills will not ask again. Leave `debit-orders` out of `--with`: it asks its own.

If it prints `NOT INSTALLED`, tell the user and mark that check **Not checked**. Do not improvise it.

Then tell the user which checks will run and in what order, in one line each, before you start.

## 3. Run them one at a time

Order: `agent-access-check`, `route-access-audit`, `payment-webhook-safety`, `debit-orders`, `abuse-cost-guard`, `support-access-check`, `full-site-check`.

- Read a check's `SKILL.md` only when you reach it.
- After each, add its findings to `launch-report.md` and carry forward only the blockers.
- **Quick** means: stop each check at the things that block a launch, and skip polish. **Full** means every step.

A blocker is any of: one customer can see another's data, paid access without paying or paying without access, a key in the browser or in git, no limit on something that costs money, live data and backups that can be lost together, or a missing legal page the law needs before a sale.

## 4. Give the answer

`launch-report.md`, in this shape. If the repo is public, keep it in `.syrozen/`, because it lists open holes:

1. **The answer** and the reason in one sentence.
2. **Blockers:** what, where, fix, who.
3. **Fix soon:** one line each.
4. **Only you can do:** dashboards, contracts, decisions.
5. **Not checked**, and why.

| Answer | When |
|---|---|
| **Go** | No blockers, and every check that applies was run |
| **Fix first** | One or more blockers |
| **Not enough information** | No blockers found, but a check that applies was skipped or not proven |

Never say **Go** with a gap in it. In chat, give the answer, the blockers and the link to the report, nothing more.
