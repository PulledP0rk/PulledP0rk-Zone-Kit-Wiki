---
title: Playing sounds from a Blueprint
description: How a Blueprint plays the game's sounds, which are Wwise events and not Unreal sound cues. A one-shot at a place, a sound that follows an actor and is stopped again, switches and parameters, and how to let the game's AI hear a noise of yours.
order: 500
status: draft
updated: 2026-12-09
game: 2.1.0
---

Every sound of the game is a **Wwise event**: a named instruction such as "play the bunker door opening" that Wwise, the game's audio engine, carries out ([Audio](/audio)). Unreal's own sound nodes, such as **Play Sound at Location** with a Sound Cue, are not how the game plays its sounds. A Blueprint plays a Wwise event with the nodes of the Wwise plug-in, most of them under **Ak Gameplay Statics**, giving it the event's asset (an `AkAudioEvent`).

This guide covers the three things a Blueprint usually wants: a sound at a place, a sound that follows an actor until it is stopped, and a noise the game's characters can hear. What is tested and what is a suggestion is said for each.

## What you need first

- **The event you want to play.** Every event of the game is listed on [Sound events](/audio/events), by folder, with how long it plays and how far it carries. The assets are under `/Game/_STALKER2/Audio/WwiseAudio/Events/`. In a node's **Ak Event** box, pick the asset by name.
- **For a sound of your own**, an event your mod builds in Wwise: [Giving a weapon its own sound](/audio/weapon-sounds) walks through it. Your mod's sounds play in the editor only while your mod is the selected mod ([How the editor swaps sound between mods](/audio#how-the-editor-swaps-sound-between-mods)).

## A sound at a place

**Post Event At Location** plays an event once at a point in the world. The sound stays there; it does not follow anything.

![A Blueprint graph. A custom event PlayOpenSound runs Post Event At Location, of Ak Gameplay Statics. Its Ak Event is SFX_IO_BunkerDoor_01_Open, its Location comes from Get Actor Location of self, and its Orientation is left empty. It returns an int, the Return Value.](/media/audio/bp-sound-at-location.svg "Playing one of the game's sounds at the actor's place, as our sliding gate does. The gate ran in play mode; whether the sound was heard was not noted.")

1. **Ak Event**: the event's asset. `SFX_IO_BunkerDoor_01_Open` is a one-shot of about three seconds, heard up to 35 metres away.
2. **Location**: where it plays, here the actor's own place.
3. **Return Value**: the **playing ID**, a number for this one playing of the event. 0 means it did not start.

This is the sound part of our [sliding gate](/world/doors-and-gates). The gate ran in play mode, but whether its sound was heard was not noted. What we have checked is the call itself: posting one of our own events from Python during play returned a playing ID that was not 0, with no Wwise errors in the log.

## A sound that follows an actor, and stopping it

**Post Event** plays an event on an actor: the sound moves with the actor and belongs to it. Many of the game's looping sounds come as a pair, a start event and a stop event. The generator's are `SFX_IO_Generator_Start`, which loops until stopped and is heard up to 40 metres away, and `SFX_IO_Generator_Stop`, a one-shot of 4.3 seconds.

![A Blueprint graph in two parts. A custom event StartHum runs Post Event, of Ak Gameplay Statics, with Ak Event SFX_IO_Generator_Start and Actor from Self. A custom event StopHum runs another Post Event with Ak Event SFX_IO_Generator_Stop and Actor from Self.](/media/audio/bp-sound-on-actor.svg "Suggestion, not tested: starting a looping sound on an actor and ending it with the event's stop partner.")

1. **The start event**: posted on the actor, it loops.
2. **Actor**: the actor the sound belongs to. **Self** is the Blueprint's own actor; right-click the graph and choose **Get a reference to self**.
3. **The stop event**, posted on the same actor. That the stop event ends the loop it belongs to is our reading of the pair's names; we have not listened to it.

This graph is a suggestion: we have not run it.

