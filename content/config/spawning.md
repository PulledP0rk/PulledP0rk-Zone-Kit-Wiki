---
title: Spawning and the living world
description: The 130,000 spawn records that place every character, crate, anomaly and trigger in the levels, and the lair and A-Life files that decide what turns up by itself.
order: 100
status: draft
updated: 2026-12-08
game: 2.1.0
---

Two things fill the Zone. The first is placed by hand: a level designer put a crate, a guard, an anomaly or a trigger at an exact spot, and the editor wrote that spot down as a **spawn record**. The second is rolled while you play: **lairs** that mutants and factions live in and respawn at, and the **A-Life director** that stages encounters near the player.

This page covers both. What the records point at is on other pages:

- the characters and mutants themselves: [NPCs and factions](/config/npcs), [Mutants](/config/mutants)
- what a stash or a crate holds: [Loot, stashes and trade](/config/loot-and-trade)
- anomalies and artifact spawners: [Anomalies, artifact spawns and emissions](/config/anomalies-and-emissions)
- crates, doors and other objects: [World objects and physics](/config/world-objects)

## What a spawn record is

A spawn record is one block in one file. The file is named after the record, and the record is named by 32 hexadecimal digits. Here is a snork standing in the world:

```cfg
// SpawnActorPrototypes/WorldMap_WP/022904C24216B79CBED77F865CE1FF86.cfg

// BP_NPCPlaceholder_C_UAID_2CF05D9D9D926DFC01_1998679815
022904C24216B79CBED77F865CE1FF86 : struct.begin
   SID = 022904C24216B79CBED77F865CE1FF86
   SpawnOnStart = true
   PositionX = 193241.853439
   PositionY = 383634.625083
   PositionZ = 653.874728
   RotatorAngleYaw = -154.999999
   RotatorAnglePitch = 0.0
   RotatorAngleRoll = 0.0
   ScaleX = 1.0
   ScaleY = 1.0
   ScaleZ = 1.0
   TextAboveActor =
   DLC = None
   LevelName = WorldMap_WP
   PlaceholderActorGuid = 4LVTDW8ENL3VE2UYS3TEIOYLW
   PlaceholderMapPath = /Game/_Stalker_2/maps/_Stalker2_WorldMap/WorldMap_WP
   MeshPath = SkeletalMesh'/Game/_STALKER2/SkeletalMeshes/creatures/snork/SK_snork_01.SK_snork_01'
   SpawnedPrototypeSID = Snork
   OverrideRank = false
   SpawnType = ESpawnType::Obj
   HP = 100
   DamageMultiplier = 1
   MoveSpeedMultiplier = 1.0
   PsyNPCType = EPsyNPCType::None
   CanBeWounded = true
   AllowSpawnOnIsolatedNavMesh = true
struct.end
```

Three things to read off it.

- **The record is a pointer, not the thing.** `SpawnType` says what kind of thing stands here, and `SpawnedPrototypeSID` names its prototype in another file. The snork's health, attacks and looks are in the mutant files. The record only says where, and a few things about this one snork.
- **The comment on the first line is the editor's.** GSC's level designers place a placeholder actor in the level, and an export writes one record per placeholder. The comment is that actor's name. `PlaceholderActorGuid` and `PlaceholderMapPath` tie the record back to it.
- **Positions are in centimetres.** They are Unreal units in the level the record belongs to. The world map runs to about 8 kilometres on each side.

Other files refer to a record by its `SID`. A quest that waits for the player to enter an area names a trigger record, and a dialog that needs a particular character names that character's record.

> [!IMPORTANT]
> The Zone Kit's editor does not read these files one by one. It loads a single prebuilt file, `SpawnActorPrototypes.cfg.bin`, that holds every record, and the loose files are the sources that file was made from. We tested this in the editor: a new loose record file in the kit's own `GameData` was counted and then ignored. A mod adds or changes records through its own files, as described on [Loading and patching](/config/loading-and-patching).

## The base record

```config file SpawnActorPrototypes
The template a spawn record starts from: every shared key at its empty value.
```

The base file is one block, and it is the shortest list of what any record may carry whatever its kind. The values in it are placeholders. What the keys hold in real records is in the tables further down.

```config keys SpawnActorPrototypes
```

## The record files

```config file SpawnActorPrototypes/*
Every placed thing in every level: one record per file, one folder per level.
```

The folder holds 130,718 files, which is more than five of every six config files in the game.

| Where | Files | What is in it |
|---|---|---|
| `WorldMap_WP/` | 82,612 | The game world itself. |
| `WorldMap_WP/<quest>/` | 14,674 | 382 sub-folders, one per quest or hub, named like `E02_MQ03_LogicLevel_WP`. They hold what a quest adds to the world. |
| `map_P_.../` | 15,719 | 32 folders named after buildings, such as `map_P_bld_uni_yantar_ABK_01_2` with 8,995 records. |
| test and demo maps | about 9,000 | Folders such as `TestMap_Balance` and `DemoMap_Anomalies`. They are GSC's own test levels. |
| directly in the folder | 100 | Older exports named after a place, such as `01_GluhoyLug.cfg`. A file here may hold several records. |

