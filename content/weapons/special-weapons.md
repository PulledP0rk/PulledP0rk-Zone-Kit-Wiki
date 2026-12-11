---
title: Special weapons
description: The Gauss Gun, the RPG-7U, the weapon entries behind the underbarrel launchers, and the melee placeholders: every value each one ends up with.
order: 70
status: draft
updated: 2026-12-08
game: 2.1.0
---

What GSC files under `SPECIAL-WEAPONS` and `MELEE` in the weapon item file. These entries do not share a template of their own. Each borrows one from another class, which is why the roster shows them with very different numbers.

Three of them are not weapons a character carries. `UA_GLaunch_Weapon_Data_En`, `UA_GLaunch_Weapon_Data_Ru` and `EN_BuckLaunch_Data` are the weapon an underbarrel attachment fires as: the attachment names one of them in `ShootingAttach.WeaponPrototypeSID`, and the [Attachments](/weapons/attachments) page shows which. They have player entries of their own and borrow the NPC entries of another weapon.

## Side by side

```weapons roster special, melee
```

What the columns mean is on the [Weapons overview](/weapons#every-weapon), and how to read the sheets below is under [How to read a sheet](/weapons#how-to-read-a-sheet).

## Gauss Gun

```weapons sheet GunGauss_SP
```

## RPG-7U

```weapons sheet GunRpg7_GL
```

## Underbarrel grenade launcher, HEDP rounds

```weapons sheet UA_GLaunch_Weapon_Data_En
```

## Underbarrel grenade launcher, VOG rounds

```weapons sheet UA_GLaunch_Weapon_Data_Ru
```

## Underbarrel shotgun

```weapons sheet EN_BuckLaunch_Data
```

## Melee stub

A placeholder: every value below is a template default. The knife is not an entry of the weapon item file. It is on [Grenades and melee](/weapons/grenades-and-melee).

```weapons sheet MeleeStub
```

## Shovel

GSC's comment above this entry in the file: "TODO: This has to be moved to appropriate DLCGameData when support is added!"

```weapons sheet MeleeShovel
```

## Where this page comes from

Every table is drawn from the config files of game version 2.1.0, with inheritance followed, as described on the [Weapons overview](/weapons#where-this-section-comes-from). The statements about templates on this page are read from the template entries in those files.
