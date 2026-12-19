---
title: awful
description: Window management, keybindings, layouts, and client rules
---

# awful

`awful` provides client and tag operations, layouts, input bindings, and application launching.

**Upstream documentation:** The `awful` library spans multiple sections in the AwesomeWM docs:
- [input_handling](https://awesomewm.org/apidoc/input_handling/awful.key.html) - keybindings, mouse bindings
- [libraries](https://awesomewm.org/apidoc/libraries/awful.spawn.html) - spawn, layout, completion
- [core_components](https://awesomewm.org/apidoc/core_components/screen.html) - screen, client, tag

## Key modules

| Module | Purpose |
|--------|---------|
| [`awful.key`](https://awesomewm.org/apidoc/input_handling/awful.key.html) | Define keyboard shortcuts (upstream) |
| [`awful.button`](https://awesomewm.org/apidoc/input_handling/awful.button.html) | Define mouse bindings (upstream) |
| `ruled.client` | [Client rules](../../guides/client-rules.md). Replaces the removed `awful.rules` module |
| [`awful.layout`](./layout.md) | Tiling layouts |
| [`awful.wibar`](../wibox/wibar.md) | Screen-edge bars |
| [`awful.tag`](https://awesomewm.org/apidoc/core_components/tag.html) | Tag (workspace) management (upstream) |
| [`awful.client`](https://awesomewm.org/apidoc/core_components/client.html) | Client (window) operations (upstream) |
| [`awful.screen`](../screen.md) | Screen management (see also [upstream `screen`](https://awesomewm.org/apidoc/core_components/screen.html)) |
| [`awful.spawn`](https://awesomewm.org/apidoc/libraries/awful.spawn.html) | Launch applications (upstream) |
| [`awful.placement`](https://awesomewm.org/apidoc/libraries/awful.placement.html) | Window and popup placement (upstream) |
| [`awful.popup`](https://awesomewm.org/apidoc/popups_and_bars/awful.popup.html) | Auto-sized popup windows (upstream) |
| [`awful.titlebar`](https://awesomewm.org/apidoc/popups_and_bars/awful.titlebar.html) | Window titlebars (upstream) |
| [`awful.wallpaper`](https://awesomewm.org/apidoc/popups_and_bars/awful.wallpaper.html) | Desktop wallpapers (upstream) |
| [`awful.prompt`](https://awesomewm.org/apidoc/libraries/awful.prompt.html) | Input prompts (upstream) |
| [`awful.menu`](https://awesomewm.org/apidoc/popups_and_bars/awful.menu.html) | Context menus (upstream) |
| [`awful.screenshot`](./screenshot.md) | Screenshot capture and interactive snipping |

## SomeWM extensions

| Module | Description |
|--------|-------------|
| [`awful.accessibility`](./accessibility.md) | Pointer location with rings, magnification and shake activation |
| [`awful.input`](./input.md) | Runtime input device configuration (pointer, keyboard) |
| [`awful.layout.suit.carousel`](./carousel.md) | Horizontal and vertical scrollable tiling |

## Behavioral notes

Legacy aliases and functional helpers removed in 2.0 remain unavailable. Use the [replacement list](../../getting-started/migrating.md#deprecated-apis-removed-in-somewm-20) when porting older configs. See [deviations](../deviations.md) for platform differences.
