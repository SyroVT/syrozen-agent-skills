// Runs Spark's scan and recorder on the system you are using. On Mac and Linux it also runs them against a pretend faulty computer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { hostname, tmpdir, userInfo } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const spark = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'spark');
const script = (n) => readFileSync(join(spark, 'scripts', n), 'utf8');
const windows = process.platform === 'win32', mac = process.platform === 'darwin';
const temp = () => mkdtempSync(join(tmpdir(), 'spark-'));
function run(source, { home = temp(), bin, shell = 'bash' } = {}) {
  const env = { ...process.env, HOME: home, USERPROFILE: home, HOMEDRIVE: home.slice(0, 2), HOMEPATH: home.slice(2) };
  if (bin) env.PATH = bin + delimiter + env.PATH;
  const file = join(temp(), windows ? 'x.ps1' : 'x.sh'); writeFileSync(file, source);
  const r = windows ? spawnSync(shell === 'bash' ? 'powershell' : shell, ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', file], { env, encoding: 'utf8' })
    : spawnSync(shell, shell === 'zsh' ? ['-f', file] : [file], { env, encoding: 'utf8', input: '' });
  return { out: r.stdout ?? '', err: r.stderr ?? '', home, missing: r.error?.code === 'ENOENT' };
}
const scan = windows ? 'scan-windows.ps1' : mac ? 'scan-mac.sh' : 'scan-linux.sh';
const watch = windows ? 'watch-windows.ps1' : 'watch-unix.sh';
const broken = /command not found|syntax error|parse error|no matches found|No such file|unexpected|integer expression|is not recognized|ParserError/i;

test('every device playbook covers Windows, Mac and Linux', () => {
  for (const f of readdirSync(join(spark, 'playbooks')).filter((n) => !/^(code|web-and-cloud|phone-and-mac|servers-and-databases)/.test(n))) {
    const t = readFileSync(join(spark, 'playbooks', f), 'utf8');
    for (const s of [/windows/i, /\bmac\b/i, /linux/i]) assert.match(t, s, `${f} has nothing for ${s}`);
  }
});
test('the Mac and Linux scripts bring their own shell, so they paste into bash and zsh', () => {
  for (const n of ['scan-mac.sh', 'scan-linux.sh', 'watch-unix.sh']) { assert.match(script(n), /^bash <<'SPARK'\r?\n/); assert.match(script(n), /\nSPARK\r?\n$/); }
});
test(`scan runs on this system (${scan})`, () => {
  for (const shell of windows ? ['bash', 'pwsh'] : ['bash', 'zsh']) {
    const r = run(script(scan), { shell });
    if (r.missing) continue;
    console.log(`--- ${shell === 'bash' && windows ? 'powershell' : shell}\n${r.out}${r.err}`);
    assert.doesNotMatch(r.out + r.err, broken);
    for (const part of ['# Spark profile', '- System: ', '- Processor: ', '- Memory: ', '## Health now', '## Flags', 'Done.']) assert.ok(r.out.includes(part), `${shell}: no "${part}"`);
    assert.doesNotMatch(r.out, /- (Processor|Memory|Drive|Graphics|System): *,?$/m, 'an empty line in the profile');
    if (windows || mac) assert.match(r.out, /- Drive: \S+.*GB/);
    for (const id of [hostname(), userInfo().username]) if (id.length > 4 && id !== 'runner') assert.ok(!r.out.includes(id), 'the scan shows who the computer belongs to');
    if (!/container or WSL/.test(r.out)) assert.match(readFileSync(join(r.home, '.spark', 'profile.md'), 'utf8'), /## Device/);
  }
});
test(`recorder runs on this system (${watch})`, () => {
  const source = script(watch), short = source.replace(/^(\$seconds = |SECS=)300/m, '$18'); assert.notEqual(short, source);
  const r = run(short);
  console.log(r.out + r.err);
  assert.doesNotMatch(r.out + r.err, broken);
  assert.ok(Number(r.out.match(/Samples: (\d+)/)?.[1]) >= 2, 'fewer than two samples'); assert.match(r.out, /Worst internet ping[\s\S]*Done\./);
  assert.match(r.out, /(processor|load) \d+%/);
});

// A pretend computer: small stand-ins for the system's own commands, each reporting a fault.
function pretend(commands) {
  const bin = temp();
  for (const [name, body] of Object.entries(commands)) { writeFileSync(join(bin, name), `#!/bin/bash\n${body}\n`); chmodSync(join(bin, name), 0o755); }
  return bin;
}
const ping = "printf '64 bytes: icmp_seq=0 ttl=64 time=3.2 ms\\n10 packets transmitted, 6 packets received, 40%% packet loss\\nrtt min/avg/max/mdev = 2.0/3.0/88.5/1.0 ms\\n'";
test('Mac scan finds every planted fault', { skip: windows }, () => {
  const bin = pretend({
    ping, scutil: '', dscacheutil: '', pbcopy: 'cat > /dev/null', sw_vers: '[ "$1" = -productVersion ] && echo 99.1 || echo 99B1', profiles: "echo 'MDM enrollment: No'", fdesetup: 'echo FileVault is On.',
    system_profiler: `case "$1" in SPHardwareDataType) printf '      Model Name: MacBook\\n      Serial Number (system): PRIVATE1\\n';; SPDisplaysDataType) printf '      Chipset Model: Test GPU\\n          Resolution: 2560 x 1664\\n';; *) printf '          Condition: Service Recommended\\n';; esac`,
    diskutil: "printf '   Device / Media Name:       TEST SSD\\n   SMART Status:              Failing\\n   Disk Size:                 494.4 GB (494384795648 Bytes)\\n'",
    sysctl: 'case "$2" in hw.memsize) echo 17179869184;; kern.boottime) echo "{ sec = $(( $(date +%s) - 20*86400 )), usec = 5 } Thu";; vm.loadavg) echo "{ 2.1 1.9 1.8 }";; vm.swapusage) echo "total = 2048.00M  used = 1024.00M  free = 1M";; *) echo Test;; esac',
    df: "printf 'Filesystem 1024-blocks Used Available Capacity\\n/dev/disk3s5 482797652 460000000 20000000 96%%\\n'", memory_pressure: "echo 'System-wide memory free percentage: 7%'",
    pmset: `[ "$2" = therm ] && echo ' CPU_Speed_Limit 	= 60' || echo ' lowpowermode         1'`, spctl: 'echo assessments disabled', csrutil: "echo 'System Integrity Protection status: disabled.'", tmutil: 'exit 1', defaults: 'echo 2',
    route: "printf '    gateway: 10.0.0.1\\n  interface: utun4\\n'", networksetup: "printf 'Hardware Port: Wi-Fi\\nDevice: en0\\n'", ps: "printf ' N COMM\\n 88.0 kernel_task\\n'",
  });
  const home = temp(), logs = join(home, 'Library/Logs/DiagnosticReports'); mkdirSync(logs, { recursive: true });
  for (const i of [1, 2, 3, 4]) writeFileSync(join(logs, `Test App-2026-12-2${i}-101010.ips`), '');
  const { out } = run(script('scan-mac.sh'), { bin, home });
  for (const re of [/HIGH\] Drive reports it is failing/, /Storage is nearly full \(4% free\)/, /Memory is almost full/, /Battery needs service/, /processor to 60%/, /Low Power Mode/, /HIGH\] Gatekeeper/, /Integrity Protection is off/, /No Time Machine/, /VPN or tunnel/, /answered 6 of 10/, /Not restarted for 20 days/, /Test App has 4 crash/, /HIGH\] Names are not resolving/, /Drive: TEST SSD, 494\.4 GB/, /Graphics: Test GPU/]) assert.match(out, re);
  assert.doesNotMatch(out, /PRIVATE1/);
});
test('Linux scan finds every planted fault, including from before the last restart', { skip: windows || mac }, () => {
  const bin = pretend({
    ping, getent: 'exit 2', last: "echo 'reboot   system boot  6.1  Mon Dec 1 10:00 - crash (1+02:00)'", systemctl: "echo 'demo.service loaded failed failed Demo'", rfkill: "printf '0: phy0: Wireless LAN\\n\\tSoft blocked: yes\\n'",
    'systemd-detect-virt': '[ "$1" = -cq ] && exit 1; echo none; exit 1',
    journalctl: `case "$*" in *_TRANSPORT=kernel*) printf 'Out of memory: Killed process 1\\nnvme0n1: I/O error, dev nvme0n1\\nmce: [Hardware Error]: Machine check events logged\\nnvme nvme0: Shutdown timeout set to 10 seconds\\nplatform regulatory.0: Direct firmware load for regulatory.db failed\\nI/O error, dev sr0\\nNVRM: Xid 79\\niwlwifi: Direct firmware load for x failed\\nKernel panic - not syncing\\n';; esac`,
    coredumpctl: "for i in 1 2 3; do echo 'Mon 2026-12-01 10:00:00 UTC 100 1000 1000 SIGSEGV present /usr/bin/demo-app 1M'; done",
    lspci: "printf '01:00.0 VGA compatible controller: Test GPU\\n\\tKernel modules: test\\n02:00.0 Network controller: Test\\n\\tKernel driver in use: net\\n'",
    ip: `case "$*" in route) echo 'default via 10.0.0.1 dev wg0 proto static';; *) echo 'wg0 UNKNOWN';; esac`,
    df: "printf 'Filesystem 1024-blocks Used Available Capacity Mounted\\n/dev/sda1 100 95 5 95%% /\\n'",
    lsblk: `case "$*" in *TYPE*) echo crypt;; *MODEL*) echo '500G 0 TEST SSD';; *) echo sda;; esac`,
  });
  const { out } = run(script('scan-linux.sh'), { bin });
  for (const re of [/HIGH\] Ran out of memory/, /HIGH\] Drive errors.*: 1 log lines.*nvme0n1/, /firmware missing: 1 log/, /HIGH\] Hardware errors/, /HIGH\] System crashes/, /Graphics driver errors/, /Device firmware missing/, /clean shutdown: 1/, /demo-app crashed 3 times/, /Failed services: demo\.service/, /no driver in use/, /switched off \(rfkill\)/, /VPN or tunnel/, /answered 6 of 10/, /Disk \/ is 95% full/, /inodes left/, /HIGH\] Names are not resolving/, /Drive: TEST SSD, SSD, 500G/, /Drive encryption: on/, /Graphics: Test GPU/]) assert.match(out, re);
});
