---
title: Mods that depend on other mods
description: How one Zone Kit mod builds on another: the .uplugin dependency, referencing another mod's config entries, the load order, and the packaged game's fatal error when a dependency is missing, with the way round it.
order: 20
status: draft
updated: 2026-12-09
game: 2.1.0
---

A mod can build on another: a weapon pack on a framework of shared parts, a patch on a big overhaul. This page is how that works, from building a framework mod and a weapon mod on it.

## Declaring the dependency

The dependent mod names the other in its `.uplugin`:

```json
"Plugins": [
  { "Name": "OtherMod", "Enabled": true, "Activate": true }
]
```

`Activate` matters: without it, selecting the dependent mod registers the other but does not activate it, so its content and config are not loaded. The plugin reader takes only `Name`, `Enabled` and `Activate` (there is no `Optional`), and `Activate` is false unless given.

With both set, selecting the dependent mod in the editor activates the other too.

## Referencing another mod's config entries

A mod's own config files (`ModGameData`) are loaded after all the game's data and patches, one mod after another. To base an entry on an entry of another mod, name the file by its mod:

```
MyPart : struct.begin {refurl=@OtherMod/ItemPrototypes.cfg;refkey=OtherTemplate}
```

- The `@OtherMod/...` path reads that mod's file directly, so it works whatever order the two mods load in.
- **A bare `{refkey=OtherTemplate}` does not work across mods**: the entry comes out empty (errors `EnsureNoEntryChildNotExist ... SID '<part>'`), and spawning such an item overflowed the stack and closed the editor.
- Do not use `refurl` in `GameData` patch files; see [Loading and patching](/config/loading-and-patching).

## The packaged game's load order trap

**A missing dependency at startup is fatal in the packaged game.** The game mounts subscribed Steam Workshop mods one by one, in the order Steam lists them: newest Workshop item first. If the dependent mod's item is newer than the one it depends on, it activates first, finds `unknown dependency 'OtherMod' [NotFound]`, and the game closes with `Fatal world leaks detected`. It worked on some starts and crashed on others for us, depending on the list order.

Config references are safe either way: each mod's config is parsed when the world loads, after all mods are active. It is only the `.uplugin` dependency that fails.

**The way round it**: ship the dependent mod with the dependency **disabled** (`"Enabled": false`): the packaged game then skips it ("Skipping adding dependency") and loads both mods in any order. But a mod cannot be cooked that way: with the dependency disabled, the cook does not activate the other mod, its `refurl`s are "not active", and the cook fails. So:

1. Keep `"Enabled": true` in the source and package as usual.
2. After packaging, change `"Enabled": true` to `false` inside the `"Plugins"` list of the `.uplugin` that sits in the staged NewContent `.pak`, and rebuild that `.pak` with the same `UnrealPak` command the packager used (it is in the editor log's `UATHelper` lines and the automation tool's `PakCommands.txt`). Only that `.pak` changes; the cooked containers stay as they are.
3. Upload the staged folder as it is.

We checked the result in the packaged game: the dependent mod, uploaded as the newer item, activated before the framework with no error.

Also list the other mod as a required item on its Workshop page, so Steam downloads it, and let Steam finish downloading before starting the game.

## Where this page comes from

Our own framework and weapon mods, November 2026: the editor behaviour in play mode, the crash and the fix in the packaged game from Steam Workshop.
