---
title: Pistols
description: The six pistols and their variants: every value each one ends up with, its parts, upgrades and assets.
order: 10
status: draft
updated: 2026-12-08
game: 2.1.0
---

The six sidearms. As items they inherit `TemplatePistol`, which gives them the `Pistol` equipment slot, a 2 by 1 place in the inventory and the `CanToggleOffsetAiming` effect.

Five of the six take their behaviour from `TemplatePistol` in `WeaponGeneralSetupPrototypes.cfg`. The M10 Gordon is the exception: its behaviour entry inherits `TemplateMAC`.

## Side by side

```weapons roster pistol
```

What the columns mean is on the [Weapons overview](/weapons#every-weapon), and how to read the sheets below is under [How to read a sheet](/weapons#how-to-read-a-sheet).

## PTM

```weapons sheet GunPM_HG
```

## UDP Compact

```weapons sheet GunUDP_HG
```

## APSB

```weapons sheet GunAPB_HG
```

## M10 Gordon

```weapons sheet GunM10_HG
```

## Rhino

```weapons sheet GunRhino_HG
```

## Kora-1911

```weapons sheet GunKora_HG
```

## Where this page comes from

Every table is drawn from the config files of game version 2.1.0, with inheritance followed, as described on the [Weapons overview](/weapons#where-this-section-comes-from). The statements about templates on this page are read from the template entries in those files.
