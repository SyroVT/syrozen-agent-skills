# Network

Chain: device > Wi-Fi or cable > router > provider > route > server.

## Split
| Router ping | Internet ping | Service | Fault is in |
|---|---|---|---|
| Bad | Bad | Bad | Wi-Fi, cable or router |
| Good | Bad | Bad | Provider, or someone filling the line |
| Good | Good | Bad | The service, or the route to it |
| Good | Good | Good | Not the network. Go to `performance.md` |

Ping the router and the internet in the same run (`scripts/watch-windows.ps1` or `scripts/watch-unix.sh`). Some routers and servers ignore or delay pings, so one bad number needs a second check.

## Usual suspects
- **VPN or tunnel** (Cloudflare WARP, Tailscale, work VPN): reroutes traffic. DNS servers starting 127.0.2 mean WARP is active.
- **Busy line:** ping climbs while someone downloads or uploads. Prove it with a ping during a speed test. Router QoS or Smart Queue helps here, and only here.
- **Wi-Fi:** weak signal, crowded 2.4 GHz, roaming between access points. Compare 5 or 6 GHz, or move closer.
- **DNS:** affects finding and opening a connection. Names fail while `ping 1.1.1.1` works. It does not change ping during a match.
- **Captive portal, wrong clock or old proxy setting:** connected but nothing loads.

## Commands and places
| | Windows | Mac | Linux |
|---|---|---|---|
| Address and router | `ipconfig /all` | `ipconfig getifaddr en0`, `route -n get default` | `ip a`, `ip route` |
| DNS in use | `ipconfig /all` | `scutil --dns` | `resolvectl status` |
| Clear the DNS cache | `ipconfig /flushdns` | `sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder` | `resolvectl flush-caches` |
| Wi-Fi signal and band | `netsh wlan show interfaces` | Hold Option and click the Wi-Fi icon | `nmcli dev wifi`, `iw dev` |
| Start the network again | Network reset, in Settings (it forgets Wi-Fi passwords) | Turn Wi-Fi off and on, then remove and re-add the network | `sudo systemctl restart NetworkManager` |
| Adapter missing | Device Manager | System Information > Wi-Fi | `rfkill list`, `lspci -k`, and "firmware" in the kernel log |

On Linux, Wi-Fi that vanished after an update usually means a missing driver or firmware package. Start the previous kernel to prove it, and use a cable or phone tethering to install the fix.

## Games
Compare the game's own ping display with yours. If other players on the scoreboard are high too, suspect the server. Check the chosen data centre.
