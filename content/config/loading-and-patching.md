---
title: Loading and patching
description: How the game finds and reads its config files, and how a mod changes them without replacing them. Patch files, {bpatch}, removenode, adding to a list, and how to check that a patch was applied.
order: 20
status: draft
updated: 2026-12-08
game: 2.1.0
---

A mod never edits the game's own config files. It ships small files of its own, and the game lays them over the originals when it loads. This page explains where those files go and what they may contain. [Getting Started](/getting-started#make-your-first-change) walks through a first patch step by step; this page is the reference behind it.

## Where the game looks

The game's config files are in one folder, with the same layout in the kit and in the retail game:

```text
Stalker2\Content\GameLite\GameData\
```

A mod has a folder of the same shape inside itself, and anything in it is treated as if it sat in the game's folder at the same relative path:

```text
Stalker2\Mods\MyFirstMod\Content\GameLite\GameData\
```

> [!NOTE]
> The retail game has four more config roots next to `GameData`, for the editions and the first DLC: `DLCGameData\Deluxe`, `PreOrder`, `Ultimate` and `DLC1`. The Zone Kit does not include them. This wiki documents `GameData` only.

## Two kinds of file, two ways to patch

GSC's guides split config files into two kinds, and each is patched differently.

| | A prototype file | Any other file |
|---|---|---|
| What it is | A list of entries of one kind. GSC's examples are files named `...Prototypes.cfg`. | A file of settings, such as `CoreVariables.cfg`, `AIGlobals.cfg` or `Credits.cfg`. |
| Where the patch goes | In a **folder named after the file**, next to it. | **Beside the file**, in the same folder. |
| What the patch is called | Any name of your own, ending in `.cfg`. | The file's full name, then `_patch_` and a name of your own. |

For a prototype file, every `.cfg` in the folder of the same name is read as a patch of it:

```text
game file   GameData\WeaponData\CharacterWeaponSettingsPrototypes.cfg
your patch  GameData\WeaponData\CharacterWeaponSettingsPrototypes\BuffedAK.cfg
```

For any other file, the patch sits beside it and carries its name:

```text
game file   GameData\CoreVariables.cfg
your patch  GameData\CoreVariables.cfg_patch_MyFirstMod
```

Both examples are GSC's. Give the patch a name nobody else will use, because two mods that ship a file with the same name and path overwrite each other. Your mod's name is the usual choice.

This is also why the game's own data is spread over folders: `ItemPrototypes.cfg` holds one block, and the sixteen files in the `ItemPrototypes` folder are, to the loader, patches that add the real items to it.

## What a patch may do

A patch is an ordinary config file in [the usual format](/config/file-format). What matters is how each top-level block in it is treated. There are four cases, all from GSC's guide.

### Add an entry

A block with a name the game's file does not have is added.

```cfg
// ItemPrototypes\MyFirstMod.cfg
MyBread : struct.begin {refkey=Bread}
   SID = MyBread
   Cost = 5.0
struct.end
```

A patch may inherit from a block of the game's file with a plain `refkey`, as above. It does not need `refurl` to reach it.

### Replace an entry

A block with a name the game's file already has **replaces the whole block**. Everything the original had is gone, and only what the patch wrote remains.

```cfg
// Wipes the original Bread and leaves an item with a price and nothing else.
Bread : struct.begin
   SID = Bread
   Cost = 5.0
struct.end
```

This is rarely what you want.

### Change part of an entry: {bpatch}

`{bpatch}` after `struct.begin` turns replacing into merging. The keys the patch names are set or added, and everything else in the original stays.

```cfg
Bread : struct.begin {bpatch}
   Cost = 5.0
struct.end
```

It works at any depth. To change a value inside a nested block, mark each block on the way down:

```cfg
DefaultConfig : struct.begin {bpatch}
   WoundHitAreasThresholds : struct.begin {bpatch}
      Torso = 9
   struct.end
struct.end
```

Without the inner `{bpatch}`, the nested block would be replaced by one holding a single key, and its `Head` and `Legs` values would be gone.

### Remove something: removenode

Inside a `{bpatch}` block, a key followed by `: removenode` deletes it from the original.

```cfg
Bread : struct.begin {bpatch}
   EffectPrototypeSIDs : struct.begin {bpatch}
      [2] : removenode
   struct.end
struct.end
```

GSC's guide is explicit that `removenode` only works inside `{bpatch}`.

Neither `{bpatch}` nor `removenode` occurs anywhere in the game's own files. They exist for patches only.

## Adding to a list

A list is where patches go wrong most often, because two things can both claim the same item number.

**A list of plain values.** Mark the list `{bpatch}` and write the new items with numbers the original does not use. A patch that writes `[0]` changes the first item.

**`[*]` is not safe in a patch.** In the game's own files `[*]` means "the next free place". In a patch it did not behave that way for us: three `[*]` items added to a weapon's attachment list in the editor replaced the list's first three items. Write the number.

