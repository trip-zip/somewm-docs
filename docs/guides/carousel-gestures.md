---
title: "Carousel: scroll with gestures"
description: Set up touchpad gesture scrolling for the carousel layout
---

import SomewmOnly from '@site/src/components/SomewmOnly'

# Carousel: scroll with gestures <SomewmOnly />

Register a three-finger touchpad swipe in `rc.lua` (after `local awful = require("awful")`, with `awful.layout.suit.carousel` enabled in `request::default_layouts`) to pan the carousel viewport.

## Enable 3-finger swipe

```lua
local binding = awful.layout.suit.carousel.make_gesture_binding()
```

The binding acts when the focused screen uses the horizontal carousel. Swiping left reveals columns to the right. On release, it centers the column nearest the viewport center and focuses that column's first client.

## Vertical variant

For vertical carousel tags, register the vertical binding too:

```lua
local vertical_binding = awful.layout.suit.carousel.vertical.make_gesture_binding()
```

Each binding checks the active layout, so both can be registered together.

## Adjust animation speed

In your theme, set the layout animation duration in seconds:

```lua
theme.animation_layout_duration = 0.1
```

Use `0` for an immediate snap. This setting also affects other client layout changes. During a swipe, the viewport follows finger movement directly. See [Animation](animation.md).

## Remove a gesture binding

Keep the object returned during registration, then remove it when needed:

```lua
binding:remove()
```

## See also

- [Carousel API](../reference/awful/carousel.md)
- [Centering Modes](carousel-centering.md)
- [Scrollable Tiling](../concepts/scrollable-tiling.md)