A record says which of these it belongs to in its own `LevelName`.

### Keys most records carry

These keys do not depend on the kind of record. The **Uses** column counts all 130,688 records.

```config keys SpawnActorPrototypes/*
@only SID, SpawnType, SpawnOnStart, SpawnedPrototypeSID, MeshPath, PositionX, PositionY, PositionZ, RotatorAngleYaw, RotatorAnglePitch, RotatorAngleRoll, ScaleX, ScaleY, ScaleZ, LevelName, PlaceholderActorGuid, PlaceholderMapPath, TextAboveActor, DLC, NodePrototypeVersion, NodeCreationVersion, DataLayers
SID: The record's name: 32 hexadecimal digits, the same as the file's name. Quests and dialogs refer to the record by it.
SpawnType: The kind of record. The kinds are listed in the next section.
SpawnOnStart: Read from its name: whether the thing is there from the start, or waits until something spawns it. `true` in about five records of six. A few files write `1` and `0`.
SpawnedPrototypeSID: The prototype of what is spawned. Which file it is looked up in depends on `SpawnType`: an object prototype for a character, an anomaly prototype for an anomaly, and so on.
MeshPath: A model: the body of a character, the mesh of a crate or of an item.
PositionX: The position in the level, in centimetres.
RotatorAngleYaw: The turn round the vertical axis, in degrees. `Pitch` and `Roll` are the other two turns.
ScaleX: The scale along each axis. `1.0` on about three records in four. Read from the values: a record that is a volume carries its size here, which is where the very large numbers come from.
LevelName: The level the record belongs to, written as its folder: `WorldMap_WP`, or `WorldMap_WP/E02_MQ03_LogicLevel_WP` for a quest's records.
PlaceholderActorGuid: The identifier of the editor actor the record was exported from.
PlaceholderMapPath: The map that actor is in.
TextAboveActor: A label for the placeholder in the editor. Blank on all but eight records.
DLC: Which part of the game the record belongs to. `None` on 94,968 records, `BaseGame` on 7,732.
NodePrototypeVersion: With `NodeCreationVersion`, version numbers written by the export on about one record in eight.
DataLayers: Read from its name: the Unreal data layers the placed actor is in.
```

## The kinds of record

`SpawnType` decides which other keys a record has. The game knows 44 spawn types, and the shipped levels use 37 of them. The table lists the 37, most common first, with the keys only that kind uses.

```config kinds SpawnActorPrototypes/*
DestructibleObject: A breakable thing: a window pane, a crate, a bottle. More than half of all records. `SpawnedPrototypeSID` names an entry of `DestructibleObjectPrototypes.cfg`.
ContextualAction: A spot where a character plays an animation: standing guard, sitting on a chair, a mutant resting. `ContextualActionSID` names the action.
Anomaly: One anomaly. `SpawnedPrototypeSID` names an entry of `AnomalyPrototypes.cfg`.
Trigger: A volume that other files refer to: a box, a cylinder, a sphere or a free shape. Quests name triggers to know when the player enters a place, and lairs and shelters name them as their areas.
PackOfItems: A small loot pile. `PackOfItemsPrototypeSID` names an entry of `PackOfItemsGroupPrototypes.cfg`.
Obj: One character or mutant. `SpawnedPrototypeSID` names its prototype.
Radiation: A radiation zone: a volume and a strength.
Item: One item lying in the world. `ItemSID` names it.
ElectroAnomaly: An electric anomaly. It carries the precomputed paths of its arcs, which makes these the longest records.
AnomalySpawner: A field of anomalies with several layouts. Each layout is a list of anomaly records or of positions.
ItemContainer: A stash: a backpack, a bag, a safe or a chest, with what it holds.
Squad: A group of characters spawned together.
DeadBody: A corpse lying in the world.
SoapBubbleAnomaly: A bubble anomaly, with the place its bubble starts from.
Shelter: Read from its name: a place to shelter in. A list of volumes and of the factions kept out.
LairSpawner: A lair: a place that a faction or a pack of mutants lives in. `LairPrototypeSID` names an entry of `GenericLairPrototypes.cfg`.
Marker: A named place. `SpawnedPrototypeSID` names an entry of `MarkerPrototypes.cfg`.
MoveToPath: A path of points for characters to walk.
WeatherSelection: A volume with a weather rule of its own. `VolumeSID` names an entry of `WeatherSelectionPrototypes.cfg`.
PillowAnomaly: An anomaly of the kind `PillowAnomaly`, with the kind of ground it sits on.
FastTravelSecondaryPoint: A second arrival point of a guide's destination.
ArtifactSpawner: A place where artifacts appear. `SpawnedPrototypeSID` names an entry of `ArtifactSpawnerPrototypes.cfg`.
Patrol: A patrol route: points, waiting times and the links between the points.
PsyAnomaly: A psi anomaly, with its size.
ALifeGroup: A volume that chooses which group of A-Life scenarios plays inside it.
SafeZone: Read from its name: a safe area. A list of volumes and of the factions kept out.
FastTravelPoint: The arrival point of a guide's destination. `FastTravelDestinationPrototypeSID` names an entry of `FastTravelDestinationPrototypes.cfg`.
LightningBallAnomaly: A ball lightning anomaly, with the box it lives in and the points it moves between.
OnlineModifierZone: A box with distances of its own. What the distances change is not confirmed.
Hub: A settlement: its marker, its area, and the doors that lock.
DailyScheduleZone: A box tied to a daily schedule. `VolumeDailySchedulePresetSID` names an entry of `DailySchedulePrototypes.cfg`.
ClickerAnomaly: An anomaly of the kind `ClickerAnomaly`.
FogVolume: A volume with fog settings of its own.
GuardZone: A box. Five records.
TeleportPoint: Three records, each with an empty `TeleportGroupSID`.
PSYControllerAnomaly: One record: the anomaly and the artifact it guards.
Searchpoint: One record.
```

