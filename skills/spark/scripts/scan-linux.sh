bash <<'SPARK'
# Spark scan for Linux. Changes no settings, needs no admin rights. Saves the setup to ~/.spark/profile.md
# Paste all of this into: any terminal. Takes about 20 seconds.
export LC_ALL=C
F="$HOME/.spark/profile.md"; FL=""
flag() { FL="$FL- [$1] $2
"; }
has() { command -v "$1" >/dev/null 2>&1; }
get() { cat "$1" 2>/dev/null; }
dmi() { d=$(get "/sys/class/dmi/id/$1"); echo "${d:-unknown}"; }
VIRT=$(systemd-detect-virt 2>/dev/null)
if systemd-detect-virt -cq 2>/dev/null || [ -f /.dockerenv ] || grep -qaE 'docker|kubepods|containerd' /proc/1/cgroup 2>/dev/null; then VIRT="container"; fi
grep -qiE 'wsl|-microsoft' /proc/version 2>/dev/null && VIRT="wsl"
BAT=$(ls -d /sys/class/power_supply/BAT* 2>/dev/null | head -1)
MODEL=$(get /proc/device-tree/model | tr -d '\0'); [ -z "$MODEL" ] && MODEL="$(dmi sys_vendor) $(dmi product_name)"
prof() {
  echo "# Spark profile"; echo "Updated: $(date +%Y-%m-%d)"; echo; echo "## Device"
  echo "- Type: Linux $([ -n "$BAT" ] && echo laptop || echo 'desktop or server'), $MODEL"
  echo "- Virtual: ${VIRT:-unknown}"
  echo "- System: $(. /etc/os-release 2>/dev/null; echo "${PRETTY_NAME:-unknown}"), kernel $(uname -r)"
  echo "- Desktop: ${XDG_CURRENT_DESKTOP:-none seen}, ${XDG_SESSION_TYPE:-unknown} session"
  has realm && [ -n "$(realm list 2>/dev/null)" ] && echo "- Managed by an organisation: joined to a domain"
  CPU=$(awk -F': ' '/model name/{print $2; exit}' /proc/cpuinfo); [ -z "$CPU" ] && has lscpu && CPU=$(lscpu | awk -F': *' '/Model name/{print $2; exit}')
  echo "- Processor: ${CPU:-unknown}, $(nproc) threads"
  echo "- Memory: $(awk '/MemTotal/{printf "%.1f GB", $2/1048576}' /proc/meminfo)"
  has lspci && lspci -k 2>/dev/null | awk '/^[^\t ]/{g=0} /VGA|3D controller|Display controller/{sub(/^[^:]*:[^:]*: /,""); g=1; n=$0; print "- Graphics: "n} g&&/Kernel driver in use/{print "- Graphics driver: "$NF}'
  echo "- Board: $(dmi board_vendor) $(dmi board_name)"; echo "- BIOS: $(dmi bios_version), $(dmi bios_date)"
  has mokutil && mokutil --sb-state 2>/dev/null | head -1 | sed 's/^/- /'
  if has lsblk; then lsblk -dn -e 7,11 -o SIZE,ROTA,MODEL 2>/dev/null | awk '{s=$1; r=$2; $1=$2=""; sub(/^ +/,""); if ($0) print "- Drive: "$0", "(r=="1"?"hard disk":"SSD")", "s}'
    if lsblk -no TYPE 2>/dev/null | grep -q crypt; then echo "- Drive encryption: on (have the passphrase ready before any BIOS change)"; else echo "- Drive encryption: not seen"; fi; fi
}
{
P=$(prof); echo "$P"; echo; echo "## Health now"
UP=$(awk '{printf "%d", $1/86400}' /proc/uptime); echo "- On for $UP days, load $(cut -d' ' -f1-3 /proc/loadavg)"
[ -n "$XDG_CURRENT_DESKTOP" ] && [ "$UP" -gt 14 ] && flag LOW "Not restarted for $UP days"
MA=$(awk '/MemTotal/{t=$2}/MemAvailable/{a=$2}END{printf "%d", a*100/t}' /proc/meminfo)
echo "- Memory available: $MA%, swap $(awk '/SwapTotal/{t=$2}/SwapFree/{f=$2}END{printf "%d MB", (t-f)/1024}' /proc/meminfo) used"; [ "$MA" -lt 10 ] && flag MEDIUM "Memory is almost full ($MA% available)"
while read -r use mnt; do u=${use%\%}; echo "- Disk $mnt: $u% used"; [ "$u" -ge 90 ] && flag MEDIUM "Disk $mnt is $u% full"; done < <(df -P -x tmpfs -x devtmpfs -x overlay -x squashfs -x efivarfs 2>/dev/null | awk 'NR>1&&$5~/%/{print $5,$6}' | head -8)
while read -r use mnt; do u=${use%\%}; [ "$u" -ge 90 ] && flag HIGH "Disk $mnt has almost no inodes left ($u% used)"; done < <(df -Pi -x tmpfs -x devtmpfs 2>/dev/null | awk 'NR>1&&$5~/[0-9]%/{print $5,$6}')
if has smartctl && [ "$(id -u)" = 0 ]; then for d in $(lsblk -dn -e 7,11 -o NAME); do H=$(smartctl -H "/dev/$d" 2>/dev/null | awk -F': *' '/overall-health|Health Status/{print $2}'); [ -n "$H" ] && echo "- Drive health $d: $H"; case "$H" in *FAIL*) flag HIGH "Drive $d reports it is failing. Back up now";; esac; done
else echo "- Drive health: not checked, it needs admin rights (sudo smartctl -H on the drive)"; fi
if [ -n "$BAT" ]; then full=$(get "$BAT/energy_full"); new=$(get "$BAT/energy_full_design"); [ -z "$full" ] && full=$(get "$BAT/charge_full") && new=$(get "$BAT/charge_full_design")
  [ -n "$full" ] && [ "${new:-0}" -gt 0 ] && h=$((full*100/new)) && echo "- Battery health: $h% of new" && [ "$h" -lt 60 ] && flag MEDIUM "Battery holds only $h% of what it did when new"; fi
C=/sys/devices/system/cpu/cpu0/cpufreq; top=$(get $C/cpuinfo_max_freq); lim=$(get $C/scaling_max_freq)
[ -n "$top" ] && [ -n "$lim" ] && [ "$lim" -lt $((top*95/100)) ] && flag MEDIUM "Processor speed is capped at $((lim*100/top))%"
echo "- Busiest: $(ps -eo pcpu,comm --sort=-pcpu 2>/dev/null | awk 'NR>1&&NR<7{c=$1; $1=""; printf "%s%s %s%%", (NR>2?",":""), $0, c}')"
echo "- Most memory: $(ps -eo rss,comm --sort=-rss 2>/dev/null | awk 'NR>1&&NR<8{c=$1; $1=""; printf "%s%s %d MB", (NR>2?",":""), $0, c/1024}')"
if has systemctl; then N=$(systemctl --failed --no-legend --plain 2>/dev/null | awk '{print $1}' | head -5 | paste -sd' ' -); [ -n "$N" ] && flag MEDIUM "Failed services: $N"; fi
has getenforce && echo "- SELinux: $(getenforce 2>/dev/null)"
K=""; has journalctl && K=$(journalctl _TRANSPORT=kernel --since '14 days ago' --no-pager -q 2>/dev/null)
if [ -z "$K" ]; then echo "- System log: could not be read, so crashes and drive errors were not checked"; else
  # Everyday start-up lines and empty CD drives look like faults, so leave them out. The last line is shown so it can be judged.
  K=$(printf '%s\n' "$K" | grep -viE 'timeout set to|regulatory|dev (sr|fd|loop)[0-9]|error source')
  look() { m=$(printf '%s\n' "$K" | grep -iE "$2"); [ -n "$m" ] && flag "$1" "$3: $(printf '%s\n' "$m" | wc -l | tr -d ' ') log lines in 14 days, last: $(printf '%s\n' "$m" | tail -1 | sed 's/^.* kernel: //' | cut -c1-120)"; }
  look HIGH 'out of memory|oom-kill' 'Ran out of memory'
  look HIGH 'i/o error|medium error|failed command|critical medium|nvme.*(i/o.*timeout|resetting controller|controller is down)' 'Drive errors, so back up now'
  look HIGH 'machine check events|\[hardware error\]' 'Hardware errors'
  look HIGH 'kernel panic|kernel bug at|oops:|soft lockup' 'System crashes'
  look MEDIUM 'NVRM: Xid|gpu hang|amdgpu.*(timeout|gpu reset)|nouveau.*(fault|failed)' 'Graphics driver errors'
  look MEDIUM 'firmware.*(failed|missing|not found)|failed to load firmware' 'Device firmware missing'
fi
if has last; then n=$(last -n 40 2>/dev/null | grep -c crash); [ "$n" -gt 0 ] && flag MEDIUM "Restarts without a clean shutdown: $n in the recent history"; fi
if has coredumpctl; then while read -r n app; do [ -z "$app" ] && continue; if [ "$n" -ge 3 ]; then flag MEDIUM "$app crashed $n times in 14 days"; else echo "- Crashed: $app, $n time(s)"; fi; done < <(coredumpctl list --since '14 days ago' --no-legend --no-pager -q 2>/dev/null | awk '{n=split($10,a,"/"); print a[n]}' | sort | uniq -c | sort -rn | head -3); fi
if has lspci && lspci -k 2>/dev/null | awk '/^[^\t ]/{if(g&&d==0)bad=1; g=0} /VGA|3D controller/{g=1; d=0} g&&/Kernel driver in use/{d=1} END{if(g&&d==0)bad=1; exit bad?0:1}' && [ "$VIRT" = none ]; then flag MEDIUM "Graphics card has no driver in use"; fi
while read -r z; do t=$(get "$z"); [ -n "$t" ] && [ "$t" -ge 90000 ] && flag MEDIUM "Temperature sensor at $((t/1000)) C"; done < <(find /sys/class/thermal/ -name 'thermal_zone*' -exec echo '{}/temp' ';' 2>/dev/null)
if has vcgencmd; then T=$(vcgencmd get_throttled 2>/dev/null | cut -d= -f2); case "$T" in ''|0x0) ;; *) flag MEDIUM "Raspberry Pi reports low voltage or heat since it started ($T)";; esac; fi
[ -e /var/run/reboot-required ] && flag LOW "Waiting for a restart"
for d in /var/lib/dpkg/status /var/lib/rpm /usr/lib/sysimage/rpm /var/lib/pacman/local /lib/apk/db; do [ -e "$d" ] && echo "- Software last changed: $(date -r "$d" +%Y-%m-%d)" && break; done
if has ip; then DEV=$(ip route 2>/dev/null | awk '/^default/{for(i=1;i<NF;i++) if($i=="dev"){print $(i+1); exit}}'); GW=$(ip route 2>/dev/null | awk '/^default via/{print $3; exit}')
  if [ -z "$DEV" ]; then echo "- Network: none"; elif [ -d "/sys/class/net/$DEV/wireless" ]; then echo "- Network: Wi-Fi ($DEV)"; else echo "- Network: cable or virtual ($DEV)"; fi
  ip -br link 2>/dev/null | grep -qE '^(tun|wg|tailscale|ppp|CloudflareWARP)' && flag INFO "A VPN or tunnel is active. It can change speed, ping and DNS"; fi
