---
title: Config Data
description: Every config file the game ships, what it holds, the keys in it and the values each key accepts. Start here to find the file you need.
status: draft
updated: 2026-12-08
game: 2.1.0
---

Most of what makes S.T.A.L.K.E.R. 2 behave the way it does is not in code and not in Unreal assets. It is in plain text files with the ending `.cfg`: how much a medkit heals, what a trader sells, where every anomaly stands, what a character says. A mod that changes numbers, adds an item or rewrites a quest is, for the most part, a mod of these files.

This section is a reference to all of them. It is long, and it is meant to be looked things up in, not read from top to bottom.

## Where the files are

```text
Stalker2\Content\GameLite\GameData\
```

Game version 2.1.0 has **151,618** config files there, 336 MB of text. That number is less frightening than it looks, because nearly all of them are records of a few kinds, one small file each:

| Files | What they are | Page |
|---|---|---|
| 130,718 | One file per object placed in a level: every crate, anomaly, NPC post and trigger. | [Spawning and the living world](/config/spawning) |
| 16,541 | Dialogs and dialog chains, one small file each. | [Dialogs and contextual actions](/config/dialogs) |
| 3,128 | Quests, their steps, their journal entries and their start-up scripts. | [Quests](/config/quests) |
| 636 | Contextual actions: the things NPCs are seen doing in a place. | [Dialogs and contextual actions](/config/dialogs) |
| 595 | Everything else: items, weapons, effects, characters, traders, weather, settings. | The rest of this section |

The 595 are what most mods touch. A typical one is a single file holding every entry of one kind: all ammunition in `AmmoPrototypes.cfg`, all effects in `EffectPrototypes.cfg`.

## Before you read a file

Two short pages explain what you will be looking at.

- [The config file format](/config/file-format): how a file is written, and how one entry inherits from another. Nearly every entry in the game is a few lines that say "like that one, except".
- [Loading and patching](/config/loading-and-patching): how a mod changes these files without replacing them.

## How the files point at each other

No file stands alone. An entry in one file names entries in others, always by their `SID`, and following those names is how you find out what a thing really does. Two chains cover most of what a mod of items or weapons will meet.

![Two chains of config files. In the first, a character points to a trader and to an item generator, the trader also points to an item generator, the item generator points to items, and an item points to its mesh and to its effects. In the second, a weapon item points to a weapon behaviour entry, which points to attachments and to upgrades, and both of those point to effects.](/media/config/how-files-connect.svg "An arrow means that an entry of the first file names an entry of the second.")

- A **character** names the item generator that fills its pockets, and, if it trades, a trader entry. The trader names an item generator for its stock.
- An **item generator** is a list of items with chances. It decides what a character, a stash or a trader holds.
- An **item** names its mesh, and the effects it applies.
- A **weapon** is two entries: the item you carry, and a behaviour entry that the item names. The behaviour lists which attachments fit and which upgrades exist. Attachments and upgrades change the weapon by naming effects.

So to make a medkit heal more, you do not edit the medkit. You follow `EffectPrototypeSIDs` from the medkit to the effect, and change the effect. The **Referred to by** line on each file shows these links in the other direction.

## How to read the tables

Every file on these pages is shown the same way.

**The file.** Its path, how many entries it has, and its size. Under that, which file it inherits from, which of its entries are used as templates, and which other files refer to its entries.

**The keys.** One row for every key the file sets, in the order the file sets them.

- **Key and type.** The key's name, and under it the kind of value it takes. A key inside a nested block is indented under the block. A key shown as *name* stands for many keys named by data, such as one per faction.
- **Values.** For an enum, every member the game accepts, with the ones no shipped entry uses in dim type. For a number, the values or the range the shipped entries use. For a name, where it points when that is known.
- **Uses.** How many times the key is written in the file. A low number does not mean the key is rare in the game: a key set once in a template is inherited by every entry.
- **Notes.** What the key is for, where we know. An empty note means we have nothing to add to the key's name. A line starting "In the file" is a comment GSC left next to the key.

The numbers shown are what the shipped game uses. They tell you what is sensible, not what is allowed.

## The pages

**The basics**

- [The config file format](/config/file-format)
- [Loading and patching](/config/loading-and-patching)
- [Core variables and difficulty](/config/core-variables): the global rules of the game.
- [Settings, input and saves](/config/settings-and-input): per-platform settings, key bindings and save rules.

**Things you carry**

- [Items](/config/items): the base item, ammunition, consumables, grenades, detectors, quest items.
- [Weapons](/config/weapons): the weapon item, its behaviour, and its settings for the player and for NPCs.
- [Attachments and upgrades](/config/attachments-and-upgrades)
- [Armor and artifacts](/config/armor-and-artifacts)
- [Effects and damage](/config/effects): what every item, upgrade and artifact does is an effect.

**Characters**

- [The player character](/config/player)
- [NPCs and factions](/config/npcs)
- [Mutants](/config/mutants)
- [AI and combat](/config/ai)
- [Meshes and character appearance](/config/appearance)

**The world**

- [Loot, stashes and trade](/config/loot-and-trade)
- [Spawning and the living world](/config/spawning)
- [World objects and physics](/config/world-objects)
- [Anomalies, artifact spawns and emissions](/config/anomalies-and-emissions)
- [Weather](/config/weather)
- [Audio](/config/audio)

**Story and interface**

- [Quests](/config/quests)
- [Dialogs and contextual actions](/config/dialogs)
- [Map, travel and interface](/config/map-and-interface)

**Lookup**

- [Value reference](/config/values): every enum and its members.

## Every file

Each file, or family of files, and where it is written up. A family is a folder of files that all have one shape, and is counted as one line.

```config catalogue
```

## Where this section comes from

Three sources, and the pages say which one a statement rests on.

1. **The files themselves.** A program read all 151,618 config files of game version 2.1.0 and counted every key, the kind of value it holds and the values used. Every table is drawn from that count, so the tables cannot disagree with the game's files. When the game updates, the count is run again and the tables follow.
2. **The game's enums.** The full member list of every enum the game accepts, which is how the tables can show values the shipped files never use.
3. **People.** What a key is *for* is not in either of those. Those notes come from GSC's comments in the files, GSC's guides, and our own work with the kit, and where we have only the key's name to go on, the note says so.

The pages are marked **Draft** because the third part has not been checked in the game key by key.
