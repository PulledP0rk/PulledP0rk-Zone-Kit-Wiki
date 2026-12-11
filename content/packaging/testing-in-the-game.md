---
title: Testing in the packaged game
description: How to test a mod in the real game: private uploads, unlocking the game's log, telling the game's log from the editor's, reading a crash, and what behaves differently from play mode.
order: 30
status: draft
updated: 2026-12-09
game: 2.1.0
---

Some problems only the packaged game shows ([Before a release](/packaging/release-checks)). This page is how to test there.

## Private test uploads

Upload the mod to Steam Workshop or mod.io as **private** ([Getting Started](/getting-started#play-it-in-the-real-game)), subscribe, and start the game. A private item of its own for test builds keeps them apart from the public release. Steam places a subscribed mod in its Workshop folder for the game (`steamapps/workshop/content/1643320/<item>`), and the game mounts it from there: list its `.pak` to see which build it holds.

## The game's log

The packaged game writes its log to the same file as the Zone Kit editor: `%LOCALAPPDATA%\Stalker2\Saved\Logs\Stalker2.log`, with older runs kept as `Stalker2-backup-<date>.log`. Tell them apart by what they mount: the game mounts `pakchunk*-Windows.pak`, the editor `*-WindowsModEditor.pak`.

**The game's log is nearly empty by default**: its engine settings switch every log category to fatal only (`[GSC.Log.Shipping] Global=Fatal`). To see your mod's lines and the config parser's, create `%LOCALAPPDATA%\Stalker2\Saved\Config\Windows\Engine.ini` with:

```ini
[GSC.Log.Shipping]
Global=Log
```

and set any category that floods the log back to `Warning` in the same section (one line per category, `LogCategory=Warning`). The game reads this section at start and applies each line as `<category> <verbosity>`.

What to look for:

- **Mods mounting and activating**: one line per mod as it goes active, and an error for a missing dependency.
- **Class replacement**: `LogModActorReplacementSubsystem: Class replacement loaded successfully` for each vanilla asset your mod replaces.
- **Config patches**: `LogParserNodePatching` lines, and `Successfully applied N of N .bin_patch files`.
- **Your own lines**: a Blueprint's `PrintString` reaches the log but not the screen in the packaged game. A message for the player needs a widget.

## Reading a crash

A crash leaves a crash report folder, Unreal's usual one under the game's `Saved` folder, with a minidump (`UEMinidump.dmp`). When the log says nothing useful, search the minidump for text: the names of the package and class the loader was reading are on the crashing thread's stack, as plain ASCII or UTF-16 strings (`/YourMod/`, `Default__W_`). That is how we found which override crashed the game.

`Crash in runnable thread FAsyncLoadingThread` with an access violation, right after the game asks for a screen (`GSCUILog: UI: CreateViewAsync requested: MainMenu`) or as the world loads, is the sign of an override that changed a vanilla class's property list.

## What differs from play mode

- **Weapons fire at the config's rate.** Play mode fires them twice as fast.
- **Automatic object names differ**, so lookups by path built from them fail ([Before a release](/packaging/release-checks)).
- **Vanilla class replacements apply as the game loads**, not only for the selected mod: every mod's replacements are active.
- **Mods load in Steam's order**, newest item first ([Mods that depend on other mods](/packaging/dependencies)).
- **A Blueprint can still run the game's console commands** with `ExecuteConsoleCommand`: `XSpawnItemNearPlayerBySID` worked in the packaged game.

## Where this page comes from

Our own test runs of packaged mods from private Steam Workshop items, November and December 2026. The log settings were read in the game's configuration and checked in a run.