The seven types no shipped record uses are `ArtifactKlondike`, `FactionWar`, `FlashlightOnZone`, `Reinforcer`, `UnitSpawner`, and the two that are not real kinds, `None` and `GetCount`.

The sections below go through the kinds a mod is most likely to touch, a few keys at a time. In each table the **Uses** column counts every record that writes the key, of any kind. Where a key is shared by several kinds, the note says so.

### Characters and mutants

An `Obj` record is one living thing. `SpawnedPrototypeSID` is its prototype, such as `GeneralNPC_Monolith_Stormtrooper`, `Blinddog` or `Snork`. There are 4,204 of them.

```config keys SpawnActorPrototypes/*
@only HP, DamageMultiplier, MoveSpeedMultiplier, CanBeWounded, PsyNPCType, OverrideRank, Rank, OverrideFaction, CombatTacticsOverride, AllowSpawnOnIsolatedNavMesh, DisableRagdollForQuestProtection, AllowNightVisionForQuestNPC, AllowsQuestSave, EnableSmartLootIfPossible, VolumetricCoverRestrictions
HP: `100` on nearly every character.
DamageMultiplier: `1` on all but one.
MoveSpeedMultiplier: `1` on all but four.
PsyNPCType: `None`, or `PsyNPC` and `PsyPhantom` on ten records.
OverrideRank: With `true`, the record sets the rank itself in `Rank`. Squads and bodies have the pair as well.
Rank: The rank, where `OverrideRank` is `true`. Stashes use the same key for a rank of their own.
OverrideFaction: A faction for this one character or squad.
CombatTacticsOverride: `None` on nearly all, `Attack` or `Hold` on a few.
DisableRagdollForQuestProtection: With `AllowNightVisionForQuestNPC` and `AllowsQuestSave`, a switch set on quest characters and quest squads.
EnableSmartLootIfPossible: Read from its name: the body may use the smart loot of `StashPrototypes.cfg`. Set on characters, squads, bodies and lairs.
```

> [!WARNING]
> A character needs ground it can walk on. In our tests in the editor, a character record in a level that had no navigation mesh kept the loading screen up for good.

A `Squad` record spawns a group at one spot. It lists its members in one of two ways: by prototype and count, or as a list of character records.

```config keys SpawnActorPrototypes/*
@only SpawnedGenericMembers, SquadMembersQuestSIDs, SpawnInRadius, RespawnMembers, MaxRespawnCount, InfiniteRespawn, RespawnOnNPCCount, RespawnPoints, MainInfoTopicOwner
SpawnedGenericMembers: Members by prototype: each entry is a prototype and how many of it. Filled in on 655 squads.
SquadMembersQuestSIDs: Members as a list of `Obj` records, by `SID`. Filled in on 663 squads.
SpawnInRadius: How far from the record's position the members may appear. `100` on most.
RespawnMembers: `true` on 133 squads, and those carry `MaxRespawnCount`, `InfiniteRespawn`, `RespawnOnNPCCount` and `RespawnPoints`.
MainInfoTopicOwner: Another record, by `SID`.
```

A `DeadBody` record is a corpse. `SpawnedPrototypeSID` says whose.

```config keys SpawnActorPrototypes/*
@only DeadPose, CorpsePrototypeSID, DecalsMaterialSID, DisablePhysics, DisableCollision, DisableDespawn, DisableLoot, DisableDrag, CorpseStashSID
DeadPose: The animation the body is frozen in.
CorpsePrototypeSID: An entry of `CorpsePrototypes.cfg`, such as `LightlyDamaged` or `HeavilyDamaged`.
DecalsMaterialSID: A name such as `SmallCaliber`, `Knife` or `ExplosionGas`. Read from the names: what the wounds look like.
DisablePhysics: `true` on nearly all: the body stays as posed.
DisableDespawn: `true` on nearly all: the body stays for good.
DisableLoot: `true` on fifty bodies.
CorpseStashSID: An item generator for what the body carries, on 57 bodies.
```

