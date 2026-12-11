---
title: Player animation collections
description: Every animation collection of the player, in full: for each weapon, item and device, which pair of montages plays for which action, and every other value the collection sets.
order: 190
status: draft
updated: 2026-12-09
game: 2.1.0
---

The game does not look for a clip by its name. It asks an **animation collection** for an action, and the collection answers with montages: for the player, a pair, one for the arms and one for the weapon or item. This page is every collection of the player, each in full behind its line.

How to read a collection:

- **A montage pair** is the unit of first person: the player's montage and the weapon's montage for one action, played together.
- **A key in square brackets is a name from somewhere else.** `AttachingBySID[EN_X4Scope_1]` is the entry for fitting the part `EN_X4Scope_1` of the config files. `Reloading[GunKharod_MagDefault]` holds the reloads with that magazine fitted, and `Shooting[LooseShoot]` the shot with an empty chamber.
- **Two properties hold most of it** in a weapon's collection. `InternalAnimations` is the weapon's own actions: shooting, fitting and removing each part, jams, reloads for each magazine, the melee strike, switching the fire mode. `WeaponAnimations` ties the weapon to the player: the collection of its weapon class, a collection for each underbarrel weapon, the player's animation blueprint and its layers, drawing and putting away, the poses the arms rest in, and how the weapon sways.

Two things we learned with collections, on a mod weapon in the editor's play mode:

- **A part needs its own entry.** A part that can be fitted in the hands and has no entry under `AttachingBySID` left the player unable to act once it was fitted.
- **The property is easy to miss.** Listing a collection's properties from the editor's Python console did not show `InternalAnimations` at all.

## Firearms

One collection per weapon: `PlayerFirearmAnimCollection`.

```animation collections PlayerFirearmAnimCollection
```

## Weapon classes

The collection each weapon names in `WeaponAnimations.AnimCollection`: what all weapons of a class share.

```animation collections PlayerAnimCollection
```

## Default

```animation collections PlayerDefaultAnimCollection
```

## Underbarrel weapons and parts

```animation collections WeaponAttachAnimCollection
```

## Items

```animation collections ItemAnimCollection
```

## Throwables

```animation collections PlayerThrowableItemAnimCollection
```

## Detectors

```animation collections PlayerDetectorAnimCollection
```

## Knife

```animation collections PlayerKnifeAnimCollection
```

## Code lock

```animation collections PlayerCodelockAnimCollection
```

## Where this page comes from

```animation source
```

The two statements learned in play mode are from our own work. The rest is what the collections hold.