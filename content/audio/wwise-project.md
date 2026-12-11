---
title: The Wwise project
description: The Wwise project template a mod's sound starts from, folder by folder, and every Wwise object the game exposes to Unreal: switches, states, game parameters, aux buses, effects and audio devices, plus the few Unreal sound assets.
order: 30
status: draft
updated: 2026-12-09
game: 2.1.0
---

A mod that makes sound works in a copy of the game's Wwise project. The kit ships it as a template, `Stalker2/Plugins/ModKit/Templates/ModWwiseOverlay/S2_WwiseProject`, and copies it into the mod when the mod is set up for Wwise. This page is that project's layout, and every Wwise object the game reaches from Unreal.

## The project's work units

A work unit (`.wwu`) is a file of the Wwise project that holds part of one hierarchy. The game's live content is under `S2 Live` in each hierarchy; the dialog events are under `Events/Voiceover`. Every work unit, by folder:

```kit audio units
```

## The files of the Wwise package

```kit audio files
```

`Wwise_IDs.h` beside the banks is the full list of IDs of every event, switch, state and game parameter, as Wwise writes it for C++ code.

## Switches

A switch picks one of several sounds by a value the game sets: a weapon's type, the surface under a footstep, inside or outside. Each `AkSwitchValue` asset is one value of one switch group; the group is named in its path.

```kit audio named AkSwitchValue
```

## States

A state is like a switch but global: one value for the whole game at a time (in combat, in a menu, under an emission).

```kit audio named AkStateValue
```

## Game parameters

A game parameter (RTPC) is a number the game feeds Wwise continuously: health, speed, an anomaly's intensity. Wwise maps it to volume, pitch or filters.

```kit audio named AkRtpc
```

## Aux buses

Aux buses carry the reverb of spaces (basements, caves, interiors of each size) and of effects.

```kit audio named AkAuxBus
```

## Effects and audio devices

```kit audio named AkEffectShareSet
```

```kit audio named AkAudioDeviceShareSet
```

## Unreal's own sound assets

A few sounds are Unreal assets rather than Wwise events: sound cues, plain sound waves of the cutscenes, the generated voice of some lines, and the description of dialog sound.

```kit audio named SoundCue
```

```kit audio named SoundWave
```

```kit audio named DialogSoundWaveData
```

```kit audio named VoiceGenSoundWave
```

## What plays the interface's sounds

```kit audio named UISoundDataAsset
```

```kit audio named PlayerItemsSounds
```

## Where this page comes from

```kit source
```