### Loot

An `Item` record is one item on the ground or on a shelf.

```config keys SpawnActorPrototypes/*
@only ItemSID, AmmoCount, Durability, UpgradeSID, AttachmentSID, DisablePhysicsAndCollision
ItemSID: The item. `SpawnedPrototypeSID` repeats it.
AmmoCount: Rounds in a weapon.
Durability: The item's condition, from `0` to `1`.
UpgradeSID: Upgrades already installed, separated by commas.
AttachmentSID: Attachments already fitted, separated by commas.
DisablePhysicsAndCollision: The thing stays exactly where it was placed. `true` on a quarter of the items and on most stashes; loot piles have the key too.
```

An `ItemContainer` record is a stash. `SpawnedPrototypeSID` names the kind of box in `ItemContainerPrototypes.cfg`: `Backpack`, `Bag`, `SmallSafe`, `BlueBox`, `BigSafe`.

```config keys SpawnActorPrototypes/*
@only ItemGeneratorSettings, StashPrototypeSID, ClueVariablePrototypeSID, IsLootedOnDifficulties, bRandomChancesForSeparateItems
ItemGeneratorSettings: What is inside, with one block per player rank. Breakable objects write the key too and leave it blank on most. 1,233 stashes and 3,055 crates fill it in.
ItemGeneratorSettings.PlayerRank: The player rank the block is for.
ItemGeneratorSettings.ItemGenerators: The item generators rolled at that rank.
ItemGeneratorSettings.ItemGenerators.PrototypeSID: An item generator, from any of the generator files and not only the one the link shows.
StashPrototypeSID: One or more entries of `StashPrototypes.cfg`, separated by commas. Filled in on 920 stashes, where `StashMedicine_Smart,Stash_Ammo_Smart_CommonRare` is the usual pair, and on 26 crates. Blank or `Empty` everywhere else.
ClueVariablePrototypeSID: An entry of `GlobalVariablePrototypes/CluePrototypes.cfg`. `EmptyInherited` on nearly all; 76 records name a clue of their own.
IsLootedOnDifficulties: `Stalker` on 43 stashes. Read from its name: the stash is already empty on that difficulty.
```

The generators and the stash prototypes are explained on [Loot, stashes and trade](/config/loot-and-trade). A container placed by a record can also be filled and emptied by quests, which name the record. We tested that in the editor's play mode.

A `PackOfItems` record is a loot pile. Its one key of note names the pile in `PackOfItemsGroupPrototypes.cfg`. All 4,782 records have the same `SpawnedPrototypeSID`, `PackOfItemsBase`.

```config keys SpawnActorPrototypes/*
@only PackOfItemsPrototypeSID
```

A `DestructibleObject` record is something that breaks. `SpawnedPrototypeSID` names an entry of `DestructibleObjectPrototypes.cfg`, and one of them, `D_GlassWindow_01`, accounts for 15,441 records. A crate that drops loot when broken carries `ItemGeneratorSettings`, described above.

```config keys SpawnActorPrototypes/*
@only bForceCodePhysicsDisabled, bWakeUpOnStart, TileOffsetIndex, SignalReceivers, SignalSenders
bForceCodePhysicsDisabled: `false` on nearly all.
bWakeUpOnStart: `false` on nearly all.
SignalReceivers: On 138 records, with `SignalSenders`: links to other things, by identifier, that are told when this one is destroyed.
```

### Anomalies and radiation

Eight spawn types are anomalies: `Anomaly` for the ordinary ones, and one type each for the kinds that need data of their own. `SpawnedPrototypeSID` names the anomaly in `AnomalyPrototypes.cfg`. The most placed are `ExpulsionAnomaly`, `ElectroAnomaly`, `CarouselAnomaly` and `ClassicFireAnomaly`.

```config keys SpawnActorPrototypes/*
@only ShouldTraceOnOverlap, DisableSpawnAndStrafeInThisAnomaly, OverrideArtifactSpawnLocation, ElectroBakedData, BubbleInitialLocation, PillowAnomalyBiomeType, CollisionSize, PSYControllerArtifactItemSID, PSYControllerArtifactLocation, LightningBallLiveBoxExtent, LightningBallPathUsage, LightningBallNavigationPoints, ClickerAnomalyArtifactJumpPositions
ShouldTraceOnOverlap: Set on every anomaly. `true` on most electric anomalies, `false` on nearly everything else.
DisableSpawnAndStrafeInThisAnomaly: Read from its name: artifacts neither appear in this anomaly nor move about in it.
OverrideArtifactSpawnLocation: A position for the artifact, relative to the anomaly. All zeros on most records that have it.
ElectroBakedData: On an `ElectroAnomaly`: a list of arcs, each with a start point, an end point and a surface direction. 189,897 arcs over 2,101 records.
BubbleInitialLocation: On a `SoapBubbleAnomaly`.
PillowAnomalyBiomeType: On a `PillowAnomaly`.
CollisionSize: On a `PsyAnomaly` and on the one `PSYControllerAnomaly`.
PSYControllerArtifactItemSID: On the one `PSYControllerAnomaly`: the artifact it guards.
LightningBallLiveBoxExtent: On a `LightningBallAnomaly`, with `LightningBallNavigationPoints` and `LightningBallPathUsage`: the box it lives in and the points it moves between.
ClickerAnomalyArtifactJumpPositions: On a `ClickerAnomaly`. Blank on all ten.
```

