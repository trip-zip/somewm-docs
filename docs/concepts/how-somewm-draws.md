---
title: How SomeWM draws
description: How widget properties become sizes, positions and pixels on the screen.
---

# How SomeWM draws

SomeWM uses [Clay](https://github.com/nicbarker/clay) (a C layout library) to calculate sizes and positions from widget and client descriptions, and its renderer draws the resulting tree. Changing a textbox's text can therefore resize its containers and move neighboring widgets.

This also applies to wibars, popups, notifications and window frames. Applications draw their own [client content](./object-model.md#client). SomeWM places that content, titlebars and borders on the screen.

## How sizes and positions are calculated {#what-computing-layout-means}

The objects in a configuration form a tree: a bar contains layouts, layouts contain widgets, and containers wrap other widgets. Each parent supplies rules for placing its children. A horizontal layout puts them side by side. A margin container reserves padding around its child.

The built-in widgets convert their properties into *declarations*, tables describing content and sizing rules. The function doing this is called a *describer*. Clay takes the combined declarations and calculates a rectangle for each element. The docs and the tree dump call those calculated rectangles *solved boxes*.

Four distinct trees participate in a frame:

| Tree | Owned by | Role |
| --- | --- | --- |
| Widget tree | Lua (`rc.lua`, `wibox`) | Nested widgets, containers, and layouts you construct |
| Surface tree | Wayland client | Application-drawn main surface and subsurfaces |
| Clay layout tree | C (`declare.c` / `clay.h`) | Combined per-output geometry declarations solved each pass |
| Render graph | SomeWM (`render.c`, `paint.c`) | Retained nodes, cached textures, and client surfaces drawn with GLES2 |

For example, if a textbox changes from `"9%"` to `"100%"`:

1. The textbox setter requests an update.
2. Its describer supplies the new text and font.
3. Clay measures the text and calculates its size within the parent's constraints. A content-sized parent may grow. A constrained textbox wraps when `ellipsize = "none"`, and is otherwise cut with an ellipsis.
4. SomeWM updates the text and any affected positions on screen.

Client layouts use the same calculation. A wibar reserves space on its edge of the output. The remaining workarea contains the tiled windows. In the tile layout, `tag.master_width_factor` sets the master's share of the available width. Changing that value changes the client rectangles at the next layout pass. See the [client layout example](./clients-in-the-tree.md#see-it).

Custom client layouts using `arrange` can still supply rectangles computed in Lua. The dump labels these sizes `legacy`. Custom widgets need compositions or descriptions instead of the old widget `fit`, `layout` and `draw` callbacks. [How widgets are laid out](./widgets-in-the-tree.md) explains the distinction.

## When an update reaches the screen {#a-defined-stage-in-the-main-loop}

Property changes mark an output as needing an update. SomeWM first delivers queued notifications to Lua, then prepares the updated widget and client descriptions. Clay calculates the output's layout, and SomeWM applies the result before presenting the frame. A clean output skips declaration and layout calculation.

![Queued notifications and Lua declarations feed Clay layout. The resulting drawing commands update the scene before presentation.](/img/architecture/clay-frame-pipeline.svg)

Descriptions can be cached for widgets whose inputs have not changed. When layout is needed, Clay still calculates the complete output tree, not just the changed widget. This lets a change in one widget affect its neighbors.

Changes made during a layout pass request another pass. They do not recursively restart the one in progress. Animations request further frames until they finish. [Signals](./signals.md#dispatch) explains which handlers run immediately and which wait for the main loop.

## Drawing the calculated layout {#the-renderer-consumes-the-solved-result}

Clay produces drawing commands containing positions, sizes, clipping, and drawing order. SomeWM reconciles them into retained nodes in `render.c` and draws every frame with its own GLES2 painter in `paint.c`.

Rectangles, borders, rounded corners, and shadows are drawn in shaders. Text, images, and custom paths use cached raster textures produced with Cairo and Pango. SomeWM does not call a `draw` method on each widget. Changing content, size, output scale, or clipping path can refresh a cached texture.

Hardware GLES2 is used whenever a DRM render node and 3D driver are available. Otherwise SomeWM falls back automatically to software GLES2 (Mesa `llvmpipe`). Set `WLR_RENDERER_FORCE_SOFTWARE=1` to force software rendering explicitly. Clay calculates layout and does not draw pixels or present frames.

## Inspecting the result {#state-layout-and-scene}

An object's properties express what your configuration requested. The tree dump shows the resulting sizes and positions. Its `realized:` section lists render commands, including clipping and configuration markers that do not create scene nodes. These are different views of the same update, useful when a widget has an unexpected size or position.

```bash
somewm-client clay tree
```

<span id="see-it" />

[Reading the tree](./reading-the-tree.md) explains the dump and the interactive inspector. [Scene graph](./scene-graph.md) explains drawing order. SomeWM also uses the calculated rectangles for pointer hit testing and client geometry updates.

## Implementation entry points

The normal update follows these stages:

| Stage | Code |
| --- | --- |
| Deliver queued notifications, emit `refresh`, apply pending object updates | `some_refresh()` in `loop.c` and `some_event_queue_drain()` in `event_queue.c` |
| Emit `clay::declare` and compile pending widget and client descriptions | `lua/wibox/drawable.lua`, `lua/wibox/clay.lua`, `lua/awful/layout/init.lua` |
| Build the output tree and calculate layout | `declare_output_frame()` in `declare.c`, between `Clay_BeginLayout` and `Clay_EndLayout` |
| Publish calculated boxes through `clay::solved` and settle popup and client geometry | `declare.c`, `lua/wibox/drawable.lua` |
| Reconcile render nodes from drawing commands | `render_reconcile()` in `render.c` |
| Paint with GLES2 and present the frame | `paint.c`, `rendermon()` in `monitor.c` |

`loop.c` runs `some_refresh()` before polling and dispatches pending Wayland idle work. Output frame callbacks call `declare_output_frame()` before presenting. A deadline fallback calls the same function if no frame callback arrives.

## What Clay is

Clay is a single-header C layout library, vendored unmodified in `third_party/clay.h` (`third_party/README.clay.md` records its version and checksum). SomeWM re-declares the tree each layout pass while Clay retains element identities, scroll positions, and transitions between passes. See [Reading the tree](./reading-the-tree.md#sizing) for how dump labels (`fit`, `grow`, `fixed`, `percent`, `attach`, `band`, `transition`) map to layout rules.

Configured limits:

| Budget | Value | Where |
| --- | --- | --- |
| elements per output | 65536 | `CLAY_ELEMENTS_MAX`, printed as `elements N/65536` |
| nodes per wibox | 4096 | `WIDGET_NODES_MAX`. A larger wibox shows nothing and warns |
| scroll containers per output | 100 | `WIDGET_SCROLLS_OUTPUT_MAX` |

## What SomeWM adds

- **Size sources.** Each `fixed` or `percent` size is labeled `user`, `theme`, `output`, `protocol`, `legacy`, `transition` or `scroll` ([list](./reading-the-tree.md#where-a-number-comes-from)). The header's `derived` counter is checked by the tests and should be 0. The [dump reference](./reading-the-tree.md#header) explains the counters.
- **Bands.** Everything outside the output's flow floats at a z-index assigned from state: wallpaper -4, normal client 20, pointer 32767 ([table](./scene-graph.md#bands)).
- **Describers.** Every stock `wibox` class has a function that turns its properties into declarations ([what each declares](./widgets-in-the-tree.md)).
