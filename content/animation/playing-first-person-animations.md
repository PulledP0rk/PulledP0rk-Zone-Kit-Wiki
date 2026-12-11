---
title: Playing a first-person animation from a Blueprint
description: How a Blueprint component plays an animation of its own on the player's arms and the weapon in first person, keeps the two together, and stops them cleanly. Built from our weapon inspect, which works this way in the packaged game.
order: 500
status: draft
updated: 2026-12-09
game: 2.1.0
---

In first person every action is two animations played together: one on the player's arms and one on the weapon ([How weapon animation is put together](/animation#how-weapon-animation-is-put-together)). The game picks both from the weapon's animation collection when the player reloads or fits a part. A mod can play a pair of its own from a Blueprint, at any moment it chooses.

This page builds that, using our **weapon inspect** as the example: press a key and the player turns the weapon over to look at it. It runs in a component of your own, on a host actor of your own. Our inspect works this way in the packaged game.

## What you will build

An **Actor Component** Blueprint, `BPC_MyMod_Inspect`, made of:

- **Find Anim Instances**, a function that finds the two animation players: the arms' and the weapon's.
- **Toggle**, the function your host calls when the key is pressed: it checks that the arms are free, then calls the next one, or stops the pair if it is already playing.
- **Play Pair**, a function that starts the two montages and ties the weapon's to the arms'.
- **Stop Pair**, a function that blends both out.
- **Event Tick**, which watches the pair and stops it when the player does something else.

An **animation instance** is the object that plays animation on one skeletal mesh: it runs the mesh's Animation Blueprint, and montages are played through it. A **montage** is an animation asset the game plays on top of the normal pose, in a named **slot** of the Animation Blueprint.

## What you need first

