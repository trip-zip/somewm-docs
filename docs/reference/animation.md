---
title: Animation
description: Animation properties, effects, timing, defaults, signals, and limits.
---

import SomewmOnly from '@site/src/components/SomewmOnly'

# Animation <SomewmOnly />

SomeWM animates client geometry, panel visibility, and selected widget properties. Durations and delays are in seconds.

| Object | Setting | Scope |
| --- | --- | --- |
| Wibox, popup, or wibar | [`panel.animation`](#wiboxes-popups-and-wibars) | Visibility and frame changes. |
| Widget, container, or layout | [`widget.animation`](#widgets) | Property changes, entrances, and exits. |
| Application window | [`c.animation`](#clients) | Open, close, tag, focus, layout, maximize, and floating transitions. |
| All objects | [`somewm.animation`](#global-settings) | Global enable and reduced-motion controls. |

Properties select **what changes**. Effects select **how an object enters or exits**. Target values still come from object properties and layout.

For examples, see [Animate clients, popups and widgets](../guides/animation.md).

## Panels: `panel.animation` {#wiboxes-popups-and-wibars}

Applies to `awful.popup`, `awful.wibar`, and `wibox`. Accepts flat fields or nested under `visible`. Keys inside `visible` win on conflict.

```lua
panel.animation = {
    visible = {
        duration = 0.3,
        properties = { "width" },
    },
}
panel.width = 300
```

An `awful.popup` sizes itself from its contents and constraints. See [Animate a viewport](../guides/animation.md#animate-a-viewport).

### Configuration fields {#transition-fields}

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `duration` | number | `0` | Duration in seconds (`0` to `1,000,000`). Falls back to `beautiful.animation_panel_duration`, then `beautiful.animation_duration`. |
| `exit_duration` | number | `duration` | Separate duration for exits. |
| `easing` | string, table, or function | `"ease_out"` | [Timing curve](#timing). |
| `delay` | number | `0` | Seconds before the animation starts. |
| `enter` | string or table | Unset | [Effect](#effects) on appearance. |
| `exit` | string or table | Unset | [Effect](#effects) on disappearance. |
| `exit_order` | string | `"natural"` | Drawing order during exit: `"above"`, `"natural"`, or `"underneath"`. Does not change stacking layer. |
| `properties` | string, list, or `false` | [Depends on effects](#selection-defaults) | Frame changes to animate while visible. |

### Animated properties {#transition-property-selectors}

`properties` accepts a string, a nonempty list of strings, or `false`. Unselected properties snap unless an [effect adds them](#selection-defaults).

| Value | Animated properties |
| --- | --- |
| `"box"`, `"geometry"` | Position, width, and height |
| `"position"` | Horizontal and vertical position |
| `"x"`, `"y"` | Horizontal or vertical position |
| `"size"` | Width and height |
| `"width"`, `"height"` | Single dimension |
| `"background"`, `"bg"` | Frame background color |
| `"border"` | Border color and thickness |
| `"border_color"` | Border color |
| `"border_width"` | Border thickness |
| `"fg"`, `"opacity"` | Accepted on clients and wiboxes without animating |
| `"corner_radius"` | Accepted with a warning. Changes snap |

`forced_width` is invalid on panels (use [`widget.animation`](#widgets)). Custom shape paths restrict border animations. See [Panel limits](#colour-and-border-limits).

### Default animated properties {#selection-defaults}

When `properties` is omitted on a panel, `enter` and `exit` decide what animates while visible:

| Effect | Animated while visible |
| --- | --- |
| None or `"none"` | Position, width, and height (`"none"` disables enter/exit only) |
| `"fade"` | Transparency only |
| `"grow"` or `"collapse"` | Width and height |
| Any `scale` effect | Displayed scale only |
| Any `slide` effect | Position only |
| Combined effects | Union of required properties |

An explicit `properties` list restricts `grow` to the listed dimensions. Slides always add position. Fade and scale effects still apply with an explicit list.

### Panel limits {#colour-and-border-limits}

| Property | Limit |
| --- | --- |
| Background color | `"background"` does not animate `panel.bg` when drawn separately from the frame. Animate `bg` on a background widget instead. |
| Border color and thickness | Custom shape paths change these immediately. Path-shaped panel borders render nonzero RGB channels at full intensity. |
| Width and height | Resizing does not hold contents at a fixed size. Use an exact constraint as shown in [Animate a viewport](../guides/animation.md#animate-a-viewport). |

## Effects {#effects}

Accepted by panel `enter`/`exit`, widget `enter`/`exit`, client `appear`/`disappear`/`tag`, and their theme keys. An effect sets the start state on entry and the end state on exit.

### Preset words

| Group | Values | Behavior |
| --- | --- | --- |
| Visibility | `"fade"`, `"none"` | Fades from/to transparent, or disables the effect. |
| Size | `"grow"`, `"collapse"` | Expands from or contracts to zero layout size (restricted by panel `properties` when set). |
| Scale | `"scale"`, `"scale_top"`, `"scale_bottom"`, `"scale_left"`, `"scale_right"` | Scales the rendered image around center or the named edge midpoint without changing layout size. Pointer hit testing follows the scaled image. |
| Slide | `"slide_left"`, `"slide_right"`, `"slide_up"`, `"slide_down"` | Moves from or toward the named output edge. |

One table may hold up to one slide, one size effect (`grow`/`collapse` or `scale*`), and `"fade"`. Repeated words have no extra effect. Multiple slides, multiple size effects, or `"none"` mixed with another word warn and keep the first.

### Value tables

`enter`, `exit`, `appear`, `disappear`, `tag`, and their theme keys also accept tables with numeric keys, alone or alongside preset words:

```lua
enter = { "slide_left", opacity = 0 }
exit = { opacity = 0, scale = 0.85, offset = { x = 0, y = 24 } }
```

| Key | Range | Behavior |
| --- | --- | --- |
| `opacity` | `0` to `1` | Starting or ending opacity. |
| `scale` | `0` to `1` | Scale factor, anchored at center unless paired with a `scale_*` word. Not supported on widgets. |
| `offset` | `{ x = n, y = n }` | Pixel offset in logical pixels (finite numbers, either key optional). |

Words take priority over conflicting keys: `offset` loses to a slide word, `scale` loses to `grow`/`collapse`, and any key loses to `"none"`.

## Timing: `easing`, `delay`, and `stagger` {#timing}

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `easing` | string, table, or function | `"ease_out"` | `"ease_out"`, `"ease_in"`, `"ease_in_out"`, `"linear"`, cubic bezier `{ x1, y1, x2, y2 }` (`x1` and `x2` in `0` to `1`, finite numbers), or `f(progress) -> adjusted_progress`. |
| `delay` | number | `0` | Seconds (`>= 0`) to wait before moving. |
| `stagger` | number | `0` | Extra delay in seconds added per child of a layout or per tiled client. |

## Widgets: `widget.animation` {#widgets}

Map property names to a duration in seconds or a `{ duration, easing, delay }` table. You can also pass transition keys (`duration`, `easing`, `delay`, `stagger`, `properties`, `enter`, `exit`, `exit_duration`, `exit_order`). Flat `{ duration = N }` with no named property defaults to `"box"`.

```lua
box.animation = { bg = 0.3, forced_width = { duration = 0.2, easing = "linear" } }
box.bg = "#ff0000"
box.forced_width = 300
```

`beautiful.animation_widget_*` keys supply defaults only for widgets that opt in via `.animation`.

| Property | Available on | Behavior |
| --- | --- | --- |
| `bg` | `wibox.container.background` | Blends solid fill color. |
| `border_color` | `wibox.container.background` | Blends outline color. |
| `border_width` | `wibox.container.background` | Animates outline thickness. |
| `fg` | Widgets with text or foreground | Blends foreground color. |
| `opacity` | Supported widgets, containers, and layouts | Animates opacity. |
| `forced_width`, `forced_height` | Supported widgets, containers, and layouts | Animates requested size within layout rules. |
| `width`, `height`, `size`, `position`, `box`, `geometry` | Supported widgets, containers, and layouts | Animates solved frame geometry. |
| `value` | `wibox.widget.progressbar`, `wibox.widget.slider` | Animates filled portion. Slider handle snaps. |
| `enter`, `exit` | Supported widgets, containers, and layouts | Entrance/exit words or value tables (`opacity`, `offset`, no `scale`). `exit_order` defaults to `"above"` when `exit` is set. |

### Widget limits

| Condition | Behavior |
| --- | --- |
| First appearance | Snaps unless `enter` is set. |
| Multiple properties drawn as one item | Share the longest configured duration. Progressbar and slider fills can use a separate duration. |
| Gradient background | `bg` warns and snaps. |
| Custom shape path | `bg`, `border_color`, and `border_width` warn and snap. Solid rounded rectangles animate. |
| Unsupported property name | Warns and snaps. |
| Layout spacing change | Moves children immediately. Selected sizes can still animate. |

### `widget:animate(args)` {#one-change-with-animate}

Animates one change on a widget without modifying `widget.animation`.

| Argument | Type | Required | Description |
| --- | --- | --- | --- |
| `duration` | number | Yes | Seconds (`0` to `1,000,000`). |
| `easing` | string, table, or function | No | [Timing curve](#timing). |
| `delay` | number | No | Seconds (`>= 0`). |
| Property names | Property values | No | New values to assign. |

Setters run immediately. Disabling animation does not block assignment.

## Clients: `c.animation` {#clients}

Applies to application windows, including `animation` in `ruled.client` properties. Top-level `duration`, `easing`, `delay`, `stagger`, `properties`, `enter`, and `exit` act as fallbacks across triggers.

```lua
c.animation = {
    layout = { duration = 0.15, easing = "ease_in_out" },
    focus = 0.1,
    appear = { duration = 0.2, enter = { "fade", scale = 0.92 } },
}
```

| Trigger | Accepted value | Behavior |
| --- | --- | --- |
| `appear` | Number, effect, `false`, or `{ duration, easing, delay, enter, exit }` | First map. Requires an effect. |
| `disappear` | Number, effect, `false`, or `{ duration, easing, delay, enter, exit }` | Closing. Requires an effect. Retains a snapshot of client content and shadow until the exit finishes. |
| `tag` | Number, effect, `false`, or `{ duration, easing, delay, enter, exit }` | Tag/view visibility change. Default effect is `"grow"`. Retains content and shadow during exit. |
| `floating` | Number, `false`, or `{ duration, easing, delay }` | Toggle between floating and tiled. |
| `focus` | Number, `false`, or `{ duration, easing, delay }` | Focus border color change. |
| `layout` | Number, `false`, or `{ duration, easing, delay }` | Tiled rearrangements, resize, and carousel scroll. |
| `maximize` | Number, `false`, or `{ duration, easing, delay }` | Maximize or fullscreen toggle. |

Simultaneous box and border changes use the longer duration. Setting a trigger to `false` disables it (stops fallback lookup).

### Tiled geometry and surface-buffer sizing

- While a tiled client animates, `c:geometry()` returns the target box assigned by its layout, and `property::geometry` fires once per layout change rather than per frame.
- Growing configures the client once at the start of the animation. Shrinking defers configure until the animation ends.
- If a client acknowledges a resize but keeps committing its old size, SomeWM re-sends the size up to five times with exponential backoff (`250 ms`, `500 ms`, `1 s`, `2 s`, `4 s`).

## Theme variables {#theme-defaults-and-precedence}

Set on the table returned by `theme.lua` or on `beautiful`.

### Client and global defaults

| Variable | Type | Default | Scope |
| --- | --- | --- | --- |
| `animation_duration` | number (s) | `nil` | Fallback duration across triggers. |
| `animation_easing` | string, table, or function | `"ease_out"` | Fallback easing curve. |
| `animation_delay` | number (s) | `0` | Fallback delay. |
| `animation_stagger` | number (s) | `0` | Extra delay per child or tiled client. |
| `animation_appear` | string or table | `nil` | Entrance effect for new clients. |
| `animation_disappear` | string or table | `nil` | Exit effect for closing clients. |
| `animation_tag` | string or table | `"grow"` | Enter/exit effect on tag switches. |
| `animation_<trigger>_duration` | number (s) | `nil` | Per-trigger duration (`layout`, `maximize`, `floating`, `focus`, `appear`, `disappear`, `tag`). |
| `animation_<trigger>_easing` | string, table, or function | `nil` | Per-trigger easing curve. |
| `animation_<trigger>_delay` | number (s) | `nil` | Per-trigger delay. |

### Panel defaults

| Variable | Type | Default |
| --- | --- | --- |
| `animation_panel` | string or table | `nil` (sets both `enter` and `exit` when unset) |
| `animation_panel_duration` | number (s) | `nil` |
| `animation_panel_enter` | string or table | `nil` |
| `animation_panel_exit` | string or table | `nil` |
| `animation_panel_properties` | string or list | `nil` |
| `animation_panel_easing` | string, table, or function | `nil` |
| `animation_panel_delay` | number (s) | `nil` |

### Widget defaults

Apply only to widgets that opt in via `.animation`.

| Variable | Type | Default |
| --- | --- | --- |
| `animation_widget_duration` | number (s) | `nil` |
| `animation_widget_easing` | string, table, or function | `nil` |
| `animation_widget_delay` | number (s) | `nil` |
| `animation_widget_stagger` | number (s) | `nil` |

### Precedence

Each setting resolves in this order (first valid match wins):

1. Object trigger/property subtable.
2. Object top-level setting.
3. Ancestor `animation = false` (sets duration to `0`).
4. `beautiful.animation_<trigger>_<setting>`.
5. `beautiful.animation_<kind>_<setting>` (`panel` or `widget`).
6. `beautiful.animation_<setting>`.
7. `somewm.animation.layout_duration` for client `layout` duration, otherwise `0` (or `"ease_out"` for easing, `0` for delay/stagger).

An explicit `0` or `false` stops fallback lookup.

## Global settings: `somewm.animation` {#global-settings}

Accessed with `require("somewm.animation")`.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | boolean | `true` | Enables animations. `false` completes active transitions on the next frame. Emits `property::enabled`. |
| `reduced_motion` | boolean or `nil` | Desktop setting | Follows XDG portal `org.freedesktop.appearance` `reduced-motion` and GNOME `org.gnome.desktop.interface` `enable-animations` (portal wins). Assign `true` or `false` to override, or `nil` to resume following. Emits `property::reduced_motion`. |
| `layout_duration` | number | `0` | Fallback duration for client `layout` transitions when object and theme leave it unset. |

When `enabled` is `false` or `reduced_motion` is `true`, transitions snap on the next frame and still emit `animation::start` and `animation::end`. Requiring deprecated `somewm.layout_animation` sets `layout_duration` to `0.15`.

## Signals {#signals}

Clients, wiboxes, and widgets emit `animation::start` and `animation::end` around each animated change. Both signals pass the object only (no extra arguments) and still fire when reduced motion snaps the change.

## Assignment and disabling {#updating-and-disabling-policies}

| Assignment | Behavior |
| --- | --- |
| `object.animation = table` | Copies and applies valid settings. Emits `property::animation` and requests an update. |
| `object.animation = false` | Disables the object and its descendants, including titlebar widgets. |
| `object.animation = nil` | Removes local settings. Theme defaults and descendant settings apply again unless an ancestor disables animation. |
| Duration of `0` | Snaps that setting without disabling contained widgets. |

Reading a valid `.animation` returns a copy. Mutating that copy does nothing until assigned back.

## Custom descriptions: `transition` {#custom-declarations}

Elements in a [custom widget or client-layout description](../guides/custom-widgets.md) accept the same fields, property selectors, and effects as `panel.animation`. Keep element identity stable between descriptions to animate changes. Removed elements with an exit effect keep drawing without reserving layout space until the exit finishes. `exit_duration` applies to client disappearance and `tag_duration` to client tag departure.

## Validation and runtime limits {#validation-and-limits}

| Condition | Contract |
| --- | --- |
| `.animation` type | Accepts a table, `false`, or `nil`. Other types raise an error. Only plain tables without a metatable act as policies. |
| Invalid table structure or metatable | Kept by reference without animating. Warns once per object. |
| Invalid panel field or `animate` arg | Raises an error on assignment or call. |
| Duration / delay / stagger | Finite nonnegative numbers (`duration` up to `1,000,000`). |
| Animation capacity | 200 drawing elements per screen, including idle configured elements. Warns when full. Additional elements snap. |
| Active `mousegrabber` | Suppresses animation during the grab. Changes snap. |
| Lua property readback | Returns requested final values while animating. `somewm-client clay tree` reports displayed geometry. |
| Geometry | Rounded to whole logical pixels. |

## See also

- [Animate clients, popups and widgets](../guides/animation.md)
- [Clients in the tree](../concepts/clients-in-the-tree.md)
- [Reading the tree](../concepts/reading-the-tree.md)
