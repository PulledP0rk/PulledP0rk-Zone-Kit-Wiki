---
title: Weapons
description: Every weapon in the game with the values it ends up with after inheritance, its parts, its upgrades, its variants and its assets. Start here for the full list and for how to read a weapon's sheet.
status: draft
updated: 2026-12-08
game: 2.1.0
---

This section is the data itself: every weapon the game ships, with every number it ends up with. It is the companion of [Weapons](/config/weapons) in Config Data, which explains what each key means. That page tells you what `BaseDamage` is. These pages tell you that the AKM-74S has 23 of it.

To work with the weapon in the player's hands from a Blueprint, start at [Reading the held weapon from a Blueprint](/internals/reading-the-held-weapon).

## Resolved values, not written values

A weapon is five entries in five files, and almost every one of them inherits from a template that inherits from another template. If you open `WeaponGeneralSetupPrototypes.cfg` and read the entry of one rifle, you see a fraction of its values. The rest are in `TemplateRifle` and `TemplateWeapon`.

Every value on these pages has been followed through that chain. What you read is what the game ends up with, wherever it was written. The first lines of each sheet name the five entries and what each one inherits, so you can find where to change a value.

> [!NOTE]
> A value that comes from a template is not written in the weapon's own entry. To change it for one weapon, add the key to that weapon's entry in a patch. To change it for a whole class, change the template. Both are covered on [Loading and patching](/config/loading-and-patching).

## Every weapon

Every entry of the weapon item file that is not a version of another weapon. The two melee placeholders are left out of this table; they are on [Special weapons](/weapons/special-weapons). Versions of these weapons are listed further down.

```weapons roster pistol, smg, rifle, mg, shotgun, dmr, sniper, special
```

How to read the columns:

- **Magazine** is the capacity of the magazine a new weapon comes with. The weapon's own `MaxAmmo` is only a fallback; GSC's comment on it in the file is "default value. Usually overrided by mag atachment".
- **Shots a minute** is 60 divided by `FireInterval`. In the editor's play mode we measured weapons firing at about twice their interval, so do not judge a fire rate by ear there. The retail game was not measured.
- **Damage** and **NPC damage** are `BaseDamage` in the player's settings entry and in the NPC one. They are the number before the round, the distance and the target's armor change it. The formula is on [Weapons](/config/weapons).
- **Range** is the player's `EffectiveFireDistanceMax`, converted from centimetres.
- **Parts** and **Upgrades** count the weapon's compatible attachments and the nodes of its upgrade tree.

## Variants

A variant is a weapon item that inherits another weapon. It has no model of its own. It can still have its own behaviour, attributes and settings entries, and many do.

Each variant is listed on the sheet of the weapon it is a version of, with every value that ends up different.

### Unique, named and quest weapons

```weapons variants unique, named, quest, cut, tutorial
```

The kinds follow GSC's section comments in the weapon item file: `UNIQUE-WEAPONS`, `QUEST-WEAPONS`, `CUTTED` and `TUTORIAL-NOTE-ONLY`. A variant that sits in an ordinary section is shown as a named variant.

### Guard copies

32 weapons have a `GuardGun...` twin. Its NPC settings entry gives a base damage of 500, where the ordinary weapons have one or two digits. The sheet of each weapon lists whatever else its twin changes.

```weapons variants guard
```

## How to read a sheet

Each weapon has one sheet, on the page of its class. A sheet is a run of tables:

| Table | What it holds | Where the values are written |
|---|---|---|
| The lines at the top | The weapon's name in the game, and its five entries with what each inherits. | |
| The item | Weight, price, durability, inventory size. | `ItemPrototypes/WeaponPrototypes.cfg` |
| Behaviour | Firing, aiming, recoil, spread, jams, heat, reloading. | `WeaponData/WeaponGeneralSetupPrototypes.cfg` |
| A hit, for the player and for an NPC | Damage, armor piercing, range, bleeding, wear, the description bars. An NPC value that equals the player's is set dim. | The two files under `WeaponData/CharacterWeaponSettingsPrototypes/` |
| How each kind of NPC fires it | Burst lengths and distances for each rank and for zombies, and the settings entry that rank uses. | `NPCWeaponAttributesPrototypes.cfg` |
| Ammunition | The rounds of the weapon's caliber and the projectile each one fires. | The weapon's behaviour entry, `AmmoPrototypes.cfg`, `ProjectilePrototypes.cfg` |
| Parts it accepts | Its list of compatible attachments, with the socket each goes on. | The weapon's behaviour entry |
| Upgrades | Its upgrade tree: every node, its effects, the part it gives and its conditions. | The weapon's behaviour entry and `UpgradePrototypes.cfg` |
| Variants | Every version of the weapon and what it ends up with that differs. | |
| Combat actions | How strongly a holder of the weapon is drawn to each combat action: advance, flank, suppressive fire, a grenade. | The two settings entries, `CombatSynchronizationScore` |
| Reload time by magazine | The reload multipliers for each magazine the weapon takes. | The behaviour entry, `WeaponReloadTimePerAttachment` |
| Upgrade screen layout | Where the upgrade screen puts the dot of each part of the weapon. | The item, `SectionSettings` |
| Models, animation and sound | The assets the entries name: models, animation blueprints, recoil pattern, sounds, muzzle effects for the player and for NPCs, moving parts. | All five entries |
| Where the other config files name it | Every place outside its own entries that names the weapon or a variant of it. | Every other config file |
| Every key of each entry | All five entries in full, behind a line you open. | All five entries |

Three conventions hold in every table:

- A value is shown **as the file writes it**: `0.1`, `3000.0`, `10%`. Copy it as it is.
- Dim words beside a value are worked out from it and are not in the file: metres beside a distance (the game counts in centimetres), metres a second beside a speed, shots a minute beside an interval.
- A name in a monospace face is a name the game uses: a key, an entry or a bone.

The tables above show the keys a reader looks for first. Under them, behind a line you open, is **every key** of each of the five entries, exactly as the game ends up with it, with list places as the file writes them. Nothing a weapon has is left off its sheet.

**Where the other config files name it** lists every place outside the weapon's own entries where its ID appears: NPC loadouts, trader stock, stashes, spawned items, quest rewards and quest checks, with the values written beside it (a chance, a count, a condition). It covers the weapon and its variants.

## Names

Names are the game's own English text, read from the kit. 150 entries have no text at all: the hidden parts a weapon leaves the factory with (its bare muzzle, its stock magazine, its iron sights), most fixed parts such as grips, lasers and rails, the guard copies and a few variants. The game has nothing to call them, so they are listed by their ID.

How the item files point at their text, and how loot and trader files use the IDs listed under each sheet, is on [Items](/config/items) and [Loot and trade](/config/loot-and-trade).

## Where this section comes from

Every table is drawn at build time from the config files of game version 2.1.0, as the Zone Kit ships them, by a reader that follows `refkey` and `refurl` the way the [config file format](/config/file-format) page describes. Nothing in a table is typed by hand. English names and upgrade descriptions are the game's own text, read from the kit's English localization file.

The values are what the files say. What a value does in play is a separate question, and where these pages say something about that, they say where it comes from.
