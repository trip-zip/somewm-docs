---
title: Start applications at login
description: Start apps automatically when SomeWM launches
---

# Start applications at login

Add startup commands near the end of `rc.lua`. Use `awful.spawn` for an executable and arguments, or `awful.spawn.with_shell` when the command needs shell syntax.

## Basic autostart

<span id="a-typical-block" />

```lua
local awful = require("awful")
awful.spawn({ "nm-applet" })
```

This runs on every config load, including a Lua reload. For a background service, use its own single-instance support or a service manager to avoid duplicates.

## Avoid duplicate services

<span id="systemd-user-services" />

A systemd user service gives a background application one managed process. Create `~/.config/systemd/user/my-app.service`, replacing the executable path:

```ini
[Unit]
Description=My background application

[Service]
ExecStart=/usr/bin/my-app
Restart=on-failure
RestartSec=5
```

Start it from `rc.lua`:

```lua
awful.spawn({ "systemctl", "--user", "start", "my-app.service" })
```

Starting an already active service does not launch another process. GUI services also need the session's display variables in the user manager's environment. If your session launcher does not import them, run this from a terminal inside SomeWM before starting the service:

```bash
systemctl --user import-environment WAYLAND_DISPLAY DISPLAY XDG_CURRENT_DESKTOP
systemctl --user start my-app.service
systemctl --user status my-app.service
journalctl --user -u my-app.service
```

Import only variables set in your session. Tie service shutdown to your session manager if the application should stop on logout.

## Window-based spawn helpers

`awful.spawn.once` and `awful.spawn.single_instance` match open windows (via startup notification or a matcher function) rather than running processes, so they cannot deduplicate tray icons, daemons, or shell scripts.

For a windowed application, supply a matcher using the class reported by `somewm-client client list`:

```lua
awful.spawn.single_instance("firefox", nil, function(c)
    return c.class == "firefox"
end)
```

Because `once` tracks launches in Lua memory, a config reload resets it. `single_instance` allows a fresh launch once the window closes, and rapid calls before the window maps can still start duplicates.

## Shell commands and delays

Use a shell for redirection, pipes or shell operators:

```lua
awful.spawn.with_shell("my-app > ~/.cache/my-app.log 2>&1")
```

For a one-time delay within each config load:

```lua
local gears = require("gears")
gears.timer.start_new(2, function()
    awful.spawn({ "systemctl", "--user", "start", "my-app.service" })
    return false
end)
```

## Environment variables

Pass environment variables to the application you launch:

```lua
awful.spawn({ "env", "GTK_THEME=Adwaita:dark", "my-gtk-app" })
```

Running `export` in a separate shell cannot change SomeWM's environment or that of later launches. Set session-wide variables in the launcher that starts SomeWM. Inherit `DISPLAY` and `WAYLAND_DISPLAY` from the session rather than hardcoding display numbers.

## Screen sharing and portals

SomeWM advertises `zwlr_screencopy_manager_v1` and `zwlr_export_dmabuf_manager_v1`. Browsers and OBS use `xdg-desktop-portal-wlr` and PipeWire to capture screens through those protocols.

Install `xdg-desktop-portal`, `xdg-desktop-portal-wlr`, and `pipewire`, then push the session environment to both D-Bus and `systemd --user` before starting user services:

```bash
dbus-update-activation-environment --systemd WAYLAND_DISPLAY XDG_CURRENT_DESKTOP=somewm
systemctl --user import-environment WAYLAND_DISPLAY XDG_CURRENT_DESKTOP
```

Run these in your session wrapper, or chain them sequentially inside one shell command from `rc.lua` rather than separate async `awful.spawn` calls, so services do not start before `WAYLAND_DISPLAY` is set. Verify that the portal is running:

```bash
systemctl --user status xdg-desktop-portal xdg-desktop-portal-wlr
```

## Clipboard persistence

On Wayland, copied data disappears when the source application closes unless a clipboard manager holds it. SomeWM supports `zwlr_data_control_manager_v1`, so `wl-clipboard` and `cliphist` work out of the box:

```lua
awful.spawn.with_shell("pgrep -x wl-paste >/dev/null || wl-paste --watch cliphist store")
```

Pair this with a launcher binding (for example, `cliphist list | fuzzel --dmenu | cliphist decode | wl-copy`) to pick from clipboard history.

## Choose session services

- **Notifications:** Run only one notification daemon. The default config already uses `naughty`.
- **Polkit agent:** Start one authentication agent for GUI privilege prompts (for example, `/usr/lib/polkit-gnome/polkit-gnome-authentication-agent-1` or your distribution's path, guarded by `pgrep` or a systemd user unit).
- **Night light / gamma:** Use `wlsunset` or `gammastep` (X11 `redshift` does not work on Wayland).
- **SSH and keyring agents:** Let your display manager or `systemd --user` session initialize them when available.
- **Wallpapers:** Use SomeWM's [wallpaper API](multi-monitor.md#different-wallpaper-per-screen). X11 root-window tools such as `feh` and `nitrogen` do not set the Wayland desktop background.
- **Compositing:** SomeWM renders its own effects; do not start `picom`.

## Troubleshooting

<span id="when-an-app-does-not-start" />

Run the application in a terminal first. Check its output, then the service log or the terminal that launched SomeWM. For duplicate processes, check both `rc.lua` and your session manager's autostart entries.

## See also

- [CLI Control](cli-control.md)
- [AwesomeWM Spawn API](https://awesomewm.org/apidoc/libraries/awful.spawn.html)
