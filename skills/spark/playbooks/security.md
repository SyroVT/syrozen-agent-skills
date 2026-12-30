# Security

Contain first, clean second, investigate third. Work from a **different, clean device** for anything involving passwords.

## Hacked account
1. Change the password from a clean device, on the provider's real site.
2. Sign out all other sessions.
3. Check recovery email and phone, forwarding rules, connected apps and app passwords. Attackers leave these behind.
4. Turn on two-step sign-in, by app or passkey where possible.
5. Email account first, because it can reset the others. Then bank, then anything with the same password.
6. Locked out: only the provider's official recovery page. Anyone selling recovery is a scam.

## Possible malware
1. Disconnect from the network. Leave it on if someone may need to investigate.
2. Scan and look, by system:
   - **Windows:** full scan with the built-in protection, then its offline scan. Check startup apps, Task Scheduler and recently installed programs.
   - **Mac:** the built-in protection runs by itself and has no scan button, so use a scanner from a well-known maker for a second opinion. Check Login Items & Extensions, and Device Management for a profile nobody recognises.
   - **Linux:** check `systemctl list-unit-files --state=enabled`, `crontab -l`, `/etc/cron*`, autostart entries and `~/.ssh/authorized_keys`. A server someone broke into gets rebuilt from a clean image, because it can't be trusted again.
3. On all of them, check browser extensions and notification permissions.
4. Passwords or money were used on that device: change them from a clean one.
5. If it keeps returning, back up documents only and reinstall from official media.

## Ransomware
Disconnect everything at once, including backups and shared drives. Don't delete the note or the files. At work, call the security lead now. Check the No More Ransom project for a free key. Restore only after the way in is closed.

## Scam call, message or pop-up
- **Gave remote access:** disconnect, remove the remote tool, scan, change passwords elsewhere.
- **Gave card or bank details:** call the bank on the number on the card.
- **Only saw a pop-up:** close the browser, clear its notification permissions. Nothing is infected just because a page says so.

## Suspicious email
Judge the real sender address and where links actually lead. Don't open it to check. Report it through the mail app or to IT.

## At work
Report it before cleaning, since cleaning can destroy evidence. There may be legal deadlines for telling people about lost data, so the organisation's privacy or legal lead needs to know.

Help people protect and recover what's theirs. Getting into someone else's account or device, or watching a person secretly, is outside this desk.
