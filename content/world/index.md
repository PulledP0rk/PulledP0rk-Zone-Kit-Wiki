---
title: World and Levels
description: How the game world is built in the Zone Kit: the world partition map and its 650,000 actor files, logic levels, placeholders, data layers, navigation, and every map, level, actor class, cutscene and quest asset the kit holds.
status: draft
updated: 2026-12-09
game: 2.1.0
---

The whole Zone is one level, `WorldMap_WP`, built with Unreal's **World Partition**: the map is cut into cells that load around the player, and every actor placed in it is a file of its own. This section explains how that world is put together and lists every map, level and kind of actor the kit holds.

| Page | What it holds |
|---|---|
| [Maps and levels](/world/maps-and-levels) | Every map file of the kit, and every level with its actors counted by class |
| [Actors in the levels](/world/actors) | Every class of actor placed in a level, how many there are and where the class is defined |
| [Cutscenes](/world/cutscenes) | Every level sequence, by folder |
| [Quests and dialogs](/world/quests-and-dialogs) | GSC's quest and dialog assets, by folder |
| [Lighting, weather and foliage](/world/lighting-weather-and-foliage) | Where the game's look comes from, rain under roofs, grass, and the world's other data |

Guides for Blueprints in the world: [Making an object the player can use](/world/usable-objects), [Running quest nodes from a Blueprint](/world/quest-nodes-from-blueprints), [Items, stashes and containers from a Blueprint](/world/items-and-containers) and [Doors and gates](/world/doors-and-gates).

## One map, 650,000 files

`/Game/_Stalker_2/maps/_Stalker2_WorldMap/WorldMap_WP` is the open world. With World Partition each actor placed in it is saved as its own package under `/Game/__ExternalActors__/` followed by the map's path, in folders named by hash. The kit's world map package holds 690,434 such files; 654,936 of them belong to `WorldMap_WP` itself.

Most of them are not things you see as separate objects:

- **Decals**, **destructible windows** and the game's own placeholder actors are the largest groups.
- **`ActorPackInstance`** actors hold the walls and props of a 64 m cell, by category, as instances: one actor per cell and category (named like `API_X63Y86_...`), one instanced component per mesh inside.
- **`BakedFoliageActor`** chunks hold the baked grass and plants, 254 m apart. They are not drawn by Unreal's instanced mesh components, so foliage console commands for instanced meshes do nothing to them.
- **`NavigationDataChunkActor`**, **`CoversStorageDataChunkActor`** and **`RainShadowingActor`** hold baked data per cell: navigation, cover points for the AI, and which ground is under a roof.
- **`WorldPartitionHLOD`** actors are the simplified far views of cells.

The counts of every class, level by level, are on [Maps and levels](/world/maps-and-levels) and [Actors in the levels](/world/actors).

## Logic levels and placeholders

Gameplay is not placed in `WorldMap_WP` alone. Each quest and hub has a **logic level** of its own (`QuestLevels/E06_MQ01_LogicLevel_WP`, `Zalesie_Hub_LogicLevel_WP`, ...), whose actors are mostly the game's **placeholders**:

- `BP_NPCPlaceholder`, `BP_SquadPlaceholder`, `BP_DeadBodyPlaceholder`: where characters spawn.
- `BP_ItemPlaceholder`, `BP_ItemContainerPlaceholder`, `BP_PackOfItems_*`: items and containers.
- `BP_TriggerPlaceholder`, `BP_TeleportPlaceholder`, `BP_MoveToPlaceholder`, `BP_PatrolPlaceHolder`: what quests check and send characters to.
- `BP_AnomalyPlaceholder`, `BP_AnomalySpawnerPlaceholder`, `BP_RadiationFieldPlaceholder`: anomalies and radiation.
- `ContextualActionPlaceholder`: places where characters do something (sit, lean, work).

A placeholder is an editor-side marker. What it spawns, and when, is a record in the config files: [Spawning](/config/spawning) documents `SpawnActorPrototypes`, whose records name the level and the position. Quests switch records on and off.

## Reading the world without opening it

Opening `WorldMap_WP` in the editor costs minutes and many gigabytes. Much of it can be read without that:

- **Every external actor carries its own summary** in the asset registry tag `ActorMetaData`: its class, GUID, bounds and, in the newest layout, its transform. All 690,000 can be read in seconds this way, from the editor's asset registry.
- **A single actor can be loaded by its package** (`unreal.load_asset(<package>)`, then `unreal.find_object` on `<map>.<map>:PersistentLevel.<actor>`) without loading the map.
- **Data layers** are named `DataLayer_<32 hex digits>` in actors; their names and states are on the map's `WorldDataLayers` actor.

Loading world-map actors this way initialises the world map in the editor: every press of Play afterwards spends seconds generating its streaming and holds gigabytes of memory until the editor restarts. And reading a world-map actor can mark its package changed: never save them.

## Making a level of your own

What we learned making a test level for a mod (an indoor range with a meadow and a technician's room):

- **Make it a World Partition level.** Play on a plain level with no data layers crashed the editor; a new World Partition level with nothing but a player start worked, without landscape or weather.
- **Characters need a navigation mesh.** An NPC whose spawn record is in a level without a navigation mesh keeps the loading screen up forever. Add a `NavMeshBoundsVolume`; the shipped editor does not build navigation for a World Partition level from inside, so set the navigation data to generate at runtime (`RuntimeGeneration` Dynamic, rebuild at load), and the mesh is made when play starts.
- **A level with no landscape shows a dialog** ("Sound manager was initialized before landscape"): the game's ambient sound scatter reads the landscape. A tiny hidden landscape makes it go away.
- **Actors placed by script are loaded by region.** In a World Partition level many actor classes are spatially loaded by default, so after an editor restart they are missing until their region is loaded. Set `is_spatially_loaded` to false on what must always be there.
- **A change made by Python to an existing actor is not saved** unless `modify()` is called on the actor (and its component) first. New actors are saved.
- **Rain falls indoors** in a level of your own: what is under a roof comes from baked rain shadow tiles that only the world map has. See [Lighting, weather and foliage](/world/lighting-weather-and-foliage).
- **Large textures import as virtual textures** in this project, and a plain material sampler fails on them only when play runs (`requires non-virtual texture`). Turn virtual texture streaming off on such textures, or sample them as virtual.

## Where this section comes from

```kit source
```

The counts are from the kit at game version 2.1.0, every level actor's class from its own file. The statements about reading the world, the placeholders and making a level come from our own work in the editor between November and December 2026.
