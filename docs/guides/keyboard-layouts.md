---
title: Switch keyboard layouts
description: Configure multiple keyboard layouts and switch between them
---

import SomewmOnly from '@site/src/components/SomewmOnly'

# Switch keyboard layouts <SomewmOnly />

Configure a comma-separated list of layouts in `rc.lua`, then register a keybinding to cycle through them.

## Setting your layout

```lua
local awful = require("awful")
awful.input.xkb_layout = "us,de,ru"
awful.input.xkb_variant = ",nodeadkeys,"
awful.input.xkb_options = "ctrl:nocaps,compose:ralt"
```

Variant positions correspond to layout positions. Here, only German uses a variant. For one layout, set `xkb_layout = "us"` and leave `xkb_variant` empty.

## Switching layouts

<span id="switch-with-a-key" />

In SomeWM 2.1, use an explicit binding instead of relying on `grp:*` toggle options. This is a SomeWM implementation limitation, not a general restriction of Wayland.

```lua
awful.keyboard.append_global_keybindings({
    awful.key({ "Mod1", "Shift" }, "space", function()
        local layouts = awful.widget.keyboardlayout.get_groups_from_group_names(
            awesome.xkb_get_group_names())
        if not layouts or #layouts == 0 then return end
        local current = awesome.xkb_get_layout_group()
        awesome.xkb_set_layout_group((current + 1) % #layouts)
    end, { description = "switch keyboard layout", group = "awesome" }),
})
```

Group indices start at zero. List available layout and variant names with `localectl list-x11-keymap-layouts` or `/usr/share/X11/xkb/rules/base.lst`.

## Displaying current layout

<span id="show-it-in-the-bar" />

Create an indicator inside your screen decoration handler and add it to the existing wibar's widget layout:

```lua
local keyboard_layout = awful.widget.keyboardlayout()
```

The widget updates when the active group changes. Clicking it also cycles layouts.

## XKB options that work

Static mappings can be combined in `xkb_options`, as in the first example:

| Option | Mapping |
| --- | --- |
| `ctrl:nocaps` | Caps Lock becomes Control |
| `ctrl:swapcaps` | Swap Caps Lock and Control |
| `compose:ralt` | Right Alt becomes Compose |
| `caps:escape` | Caps Lock becomes Escape |

Choose one Caps Lock mapping. Each assignment replaces the whole option string.

## See also

- [Input Device Configuration](input-devices.md)
- [Input Reference](../reference/awful/input.md)
