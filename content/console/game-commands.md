---
title: The game's X commands
description: Every console command GSC built into the game (the X commands): how to type each one, its parameters and their types, whether the retail game has it, and what we have tested.
order: 2
status: draft
updated: 2026-12-11
game: 2.1.0
---

GSC's own console commands all start with `X`. They are typed like any console command: the name, then the parameters separated by spaces, in the order shown. A parameter named `...SID` takes the ID of a config entry (a prototype ID such as `GunAK74_ST`); one named `...UID` takes the ID of an object in the running game, which these lists cannot give you.

The kit gives each command's name and its parameters with their types and default values, and nothing about what it does: there is no help text for these commands in the kit. The notes are our own testing; a command with no note is described by its name only. The groups are made from the words in the names, to make the list easier to read; they say nothing more than that.

Before using them, read [how to run them](/console#running-the-game-s-x-commands): in the editor they belong to the game's console managers, and typed into the editor's console they can reach the wrong world.

## Interface, inventory screens and menus

Popups, the HUD, the inventory screens, language, achievements and statistics, DLC and mod.io.

```console commands interface
```

## Saves, files and game data

Saving and loading, files, game data, profiling and other system commands.

```console commands saves
XReloadGameData: Tested in play mode: it did nothing, and reloading data around play crashed the editor twice. After a config change stop play and press Play again; every Play applies the config patches anew.
XRunEngineCommand: Read from its name: runs an engine console command given as text.
```

## Quests, dialogs, the map and the journal

Quests and quest nodes, global variables, dialogs, notes, map markers, doors and code locks.

```console commands quests
```

## Time, weather, emissions and anomalies

The clock, the weather, emissions and anomalies.

```console commands world
```

## Items, weapons and upgrades

Spawning items, upgrades and attachments, durability, money and stashes.

```console commands items
XSpawnItemNearPlayerBySID: Tested in play mode, and in the packaged game run from a Blueprint with `ExecuteConsoleCommand`: drops the item next to the player. The first item spawned after a level loads can come out broken (at the world origin, with a fallback model); spawn again once the level has settled.
XSpawnItemInCoordinatesBySID: Tested in play mode: drops the item at that position, in centimetres in world space.
XApplyUpgradeBySID: Tested: applies to the first item with that prototype ID the player carries, the backpack first and then the 17 equipment slots, and to that one item only. Items on the ground are never touched.
XRevertUpgradeBySID: Tested: takes the upgrade off again; finds the item the same way as `XApplyUpgradeBySID`.
XApplyMainHandWeaponUpgradeBySID: Tested: applies to the weapon in hand and swaps its parts at once. Does nothing for an upgrade the player has not earned; `XApplyUpgradeBySID` works on the weapon in hand too.
XCreateItemInInventoryByID: Takes an object ID (`ObjUID`) as well as the prototype ID. Never guess an ID argument.
XPrintInventory: Tested: a wrong ID crashed the editor. Never guess an ID argument.
```

## NPCs, A-Life and factions

Spawning, killing and moving characters, A-Life, factions, relations, lairs and AI features.

```console commands npcs
XSpawnObjBySID: Tested in play mode: spawns a character by prototype ID and rank. On a test map with no navigation mesh nothing appeared.
```

## The player and the camera

God mode, flying, teleporting, the camera and the player's state.

```console commands player
```

## Debug views and other tools

Debug drawing and the commands that fit no other group.

```console commands debug
```

## Values the commands take

The parameters of these types take one of these words, or the number beside it.

```console enums game
```

## Where this page comes from

The Zone Kit at game version 2.1.0. What the lists can miss is on the [overview](/console#what-the-lists-can-miss).

```console source
```
