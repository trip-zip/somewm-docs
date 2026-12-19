---
title: wibox
description: Reference for wibox widgets, containers, layouts, and wibars.
---

# wibox

`wibox` provides the drawable window class plus built-in widgets, containers, and layouts. See [The object model](../../concepts/object-model.md#widget) for the architecture and [common properties, methods, and signals](./common.md) for members inherited from `wibox.widget.base`.

Every widget and container below has a local reference page documenting its properties, methods, signals, and SomeWM differences. Layout classes link to upstream AwesomeWM property lists until dedicated Clay layout pages are added; see [AwesomeWM compatibility](../deviations.md) for SomeWM differences.

The [animation reference](../animation.md) covers frame transitions on wiboxes, popups and wibars, and property animations on their widgets.

## Widgets

Show content: text, an image, a value.

| Class | Shows |
| --- | --- |
| [`wibox.widget.calendar`](./widget/calendar.md) | A month or a year, one cell per day |
| [`wibox.widget.checkbox`](./widget/checkbox.md) | A box that is checked or not |
| [`wibox.widget.graph`](./widget/graph.md) | A bar or line graph of values added over time |
| [`wibox.widget.imagebox`](./widget/imagebox.md) | An image file, SVG or Cairo surface |
| [`wibox.widget.piechart`](./widget/piechart.md) | A pie chart of named values |
| [`wibox.widget.progressbar`](./widget/progressbar.md) | A horizontal bar filled to a value |
| [`wibox.widget.separator`](./widget/separator.md) | A line, or any shape, between other widgets |
| [`wibox.widget.slider`](./widget/slider.md) | A draggable handle on a bar |
| [`wibox.widget.systray`](./widget/systray.md) | The tray icons of running applications |
| [`wibox.widget.textbox`](./widget/textbox.md) | Plain or markup text |
| [`wibox.widget.textclock`](./widget/textclock.md) | The time, as a textbox that updates itself |

The widgets that need the compositor live in `awful.widget`: `taglist`, `tasklist`, `layoutbox`, `layoutlist`, `launcher`, `prompt`, `watch`, `clienticon`, `keyboardlayout`, `button`, `only_on_screen`. Notification parts live in `naughty.widget` and `naughty.list`.

## Containers

Wrap one child and change how it looks or how much room it gets.

| Class | Does |
| --- | --- |
| [`wibox.container.arcchart`](./container/arcchart.md) | Draws one or more values as arcs around the child |
| [`wibox.container.background`](./container/background.md) | Fill, text color, shape and border |
| [`wibox.container.constraint`](./container/constraint.md) | A minimum, maximum or exact size |
| [`wibox.container.margin`](./container/margin.md) | Space around the child, optionally colored |
| [`wibox.container.mirror`](./container/mirror.md) | Flips the child horizontally or vertically |
| [`wibox.container.place`](./container/place.md) | Aligns the child inside the space it gets |
| [`wibox.container.radialprogressbar`](./container/radialprogressbar.md) | A ring filled to a value around the child |
| [`wibox.container.rotate`](./container/rotate.md) | Turns the child by a quarter, half or three quarters |
| [`wibox.container.scroll`](./container/scroll.md) | Scrolls a child that is wider or taller than its box |
| [`wibox.container.tile`](./container/tile.md) | Draws the child once; tiling is not applied in SomeWM |

`wibox.container.border` is gone in SomeWM 2.1. Use `background` with `border_width`, `border_color` and `shape`.

## Layouts

Arrange several children.

| Class | Arranges children |
| --- | --- |
| [`wibox.layout.align`](https://awesomewm.org/apidoc/widget_layouts/wibox.layout.align.html) | In three slots: start, middle, end |
| [`wibox.layout.fixed`](https://awesomewm.org/apidoc/widget_layouts/wibox.layout.fixed.html) | In order, each at its own size |
| [`wibox.layout.flex`](https://awesomewm.org/apidoc/widget_layouts/wibox.layout.flex.html) | In order, all the same size |
| [`wibox.layout.grid`](https://awesomewm.org/apidoc/widget_layouts/wibox.layout.grid.html) | In rows and columns |
| [`wibox.layout.manual`](https://awesomewm.org/apidoc/widget_layouts/wibox.layout.manual.html) | At positions you give |
| `wibox.layout.overflow` | In order, scrolling when they do not fit (see [overflow signals](../signals.md#overflow-layout-signals)) |
| [`wibox.layout.ratio`](https://awesomewm.org/apidoc/widget_layouts/wibox.layout.ratio.html) | In order, each with a share of the space |
| [`wibox.layout.stack`](https://awesomewm.org/apidoc/widget_layouts/wibox.layout.stack.html) | On top of one another |

`align`, `fixed`, `flex`, `overflow` and `ratio` come as `.horizontal` and `.vertical`. `grid` has `.horizontal` and `.vertical` too, naming the direction it grows in.

## The window

| Page | Covers |
| --- | --- |
| [`wibox` (upstream)](https://awesomewm.org/apidoc/popups_and_bars/wibox.html) | Drawable compositor window hosting a widget tree |
| [Wibar properties](./wibar.md) | `awful.wibar`, a wibox on a screen edge |

## Writing a widget tree

Widgets are declared as nested tables. `widget` or `layout` names the class, named fields are its properties, unnamed entries are its children:

```lua
wibox.widget {
    {
        {
            text = "Hello",
            widget = wibox.widget.textbox,
        },
        margins = 8,
        widget = wibox.container.margin,
    },
    bg = "#333333",
    shape = gears.shape.rounded_rect,
    widget = wibox.container.background,
}
```

An `id` on a nested widget lets you reach it later from the root:

```lua
local w = wibox.widget {
    {
        id = "my_text",
        text = "",
        widget = wibox.widget.textbox,
    },
    widget = wibox.container.margin,
}

w:get_children_by_id("my_text")[1].text = "Updated"
```

Custom widgets compose these classes, register a Clay description, or display a Cairo image surface. See [Create or port a custom widget](../../guides/custom-widgets.md). [How widgets are laid out](../../concepts/widgets-in-the-tree.md) explains how a tree becomes sizes and positions.

## Behavioral notes {#behavioral-notes}

SomeWM uses the SNI (StatusNotifierItem) protocol for the system tray instead of X11's XEmbed. See [Wayland vs X11](../../concepts/wayland-vs-x11.md).

A widget class with its own `fit`, `draw` or `layout` method is left out of the tree with a warning. See [Upgrading from 2.0 to 2.1](../../getting-started/upgrading-from-2.0.md).
