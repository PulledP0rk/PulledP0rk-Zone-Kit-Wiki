---
title: Attachment models
description: The model of every part a weapon can carry, with its triangle count and whether it has collision, the materials and textures it uses, and its inventory picture.
order: 100
status: draft
updated: 2026-12-09
game: 2.1.0
---

Every entry of `ItemPrototypes/AttachPrototypes.cfg` with the model it shows, grouped by its `AttachType` as on the [Attachments](/weapons/attachments) page of the Weapons section, which holds the parts' numbers.

A part's model is named by a mesh prototype, in `MeshPrototypeSID`. A magazine names two, one loaded and one empty, in `Magazine.MeshArray`, and the tables show both.

How to read the columns:

- **Models** gives each model's triangle count: the Nanite count where the mesh has Nanite on, as 260 of the 284 static models do.
- **Collision** is beside the triangle count. It is the number of simple collision shapes on the mesh.
- **Materials**, **Textures** and **Largest** are what the part's models use.
- **Inventory picture** is the part's own picture as an item, with its size. A part that is never an item has none.

## Why collision matters for a part

A part fitted to a weapon needs no collision: it is drawn on the weapon and nothing touches it. A part that can lie in the world as an item does.

Tested in the editor's play mode: a stock muzzle brake with no collision shape, made into an item and dropped, hung in the air where it was dropped and could not be picked up. With a copy of the mesh that had one simple box shape added, the dropped brakes could be picked up.

So before a part that the game only ever fits at a workbench is turned into something the player can carry, look at its collision here. The parts with none are mostly the ones that never appear as an item: fixed muzzle devices, grips, lasers and rails.

## Scopes and sights

```art attachments Scope
```

## Iron sights

```art attachments IronSight
```

## Rails

```art attachments PlankScope, GetCount
```

## Silencers

```art attachments Silencer
```

## Muzzle devices

```art attachments Muzzle
```

## Grips

```art attachments Grip
```

## Lasers

```art attachments Lasersight
```

## Magazines

```art attachments Magazine
```

## Underbarrel weapons

These have a rig as well as a model: they are loaded and fired. Their rigs are on [Attachment rigs](/animation/attachments).

```art attachments GrenadeLauncher, Shotgun
```

## One of a kind

```art attachments WeaponFlashlight
```

## Where this page comes from

```art source
```

The play-mode test in the collision section is from our own work on a mod. The rest is what the files hold.
