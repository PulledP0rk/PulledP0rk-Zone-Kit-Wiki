---
title: Physics, cloth and destruction variables
description: Every physics, cloth and destruction console variable of the Zone Kit: type, default, flags, retail, what the kit's config sets, and the help text.
order: 40
status: draft
updated: 2026-12-11
game: 2.1.0
---

Chaos physics, cloth, destruction and physics networking. 1,055 variables. How to read the tables is on the [overview](/console#reading-the-variable-tables); the game's own variables are marked `game`.

## `p.` AA to Ch

```console variables p from p.AABBMaxChildrenInLeaf to p.Chaos.ImmPhys.FixedStepTime
```

## `p.` Ch to Ch

```console variables p from p.Chaos.ImmPhys.FixedStepTolerance to p.ChaosCloth.DebugDrawPointVelocities
```

## `p.` Ch to Ri

```console variables p from p.ChaosCloth.DebugDrawSelfCollision to p.RigidBodyNodeWithControl.EnableMatchingConstraintsToSkeleton
```

## `p.` Ri to Va

```console variables p from p.RigidBodyNodeWithControl.EnableSimulation to p.ValidateSceneComponentAttachmentEditorOnlySettings
```

## `np2.`

```console variables np2
```

## `Chaos.`, `cloth.`, `ClusterUnion.`, `GeometryCache.`, `GroomCache.`, `PhysicsInteraction.`

```console variables chaos,cloth,clusterunion,geometrycache,groomcache,physicsinteraction
```

## Where this page comes from

The Zone Kit at game version 2.1.0. What the lists can miss is on the [overview](/console#what-the-lists-can-miss).

```console source
```
