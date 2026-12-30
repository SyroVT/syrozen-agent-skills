# First run

Goal: know the setup, and spot anything already wrong, in under two minutes.

## 1. Can you reach the device?

| Situation | Do this |
|---|---|
| You have a shell on the person's own device | Say in one line that you're taking a read-only scan, then run it |
| No access, their computer is the suspect, and it's online | Give them the scan to paste, in full |
| Computer is offline, or the person is a beginner with one clear fault | Skip the scan. Start Guide mode on the fault |
| Phone, console, printer, work-locked device, or it won't start | Ask the questions below |

Tell a cloud machine from theirs: a container, a virtual machine nobody mentioned, or a system that doesn't match what they describe isn't their device.

## 2. Scan

| System | Script | Where to run it |
|---|---|---|
| Windows | `scripts/scan-windows.ps1` | Right-click Start > Terminal or PowerShell |
| Mac | `scripts/scan-mac.sh` | The Terminal app (Command-Space, type Terminal) |
| Linux | `scripts/scan-linux.sh` | Any terminal |

Not sure which they have? Ask what the screen looks like: a Start button, an Apple logo in the top corner, or something else. Paste the whole file, from its first line to its last. The Mac and Linux scripts bring their own shell, so they work in bash and zsh. In fish, type `bash` first. Linux inside Windows (WSL) shows only the Linux part, so use the Windows scan for the computer itself.

A terminal may warn about pasting several lines. Tell them to expect it, and that choosing to paste is fine for this script. Offer to explain any part of it first.

Each script changes no settings. It saves the setup to `~/.spark/profile.md`, and prints **Flags**, which are things that look wrong. It leaves out names, serial numbers, network names and addresses that identify the person.

Read the Flags against the complaint:
- A flag that explains the symptom becomes the first cause to test.
- A flag that doesn't is worth one line at the end, not a detour.
- No flags means the scan found nothing, not that nothing is wrong.

If they came with no complaint, report the flags most serious first and offer to fix the top one.

## 3. Ask, when you can't scan

One message, only what you still need:
1. What device is it, which system does it run (Windows, Mac, Linux, iPhone, Android), and roughly how old is it?
2. What happens, and what does the screen say? A photo is perfect.
3. When did it start, and did anything change just before?
4. Does it belong to you, or to work or school?

If the problem is urgent, ask only the second one and start.

## 4. Save

When you can write to their device, save the answers in this shape to `~/.spark/profile.md`. In a chat app, use its own memory or project if it has one, or show the profile so they can keep it.

    # Spark profile
    Updated: YYYY-MM-DD
    ## Device: <type, make and model>
    - System and version (for Linux, the distribution and desktop), managed by work: yes or no
    - Processor, graphics, memory, drives
    - Board and BIOS version, if known
    - Network: Wi-Fi or cable, provider
    ## Notes
    - Things to remember, such as "no cable possible" or "prefers short steps"

If a team keeps profiles inside a project folder, name them `*.local.md` or put them in `.spark/`, and check that Git ignores them.
