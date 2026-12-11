---
title: Testing in play mode
description: How to test a mod in the Zone Kit editor's play mode: activating the mod, where to play, the iteration loop for config changes, the game's debug commands, and what play mode cannot show.
order: 210
status: draft
updated: 2026-12-09
game: 2.1.0
---

Play mode (Play In Editor) runs the game inside the editor, with your mod's content and config changes, without packaging. It is the quickest check of a change. This page is what we learned testing weapon and interface mods that way.

## Before you press Play

- **Select your mod in the mod selector, every session.** Selecting it is what activates it: the editor mounts its `GameLite/GameData` and applies its config patches only then. After an editor restart nothing is selected, and the game loads vanilla. The editor log shows `Game feature '<YourMod>' ... Ending state: Active` when it worked.
- **Only the selected mod's copies of vanilla assets apply.** A mod that the selected mod only depends on still loads its own content, but its replacements of vanilla assets do not take effect. Test a replacement with its own mod selected.
- **Play in a level with ground under the start.** A level with no player start drops the player at the world origin, into nothing. The default untitled level crashed the editor about a second into play. A test map of the kit with a player start placed (not marked transient, or play does not copy it) works; the open world (`WorldMap_WP`) works and is the only place with NPCs going about their day.
- **NPCs need a navigation mesh.** Spawning an NPC where there is none either makes nothing or keeps the level loading forever.

## Changing config while testing

Every press of Play applies the mod's config patches again from disk (the log shows `LogParserNodePatching` lines as play begins). So the loop for a config change is: **edit the file, stop play, press Play**. No editor restart is needed. Do not reload game data while play runs (`XReloadGameData`): it either does nothing or crashes the editor.

## The game's debug commands

The game has debug commands named `X…` (`XSpawnItemNearPlayerBySID`, `XApplyUpgradeBySID`, ...). In play mode they belong to console manager objects of the game; typed into the editor's console they can reach the wrong world. What worked:

- **From a Blueprint**, `ExecuteConsoleCommand("XSpawnItemNearPlayerBySID <SID>")` with the player controller as the player; this works in the packaged game too.
- **From Python**, call the command as a method of the console manager that has it (`CustomConsoleManagerBuild_0` for spawning, others for upgrades), found under the live `BP_Global_C_<n>` object, whose number grows by one every play session.
- **A command with no arguments names its parameters** in its error before doing anything, which is a safe way to learn a signature. Never guess an ID argument: `XPrintInventory` with a wrong ID crashed the editor.
- **`XApplyUpgradeBySID(item, upgrade)`** applies to the first item of that ID the player carries (backpack first, then the equipment slots), and only to one. Items on the ground are never touched.
- **`XSpawnObjBySID`** spawns an NPC by its ID and rank; on a test map with no navigation mesh nothing appears.
- The first item spawned after a level loads can come out broken (at the origin, with a fallback model); spawn again after the level settles.

## What play mode cannot show

- **A crash that only the packaged game has.** Cooked data is read differently: an override that changes a vanilla class's property list works in play mode and crashes the packaged game (see [Interface](/interface#how-a-mod-changes-a-screen) and [Packaging and Release](/packaging)).
- **Paths built from automatic object names.** The cook renames objects whose names Unreal generated, so a path that works in play mode can find nothing in the packaged game. Name what you look up yourself.
- **A paused world.** Play pauses itself when the editor loses focus, and a paused world silently ignores spawns.
- **Fire rates.** Play mode fires every weapon at twice the rate the config sets; we measured this on several weapons. Measure rates in the packaged game.
- **The upgrade screen.** No debug command opens it. The PDA shows the same widgets without a technician, which covers layout tests; buying needs a technician in the open world.

## Pictures of play

The editor's own screenshot call does not capture during play. A capture of the editor window from outside the editor does.

## Where this page comes from

Our own testing in the Zone Kit editor, game versions 2.0.5 to 2.1.0, October to December 2026. The fire rate was measured on the SA58 and several vanilla weapons with the HUD's ammo counter.