By the plug-in's list of parameters, **Post Event** has three more pins that the figure leaves out: **Callback Mask** and **Post Event Callback**, for being told when the event reaches its end or other moments, and **Stop When Attached To Destroyed**. To silence everything an actor plays, **Stop Actor** (Ak Gameplay Statics) takes the actor. None of these is tested.

The game adds two helpers of its own on `CppMediator`, read from its code and not tested: **Get Ak Event Duration** (Ak Audio Event) returns an event's length in seconds, and **Is Sound In Proximity** (Location, Audio Event) answers whether a place is within reach of an event.

## Switches, states and parameters

A Wwise event can change with the situation: the gunshot sounds different indoors, or with a suppressor. Wwise decides by **switches** (a choice per actor), **states** (a choice for the whole game) and **game parameters** (a number, also called RTPC). The game's are listed on [The Wwise project](/audio/wwise-project), and each has an Unreal asset: `AkSwitchValue`, `AkStateValue`, `AkRtpc`.

Ak Gameplay Statics has a node for each, none of them tried by us:

- **Set Switch** (Switch Value, Actor)
- **Set State** (State Value)
- **Set RTPC Value** (RTPC Value, Value, Interpolation Time Ms, Actor)

## Letting the AI hear it

A Wwise event is only sound: the game's characters do not hear it. What they hear are **AI events**, which the game raises for shots, steps, explosions and the like. Each character has a hearing sensor that lists, for each kind of AI event, how far away it is heard ([Hearing](/config/ai#hearing)).

The game has a Blueprint function to raise one: **Create AI Event** on `CppMediator`.

![A Blueprint graph. A custom event MakeNoiseHere runs Create AI Event, of Cpp Mediator. Its Sender Obj comes from the variable PlayerObj, of type Obj. Its Location comes from Get Actor Location of self. Its Event Type is PhysObjectImpact, of the enum ESoundEventType.](/media/audio/bp-ai-noise.svg "Suggestion, not tested: telling the game's characters that a noise was made at this actor's place.")

1. **Sender Obj**: who made the noise. It must be an `Obj`, the game's class for characters. For the player, cast the player's pawn to `Obj`, as in [Counting what the player carries](/world/items-and-containers#counting-what-the-player-carries), and keep it in a variable.
2. **Location**: where the noise was made.
3. **Event Type**: the kind of noise, from the enum `ESoundEventType`. Its values are `AnomalyActivated`, `Bolt`, `BulletFlyby`, `BulletHit`, `DoorKnockedOut`, `Explosion`, `GrenadeHit`, `Guitar`, `Interactable`, `Jump`, `PhysObjectImpact`, `Reload`, `Shot`, `StealthKill`, `Steps` and `Voice`, besides `None` and `Count`. `PhysObjectImpact`, a thing hitting the ground, is heard up to 7.5 metres by an ordinary character and 15 metres by a mutant.

All we know of this function is its name, its parameters, and the hearing distances of the shipped sensors. We have not called it. Two things follow from the data:

- **`Interactable` and `AnomalyActivated` reach no one.** Every shipped hearing sensor gives them a distance of 0. Pick another kind for a noise that should be heard.
- **The sender is a character.** There is no form of the call for a noise with no character behind it.

There is also **Create AI Voice Event** (Sender Obj, Location, Direction), by its name a voice heard from a direction. Not tested either.

## What was tested

- **In play mode:** our sliding gate, which posts its sounds with **Post Event At Location**, ran; the sound was not judged by ear. Posting an event from Python during play returned a playing ID with no errors.
- **Not tested:** **Post Event** on an actor, the stop pairs, **Stop Actor**, switches, states and parameters, the game's sound helpers, and **Create AI Event**.

## Where this page comes from

The gate is from our test level (November 2026); the event posted from Python was one of our own weapon's (November 2026). The event lengths and distances come from the kit's Wwise package, as on [Sound events](/audio/events). The Wwise nodes are the plug-in's, as the kit's function index lists them; the `CppMediator` functions and the enum are from the kit's list of Blueprint functions and the Value reference; the hearing distances are the shipped `HearingSensorPrototypes`.
