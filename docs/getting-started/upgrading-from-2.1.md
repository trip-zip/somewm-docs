---
title: Upgrade from 2.1 to 2.2
description: Check renderer, protocol, input, install-path, and window-corner changes when upgrading from SomeWM 2.1 to 2.2.
---

# Upgrade from 2.1 to 2.2

Existing 2.1 `rc.lua` configs keep running in 2.2. Review the seven changes below and run `somewm --check`.

From 1.4 or 2.0: read [Upgrade from 1.4 to 2.0](upgrading-from-1.4.md) and [Upgrade from 2.0 to 2.1](upgrading-from-2.0.md) first.

## 1. GLES2-only renderer and automatic `llvmpipe` fallback

SomeWM renders exclusively with GLES2 and removes `WLR_RENDERER=pixman`.

- Non-GLES2 `WLR_RENDERER` values (`pixman`, `vulkan`) log a warning and are ignored.
- Without a usable DRM render node or 3D driver, SomeWM falls back automatically to Mesa `llvmpipe` with a warning.
- Set `WLR_RENDERER_FORCE_SOFTWARE=1` to force software GLES2 explicitly (replaces `WLR_RENDERER=gles2 LIBGL_ALWAYS_SOFTWARE=1`).
- Explicit `WLR_RENDER_DRM_DEVICE` selection is strict: startup fails instead of falling back to `llvmpipe` if the node cannot be opened, is not a render node, or fails GLES2 init.
- Hardware `gpureset()` does not fall back mid-session to `llvmpipe`.
- Software GLES2 requires Mesa `llvmpipe`, plus `/dev/udmabuf` (or a DRM device) for headless/nested buffers.

Remove `WLR_RENDERER=pixman` and `LIBGL_ALWAYS_SOFTWARE=1` from launchers and scripts.

## 2. `linux-drm-syncobj` is not advertised

`wp_linux_drm_syncobj_manager_v1` is not advertised in 2.2. Clients use implicit sync, and the compositor waits for GPU completion before each commit.

## 3. Fullscreen direct scanout is absent

Fullscreen windows go through the compositor's GLES2 pass rather than direct scanout in 2.2.

## 4. Strict root button modifiers

Root button bindings match modifiers strictly, like client and wibox bindings. `awful.button({}, ...)` no longer fires while a modifier is held. Use `{"Any"}` to ignore held modifiers:

```lua
root.buttons {
    awful.button({ "Any" }, 1, function() end),
}
```

## 5. Systemd user unit install path

`make install` installs `somewm.service` and `somewm-shutdown.target` under `<prefix>/lib/systemd/user/` (`/usr/local/lib/systemd/user/` by default) instead of `/usr/lib/systemd/user/`. Delete old copies after upgrading:

```bash
sudo rm -f /usr/lib/systemd/user/somewm.service /usr/lib/systemd/user/somewm-shutdown.target
systemctl --user daemon-reload
```

## 6. `somewm --check` exit codes

`somewm --check` follows required modules (including dynamic `require(... .. "name")`) and reports removed or changed APIs with replacements and docs links.

| Exit code | Meaning |
| --- | --- |
| `0` | No findings at or above `--check-level` (default `warning`) |
| `1` | Warning (or info when `--check-level=info`) at or above threshold |
| `2` | Critical findings, including syntax errors and removed APIs |

Check CI scripts or reload hooks that expected `0` on removed-API warnings.

## 7. Outer-frame `client.shape` and inner `client.content_radius`

Numeric `client.shape` rounds and clips the whole frame (border, titlebars, and content). Use `client.content_radius` and optional `client.content_background_color` to round content independently inside the frame. Titlebars default to `corner_padding = true`. Pass `corner_padding = false` to `awful.titlebar` to keep widgets at the edges.

See [Client corners](../reference/client-corners.md) and [Round client corners](../guides/rounded-corners.md).

## Verify after upgrading

```bash
somewm --check ~/.config/somewm/rc.lua
```

Check `journalctl --user -u somewm.service -f` (or terminal stderr) in a fresh session. Lua reload does not replace the running compositor binary.
