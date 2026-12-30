# Spark scan for Windows. Changes no settings. Saves the setup to .spark\profile.md in your user folder.
# Paste all of this into: Terminal or PowerShell (right-click Start). Takes about 30 seconds. Results are copied to the clipboard.
& {
$ErrorActionPreference = 'SilentlyContinue'
$p = New-Object System.Collections.ArrayList; $f = New-Object System.Collections.ArrayList; $h = New-Object System.Collections.ArrayList
function Fact($x) { foreach ($l in @($x)) { if ($l) { [void]$p.Add("- $l") } } }
function Now($x) { foreach ($l in @($x)) { if ($l) { [void]$h.Add("- $l") } } }
function Flag($level, $x) { [void]$f.Add("- [$level] $x") }
Write-Host 'Scanning...'
$os = Get-CimInstance Win32_OperatingSystem; $cs = Get-CimInstance Win32_ComputerSystem
$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
$bios = Get-CimInstance Win32_BIOS; $board = Get-CimInstance Win32_BaseBoard | Select-Object -First 1
$battery = Get-CimInstance Win32_Battery
Fact "Type: $(if ($battery) { 'laptop' } else { 'desktop' }), $($cs.Manufacturer) $($cs.Model)"
Fact "System: $($os.Caption), build $($os.BuildNumber)"
Fact "Managed by an organisation: $(if ($cs.PartOfDomain) { 'yes' } else { 'not joined to a domain' })"
Fact "Processor: $(([string]$cpu.Name).Trim())"
$gpus = @(Get-CimInstance Win32_VideoController)
Fact ($gpus | ForEach-Object { "Graphics: $($_.Name), driver $($_.DriverVersion)$(if ($_.CurrentRefreshRate) { ", screen at $($_.CurrentRefreshRate) Hz" })" })
$ram = @(Get-CimInstance Win32_PhysicalMemory)
$total = [math]::Round($os.TotalVisibleMemorySize / 1MB, 1); $free = [math]::Round($os.FreePhysicalMemory / 1MB, 1)
Fact "Memory: $total GB in $($ram.Count) module(s)$(if (($ram | Select-Object -First 1).ConfiguredClockSpeed) { ", running at $(($ram | Select-Object -First 1).ConfiguredClockSpeed) MT/s" })"
Fact "Board: $($board.Manufacturer) $($board.Product)"
Fact "BIOS: $($bios.SMBIOSBIOSVersion)$(if ($bios.ReleaseDate) { ', ' + $bios.ReleaseDate.ToString('yyyy-MM-dd') })"
$sb = (Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\SecureBoot\State').UEFISecureBootEnabled
Fact "Secure Boot: $(if ($sb -eq 1) { 'on' } elseif ($sb -eq 0) { 'off' } else { 'unknown' })"
$enc = $null; try { $enc = (New-Object -ComObject Shell.Application).NameSpace('C:').Self.ExtendedProperty('System.Volume.BitLockerProtection') } catch {}
Fact "Drive encryption on C: $(if ($enc -in 1,3,5) { 'on (find the recovery key before any BIOS change)' } elseif ($enc -eq 2) { 'off' } else { 'unknown' })"
foreach ($d in @(Get-PhysicalDisk)) {
  Fact "Drive: $($d.FriendlyName), $($d.MediaType), $([math]::Round($d.Size / 1GB)) GB"
  if ($d.HealthStatus -and "$($d.HealthStatus)" -ne 'Healthy') { Flag 'HIGH' "Drive $($d.FriendlyName) reports $($d.HealthStatus). Back up now" }
}
foreach ($v in @(Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3')) {
  if ($v.Size) { $pc = [math]::Round($v.FreeSpace / $v.Size * 100); Now "$($v.DeviceID) $([math]::Round($v.FreeSpace / 1GB)) GB free ($pc%)"; if ($pc -lt 10) { Flag 'MEDIUM' "$($v.DeviceID) is nearly full ($pc% free)" } }
}
$up = [math]::Round(((Get-Date) - $os.LastBootUpTime).TotalDays, 1)
Now "On for $up days"; if ($up -gt 14) { Flag 'LOW' "Not restarted for $up days" }
Now "Memory free: $free of $total GB"; if ($total -and $free / $total -lt 0.1) { Flag 'MEDIUM' "Memory is almost full ($free GB free)" }
$slow = $ram | Where-Object { $_.Speed -and $_.ConfiguredClockSpeed -and $_.ConfiguredClockSpeed -lt $_.Speed } | Select-Object -First 1
if ($slow) { Flag 'LOW' "Memory runs at $($slow.ConfiguredClockSpeed) MT/s but reports $($slow.Speed)" }
if (Test-Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update\RebootRequired') { Flag 'LOW' 'Windows is waiting for a restart' }
$new = (Get-CimInstance -Namespace root/wmi -ClassName BatteryStaticData | Select-Object -First 1).DesignedCapacity; $full = (Get-CimInstance -Namespace root/wmi -ClassName BatteryFullChargedCapacity | Select-Object -First 1).FullChargedCapacity
if ($new -and $full) { $hp = [math]::Round($full / $new * 100); Now "Battery health: $hp% of new"; if ($hp -lt 60) { Flag 'MEDIUM' "Battery holds only $hp% of what it did when new" } }
$bad = @(Get-CimInstance Win32_PnPEntity -Filter 'ConfigManagerErrorCode <> 0' | Where-Object { $_.ConfigManagerErrorCode -notin 22,45 })
foreach ($b in ($bad | Select-Object -First 6)) { Flag 'MEDIUM' "Device problem: $(if ($b.Name) { $b.Name } else { 'an unnamed device' }), code $($b.ConfigManagerErrorCode)" }
if ($gpus | Where-Object { $_.Name -like '*Basic Display*' }) { Flag 'MEDIUM' 'Graphics driver is missing' }
$mp = Get-MpComputerStatus; $av = @(Get-CimInstance -Namespace root/SecurityCenter2 -ClassName AntiVirusProduct | Select-Object -ExpandProperty displayName -Unique)
Now "Antivirus: $(if ($av) { $av -join ', ' } else { 'not reported' })"
if ($mp -and -not $mp.RealTimeProtectionEnabled -and -not ($av | Where-Object { $_ -notlike '*Defender*' })) { Flag 'HIGH' 'Real-time virus protection is off' }
$m = powercfg /query SCHEME_CURRENT SUB_PROCESSOR PROCTHROTTLEMAX | Select-String '0x([0-9a-fA-F]{8})' | ForEach-Object { [Convert]::ToInt32($_.Matches[0].Groups[1].Value, 16) }
if (@($m).Count -ge 2 -and @($m)[-2] -lt 100) { Flag 'MEDIUM' "Processor speed is capped at $(@($m)[-2])% when plugged in" }
$net = @(Get-NetAdapter | Where-Object { $_.Status -eq 'Up' })
Now ($net | ForEach-Object { "Network: $($_.InterfaceDescription), $($_.LinkSpeed)" })
if ($net | Where-Object { "$($_.Name) $($_.InterfaceDescription)" -match 'WARP|VPN|WireGuard|TAP-|Tunnel|Tailscale|ZeroTier' }) { Flag 'INFO' 'A VPN or tunnel is active. It can change speed, ping and DNS' }
$png = New-Object System.Net.NetworkInformation.Ping
function Try10($t) { $r = @(); 1..10 | ForEach-Object { try { $a = $png.Send($t, 1000); if ("$($a.Status)" -eq 'Success') { $r += $a.RoundtripTime } } catch {} }; $r }
$gw = (Get-NetRoute -DestinationPrefix '0.0.0.0/0' | Where-Object { $_.NextHop -ne '0.0.0.0' } | Sort-Object { $_.RouteMetric + $_.InterfaceMetric } | Select-Object -First 1).NextHop
foreach ($t in @(@('Router', $gw), @('Internet', '1.1.1.1'))) { if ($t[1]) { $r = @(Try10 $t[1]); Now "$($t[0]) ping: $($r.Count) of 10 answered$(if ($r) { ", worst $(($r | Measure-Object -Maximum).Maximum) ms" })"; if ($t[0] -eq 'Router') { $routerOk = $r.Count } elseif ($r.Count -lt 9) { Flag 'INFO' "Internet answered $($r.Count) of 10 pings$(if ($gw) { ", router $routerOk" }). Some networks ignore pings, so confirm it" } } }
$dns = $false; try { $dns = [bool][System.Net.Dns]::GetHostAddresses('example.com') } catch {}
if (-not $dns) { Flag 'HIGH' 'Names are not resolving (DNS)' }
$a0 = @{}; Get-Process | ForEach-Object { $a0[$_.Id] = $_.CPU }; Start-Sleep -Seconds 4; $n = [Environment]::ProcessorCount
$top = Get-Process | Where-Object { $a0.ContainsKey($_.Id) } | ForEach-Object { [pscustomobject]@{ N = $_.ProcessName; C = [math]::Round(($_.CPU - $a0[$_.Id]) / 4 / $n * 100, 1) } } | Sort-Object C -Descending | Select-Object -First 5
Now "Busiest: $(($top | ForEach-Object { "$($_.N) $($_.C)%" }) -join ', ')"
$mem = Get-Process | Group-Object ProcessName | ForEach-Object { [pscustomobject]@{ N = $_.Name; M = [math]::Round(($_.Group | Measure-Object WorkingSet64 -Sum).Sum / 1MB) } } | Sort-Object M -Descending | Select-Object -First 6
Now "Most memory: $(($mem | ForEach-Object { "$($_.N) $($_.M) MB" }) -join ', ')"
Now "Startup programs: $(@(Get-CimInstance Win32_StartupCommand).Count)"
$since = (Get-Date).AddDays(-14)
$ev = @(Get-WinEvent -FilterHashtable @{ LogName = 'System'; StartTime = $since; Level = 1,2,3 })
$kinds = @(
  @('HIGH', 'Hardware errors (WHEA)', { $_.ProviderName -like '*WHEA*' }),
  @('HIGH', 'Drive errors', { $_.ProviderName -in 'disk','stornvme','storahci' -or ($_.ProviderName -like '*Ntfs*' -and $_.Id -eq 55) }),
  @('HIGH', 'Blue screens', { $_.ProviderName -like '*WER-SystemErrorReporting*' -and $_.Id -eq 1001 }),
  @('MEDIUM', 'Restarts without a clean shutdown', { $_.ProviderName -like '*Kernel-Power*' -and $_.Id -eq 41 }),
  @('MEDIUM', 'Graphics driver resets', { $_.ProviderName -eq 'Display' -and $_.Id -eq 4101 })
)
foreach ($k in $kinds) { $hit = @($ev | Where-Object $k[2]); if ($hit) { $last = ($hit | Sort-Object TimeCreated -Descending | Select-Object -First 1).TimeCreated.ToString('yyyy-MM-dd HH:mm'); Flag $k[0] "$($k[1]): $($hit.Count) in 14 days, last $last" } }
$ap = @(Get-WinEvent -FilterHashtable @{ LogName = 'Application'; ProviderName = 'Application Error'; Id = 1000; StartTime = $since })
foreach ($g in ($ap | Group-Object { "$($_.Properties[0].Value)" } | Sort-Object Count -Descending | Select-Object -First 3)) { if ($g.Count -ge 3) { Flag 'MEDIUM' "$($g.Name) crashed $($g.Count) times in 14 days" } else { Now "Crashed: $($g.Name), $($g.Count) time(s)" } }
$hf = Get-HotFix | Where-Object { $_.InstalledOn } | Sort-Object InstalledOn -Descending | Select-Object -First 1
if ($hf) { Now "Latest Windows update: $($hf.HotFixID), $($hf.InstalledOn.ToString('yyyy-MM-dd'))" }
$date = (Get-Date).ToString('yyyy-MM-dd'); $dir = Join-Path $HOME '.spark'; $file = Join-Path $dir 'profile.md'
$prof = @('# Spark profile', "Updated: $date", '', '## Device') + $p
$saved = 'Profile already exists, so it was left as it is.'
if (-not (Test-Path $file)) { [void](New-Item -ItemType Directory -Force $dir); $prof -join [Environment]::NewLine | Set-Content -Path $file -Encoding UTF8; $saved = if (Test-Path $file) { 'Profile saved to .spark\profile.md in your user folder.' } else { 'Profile could not be saved.' } }
if (-not $f.Count) { [void]$f.Add('- Nothing stood out. That does not prove nothing is wrong') }
$t = ($prof + @('', '## Health now') + $h + @('', '## Flags') + $f + @('', $saved)) -join [Environment]::NewLine
$t
$t | Set-Clipboard
Write-Host 'Done. Results copied. Paste them into the chat.'
}
