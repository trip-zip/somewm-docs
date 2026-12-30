---
title: Animate clients, popups and widgets
description: Configure layout, client, popup and widget animations.
---

import SomewmOnly from '@site/src/components/SomewmOnly'
import AnimationDemo from '@site/src/components/AnimationDemo'
import AnimationComparison from '@site/src/components/AnimationComparison.mdx'

# Animate clients, popups and widgets <SomewmOnly />

Set a duration in seconds to animate layout or widget-property changes. Appearance and disappearance also need an effect, such as `fade` or `grow`. A duration of 0 applies the change immediately.

Use `.animation` for a persistent policy and `widget:animate{...}` for a single change. See [Updating a policy](#updating-a-policy) to edit an existing policy.

The [animation reference](../reference/animation.md) lists every configuration location, property, effect, default and limit.

## Layout changes

Animate client layout changes, including resize, tag layout changes and carousel scrolling:

```lua
theme.animation_layout_duration = 0.15   -- seconds
```

`somewm.animation.layout_duration` sets the duration from code. Theme values `animation_layout_duration` and `animation_duration` take precedence. The deprecated `somewm.layout_animation` module sets it to 0.15 when required. A client's first frame after enabling it or reloading does not animate. Appearance and disappearance use separate triggers below.

<AnimationDemo name="layout" title="Layout resize and swap">
  Tiled windows ease into their new geometry when the master width changes and when the windows swap places.
</AnimationDemo>

## Clients

Set client triggers (`appear`, `disappear`, `tag`, `focus`, `layout`, `maximize`, `floating`) globally in your theme or per client via `c.animation`. `theme.animation_duration` provides a fallback duration for any trigger without its own. See [Client animation triggers](../reference/animation.md#clients) and [Theme variables](../reference/animation.md#theme-defaults-and-precedence) for the full property table and precedence order.

<AnimationDemo name="window-states" title="Maximize, restore, float and tile">
  The same window moves between maximized, tiled and floating states, with a different duration for each transition.
</AnimationDemo>

Combine up to one slide (`slide_left`/`right`/`up`/`down`), one size effect (`grow` or `scale*`), and `fade` in a list (exits reverse the effect, and `"none"` disables an entrance or exit):

```lua
theme.animation_appear = { "fade", "slide_left" }
theme.animation_appear_duration = 0.2
```

Override effects per application in a client rule:

```lua
ruled.client.append_rule {
    rule = { class = "mpv" },
    properties = { animation = { appear = "fade", disappear = "fade", tag = "slide_left" } },
}
```

See [Effects and combinations](../reference/animation.md#effects) for conflict handling, `scale` anchor variants, and value tables (or [Scale](#scale) below).

```lua
theme.animation_appear = { "scale_top", opacity = 0, scale = 0.9 }
theme.animation_disappear = { opacity = 0, offset = { y = 20 } }
theme.animation_easing = "ease_in_out"
theme.animation_stagger = 0.03

c.animation = {
    layout = { duration = 0.2, easing = { 0.2, 0.0, 0.0, 1.0 }, delay = 0.02 },
}
c:connect_signal("animation::start", function() end)
c:connect_signal("animation::end", function() end)
```

Panel defaults apply to wiboxes and popups. Widget defaults apply only to widgets with `.animation` set:

```lua
theme.animation_panel_duration = 0.2
theme.animation_panel_enter = { "fade", offset = { y = -8 } }
theme.animation_panel_exit = { opacity = 0 }
theme.animation_widget_duration = 0.15
theme.animation_widget_easing = "linear"
```

<AnimationDemo name="fade" title="Fade">
  A client fades in and out, followed by a popup using the same entrance and exit style.
</AnimationDemo>

Or from the theme for every client:

```lua
theme.animation_appear = "grow"
theme.animation_appear_duration = 0.2
theme.animation_tag_duration = 0.15
theme.animation_focus_duration = 0.1
```

A number in `c.animation` is a duration for that trigger. To ease one client's focus border over 0.3 seconds, reassign its policy:

```lua
local policy = c.animation or {}
policy.focus = 0.3
c.animation = policy
```

Tag transitions default to `grow`. Override the effect with `c.animation.tag` or `theme.animation_tag`. On close and tag exit, SomeWM retains a snapshot of client content and shadow until the animation finishes.

<AnimationDemo name="grow-shrink" title="Grow and shrink">
  Growing entrances and shrinking exits on clients, tag changes and a popup, shown with different durations.
</AnimationDemo>

### Scale

<AnimationComparison />

`scale` transforms the client content, border and titlebars together. Its directional variants keep the named edge's midpoint fixed. Layout and configure sizes stay unchanged, so neighbors stay in place and clients need not redraw. Pointer events follow the scaled image, including `mouse::enter`.

```lua
ruled.client.append_rule {
    rule = { class = "mpv" },
    properties = { animation = { appear = "scale_top", disappear = "scale_top" } },
}
```

During a transition, `somewm-client clay tree` reports both layout and display geometry. In `scale 0.715333 anchor top presented 29,32 146x161 box 0,32 204x225`, `presented` is the scaled image and `box` is the layout slot.

A popup can scale and fade in together and scale out from its bottom edge:

```lua
local popup = awful.popup {
    visible = false,
    widget = wibox.widget.textbox("hello"),
    placement = awful.placement.centered,
    animation = { visible = { duration = 1, enter = { "scale", "fade" }, exit = "scale_bottom" } },
}
popup.visible = true
```

The dump reports both `fade_alpha` and `scale`. They complete together. `grow` and `scale` conflict, so only the first effect is used.

## Wiboxes and popups

A wibox or `awful.popup` uses `animation.visible` for its frame transition. With entrance and exit effects, it animates visibility:

```lua
local popup = awful.popup {
    visible = false,
    widget = require("wibox").widget.textbox("hello"),
    animation = { visible = { duration = 0.2, enter = "fade", exit = "fade" } },
}
popup.visible = true
```

`enter` and `exit` take the same words and lists as a client. Setting `visible` then eases the box in or out. A wibox leaving the screen keeps its box and border for the duration, and its shadow goes on the first frame.

<AnimationDemo name="slides" title="Directional slides">
  A popup enters and exits using `slide_left`, `slide_right`, `slide_up` and `slide_down`.
</AnimationDemo>

The same policy animates frame changes while the popup stays visible. Select the fields to interpolate, then assign a new target:

```lua
popup.animation = {
    visible = { duration = 0.3, properties = { "width" } },
}
popup.maximum_width = 300
```

`maximum_width` is a limit, not a forced size. The contents must request that much width. See the [complete selector list](../reference/animation.md#transition-property-selectors).

### Animate a viewport

Keep the contents at a fixed size and animate the frame that clips them. This lets a panel open without reflowing its text or moving its buttons. The border follows the visible frame.

Add this after loading your theme in `rc.lua`, or in a module required from there. Left-click the panel to toggle its width; right-click to hide it.

```lua
local awful = require("awful")
local wibox = require("wibox")
local shape = require("gears.shape")

local s = awful.screen.focused()
local area = s.workarea
local contents = wibox.container.background(
    wibox.widget.textbox("The contents keep their full width"), "#282828")
contents.fg = "#ffffff"

local panel = awful.popup {
    screen = s, x = area.x + 24, y = area.y + 24,
    visible = true, ontop = true, shadow = false,
    bg = "#00000000", border_color = "#ffffff", border_width = 2,
    maximum_width = 60,
    widget = wibox.container.constraint(contents, "exact", 300, 100),
    animation = {
        visible = { duration = 0.3, properties = { "width" } },
    },
}
panel.shape = shape.transform(shape.rounded_rect)

local expanded = false
panel:buttons {
    awful.button({}, 1, function()
        expanded = not expanded
        panel.maximum_width = expanded and 300 or 60
    end),
    awful.button({}, 3, function() panel.visible = false end),
}
```

The exact constraint keeps the contents at 300 × 100. The popup limits the visible width to 60 or 300. SomeWM interpolates between those targets; no Lua timer is needed.

The transparent popup puts the fill on the fixed-size child. Assigning the transformed shape after construction keeps clipping on the animated frame's path. A plain `shape.rounded_rect` uses an optimised radius representation whose child clipping can jump to the target width during closing. The transformed shape avoids that jump. Assign it after construction because the constructor does not accept this callable shape table.

## Widgets

Set `widget.animation` to a table of properties and durations in seconds:

```lua
local box = wibox.container.background()
box.animation = { bg = 0.3 }
box.bg = "#ff0000"       -- eases over 0.3 s once the box has been drawn
```

A widget's first frame never animates, so changes ease only after the widget has been drawn with `animation` set. Animatable properties include `bg`, `border_color`, and `border_width` on `wibox.container.background`, `value` on `progressbar`/`slider`, and `forced_width`/`forced_height` (see [Widget animation properties](../reference/animation.md#widgets) for the full list and limits).

For a single one-off change:

```lua
box:animate { bg = "#ff0000", duration = 0.3 }
```

It sets each named property and eases it once, leaving any persistent `.animation` policy unchanged (when animation is disabled, the values still apply immediately).

<AnimationDemo name="widgets" title="Widget timing and pulse">
  Three widgets change size and color at different speeds. The heart then grows and shrinks twice to make a gentle pulse.
</AnimationDemo>

## Updating a policy

Clients, wiboxes, popups and widgets copy `.animation` on assignment and access. Edit a copy and assign it back to apply changes:

```lua
local policy = box.animation or {}
policy.bg = 0.5
box.animation = policy
```

Assigning an edited policy notifies `property::animation` observers and schedules the update. Editing the original table or a returned copy alone leaves the stored policy unchanged.

## Disabling animation

Assign `.animation = false` to disable an object and its descendants, including a client's titlebar widgets. This overrides descendant policies. Assign `nil` to remove the override. Theme defaults and descendant policies then apply, unless an ancestor still disables them.

Disable all transitions with:

```lua
local anim = require("somewm.animation")
anim.enabled = false
-- Or override the desktop reduced-motion setting (nil resumes following):
anim.reduced_motion = true
```

Active transitions finish on the next rendered frame and still emit `animation::start` and `animation::end`. Re-enabling applies only to future changes. See [Validation and runtime limits](../reference/animation.md#validation-and-limits) for the per-output transition budget and `mousegrabber` rules, and [Clients and layouts in the same tree](../concepts/clients-in-the-tree.md) for the geometry these transitions animate.