An `AnomalySpawner` record is a field whose anomalies are not always in the same place.

```config keys SpawnActorPrototypes/*
@only AnomaliesPresets, StartPresetID, PresetIndex
AnomaliesPresets: A list of layouts. A layout is either a plain list of anomaly records by `SID`, or `AnomaliesSpawnData`.
AnomaliesPresets.AnomaliesSpawnData: A layout written out in full: an anomaly prototype and a list of positions.
StartPresetID: Which layout the field starts with.
PresetIndex: Set on 98 records.
```

A `Radiation` record is a volume. It has the shape keys of a trigger, described under [Volumes and zones](#volumes-and-zones), and these of its own.

```config keys SpawnActorPrototypes/*
@only Radioactivity, GeigerTriggerOffset, GeigerCurve, PostEffectProcessorSID, RadiationCycleSpeedPostEffectSID, NavModifierVolume, EffectPrototypeSIDs
Radioactivity: The strength, as a preset. `Medium` on half of them.
GeigerTriggerOffset: A distance. Read from its name: how far outside the volume the Geiger counter starts to click. `250` on most.
PostEffectProcessorSID: With `RadiationCycleSpeedPostEffectSID`, the screen effects of being irradiated. The same two names on every record.
NavModifierVolume: The identifier of a navigation volume that goes with the zone.
EffectPrototypeSIDs: On 82 records, always `RadBlockFieldDamage`.
```

### Places for characters

A `ContextualAction` record is a spot and an animation to play there. There are 23,308, and they are what makes a camp look lived in.

```config keys SpawnActorPrototypes/*
@only ContextualActionSID, InLocationRotation, CenterLocationRotation, CanInteractWithPlayer, ContextualActionPreconditions, AttachReferences
ContextualActionSID: The action: a file of `ContextualActionBlueprintPrototypes`. `CA_stand` is the most placed, then the resting spots of mutants such as `CA_Jerboa` and `CA_Blinddog`.
InLocationRotation: Positions and turns: where the character walks in.
CenterLocationRotation: A position and a turn: where the action is centred.
CanInteractWithPlayer: `true` on nearly all.
ContextualActionPreconditions: Conditions for the spot to be usable, filled in on 1,809 records. Each has a `Type` and the keys of that type.
ContextualActionPreconditions.Type: The kinds in use are `NPCPrototype`, `Weather`, `GlobalVariable`, `AllowedAgentType`, `ItemInInventory` and `Faction`.
ContextualActionPreconditions.AllowedUserRestriction: For `NPCPrototype`: the one character who may use the spot.
ContextualActionPreconditions.Weather: For `Weather`: the kinds of weather the condition is about.
ContextualActionPreconditions.GlobalVariableName: For `GlobalVariable`: the variable, with `ShouldBeTrue`.
ContextualActionPreconditions.AllowedFactions: For `Faction`: the factions that may use the spot.
AttachReferences: Props the action uses. Filled in on 11 records.
```

Contextual actions themselves are on [Dialogs and contextual actions](/config/dialogs).

A `Patrol` record is a route with waiting times, and a `MoveToPath` record is a plain path of points.

```config keys SpawnActorPrototypes/*
@only PatrolPoints, StartWaitTime, MaximumCount, MinPatrolNeed, AvrAgentDiameter, AllowFactions, Path
PatrolPoints: The points of a patrol.
PatrolPoints.StayTimeMin: With `StayTimeMax`, how long a character waits at the point.
PatrolPoints.PatrolPointLinks: The points that may come next, each with a weight.
AllowFactions: The factions that may walk the patrol.
Path: The points of a `MoveToPath` record, each a place and a way of moving.
```

### Volumes and zones

A `Trigger` record is a volume with a name. It does nothing by itself. Other files name it.

```config keys SpawnActorPrototypes/*
@only TriggerShape, FreeformTriggerVertices, FreeformTriggerHeight, SimplifiedOverlap
TriggerShape: The shape. A box, cylinder or sphere takes its size from the record's scale. Radiation zones and the zone kinds below have the key as well.
FreeformTriggerVertices: For a free shape: the corners of its outline.
FreeformTriggerHeight: For a free shape: its height.
```

Several other kinds are a volume with a job. They have the shape keys above, and these of their own.

```config keys SpawnActorPrototypes/*
@only VolumeSID, Priority, bForceWeather, PostProcessConfig, DisableWeatherVisual, ALifeScenariosGroupSID, ScenariosGroupPriority, VolumeDailySchedulePresetSID, FogDensity, FogDensitySecond, OverrideGlobalFogSettings, LerpTime, OnlineModifierDistance, GlobalOnlineModifierDistance
VolumeSID: On a `WeatherSelection`: the weather rule, an entry of `WeatherSelectionPrototypes.cfg`.
Priority: On a `WeatherSelection` and a `FogVolume`. Read from its name: which volume wins where two overlap.
ALifeScenariosGroupSID: On an `ALifeGroup`: a scenario group of the A-Life director, described further down.
ScenariosGroupPriority: On an `ALifeGroup`.
VolumeDailySchedulePresetSID: On a `DailyScheduleZone`: an entry of `DailySchedulePrototypes.cfg`.
FogDensity: On a `FogVolume`, with `FogDensitySecond`, `OverrideGlobalFogSettings` and `LerpTime`.
OnlineModifierDistance: On an `OnlineModifierZone`, with `GlobalOnlineModifierDistance`.
```

`Shelter`, `SafeZone` and `Hub` records do not have a shape of their own. They are made of other records.

```config keys SpawnActorPrototypes/*
@only Volumes, RestrictedFactions, KillRestrictedFactions, MarkerSID, CloseDoorRadius, UnlockDoorTime, HubOwnerGuid, LockReceivers, UnlockReceivers
Volumes: The areas the record is made of. On a shelter or a safe zone it is a list, and each entry names a `Trigger` record with `Volume`. On a hub it is a plain list of records. On a lair it holds three named lists.
Volumes.Volume: A `Trigger` record, by `SID`.
Volumes.RestrictorVolume: An identifier that is not a spawn record.
Volumes.LairCoreVolumes: On a lair: `Trigger` records, by `SID`.
Volumes.LairTerritoryVolumes: On a lair: `Trigger` records, by `SID`.
Volumes.NavModifierVolumes: On a lair: identifiers of navigation volumes, which are not spawn records.
RestrictedFactions: The factions kept out, such as `Mutant`, `Bandits` or `Monolith`.
KillRestrictedFactions: On a safe zone. `true` on four of them.
MarkerSID: On a hub: its name on the map.
CloseDoorRadius: On a hub, with `UnlockDoorTime`, `LockReceivers` and `UnlockReceivers`: its doors.
```

## Lairs

A lair is a place where characters live, and where more appear when the ones there are killed. A lair is set up in two steps. A `LairSpawner` spawn record puts it in the world and marks out its area. A **lair prototype** says who may live in it and in what numbers.

### The lair record

Of the 449 `LairSpawner` records, most are written like this:

```cfg
SpawnType = ESpawnType::LairSpawner
LairPrototypeSID = SmallLivingSpace
LairType = ELairType::ALifeLair
CanBeCaptured = true
CanAttack = true
CanDefend = true
InitialInhabitantFaction = Zombie
ActiveLair = false
LairPreferredSpawnType = ELairPreferredSpawnType::CoreVolume
Volumes : struct.begin
   LairCoreVolumes : struct.begin
      [0] = 6F671C3048174E60A6CBC6B1736B5C05
   struct.end
   LairTerritoryVolumes : struct.begin
      [0] = E52A9C15400F16CAE80215A509AE52ED
   struct.end
struct.end
MinSpawnRank = ERank::Veteran
MaxSpawnRank = ERank::Master
```

The lair's areas are the `Volumes` of the table just above. The rest of its keys:

```config keys SpawnActorPrototypes/*
@only LairPrototypeSID, LairType, InitialInhabitantFaction, CanBeCaptured, CanAttack, CanDefend, ActiveLair, LairPreferredSpawnType, MinSpawnRank, MaxSpawnRank, RestrictionRadius, bRestrictorVolumeEnabled, AllowSpawnInShelter, PossibleInhabitantFactions
@depth 1
LairPrototypeSID: The lair prototype: an entry of `GenericLairPrototypes.cfg`. The most used are `BigLivingSpace`, `SmallLivingSpace`, `RestingLairDefault` and `GenericHumansAndMutants`.
InitialInhabitantFaction: Who lives there to begin with, in place of the prototype's own.
CanBeCaptured: Read from the names: whether another faction can take the lair. `CanAttack` and `CanDefend` are whether its inhabitants go out against other lairs and come to the defence of their own.
LairPreferredSpawnType: Which of the lair's areas new inhabitants appear in.
MinSpawnRank: With `MaxSpawnRank`, a range of ranks.
RestrictionRadius: `60000` on most.
PossibleInhabitantFactions: On 179 records: the lair's own list of factions, written like the prototype's below, in place of the prototype's.
```

### Lair prototypes

```config file LairPrototypes
The template of a lair prototype, filled in with one example faction.
```

```config file LairPrototypes/GenericLairPrototypes
The 74 kinds of lair: which factions and mutants may live in each, and how many appear at each player rank.
```

The entries fall into the groups GSC's comments in the file name: general lairs (`BigLivingSpace`, `WildField`), one per faction (`Neutrals`, `Duty`, `Monolith`), faction guards, mutants (`Blinddog`, `Bloodsucker`, `Poltergeist`) and zombies.

A prototype is nested four levels deep, and each level is keyed by a name:

1. `PossibleInhabitantFactions` has one block per **faction** that may live in the lair.
2. Each faction has `SpawnSettingsPerPlayerRanks` with one block per **player rank**: `Newbie`, `Experienced`, `Veteran`, `Master`.
3. Each rank has `SpawnSettingsPerArchetypes` with one block per **character prototype** that may appear, such as `GeneralNPC_Duty_CloseCombat`.

So the answer to "what will I meet in this lair" depends on the faction that holds it and on how far the player has come.

```config keys LairPrototypes/GenericLairPrototypes
@depth 3
SID: The lair prototype's name, as a lair record writes it in `LairPrototypeSID`.
Preset.InitialInhabitantFaction: The faction that lives there to begin with.
Preset.IsALifePoint: `true` on 54 of the 74 prototypes.
Preset.PossibleInhabitantFactions: The factions that may hold the lair. One block per faction, keyed by the faction's name.
Preset.LairType: Set on one prototype, `RestingLairDefault`, as are the ten keys that follow it.
```

```config keys LairPrototypes/GenericLairPrototypes
@under Preset.PossibleInhabitantFactions.<name>
Faction: The faction. The same as the name of the block.
FactionPriority: `3` on every block.
SpawnSettingsPerPlayerRanks: One block per player rank.
SpawnSettingsPerPlayerRanks.<name>.MaxSpawnQuantity: The most characters of this faction the lair holds at that rank.
SpawnSettingsPerPlayerRanks.<name>.InitialSpawnQuantityPercent: The share of that number present to begin with. `0.5` on most.
SpawnSettingsPerPlayerRanks.<name>.InitialSpawnQuantityRespawnTimeSeconds: Read from its name: the wait before the lair is refilled to its starting number. `180` on nearly all.
SpawnSettingsPerPlayerRanks.<name>.MaxSpawnQuantityRespawnTimeSeconds: Read from its name: the wait before it is refilled to its full number. `480` on nearly all.
SpawnSettingsPerPlayerRanks.<name>.WipeRespawnTimeoutSeconds: Read from its name: the wait after the lair has been wiped out. `480` on nearly all.
SpawnSettingsPerPlayerRanks.<name>.SpawnSettingsPerArchetypes: One block per character prototype that may appear.
SpawnSettingsPerPlayerRanks.<name>.SpawnSettingsPerArchetypes.<name>.MinQuantityPerArchetype: The fewest of that prototype.
SpawnSettingsPerPlayerRanks.<name>.SpawnSettingsPerArchetypes.<name>.SpawnWeight: The prototype's share of the rest. `0` keeps a prototype out at that rank.
```

The base file has the same keys, written once for a single faction:

```config keys LairPrototypes
@depth 3
```

## A-Life

Three files hold the settings of A-Life, the simulation that keeps the Zone populated away from the player and stages encounters near the player. Each is one block of settings, not a list of entries.

### The director

```config file ALifePrototypes/ALifeDirectorScenarioPrototypes
The encounters the A-Life director can stage, and the groups they are drawn from.
```

The file has two lists. **Scenarios** are the encounters: who appears and what they are after. **Scenario groups** are named, weighted sets of scenarios with timings. Which group is in force at a place is set by the `ALifeGroup` spawn records, which are volumes that name a group. Where no volume applies, the three `Default...ScenarioGroup` keys say which group is used.

```config keys ALifePrototypes/ALifeDirectorScenarioPrototypes
@under ALifeDirectorPreset
@skip Scenarios, ScenarioGroups
DefaultSpawnDelayMin: Read from the names: this and the seven keys after it are the timings and squad numbers used when a scenario group or a scenario does not set its own.
DefaultScenarioGroup: The scenario group used where no volume names one.
DefaultEmissionScenarioGroup: The scenario group used during an emission.
DefaultEmptyScenarioGroup: A scenario group with nothing in it.
ALifeScenarioNPCArchetypesLimitsPerPlayerRank: Read from its name: for each player rank, the most of each kind of creature a scenario may bring.
RestrictedObjPrototypeSIDs: Read from its name: character prototypes the director does not use. The shipped list is 51 faction characters.
ProhibitedAgentTypes: Read from its name: kinds of creature the director does not use.
FallbackNPCTypes: Read from its name: what the director falls back on. Bandits, blind dogs, boars and neutral stalkers.
```

A scenario is keyed by its name. There are 73.

```config keys ALifePrototypes/ALifeDirectorScenarioPrototypes
@under ALifeDirectorPreset.Scenarios.<name>
PlayerRequiredRank: The player rank from which the scenario may play. `Newbie` on all but two.
ScenarioSquads: The squads of the encounter. One for a single group, two for a fight between groups.
ScenarioSquads.AgentArchetype: `Human` or `Mutant`, for a squad that is not tied to one prototype.
ScenarioSquads.AgentPrototypeSID: The squad's prototype, for a squad that is: `Blinddog`, `Boar`, `GeneralNPC_Neutral_CloseCombat`.
ScenarioSquads.bPlayerEnemy: Whether the squad is hostile to the player.
ScenarioSquads.RelationGroup: `0` or `1`. Read from the values: squads with different numbers are on opposite sides.
ScenarioSquads.AliveMultiplierMin: Read from the names: the four multipliers set how much of the squad is alive, wounded or already dead when the player arrives.
ScenarioGroupsTarget: What the squads are after: the player, each other, a lair, or a contextual action.
```

A scenario group is keyed by its name as well. There are 13, among them `Global`, `Hub`, `Emission` and `EmptyGroup`.

```config keys ALifePrototypes/ALifeDirectorScenarioPrototypes
@under ALifeDirectorPreset.ScenarioGroups.<name>
@skip ScenarioSIDs
SpawnDelayMin: Read from its name: the shortest wait, in seconds, before the next encounter.
SpawnDelayMax: The longest wait.
PostSpawnDirectorTimeoutMin: Read from its name: the shortest pause of the director after an encounter has been staged.
PostSpawnDirectorTimeoutMax: The longest pause.
```

Each group also has `ScenarioSIDs`: one block per scenario in the group, keyed by the scenario's name, holding a single `ScenarioWeight`. A weight of `0` keeps a scenario in a group without ever picking it.

### The policy

```config file ALifePrototypes/ALifePolicyPrototypes
Limits that keep the simulation in check: how many corpses lie about, and when emptied lairs are refilled.
```

```config keys ALifePrototypes/ALifePolicyPrototypes
@under Default
FarLairDistance: GSC's comment in the file: "1000m". So 100 units are one metre.
MinRefillDistance: With `MaxRefillDistance`, a pair of distances in the same units.
```

### The factions

```config file ALifePrototypes/ALifePopulationManagerFactionPrototypes
How each faction behaves in the simulation, by the number of lairs it holds.
```

Each of the 29 factions has three goals, `Aggressive`, `Normal` and `Defensive`, each with a range of lairs. The ranges join up: for the bandits they are 1 to 5, 6 to 20, and 21 upward. Read from those values: a faction that holds few lairs is aggressive, and one that holds many turns defensive.

```config keys ALifePrototypes/ALifePopulationManagerFactionPrototypes
@under ALifePopulationManagerPreset
ALifeStartSimulation: GSC's comment in the file: "hours".
Factions: One block per faction, keyed by the faction's name.
Factions.<name>.ALifeLairExpansionBattleChance: `50` for every faction.
Factions.<name>.ALifeFactionGoals: The three goals.
```

## Restrictors

```config file RestrictorsPrototypes
1,261 boxes that change where characters may walk.
```

The file is a single entry with one long list. Each item is a box, given by its centre, its half-size and the three directions of its sides, and the kind of navigation area it marks.

```config keys RestrictorsPrototypes
OfflineRestrictors.GUID: The box's identifier.
OfflineRestrictors.Orientation0: With `Orientation1` and `Orientation2`, the directions of the box's three sides.
OfflineRestrictors.Center: The middle of the box.
OfflineRestrictors.Extents: Half the box's size along each side.
OfflineRestrictors.NavAreaClass: The kind of navigation area. `NavArea_Null`, on 466 boxes, is Unreal's area that cannot be walked through. The rest are the game's own, such as `NavArea_SafeZone` and `NavArea_QuestOut`.
OfflineRestrictors.Active: `false` on all but 29.
```

## Teleports

```config file TeleportPrototypes
The ways the game moves the player from one place to another, and the screen effects of each.
```

The file has two entries for each of six kinds of teleport: `ClassicTeleport` and `NodeClassicTeleport`, and so on. An entry is a kind and the effects played with it, most often a fade of the screen. Quest nodes refer to them.

```config keys TeleportPrototypes
TeleportType: The kind of teleport.
EffectPrototypeSIDs: The effects played during the teleport: entries of `EffectPrototypes.cfg`.
```

```config file TeleportGroupPrototypes
One rule about how far a teleport must take the player.
```

The one real entry is `OverDrunknessTeleport`, with a `MinTeleportDistance` of `1000`. Read from its name: where the player wakes up after drinking too much.

```config keys TeleportGroupPrototypes
```

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. What a key does is taken from GSC's comments in the files where there is one (marked as such), from the shipped values, and from the key's name. Where a note says "read from its name" or only describes the shipped values, we have not confirmed what the key does in the game.

Three things on this page were tested in the editor: that the loose record files are not what the editor loads, that a character record needs a navigation mesh, and that quests can fill and empty a container placed by a record.
