---
title: Calling the game's own functions
description: How a mod's Blueprint reaches the game: the player character, the item in the player's hands, the game's console commands, and assets loaded by path, including another mod's. What Blueprints cannot reach, and the one way of calling these functions that crashes the editor. With the graphs, tested in the packaged game.
order: 520
status: draft
updated: 2026-12-09
game: 2.1.0
---

Your mod's Blueprints are running ([Where a mod's Blueprint starts](/blueprints/guide-mod-entry-point)). To do anything useful they have to ask the game things: who the player is, what they hold, whether they are aiming. This page shows the calls we use, how to make them, and where the limits are.

Every function the game offers to Blueprints is listed on [The game's Blueprint functions](/blueprints/native-functions): 1,193 of them on 184 classes. Three classes matter most:

| Class | What it is | How you call it |
|---|---|---|
| [`UCppMediator`](/blueprints/native-functions#the-mediator-ucppmediator) | A library of 119 helper functions | From any Blueprint, with no target: they are static |
| [`AObj`](/blueprints/native-functions#every-game-object-aobj) | Every object the game simulates: the player, characters, items in the world | On an object of that class, usually the player |
| [`APC`](/blueprints/native-functions#the-player-apc) | The player character | On the player |

In the editor the classes drop their first letter: they are **Cpp Mediator**, **Obj** and **PC**. One trap in the names: `PC` is the player **character**, the pawn you walk around as, not the player controller. A cast of the player controller to `PC` fails.

## The player character

Most of the game's functions about the player are on `Obj`, and the player is one. Get the player's pawn, cast it once, and keep it.

![A Blueprint graph. A custom event named TryInspect runs Cast To Obj, whose Object comes from Get Player Pawn with Player Index 0. The cast's As Obj output is stored by Set Pawn, a variable of type Obj. Then a Branch whose Condition is Is Aiming, a function of Obj, with its Target from a Pawn variable node. Labels: True, aiming, stop here; False, carry on.](/media/blueprints/bp-guide-calls-player-character.svg "Reaching the player character and asking it a question. The cast and the call are those of our inspect feature, which ran in the packaged game; this cut-down graph is a suggestion.")

1. **Cast To Obj** turns the pawn into the game's class, so its functions appear when you drag from the As Obj pin. Get Player Pawn on its own gives a plain Pawn, which has none of them.
2. **Set Pawn** keeps the result in a variable of type `Obj`, so the cast runs once, not every time.
3. **Is Aiming** is one of `Obj`'s functions. It needs no execution pins: it is pure.

Calls on `Obj` that ran in the packaged game for us:

- **Get Main Hand Equip Type** gives what kind of thing is in the main hand: `NONE`, `KNIFE`, `PISTOL`, `PRIMARY_WEAPON`, `SECONDARY_WEAPON`, `GRENADE`, `BOLT`, `BINOCULARS` or `ITEM`.
- **Is Aiming** is true while the player aims down the sights.
- **Get Weapon in Hands Mesh Component** gives the skeletal mesh of the weapon in the hands. Its **Get Anim Instance** reaches the weapon's animation Blueprint, which a mod can play its own animations on.

`Remove Weapon from Hands` took the weapon out of the hands in play mode, with nothing dropped. The rest of `Obj`'s and `PC`'s functions are listed on [The game's Blueprint functions](/blueprints/native-functions); a function there that this page does not name is one we have not run.

## What is in the player's hands

`Get Player Item in Hands Data` on Cpp Mediator answers in one call what the player holds, without waiting for the weapon's mesh.

![A Blueprint graph. A custom event named LogHeldItem runs Get Player Item in Hands Data, a Cpp Mediator function, then Print String. Its Return Value, a PlayerItemInHandsData, goes into Break PlayerItemInHandsData, which has the outputs Main Hand Equipment Type, an EMainHandEquipmentType, and Main Hand Item Prototype ID, a string. The ID goes into input B of Append, whose input A holds "[MyMod] held ", and the result is Print String's In String.](/media/blueprints/bp-guide-calls-held-item.svg "Asking what the player holds. The call ran in the packaged game inside a larger graph of ours; this cut-down graph is a suggestion.")

1. **Get Player Item in Hands Data** has execution pins, though it only reads. Wire it into the chain before anything that uses its result.
2. **Main Hand Equipment Type** is the same slot kind as Get Main Hand Equip Type above.
3. **Main Hand Item Prototype ID** is the held item's ID in the config data, such as `GunAK74_ST`. It is empty when the hands are empty, for example while the inventory or the PDA is open, which holsters the weapon.

The break node also has two support-hand outputs, for what the other hand holds. The node shows them; the figure leaves them out.

What our graph did with it: a widget of ours read the ID twice a second, and the packaged game's log named the weapon each time the player drew another one.

## The world-context trap

Many of the game's static functions take a hidden input, the **world context**: which running world they are asked about. In a Blueprint you never see it; the Blueprint fills it in with itself.

From the editor's Python it is filled in with nothing. Calling `Get Player Item in Hands Data` from Python during play crashed the editor at once, because the game read that empty input ([Scripting the editor](/blueprints/editor-scripting#calls-that-crash-the-editor)). So call the game's functions from a Blueprint, and in Python only read their names and parameters.

## The game's console commands

The game has hundreds of debug commands named `X...`, and most have no Blueprint function. A Blueprint can still run any of them with **Execute Console Command**, giving the player controller as the specific player. The graph is on [Console Commands](/console#running-the-game-s-x-commands). In the packaged game we have run `XSpawnItemNearPlayerBySID` this way; other commands are likely to work too, and are not tested there.

## Loading an asset by its path

A Blueprint can load an asset it has no reference to, by its path, while the game runs. Two things make this useful for mods:

- **The packager ships your whole content folder**, whether anything refers to an asset or not ([Packaging and Release](/packaging)). A data asset or animation that nothing points at is still there in the packaged game.
- **Another mod's assets load the same way**, by their path, with no dependency between the mods.

![A Blueprint graph. A custom event named LoadConfig runs Load Asset Blocking, from Kismet System Library. Its Asset input comes from To Soft Object Reference, whose input comes from Make Soft Object Path with Path String /MyMod/Data/DA_MyMod_Rifle.DA_MyMod_Rifle. Load Asset Blocking's Return Value goes into Cast To BP_MyMod_Config; its then output is labelled "use it", and its Cast Failed output runs Print String with In String "[MyMod] config not found".](/media/blueprints/bp-guide-calls-load-by-path.svg "Loading a data asset of your mod by its path. Tested in the packaged game.")

1. **The path** starts with your mod's name instead of `/Game`, then the folders under your mod's content folder, then the asset's name twice, separated by a dot: `/MyMod/Data/DA_MyMod_Rifle.DA_MyMod_Rifle`.
2. **To Soft Object Reference** turns the path into the kind of input the loader takes. Drag from the path's Return Value and search for it by name.
3. **Load Asset Blocking** loads it, and the game waits until it is there. Ours load small assets (configs, animations) at the moment they are needed; keep large loads for moments when a pause does not matter.
4. **Cast Failed** is how you find out the path was wrong. A failed load gives nothing and writes nothing to the packaged game's log, so a missing asset is silent unless you check.

Use Load Asset Blocking. The editor's other way of turning a soft reference into an asset, the pure resolve node, is not available to Blueprints in this build ([Scripting the editor](/blueprints/editor-scripting#putting-nodes-in-a-graph-without-drawing-them)).

### Using another mod's assets

Our framework mod plays inspect animations that live in a weapon mod, which it finds by path from the weapon's animation Blueprint. That worked in the packaged game. When the path finds nothing, ours falls back to a default (seen in play mode, for a weapon variant that had no animation of its own). The same check is a way to notice whether an optional mod is installed: load a known asset of it and see whether the cast fails. We have not used it for that.

A direct reference to another mod's asset, a variable or a node that names it, is different: your mod then needs the other mod to load at all, and has to declare it a dependency ([Mods that depend on other mods](/packaging/dependencies)). One of our mods holds a data asset made from another mod's Blueprint class; it packaged without errors, and we have not checked that asset on its own in the packaged game.

When your Blueprint looks at what other mods add, such as their weapons, work from what you can see in the content (a mesh with geometry, a socket name, a naming pattern), never from one particular mod's IDs or paths. A rule that fits one mod breaks on the next.

## What a Blueprint cannot reach

We searched the game's Blueprint-visible classes for these, and found nothing:

- **Buying, installing or switching an upgrade**, or attaching or detaching a named part. The upgrade screen's buttons are the game's own and exist only while the screen is open.
- **An item's own data:** a weapon's fitted parts or bought upgrades, or any weapon but the one in the hands.
- **The config data by ID.** No function a mod can use in the game looks up an item, an upgrade or any other entry of the config files; the few that list config entries are editor tools.
- **The player's animation collection,** which is protected. The weapon's animation instance is readable, as above.
- **The inside of another widget.** A Blueprint can walk up a widget tree, never down it ([Interface](/interface#what-a-blueprint-can-reach)).

Where a native add-on can do what Blueprints cannot, the usual design is on [Native code](/packaging/native-code#working-with-a-native-add-on).

## What was tested

- **Tested in the packaged game:** the cast to `Obj` and the calls Get Main Hand Equip Type, Is Aiming and Get Weapon in Hands Mesh Component; Get Player Item in Hands Data and its ID; Execute Console Command with `XSpawnItemNearPlayerBySID`; Load Asset Blocking on an asset of the mod that nothing referred to, and on another mod's animations.
- **Tested in play mode:** Remove Weapon from Hands; a fallback when an asset is missing; the Python crash.
- **Not tested:** other console commands in the packaged game; noticing an optional mod by loading one of its assets; a direct reference to another mod's Blueprint class in the packaged game.

## Where this page comes from

Our own mod work, November and December 2026, at game version 2.1.0: an inspect feature, a weapon picture that follows its parts, a sights system and a gunsmith bench, each run in play mode and most in the packaged game. The list of what Blueprints cannot reach comes from a search of the classes in the editor, made for the same work.
