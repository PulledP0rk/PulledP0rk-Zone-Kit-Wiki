---
title: Running quest nodes from a Blueprint
description: A Blueprint cannot give items, fill a container or set the story's variables by itself, but the game's quest nodes can. How to write single quest nodes in your mod, start one by name from a Blueprint, and find the actor a node acts on.
order: 510
status: draft
updated: 2026-12-09
game: 2.1.0
---

Much of what a mod wants to do to the world has no Blueprint function. We looked through the functions the game's classes offer to Blueprints and found none that puts an item into a container, takes one out of one or out of the player's backpack, or sets one of the story's global variables. The game does all of these with **quest nodes**: the small steps that quests are built from, written as config data (see [Quests](/config/quests)).

A Blueprint can start a single quest node by name. So the way in is: write the node in your mod's config, and start it from your Blueprint when you need it. This page shows how, with the parts we tested.

![Four steps on a line. One: your Blueprint runs one console line, XStartQuestNodeBySID. Two: the game looks the node up by its SID. Three: your quest node, config data in your mod, for example NodeType = ItemAdd. Four: its target, named by TargetQuestGuid: a container, or the player.](/media/world/quest-node-route.svg "From a Blueprint to the thing it changes. Tested in play mode with ItemAdd and ItemRemove nodes.")

## What you need first

