---
title: Native code
description: Why a Zone Kit mod cannot carry C++, what the kit holds and does not, how native mods for the game are made and shipped instead, and how a Blueprint mod can work with one.
order: 40
status: draft
updated: 2026-12-09
game: 2.1.0
---

Blueprints cannot do everything: no Blueprint call buys or installs an upgrade, or changes a weapon's parts ([Interface](/interface#what-a-blueprint-can-reach)). Modders then ask about C++. This page is what we found.

## The kit has no C++

- The editor is one prebuilt program, `Stalker2ModEditor-Win64-Shipping.exe`, about 431 MB, with no engine or game modules beside it.
- `Stalker2/Source` holds only the build target file, no modules or headers. The engine's build tools are present, but no game source to build against.
- A mod's `.uplugin` has no `Modules` list, and the kit gives no way to compile or load one.
- GSC's own modding guide for the kit does not mention C++.

So a Zone Kit mod, the kind uploaded to Steam Workshop or mod.io, is content only: assets, Blueprints and config.

## Where native mods come from

The community's native mods for the game use **UE4SS**, a scripting system injected into the game with a proxy DLL. It runs Lua and C++ mods and is distributed outside the game's mod platforms, mostly on Nexus Mods. A version for game update 2.1 exists.

- **mod.io** can block or flag executable files in uploads (it scans them). Whether this game's settings allow them is not known.
- **Xbox** players get mods from the game's mod browser since update 1.5, and native code cannot run there.

The same proxy DLL route works in the Zone Kit editor: its import list includes `dwmapi.dll`, `VERSION.dll` and `WINMM.dll`, so a DLL of one of those names beside the editor loads with it. The editor and the game are different builds, so addresses differ between them.

## Working with a native add-on

The usual design: make the mod work without native code, so it runs everywhere, and put native features in an **optional** add-on that the Blueprint side detects and uses when it is installed. The Blueprint calls a stub function or event of its own, and the native add-on hooks it.

## Where this page comes from

The kit's files, read on disk; the editor's import table; GSC's guide; and public information on UE4SS and mod.io, read in November 2026.
