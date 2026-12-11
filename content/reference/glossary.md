---
title: Glossary
description: The words this wiki uses, from Unreal Engine, Wwise, GSC's tools and the game's data, each in one or two sentences, with where to read more.
order: 40
status: draft
updated: 2026-12-09
game: 2.1.0
---

The words of the whole wiki in one place. The first words a beginner meets are also on [Getting Started](/getting-started#words-you-will-meet).

## The kit and mods

| Word | Meaning |
|---|---|
| Zone Kit | GSC's modding kit for S.T.A.L.K.E.R. 2: an Unreal editor with the game's content. |
| Mod | A folder of files the game loads on top of its own: assets, Blueprints and config. |
| Active mod, selected mod | The mod chosen in the editor's mod selector. The editor applies only its config patches and its copies of vanilla assets. |
| Vanilla | The game as GSC shipped it. |
| Checkout | Copying one of the game's assets into your mod to change it. |
| Override | A mod's copy of a vanilla asset at the same path, used instead of the vanilla one. See [Interface](/interface#how-a-mod-changes-a-screen). |
| Dependency | A mod another mod builds on, named in its `.uplugin`. See [Mods that depend on other mods](/packaging/dependencies). |
| `.uplugin` | The description file of a mod: its name, and the mods it depends on. |
| Package Mod | The editor button that cooks and packs a mod. See [Packaging and Release](/packaging). |
| Cook | Converting assets into the compact form a finished game reads. |
| Staged | Packaged and ready, in `SavedMods/Staged/<Mod>`. |
| NewContent, OverrideContent | The two halves of a packaged mod: its own assets and config, and what it changes of the game. |
| `.pak`, `.utoc`, `.ucas` | Packed files. A `.pak` holds loose files; a `.utoc` and `.ucas` pair holds cooked assets. |
| Retail | The packaged game players run, as opposed to the editor. |

## Config data

| Word | Meaning |
|---|---|
| `.cfg` | A text file of the game's data. See [Config Data](/config). |
| Prototype | One entry of config data: one weapon, one item, one NPC. |
| SID | The unique name of a prototype, which other entries use to refer to it. |
| Node | One block of a config file, from `struct.begin` to `struct.end`. |
| `refkey`, `refurl` | How an entry inherits another: `refkey` names the entry, `refurl` the file it is in. |
| `{bpatch}` | Marks a patch node that changes only the keys it lists. |
| `{bskipref}` | Marks a node or list item that is not handed down to entries that inherit this one. |
| `removenode` | Removes a key or list item, inside a `{bpatch}` node. |
| `GameData`, `ModGameData` | The two config folders of a mod: patches of the game's data, and the mod's own new entries. See [Loading and patching](/config/loading-and-patching). |
| `.cfg.bin` | The prebuilt binary form of a config file that the editor and game load. |
| Enum | A fixed list of named values a key accepts. See [Value reference](/config/values). |

## Unreal Engine

| Word | Meaning |
|---|---|
| Asset | A `.uasset` file: a model, texture, animation, sound, Blueprint or data. |
| Content Browser | The editor's file manager for assets. |
| `/Game` | The root of the game's content in the Content Browser. A mod's content is under its own root, `/<ModName>`. |
| Blueprint | Unreal's visual scripting: a class made of nodes instead of code. See [Blueprints and Editor](/blueprints). |
| Native class | A class written in C++, compiled into the game. Blueprints build on them; the kit has no C++ source. |
| Class defaults (CDO) | The default values of a class, which every new object of it starts from. |
| Component | A part of an actor: a mesh, a light, a sound emitter. |
| Actor | Anything placed in a level. |
| Widget, Widget Blueprint | A piece of the interface, and the Blueprint that lays one out. See [Interface](/interface). |
| Is Variable | A widget made into a property of its Widget Blueprint, so graphs can reach it. Matters for [overrides](/packaging/release-checks). |
| Data table, data asset | Assets whose content is data: rows of a struct, or one object's values. |
| Static mesh, skeletal mesh | A model that does not bend, and one bound to a skeleton. |
| Skeleton, rig | A hierarchy of bones that animations move. A weapon's rig has bones and sockets but no geometry. |
| Socket | A named point on a bone or mesh that things attach to. |
| Animation sequence, clip | Keyed motion of a skeleton. See [Animation](/animation). |
| Montage | A clip or clips arranged in sections and slots, played on demand by code. |
| Animation Blueprint | The Blueprint that decides a skeleton's pose each frame. |
| Additive clip | A clip played on top of another pose, as a difference from a reference pose. |
| Niagara | Unreal's effects system (smoke, sparks, flashes). |
| Nanite | Unreal's system for very detailed meshes; a Nanite mesh also keeps a fallback mesh. |
| Virtual texture | A texture streamed in tiles. |
| Lumen | Unreal's lighting system for bounced light and reflections. |
| World Partition | Unreal's system of one big level cut into cells that load around the player. See [World and Levels](/world). |
| External actor | An actor saved as a file of its own, as World Partition does. |
| Data layer | A set of a level's actors switched on or off together, as quests change the world. |
| Level sequence, Sequencer | A cutscene, and the editor that makes it. |
| PIE, play mode | Play In Editor: running the game inside the editor. See [Testing in play mode](/blueprints/play-mode-testing). |
| T3D | Unreal's text form of objects, used by copy and paste and by text exports. |
| Enhanced Input | Unreal's input system of actions and mapping contexts. See [Input](/interface/input). |

## Sound

| Word | Meaning |
|---|---|
| Wwise | Audiokinetic's audio engine, which the game plays all sound through. See [Audio](/audio). |
| Event | What the game calls to play or stop a sound in Wwise. |
| Bank (sound bank) | The compiled sound of one or more events, with its media. |
| `.wem` | A Wwise media file: one recording, converted. |
| Work unit (`.wwu`) | A file of the Wwise project holding part of one hierarchy. |
| Switch, state | Values that choose between sounds: per object, or global. |
| RTPC, game parameter | A number the game sends Wwise all the time, such as speed or health. |
| Aux bus | A bus that carries reverb. |
| WAAPI | Wwise's remote-control interface. |

## The game

| Word | Meaning |
|---|---|
| Attach type, slot | What an attachment is, and where it mounts. See [Attachments and slots](/internals/attachments). |
| Factory part | A part a weapon comes with (`PreinstalledAttachmentsItemPrototypeSIDs`). |
| Upgrade, module | An upgrade a technician installs; a module is one that can be switched on and off. See [Upgrades and saves](/internals/upgrades). |
| Animation collection | The asset that names which montages play for each action of a weapon, item or creature. See [Player animation collections](/animation/player-collections). |
| Placeholder | A marker placed in a level where the game spawns a character, item or anomaly. See [World and Levels](/world#logic-levels-and-placeholders). |
| Logic level | The level of a quest or hub that holds its placeholders and triggers. |
| A-Life | The game's system that keeps characters living around the Zone away from the player. |
| Emission | The Zone's deadly storm. See [Anomalies and emissions](/config/anomalies-and-emissions). |
| `X` commands | The game's debug console commands, such as `XSpawnItemNearPlayerBySID`. See [Testing in play mode](/blueprints/play-mode-testing). |
| Episode codes | `E03`, `MQ06`, `SQ20` in asset names: episode, main quest, side quest. See [Asset names](/reference/naming). |
