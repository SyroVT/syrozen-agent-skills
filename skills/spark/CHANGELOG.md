# Spark changelog

## 0.4.0 - 2026-12-30
- Windows, Mac and Linux now get the same depth. Every playbook says where to look on each system
- Asks which system it is before giving steps, when nothing shows it
- Fixed: on Linux, pasting the scan into zsh stopped it halfway and lost its warnings. The Mac and Linux scripts now bring their own shell
- Fixed: the Linux scan read only the log since the last restart, so it missed what happened before a crash
- Fixed: the Windows scan never listed the drives
- Mac scan adds graphics, uptime, backup, protection, Low Power Mode, startup items and which app keeps crashing
- Linux scan adds drives, encryption, battery, graphics driver, missing firmware, app crashes and unclean restarts
- The Mac and Linux recorder now also records processor, memory and disk. The Windows one works in any language

## 0.3.2 - 2026-12-30
- Shorter description, so it costs less in every session. Nothing else changed

## 0.3.1 - 2026-12-25
- Fixed: Spark asked everyone to scan first, even for a client's email, a pasted error or an offline laptop. It now scans on its own when it has access, and asks for a scan only when that would change the next step
- Added: a heads-up about the terminal's paste warning

## 0.3.0 - 2026-12-25
- Works for anyone, on any setup
- First run scans the device, or asks when it can't, and keeps a private profile in `~/.spark/` on that person's computer
- Service desk style: one step at a time by default, deep technical mode on demand, priorities and a handover pack
- New playbooks: hardware and BIOS, drives and data, security, workplace, servers and databases
- New error lookup guide, and scans for Windows, Mac and Linux
- Nine test cases

## 0.2.0 - 2026-12-25
- Widened from the gaming PC to any technical problem
- Phases that each end on a clear finish line, with one playbook per type of fault
- Windows and Mac check scripts, five test cases

## 0.1.0 - 2026-12-25
- First draft: gaming PC lag, stutter and crashes, in one file

Structure inspired by Matt Pocock's `diagnosing-bugs` and `writing-for-agents` (github.com/mattpocock/skills) and Lauren Tan's pstack (github.com/cursor/plugins). Both are MIT licensed. The text here is original.
