---
title: Control SomeWM from the command line
description: Control SomeWM from the command line with somewm-client
---

import SomewmOnly from '@site/src/components/SomewmOnly'

# Control SomeWM from the command line <SomewmOnly />

Run `somewm-client` inside your SomeWM session to inspect or change compositor state. To keep experiments separate from your desktop, use a [nested instance](testing-with-nested-compositor.md).

## Basic usage

```bash
somewm-client ping
somewm-client --help
somewm-client commands
```

`ping` returns `PONG`. `commands` lists the commands registered by the running compositor. Use `somewm-client <command> --help` for subcommands and options, or `somewm-client --help-all` for the full reference. See the [command reference](../reference/somewm-client.md) for arguments.

## Window (client) management

```bash
somewm-client client list
somewm-client client info focused
somewm-client client focus 1
```

Replace `1` with an ID from `client list`. IDs are unique within a compositor session and exposed in Lua as `c.id`. Do not use `c.window`, which is an X11 ID and is zero for native Wayland clients.

To request that the focused application close:

```bash
somewm-client client close focused
```

### Window properties

A target alone reads a property. Add `true`/`1` or `false`/`0` to set it:

```bash
somewm-client client floating focused
somewm-client client floating focused true
somewm-client client fullscreen focused false
somewm-client client maximized focused true
somewm-client client minimized focused false
somewm-client client ontop focused true
```

The same form applies to properties such as `sticky`, `hidden`, `urgent`, `above` and `below`. There is no `toggle` value. Use Lua for a toggle:

```bash
somewm-client eval "local c = client.focus if c then c.floating = not c.floating end"
```

## Tag management

```bash
somewm-client tag list
somewm-client tag view 3
somewm-client tag toggle 2
somewm-client client movetotag 2
```

Tag commands take indices on the focused screen, not names. Use `tag list` to find the index. `client movetotag` moves the focused client unless given a client ID.

## Screen management

```bash
somewm-client screen list
somewm-client screen scale
somewm-client screen scale 1 1.5
```

Use two arguments when setting scale to avoid ambiguity. See [fractional scaling](fractional-scaling.md).

## Input, screenshots, and session commands

```bash
somewm-client input tap_to_click 1
somewm-client input xkb_layout us
somewm-client screenshot interactive ~/Pictures/region.png
somewm-client lock
somewm-client dpms on
```

Omit the value on `input` commands to query a setting (runtime changes are not saved to `rc.lua`), pass absolute paths to `screenshot`, and initialize [lockscreen](lockscreen.md) before running `lock`. See the [somewm-client reference](../reference/somewm-client.md) for the full list of input, screenshot, idle, DPMS, and event-subscription commands.

## Lua evaluation

<span id="eval" />

Use `eval` for state or operations without a dedicated command:

```bash
somewm-client eval "return 1 + 1"
somewm-client eval "return awesome.startup_errors"
somewm-client eval "return require('awful').screen.focused().index"
```

`eval` accepts one line. Newlines split protocol commands, so keep the Lua argument on one line or use `dofile()` with an absolute script path. Lua does not require statement separators in the examples above.

C API globals such as `client`, `screen`, `awesome` and `root` are available. Locals from `rc.lua`, including its library imports, are not. Require modules explicitly.

### Eval for scripting

Replies start with an `OK` line and end with a blank line. Extract the payload before comparing it:

```bash
#!/bin/sh
current=$(somewm-client input xkb_layout | sed -n '2p')
if [ "$current" = us ]; then
    somewm-client input xkb_layout de
else
    somewm-client input xkb_layout us
fi
```

For cycling within a configured group list, see [Switch keyboard layouts](keyboard-layouts.md).

## Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Successful command |
| `1` | Invalid arguments or an `ERROR` reply |
| `2` | Could not connect to the compositor socket |

Use `assert()` to fail an evaluation. Returning `false` is still success.

## Scripting examples

<span id="scripts" />

### Rofi window switcher

With a working Rofi installation:

```bash
#!/bin/sh
windows=$(somewm-client client list | grep '^id=')
selected=$(printf '%s\n' "$windows" | rofi -dmenu -p Window)
if [ -n "$selected" ]; then
    id=$(printf '%s\n' "$selected" | sed 's/^id=\([0-9]*\).*/\1/')
    somewm-client client focus "$id"
fi
```

### Focus or launch

Save this as an executable `focus-or-launch.sh`. Pass the exact class from `client list`, followed by the executable and its arguments:

```bash
#!/bin/sh
class=$1
shift
window_id=$(somewm-client client list \
    | grep -F "class=\"$class\"" \
    | sed -n '1s/^id=\([0-9]*\).*/\1/p')
if [ -n "$window_id" ]; then
    somewm-client client focus "$window_id"
else
    "$@" &
fi
```

Example: `./focus-or-launch.sh firefox firefox`. The list format is intended for inspection and simple scripts. A title containing text that resembles a class field can confuse this text filter. For more complex matching, use a Lua client matcher.

## Troubleshooting

<span id="errors" />

### Connection failed

Check that SomeWM is running and you are the same user. `SOMEWM_SOCKET` must be unset or point to the intended instance. Test mode uses its own socket, so use `test eval --name NAME` for a named test instance.

### Command not found

Run `somewm-client commands` to check the name. Two-word commands appear with dots, such as `client.list`.

### Eval syntax errors

Check that the Lua argument is one line and that shell quoting preserves it. For errors about a nil focused client, guard the lookup:

```bash
somewm-client eval "return client.focus and client.focus.name or 'none'"
```

## See also

- [Command Reference](../reference/somewm-client.md)
- [Input Reference](../reference/awful/input.md)
- [Fractional Scaling](fractional-scaling.md)
