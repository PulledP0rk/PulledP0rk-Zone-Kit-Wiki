---
title: Audio
description: How sound works in the Zone Kit: Wwise events and their assets, the generated banks, the Wwise project a mod starts from, how the kit swaps sound between mods, and every sound event the game has.
status: draft
updated: 2026-12-09
game: 2.1.0
---

S.T.A.L.K.E.R. 2 plays all its sound through **Wwise**, Audiokinetic's audio engine, not through Unreal's own sound system. This section explains how the two meet in the Zone Kit and lists every sound event the game has.

| Page | What it holds |
|---|---|
| [Sound events](/audio/events) | Every event of effects, music and ambience, by folder |
| [Voice and dialog](/audio/voice) | Every voice event: dialog, cutscenes, quests |
| [The Wwise project](/audio/wwise-project) | The project a mod's sound starts from, and every switch, state, game parameter, bus and effect |
| [Giving a weapon its own sound](/audio/weapon-sounds) | A worked guide: new fire sounds for a weapon, from recordings to a packaged mod |
| [Playing sounds from a Blueprint](/audio/sounds-from-blueprints) | A guide: a sound at a place or on an actor, switches and parameters, and a noise the AI can hear |

## How a sound gets played

1. **In Wwise**, a sound designer builds the sound: containers of recordings, switches that choose between them, distance curves, buses. An **event** is the name the game calls: "play this", "stop that".
2. **Wwise generates banks**: the compiled sound and its media. The kit's Wwise package holds them in `Stalker2/Plugins/ModKit/S2_WwiseProject/GeneratedSoundBanks`, one bank per event (55,792 banks), with 105,610 media files (`.wem`) and a description of each bank in JSON and XML.
3. **In Unreal**, each event has an `AkAudioEvent` asset that names it by its Wwise ID. A config file, a Blueprint or an animation notify plays that asset. The kit holds 35,566 of them, all under `/Game/_STALKER2/Audio/WwiseAudio/Events`.
4. **In a packaged mod**, the bank and media of each of the mod's events are baked into the event asset itself (the cook log says `Bulk Data, Inline`). A mod ships no loose banks and no Wwise project.

The other Wwise objects a game can set (switches, states, game parameters, buses) have Unreal assets too: `AkSwitchValue`, `AkStateValue`, `AkRtpc`, `AkAuxBus`, `AkEffectShareSet`. They are listed on [The Wwise project](/audio/wwise-project).

```kit audio summary
```

## The parts of the kit for audio

- **The Wwise package** of the kit (`Wwise-WindowsModEditor.pak`, about 8.5 GB) holds the generated banks above and the event assets.
- **The Wwise project template**, `Stalker2/Plugins/ModKit/Templates/ModWwiseOverlay/S2_WwiseProject`: 1,870 work units, the whole structure of the game's Wwise project. When you set a mod up for Wwise in the editor, the kit copies it into your mod as `Mods/<YourMod>/S2_WwiseProject`.
- **The recordings** are a separate optional part of the kit, "Audio via Wwise", which unpacks the game's source recordings (about 98,000 `.wav` files) into a folder named `O` beside the kit. The project's originals point there. Without it, the game's own sounds cannot be rebuilt, and a project that reuses any of them cannot generate its banks.
- **Wwise itself** is not part of the kit. The game's sound engine is Wwise 2024.1.10 (the editor log names it): install that exact version from the Audiokinetic Launcher, with the Convolution Reverb and Motion plug-ins, which the project uses.

## How the editor swaps sound between mods

The editor keeps one shared folder of generated banks, `Stalker2/S2_WwiseProject/GeneratedSoundBanks`, and manages it per mod. From the editor log:

| When | Log line | What happens |
|---|---|---|
| The editor starts | `Reverting Wwise content to [base]` | The shared folder goes back to the game's own banks. |
| A mod is selected | `Synchronizing Wwise content for [<mod>]` | The mod's own banks are copied into the shared folder. |
| About 30 s later | `Caching Wwise content for [<mod>]` | The mod's banks that differ from the base are stored in `Mods/<mod>/S2_WwiseProject/GeneratedSoundBanks`. |
| Another mod is selected | `Synchronizing Wwise content for [<other>]` | The first mod's banks leave the shared folder. |

So a mod's sounds play in the editor **only while that mod is selected**, and the folder `Mods/<mod>/S2_WwiseProject/GeneratedSoundBanks` is the kit's cache of your banks, not leftovers: do not delete it. The editor notices new banks in the shared folder by itself and reads them again.

## Where this section comes from

```kit source
```

The event and bank counts are read from the kit's Wwise package. How the editor handles banks and how a mod's sound ships come from our own work giving a weapon its own sounds (November 2026), checked in the editor log and the packaged mod's cook log.
