---
title: Value reference
description: Every enum the config files use, with every member the game accepts for it and where it is used.
order: 990
status: draft
updated: 2026-12-08
game: 2.1.0
---

Many keys take one of a fixed set of names: an item type, a caliber, a faction rank. The game calls such a set an **enum**. A config writes the value as the enum's name, two colons, and the member:

```cfg
Type = EItemType::Ammo
```

This page lists all 221 enums that the config files use. The key tables on the other pages link here.

## How to read the table

- **Members** are every name the game accepts for that enum. They are the game's full lists, not only what the config files use, so a list includes members that no shipped file uses.
- A member in **dim type** is accepted but not used anywhere in the shipped config files. It may be unfinished, reserved, or used only from code.
- **Used by** names up to five files that set the enum, with the keys that hold it.

## Things to know

**The order is alphabetical.** The table cannot tell you which member is number 0 or which comes after which.

**`GetCount` is not a real choice.** Most of GSC's enums end with a member named `GetCount`, which the game uses to know how many members there are. A few keys do use it on purpose, to mean "none" or "any": `PlayerRequiredRank = ERank::GetCount` is how a scenario says it has no rank requirement. Do not set it on a key where the shipped files never do.

**Some keys take several members.** They are written on one line with commas. The item generators say this way which player ranks a line of loot is for:

```cfg
PlayerRank = ERank::Newbie, ERank::Experienced, ERank::Veteran, ERank::Master
```

**Ten enums have no full member list.** For these the table can only list the members that the config files use, and says so. Other members may exist.

**Numbers are accepted in place of names**, at least for some enums. We confirmed it for the attachment type and attachment slot enums by testing in the editor. A number is how a mod can use a value the enum has no name for. It is an advanced technique and not something a first mod needs.

## All enums

```config enums
```

## Where this page comes from

The member lists are those of game version 2.1.0. Which members are used, and by which keys, is counted from the 2.1.0 config files.
