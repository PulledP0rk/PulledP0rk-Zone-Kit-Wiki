---
title: Mod state, and saves that survive an update
description: What a player's save keeps of your mod, what the game does when an ID in it no longer exists, why released IDs must never change, and how a Blueprint keeps settings of its own in a save slot, with the graphs.
order: 510
status: draft
updated: 2026-12-09
game: 2.1.0
---

Players keep their saves when you update your mod, and some of them remove your mod and keep playing. Whether their saves still load is decided less by your Blueprints than by the IDs your mod puts into those saves. This page is what we know about that, and how a Blueprint keeps values of its own between sessions.

## What a save keeps of your mod

A save stores the parts fitted to a weapon as their IDs, in text, and a part's attach type is looked up again in the config data when the save loads. Items are kept by their IDs the same way. By our reading, everything behind an ID (a part's type and slot, its stats, its mesh) comes from the config data of the day the save is loaded. What follows from that:

- **Values can change between versions.** Costs, damage, meshes, a part's type or slot: an old save picks up the new values the next time it loads.
- **IDs cannot.** Rename an item, a part or an upgrade, or delete its config entry, and every save that holds the old ID holds something the game no longer knows.
- **Put numbers in one place.** Our weapon framework keeps the attach types and slots of its part families in one template entry that other mods inherit from, so changing a number changes one file and no ID.

## When an ID in a save is gone

- **An upgrade.** Not seen running: when a weapon loads, each upgrade whose ID no longer exists is taken off it. The parts that upgrade had fitted stay on the weapon. If the player owns the weapon, the game pays them an amount of money for each upgrade it took off, set per difficulty in an asset of the game. A weapon lying in a stash or on the ground loses the upgrade and pays nothing, by our reading.
- **An item or part of a mod that was removed.** Seen once in the packaged game: a save with a mod weapon in the hands, parts fitted and more parts in the bag, loaded with the mods switched off. It loaded without a crash, and the mod's items stayed in the bag as items without a name. The load does not check a fitted part whose ID is gone, so a crash on another save cannot be ruled out.

So the safe way to retire something is to keep its config entry and stop handing it out: take it off the traders' lists and out of loot, and leave old copies to load as they are. Deleting the entry sends old saves down the paths above. This follows from the facts above; we have not had to retire an ID yet.

## Your Blueprint's own values

A Blueprint's variables last as long as the object that holds them. A host actor is spawned again in every world, so anything it learned is gone after a load. Two places can keep values longer:

- **A save slot of your own.** A SaveGame Blueprint written to a slot by name. It works in the packaged game: our key bindings, and a cache our weapon viewer builds, live in slots like this. It is not tied to a game save: every playthrough and every save of the player shares the one slot. That suits settings and caches.
- **Inside the game's save.** The game has `ModWorldSubsystem`, with `SetDataForSave`, `OnSaveDataRequested` and `OnSaveDataLoaded`: by their names, a mod's data written into the game's own save. We have not tested it, and do not know how the game finds a mod's subsystem ([Where a mod's Blueprint starts](/blueprints/guide-mod-entry-point#why-there-is-no-simpler-way-in)).

The rest of this page builds the first.

## Step 1: the SaveGame class

1. In your mod, right-click, **Blueprint Class**, search the class list for **SaveGame**, and name it `BP_MyMod_Settings`.
2. Add a variable for each value to keep, for example `Inspect Key` of type **Key**.
3. Set each variable's default value. The defaults are what a player gets before anything is saved, so a fresh object is already your default settings.

## Step 2: load, or start fresh

Put this in a **Blueprint Function Library** of your mod, so that any of your Blueprints can call it.

![A Blueprint graph of a function named Load Settings. Does Save Game Exist, from Gameplay Statics, with Slot Name MyMod_Settings and User Index 0, feeds a Branch. Branch True runs Load Game from Slot with the same slot name and index, then Cast To BP_MyMod_Settings on its Return Value; the cast's As BP My Mod Settings output goes to a Return Node's Settings input. Branch False and the cast's Cast Failed both run Create Save Game Object with Save Game Class BP_MyMod_Settings, whose Return Value goes to a second Return Node's Settings input.](/media/packaging/bp-guide-saves-load-settings.svg "Load the settings, or make fresh ones with the defaults. Tested in the packaged game.")

1. **The slot name** is the file's name. Start it with your mod's name so it never meets another mod's slot. User Index stays 0.
2. **The cast** turns the loaded object into your class. If the slot holds something else, or cannot be read, the cast fails and the function makes a fresh object instead of returning nothing.
3. **Create Save Game Object** makes a fresh object with your defaults. Nothing is written until you save.

Does Save Game Exist has execution pins in this kit, so it sits in the chain like Load Game from Slot.

## Step 3: change a value and save

![A Blueprint graph of a function named Set Inspect Key with a Key input. It calls Load Settings, sets Inspect Key on the returned Settings object to the input Key, then runs Save Game to Slot with that Settings object as the Save Game Object, Slot Name MyMod_Settings and User Index 0.](/media/packaging/bp-guide-saves-save-settings.svg "Change one setting and write the slot. Tested in play mode; ours stores a map of keys where this stores one.")

1. **Load Settings** first, so that the other values in the slot are kept.
2. **Set the value** on the object it returned. Drag from Settings and pick the variable.
3. **Save Game to Slot** writes the whole object. Its Return Value says whether the write worked; print it while you test.

In play mode the file is `%LOCALAPPDATA%\Stalker2\Saved\SaveGames\<slot name>.sav`. Where the packaged game puts it we have not looked.

## Changing your SaveGame class later

Standard Unreal behaviour, not tested in this game: a slot stores each variable by its name. A variable you add later reads its default from an old file; a variable you rename starts again from its default, because the file only knows the old name; a variable you remove is skipped. So add, do not rename. If a later version must convert old values, keep an integer `Version` in the class, set by every save, and check it after loading.

## What was tested

- **Tested in the packaged game:** our key bindings loaded with the function above; a viewer's cache kept in a slot across sessions; a save holding a removed mod's items, loaded once.
- **Tested in play mode:** changing a value and saving; the slot file's place.
- **Not run:** IDs stored as text and values read again at load; upgrades with a missing ID taken off and paid for; the unchecked load of a fitted part.
- **Not tested:** `ModWorldSubsystem`; changing a SaveGame class between versions.

## Where this page comes from

Our own mods, November and December 2026, at game version 2.1.0: settings and caches in save slots, in play mode and in the packaged game; and one load of a save with our mods switched off.
