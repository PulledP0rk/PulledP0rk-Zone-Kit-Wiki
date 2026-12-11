---
title: Lighting, weather and foliage
description: Where the game's colour and tone come from, how weather drives the sky and light, why rain falls indoors in a new level, how the grass is drawn, and the kit's weather presets, foliage types, landscape layers, prefabs and level bitmaps.
order: 50
status: draft
updated: 2026-12-09
game: 2.1.0
---

This page gathers what decides how the world looks: the colour grading, the weather, rain under roofs, and the grass. Most of it was learned giving a test level of our own the look of the game.

## Where the game's colour comes from

The tone mapping and colour grading of the open world are **not** in the weather presets or the config files. They are the post-process component of the world map's weather actor, an instance of `/Game/light/WeatherController_BP` (native class `WeatherController`) placed in `WorldMap_WP`:

- Unbound (it applies everywhere), priority 0, 86 settings changed from the defaults.
- Film: slope 0.63, toe 0.55, shoulder 0.47, black clip 0, white clip 0.04.
- Exposure: histogram, bias 1.0 with the curve `C_ExponentialCurve_ue5_down`, from -10 to 25, physical camera exposure on. Local exposure with a middle grey bias of -2.15 and its curves.
- Bloom 0.5 with a lens dirt mask.
- Grading: saturation 0.95, contrast 1.08, midtones 1.55, highlights 3.0, gain 1.6 in midtones and 1.55 in highlights, among others. No look-up table.
- Blendable materials: `MI_PP_Deapth_Color` and `MI_PP_VignetteDown` at full weight.

The values of the Blueprint's own defaults differ, so copy them from the placed instance, not from the Blueprint. Interiors add `BP_PPVIndoor` volumes with their own exposure curves and grading on top.

To give a level of your own the game's look, copy that component's settings onto a post-process volume of yours (in Python, `volume.set_editor_property('settings', component.get_editor_property('settings'))` copies everything), or place a copy of the weather actor itself.

## What the weather changes

While the game runs, the weather controller drives the sky, fog, sun and a few post-process values (diffuse colour boost, skylight leaking, ambient occlusion, Lumen) from the weather preset data assets in `/Game/light/Curves`. The film and colour grading tables of the config file's weather entries ([Weather](/config/weather)) belong to weather selection areas placed in the world, not to the default world.

```kit assets WeatherPresetDataAsset, WeatherParameterNamesDataAsset, WeatherSelectionPostProcessData, PostProcessPreset
```

The weather and the time of day cannot be forced in the editor's play mode: the console commands for them belong to the game's cheat extension, which play mode does not create. In a level with a weather actor, play starts at 9:00 and the weather runs its own course.

## Rain under roofs

Rain wetness and drops are a feature GSC added to the engine: a full-screen pass (about 70 console variables under `r.RainWetness.`) and material functions under `/Game/_Stalker_2/Materials/MaterialFunctions/Wetness/`. What counts as under a roof comes from **baked rain shadow maps**: one `RainShadowingActor` per 64 m tile of the world map (16,129 of them), holding a height map at 16 cm per texel. They are built offline by GSC's builder `GSCWetnessRainShadowBuilder`, which the kit's editor has.

A level of your own has none, so it is open sky everywhere: rooms get wet and show rain drops when it rains. For a test level, force the effect off with `r.RainWetness.Wetness.Override 0` and `r.RainWetness.RainRipples.Intensity.Override 0` (-1 gives the game's value back).

## Grass and foliage

- The open world's grass and plants are **baked foliage**, in `BakedFoliageActor` chunks 254 m apart, drawn by GSC's own system, not by Unreal's instanced meshes. Hiding instanced mesh components or Unreal's foliage commands does nothing to them. `wp.Runtime.LoadingRangeBakedFoliageGrid 0` unloads the grass grid (trees are a grid of their own).
- In the world map, 749 baked meshes make 298.9 million instances: about 45 % are plants with ordinary levels of detail and masked materials, 43 % Nanite grass clusters with opaque blades, 12 % Nanite with masked materials.
- Measured in a dense field in play, the whole baked grass grid cost about 0.14 ms of the GPU's frame (about 1 %).
- The base grass of some fields is not placed at all: it comes from GSC's runtime biome generator (`FGeneratorConfigU`).

```kit assets FoliageType_InstancedStaticMesh, GSCFoliageGeneratorConfig, GSCFoliagePrefab
```

## The world's other data

```kit world counted LandscapeLayerInfoObject
```

```kit world counted PrefabAsset
```

The level bitmaps (`SRLEAsset`) are GSC's own run-length encoded maps of the world, for example the ambient sound scatter (`/Game/LevelBitmaps/AudioScatterer`), which the game samples around the player.

```kit world counted SRLEAsset
```

```kit world counted NiagaraSystem
```

```kit world counted GeometryCollection
```

## Where this page comes from

```kit source
```

The post-process values were read from the placed weather actor in the editor (20 November 2026). The rain shadow system was found in the world map's actors (4 December 2026). The foliage counts were read from the baked foliage chunks of the world map package, and the cost was measured with PresentMon in play (24 November 2026).
