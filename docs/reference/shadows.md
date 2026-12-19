---
title: Shadows
description: Compositor-level shadow support for clients and wiboxes
---

import SomewmOnly from '@site/src/components/SomewmOnly'

# Shadows <SomewmOnly />

The compositor draws shadows around clients and drawins, including wiboxes and popups. Widgets inside a wibox do not get separate compositor shadows.

## Theme variables

Configure global shadow defaults in your `theme.lua`. Shadows are **disabled by default** and must be explicitly enabled.

### Client shadow variables

These control shadows for application windows (clients):

| Variable | Type | Default | Description |
|----------|------|---------|-------------|
| `shadow_enabled` | boolean | `false` | Enable shadows globally for clients |
| `shadow_radius` | integer | `12` | Blur radius in pixels |
| `shadow_offset_x` | integer | `-15` | Horizontal offset (negative = left) |
| `shadow_offset_y` | integer | `-15` | Vertical offset (negative = up) |
| `shadow_spread` | integer | `0` | Grow the shadow by this many pixels on every side before the blur |
| `shadow_corner_radius` | integer | `0` | Round the shadow's corners by this many pixels |
| `shadow_opacity` | number | `0.75` | Shadow opacity (0.0 = invisible, 1.0 = solid) |
| `shadow_color` | string | `"#000000"` | Shadow color as `"#RRGGBB"` or `"#RRGGBBAA"` (alpha multiplies opacity) |

`shadow_clip` and per-object `clip_directional` are accepted but have no effect in 2.1. Shadows fade on every side. Content hides the portions behind it.

### Drawin and wibox shadow variables

Each client variable has a drawin/wibox override named `shadow_drawin_<field>` (`shadow_drawin_enabled`, `shadow_drawin_radius`, `shadow_drawin_offset_x`, `shadow_drawin_offset_y`, `shadow_drawin_spread`, `shadow_drawin_corner_radius`, `shadow_drawin_opacity`, `shadow_drawin_color`). Unset fields inherit from the corresponding `shadow_<field>` client variable.

### Theme example

```lua
local theme = {}

-- Enable shadows for all windows
theme.shadow_enabled = true
theme.shadow_radius = 12
theme.shadow_offset_x = -15
theme.shadow_offset_y = -15
theme.shadow_opacity = 0.75
theme.shadow_color = "#000000"

-- Disable shadows for panels/wiboxes (optional)
theme.shadow_drawin_enabled = false
```

## Object property: `c.shadow` and `w.shadow` {#client-properties}

<span id="drawinwibox-properties" />

The `shadow` property works identically on `client` and `drawin` objects (including `wibox` and `awful.popup`).

- **Type:** `boolean`, `table`, or `nil` (read/write)
- **Boolean/nil:** `true` enables the shadow with theme defaults; `false` or `nil` disables it.
- **Table:** Starts from theme defaults on every assignment (not from the previous override) and enables the shadow unless `enabled = false`.
- **Readback:** Returns `false` when disabled, or a table of the active settings when enabled.

| Option | Type | Description |
|--------|------|-------------|
| `enabled` | boolean | Enable or disable shadow (default `true` when passing a table) |
| `radius` | integer | Blur radius in pixels |
| `offset_x` | integer | Horizontal offset in pixels |
| `offset_y` | integer | Vertical offset in pixels |
| `spread` | integer | Expansion on every side before blurring, in pixels |
| `corner_radius` | integer | Shadow corner rounding in pixels |
| `opacity` | number | Shadow opacity (`0.0` to `1.0`) |
| `color` | string or table | `"#RRGGBB"` / `"#RRGGBBAA"` string or `{r, g, b, a}` table (`0.0` to `1.0`). Alpha multiplies opacity |

```lua
-- Client shadow using theme defaults or partial overrides
c.shadow = true
c.shadow = { radius = 8, opacity = 0.5, color = "#FF0000" }
c.shadow = { color = { 0.5, 0.0, 0.5, 1.0 } }

-- Wibox or popup shadow
local popup = awful.popup {
    widget = wibox.widget.textbox("Popup"),
    shadow = { radius = 16, opacity = 0.8 },
}

-- Inspect active shadow settings
local s = c.shadow
if s then
    print(s.radius, s.color)
end
```

See [Add shadows](../guides/shadows.md) for rule and wibox recipes.

## Signals

### property::shadow

Emitted when the shadow property changes on a client or drawin.

```lua
client.connect_signal("property::shadow", function(c)
    local shadow = c.shadow
    if shadow then
        print(c.name .. " now has shadows enabled")
    end
end)
```

## Using rules

[Client rules](../guides/client-rules.md) accept a `shadow` property. Rules apply when a client is managed, not every time `floating` or `fullscreen` changes.

## Dynamic control

<span id="runtime-control" />

`awesome.shadow_reload()` rereads `beautiful.shadow_*` defaults and updates existing shadows. Per-object overrides remain in effect.

```lua
local beautiful = require("beautiful")
beautiful.shadow_enabled = true
awesome.shadow_reload()
```

## Complete example

See [Configure shadows](../guides/shadows.md) for theme settings, rules, and runtime changes.

## Technical notes

- The shadow is the window's frame grown by `spread`, moved by the offset, rounded by `corner_radius`, fading out over `radius` pixels on every side
- It is rendered as a nine-patch (4 corner patches, 4 stretched edge strips, solid interior), so resizing reuses the patches
- The falloff uses a smoothstep function that visually approximates Gaussian blur
- Shadow nodes are placed below content in the wlroots scene graph

## See also

- [How-To: Shadows](../guides/shadows.md) - Practical guide for common shadow configurations
- [Theme Tutorial](../tutorials/theme.md) - Introduction to theming
- [Beautiful Theme Variables](./beautiful/theme-variables.md) - All theme variables