- **A mod of your own**, selected in the editor ([Getting Started](/getting-started)).
- **The node types you want.** [Quests](/config/quests#the-node-types) lists every type with its keys. The ones we have run are `ItemAdd` and `ItemRemove`.
- **What the node acts on.** A node's `TargetQuestGuid` names its target: the 32-character `SID` of a spawn record, or `AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA` for the player.

## Step 1: write the quest and its nodes

A node belongs to a quest, so you need a quest too, even one that never shows in the journal. Both are new entries of your mod's own, so they go under your mod's `ModGameData` folder:

```text
Mods\MyMod\Content\GameLite\ModGameData\MyMod\QuestPrototypes.cfg
Mods\MyMod\Content\GameLite\ModGameData\MyMod\QuestNodePrototypes.cfg
```

The quest is little more than a name:

```cfg
MyMod_Tools : struct.begin
   SID = MyMod_Tools
   DLC = None
struct.end
```

A node of the kind we tested first puts one loaf of bread straight into the player's stash:

```cfg
MyMod_StashBread : struct.begin
   SID = MyMod_StashBread
   NodePrototypeVersion = 1
   QuestSID = MyMod_Tools
   NodeType = EQuestNodeType::ItemAdd
   Launchers =
   TargetQuestGuid = AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
   ItemSID = Bread
   ItemsCount = 1
   AddToPlayerStash = true
   Repeatable = true
struct.end
```

What each choice is for:

- **`Launchers =` left empty.** A node normally starts when the nodes listed here finish. Empty is how the game's own debug scripts write nodes they start from the console, and it worked for ours.
- **`Repeatable = true`.** By its name, a node without it runs only once. With it, ours ran many times in a session.
- **`TargetQuestGuid`**: here the player. With `AddToPlayerStash = true` the items land in the player's stash. Tested in play mode with a stash placed in our test level; whether it is the same stash the player finds in the game's hubs we have not checked.
- **One node per item and count.** A node takes no parameters, so every item your Blueprint may hand out needs a node of its own. Our workbench writes its nodes with a script: one to put each part into its container, one to take it out, and one to take it out of the backpack.

The editor reads these files each time Play starts. Its log said only that no prebuilt `.cfg.bin` exists for them, which is expected for files of a mod's own, and gave no warning about appending them.

## Step 2: start the node from your Blueprint

The game's console command `XStartQuestNodeBySID <node>` starts one node. A Blueprint runs it with **Execute Console Command**, the same way as any of the game's X commands ([Running the game's X commands](/console#running-the-game-s-x-commands)). Put it in a function, so every node is one call:

![A Blueprint function named Run Node, with a string input Node. Its entry runs Execute Console Command. The Command input comes from Append, whose A input holds XStartQuestNodeBySID followed by a space and whose B input is wired from Node. The Specific Player input comes from Get Player Controller with Player Index 0.](/media/world/bp-quest-run-node.svg "A function that starts a quest node by name. Tested in play mode: our workbench moves items with it.")

1. **Node**: the function's input, the `SID` of the node to start, for example `MyMod_StashBread`.
2. **Append** builds the console line. Its first part is `XStartQuestNodeBySID` followed by one space; without the space the command and the name run together.
3. **Specific Player**: the first player controller. We always pass it; we have not tried without.

Call **Run Node** with a node's name wherever your Blueprint needs it.

- **Tested in play mode:** our workbench runs its nodes this way, several in a row, and the items moved each time. No errors were logged.
- **The packaged game:** **Execute Console Command** has run an X command there for us (`XSpawnItemNearPlayerBySID`), but a quest node started this way in the packaged game is not on record.
- **Another way:** the game has a Blueprint function for the same job, **Start Quest Node** (on `CppMediator`), which takes the node's name inside a `PrototypeSID` structure. Called from Python during play it started our nodes. We have not used it in a Blueprint.

## Step 3: find the actor a node acts on

A node names its target by a spawn record's `SID`. When your Blueprint needs the actor that record spawned (to know where it is, or whether the player stands at it), ask the game for it by the same ID:

![A Blueprint function named Find Container. Its entry runs the Is Valid macro. The macro's Input Object comes from the Return Value of Get Actor By Guid, of Cpp Mediator, whose Target GUID is the variable ContainerGuid. Is Valid runs Set Container, which stores the same Return Value.](/media/world/bp-quest-find-actor.svg "Finding the actor of a spawn record by its ID. Tested in play mode.")

1. **ContainerGuid**: a variable of type **Guid** holding the record's `SID`. We set ours on each placed copy from Python, with `unreal.GuidLibrary.parse_string_to_guid`.
2. **Get Actor By Guid** returns the actor of that ID, or nothing.
3. **Is Not Valid**: the game has not spawned it yet. The game spawns record actors after the level's own actors, so call this function on a timer (ours tries every two seconds) until it answers.

> [!WARNING]
> Our first version of this graph turned the ID from text into a Guid inside the graph, with **Parse String to Guid**, and also used **Get Actor Of Class**. Compiling that graph crashed the editor. Which of the nodes caused it we did not find; the version above, with a Guid variable and no text conversion, compiles and works.

## Global variables

The story keeps named values, **global variables** (see [Global variables](/config/quests#global-variables)), that quests and dialogs set and test. We found no Blueprint function that reads or writes them. Two routes to write one exist, and we have tried neither:

- **A `SetGlobalVariable` node**, started as above, with `GlobalVariablePrototypeSID`, `ChangeValueMode` and `VariableValue`.
- **The console commands** `XSetGlobalBool <SID> <value>` and `XSetGlobalObjectPath <SID> <value>`, which the retail game has. Most of the game's own debug scripts begin with `XSetGlobalBool DBG_IsDebug 1`.

Reading one back is a different matter: `XPrintGlobalVariable <SID>` only prints it to the log. A quest's own conditions can test a variable, so a test belongs in the quest, not in the Blueprint.

## Other node types

The shipped quests use 122 node types. Among those a Blueprint might want to start: `SetItemGenerator` (fill a target from an item generator), `MoveInventory` (move everything from one inventory to another), `SendSignal` (signal a placed object such as a door or a lamp), `ShowFadeScreen`, `PlaySound`, `SetWeather` and `SetTime`. We have not run any of them; [Quests](/config/quests#the-common-node-types) lists their keys.

## Things to know

- **Every press of Play starts a new game.** Items put into the stash in one play session are gone in the next.
- **Config changes need a new press of Play**, not an editor restart ([Testing in play mode](/blueprints/play-mode-testing#changing-config-while-testing)).
- **Test nodes ship if you leave them in.** Nodes you write only for testing are part of the mod's data until you delete them.

## What was tested

- **In play mode:** nodes in a mod's `ModGameData` read at Play; `ItemAdd` into the player's stash (started from Python through the console); `ItemAdd` and `ItemRemove` aimed at a container by its record's ID and `ItemRemove` aimed at the player, all started by our Blueprint with **Run Node**; **Start Quest Node** called from Python; **Get Actor By Guid** in a Blueprint.
- **Not tested:** any node type other than `ItemAdd` and `ItemRemove`, global variables, and quest nodes in the packaged game.

## Where this page comes from

Our own work on a workbench and its parts container, 7 to 9 December 2026, in the editor's play mode, with node files of our own in a mod. The search for Blueprint functions was a scan of the game's reflected classes in the editor. The console commands are listed on [The game's X commands](/console/game-commands); the node types and their counts come from the shipped config files, as on [Quests](/config/quests).
