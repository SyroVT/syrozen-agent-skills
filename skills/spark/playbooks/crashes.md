# Crashes, freezes and boot faults

Name the kind first. Each leaves different evidence.

| What happened | Look at |
|---|---|
| App closes | The app's own log, then the crash report below |
| Picture frozen, sound continues | Graphics driver or display link |
| Everything locked, sound loops or stops | Hardware, power, RAM or a driver |
| Blue screen, Mac panic or kernel panic | Stop code, panic report or kernel log |
| Instant power-off | Power supply, heat protection, wall power |
| Won't boot | How far it gets: lights, beeps, logo, login |

## Where the evidence is
The scan for each system collects the last 14 days.

| | Windows | Mac | Linux |
|---|---|---|---|
| App crashes | Reliability Monitor | Console > Crash Reports: "Exception Type" and the app's last lines | `coredumpctl list`, then `coredumpctl info` |
| System crashes | Stop code, `C:\Windows\Minidump` | `.panic` files in `/Library/Logs/DiagnosticReports` | `journalctl -b -1 -p err`, the end of the previous start |
| Hardware errors | WHEA entries | Apple Diagnostics | `journalctl _TRANSPORT=kernel`: "machine check", "Hardware Error" |
| Graphics driver | Display 4101 | Panic report naming a GPU | "Xid" (NVIDIA), "amdgpu" timeout, "GPU HANG" (Intel) |
| Ran out of memory | Resource Exhaustion 2004 | "JetsamEvent" reports | "Out of memory: Killed process" |
| Start without the extras | Safe Mode | Safe mode | Recovery mode, or an older kernel from the boot menu |

Kernel-Power 41 on Windows only says it didn't shut down cleanly. It doesn't name the cause.

## Order of suspects
1. Whatever changed just before the first crash: driver, update, BIOS, overclock, new part.
2. Heat (`performance.md`).
3. RAM: return EXPO or XMP to standard speed as a test, then run a memory test.
4. Graphics driver: clean install, or go back one version. On a Mac it comes with macOS, so check for an update. On Linux, try the previous kernel or driver package.
5. Drive health, then system files: `DISM` and `sfc` on Windows, First Aid on a Mac, `fsck` and the package manager's own check on Linux.
6. Power supply, swapped for a known good one.

Count crashes per day before and after each change. For something that crashes every few days, two quiet hours prove nothing, so say how long the test must run.

## Stuck while starting
Any computer: no lights, no picture or beeps means `hardware-and-bios.md`. Unplug everything extra before going further.

**Windows**
| Stops at | Go to |
|---|---|
| Maker's logo | BIOS: is the drive listed? |
| "No boot device" | Boot order, storage mode, drive health |
| BitLocker screen | The recovery key from the owner's account or IT. Look for what changed in BIOS |
| Spinning dots or progress bar | Recovery mode > Startup Repair, then remove the latest update |
| Black screen after sign-in | Safe Mode, then graphics driver and startup items |

**Mac**
| Stops at | Go to |
|---|---|
| Folder with a question mark | It can't find a system to start. Recovery > Startup Disk, then First Aid |
| Circle with a line through it | That macOS can't run on this Mac. Reinstall from Recovery |
| Apple logo or progress bar for over an hour | Safe mode, then First Aid from Recovery, then reinstall macOS over the top |
| Asks for the FileVault password or recovery key | Only the owner or IT has it |

Recovery: hold the power button until options appear (Apple silicon), or hold Command-R while it starts (Intel). Safe mode: from those same options, hold Shift while choosing the disk (Apple silicon), or hold Shift while it starts (Intel).

**Linux**
| Stops at | Go to |
|---|---|
| `grub rescue>` or no boot menu | Boot loader or disk order. Repair it from a live USB |
| "Emergency mode" | Read the line above it. Often a bad `/etc/fstab` entry or a disk that needs `fsck` |
| `initramfs` prompt | It can't find or unlock the main disk |
| Black screen before or after sign-in | Graphics driver. Try another session at the sign-in screen, the older kernel, or `nomodeset` for one start |
| Sign-in loops back | Disk full, or wrong ownership in the home folder |

Copy the data off before any reset. Reset or reinstall comes last, after a backup and a clear yes.