**A list of blocks: give the new item a name.** This is the method the mods on Steam Workshop use to add a weapon to a trader, and we have seen the retail game apply it. The new item is keyed by a name of its own, not a number, so it can never land on an existing item, and two mods can both add to the same list.

```cfg
// ItemGeneratorPrototypes\DynamicItemGenerator\MyFirstMod.cfg
Trader_T3_Guns_ItemGenerator : struct.begin {bpatch}
   ItemGenerator : struct.begin {bpatch}
      [0] : struct.begin {bpatch}
         PossibleItems : struct.begin {bpatch}
            MyGun : struct.begin
               ItemPrototypeSID = MyGun
               Chance = 1.0
            struct.end
         struct.end
      struct.end
   struct.end
struct.end
```

Read it from the outside in: patch this generator, patch its `ItemGenerator` list, patch that list's first item, patch its `PossibleItems` list, and add one new item there named `MyGun`.

**A list the original marks `{bskipref}`.** Some lists, a weapon's `CompatibleAttachments` among them, did not take an added item for us in the editor: the weapon lost its original attachments. Writing the whole list out again in the patch, the original items followed by the new ones, worked. Whether the retail game behaves the same is not confirmed.

## Things that crashed for us

Tested in the editor, each of these more than once:

- **`refurl` inside a patch that points back at the file being patched** ends in a crash when Play starts. Use a plain `refkey`.
- **`refkey=[0]` in a patch** does not find the game file's first block. The entry is built without its parent, with no error. Inherit from a block that has a name.
- **A weapon derived from another weapon** needs its own full `CompatibleAttachments`, preinstalled attachments and upgrade list. See [the note on bskipref](/config/file-format#bskipref-do-not-merge-this-one).

## How the editor loads, and why editing the kit's files does nothing

The Zone Kit does not read the game's `.cfg` files when it starts. For each prototype file it reads a prebuilt binary copy, a `.cfg.bin` packed inside the kit, and the loose `.cfg` files you can open are only the sources those were built from.

We tested this in the editor: a config file added to the kit's own `GameData` folder was counted and then ignored. So:

- Changing a file under `Stalker2\Content\GameLite\GameData\` in the kit has **no effect**, and breaks nothing.
- Your changes have to be patches inside a mod, and that mod has to be the **selected mod** in the editor. Only the selected mod's config files are applied; a mod that is merely installed is not.

The editor reads the data again each time Play starts, so a patch you have just saved is picked up by pressing Play again. There is no need to restart the editor.

## Checking that a patch was applied

Open **Output Log** before pressing Play and filter for the patch's file name.

- `LogConfigFileCache` lines list the config and patch files the game found. If your file is not there, it is in the wrong place or has the wrong name. GSC's guide adds that starting the editor with `-DumpConfigFileCache` writes the whole list to `ConfigFileCacheDump_ModEditor.txt` in the logs folder.
- `LogParserNodePatching` lines report the patching itself. A warning there names the block, the value and the patch file when two patches set the same thing.

When two mods patch the same value, the game writes a report next to its log: `Conflicting mods overview.txt` and `Mod conflicts.csv`, which name the file, the mod applied last and the mods it clashed with.

## Three small files of the loader

These belong to the loading system itself and have nothing a mod normally touches.

```config file BrokenConfigWhiteList
An empty list. Read from its name: config files allowed to load although they are broken.
```

```config keys BrokenConfigWhiteList
```

```config file BrokenGameDataManagerConstants
Four timings of an on-screen notice. Read from the names: the notice shown when game data fails to load.
```

This file has no blocks at all, only four values at the top level.

```config keys BrokenGameDataManagerConstants
NotifyFadeInDuration: Seconds the notice takes to appear.
NotifyFadeOutDuration: Seconds the notice takes to fade.
NotifyExpireDuration: Seconds the notice stays.
NotifyPopupFrequency: How often the notice may come up.
```

```config file CookedMapsList
One entry naming a map. Read from its name: the maps that are included when the game is cooked.
```

```config keys CookedMapsList
FilePath: The map's asset path.
VisibleName: The map's name as shown to a person.
```

## Where this page comes from

The patch rules are GSC's, from three articles of the Zone Kit help center: [Config patches](https://zonekit-support.stalker2.com/en-US/kb/article/145/config-patches), [How to apply modifications to vanilla .cfg files](https://zonekit-support.stalker2.com/en-US/kb/article/173/how-to-apply-modifications-to-vanilla-cfg-files) and [How to patch contents of a .cfg file](https://zonekit-support.stalker2.com/en-US/kb/article/172/how-to-patch-contents-of-a-cfg-file). Everything said to have happened "for us" or "in the editor" is from our own work with kit version 2.1.0 and is not in those guides. The four extra config roots of the retail game were seen in a retail install.
