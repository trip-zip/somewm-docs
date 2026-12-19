---
title: AwesomeWM compatibility
description: The compatibility policy for SomeWM 2.1 and how versioned references define supported behavior.
---

# AwesomeWM compatibility

SomeWM maintains two release lines with different compatibility guarantees:

- **1.4** tracks AwesomeWM `master` and aims to run upstream `rc.lua` configs on Wayland with minimal changes. Features from 2.x are backported only when they improve AwesomeWM parity.
- **2.x** keeps the Lua configuration model (`awful`, `wibox`, `ruled`, `naughty`) while evolving its APIs independently, changing arguments, defaults, and signal timing where needed. Treat the versioned SomeWM reference, not upstream AwesomeWM docs, as the contract for 2.x.

<span id="stubs" />

<span id="behavioural-differences" />

<span id="testing-and-reporting" />

## The version defines the contract

The [compatibility reference](../reference/deviations.md) records platform differences and unsupported behavior for this version. Individual API references describe supported properties, methods and signals. Linked AwesomeWM documentation provides background for inherited APIs.

[Upgrade from 2.0 to 2.1](../getting-started/upgrading-from-2.0.md) describes configuration changes between SomeWM releases. [Migrating from AwesomeWM](../getting-started/migrating.md) covers the move from X11 tools and assumptions to Wayland.

[Wayland vs X11](wayland-vs-x11.md) explains protocol differences. [How SomeWM draws](how-somewm-draws.md) explains why clients and widgets share one layout tree.
