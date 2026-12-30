# Spark: records CPU, memory, disk and ping while the fault happens. Read-only.
# Paste all of this into: Terminal or PowerShell (right-click Start). Results are copied to the clipboard.
# Limits: samples about once a second, so it misses tiny hitches.
& {
$seconds = 300        # how long to record
$target = '1.1.1.1'   # what to ping on the internet
$base = (Get-CimInstance Win32_Processor | Select-Object -First 1).MaxClockSpeed / 1000
$gw = (Get-NetRoute -DestinationPrefix '0.0.0.0/0' -ErrorAction SilentlyContinue | Where-Object NextHop -ne '0.0.0.0' | Sort-Object { $_.RouteMetric + $_.InterfaceMetric } | Select-Object -First 1).NextHop
$png = New-Object System.Net.NetworkInformation.Ping
function Ping1($h) { if (-not $h) { return -1 }; try { $r = $png.Send($h, 1000); if ($r.Status -eq 'Success') { return $r.RoundtripTime } } catch {}; return 999 }
$names = '\Processor Information(_Total)\% Processor Performance','\Processor Information(_Total)\% Processor Time','\Memory\Available MBytes','\PhysicalDisk(_Total)\Current Disk Queue Length'
$english = $true; try { [void](Get-Counter $names -ErrorAction Stop) } catch { $english = $false } # counter names are translated on other languages of Windows
$log = New-Object System.Collections.ArrayList
$fail = 0
Write-Host "Recording for $seconds seconds. Use the PC as normal, and note the time of any problem."
$end = (Get-Date).AddSeconds($seconds)
while ((Get-Date) -lt $end) {
  try {
    $v = @{}
    if ($english) { foreach ($x in (Get-Counter $names -ErrorAction Stop).CounterSamples) { $v[($x.Path -split '\\')[-1]] = $x.CookedValue } }
    else {
      $c = Get-CimInstance Win32_PerfFormattedData_Counters_ProcessorInformation -Filter "Name='_Total'" -ErrorAction Stop
      $v['% processor performance'] = $c.PercentProcessorPerformance; $v['% processor time'] = $c.PercentProcessorTime
      $v['available mbytes'] = (Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory).AvailableMBytes
      $v['current disk queue length'] = (Get-CimInstance Win32_PerfFormattedData_PerfDisk_PhysicalDisk -Filter "Name='_Total'").CurrentDiskQueueLength
      Start-Sleep -Milliseconds 700
    }
    [void]$log.Add([pscustomobject]@{
      Time = (Get-Date).ToString('HH:mm:ss')
      GHz = [math]::Round($base * $v['% processor performance'] / 100, 2)
      Load = [math]::Round($v['% processor time'])
      FreeMB = [math]::Round($v['available mbytes'])
      Disk = [math]::Round($v['current disk queue length'])
      Router = Ping1 $gw
      Net = Ping1 $target
    })
  } catch { $fail++; Start-Sleep -Seconds 1 }
}
function Row($x) { "$($x.Time) | $($x.GHz) GHz | load $($x.Load)% | free $($x.FreeMB) MB | disk queue $($x.Disk) | router $($x.Router) | internet $($x.Net)" }
$out = @("Samples: $($log.Count), failed: $fail | base $base GHz | pings in ms, 999 = lost, -1 = no router found")
foreach ($c in @(@('Slowest CPU speed while busy','GHz',$false), @('Highest CPU load','Load',$true), @('Lowest free memory','FreeMB',$false), @('Longest disk queue','Disk',$true), @('Worst router ping','Router',$true), @('Worst internet ping','Net',$true))) {
  $out += "== $($c[0])"
  $set = if ($c[1] -eq 'GHz') { $log | Where-Object { $_.Load -ge 15 } } else { $log }
  $out += @($set | Sort-Object -Property $c[1] -Descending:$c[2] | Select-Object -First 5 | ForEach-Object { Row $_ })
}
$t = $out -join [Environment]::NewLine
$t
$t | Set-Clipboard
Write-Host "Done. Results copied. Paste them into the chat."
}
