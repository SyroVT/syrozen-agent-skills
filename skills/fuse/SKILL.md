---
name: fuse
description: Abuse and cost guard that finds where one person, bot or bug could run up a bill. Use when an app calls AI, email, SMS, maps or storage services that cost money per use, before launch or opening sign-ups, after a surprise bill, or when asked about rate limits, quotas, spending caps, bots, free trial abuse or denial of wallet. Also when asked for Fuse by name.
---

# Fuse, the abuse and cost guard

Finds every place where one person, bot or bug could run up a bill or flood the system, and puts limits there.

## 1. Get the facts first

Run in the project folder: `node <this skill's folder>/scripts/brief.mjs`

- It lists what to look up and what to ask. Look up first. Then send the user **every** question in one numbered message, with what happens without it, and wait.
- Save answers with `--set id=value --from user` (or `--from <file>` where you found it), all in one run. Save only what you were told or found, never a guess.
- Start only when it prints `READY`. To go on without an answer the user must say so: then `--skip id`. Pass on its heads-up first.
- No shell? Read `brief.json` and follow the same rule by hand.

## 2. Find the spots

Run `node <this skill's folder>/scripts/find-costs.mjs .` and work from its list. Open only the files it names, plus any `SHARED GUARDS`. "no" means "not seen in that file", so check the shared guard before you call it a gap.

## 3. Check five guards on each

| Guard | Pass means |
|---|---|
| **Who** | Signed in, or a bot check plus a limit by IP address |
| **How often** | Counted per user **and** per company, in a shared store. A counter in memory resets and does not work across servers |
| **How big** | Input length, output tokens, file size, rows and recipients all capped on the server |
| **How many tries** | Loops, retries and scheduled jobs stop after a fixed number and cannot start themselves again |
| **How much in total** | A hard cap at the provider **and** a daily total in the app that turns the feature off and alerts someone |

Set limits from `normal_use`: start at about three times the busiest real customer, inside the plan limits, and tell the user it is a starting point. Check that all daily caps together, times 31, stay under `spend_ceiling`. If they do not, say so and show the sum.

Also check: invites and "email this to" cannot send to strangers at will, a new free account cannot reset a used-up trial, and exports run one at a time.

## 4. Prove it

On the test environment only, with paid services replaced by a fake: send one request more than the limit and expect a 429 with a clear message, send one that is too big, and trip the daily total. Never load test a live system or a paid service.

## 5. Report

Keep it out of a public repo while anything is open: `.syrozen/` is private. One row per spot: `file:line`, what it could cost, missing guards, fix, **Fixed** / **Needs you** / **Not checked**. Order by money at risk. End with the caps the user must set in each provider's dashboard, since code cannot do that part.
