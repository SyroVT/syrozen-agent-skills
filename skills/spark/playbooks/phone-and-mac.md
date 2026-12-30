# iPhone, Android and Mac in general

Menus move between versions. Get the exact model and version, then look up the current path.

## Phone
1. Restart, then check free storage and updates.
2. Battery: read the per-app battery page, and battery health for age.
3. Mobile data: aeroplane mode on and off, SIM or eSIM status, another SIM, then the carrier's outage page.
4. Notifications: app permission, focus or do-not-disturb mode, battery restrictions.
5. Heat: remove the case, stop charging and heavy use. Swelling means stop using it.
6. Network settings reset clears saved Wi-Fi passwords, so say that first. Full reset is last, after a checked backup.

| | iPhone | Android |
|---|---|---|
| Frozen | Press volume up, press volume down, then hold the side button until the logo shows | Hold power, or power and volume down, for about 15 seconds |
| Is an app to blame? | Remove or offload the suspect app | Safe mode stops every app you added |
| Battery age | Settings > Battery > Battery Health | Battery settings on many models, or the maker's support app |
| Backup before a reset | iCloud or a computer | Google account, plus the maker's own backup |

Android menus differ by maker, so get the brand and model.

## Mac
For a Mac with one clear symptom, use that symptom's playbook. This is the general check.
1. `scripts/scan-mac.sh` gives a read-only snapshot.
2. Activity Monitor: sort by CPU, then by Memory, and read memory pressure instead of the used figure.
3. Safe mode separates system faults from startup items.
4. A new user account separates system faults from profile faults.
5. An app blocked at launch: confirm where it came from before approving it, and leave Gatekeeper on.
6. Local AI models use a lot of shared memory. Match the model size to the free memory.
