# Sound, display and input devices

The best test is a swap: other port, other cable, other device, other computer. If the fault follows the device, it's the device.

| | Windows | Mac | Linux |
|---|---|---|---|
| Is it seen at all? | Device Manager | System Information > USB, Bluetooth or Audio | `lsusb`, `lspci -k`, `bluetoothctl devices` |
| Sound output and input | Settings > System > Sound | System Settings > Sound, and Audio MIDI Setup | Sound settings, `wpctl status` |
| Sound stuck | Restart the Windows Audio service | `sudo killall coreaudiod` | `systemctl --user restart pipewire wireplumber` |
| Mic or camera blocked | Settings > Privacy & security | System Settings > Privacy & Security, then reopen the app | The app's own permissions, above all for Flatpak and Snap apps |
| Screen mode in use | Advanced display settings | System Settings > Displays | Display settings, or `xrandr` on X11 |
| Printer queue | Printers & scanners, Print Spooler service | System Settings > Printers & Scanners | `lpstat -t`, or CUPS at `localhost:631` |

- **No or wrong sound:** the selected output, app volume, exclusive mode, then the driver. Headsets often appear as two devices.
- **Bad mic:** record in the system's own recorder first. Clean there means the app or its noise filter is at fault. Bluetooth headsets drop in quality while their mic is active.
- **Display:** cable and port limits decide resolution and refresh rate. Check the system's active refresh rate, not only the monitor's menu. A screenshot of the glitch that looks clean points to the monitor or cable.
- **Tearing or flicker:** check variable refresh, sync settings and the frame cap together.
- **Mouse or keyboard:** battery, receiver distance, USB hub, polling rate, then the maker's software and profiles. That software is often missing on Linux and Mac, so save settings to the device itself on a Windows computer if it allows that.
- **Bluetooth:** remove and pair again, check it isn't connected to another device, and keep the receiver away from USB 3 ports.
- **Printer:** print its own test page. If that works, clear the queue, confirm its address and re-add it.
