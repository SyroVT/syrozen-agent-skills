# Hardware, BIOS and firmware

Work with the exact model's manual open. Labels differ between makers.

## Safety
Shut down, switch off at the wall and unplug before opening anything. Touch bare metal first. Never open a power supply or a CRT. A swollen battery means stop, don't charge it, and get it replaced.

## Nothing happens at all
1. Socket, cable, power supply switch, and the laptop charger's light.
2. Laptop: unplug, hold the power button for 30 seconds, then try on the charger only.
3. Desktop: 24-pin and CPU power plugs seated, front power button wire on the right pins.
4. Test with a known good power supply before blaming the board.

## Powers on, no picture
1. Monitor on, right input, cable in the **graphics card** and not the board.
2. Read the debug lights, beeps or code. They name CPU, RAM, graphics or boot.
3. New RAM or a cleared BIOS can train memory for several minutes. Wait up to 15 minutes before cutting power.
4. Bare minimum: CPU, one RAM stick in the slot the manual names, no extra drives. Add parts back one at a time.
5. Clear CMOS, using the manual's method.
6. New CPU: check the maker's support list for the BIOS version it needs.

## Before touching BIOS or firmware
- **Encryption:** on Windows, find the BitLocker or device encryption recovery key first, and suspend protection. On Linux, have the disk passphrase ready, since a disk that unlocks itself through the TPM may ask for it. BIOS changes can trigger either.
- **Record** the current version and settings with photos.
- **Get a clear yes,** since a failed flash can stop the board from starting.

## BIOS settings that cause faults
| Setting | Symptom when wrong |
|---|---|
| XMP or EXPO (memory speed) | Crashes, failed boots. Turn it off as a test |
| CPU overclock, undervolt, Curve Optimizer, PBO | Random crashes at idle or under load. Return to default |
| Storage mode (AHCI, RAID, VMD) | Windows won't start after a change. Put it back |
| Secure Boot, CSM | System won't start, or a game or update refuses to run. Check the disk is GPT before turning CSM off. On Linux it blocks unsigned drivers such as NVIDIA's: enrol the driver's key and leave it on |
| TPM (fTPM, PTT) | Windows 11 or anti-cheat complaints. Clearing it can lock encrypted data |
| Virtualisation (SVM, VT-x) | Virtual machines, WSL and KVM won't start |
| Resizable BAR | Lower game performance when off |
| Fan curve, pump header | Heat or noise |
| Boot order | "No boot device" |
| Clock resets every time | CMOS battery |

## Updating BIOS
Do it when it fixes this fault, adds support for a part, or closes a security hole.
1. Exact model **and revision**, from the maker's own site.
2. Read the notes for a required step in between, and whether going back is possible.
3. Steady power. Laptop on its charger.
4. Use the BIOS's own flash tool from a USB stick. Don't interrupt it.
5. Load defaults afterwards, then set memory speed and boot options again.
6. Bad flash: BIOS Flashback, dual BIOS, or a repair shop.

**On Linux,** many laptops and some boards update through `fwupdmgr get-updates`. If the model isn't listed, use the steps above.

## Mac: no BIOS to change
- Firmware arrives with macOS updates. There is nothing to flash by hand.
- **Test the hardware:** Apple Diagnostics. Apple silicon: hold the power button until options appear, then press Command-D. Intel: hold D while it starts.
- **Odd power, fan or light behaviour:** on Intel, reset the SMC and NVRAM using Apple's steps for that model. Apple silicon has neither reset, so shut it down for 30 seconds instead.
- **Completely dead Apple silicon Mac:** another Mac and a cable can revive its firmware without erasing it. "Restore" erases it, so check which one is chosen.

## Testing parts
| Part | Test |
|---|---|
| RAM | MemTest86 for several full passes, one stick at a time if it fails. Many Linux boot menus include Memtest86+. On a Mac, Apple Diagnostics |
| CPU and cooler | Stress test while watching temperature and clock |
| Graphics | 3D load, another cable, another PC |
| Power supply | Swap. Shutdowns under heavy load with no error are typical |
| Drive | `storage-and-data.md` |
| Board | Whatever is left after the others are cleared |
