---
title: The human rig
description: The skeleton every human uses, the player and NPCs alike: its bones, sockets, virtual bones and slot groups, its thousands of meshes, its physics, blueprints and blend spaces, and how a player clip pairs with a weapon clip.
order: 20
status: draft
updated: 2026-12-09
game: 2.1.0
---

Every human in the game is on one skeleton, `SK_stalker_Skeleton`: the player in first person, the player seen from outside, and every NPC. The skeleton is the same; the clips and the meshes differ. Its clips and montages are on five pages of their own, by folder:

- [Player clips: rifles, machine guns, launchers](/animation/player-clips-rifles)
- [Player clips: pistols, SMGs, shotguns, snipers](/animation/player-clips-other-weapons)
- [Player clips: items and actions](/animation/player-clips-items-and-actions)
- [Character clips: weapons](/animation/character-clips-weapons)
- [Character clips: behaviour](/animation/character-clips-behaviour)

## How the weapon rides on the player

Two bones carry what is held, and a third carries the view.

- **The weapon bone, `jnt_weapon`.** A weapon's own rig is placed on it. In a paired first-person action, the weapon's root bone and this bone move as one.
- **The second weapon bone, `jnt_second_weapon`.** Things held in the left hand ride on it instead.
- **The camera bone, `jnt_camera`.** When the player aims, the game moves the weapon so that its `CameraSocket` meets the eye; that is on the [Animation overview](/animation#how-to-read-a-rig).

The skeleton's **virtual bones** are worked out from two real bones each and hold no keys of their own; they are in their own table. Tried in the editor: a virtual bone cannot be keyed, so a clip made in another tool has nothing to say about `VB jnt_camera`.

**Slot groups** are the slots a montage can play in. A montage names one slot per track; the montage tables on the clip pages show which.

## Matching a player clip to a weapon clip

A first-person action is two montages, one for the arms on this skeleton and one for the weapon on its own rig. Which two go together is set by the weapon's **animation collection**: every collection is on [Player animation collections](/animation/player-collections), action by action.

The clip tables of the weapon rigs also name the player clip of the same name under each weapon clip, where there is one: `AS_kharod_fp_reload` on the weapon, `AS_fp_kharod_reload` on the player. That pairing is by name only.

## The rig

```animation rig SK_stalker_Skeleton
@tables bones, sockets, virtual, slots, physics, blueprints, blendspaces, other, meshes
```

## The backpack

A rig of its own for the player's backpack, with the four clips of opening and closing the inventory.

```animation rig SKEL_bpa_pla
```

## Where this page comes from

```animation source
```

The statement about virtual bones comes from our own work in the editor. The rest is what the kit's files hold.