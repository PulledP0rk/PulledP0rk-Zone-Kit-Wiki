---
title: Quality levels and config
description: The graphics quality levels of the Zone Kit's config, every console variable each level sets, and every console variable the kit's other config files set.
order: 100
status: draft
updated: 2026-12-09
game: 2.1.0
---

A **quality level** is a set of console variables applied together. Unreal groups them by subject (shadows, textures, foliage and so on); choosing a level for a group sets every variable listed under that level. The groups and their levels are written in the kit's `Stalker2/Config/DefaultScalability.ini`, which this page shows whole.

Unreal's own levels are numbered 0 to 4, low to cinematic. GSC's file defines levels 0 to 7 for every group, and also 14 or 15 to 18. Which setting in the game's menus selects which level is not something we have checked; the numbers here are those of the file. A dash means the level does not set that variable.

The variables a level sets are console variables like any other: they are described on the pages of this section (search for the name). A variable marked "not registered in the kit" is named in the file but not registered in the kit.

## The settings of the quality system

The first section of the file: how the engine picks levels on its own from a measure of the computer's speed.

```console scalability settings
```

## AntiAliasingQuality

```console scalability AntiAliasingQuality
```

## ViewDistanceQuality

```console scalability ViewDistanceQuality
```

## ShadowQuality

```console scalability ShadowQuality
```

## PostProcessQuality

```console scalability PostProcessQuality
```

## TextureQuality

```console scalability TextureQuality
```

## EffectsQuality

```console scalability EffectsQuality
```

## FoliageQuality

```console scalability FoliageQuality
```

## ShadingQuality

```console scalability ShadingQuality
```

## GlobalIlluminationQuality

```console scalability GlobalIlluminationQuality
```

## ReflectionQuality

```console scalability ReflectionQuality
```

## HairQuality

```console scalability HairQuality
```

## ObjectDetailQuality

```console scalability ObjectDetailQuality
```

## VolumetricFogQuality

```console scalability VolumetricFogQuality
```

## VolumetricCloudsQuality

```console scalability VolumetricCloudsQuality
```

## SkyQuality

```console scalability SkyQuality
```

## MaterialQuality

```console scalability MaterialQuality
```

## MotionBlurQuality

```console scalability MotionBlurQuality
```

## DOFQuality

```console scalability DOFQuality
```

## What the kit's other config files set

Every console variable that a config file of the kit sets outside the quality levels, with the default it overrides. `DefaultEngine.ini` sets most of them in its `[SystemSettings]` and `[ConsoleVariables]` sections; some are set in the section of a plugin's settings. `DefaultEditor.ini` applies to the editor.

```console kit
```

## Where this page comes from

The kit's config files in `Stalker2/Config` (`DefaultScalability.ini`, `DefaultEngine.ini`, `DefaultEditor.ini`, `DefaultGame.ini`, `DefaultInput.ini` and `Windows/WindowsGame.ini`), read by `tools/console-data/extract.mjs`.

```console source
```