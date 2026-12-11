---
title: Doors and gates
description: A sliding gate of your own that opens for the player, built from one trigger box and one Move Component To node, and the calls the game's own doors offer a Blueprint.
order: 530
status: draft
updated: 2026-12-09
game: 2.1.0
---

This guide has two parts. The first builds a sliding gate of your own: it slides open when the player comes near and shuts again when the player leaves, with the game's bunker door sounds. We built it for a test level of ours and use it in two doorways there. The second part lists what the game's own doors, `BP_DoorView`, offer a Blueprint. That part has not been tested.

## What you need first

- **A level of your own** to put the gate in ([Making a level of your own](/world#making-a-level-of-your-own)). The game's world map cannot be edited from a mod.
- **A model for the moving part.** Ours is one of the game's gate leaves, `/Game/_Stalker_2/architecture/generic/gatetool/SM_ind_int_gates_08_a`, 2 by 4 metres.

## A sliding gate of your own

### The components

Make a Blueprint class with the parent **Actor**, for example `BP_MyMod_SlidingGate`, and give it:

- **`Panel`**, a **Static Mesh** component with the gate's model. Set **Mobility** to **Movable**, because it moves during play, and its collision preset to `BlockAll`, so the player cannot walk through it.
- **`Trigger`**, a **Box Collision** component that reaches through the opening on both sides. Ours is 340 by 520 by 320 cm, so it reaches 2.6 metres out on each side. Set its collision preset to `OverlapWithPlayerOnly`, one of the game's own presets: it overlaps only the player's capsule. Leave **Generate Overlap Events** ticked.
- **`IsOpen`**, a variable of type **Boolean**: whether the gate should be open.

The graph uses the actor's two overlap events. **Event ActorBeginOverlap** fires when something starts to overlap any part of the actor that generates overlap events (here the trigger), and **Event ActorEndOverlap** when it stops.

### Opening when the player comes near

![A Blueprint graph. Event ActorBeginOverlap runs a Branch. Its Condition is Equal (Object), comparing the event's Other Actor with the Return Value of Get Player Pawn, Player Index 0. True runs Set IsOpen with the value true, which runs Post Event At Location of Ak Gameplay Statics, with Ak Event SFX_IO_BunkerDoor_01_Open and the Location from Get Actor Location of self. A note says that what follows is the one Move Component To of the next figure.](/media/world/bp-doors-gate-open.svg "The opening half of our sliding gate. Tested in play mode.")

1. **Is it the player?** **Equal (Object)** compares whoever overlapped with the player's pawn. The trigger's preset already keeps others out; the test makes sure.
2. **Set IsOpen** to true. The closing half is the same graph from **Event ActorEndOverlap**, setting false.
3. **The sound.** **Post Event At Location** plays one of the game's sound events where the gate stands: `SFX_IO_BunkerDoor_01_Open` here, `SFX_IO_BunkerDoor_01_Close` in the closing half. See [Playing sounds from a Blueprint](/audio/sounds-from-blueprints).

### One move for both directions

Both halves end in the same node: one **Move Component To**, which slides the panel to wherever `IsOpen` says it should be.

![A Blueprint graph. Two Post Event At Location nodes, the end of the opening path and the end of the closing path, both run the Move input of Move Component To. Its Component is the variable Panel, a Static Mesh Component. Its Target Relative Location comes from Select Vector, with A -297.2, 0.8, 0 and B -97.2, 0.8, 0, and Pick A wired from the variable IsOpen. Ease Out and Ease In are true and Over Time is 1.6.](/media/world/bp-doors-gate-move.svg "The shared move of our sliding gate. Tested in play mode.")

1. **Move**: both paths run the same node. **Move Component To** is a **latent** node: it keeps working over time after the graph has moved on. Our gate has one on purpose: by how Unreal's latent nodes work, running the same node again while the panel moves sends it to the new place from where it is, where two separate move nodes would compete for the panel. Turning back in the middle of a slide was not tested on purpose.
2. **Select Vector** picks the open place (A) or the closed place (B). Both are positions relative to the actor, in centimetres: ours slides 2 metres sideways.
3. **Pick A** is `IsOpen`, set before the move.
4. **Over Time**: the slide takes 1.6 seconds, easing in and out.

Tested in play mode on a second copy of the Blueprint, turned by 90 degrees and scaled to 0.7 by 1 by 0.62 for a smaller doorway: it opened for the player and closed again, with no change to the graph. That works because the move uses places relative to the actor, which scale with it. Whether the sounds were heard was not noted.

Two extras of ours that you may not need: a rail model over the gate as its track, and an invisible box on the panel that blocks the player and casts shadows, because the gate's own model is a thin plate whose collision is 1.3 cm thick and let light through in our level.

## The game's doors

Most doors of the game world are `BP_DoorView`, a Blueprint on the game's native class `DoorView` ([its sheet](/blueprints/interactive-objects#bp-doorview)): the world map places 762 of them, besides 112 bunker doors of their own Blueprints (`BP_BunkerDoor_01` to `_07`) and a few others ([Actors in the levels](/world/actors)). The kinds of door and of lock (by a key item or by a game variable) are config data ([Doors](/config/world-objects#doors)).

The class offers a Blueprint these calls. None of them has been tested by us.

| Call | What its name says |
|---|---|
| **Open Door**, **Close Door** (Close Fast) | Open or close the door, as if used |
| **Force Open Door**, **Force Close Door** | Open or close it whatever its state |
| **Lock Door**, **Unlock Door**, **Is Locked** | Lock, unlock, and ask |
| **Invert Door State**, **Invert Door Lock** | Flip open and closed, or locked and unlocked |
| **Peek Door**, **Peek Close Door** | The half-open "peek" the player can do |
| **Set Open**, **Set Closed**, **Set Locked**, **Set Unlocked**, **Set Preopened** | By their names, the state the door starts in |
| **Set Double Door**, **Rebuild Door View**, **Actualize Navigation Properties**, **ReRoll GUID** | Building the door and its ID |
| **On Door Closed Completely** | An event the door's Blueprint can implement |

A Blueprint of yours could drive a door it has a reference to:

![A Blueprint graph. A custom event OpenTheDoor runs Unlock Door, which runs Open Door. Both take their Target from the variable Door, of type BP_DoorView.](/media/world/bp-doors-doorview.svg "Suggestion, not tested: unlocking and opening one of the game's doors from your Blueprint.")

1. **Door**: a variable of type `BP_DoorView`, set to **Instance Editable**, pointing at a door placed in the same level as your actor.
2. **Unlock Door** first, in case it is locked.
3. **Open Door**.

This graph is a suggestion built from the names of the calls: we have not run it.

Other ways in that exist and that we have not tried:

- **Signals.** `BP_DoorView` has receivers named `OpenDoorReceiver`, `CloseDoorReceiver`, `LockDoorReceiver`, `UnlockDoorReceiver`, `ForceOpenDoorReceiver`, `ForceCloseDoorReceiver`, `PeekDoorReceiver`, `InvertDoorStateReceiver` and `InvertDoorLockReceiver`. Quests send signals with the node type `SendSignal` ([Running quest nodes from a Blueprint](/world/quest-nodes-from-blueprints)).
- **Console commands.** `XOpenDoor <DoorUID>`, `XUnlockDoor <DoorUID>` and `XToggleHubDoors <locked> <radius>`. A `UID` is a number the running game gives an object. Never guess one: a debug command given a wrong ID of that kind crashed the editor for us.
- **A door in the world map** cannot be referenced from a level of yours. **Get Actor By Guid** finds an actor by an ID ([Find the actor a node acts on](/world/quest-nodes-from-blueprints#step-3-find-the-actor-a-node-acts-on)); whether it finds a world door by the door's own ID we have not tried.

## Older door Blueprints

The kit also has `BP_InteractableDoor` and `BP_Stalker2SimpleLever` under `/Game/GameLite/Blueprints/Interactable/`: plain actors whose graphs react to the game's interaction event. Their meshes use `BlockAll` in the Blueprints' defaults, which the game's interaction check ignores ([How the game finds things to use](/world/usable-objects#how-the-game-finds-things-to-use)). `BP_InteractableDoor` is still placed six times, in five of the game's quest levels; how those copies are set up we have not looked at. Do not take either as a model for a door of yours without checking.

## What was tested

- **In play mode:** the sliding gate, in its second, scaled copy, opening and closing for the player.
- **Not tested:** the gate's sounds by ear, every call of `DoorView`, signals, and the door console commands.

## Where this page comes from

The gate was built for our test level on 21 November 2026 and copied for a second doorway on 30 November; the second copy was played in the editor's play mode on 1 December. The `DoorView` calls and the receivers are from the kit's list of Blueprint functions and the sheet of `BP_DoorView`.
