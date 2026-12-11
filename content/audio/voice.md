---
title: Voice and dialog
description: Every voice event of the game, by folder: dialog lines by character and quest, cutscene sound and voice, and quest sound, with the languages their media are in.
order: 20
status: draft
updated: 2026-12-09
game: 2.1.0
---

Spoken lines are Wwise events too, one per line or set of lines, under `/Game/_STALKER2/Audio/WwiseAudio/Events/Voiceover`. The cutscenes and quests have folders of their own. The text of each line is in the game's text table ([Text and localization](/interface/localization)); the dialog graphs that play them are GSC's dialog assets ([World and Levels](/world)).

The kit's Wwise package carries voice media in **Ukrainian** only: no other spoken language is in the banks the kit ships, though the game itself has more. A mod that adds lines in other languages adds its own media.

How to read the tables is on [Sound events](/audio/events). The full list of events, one row each, is in the download under the summary.

```kit audio summary
```

## By folder

### Cutscenes

1404 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Cutscenes`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Cutscenes
```

### Quests

507 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Quests`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Quests
```

### Voiceover

31068 events under `/Game/_STALKER2/Audio/WwiseAudio/Events/Voiceover`.

```kit audio folders _STALKER2/Audio/WwiseAudio/Events/Voiceover
```

## Where this page comes from

```kit source
```