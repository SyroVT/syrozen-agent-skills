---
name: grant
description: Support access check that keeps "log in as a customer" limited and traceable. Use when support staff, admins or AI agents can log in as a customer, view or change customer accounts, or use an admin panel or database to help them, or when adding impersonation, "view as user" or support access to an app. Also when asked for Grant by name.
---

# Grant, the support access check

Makes sure your team can help a customer without a shared password, a hidden login, or a change nobody can trace.

## 1. Get the facts first

Run in the project folder: `node <this skill's folder>/scripts/brief.mjs`

- It lists what to look up and what to ask. Look up first. Then send the user **every** question in one numbered message, with what happens without it, and wait.
- Save answers with `--set id=value --from user` (or `--from <file>` where you found it), all in one run. Save only what you were told or found, never a guess.
- Start only when it prints `READY`. To go on without an answer the user must say so: then `--skip id`. Pass on its heads-up first.
- No shell? Read `brief.json` and follow the same rule by hand.

## 2. Find every way in

Search the code once, with your own search tool or `grep -rnEi` (leave out `node_modules` and build folders), for:

`impersonat|login[_-]?as|view[_-]?as|act[_-]?as|sudo|support[_-]?(access|session)|is_?(admin|staff)|service_?role`

Add the ways the user named that are not in code: the database console, a shared login, asking for passwords. Those are findings, because nobody can trace them.

## 3. Check each way in

| # | Pass means |
|---|---|
| 1 | The server checks the staff role on every request, not only on the button |
| 2 | Staff cannot open an account with more power than their own, or another staff account |
| 3 | A reason (and ticket number, if there is a system) is required to start |
| 4 | It ends by itself, within an hour or less, and ends when the staff member signs out or loses the role |
| 5 | **Both people are recorded** on every action: who did it and whose account it was |
| 6 | View only by default. Changing things is a separate, asked-for step |
| 7 | Blocked during support access: password, email, two-step sign-in, payout details, deleting, exporting, inviting |
| 8 | A clear banner shows the staff member whose account they are in |
| 9 | The record cannot be edited by the people in it, and the customer can see it or ask for it |
| 10 | Nobody asks a customer for a password or sign-in code |
| 11 | AI support agents follow the same rules, under their own name |

Number 5 matters most. If the session simply becomes the customer, every record made so far blames the customer.

## 4. Prove it

On the test environment with fake accounts: start without the role, open a higher account, change the email while in support access, wait past the time limit, and read the record afterwards. Each must be refused or recorded as above.

## 5. Report

Keep it out of a public repo while anything is open: `.syrozen/` is private. One row per way in: `file:line` or where it is, failed numbers, fix, **Fixed** / **Needs you** / **Not checked**. Then compare what the code does with what the user said about who may do it and what customers are told, and list each difference.

For the wider question of who can do what in the app, use `bouncer`.
