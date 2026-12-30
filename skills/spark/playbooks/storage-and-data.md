# Drives, files and backup

Data comes first. Every write to a failing drive, or to one with deleted files, can destroy what you want back.

## Drive making noise, vanishing or very slow
1. Stop normal use. Clicking or grinding: power off. If the data matters, go straight to a recovery lab.
2. Read its health: `Get-PhysicalDisk` on Windows, Disk Utility on Mac, `smartctl -a` on Linux. Reallocated, pending or uncorrectable sectors mean replace it. A healthy report doesn't prove a healthy drive.
3. Copy the most important files first, then clone.
4. Repair tools (`chkdsk /f` on Windows, First Aid on a Mac, `fsck` on an unmounted Linux disk) come **after** the copy.
5. Vanishing drive: reseat it, swap the cable, port or enclosure, then check BIOS.

## Deleted or lost files
In order: bin > cloud service's bin and version history > backup > snapshots (Previous Versions on Windows, Time Machine on a Mac, Timeshift or Btrfs snapshots on Linux) > recovery software, installed on a **different** drive. Files deleted with `rm` on Mac or Linux skip the bin. On an SSD, deleted files are often gone within minutes, so say so.

## "You need to format the disk"
Don't format. Try another port and another computer. The files are often intact. Copy or image first.

## Disk full
Find the biggest folders before deleting. Usual: downloads, old updates, videos, game installs, phone backups, virtual machines, logs. Leave system folders alone.
- **Windows:** Settings > System > Storage, and its Cleanup recommendations.
- **Mac:** System Settings > General > Storage. A huge "System Data" is often local Time Machine snapshots (`tmutil listlocalsnapshots /`), which clear themselves when space is needed.
- **Linux:** `df -h` and `df -i`, then `sudo du -xh --max-depth=1 / | sort -h`. Usual: the package cache, old kernels, `journalctl --disk-usage`, Docker images, Flatpak leftovers. Remove kernels with the package manager only.

## External drive or USB stick
Not showing: check Disk Management (Windows), Disk Utility with View > Show All Devices (Mac) or `lsblk -f` (Linux) for a missing letter, an unknown format or no mount point. A Mac reads Windows' NTFS drives but doesn't write to them, so "read only" there isn't a fault. exFAT works on all three. Files turned into shortcuts: malware, go to `security.md`.

## Backup that counts
Three copies, two kinds of storage, one away from home or office. Sync is not backup, because it copies deletions too. A backup is real once a file has been restored from it.
