# Servers, containers and databases

Read first. On a live system, note the current state and get a yes before a restart.

## First minute
What changed? `uptime`, `free -h`, `df -h`, `df -i`, `systemctl --failed`, `journalctl -p err -b`, `dmesg -T | tail`. A full disk, or one with no inodes left, explains a surprising number of faults.

**Windows Server:** the same questions with other tools. Event Viewer > System and Application, `Get-Service`, `Get-Volume`, Resource Monitor, `netstat -ano` for ports, and IIS logs in `C:\inetpub\logs`.

## Service won't start
`systemctl status`, then `journalctl -u <name> -b`. Usual: config typo (use the service's own test command), port in use (`ss -ltnp`), file rights, missing variable, SELinux or AppArmor (look for denials, then fix the rule and keep it on).

## Can't reach it
Work outwards: listening? > answers on localhost? > host firewall > cloud firewall or security group > load balancer > DNS.
**SSH:** `ssh -v`. Refused, timed out and denied are three different faults. Keep one session open while changing SSH or firewall rules.

## Slow server
Load high with CPU low points to disk or network waits. Memory gone: look for `oom` in the kernel log. Then `performance.md`.

## Containers and Kubernetes
Logs of the **previous** container, exit code, then events (`kubectl describe`). Pull errors: name, tag, credentials. `CrashLoopBackOff` is a symptom. Pending pods: resources, node rules, volumes. Works locally only: variables, rights, architecture, network name.

## Databases
| Symptom | Check |
|---|---|
| Can't connect | Running, port, allowed address, TLS, credentials, connection limit |
| Too many connections | Leaks and pool size, before raising the limit |
| One slow query | Its plan (`EXPLAIN`), missing index, stale statistics |
| Everything slow | Locks and long transactions, then disk |
| Disk growing | Logs, dead rows, unfinished replication |
| Corruption | Stop writes, copy the files, restore a tested backup |

Killing a session, dropping, bulk updating or repairing in place needs a backup and a clear yes. Try it in a transaction or on a copy first.

## Boot failure
Console or rescue mode. Usual: bad `/etc/fstab` line, full `/boot`, failed kernel update. Boot the previous kernel.
