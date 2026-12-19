---
title: "Defer startup with request::rules"
description: Register startup rules from modules and control their order
---

# Defer startup with request::rules

Split client and notification rules across separate Lua modules by connecting to `request::rules` instead of calling `append_rule()` at the top level of each module. Top-level calls run as soon as a file is required (often before your default rules, theme, or tags are ready), whereas `request::rules` waits until `rc.lua` finishes loading all modules and startup reaches the rule-registration phase. Require each rule module from `rc.lua` so its handler is connected before startup reaches that stage.

## The pattern

Save this as `~/.config/somewm/rules/browser.lua`:

```lua
local ruled = require("ruled")
ruled.client.connect_signal("request::rules", function()
    ruled.client.append_rule {
        rule = { class = "^firefox$" },
        properties = { tag = "web" },
    }
end)
```

Then load it from `rc.lua`:

```lua
require("rules.browser")
```

The `web` tag must exist when a client matches. Check the application's actual class with `somewm-client client list`.

## For notifications

Register notification rules the same way:

```lua
local ruled = require("ruled")
ruled.notification.connect_signal("request::rules", function()
    ruled.notification.append_rule {
        rule = { app_name = "^Spotify$" },
        properties = { ignore = true },
    }
end)
```

These are separate startup events. `ruled.client` requests rules during `client.scanning`, before existing clients are managed. `ruled.notification` requests them on `awesome`'s `startup` signal. Connecting after the relevant event does not replay it.

## Multiple handlers compose

Multiple modules can connect to `request::rules`, and later matching rules override earlier values for the same property. Require base default modules before override modules, or append order-sensitive rules inside one handler.

## Add rules at runtime

For a module loaded after startup, append directly instead of waiting for `request::rules`:

```lua
local ruled = require("ruled")
ruled.client.append_rule {
    id = "chat-placement",
    rule = { class = "^Slack$" },
    properties = { tag = "chat" },
}
```

This affects clients managed afterward. It does not move existing windows. If a setting can change repeatedly, remove its previous rule with `ruled.client.remove_rule("chat-placement")` before appending a replacement.

## See also

- [Client Rules](client-rules.md)
- [Notifications](notifications.md)
- [Startup Ordering](../concepts/signals.md#startup-order)
