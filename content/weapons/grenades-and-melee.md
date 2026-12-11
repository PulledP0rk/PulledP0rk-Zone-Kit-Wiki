---
title: Grenades and melee
description: The two hand grenades, every explosion in the game, the knife and the strike with a weapon's stock, with every value each one ends up with.
order: 100
status: draft
updated: 2026-12-08
game: 2.1.0
---

The weapons that are not firearms. None of them is an entry of the weapon item file: grenades are items of their own kind, and the knife and the stock strike are entries of `MeleeWeaponPrototypes.cfg`. What the keys mean is on [Weapons](/config/weapons) and [Items](/config/items) in Config Data.

## Grenades

Every entry of `ItemPrototypes/GrenadePrototypes.cfg`, one column each. A grenade names its blast in `ExplosionPrototypeSID`; the blast is in the next table.

```weapons grenades
```

## Explosions

Every entry of `ExplosionPrototypes.cfg`: the two grenades, the launcher rounds, and the gas cylinders, fuel barrels and other things in the world that blow up. Damage is given twice, once for the player and once for NPCs.

```weapons explosions
```

## Melee

The two entries of `MeleeWeaponPrototypes.cfg`. `Knife` is the player's knife. `WeaponButt` inherits it and is the strike every firearm names in `MeleeWeaponSID`.

```weapons melee
```

## Where this page comes from

Every table is drawn from the config files of game version 2.1.0, with inheritance followed, as described on the [Weapons overview](/weapons#where-this-section-comes-from).