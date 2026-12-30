# Syrozen agent skills

Seventeen skills for AI agents. Each has a short name and one clear job. They share three habits:

- **They ask first.** Each skill looks for what it needs, then asks you for the rest in one message. The checks also say what is lost without each answer, and won't start on half the facts.
- **They know nothing about anyone.** No skill holds a person's details. What you tell them stays in your project or on your own computer.
- **They use few tokens.** Scripts do the searching, matching and sums, and each skill reads only the file it needs.

Created by [syrozen.com](https://syrozen.com). Author: Tayen. *Synergy at its zenith.*

### Check a product before customers do

| Name | What it does | Who it helps |
| --- | --- | --- |
| [Liftoff](skills/liftoff/SKILL.md) | Launch check. Asks for everything once, runs only the checks below that apply, and answers Go, Fix first or Not enough information | Anyone about to launch or take payments |
| [Sweep](skills/sweep/SKILL.md) | Security, legal, privacy, pricing, accessibility and site-quality audit. Fixes what is safe and hands the owner one list | Any business with a website or app |
| [Bouncer](skills/bouncer/SKILL.md) | Access audit. Checks that every server route enforces who may do what, and that customers cannot see each other's data | Multi-user and multi-company apps |
| [Tally](skills/tally/SKILL.md) | Payment check. Signed webhooks, amounts, replays, renewals, refunds and disputes, so money and access always match | Anyone selling subscriptions |
| [Fuse](skills/fuse/SKILL.md) | Abuse and cost guard. Finds where one person, bot or bug could run up a bill, and puts limits there | Apps that use AI, email, SMS or open sign-up |
| [Grant](skills/grant/SKILL.md) | Support access check. Makes "log in as a customer" safe, limited and traceable to the staff member who did it | Teams that support customers |
| [Muzzle](skills/muzzle/SKILL.md) | AI agent access check. Answers: could one bad command from an AI agent destroy the live data and its backups? | Anyone using AI coding agents |

### Money

| Name | What it does | Who it helps |
| --- | --- | --- |
| [Debbie](skills/debbie/SKILL.md) | Debit order helper for South Africa. Will your debit orders clear, and what should move? Or, for a business: what was collected, missed, taken twice or disputed | People who pay by debit order, and businesses that collect |

### Technology for everyone

| Name | What it does | Who it helps |
| --- | --- | --- |
| [Spark](skills/spark/SKILL.md) | A tech support agent that finds the fault and walks anyone through the fix, one step at a time, on Windows, Mac, Linux, phones, servers and websites | Anyone with a broken device, app or account |
| [Howie](skills/howie/SKILL.md) | How-to help and settings for computers, phones, apps and games, checked against current menus, with how to undo each change | Anyone, from beginners to engineers |
| [NextUp](skills/nextup/SKILL.md) | Finds what is really holding a setup back, checks fit, local price and stock, then gives one pick and an order to buy in | Anyone planning a computer, phone or desk upgrade |

### Your day

| Name | What it does | Who it helps |
| --- | --- | --- |
| [Dawn](skills/dawn/SKILL.md) | One screen each morning: where your goals stand, what you promised and by when, your own to-dos, today's meetings, your focus time as timed steps with links, and one open source issue worth picking up. Reads only, never sends or moves anything | Anyone juggling meetings, promises and something they are studying or building |
| [Scout](skills/scout/SKILL.md) | Finds what changed in AI and cloud that affects you, repos and market gaps worth a look, and which of your own agents need fixing. Drops the rest | Anyone who builds with AI and can't read all the news |

### Build and tell

| Name | What it does | Who it helps |
| --- | --- | --- |
| [Campfire](skills/campfire/SKILL.md) | Turns your own true story into something people want to finish, in your words, and lists every line it added so you can say no | About pages, bios, talks and founder stories |
| [Liv](skills/liv/SKILL.md) | Living plans. A `plans/` folder of limits, roadmap and costs that stays true because every change updates it | Solo founders and small teams |
| [Wink](skills/wink/SKILL.md) | Studies a logo, recommends the three animations that suit it, then builds the one you pick in SVG and CSS | Designers and developers |
| [Hush](skills/hush/SKILL.md) | Interface design. Calm, precise screens: direction first, a small set of design values, and a "does it look generic?" check | Anyone whose site looks template-made |

## How the asking works

Eight of the skills, the product checks and `debbie`, start with a small script called `brief.mjs`. It prints what to look up in your code and what to ask you. It won't print `READY` until each needed answer is there or you have chosen to skip it. It refuses guesses, and anything that looks like a key, password, or a card, account, ID or phone number.

Your answers are kept in a `.syrozen/` folder in your project, shared between those skills, and ignored by Git. The script needs Node.js 18 or newer. Without a shell, the agent reads `brief.json` and asks the same questions.

The other nine ask in the chat. `spark` can also scan a computer. The scan changes no settings, leaves out names, serial numbers and network names, and saves a short profile in a `.spark` folder on that computer only.

## Install

**Claude Code**

```
/plugin marketplace add SyroVT/syrozen-agent-skills
/plugin install syrozen@syrozen-agent-skills
```

Or copy any folder under `skills/` into your project's `.claude/skills/` (or, for all projects, `~/.claude/skills/` on Mac and Linux and `%USERPROFILE%\.claude\skills\` on Windows).

**Other agents that read `SKILL.md`** (Codex, Cursor, Gemini CLI, OpenCode and others): copy the skill folder wherever your tool loads skills from, or use `npx skills add SyroVT/syrozen-agent-skills`.

**Any AI chat:** paste the skill's `SKILL.md`, then the files in its `references/` folder, and ask it to start.

## Good to know

- The scripts read and report. They change nothing in your project except their own `.syrozen/` folder.
- The debit order rules are for South Africa and were checked on 30 December 2026. They are not financial or legal advice.
- The legal and compliance parts are checklists, not legal advice. Have a lawyer review anything the skills mark for one.
- Laws, prices and provider APIs change. The skills tell the agent to confirm each against official sources and record the date; please do.
- A security report lists holes. Don't commit one to a public repo while anything in it is still open.

## Tests and contributing

The scripts are tested on Windows, Mac and Linux for every change, some of them against pretend data and computers with planted faults that they must find. Four skills, `spark`, `campfire`, `dawn` and `scout`, also have written test cases in an `evals/` folder. Nobody has scored them independently yet, so tell us where the skills fall short.

Issues and pull requests are welcome. Before you send one, run this in the repo's folder:

```
node shared/sync.mjs
node --test tests/*.test.mjs
```

A new skill must work for anyone, ask for what it needs, and hold no personal details or keys. The tests check for these.

## Licence

[MIT](LICENSE)
