---
title: Shotguns
description: The six shotguns and their variants: every value each one ends up with, its parts, upgrades and assets.
order: 40
status: draft
updated: 2026-12-08
game: 2.1.0
---

The six shotguns. As items they inherit `TemplateShotgun`, which gives them the `PrimaryWeapon` slot and a 5 by 2 place in the inventory. All six take the `A012` caliber.

Read the damage of a shotgun with its ammunition in mind. The buckshot round `A012D` has a `FractionCount` of 12, where every other round in the game has 1. Read from its name and from that value, it is the number of pellets in a shell. Its `DamageMod` is `0.084`, and twelve times that is about 1, which suggests a shotgun's `BaseDamage` is for the whole shell and each pellet carries a twelfth of it. That is read from the numbers, not tested. The rounds are on the [Ammunition](/weapons/ammunition) page.

## Side by side

```weapons roster shotgun
```

What the columns mean is on the [Weapons overview](/weapons#every-weapon), and how to read the sheets below is under [How to read a sheet](/weapons#how-to-read-a-sheet).

## Boomstick

```weapons sheet GunObrez_SG
```

## TOZ-34

```weapons sheet GunTOZ_SG
```

## M860 Cracker

```weapons sheet GunM860_SG
```

## SPSA-14

```weapons sheet GunSPSA_SG
```

## Saiga D-12

```weapons sheet GunD12_SG
```

## Ram-2

```weapons sheet GunRam2_SG
```

## Where this page comes from

Every table is drawn from the config files of game version 2.1.0, with inheritance followed, as described on the [Weapons overview](/weapons#where-this-section-comes-from). The statements about templates on this page are read from the template entries in those files.
