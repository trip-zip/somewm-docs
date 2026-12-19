---
title: Scrollable tiling
description: How carousel sizes columns and scrolls them into view.
---

import SomewmOnly from '@site/src/components/SomewmOnly';

# Scrollable tiling <SomewmOnly />

Carousel arranges clients in columns on a scrollable strip. Each column's `width_fraction` sets its share of the viewport width. [Clay computes the geometry](./clients-in-the-tree.md#a-layout-is-a-tree) and stores the scroll offset, labeled `scroll` in the dump.

| | Master and stack | Carousel |
| --- | --- | --- |
| visible | every client | the columns under the viewport |
| sizing | shares of the workarea | each column its own fraction |
| a new client | the others shrink | a new column. The strip grows |
| navigation | focus moves between visible clients | focus scrolls the viewport |
| `master_count`, `master_width_factor` | used | ignored |

```
                      viewport (screen width)
                     |<---------------------->|
  ┌─────┬───────────┬───────────┬─────┬──────┐
  │ col │   col 2   │   col 3   │ col │ col  │
  │  1  │           │ (focused) │  4  │  5   │
  └─────┴───────────┴───────────┴─────┴──────┘
  |<-- strip (sum of all column widths) ----->|
```

## Columns

Each tag stores ordered columns with `clients` and `width_fraction` fields. Clients in a column split its height equally. New clients get a column after the focused one. Removed clients and empty columns are discarded on the next layout pass.

## Scrolling

When focus moves to an off-screen column, the carousel compares the solved boxes of the column and viewport, computes the target offset for the active [centering mode](../reference/awful/carousel.md#centering-modes), and writes it to Clay's scroll state for the next frame.

| `center_mode` | Scroll behavior |
| --- | --- |
| `on-overflow` (default) | Centers the column only when it is not fully visible. |
| `always` | Centers every focused column, adding edge padding so the first and last columns can center too. |
| `edge` | Scrolls the shortest distance that brings the column fully into view. |
| `never` | Scrolls only when the column is completely off screen. |

The offset is clamped to the strip. With `peek_width` above zero the viewport is padded by `peek_width + useless_gap` on each side, so that many pixels of the neighboring columns show.

A scroll moves every client's box. With `theme.animation_layout_duration` above 0, client frames animate over that duration. At 0, a scroll snaps. There is no carousel-specific setting.

`carousel.vertical` is the same layout turned 90 degrees: columns scroll vertically and a column's clients sit side by side.

[Carousel reference](../reference/awful/carousel.md) has every property and function, and [the tutorial](../tutorials/carousel.md) walks through a first session.
