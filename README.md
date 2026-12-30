# Syrozen agent skills

Eleven practical skills for AI agents. Six come from building and running real multi-tenant SaaS products and the website around them: a CRM and webmail, with subscriptions, role-based access, legal pages for South Africa, the US, Australia, the EU and the UK, a living logo and a calm, precise interface. Five are for everyone: starting the day with a plan, keeping up with AI and cloud news, telling your own story, getting technology set up, and planning what to buy next.

Created by [syrozen.com](https://syrozen.com). Author: Tayen. *Synergy at its zenith.*

| Skill | What it does | Who it helps |
| --- | --- | --- |
| [full-site-check](skills/full-site-check/SKILL.md) | Security, legal, privacy, pricing, accessibility and site-quality audit. Fixes what is safe and hands the owner one list of actions and questions | Any business with a website or app, before launch or before taking payments |
| [route-access-audit](skills/route-access-audit/SKILL.md) | Builds a role-by-action access matrix and checks every server route enforces it: IDOR, cross-tenant leaks, privilege escalation, UI-only limits | Anyone building a multi-user or multi-company app |
| [payment-webhook-safety](skills/payment-webhook-safety/SKILL.md) | Signed webhooks, amount and currency checks, replay protection, renewals, failures, refunds, disputes and a terms-first checkout | Anyone selling subscriptions with Stripe, Paystack, Paddle, Lemon Squeezy, PayPal, Razorpay or Flutterwave |
| [living-plans](skills/living-plans/SKILL.md) | A `plans/` folder of limitations, roadmap, costs and free-tier limits that stays true because every change updates it | Solo founders and small teams |
| [live-logo](skills/live-logo/SKILL.md) | Reads any logo (type, core feature, where motion should start, personality), recommends the three animations that suit it best, then builds the chosen one in SVG and CSS. Includes a logo analyser script and 20+ tested recipes | Designers and developers who want a logo that feels alive without looking like a template |
| [zen-interface](skills/zen-interface/SKILL.md) | A way of building calm, precise, premium interfaces: written direction first, a small token system, ruled structure instead of cards, motion with a reason, accessibility built in, and a "does it look generic?" check | Anyone whose site looks AI-made or template-made |
| [story-voice](skills/story-voice/SKILL.md) | Turns your own true story into something people want to finish. Uses your words, plans when the reader finds things out, and lists every line it added so you can say no | Anyone writing an about page, a bio, a talk, or a career or founder story |
| [tech-guide](skills/tech-guide/SKILL.md) | How-to help and settings for computers, phones, apps and games, checked against current menus, with how to undo each change | Anyone, from beginners to engineers |
| [future-setup](skills/future-setup/SKILL.md) | Finds what is really holding a setup back, checks fit, local price and stock, then gives one pick and an order to buy in | Anyone planning a PC, phone or desk upgrade |
| [start-my-day](skills/start-my-day/SKILL.md) | One screen each morning: what you promised and by when, today's meetings, your focus time as timed steps with links, and one open source issue worth picking up. Reads only, never sends or moves anything | Anyone juggling meetings, promises and something they are studying or building |
| [scout](skills/scout/SKILL.md) | Finds what changed in AI and cloud that affects you, repos and market gaps worth a look, and which of your own agents need fixing. Drops the rest | Anyone who builds with AI and can't read all the news |

## Install

**Claude Code**

```
/plugin marketplace add SyroVT/syrozen-agent-skills
/plugin install syrozen@syrozen-agent-skills
```

Or copy any folder under `skills/` into your project's `.claude/skills/` (or `~/.claude/skills/` for all projects).

**Other agents that read `SKILL.md`** (Codex, Cursor, Gemini CLI, OpenCode and others): copy the skill folder wherever your tool loads skills from, or use `npx skills add SyroVT/syrozen-agent-skills`.

**Any AI chat:** paste the skill's `SKILL.md`, then the files in its `references/` folder, and ask it to start.

## Good to know

- The legal and compliance parts are checklists, not legal advice. Have a lawyer review anything the skills mark for one.
- Laws, prices and provider APIs change. The skills tell the agent to confirm each against official sources and record the date; please do.
- `start-my-day` and `scout` need access to your calendar, mail or web to be useful. Your settings live in a private day profile that you keep, never in the skill. `.day/` is git-ignored here; ignore it in your own repos too.
- `story-voice`, `tech-guide`, `future-setup`, `start-my-day` and `scout` are new and have not been tested independently yet. Tell us where they fall short.
- Issues and pull requests are welcome.

## Licence

[MIT](LICENSE)
