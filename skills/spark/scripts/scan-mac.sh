bash <<'SPARK'
# Spark scan for Mac. Changes no settings. Saves the setup to ~/.spark/profile.md
# Paste all of this into: the Terminal app. Takes about 40 seconds. Results are copied to the clipboard.
export LC_ALL=C
F="$HOME/.spark/profile.md"; FL=""; OUT=$(mktemp)
flag() { FL="$FL- [$1] $2
"; }
val() { awk -F': *' -v k="$1" '$1 ~ k {print $2; exit}'; }
HW=$(system_profiler SPHardwareDataType 2>/dev/null); GPU=$(system_profiler SPDisplaysDataType 2>/dev/null); DISK=$(diskutil info disk0 2>/dev/null)
prof() {
  echo "# Spark profile"; echo "Updated: $(date +%Y-%m-%d)"; echo; echo "## Device"
  echo "- Type: $(echo "$HW" | val 'Model Name'), $(sysctl -n hw.model 2>/dev/null)"
  echo "- System: macOS $(sw_vers -productVersion), build $(sw_vers -buildVersion)"
  echo "- Managed by an organisation: $(profiles status -type enrollment 2>/dev/null | awk -F': ' '/MDM/{print $2}')"
  echo "- Processor: $(sysctl -n machdep.cpu.brand_string 2>/dev/null)"
  echo "$GPU" | awk -F': ' '/Chipset Model/{print "- Graphics: "$2} /Resolution/{print "- Screen: "$2}'
  echo "- Memory: $(( $(sysctl -n hw.memsize 2>/dev/null || echo 0) / 1073741824 )) GB"
  echo "- Drive: $(echo "$DISK" | val 'Device / Media Name'), $(echo "$DISK" | val 'Disk Size' | sed 's/ (.*//')"
  echo "- Drive encryption: $(fdesetup status 2>/dev/null | head -1)"
}
{
P=$(prof); echo "$P"; echo; echo "## Health now"
BOOT=$(sysctl -n kern.boottime 2>/dev/null | sed 's/.*{ sec = \([0-9]*\).*/\1/')
if [ -n "$BOOT" ]; then UP=$(( ($(date +%s) - BOOT) / 86400 )); echo "- On for $UP days, load $(sysctl -n vm.loadavg | tr -d '{}')"; [ "$UP" -gt 14 ] && flag LOW "Not restarted for $UP days"; fi
FREE=$(df -k /System/Volumes/Data 2>/dev/null | awk 'NR==2{printf "%d", $4*100/$2}')
echo "- Storage free: ${FREE:-unknown}%"; [ -n "$FREE" ] && [ "$FREE" -lt 10 ] && flag MEDIUM "Storage is nearly full ($FREE% free)"
MEM=$(memory_pressure -Q 2>/dev/null | awk '/free percentage/{gsub("%","",$NF); print $NF}')
echo "- Memory free: ${MEM:-unknown}%, swap $(sysctl -n vm.swapusage 2>/dev/null | awk '{print $6}') used"; [ -n "$MEM" ] && [ "$MEM" -lt 10 ] && flag MEDIUM "Memory is almost full ($MEM% free)"
SMART=$(echo "$DISK" | val 'SMART Status')
echo "- Drive health: ${SMART:-unknown}"; case "$SMART" in *Fail*) flag HIGH "Drive reports it is failing. Back up now";; esac
BAT=$(system_profiler SPPowerDataType 2>/dev/null | val 'Condition')
[ -n "$BAT" ] && echo "- Battery: $BAT"; case "$BAT" in *Service*|*Replace*|*Poor*) flag MEDIUM "Battery needs service";; esac
HEAT=$(pmset -g therm 2>/dev/null | awk -F'= ' '/CPU_Speed_Limit/{print $2+0}')
[ -n "$HEAT" ] && [ "$HEAT" -lt 100 ] && flag MEDIUM "Heat is limiting the processor to $HEAT%"
pmset -g 2>/dev/null | grep -qE '^ *(lowpowermode|powermode) +1' && flag LOW "Low Power Mode is on, which slows the Mac down"
spctl --status 2>/dev/null | grep -q disabled && flag HIGH "Gatekeeper, which blocks unsafe apps, is off"
csrutil status 2>/dev/null | grep -q 'status: disabled' && flag MEDIUM "System Integrity Protection is off"
if tmutil destinationinfo 2>/dev/null | grep -q '^Name'; then echo "- Backup: Time Machine is set up"; else echo "- Backup: Time Machine is not set up"; flag LOW "No Time Machine backup. Ask if they back up another way"; fi
WAIT=$(defaults read /Library/Preferences/com.apple.SoftwareUpdate LastUpdatesAvailable 2>/dev/null)
[ -n "$WAIT" ] && echo "- Updates waiting: $WAIT"
echo "- Busiest: $(ps -Aceo pcpu,comm -r | awk 'NR>1&&NR<7{c=$1; $1=""; printf "%s%s %s%%", (NR>2?",":""), $0, c}')"
echo "- Most memory: $(ps -Aceo rss,comm -m | awk 'NR>1&&NR<8{c=$1; $1=""; printf "%s%s %d MB", (NR>2?",":""), $0, c/1024}')"
echo "- Background items: $(find "$HOME/Library/LaunchAgents" /Library/LaunchAgents /Library/LaunchDaemons -name '*.plist' 2>/dev/null | wc -l | tr -d ' ')"
IF=$(route -n get default 2>/dev/null | awk '/interface:/{print $2}'); GW=$(route -n get default 2>/dev/null | awk '/gateway:/{print $2}')
PORT=$(networksetup -listallhardwareports 2>/dev/null | awk -v d="$IF" '/Hardware Port/{sub(/.*: /,""); p=$0} $1=="Device:" && $2==d {print p}'); echo "- Network: ${PORT:-VPN, other or none} (${IF:-no connection})"
if scutil --nc list 2>/dev/null | grep -q '(Connected)' || scutil --dns 2>/dev/null | grep -q '127\.0\.2\.' || case "$IF" in utun*|ipsec*|ppp*) true;; *) false;; esac; then flag INFO "A VPN or tunnel is active. It can change speed, ping and DNS"; fi
try10() { [ -z "$2" ] && return; r=$(ping -c 10 -i 0.3 "$2" 2>/dev/null); n=$(echo "$r" | awk '/packets transmitted/{print $4}'); n=${n:-0}; w=$(echo "$r" | awk -F/ '/^round-trip|^rtt/{print $6}'); echo "- $1 ping: $n of 10 answered${w:+, worst $w ms}"; }
try10 Router "$GW"; A=$n; try10 Internet 1.1.1.1; if [ "$n" -lt 9 ]; then flag INFO "Internet answered $n of 10 pings${GW:+, router $A}. Some networks ignore pings, so confirm it"; fi
dscacheutil -q host -a name example.com 2>/dev/null | grep -q address || flag HIGH "Names are not resolving (DNS)"
PAN=$(find /Library/Logs/DiagnosticReports -name '*.panic' -mtime -14 2>/dev/null | wc -l | tr -d ' ')
[ "$PAN" -gt 0 ] && flag HIGH "System crashes (panics): $PAN in 14 days"
CR=$(find "$HOME/Library/Logs/DiagnosticReports" /Library/Logs/DiagnosticReports -name '*.ips' -mtime -14 2>/dev/null | sed 's|.*/||; s/[-_][0-9][0-9][0-9][0-9]-.*//' | sort | uniq -c | sort -rn | head -3)
if [ -n "$CR" ]; then while read -r n app; do if [ "$n" -ge 3 ]; then flag MEDIUM "$app has $n crash or fault reports in 14 days"; else echo "- Crash or fault report: $app, $n"; fi; done <<< "$CR"; fi
echo; echo "## Flags"; if [ -n "$FL" ]; then printf '%s' "$FL"; else echo "- Nothing stood out. That does not prove nothing is wrong"; fi
echo; if [ -e "$F" ]; then echo "Profile already exists, so it was left as it is."; else mkdir -p "$HOME/.spark" && echo "$P" > "$F" && echo "Profile saved to ~/.spark/profile.md"; fi
} 2>&1 | tee "$OUT"; pbcopy < "$OUT"; rm -f "$OUT"
echo "Done. Results copied. Paste them into the chat."
SPARK
