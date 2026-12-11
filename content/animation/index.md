---
title: Animation
description: Every skeleton in the kit with its bones, sockets, meshes and physics, every clip and montage on it, every animation collection, blueprint and blend space, read from the 2.1.0 kit.
status: draft
updated: 2026-12-09
game: 2.1.0
---

This section is the kit's animation data, in full: all 253 skeletons, the 52,286 clips and 4,718 montages that play on them, and the assets that decide what plays: animation collections, animation blueprints and blend spaces. It is the companion of [Weapons](/weapons), which holds the numbers of each weapon; a weapon's sheet there links to its rig here.

Everything on these pages is from the 2.1.0 kit. The kit keeps its assets in four package files; animation is in two, the editor package and the world map package, which holds the cutscenes.

## How weapon animation is put together

Five things are worth knowing before reading a rig's tables.

**A weapon is a rig with rigid models on it.** Measured in the kit: a weapon's skeletal mesh holds no real geometry. `SK_kharod000` exports as three points and one triangle. What you see is a set of static models, one for the body and one for each part that moves, each bound to a bone or a socket of the rig. Which model sits on which bone is in the weapon's config entry, in `WeaponStaticMeshParts`, and each weapon rig's bone table shows it for the stock weapon.

**Every human is one skeleton.** The player and every NPC share `SK_stalker_Skeleton`. In first person the player is a full body with the head hidden; see [The human rig](/animation/player).

**First person is two montages played together.** The weapon's rig plays one and the player's arms play another, made as a pair. Which two go together is set by the weapon's animation collection.

**The game asks for an action, not a clip.** An **animation collection** maps each action of a weapon, an item, a creature or an interactable to the montages that play for it. Every collection is in full on [Player animation collections](/animation/player-collections) and [Character and creature animation collections](/animation/character-collections).

**Clips are named in two ways.** Both conventions are shipped, and many rigs hold clips of both:

| Convention | Pattern | Example |
|---|---|---|
| Older | `AS_<weapon>_fp_<action>` | `AS_ak74_fp_reload_tactical` |
| Newer | `AS_FP_<Weapon>_<Action>_<number>` | `AS_FP_Fora230_Reload-MagDefault_01` |

`fp` is first person and `tp` third person. The player's half of an older pair swaps the first two parts: `AS_fp_<weapon>_<action>`. A montage starts `MG_` the same way.

Two guides put this to work: [The first-person Animation Blueprint of a new weapon](/animation/weapon-animation-blueprint) and [Playing a first-person animation from a Blueprint](/animation/playing-first-person-animations).

## Every rig

```animation rigs all
```

How to read the columns:

- **Root bone** is the bone everything else hangs from. A clip moves the whole rig by moving this bone.
- **Clips**, **First person** and **Third person** count the clips on the skeleton and those made for each view. The rest were made for cutscenes, faces or scenery.
- **Montages** and **Meshes** count the montages on the skeleton and the skeletal meshes that use it.
- **Weapons built on it** names the weapons of the config files that use the rig. Variants of those weapons use it too.

## How to read a rig

Each rig has one sheet, on the page of its kind. A sheet is a few lines of facts and then a table for each kind of thing on the skeleton. A long table opens behind a line, so the page stays readable.

| Table | What it holds |
|---|---|
| Bones | Every bone, indented under its parent, with the sockets on it and, for a weapon, the stock model bound to it. |
| Sockets | Every socket: the bone it is on, and its offset and rotation from that bone. |
| Virtual bones | Bones worked out from two real bones, and which two. |
| Slot groups | The slots a montage on this skeleton can play in. |
| Skeletal meshes | Every mesh that uses the skeleton, with its bones, triangles, LODs, morph targets and physics asset. |
| Physics assets | The bodies and constraints of each physics asset of those meshes, by bone. |
| Animation blueprints | The animation blueprints made for the skeleton, and the class each one derives from. |
| Blend spaces | Each blend space: its axes and the clips it blends, with where each sits. |
| Clips | Every clip, under the folder the kit keeps it in: view, length, frames, keys, rate, additive type and the pose it is additive to, root motion and looping, notifies, curves and sync markers, and the player clip of the same name. |
| Montages | Every montage: its slots and the clips each slot plays with their start, end and rate, its sections and their order, its blend in and out, and its notifies. |

Things to know about the numbers:

- **Offsets are in centimetres and rotations in degrees**, as the skeleton asset stores them: an offset is X, Y, Z and a rotation is pitch, yaw, roll, both measured from the bone the socket is on.
- **Keys are not frames.** A clip of 16 keys at 30 frames a second lasts half a second: sixteen keys have fifteen gaps between them. The tables give both.
- **An additive clip** is played on top of another pose. Its type says how, and the clip it is additive to is named beside it. A clip set to be additive to a pose that does not exist plays wrong; we met that on a mod weapon, where such clips played as full poses.
- **A notify** fires at a time in the clip or montage. Its time is in seconds from the start, and the kind of notify is named beside it.

Some sockets are the game's handles on a weapon. One was tested. In the editor's play mode, on a mod weapon whose rig was copied from the Kharod's, moving `CameraSocket` two centimetres sideways shifted the picture through the iron sights sideways: the game puts this socket at the eye when the player aims. The sockets named after a part, such as `X4ScopeSocket`, are the ones a weapon's `CompatibleAttachments` entry names for that part.

## The facial clips

40,016 of the kit's clips are facial animation: the lip-sync of voiced lines, on the facial rig `SKEL_fac`. They are on [Character and face rigs](/animation/characters-and-faces) by folder, with every curve they drive, and the full list is a table you can download from there.

## What the pages do not reproduce

The pages describe the animation assets; they do not copy them. The key data of each clip, every bone's position at every key, is GSC's animation work, and it stays in the kit: open the clip in the editor to see it.

## Where this section comes from

Every table is from the kit at game version 2.1.0, asset by asset: skeletons (their bones as the reference skeleton of each skeleton asset holds them), skeletal meshes, clips, montages, blend spaces, animation blueprints, physics assets, pose search databases and animation collections. What the editor records about a clip when it is saved (its frames, keys, rate, notifies and curves) is given as it was recorded. Which weapons are built on a rig is matched against the config files of the same version, through the model each weapon holds.

The statements marked as measured or tested come from our own work in the kit.