has rfkill && rfkill list 2>/dev/null | grep -qE 'blocked: yes' && flag MEDIUM "Wi-Fi or Bluetooth is switched off (rfkill)"
try10() { [ -z "$2" ] && return; r=$(ping -c 10 -i 0.3 -W 1 "$2" 2>/dev/null); n=$(echo "$r" | awk '/packets transmitted/{print $4}'); n=${n:-0}; w=$(echo "$r" | awk -F/ '/^round-trip|^rtt/{print $6}'); echo "- $1 ping: $n of 10 answered${w:+, worst $w ms}"; }
if has ping; then try10 Router "$GW"; A=$n; try10 Internet 1.1.1.1; if [ "$n" -lt 9 ]; then flag INFO "Internet answered $n of 10 pings${GW:+, router $A}. Some networks ignore pings, so confirm it"; fi; else echo "- Ping: not installed, so the connection was not timed"; fi
getent hosts example.com >/dev/null 2>&1 || flag HIGH "Names are not resolving (DNS)"
[ "$VIRT" = wsl ] && flag INFO "This is Linux inside Windows. Run the Windows scan to check the computer itself"
echo; echo "## Flags"; if [ -n "$FL" ]; then printf '%s' "$FL"; else echo "- Nothing stood out. That does not prove nothing is wrong"; fi
echo; if [ -e "$F" ]; then echo "Profile already exists, so it was left as it is."
elif [ "$VIRT" = container ] || [ "$VIRT" = wsl ]; then echo "This is a container or WSL, so no profile was saved. Check it is the right machine."
else mkdir -p "$HOME/.spark" && echo "$P" > "$F" && echo "Profile saved to ~/.spark/profile.md"; fi
} 2>&1
echo "Done. Copy everything above into the chat."
SPARK
