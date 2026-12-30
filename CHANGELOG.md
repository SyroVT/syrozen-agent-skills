# Changelog

## 1.4.0 - 2026-12-30

**Renamed:** `evergreen` (first called `living-plans`) is now `liv`. It works the same. If you installed it before, use the new name

## 1.3.1 - 2026-12-30

**Changed:** `dawn`
- Shows where each goal stands, and the tasks you set yourself
- Leaves out work meetings while you are on leave or on a public holiday
- Looks at conversations you wrote in first, so adverts don't hide a person who is waiting

## 1.3.0 - 2026-12-30

**New**
- `dawn`, the morning planner, and `scout`, the lookout

**Renamed:** every skill now has a short name. If you installed one before, use its new name

| Was | Now |
| --- | --- |
| `saas-launch-check` | `liftoff` |
| `full-site-check` | `sweep` |
| `route-access-audit` | `bouncer` |
| `payment-webhook-safety` | `tally` |
| `abuse-cost-guard` | `fuse` |
| `support-access-check` | `grant` |
| `agent-access-check` | `muzzle` |
| `debit-orders` | `debbie` |
| `tech-guide` | `howie` |
| `future-setup` | `nextup` |
| `story-voice` | `campfire` |
| `living-plans` | `evergreen` |
| `live-logo` | `wink` |
| `zen-interface` | `hush` |

**Changed**
- Each description now says what the skill is before it says when to use it

## 1.2.0 - 2026-12-30

**New**
- `saas-launch-check`, `abuse-cost-guard`, `support-access-check`, `agent-access-check`, `debit-orders`
- `spark`, the tech support agent, with the same depth for Windows, Mac and Linux

**Changed**
- `full-site-check`, `route-access-audit` and `payment-webhook-safety` ask for what they need before they start
- `living-plans`, `live-logo` and `zen-interface` now ask first too
- Reports that list open security holes stay out of public repos

**Fixed**
- `payment-webhook-safety`: if a handler crashed halfway, the advice could lose a payment, because the retry looked like a duplicate. The event and the account change are now saved together
- `payment-webhook-safety`: added Flutterwave's newer signature
- `zen-interface`: the example header hid its links on phones. They now stay visible
- `live-logo`: the analyser explains what is missing instead of crashing, and measures logos that have no `viewBox`

**Tests**
- Run on Windows, Mac and Linux for every change. They also check that each skill asks first and holds no personal details or keys

## 1.1.0 - 2026-12-30

- New: `story-voice`, `tech-guide`, `future-setup`

## 1.0.0 - 2026-10-16

- First six skills
