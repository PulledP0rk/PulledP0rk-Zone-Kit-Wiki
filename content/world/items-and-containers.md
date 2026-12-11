---
title: Items, stashes and containers from a Blueprint
description: What a Blueprint can do with items, and how. Drop one near the player, put items into the player's stash or into a container your mod spawns, take them out again, count what the player carries, notice when a stash is opened, and give an item's model the collision it needs.
order: 520
status: draft
updated: 2026-12-09
game: 2.1.0
---

Items are the part of the game a Blueprint reaches least directly. The game keeps inventories in its own code and offers Blueprints few calls into them. This guide gathers what does work, found while we built a workbench with its own parts chest for a mod, and says plainly what does not.

Most of it rests on [Running quest nodes from a Blueprint](/world/quest-nodes-from-blueprints): read that first.

## What works, at a glance

| What you want | How | What we saw |
|---|---|---|
| Drop an item next to the player | The console command `XSpawnItemNearPlayerBySID <item>` from **Execute Console Command** | Works in play mode and in the packaged game |
| Put items into the player's stash | Quest node `ItemAdd` aimed at the player, with `AddToPlayerStash = true` | Works in play mode |
| Put items into a container your mod spawns | Quest node `ItemAdd` aimed at the container's spawn record | Works in play mode |
| Take items out of that container | Quest node `ItemRemove`, the same target | Works in play mode |
| Take items out of the player's backpack | Quest node `ItemRemove` aimed at the player | Works in play mode; the stash is not touched |
| Take items out of the player's stash | No way found | `ItemRemove` aimed at the stash's actor, or at its interaction component, removed nothing |
| Count what the player carries | **Get Items Count In Inventory** | Works in play mode, for the player's own inventory; not the stash |
| Know what a container holds | No Blueprint function | See [Reading what is inside](#reading-what-is-inside) |

The **player's stash** is the chest the player stores things in (`BP_PlayerStash`). A **container** here is any other box the player can open: a backpack, a bag, a safe or a chest.

## A container of your own

The game's quest nodes reach a container through the **spawn record** that placed it: an entry of the config file `SpawnActorPrototypes` that says what to spawn, where, and under which ID ([Spawning](/config/spawning#loot)). A node names the container by that ID. The player's stash is placed in the level instead, with no such record, and nodes aimed at it did nothing.

![Three things on top, each joined by a line to one point below. Left: the spawn record in SpawnActorPrototypes, with SID = the ID and SpawnType = ItemContainer; it spawns the container when play starts. Middle: quest nodes in QuestNodePrototypes, with TargetQuestGuid = the ID, ItemAdd or ItemRemove; they move items in and out. Right: your Blueprint, with Get Actor By Guid and a Guid variable = the ID; it finds the container's actor once it is there. Below: the container in the level, a chest, safe, bag or backpack the player can open.](/media/world/container-one-id.svg "One ID ties the record, the quest nodes and the Blueprint to one container. Tested in play mode.")

This is the record we tested. Its ID is 32 hexadecimal characters we made up; yours must be unique. Two lines are left out here, `PlaceholderActorGuid` and `PlaceholderMapPath`, which we wrote only to copy the form of the game's own records.

```cfg
9C1E5B7A4D2F4A63B8E0C7D15A3F6E21 : struct.begin
   SID = 9C1E5B7A4D2F4A63B8E0C7D15A3F6E21
   NodePrototypeVersion = 11
   SpawnOnStart = true
   PositionX = 1464.40
   PositionY = -350.00
   PositionZ = -115.80
   RotatorAngleYaw = 90.00
   RotatorAnglePitch = 0.0
   RotatorAngleRoll = 0.0
   ScaleX = 1.0
   ScaleY = 1.0
   ScaleZ = 1.0
   TextAboveActor =
   DLC = None
   LevelName = L_ShootingRange
   MeshPath = SkeletalMesh'/Game/_STALKER2/SkeletalMeshes/item/chests/SK_int_chest/SK_int_chest.SK_int_chest'
   SpawnedPrototypeSID = BlueBox
   DisablePhysicsAndCollision = true
   SpawnType = ESpawnType::ItemContainer
   bRandomChancesForSeparateItems = false
   ClueVariablePrototypeSID = EmptyInherited
struct.end
```

- **`SpawnType = ESpawnType::ItemContainer`** makes it a container.
- **`SpawnedPrototypeSID`** picks the kind of box from `ItemContainerPrototypes`: `BlueBox`, `SmallSafe`, `BigSafe`, `Bag` or `Backpack` ([Containers](/config/loot-and-trade#containers)). `BlueBox` spawned the game's blue chest, `BP_IntChestItemContainer`; we also tested a `SmallSafe`.
- **`SpawnOnStart = true`** spawns it when play begins. **`LevelName`** and the position say where: the level's name and world coordinates in centimetres.
- **The ID** is the record's `SID`, repeated as the block's name. Quest nodes and your Blueprint use it.

Where the record goes. Ours is a binary patch of the editor's own base data, because our test level has to work with any mod selected or none; that form is only for testing and cannot ship. In a mod, a spawn record is a patch file in the folder `GameLite\GameData\SpawnActorPrototypes\` of the mod ([Two kinds of file](/config/loading-and-patching#two-kinds-of-file-two-ways-to-patch)). An earlier record of ours, for a character, worked that way with its mod selected; a container record written that way, and any record placed in the world map for a released mod, we have not tried.

## Putting items in and taking them out

Each move is a quest node aimed at the container's ID. To put a loaf of bread into the chest above and take it out again:

```cfg
MyMod_Chest_Put_Bread : struct.begin
   SID = MyMod_Chest_Put_Bread
   NodePrototypeVersion = 1
   QuestSID = MyMod_Tools
   NodeType = EQuestNodeType::ItemAdd
   Launchers =
   TargetQuestGuid = 9C1E5B7A4D2F4A63B8E0C7D15A3F6E21
   ItemSID = Bread
   ItemsCount = 1
   Repeatable = true
struct.end
MyMod_Chest_Take_Bread : struct.begin
   SID = MyMod_Chest_Take_Bread
   NodePrototypeVersion = 1
   QuestSID = MyMod_Tools
   NodeType = EQuestNodeType::ItemRemove
   Launchers =
   TargetQuestGuid = 9C1E5B7A4D2F4A63B8E0C7D15A3F6E21
   ItemSID = Bread
   ItemsCount = 1
   Repeatable = true
struct.end
```

Start them with the **Run Node** function of [the quest node guide](/world/quest-nodes-from-blueprints#step-2-start-the-node-from-your-blueprint). What we saw in play mode:

- **Both directions work.** `ItemAdd` put a stock and a barrel into the container, and `ItemRemove` took only the stock out. Our workbench then swapped weapon parts this way three times in a row: each time it took the chosen part out of the chest and put the part it replaced back in, and the chest then held exactly what the workbench expected.
- **An open screen follows along.** With the chest's screen open, an item removed by a node disappeared from it at once.
- **A weapon comes with rounds.** A weapon added with `ItemAdd` brought its magazine's ammunition as loose rounds beside it.
- **Aimed at the player, `ItemRemove` takes from the backpack** and leaves the stash alone. So a part that lies only in the stash has to be carried by the player before your Blueprint can take it.

## Counting what the player carries

The game's **Get Items Count In Inventory** (on `CppMediator`) tells how many of an item a character holds. It wants the character as an `Obj`, the game's class for characters, so cast the player's pawn first.

![A Blueprint function named Count Carried, with a string input Sid. Its entry runs Cast To Obj, whose Object comes from Get Player Pawn with Player Index 0. Cast To Obj runs Get Items Count In Inventory, of Cpp Mediator, with Obj from As Obj and Item Name from the Sid input. That runs a Return Node whose Count is the Return Value.](/media/world/bp-items-count-carried.svg "Counting an item in the player's backpack. Tested in play mode.")

1. **Get Player Pawn**: the player's character.
2. **Cast To Obj** turns it into the game's character class. Wire **Cast Failed** to a second **Return Node** with **Count** 0.
3. **Get Items Count In Inventory** with the item's `SID` returns the count.

It counts only the character's own inventory. It reads the character's container and nothing else, so it cannot count a stash or a container: a container's actor is not an `Obj` at all.

## Noticing when a stash is opened

The interaction component of a placed `BP_PlayerStash` fires **On Interacted Event** when its screen opens and **On End Interacted Event** when it closes. Bind to them as on [Making an object the player can use](/world/usable-objects#step-3-react-to-the-key):

![A Blueprint graph. Event BeginPlay runs Bind Event to On Interacted Event. Its Target is the Return Value of Get Component By Class, whose Target is the variable Stash, an Actor, and whose Component Class is InteractionComponent. Its Event is the delegate pin of a custom event OnStashOpen, which runs Print String with the text A stash was opened.](/media/world/bp-items-stash-watch.svg "Hearing when a stash's screen opens. Tested in play mode, in a component of ours that finds the stashes itself.")

1. **Stash**: the placed stash. Here an instance-editable variable you point at the stash in your level.
2. **Get Component By Class** with `InteractionComponent` finds its interaction component.
3. **Event**: your custom event. Bind **On End Interacted Event** the same way for the closing.
4. **What to do on opening.** Here a **Print String**.

What we saw in play mode:

- **Our tested component finds the stashes itself**: every two seconds it runs **Get All Actors Of Class** with `PlayerStash` and binds each stash it has not bound before. We search again and again rather than once because in a World Partition level actors load by region, and a container spawned from data appears after the level's own actors.
- **The closing event fires twice** for one closing. Keep a flag of your own (set on opening, cleared on the first closing) so you act once.
- **A data-spawned chest is different.** The blue chest spawned by the record above fires the same two events only the first time its lid opens. To notice later openings our workbench checks, four times a second, whether the game's inventory screen is visible with its container side shown, and whether the player stands within 260 cm of the chest looking at it.

## Reading what is inside

No Blueprint function returns a stash's or a container's contents, and the game's inventory screens are its own code. While a stash's screen is open, a Blueprint can read the pictures in its cells (each cell's item picture names the item), and our workbench used that to list the parts in a stash. It worked in play mode, but it depends on the name of a widget the engine makes at run time, and the packaged game is not tested.

Two limits we hit while trying more:

- **Nothing inside an open stash screen can be done for the player.** We injected the game's inventory input actions (with **Inject Input For Action** of the Enhanced Input subsystem, a call Blueprints have; we made it from Python): taking a single item and closing the screen both did nothing. The screen answers real keys and mouse clicks only. Opening it does work: injecting the game's interact action while the player faces a stash in reach opened its screen.
- **Never move or hide the game's own grid cells.** We moved one item cell and hid others in an open stash screen; dragging the moved item to the backpack made the screen rebuild its grid, and the editor crashed a second and a half later.

## Dropping an item next to the player

**Execute Console Command** with `XSpawnItemNearPlayerBySID <item>` drops the item at the player's feet, in play mode and in the packaged game. The figure is on [Console Commands](/console#running-the-game-s-x-commands). In play mode, two traps:

- **A paused game ignores it.** When the editor's window is not in front, the game pauses, and a spawn command in that state does nothing and reports nothing.
- **The first item after a level loads can come out wrong**: at the world's origin, with a stand-in model. Spawn after the level has settled.

## The collision an item's model needs

An item lying in the world needs collision on its model. Tested in play mode: an item whose model has no simple collision either hung in the air or fell through the floor, and the pick-up key did nothing.

Many of the game's own part models have none, because they were made to sit on a weapon, never on the ground. Of the 58 permanent attachment parts that have a model, 54 have no collision: muzzle brakes, grips, laser sights and top rails among them. Turning one into an item of your own therefore needs a copy of the model with collision:

1. **Duplicate the model into your mod**, in a new folder of its own inside the mirrored tree, so the game's original is not replaced.
2. **Add simple collision to the copy.** In the Static Mesh editor, **Collision > Add Box Simplified Collision**; from Python, `StaticMeshEditorSubsystem.add_simple_collisions(mesh, unreal.ScriptCollisionShapeType.BOX)`.
3. **Point your item's mesh entry at the copy**, and save.

A model that works as an item, read from the game's suppressor `SM_sc04_en_silen_4`, has one simple shape (a capsule), the physical material `PM_SmallItems`, the collision preset `BlockAll`, and **Use Simple Collision as Complex**. The duplicate keeps the original's settings, and in our test the three copied brakes we dropped could be picked up.

## What was tested

- **In play mode:** every row of the table at the top; the container record with `BlueBox` and `SmallSafe`; the open screen following a removal; the loose rounds; **Get Items Count In Inventory**; the stash events and the double closing event; the chest's events firing only once; reading the open screen; the failed automation and the crash; the item collision fix.
- **In the packaged game:** `XSpawnItemNearPlayerBySID` from **Execute Console Command**. Nothing else on this page.
- **Not tried:** a container record shipped in a mod's own config, or placed in the world map.

## Where this page comes from

Our own work on a workbench with a parts chest, 27 November to 9 December 2026, in a test level of our own in the editor's play mode, and one retail test of the console route. The counts of parts without collision come from loading each of the game's 217 attachment entries' models in the editor.
