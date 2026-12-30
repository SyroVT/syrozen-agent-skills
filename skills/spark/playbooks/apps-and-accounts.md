# Apps and accounts

## Split
- Same account on another device or the web version: works there means the local app is at fault.
- Another account on the same device: works there means the account is at fault.
- Everyone affected: check the status page and stop changing things.

## App won't open, install or update
1. Read the exact error and code, then search it with the app version.
2. Fully quit it, including its tray or background process, and restart.
3. Check free space, system version, permissions and pending restarts.
4. Repair or clear the cache, using the table below. Reset settings after exporting them.
5. Clean reinstall last. Check first what local data it would remove.

| | Windows | Mac | Linux |
|---|---|---|---|
| Repair | Settings > Apps > the app > Advanced options > Repair, then Reset | Download it again from the maker and replace it | `sudo apt --fix-broken install`, `sudo dnf check`, `flatpak repair` |
| See the real error | Event Viewer > Application | Console, or open the app from Terminal | Start the app from a terminal |
| Force it closed | Task Manager > End task | Option-Command-Esc | `pkill <name>`, or System Monitor |
| Blocked at launch | SmartScreen: check who made it | "Can't be opened" or "damaged": check who made it, then download it again from them | Not marked executable, or a missing library named in the error |
| Common mismatch | 32-bit or Arm version | Intel app on Apple silicon needs Rosetta | Package made for another distribution. Try the Flatpak |
| Saved passwords | Credential Manager | Keychain Access | GNOME Keyring or KWallet |

## Won't sync
Find which side has the newest copy and protect it before touching anything. Check the signed-in account, storage quota, paused sync, file name or path length, and the clock.

## Sign-in fails
Separate wrong password, second step, locked account, wrong account and an admin rule. A wrong device clock breaks authenticator codes.
Use only the provider's official recovery page. The user types every password and code. If someone else may have got in: change the password from a clean device, sign out other sessions, check recovery details and mail forwarding rules, then turn on two-step sign-in.