- **A host and a key.** The component lives on a host actor ([Where a mod's Blueprint starts](/blueprints/guide-mod-entry-point)), and the host calls the component's toggle function when your key is pressed ([Adding a key of your own](/interface/adding-a-key)).
- **The `Pawn` variable** holding the player character as `Obj`, set as in [Reading the held weapon](/internals/reading-the-held-weapon#step-1-keep-the-player-character-in-a-variable).
- **Two montages, made as a pair:**
  - **The arms' montage**, on the human skeleton `SK_stalker_Skeleton`, playing in the slot **`MainActionSlot`**.
  - **The weapon's montage**, on your weapon's rig, playing in the slot **`AdditionalIdleSlot`**.
  - **Both carry the montage curve `left_hand_curve`.** The game weights the left hand's hold on the weapon by it. Without it on both montages of a pair, the weapon's left-hand bone stayed at its idle hold (seen in play mode on our rifle). The game's first-person montages we copied from have it.
  - These are the slots of the game's own jam-clearing pair, which our inspect copied. Our montages were made in the editor from our own animation sequences, and `Change Montage Slot Name` (on `Cpp Mediator`) set their slot; we called it from the editor's Python and it worked.
- **Variables** in the component:

| Variable | Type | What it holds |
| --- | --- | --- |
| `ArmsAnim`, `WeaponAnim` | `Anim Instance` (Object Reference) | The two animation players |
| `ArmsMontage`, `WeaponMontage` | `Anim Montage` (Object Reference) | Your pair. Pick the two assets as the defaults |
| `Playing` | `Boolean` | True while your pair plays |

## Step 1: find the two animation players

![A Blueprint function named Find Anim Instances. Its entry runs Set Arms Anim, whose value is Get Anim Instance on the Mesh of the Pawn variable. Then it runs Set Weapon Anim, whose value is Get Anim Instance on the Return Value of Get Weapon In Hands Mesh Component, with the Pawn variable as Target.](/media/animation/bp-fp-anim-find.svg "Where the two animation instances are. Tested in the packaged game.")

1. **Mesh** is the player character's own skeletal mesh: in first person, the body whose arms you see. The getter comes from the engine's `Character` class, which the game's player character is built on.
2. **Set Arms Anim**: its animation instance runs the player's Animation Blueprint.
3. **Get Weapon In Hands Mesh Component**, on `Obj`, is the weapon's rig in the hands.
4. **Set Weapon Anim**: its animation instance runs the weapon's first-person Animation Blueprint ([The first-person Animation Blueprint of a new weapon](/animation/weapon-animation-blueprint)).

Call it each time before you play: the weapon's rig is built again whenever the weapon is drawn. With nothing in the hands, `Weapon Anim` is not valid; check it with **Is Valid** before going on.

## Step 2: check that the arms are free

**Toggle** calls **Find Anim Instances**, then plays only when all of these hold. Each of them refused an inspect at some point in play mode:

- **A firearm is in the main hand**: `Get Main Hand Equip Type` is Pistol, Primary Weapon or Secondary Weapon ([Reading the held weapon](/internals/reading-the-held-weapon#step-2-is-a-firearm-in-the-hands)).
- **The player is not aiming**: `Is Aiming` on `Pawn` is false.
- **Nothing else is playing on the arms**: `Get Current Active Montage` on `Arms Anim` is not valid. A reload, a part being fitted or a weapon being drawn all play a montage there, and yours would fight it.

If the pair is already playing, the same key stops it instead (`Playing` is true: call **Stop Pair**).

## Step 3: play the pair

![A Blueprint function named Play Pair. Its entry runs Montage Play on the Arms Anim variable with Arms Montage as Montage to Play, then Montage Play on the Weapon Anim variable with Weapon Montage. Both use In Play Rate 1.0, Return Value Type Montage Length, In Time to Start Montage At 0.0 and Stop All Montages false.](/media/animation/bp-fp-anim-play.svg "Start the two montages in the same frame. Tested in the packaged game.")

1. **Montage Play** on the arms' instance starts your arms' montage. Its **Return Value** is the montage's length in seconds.
2. **Stop All Montages** is off in our graph: the check of step 2 already makes sure nothing else is playing on the arms.
3. **Montage Play** on the weapon's instance starts the weapon's montage in the same frame.

Then tie the weapon's montage to the arms', and mark the pair as playing:

![A Blueprint graph continuing Play Pair. Montage Sync Follow, on the Weapon Anim variable, takes Weapon Montage as Montage Follower, Arms Anim as Other Anim Instance and Arms Montage as Montage Leader. It then runs Set Playing to true. A note says its exec comes from the second Montage Play.](/media/animation/bp-fp-anim-sync.svg "Keep the weapon in step with the arms, and remember that the pair is playing. Tested in the packaged game.")

1. **Montage Sync Follow** makes the weapon's montage follow the arms' montage, so the two stay on the same frame.
2. **Set Playing** to true, for the watch of the next step.

## Step 4: watch the pair, and stop it

The game does not tell your component when something else takes over the arms, so the component's **Event Tick** checks.

![A Blueprint graph. Event Tick runs a Branch on the Playing variable. Its True exit runs a second Branch whose Condition is the Return Value of Montage Is Playing, with Arms Anim as Target and Arms Montage as Montage. The second Branch's False exit runs Stop Pair.](/media/animation/bp-fp-anim-watch.svg "Stop when the arms' montage is no longer playing. Tested in the packaged game.")

1. **Playing** false: nothing to watch.
2. **Montage Is Playing** on the arms is false when your montage has finished, or when another montage took the arms.
3. **Stop Pair** then blends out whatever is left, usually the weapon's montage.

Before the second Branch, our inspect also checks that `Arms Anim` and `Pawn` are still valid, and stops if not. It stops on four more conditions, in the same tick, each a Branch into **Stop Pair**: the player aims (`Is Aiming`), the item in the main hand changes (`Get Main Hand Equip Type` differs from the value kept when the pair started), another montage is active on the arms (`Get Current Active Montage` is valid but is not yours), and the weapon's montage is no longer playing.

![A Blueprint function named Stop Pair. Its entry runs Montage Stop on Arms Anim with In Blend Out Time 0.25 and Montage Arms Montage, then Montage Stop on Weapon Anim with In Blend Out Time 0.25 and Montage Weapon Montage, then Set Playing to false.](/media/animation/bp-fp-anim-stop.svg "Blend both montages out. Tested in the packaged game.")

1. **Montage Stop** with an **In Blend Out Time** of 0.25 seconds blends the arms back into their normal pose rather than snapping. Use the same time as your montages' own blend out.
2. **Montage Stop** on the weapon, with the same time, so the two stay together.
3. **Set Playing** to false.

Check that both instances are valid before you stop them; one of them may be gone if the weapon was put away.

## Choosing a version by what is fitted

A foregrip or an underbarrel launcher changes how the left hand holds the weapon, so an animation made for the bare weapon puts the hand in the wrong place. The weapon's animation instance says which hold is in use:

1. Cast **Weapon Anim** to `AnimInstancePlayerFirearm`, the class every firearm's first-person Animation Blueprint is built on ([Animation Blueprints: player, weapons and items](/blueprints/animation-blueprints-weapons)).
2. Get its **Firearm Data** and break it (`Break Anim Player Firearm Data`).
3. Its **Idle Type**, an `EWeaponIdleType`, is one of: Default, Gren Launcher, Gren Launcher Action, Buck Launcher, Buck Launcher Action, Grip.

Our inspect keeps one pair for each hold and picks it with a **Switch on EWeaponIdleType**. In the packaged game it played the plain pair with Default and the foregrip pair with Grip. The Grip hold needs a part of the type `Grip` in the weapon's Handguard slot ([Values a mod can add](/internals/attachments#values-a-mod-can-add)).

## Montages from another mod

A framework mod that plays animations for other people's weapons does not know their assets. Ours finds them by name. The class of the weapon's animation instance is the weapon's Animation Blueprint, which sits in the weapon's folder: `Get Object Class`, then `Get Soft Class Path` and its conversion to a string, gives that path. (A class cannot be wired into `Get Path Name`, which expects an object; this detour is the way round.) From the folder the montage paths are built by a naming rule, and each montage is loaded with `Make Soft Object Path` and `Load Asset Blocking`, then cast to `Anim Montage`. All of it works in the packaged game. For your own weapon, pick the montages as variable defaults instead, as above.

## Things to know

- **The game is not paused** while your animation plays. The player can be hit.
- **The quick attach selector takes the arms.** In play mode a pick from the selector took the arms 7 milliseconds after the selector closed, and our inspect stopped through the "another montage" check. The selector has no pose of its own and draws over yours until then.
- **Your key must not be the game's.** Our inspect uses `I`, which the game's exploration controls do not use ([Adding a key of your own](/interface/adding-a-key)).
- **Additive or not.** An arms montage made from an additive clip with no base pose plays as a full pose ([Additive clips that play as full poses](/internals/first-person#additive-clips-that-play-as-full-poses)).
- `Play Slot Animation as Dynamic Montage`, on any animation instance, plays a plain animation sequence in a slot without making a montage asset. We have not used it for a pair.

## What was tested

- **Packaged game, 23 November 2026:** the whole inspect, released as part of a weapon mod: the host started, the pair played (the plain version and the foregrip version), and it stopped when it finished and when the weapon's montage was taken.
- **Play mode, November 2026:** cancelling by aiming, firing and putting the weapon away; pressing the key again; a weapon with no inspect animation refusing; the quick selector taking the arms.
- **Not tested:** the grenade launcher versions in the packaged game, and `Play Slot Animation as Dynamic Montage`.

## Where this page comes from

Our weapon inspect, built in November 2026 as a Blueprint component on a host actor and released in a weapon mod; its log lines in the packaged game are where the tested points come from. The montage slots and the curve were read from the game's own montages and the editor. The graphs are redrawn from that component with example names (`BPC_MyMod_Inspect`).
