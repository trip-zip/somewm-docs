---
title: Configure input devices
description: Configure pointer, touchpad, keyboard, and cursor theme settings at runtime
---

import SomewmOnly from '@site/src/components/SomewmOnly'

# Configure input devices <SomewmOnly />

Set pointer and keyboard defaults through `awful.input` in `rc.lua`. Use per-device rules when a mouse and touchpad need different settings.

## Global settings

```lua
local awful = require("awful")
awful.input.tap_to_click = 1
awful.input.natural_scrolling = 1
awful.input.accel_speed = 0.3
awful.input.xkb_layout = "us"
awful.input.xkb_options = "ctrl:nocaps"
awful.input.keyboard_repeat_rate = 30
awful.input.keyboard_repeat_delay = 300
```

For on/off pointer settings, `0` disables, `1` enables and `-1` leaves the current device setting unchanged. Acceleration speed instead ranges from `-1.0` to `1.0`. Keyboard repeat rate is in keys per second and delay is in milliseconds.

## Per-device configuration with rules

<span id="per-device" />

```lua
awful.input.rules = {
    {
        rule = { type = "touchpad" },
        properties = { natural_scrolling = 1, tap_to_click = 1 },
    },
    {
        rule = { type = "pointer" },
        properties = { natural_scrolling = 0, accel_profile = "flat" },
    },
    {
        rule = { name = "Logitech G502" },
        properties = { accel_speed = -0.5 },
    },
}
```

Rules override the global baseline in list order, so the last matching rule wins for any property. Assigning `awful.input.rules` replaces the entire list, and features a device does not support are ignored.

- `type = "touchpad"` matches devices that support tapping; `type = "pointer"` matches other pointing devices.
- `name` is a case-sensitive substring match. When both `type` and `name` are set, both must match.

List device names with `sudo libinput list-devices` (or without `sudo` if your user is in the `input` group).

## All properties

See the [input reference](../reference/awful/input.md) for settings such as scroll method, three-finger drag and button mapping. Three-finger drag requires a supporting libinput build and device.

## Cursor theming {#cursor-theming}

### Setting the cursor theme

Set these variables in the environment that launches SomeWM:

```bash
export XCURSOR_THEME=Adwaita
export XCURSOR_SIZE=24
somewm
```

A display manager may not read your interactive shell's startup files. Use its session configuration or a launcher script in that case.

### Runtime cursor theme changes <SomewmOnly />

```lua
root.cursor_theme("Adwaita")
root.cursor_size(32)
```

Query the current settings from a terminal:

```bash
somewm-client eval 'return root.cursor_theme(), root.cursor_size()'
```

Install the named cursor theme before selecting it. If cursors fail to load, check the compositor log and try an installed theme.

### Cursor APIs

Set the desktop cursor by name:

```lua
root.cursor("left_ptr")
```

For a panel, set its `cursor` property, such as `s.mywibox.cursor = "hand1"` after creating the wibar. Common names include `left_ptr`, `hand1`, `watch`, `xterm`, `fleur` and `crosshair`.

### Theme variables

```lua
theme.cursor_mouse_move = "fleur"
theme.cursor_mouse_resize = "cross"
```

For temporary pointer enlargement, locator rings and reduced motion, see [awful.accessibility](../reference/awful/accessibility.md).

## See also

- [Keyboard Layout Switching](keyboard-layouts.md)
- [Input Reference](../reference/awful/input.md)
- [CLI Control](cli-control.md)
- [AwesomeWM Cursor API](https://awesomewm.org/apidoc/core_components/root.html#cursor)
