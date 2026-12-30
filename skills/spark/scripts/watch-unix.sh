bash <<'SPARK'
# Spark recorder for Mac and Linux: processor, memory, disk and ping while the fault happens. Read-only.
# Paste all of this into: a terminal. Limits: one sample every second or two, so it misses tiny hitches.
export LC_ALL=C
SECS=300          # how long to record
TARGET=1.1.1.1    # what to ping on the internet
LOG=$(mktemp); OS=$(uname)
command -v ping >/dev/null 2>&1 || echo "Note: ping is not installed, so every ping will show as lost."
if [ "$OS" = Darwin ]; then GW=$(route -n get default 2>/dev/null | awk '/gateway:/{print $2}'); W=1000; else GW=$(ip route 2>/dev/null | awk '/^default via/{print $3; exit}'); W=1; fi
one() { [ -z "$1" ] && { echo -1; return; }; r=$(ping -c 1 -W "$W" "$1" 2>/dev/null | sed -n 's/.*time[=<]\([0-9.]*\).*/\1/p' | head -1); echo "${r:-999}"; }
stat_() { awk '/^cpu /{t=0; for(i=2;i<=9;i++) t+=$i; print t, $5+$6}' /proc/stat; }
# Prints: processor %, memory free %, disk (MB/s on a Mac, waiting requests on Linux)
sample() {
  if [ "$OS" = Darwin ]; then
    iostat -w 1 -c 2 2>/dev/null | tail -1 | awk -v m="$(memory_pressure -Q 2>/dev/null | awk '/free percentage/{print $NF+0}')" '{mb=0; for(i=3;i<=NF-6;i+=3) mb+=$i; printf "%d %d %.1f\n", $(NF-5)+$(NF-4), m, mb}'
  else
    read -r t1 i1 <<< "$(stat_)"; sleep 1; read -r t2 i2 <<< "$(stat_)"
    q=$(awk '$3 ~ /^(sd[a-z]+|nvme[0-9]+n[0-9]+|vd[a-z]+|mmcblk[0-9]+)$/{q+=$12} END{print q+0}' /proc/diskstats 2>/dev/null)
    echo "$(( t2>t1 ? 100-(i2-i1)*100/(t2-t1) : 0 )) $(awk '/MemTotal/{t=$2}/MemAvailable/{a=$2}END{printf "%d", a*100/t}' /proc/meminfo) ${q:-0}"
  fi
}
echo "Recording for $SECS seconds. Use the device as normal, and note the time of any problem."
END=$(( $(date +%s) + SECS ))
while [ "$(date +%s)" -lt "$END" ]; do
  TOP=$(ps -Ao pcpu,comm 2>/dev/null | sort -rn | awk 'NR==1{c=$1; $1=""; n=split($0,a,"/"); sub(/^ /,"",a[n]); print a[n]" "c"%"}')
  echo "$(sample) $(one "$GW") $(one "$TARGET") $(date +%H:%M:%S) $TOP" >> "$LOG"
done
U="waiting requests"; [ "$OS" = Darwin ] && U="MB/s"
show() { echo "== $1"; sort -s -k"$2,$2$3" "$LOG" | head -5 | awk -v u="$U" '{p=""; for(i=7;i<=NF;i++) p=p" "$i; print $6" | processor "$1"% | memory free "$2"% | disk "$3" "u" | router "$4" | internet "$5" | busiest"p}'; }
{ echo "Samples: $(wc -l < "$LOG" | tr -d ' ') | pings in ms, 999 = lost, -1 = no router found"
show "Busiest processor" 1 nr; show "Lowest free memory" 2 n; show "Busiest disk" 3 nr; show "Worst router ping" 4 nr; show "Worst internet ping" 5 nr; } | tee "$LOG.out"
[ "$OS" = Darwin ] && pbcopy < "$LOG.out"; rm -f "$LOG" "$LOG.out"
echo "Done. Copy the results into the chat."
SPARK
