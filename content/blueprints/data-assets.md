---
title: Data assets
description: Every data asset of the Zone Kit outside the interface, with every value it sets: recoil patterns, force feedback, physical materials, weather presets, character settings, animation and foliage settings, quest journal entries and more.
order: 140
status: draft
updated: 2026-12-09
game: 2.1.0
---

A data asset is an asset whose content is its values: a recoil pattern, a weather preset, a physical material. This page is every one in the kit outside the interface (those are on [Styles, fonts and UI data](/interface/styles-and-data)), each with every value it sets apart from its class defaults.

## Weapon recoil and aim

The camera recoil patterns of each weapon (a 200 x 200 texture of dots, brightness giving the order of the shots; see [Engine Internals](/internals)) and the aim assist targets.

```kit assets GunRecoilTextureDataAsset, ShotgunRecoilTextureDataAsset, AimAssistTargetDataAsset
```

## Force feedback

Gamepad vibrations: each effect and the data asset that maps them.

```kit assets ForceFeedbackEffect, ForceFeedbackDataAsset
```

## Physical materials

The surfaces of the world, which decide footstep and impact sounds and effects.

```kit assets PhysicalMaterial, GameplayPhysicalMaterial, PhysicalMaterialMask
```

## Weather and light

Weather presets, the names of weather parameters, post-process presets and the parameter collections materials read.

```kit assets WeatherPresetDataAsset, WeatherParameterNamesDataAsset, WeatherSelectionPostProcessData, PostProcessPreset, MaterialParameterCollection, NiagaraParameterCollection, CurveLinearColorAtlas
```

## Effects

Niagara effect types (their scalability) and the vertex-animation configs of stand-ins.

```kit assets NiagaraEffectType, VATAnimationsConfig, StandInWithVATAnimationConfig
```

## Characters

Material variations, level-of-detail settings, subsurface profiles and look-at limits of characters.

```kit assets IndexedMaterialArrayDataAsset, SkeletalMeshLODSettings, SubsurfaceProfile, LookAtRestrictionsDataAsset
```

## Animation

Compression settings, mirroring and motion matching (pose search) assets.

```kit assets AnimBoneCompressionSettings, AnimCurveCompressionSettings, MirrorDataTable, PoseSearchSchema, PoseSearchLocomotionDescriptor
```

## Foliage

Foliage types and the foliage generator of the biomes.

```kit assets FoliageType_InstancedStaticMesh, GSCFoliageGeneratorConfig, GSCFoliagePrefab
```

## Quests and journal

The journal entry of each quest, the quest asset label and the scene asset of quests.

```kit assets JournalQuestDataAsset, QuestAssetLabel, MisansceneBlueprint
```

## Media and video

Media players of the cutscenes and the Bink video players.

```kit assets MediaPlayer, BinkMediaPlayerProxy
```

## Items, sounds and saves

What the player's items sound like when picked up and dropped, and the compensation the game pays for upgrades a save loses.

```kit assets PlayerItemsSounds, UpgradeCompensationAsset, AkInitBank, AudioScattererDataAsset
```

## Virtual textures, levels and packaging

Runtime virtual textures, the HLOD layer and the labels that decide how content is split into packages.

```kit assets RuntimeVirtualTexture, HLODLayer, PrimaryAssetLabel
```

## Tech art

GSC's performance capture scenarios and metrics.

```kit assets PDA_PerfCapture_StaticScenario_C, PDA_PerfSentinel_UserMetrics_C, BPI_Interior_PostProcess_C, ParticleSystem
```

## Where this page comes from

```kit source
```