---
title: Troubleshooting
description: Known failures and their fixes, grouped by startup, widgets, test mode, input and display, plus the current limitations and what to include in a bug report.
---

# Troubleshooting

## Startup

| Symptom | Cause and fix |
| --- | --- |
| `FATAL: no working Lua config found!` | The Lua libraries are not installed; run `sudo make install`. SomeWM searches `$XDG_CONFIG_HOME/somewm/rc.lua` (`~/.config/somewm/rc.lua`), `~/.config/awesome/rc.lua`, `<sysconfdir>/xdg/somewm/rc.lua`, `./somewmrc.lua`, and `<datadir>/somewm/somewmrc.lua` ([Launch](getting-started/first-launch.md#configuration)). |
| Config loads and crashes | Run `somewm --verbose 2>&1 \| tee somewm.log` (`-d` for full debug logs, `WLR_DEBUG=1` for wlroots) and search for `error loading` or `error executing` ([Debug your config](guides/debugging.md)). |
| "X11 pattern detected" notification | The config calls an X11 tool or API; [Migrating](getting-started/migrating.md) lists Wayland replacements. |
| Black screen after login | Check `journalctl --user -xe \| grep somewm`, or launch `dbus-run-session somewm -d` from a TTY to read stderr directly. |
| Wrong resolution | Run `somewm-client output list`, then set `output.mode` in Lua ([Set up multiple monitors](guides/multi-monitor.md#configure-by-output)) or use `wlr-randr --output DP-1 --mode 1920x1080@60`. |

### Broken rc.lua or locked out of a terminal

If a syntax or runtime error prevents `rc.lua` from loading, SomeWM falls back to the bundled default configuration (recognizable by the default gruvbox theme and `foot` terminal shortcut). If you cannot open a terminal:

1. Switch to a TTY with **Ctrl+Alt+F3** and log in.
2. Check your config for syntax and compatibility errors: `somewm --check ~/.config/somewm/rc.lua`.
3. Fix the error (or start with the bundled default using `somewm -c NONE`).
4. Reload the running session with `somewm-client reload` or return to your graphical TTY and press **Mod4+Ctrl+r**.

### Black screen or missing cursor on NVIDIA or in a VM

- **Virtual machines / no GPU acceleration:** SomeWM requires GLES2 and falls back automatically to Mesa `llvmpipe` when no hardware render node is available. Set `WLR_RENDERER_FORCE_SOFTWARE=1` to force software GLES2 explicitly. Software rendering requires Mesa `llvmpipe`, plus `/dev/udmabuf` (or a DRM device) for headless/nested buffer allocation.
- **NVIDIA proprietary driver:** Ensure kernel mode setting is enabled (`nvidia_drm.modeset=1`). If the pointer cursor disappears, start SomeWM with `WLR_NO_HARDWARE_CURSORS=1`.

## Widgets

### A widget is not showing

A widget with its own `draw`, `fit`, or `layout` method, or a class with no describer, is left out of the tree along with everything inside it. The log names the file and line of the method once per class and line:

```
W: awesome: wibox.clay: badge defines :draw, :fit at ~/.config/somewm/badge.lua:4, which 2.1 never calls. The widget and its children are left out of the tree. See https://somewm.org/docs/guides/custom-widgets
```

`somewm-client clay tree` prints what was drawn and `screen.primary.inspector = true` overlays it on screen; an omitted widget is absent from both. Unsupported widget properties log a similar warning naming the fallback applied. See [Upgrading from 2.0 to 2.1](getting-started/upgrading-from-2.0.md#what-you-will-see) for affected properties and [Reading the tree](concepts/reading-the-tree.md) to interpret the tree output.

### A widget is unstyled, wrong font, no colors {#widget-shows-no-theming-unstyled-wrong-font}

Its module was required before `beautiful.init()`, so every theme value it read at require time was nil and it fell back to `sans 8`. Move the `require` below `beautiful.init()` ([Build a clock widget](tutorials/widgets.md#if-a-widget-is-missing)).

### `module 'lgi' not found`

The LGI package must match the Lua version built into SomeWM: `lua51-lgi` for LuaJIT on Arch, `lua-lgi` on Debian/Ubuntu and Fedora ([Installation](getting-started/installation.md)). Pass `somewm -L /usr/lib/lua/5.1` if LGI is installed in a non-default directory.

### No systray icons

The tray uses StatusNotifierItem (SNI) over D-Bus; XEmbed-only applications do not display an icon.

## Test mode

| Symptom | Cause and fix |
| --- | --- |
| Mod4 keys do nothing in the nested window | The host does not forward shortcuts, and the status block prints `! outer compositor did not advertise shortcut inhibitor`. Every `Mod4` binding is remapped to `Mod1`, so press Alt instead ([per host](guides/testing-with-nested-compositor.md#keybindings-per-host)). |
| `nested compositor exited before IPC was ready` | Run `somewm-client test logs --name <n>` to read the traceback. Common causes: a `require` not on the Lua path (`--config` sets only `rc.lua`), a headless/nested software run missing Mesa `llvmpipe` or `/dev/udmabuf` (GPU-less hosts fall back automatically. Set `WLR_RENDERER_FORCE_SOFTWARE=1` to force software), or an API missing from the installed version. |
| `test stop` hangs or the state directory stays | `test stop` sends SIGTERM and waits up to five seconds before SIGKILL. If the process is already gone, removing `"$XDG_RUNTIME_DIR/somewm-test/<n>"` manually is safe. |
| `test list` shows `stale` | The compositor died without cleanup. Run `somewm-client test stop --name <n>` (or remove the state directory above) to clear the entry. |

## Input

### Keyboard layout does not switch

SomeWM does not currently act on `grp:*` XKB options ([Switch keyboard layouts](guides/keyboard-layouts.md)). Bind a layout toggle instead:

```lua
awful.key({ "Mod1", "Shift" }, "space", function()
    awesome.xkb_set_layout_group((awesome.xkb_get_layout_group() + 1) % 2)
end)
```

### A key does not repeat when held {#a-key-doesnt-repeat-when-held}

If no keys repeat, set a non-zero repeat rate in `rc.lua` (for example, `awful.input.keyboard_repeat_rate = 25` and `awful.input.keyboard_repeat_delay = 600`). If only specific keys fail to repeat (often arrows or remapped keys), the active keymap has repeat disabled for them. Because a custom `~/.config/xkb` is read before system layouts, a symbols file that X11 ignored can take effect here. Inspect the compiled keymap:

```bash
xkbcli compile-keymap --layout us | grep -A4 'key <UP>'
```

```
key <UP> {
    repeat= No,
    symbols[1]= [ Up ],
    actions[1]= [ SetMods(modifiers=none) ]
};
```

A key that defines an action skips compat interpretation and stops repeating. Add `repeat= yes` to that key in the symbols file, re-run the command to confirm `repeat= Yes`, and reload.

### Touchpad taps or gestures do nothing

Enable tapping with `awful.input.tap_to_click = 1` and see [Configure input devices](guides/input-devices.md) for per-device touchpad rules.

## Current limitations {#current-limitations}

The [compatibility reference](reference/deviations.md) lists platform differences, X-property behavior, keyboard-layout limitations, and XWayland gaps.

## Reporting

Report bugs in [GitHub Issues](https://github.com/trip-zip/somewm/issues) or ask SomeWM questions in [GitHub Discussions](https://github.com/trip-zip/somewm/discussions); for general AwesomeWM Lua API questions, try the [AwesomeWM community](https://awesomewm.org/community/). Include `somewm --version`, the relevant part of `rc.lua`, the `somewm -d` log, and reproduction steps.
