# Work computers and business tools

First ask whether the device or account is managed. If it is, some fixes belong to the company's IT. Prepare the handover instead of working around a rule.

## One person or many?
Same office, same update, same service? One cause behind many tickets gets fixed once.

## Sign-in and access
| Symptom | Check |
|---|---|
| Works on web, not in the app | Clear the app's saved sign-in, update it |
| "Something went wrong" at sign-in | Sign-in log for the exact reason |
| Two-step prompt never comes | Phone time, notifications, new phone not registered |
| Account keeps locking | An old password saved on a phone, mapped drive, service or scheduled task |
| Can't open a file or site | Group membership, licence, sharing setting. New rights often need a fresh sign-in |

## Microsoft 365
Service health first. Then licence, sign-in logs, access policies, and message trace for mail.
- **Outlook:** web version works? Then new profile, add-ins off, rebuild the search index.
- **OneDrive or SharePoint:** sync icon's message, path length, blocked characters, version history before any reset.
- **Teams:** web version, then cache, then device permissions for mic and camera.

## Google Workspace
Status dashboard first. Then: is the service on for that unit or group, licence, access rules, admin audit log for recent changes. Mail: Email Log Search. Many changes are quick, and some take up to 24 hours.

## Network, VPN and remote
- **VPN connects, nothing opens:** DNS, routes, overlapping home network range.
- **Remote desktop:** machine awake, right name, allowed user, gateway. Then try by address to split DNS from access.
- **Shared drive:** open it by address. Works by address but not by name means DNS. Neither means network or rights.

## Is the device managed, and by what?
- **Windows:** `dsregcmd /status` shows how it is joined, `gpresult /r` the policies applied. "Trust relationship" error: IT repairs the computer account.
- **Mac:** System Settings > General > Device Management lists the profiles. `profiles status -type enrollment` shows if a company enrolled it.
- **Linux:** `realm list` shows the domain, `sssctl domain-status <domain>` whether it can be reached.

On all three, a clock more than 5 minutes off breaks domain sign-in.

## Printers
Everyone: print server, driver or the printer. One person: their queue, driver or default printer. Then `peripherals.md`.

## New starter, leaver, new device
Use a checklist, and act only on a request from someone allowed to make it. Leaver: block sign-in, end sessions, keep the data, move ownership, recover the device, then remove the licence.
