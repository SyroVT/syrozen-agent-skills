# Reading any error

No list covers every error. This method does.

1. **Get it exact.** Full text, code, app, version, and what was being done.
2. **Name the family** from the table. That tells you the layer.
3. **Find the first error,** not the last. Later ones are often fallout.
4. **Search the maker's own documentation** for the code with the product and version, then its known issues, then forums. Treat forum fixes as ideas to test.
5. **Turn it into a prediction** and go back to Phase 3.

A message can lie. "Network error" often means sign-in, disk space or a crash in the app itself.

## Families
| Looks like | From | Start with |
|---|---|---|
| `0x0000…` with a name like `IRQL_NOT_LESS_OR_EQUAL` | Windows blue screen | `playbooks/crashes.md` |
| `0x8007…` | Windows. The last four digits are a Win32 code in hex | `net helpmsg <decimal>` |
| `0x80070005`, `EACCES`, `Permission denied` | Access rights | Which account, which file |
| `Operation not permitted` on a Mac | Privacy protection, even for an admin | Privacy & Security > Full Disk Access for that app |
| `EADDRINUSE`, "address already in use" | Another program has the port | `netstat -ano`, `lsof -i :<port>`, `ss -ltnp` |
| `0x80070002`, `ENOENT`, "not found" | Missing file or path | The exact path it tried |
| `0x80070070`, `ENOSPC` | Disk full | Free space on that drive |
| `0x800f…` | Windows servicing and updates | `DISM`, then `sfc` |
| `0xc0000005` | App touched memory it shouldn't | App or plug-in bug, then RAM |
| `0xc000007b` | 32-bit and 64-bit files mixed | Reinstall its runtimes |
| `Code 10`, `28`, `43` in Device Manager | Driver or device | Driver, then the device in another port or PC |
| `kernel panic`, `Oops`, `BUG:` | Mac or Linux core | Panic report or kernel log, new hardware, extensions or modules |
| `NXDOMAIN`, `SERVFAIL`, `DNS_PROBE…` | Name lookup | `playbooks/network.md` |
| `ECONNREFUSED` | Reached the machine, nothing listening | Service running? Right port? |
| `ETIMEDOUT` | No answer at all | Firewall, route, wrong address |
| `ERR_CERT…`, `SSL`, `x509` | Certificate or wrong clock | Date and time, then expiry and name |
| HTTP `400` to `499` | The request or permission | 401 sign-in, 403 rights, 404 address, 429 too fast |
| HTTP `500` to `599` | The server | Status page, then server logs |
| Email `4.x.x` / `5.x.x` | Delayed / refused | The text after the code |
| Exit code `137` | Process was killed, often for memory | Memory limit |
| Exit code `139` | Segmentation fault | Native code or library version |
| Beeps, flashing lights, two-digit board display | Hardware self-test | The board or laptop's own manual |

## Common Windows blue screens
| Name | Suspect first |
|---|---|
| `IRQL_NOT_LESS_OR_EQUAL`, `DRIVER_…` | The driver named in the dump, then RAM |
| `MEMORY_MANAGEMENT`, `PFN_LIST_CORRUPT` | RAM and its speed profile |
| `WHEA_UNCORRECTABLE_ERROR` | CPU, voltage, heat, overclock |
| `VIDEO_TDR_FAILURE` | Graphics driver, then the card |
| `INACCESSIBLE_BOOT_DEVICE` | Storage mode changed in BIOS, storage driver, drive |
| `CRITICAL_PROCESS_DIED` | System files, drive, recent update |
| `DPC_WATCHDOG_VIOLATION` | Storage or chipset driver, drive firmware |
| `KERNEL_SECURITY_CHECK_FAILURE` | Driver, RAM |

## Common Mac messages
| Message | Suspect first |
|---|---|
| "is damaged and can't be opened" | Broken or changed download. Get it again from the maker |
| "can't be opened because Apple cannot check it" | Unsigned app. Confirm who made it before allowing it |
| `EXC_BAD_ACCESS`, `SIGSEGV` | Bug in the app or a plug-in |
| `EXC_CRASH (Code Signature Invalid)` | Damaged or altered app. Reinstall it |
| `Termination Reason: … DYLD` | A library is missing, or the app is too new or too old for this macOS |
| "Your computer was restarted because of a problem" | Panic report, then new hardware and extensions |

## Common Linux messages
| Message | Suspect first |
|---|---|
| `Out of memory: Killed process` | Memory ran out. The named program was the victim, not always the cause |
| `segfault at …` | Bug or library mismatch in the named program |
| `unmet dependencies`, `held broken packages` | Mixed or old package sources |
| `Could not get lock /var/lib/dpkg` | Another update is running. Wait before doing anything |
| `error while loading shared libraries` | Missing or wrong version of the named library |
| `Read-only file system` | The disk had errors and was locked for safety. Read the kernel log, back up |
| `Failed to load firmware` | Install the distribution's firmware package |
| `Unit … not found`, `Failed with result 'exit-code'` | `journalctl -u <name> -b` for the real reason |

These are starting suspects, not verdicts.
