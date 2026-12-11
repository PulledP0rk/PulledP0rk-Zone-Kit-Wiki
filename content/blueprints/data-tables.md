---
title: Data tables
description: Every data table in the Zone Kit outside the interface, every row and value: light presets, environment particles, gameplay tags, Wwise surfaces, tool tables and the input dead zones.
order: 120
status: draft
updated: 2026-12-09
game: 2.1.0
---

A data table is a list of rows of one struct, edited like a spreadsheet in the editor. The game's data is mostly in config files ([Config Data](/config)); data tables hold what Blueprints and editor tools read. The tables the interface reads are on [Styles, fonts and UI data](/interface/styles-and-data). This page is every other table, each with every row.

How to read a table: the line above it names its row struct (linked when it is a Blueprint struct, on [Enums and structs](/blueprints/enums-and-structs)) and the asset. A table with six columns or fewer is drawn as columns; a wider one gives each row's values on its line. A table of more than 1,000 rows shows its first 40 and links to all of them as a CSV file.

```kit tables all
```

## /Game/GameLite/GameData

### DT_DynamicParticles

```kit table DT_DynamicParticles
```

### DT_MeshSoundPlacer

```kit table DT_MeshSoundPlacer
```

### DT_StaticParticles

```kit table DT_StaticParticles
```

### DT_TokenTags

```kit table DT_TokenTags
```

## /Game/_STALKER2/Audio/WwiseAudio

### DefaultGeometrySurfacePropertiesTable

```kit table DefaultGeometrySurfacePropertiesTable
```

### DefaultReverbAssignmentTable

```kit table DefaultReverbAssignmentTable
```

## /Game/_STALKER2/GameDesign/InteractiveObjects

### DT_01LightColorRelightBase

```kit table DT_01LightColorRelightBase
```

### DT_01LightRadiusRelightBase

```kit table DT_01LightRadiusRelightBase
```

### DT_Light_Cin_Color

```kit table DT_Light_Cin_Color
```

### DT_Light_Cin_Radius

```kit table DT_Light_Cin_Radius
```

### DT_Light_Color_Fluorescent

```kit table DT_Light_Color_Fluorescent
```

### DT_Light_Color_Hubs

```kit table DT_Light_Color_Hubs
```

### DT_Light_Color_Hubs2

```kit table DT_Light_Color_Hubs2
```

### DT_Light_Color_Hubs3

```kit table DT_Light_Color_Hubs3
```

### DT_Light_Color_Overwrite

```kit table DT_Light_Color_Overwrite
```

### DT_Light_Color_Unique

```kit table DT_Light_Color_Unique
```

### DT_Light_Color_W

```kit table DT_Light_Color_W
```

### DT_Light_LA_Color

```kit table DT_Light_LA_Color
```

### DT_Light_OS_Color_Hubs

```kit table DT_Light_OS_Color_Hubs
```

### DT_Light_OS_Color_Hubs2

```kit table DT_Light_OS_Color_Hubs2
```

### DT_Light_OS_Color_Hubs3

```kit table DT_Light_OS_Color_Hubs3
```

### DT_Light_OS_Radius_Hubs

```kit table DT_Light_OS_Radius_Hubs
```

### DT_Light_OS_Radius_Hubs2

```kit table DT_Light_OS_Radius_Hubs2
```

### DT_Light_OS_Radius_Hubs3

```kit table DT_Light_OS_Radius_Hubs3
```

### DT_Light_Radius_Fluorescent

```kit table DT_Light_Radius_Fluorescent
```

### DT_Light_Radius_Hubs

```kit table DT_Light_Radius_Hubs
```

### DT_Light_Radius_Hubs2

```kit table DT_Light_Radius_Hubs2
```

### DT_Light_Radius_Hubs3

```kit table DT_Light_Radius_Hubs3
```

### DT_Light_Radius_Hubs3_EV

```kit table DT_Light_Radius_Hubs3_EV
```

### DT_Light_Radius_Overwrite

```kit table DT_Light_Radius_Overwrite
```

### DT_Light_Radius_SIRCAA

```kit table DT_Light_Radius_SIRCAA
```

### DT_Light_Radius_Unique

```kit table DT_Light_Radius_Unique
```

### DT_Light_Radius_W

```kit table DT_Light_Radius_W
```

## /Game/_STALKER2/SkeletalMeshes/creatures

### DT_bloodsucker_region_variation_table

```kit table DT_bloodsucker_region_variation_table
```

## /Game/_Stalker_2/Blueprints/ActorChanger

### DT_ActorsToChange

```kit table DT_ActorsToChange
```

## /Game/_Stalker_2/Blueprints/AssetConstructor

### DT_LandTemplates

```kit table DT_LandTemplates
```

## /Game/_Stalker_2/Blueprints/ElectricNet

### DT_PowerLinesTypes

```kit table DT_PowerLinesTypes
```

## /Game/_Stalker_2/Blueprints/EnvironmentTools

### DT_BrickConstructorReplacer

```kit table DT_BrickConstructorReplacer
```

## /Game/_Stalker_2/Blueprints/HistogramTool

### DT_MaterialThreshold

```kit table DT_MaterialThreshold
```

## /Game/_Stalker_2/Blueprints/SocketSpawner

### DT_AssetSpawner

```kit table DT_AssetSpawner
```

## /Game/_Stalker_2/Blueprints/TechArt

### DT_Cells_WorldMap_WP

```kit table DT_Cells_WorldMap_WP
```

## /Game/_Stalker_2/TechArt/FakeInteriorLightHelper

### DT_Windows

```kit table DT_Windows
```

## /Game/_Stalker_2/data/input

### DT_DeadZoneConfigs

```kit table DT_DeadZoneConfigs
```

## Where this page comes from

```kit source
```