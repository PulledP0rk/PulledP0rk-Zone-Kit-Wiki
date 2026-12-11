---
title: Attachments
description: Every part a weapon can carry, by type: scopes, silencers, muzzle devices, grips, lasers, magazines, rails, iron sights and underbarrel weapons, with their effects and the weapons that accept each one.
order: 80
status: draft
updated: 2026-12-08
game: 2.1.0
---

Every entry of `ItemPrototypes/AttachPrototypes.cfg` that is not a template, grouped by its `AttachType`. What the keys of that file mean is on [Attachments and upgrades](/config/attachments-and-upgrades) in Config Data.

Two lists connect a part and a weapon, and they are not the same list:

- **The weapon's list.** `CompatibleAttachments` in the weapon's behaviour entry. The last column of each table below is built from it: the weapons whose list names the part.
- **The part's list.** `FittingWeaponsSIDs` on the part itself, in the column after it. In the shipped files the two rarely agree: the part's list leaves out the guard copies, and it holds names such as `nwpack_GunArev_ST` that are no entry of the weapon item file. Those are set dim.

The [Weapons](/config/weapons) page of Config Data says the weapon's list is the one the game checks when a part is fitted.

How to read the columns:

- **Slot** is the part's `Slot`, the place on the weapon it takes.
- **Effects** are the part's `EffectPrototypeSIDs`, with the type and value of each effect beside its name. Every effect is on the [Effects](/weapons/effects) page.
- **Of its type** holds what only that kind of part has: a magazine's capacity, a scope's zoom steps, the weapon an underbarrel launcher fires as.
- **What it sets apart from its template** is every key whose value differs from the template the part inherits, such as `ARSilencerTemplate`. The templates themselves, every key, are under each table. Together they are every value each part ends up with.
- **Named in other files** is every other place in the config files that names the part: loot lists, traders, stashes, quests.
- A part with no name is one the game has no English text for. Most are parts a weapon leaves the factory with and that never appear as an item.

## Scopes and sights

```weapons attachments Scope
```

## Iron sights

```weapons attachments IronSight
```

## Rails

The type is `PlankScope`. One rail, `G37_BottomRail`, is filed under the type `GetCount` in the shipped file and is listed with them here.

```weapons attachments PlankScope, GetCount
```

## Silencers

```weapons attachments Silencer
```

## Muzzle devices

The `...DefaultMuz` entries are the bare muzzle of a weapon: a part with no weight and no price that is fitted on a new weapon and hidden while a silencer or a muzzle device is on.

```weapons attachments Muzzle
```

## Grips

```weapons attachments Grip
```

## Lasers

```weapons attachments Lasersight
```

## Magazines

The largest group. A weapon's capacity comes from the magazine fitted to it, in `Magazine.MaxAmmo`.

```weapons attachments Magazine
```

## Underbarrel weapons

A launcher or an underbarrel shotgun fires as a weapon of its own. The entry it names is on [Special weapons](/weapons/special-weapons).

```weapons attachments GrenadeLauncher, Shotgun
```

## One of a kind

`MagFedM860` is the only part of the type `WeaponFlashlight`.

```weapons attachments WeaponFlashlight
```

## Where this page comes from

Every table is drawn from the config files of game version 2.1.0, with inheritance followed, as described on the [Weapons overview](/weapons#where-this-section-comes-from). Names are the base game's English text.