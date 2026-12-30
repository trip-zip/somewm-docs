---
title: FAQ
description: Short answers on what SomeWM is, config location and reload, restart, AwesomeWM configs and libraries, the systray, screenshots and missing widgets.
---

# FAQ

## What is SomeWM?

A Wayland compositor built on wlroots using AwesomeWM's Lua configuration model. The 1.4 line mirrors AwesomeWM master; 2.x retains the Lua configuration model while evolving its APIs independently ([AwesomeWM compatibility](concepts/awesomewm-compat.md)).

## Why the name?

If Awesome is great, Some is adequate.

## Is it ready for daily use?

SomeWM is in active development. The 1.4 line tracks AwesomeWM compatibility. The rolling 2.x line (currently 2.2) uses Clay layout and SomeWM's GLES2 renderer. Check the [compatibility reference](reference/deviations.md) for current platform differences and limits.

## Where is the config?

SomeWM checks `~/.config/somewm/rc.lua`, then `~/.config/awesome/rc.lua`, then the installed system defaults ([Launch](getting-started/first-launch.md#configuration)).

## How does reloading work?

Press **Mod4+Ctrl+r** (or run `somewm-client reload`) to call `awesome.restart()`. Unlike X11's exec-self restart, this rebuilds the Lua runtime in-process so all open applications stay alive.

What resets vs. stays on reload:
- **Preserved:** Open application windows and compositor process state.
- **Reset:** Lua globals, timers, signals, and widgets. `rc.lua` runs from the top with `awesome.startup == true`, so guard autostarted services against duplicates ([Start applications at login](guides/autostart.md)).
- **Not reloaded:** A newly installed `somewm` binary still requires logging out and starting a new session.

## Does my AwesomeWM config work?

Usually, after removing X11 tools and the deprecated APIs dropped in 2.0. Run `somewm --check rc.lua` to catch both ([Migrating from AwesomeWM](getting-started/migrating.md)).

## Do AwesomeWM widget libraries like bling work?

Libraries that use current APIs and do not implement custom Cairo `draw`/`fit`/`layout` callbacks work. Any widget defining its own `draw` method is left out of the tree with a warning and needs porting ([Upgrading from 2.0 to 2.1](getting-started/upgrading-from-2.0.md#what-you-will-see)). Removed APIs are listed in [Migrating](getting-started/migrating.md#deprecated-apis-removed-in-somewm-20).

## Why do `xdotool`, `xrandr`, and `xprop` do nothing?

They are X11 tools. See [Wayland vs X11](concepts/wayland-vs-x11.md) and [Migrating](getting-started/migrating.md#x11-tools-and-their-replacements) for Wayland and Lua equivalents.

## Does the systray work?

Yes, through StatusNotifierItem (SNI) over D-Bus. XEmbed-only apps do not display an icon.

## How do I take screenshots or share my screen?

For screenshots, use `awful.screenshot`, `somewm-client screenshot`, or `grim` and `slurp` ([Take screenshots](guides/screenshots.md)). For screen sharing in browsers or OBS, install `xdg-desktop-portal-wlr` and PipeWire ([Screen sharing and portals](guides/autostart.md#screen-sharing-and-portals)).

## Does multi-monitor work?

Yes. Each physical output gets a `screen` with its own tags, bar, and independent output scale ([Set up multiple monitors](guides/multi-monitor.md)).

## Why is a widget missing or unstyled?

- **Missing:** Check the log for `wibox.clay: <class> ... is left out of the tree`, then run `somewm-client clay tree` to inspect what was drawn ([Reading the tree](concepts/reading-the-tree.md)).
- **Unstyled:** Its module was required before `beautiful.init()` ([Troubleshooting](troubleshooting.md#widget-shows-no-theming-unstyled-wrong-font)).

## SomeWM will not start

See [Troubleshooting](troubleshooting.md).
