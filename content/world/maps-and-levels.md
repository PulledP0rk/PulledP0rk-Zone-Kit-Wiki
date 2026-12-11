---
title: Maps and levels
description: Every map file of the Zone Kit, and every level with its placed actors counted by class: the open world, the logic levels of quests and hubs, test maps, cutscene levels and tool levels.
order: 10
status: draft
updated: 2026-12-09
game: 2.1.0
---

A **map** is a `.umap` file: what the editor opens. A **level** here is a map with actors saved in files of their own (World Partition), so its actors can be counted. The tables give every map, then every level with its actors by class; a class that is a Blueprint links to its sheet.

## Every map

```kit world maps
```

## The open world

```kit world levels _Stalker_2/maps/_Stalker2_WorldMap/WorldMap_WP
```

## Quest and hub logic levels

The levels that hold each quest's and hub's placeholders, triggers and scripted actors. Their names follow the episodes: `E06_MQ01` is episode 6, main quest 1; `SQ` is a side quest.

```kit world levels _Stalker_2/maps/_Stalker2_WorldMap/QuestLevels
```

## Cutscene levels

```kit world levels _Stalker_2/Cutscenes
```

## Audio level instances

Level instances that hold the sound actors of cutscenes and quests (emitters, reverb volumes), placed into the scenes they belong to.

```kit world levels _STALKER2/Audio/LevelInstances
```

## Other levels

Initialising maps, test maps, architecture and tool levels, and the levels of plugins.

```kit world levels _Stalker_2/maps/Initializing_Maps, _Stalker_2/maps/Test_Maps, _Stalker_2/architecture, _Stalker_2/TechArt, Maps, ID_workingfolder, DialogDirectionTool, HoudiniEngine, ReferenceHolder, Developers
```

## Where this page comes from

```kit source
```