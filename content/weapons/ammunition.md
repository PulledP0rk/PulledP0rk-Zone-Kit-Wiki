---
title: Ammunition
description: Every round by caliber with its modifiers, the projectile each caliber fires, and the weapons that take it.
order: 90
status: draft
updated: 2026-12-08
game: 2.1.0
---

A weapon does not carry the speed of its bullet, and a round does not carry its damage. Three entries meet when a shot is fired:

- **The weapon** gives the base damage and armor piercing, in its settings entry.
- **The round** changes them. `DamageMod`, `ArmorPiercingMod` and the other `...Mod` keys below are the round's share. How each one is applied is not confirmed, and they are not all of one kind: a standard bullet carries an `ArmorPiercingMod` of `0.0` and a `DamageMod` of `1.0`, so the first cannot be a multiplier the way the second looks to be.
- **The projectile** gives the speed and the reach. The weapon's behaviour entry picks one for each type of round, in `AmmoTypeProjectiles`.

What the keys mean is on [Items](/config/items) for rounds and on [Weapons](/config/weapons) for projectiles.

## Rounds

Every entry of `ItemPrototypes/AmmoPrototypes.cfg`, grouped by `Caliber`. Beside each caliber are the weapons whose behaviour entry names it. A column is shown only when the rounds do not all hold the same value in it.

```weapons ammo
```

## Projectiles

Every entry of `ProjectilePrototypes.cfg`, one column each. `Speed` is in centimetres a second.

```weapons projectiles
```

## Where this page comes from

Both tables are drawn from the config files of game version 2.1.0, with inheritance followed, as described on the [Weapons overview](/weapons#where-this-section-comes-from). Names are the base game's English text.