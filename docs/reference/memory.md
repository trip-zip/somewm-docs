---
title: Memory statistics
description: The byte counts somewm.memory.stats() returns and what each one measures.
---

import SomewmOnly from '@site/src/components/SomewmOnly'

# Memory statistics <SomewmOnly />

`somewm.memory.stats()` returns the size of the compositor process and the bytes held in the buffers SomeWM allocates itself. Each call returns a new table and runs no garbage collection.

```lua
local m = require("somewm").memory.stats()
print(m.rss_bytes, m.raster_bytes)
```

## Fields

All values are bytes.

| Field | Measures | When absent or zero |
| --- | --- | --- |
| `rss_bytes` | Resident memory of the compositor process. | `nil` when `/proc/self/statm` cannot be read. |
| `lua_bytes` | The Lua heap of the running config, the number `collectgarbage("count") * 1024` reports. | |
| `raster_bytes` | Pixel buffers the renderer holds, summed over outputs. It equals the sum of `raster_bytes` in the [tree dump headers](../concepts/reading-the-tree.md#header). | |
| `arena_bytes` | Memory reserved for layout, one fixed block per output. | |
| `wallpaper_bytes` | The root wallpaper surface, the one `root.wallpaper()` returns. | `0` when none is set. |
| `malloc.used_bytes` | Bytes in use in the C heap, from glibc's `mallinfo2`. | `malloc` is `nil` when the C library has no `mallinfo2`. |
| `malloc.free_bytes` | Bytes the C heap holds but has not handed out. | Same as above. |

## Limits

- The fields overlap and do not add up to `rss_bytes`. The C heap contains the rasters and the root wallpaper. In a build against PUC Lua instead of LuaJIT it also contains the Lua heap.
- `arena_bytes` is reserved address space. Only the part a layout has used is resident.
- `awful.wallpaper` draws through a wibox, which counts in `raster_bytes`. `wallpaper_bytes` covers only the root wallpaper.
- `malloc` covers the C allocations of every library in the process, not only SomeWM's. glibc reports its main arena only, so allocations other threads make in their own arenas are missing. In an AddressSanitizer build both fields read `0`.
- GPU textures, client buffers and driver memory have no field. They show up only in `rss_bytes`, and only when they are resident in the process.

## Compare two reads

The renderer updates `raster_bytes` when it draws a frame. A second read in the same function call returns the old value, so take it from a later callback or a second `eval`.

```lua
local memory = require("somewm").memory
local before = memory.stats()

-- Later, after the action being measured has reached the screen:
local after = memory.stats()
print(string.format("raster %+d  lua %+d  rss %+d",
    after.raster_bytes - before.raster_bytes,
    after.lua_bytes - before.lua_bytes,
    after.rss_bytes - before.rss_bytes))
```

Showing a 300 by 40 wibox with one textbox printed `raster +6528  lua +51096  rss +57344` on a headless 1280x720 output.

## Read it from a shell

[`somewm-client eval`](somewm-client.md#eval-constraints) prints a returned table as its address, so format the fields:

```bash
somewm-client eval 'local m = require("somewm").memory.stats(); return string.format("rss %d lua %d raster %d arena %d wallpaper %d", m.rss_bytes, m.lua_bytes, m.raster_bytes, m.arena_bytes, m.wallpaper_bytes)'
```

```
rss 305287168 lua 10386190 raster 7901652 arena 45813760 wallpaper 3686400
```

## See also

- [Reading the tree](../concepts/reading-the-tree.md#the-realized-list): `raster=` on a node line names the widget that holds the bytes.
