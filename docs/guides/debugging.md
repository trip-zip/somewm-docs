---
title: Debug your config
description: Find and fix errors in your Lua configuration
---

# Debug your config

Check the config, reproduce the error in a nested compositor, then inspect its log and runtime state.

## Check before loading

```bash
somewm --check ~/.config/somewm/rc.lua
```

The checker parses Lua, follows required modules (including dynamic `require(... .. "name")`), and scans for removed or changed APIs and compatibility problems, printing replacements and docs links. It does not execute the config, so passing does not prove runtime widgets or callbacks work.

The default exit threshold is `warning`. To return a nonzero status only for critical findings:

```bash
somewm --check ~/.config/somewm/rc.lua --check-level=critical
```

| Exit code | Meaning |
| --- | --- |
| `0` | No findings at or above `--check-level` |
| `1` | Warning (or info when `--check-level=info`) at or above threshold |
| `2` | Critical findings, including syntax errors and removed APIs |

## Reproduce a crash in isolation

```bash
somewm-client test start --name debug --config ~/.config/somewm/rc.lua
somewm-client test logs --name debug -f
```

Use [test mode](testing-with-nested-compositor.md) to keep a compositor crash separate from your desktop. The test config still runs as your user and can modify your files.

## Read error notifications

The default config uses `naughty` to display errors. Start with the file, line number and traceback. If configuration fails before notifications are available, inspect the compositor's terminal output or test log.

## Common Lua mistakes

<span id="the-usual-mistakes" />

| Error or symptom | Check |
| --- | --- |
| `'}' expected` near a table entry | Missing comma or closing brace |
| `module '…' not found` | Module spelling, file location and Lua search path |
| `attempt to index a nil value` | The object exists and the module was required |
| `attempt to call a nil value` | Function spelling and availability in 2.1 |
| Theme values unexpectedly `nil` | `beautiful.init()` ran before the widget module copied those values |

For a file at `~/.config/somewm/widgets/clock.lua`, use:

```lua
local clock = require("widgets.clock")
```

Check `client.focus` before reading a focused window's properties because focus can be `nil`.

## Use log levels

<span id="log-levels" />

Start a separate instance to change logging flags:

```bash
somewm --verbose 2>&1 | tee somewm.log
somewm -d 2>&1 | tee somewm-debug.log
```

No flag uses error logging. `--verbose` adds informational messages, and `-d` enables debug logging, including wlroots output. To change the level in a running instance:

```lua
awesome.log_level = "debug"
```

Other accepted values are `"error"` and `"info"`.

## Debug from Lua

<span id="from-lua" />

Print values to the compositor log:

```lua
local gears = require("gears")
print("Tag count: " .. #root.tags())
gears.debug.dump({ focused = client.focus and client.focus.name })
```

For a temporary error logger:

```lua
awesome.connect_signal("debug::error", function(err)
    print("Lua error: " .. tostring(err))
end)
```

Remove temporary handlers when finished. Adding another notification handler alongside the default one can produce duplicate alerts.

## Inspect at runtime

<span id="the-running-compositor" />

```bash
somewm-client client info focused
somewm-client tag list
somewm-client screen focused
somewm-client clay tree
somewm-client eval "screen.primary.inspector = true"
somewm-client eval "return type(require('beautiful'))"
somewm-client eval "return client.focus and client.focus.name or 'none'"
```

Use `somewm-client clay tree` or `screen.primary.inspector = true` to diagnose missing or mis-sized widgets (see [Reading the tree](../concepts/reading-the-tree.md)). `eval` accepts one line, and `rc.lua` locals are not in scope, so require modules explicitly. See [CLI Control](cli-control.md) for reply formatting and scripting.

## Safe reload workflow

1. Edit the config and run `somewm --check`.
2. Load it in the test instance with `somewm-client test reload --name debug`.
3. Exercise the changed widget, rule or binding and read the log.
4. Reload your desktop with `somewm-client reload` (which checks the config first) or **Mod4+Ctrl+r** after the test succeeds.

Reload rebuilds the Lua state. Do not rely on it to keep the old configuration if the new one fails. The config loader may try fallback configurations, so a changed wallpaper or missing custom bindings can indicate fallback.

### Bisecting errors

<span id="narrowing-it-down" />

Temporarily disable half the relevant code, reload the test instance and repeat with the half containing the failure. Keep required imports and initialization in place. If the config is version-controlled, use the [test-mode bisect workflow](testing-with-nested-compositor.md#bisect).

## See also

- [Troubleshooting](../troubleshooting.md)
- [Migrating from AwesomeWM](../getting-started/migrating.md)
- [CLI Control](cli-control.md)
- [FAQ](../faq.md)
