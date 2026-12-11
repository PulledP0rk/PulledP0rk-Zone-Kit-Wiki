---
title: Cutscenes
description: Every level sequence of the Zone Kit by folder, mostly the story's cutscenes, with the media players and video sources they use.
order: 30
status: draft
updated: 2026-12-09
game: 2.1.0
---

Cutscenes are **level sequences** (Unreal's Sequencer), most of them under `/Game/_Stalker_2/Cutscenes`, one folder per scene, named after the episode and quest they belong to. Their animation clips are on [Animation](/animation) (the cutscene folders of the human rig and of the props), and their sound on [Voice and dialog](/audio/voice).

One thing we learned opening them: a gameplay cutscene's characters and camera are the **player's** (possessed, not spawned), so in the editor the sequence shows only what it spawns, such as a weapon at the world origin. To see the motion, take the clips into another tool.

```kit world sequences
```

## Video

Some scenes play video through media players.

```kit world counted MediaPlayer
```

```kit world counted FileMediaSource
```

## Where this page comes from

```kit source
```