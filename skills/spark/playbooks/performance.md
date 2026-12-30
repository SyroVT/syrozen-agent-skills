# Performance

Record during the slow moment (`scripts/watch-windows.ps1` or `scripts/watch-unix.sh`), find the one **limiter**, then relieve it.

## Find the limiter
| Reading while slow | Limiter | Next |
|---|---|---|
| One process high on CPU | That process | What is it doing, and since when? |
| CPU clock at or below base speed under load | Heat or a power limit | Temperature, cooler contact, then the power setting below |
| Total CPU moderate, one core full | Single-thread limit | Common in games. Lower CPU-heavy settings |
| GPU near 100% | Graphics settings | Resolution, upscaling, shadows |
| GPU low, CPU low, still stutters | Frame pacing | Shader building, driver, overlays, sync settings, background scans |
| Free memory under about 10% | RAM | Largest processes, then a leak if one keeps growing |
| Disk 100% or long queue | Storage | Which process, drive health, free space |
| Everything calm | The network or the service | `network.md` |

## Where to look
| | Windows | Mac | Linux |
|---|---|---|---|
| Who is busy | Task Manager > Details | Activity Monitor > CPU | `top`, or the desktop's System Monitor |
| Memory | Task Manager > Performance | Activity Monitor > Memory, read the pressure graph | `free -h`, the "available" column |
| Disk | Resource Monitor | Activity Monitor > Disk | `iostat -x 1`, `iotop` |
| Heat | The maker's tool or HWiNFO | `pmset -g therm`. `kernel_task` high on CPU is the Mac cooling itself | `sensors` |
| Power setting | Power mode, and maximum processor state | Low Power Mode | `powerprofilesctl`, CPU governor |
| Starts by itself | Task Manager > Startup apps | System Settings > General > Login Items | Startup apps, `systemctl list-unit-files --state=enabled` |
| Busy after an update, then calms down | Search indexing, Defender scan | Spotlight (`mds_stores`), Photos | File indexer (`tracker`, `baloo`), package updates |

## Cheapest fix first
1. Stop work nobody needs (startup items, overlays, updaters, second launchers).
2. Do less of it (one setting, one step down).
3. Repair it (driver, thermal paste, corrupted cache).
4. Replace hardware last, and only when the limiter is proven.

## Heat
A jump to a high temperature within seconds of load points to cooler contact. A slow climb points to airflow, dust or fan speed. Compare against the maker's limit for that exact chip.

## Browsers
A browser can't use zero while open. Unload idle tabs, find the heavy tab in its own task manager, trim extensions, and turn off background running after close.

## Memory
High use is normal when there's still plenty free, since systems use spare RAM as cache.
