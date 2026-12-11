---
title: Sound events
description: Every sound event of the game outside dialog, by folder: weapons, mutants, anomalies, interactive objects, the interface, music, ambience and more, with how long they play and how far they carry.
order: 10
status: draft
updated: 2026-12-09
game: 2.1.0
---

Every sound the game plays is a Wwise **event**, and every event the game can play from Unreal is an `AkAudioEvent` asset under `/Game/_STALKER2/Audio/WwiseAudio/Events`. This page lists the events of sound effects, music and ambience by folder. Dialog, cutscene and quest voice is on [Voice and dialog](/audio/voice).

How to read the tables, from each event's generated bank (the description Wwise writes when it builds the sounds):

- **One-shot** events play once and end; **looping** events play until stopped (Wwise calls them infinite). The rest have a length Wwise could not work out.
- **With voice** counts events whose media are in a spoken language, not `SFX`.
- **Longest one-shot** is the longest a one-shot event of the folder plays, in seconds.
- **Farthest heard** is the largest maximum attenuation of an event in the folder: the distance, in Unreal units (centimetres), at which it falls silent.
- **Events** lists every event of the folder by name.

```kit audio summary
```

## By folder

### Ambient_Actors

20 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Ambient_Actors`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Ambient_Actors
```

### Anomalies

95 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Anomalies`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Anomalies
```

### Arena

4 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Arena`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Arena
```

### Artifacts

11 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Artifacts`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Artifacts
```

### AudioSettings

3 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/AudioSettings`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/AudioSettings
```

### Audio_Scatterer

31 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Audio_Scatterer`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Audio_Scatterer
```

### BossFights

23 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/BossFights`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/BossFights
```

### Breath_System

2 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Breath_System`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Breath_System
```

### Consumables

36 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Consumables`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Consumables
```

### Contextual_Actions

124 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Contextual_Actions`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Contextual_Actions
```

### DeadBody

2 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/DeadBody`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/DeadBody
```

### Detectors

19 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Detectors`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Detectors
```

### DoorForContainers

25 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/DoorForContainers`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/DoorForContainers
```

### Effects

18 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Effects`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Effects
```

### Emission

4 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Emission`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Emission
```

### EnvironmentParticles

45 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/EnvironmentParticles`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/EnvironmentParticles
```

### Equipment

11 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Equipment`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Equipment
```

### Explosion

2 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Explosion`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Explosion
```

### FPS_CA_Common

1 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/FPS_CA_Common`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/FPS_CA_Common
```

### GSCAudioVolumes

42 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/GSCAudioVolumes`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/GSCAudioVolumes
```

### Getting_Damage

12 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Getting_Damage`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Getting_Damage
```

### Human

22 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Human`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Human
```

### IO_Door

4 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/IO_Door`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/IO_Door
```

### InteractableDoors

8 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/InteractableDoors`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/InteractableDoors
```

### Interactive_Objects

324 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Interactive_Objects`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Interactive_Objects
```

### Items

2 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Items`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Items
```

### Ladders

9 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Ladders`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Ladders
```

### Light_Source

27 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Light_Source`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Light_Source
```

### Mesh_Sound_Placer

17 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Mesh_Sound_Placer`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Mesh_Sound_Placer
```

### Motion_Audio_Enveloper

5 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Motion_Audio_Enveloper`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Motion_Audio_Enveloper
```

### Music

97 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Music`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Music
```

### Mutants

255 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Mutants`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Mutants
```

### PhysicsInteraction

144 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/PhysicsInteraction`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/PhysicsInteraction
```

### Playing_Guitar

43 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Playing_Guitar`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Playing_Guitar
```

### Projectile

2 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Projectile`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Projectile
```

### QATestSounds

2 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/QATestSounds`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/QATestSounds
```

### Radiation

2 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Radiation`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Radiation
```

### S2_Live

352 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/S2_Live`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/S2_Live
```

### Stashes

4 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Stashes`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Stashes
```

### Stealth_Kill

9 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Stealth_Kill`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Stealth_Kill
```

### System

4 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/System`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/System
```

### Technical

1 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Technical`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Technical
```

### UI

140 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/UI`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/UI
```

### WaterSystem

4 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/WaterSystem`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/WaterSystem
```

### Water_System

3 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Water_System`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Water_System
```

### Weapons

571 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Weapons`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Weapons
```

### Weather

6 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Weather`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Weather
```

## Where this page comes from

```kit source
```

Durations, distances and media are read from the generated bank description of each event in the kit's Wwise package.