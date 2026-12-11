---
title: The config file format
description: How a .cfg file is written. Blocks, values, lists, inheritance from another block or another file, comments, and the oddities of the shipped files.
order: 10
status: draft
updated: 2026-12-08
game: 2.1.0
---

Every config file in the game is plain text in one small format of GSC's own. It is not JSON, YAML or an `.ini`. This page is the whole of it. Once you can read one file you can read all 151,618 of them.

## A block

A file is a list of **blocks**. A block has a name, an opening line and a closing line, and holds values and more blocks.

```cfg
A918D : struct.begin
   SID = A918D
   Weight = 0.006
   Cost = 8.5
struct.end
```

- `A918D : struct.begin` opens a block named `A918D`.
- `struct.end` closes the block opened last.
- `Key = Value` sets one value. One per line.

Indentation means nothing to the game. It is there for the reader. The shipped files mix tabs and spaces, sometimes inside one block.

A block at the top of a file is an **entry**, also called a prototype: one weapon, one effect, one trader. Most entries carry a `SID` key that repeats the block's name. The `SID` is the name other files use to refer to the entry, so keep the two the same.

Blocks nest. A block inside a block is a group of values that belong together:

```cfg
BackpackAttach : struct.begin
   SID = BackpackAttach
   OffsetVector : struct.begin
      X = 0.0
      Y = 0.0
      Z = 0.0
   struct.end
struct.end
```

The deepest nesting in the shipped files is 20 levels, in a contextual action file.

## Values

A value is everything after the `=` up to the end of the line or a comment. The game works out what kind of value it is from the key, not from how it is written, so the same number may be written several ways.

| Kind | Written as | Notes |
|---|---|---|
| True or false | `true`, `false` | `True` and `False` also occur, 4,422 times. |
| Whole number | `12`, `-1` | |
| Decimal | `0.5`, `-0.7` | Also in the C style, `0.f` and `1.0f`, 11,000 times. |
| Percent | `10%`, `-25%` | Used by effects, where `10%` and `10` mean different things. See [Effects and damage](/config/effects). |
| Enum | `EItemType::Ammo` | One of a fixed set of names. The type comes first, then `::`, then the member. All of them are on the [Value reference](/config/values). |
| Several enum members | `ERank::Newbie, ERank::Veteran` | A few keys take a comma-separated list on one line. |
| Name | `MedkitHealing3` | A bare word. Usually the `SID` of an entry in another file. |
| Nothing | `empty` | The word `empty` (or `Empty`) stands for "no entry". It occurs 9,744 times. |
| Blank | | A key with nothing after the `=`. Very common: 509,895 lines. |
| Asset | `Texture2D'/Game/GameLite/.../T_x.T_x'` | An Unreal asset: its class, then its path in single quotes. The long form `/Script/Engine.Texture2D'...'` is also accepted. `Texture2D''` is an empty reference. |
| Path | `/Game/_Stalker_2/maps/...` | An asset path with no class in front. |
| Vector | `X=0.000 Y=0.000 Z=1.000` | Three numbers on one line. |
| Text | `"BodyArmor"` | A value in double quotes. |

Keys are made of letters, digits, `_` and `.`. A few begin with a digit (`3DEvent`), and some quest files use dotted keys.

> [!NOTE]
> The shipped files write four enum values in a different case from the one the game declares: `EAgentType::Blinddog` for `BlindDog`, `EAttachType::Lasersight` for `LaserSight`, `EBeneficial::negative` and `EUpgradeVerticalPosition::top`. That suggests the game does not mind the case of a member. We have not tested it, so copy the declared spelling.

## Lists

A list is a block whose keys are numbers in square brackets.

```cfg
EffectPrototypeSIDs : struct.begin
   [0] = MedkitHealing3
   [1] = MedkitBleeding2
   [2] = MedkitPostProcess
struct.end
```

An item of a list can itself be a block:

```cfg
CompatibleAttachments : struct.begin
   [0] : struct.begin
      AttachPrototypeSID = RU_Silen_1
      Muzzle = SilencerMuzzle
      Socket = SilencerMuzzleSocket
   struct.end
struct.end
```

`[*]` in place of a number means "the next free place". The shipped files use it 16,386 times, against a little over a million numbered items:

```cfg
CapsuleNames : struct.begin
   [*] = jnt_head
   [*] = jnt_neck
struct.end
```

> [!WARNING]
> `[*]` is safe in a file of your own. In a **patch** of an existing list it did not append for us: in the editor it replaced the list's first items. Adding to a list that already exists has its own rules, on [Loading and patching](/config/loading-and-patching).

## Inheritance

Very few blocks are written out in full. A block can start as a copy of another block and then change what differs. This is what the curly braces after `struct.begin` are for.

### From a block in the same file

```cfg
A918A : struct.begin {refkey=A918D}
   SID = A918A
   AmmoType = EAmmoType::ArmorPiercing
struct.end
```

`{refkey=A918D}` means: begin with everything `A918D` has, then apply the lines below. `A918A` ends up with the weight and cost of `A918D` and its own ammo type.

The parent can be named by its position, `{refkey=[0]}`, when the file's blocks are numbered and not named.

### From a block in another file

```cfg
TemplateAmmo : struct.begin {refurl=../ItemPrototypes.cfg;refkey=[0]}
```

`refurl` names the file and `refkey` the block in it. The path is relative to the folder of the file you are writing in: `../ItemPrototypes.cfg` is one folder up, `QuestItemPrototypes.cfg` is a neighbour. The shipped files use `refkey` 19,950 times and `refurl` 3,628 times.

Nested blocks can inherit too, with the same syntax. The player's body damage map is taken from a shared file this way:

```cfg
BoneDamageMap : struct.begin {refurl=ref\refs.cfg; refkey=GasmanBoneDamageMap}
```

### How the copy is merged

As far as the shipped files and the editor show:

- A plain value in the child replaces the parent's value.
- A nested block in the child is **merged** with the parent's block of the same name, key by key. The child only needs to name the keys it changes.
- A list is a block, so it is merged as well, item by item. A child that writes `[0]` changes the parent's first item and keeps the rest.

That last rule is often not what you want. A weapon that inherits another weapon's list of compatible attachments would end up with a mix of both lists. So there is a way to switch merging off.

### {bskipref}: do not merge this one

```cfg
EffectPrototypeSIDs : struct.begin {bskipref}
   [0] = MedkitHealing3
struct.end
```

`{bskipref}` on a block says: this block replaces the parent's block of that name outright. Nothing of the parent's version is kept. The shipped files use it 1,244 times, nearly always on lists.

It also appears on a value, to empty a list that would otherwise be inherited:

```cfg
EffectPrototypeSIDs : struct.begin
   [0] = empty{bskipref}
struct.end
```

A value marked this way is not handed down to a child either. That is read from the shipped files, not tested. `TemplateWeapon` in `WeaponGeneralSetupPrototypes.cfg` lists three fire modes and marks each one:

```cfg
FireTypes : struct.begin
   [0] = EFireType::SemiAutomatic{bskipref}
   [1] = EFireType::Queue{bskipref}
   [2] = EFireType::Automatic{bskipref}
struct.end
```

`TemplatePistol` inherits it and writes one item, `[0] = EFireType::SemiAutomatic`. The PTM inherits `TemplatePistol` and writes no list at all, and in the game it fires single shots only. If the template's marked items were handed down, it would have burst and automatic fire as well.

> [!IMPORTANT]
> Tested in the editor: a block the parent marks `{bskipref}` is **not handed down** to a child at all. A weapon that inherits another weapon has to write out its own `CompatibleAttachments`, its own preinstalled attachments and its own upgrade list in full. The shipped weapons that inherit another weapon all do so.

### Templates

A block that exists only to be inherited from is called a template. The shipped files name most of them `Template...` (`TemplateAmmo`, `TemplateRifle`) or use a first block named `[0]`. A template is a real entry as far as the game is concerned. It is simply never used by anything.

## Comments

```cfg
// A whole line.
FractionCount = 1 // After a value.
```

`//` starts a comment that runs to the end of the line. A `;` as the first character of a line is a comment too. It occurs once in the shipped files. Elsewhere `;` is the separator between `refurl` and `refkey`.

The shipped files hold 135,121 comment lines. Many are switched-off values, and a fair number are GSC's own notes on what a key does. Where a page of this wiki quotes one, it says so.

## The shared snippets file

```config file ref/refs
Blocks that exist only to be inherited by other files: two attachment list shapes and five body damage maps.
```

Nothing in this file is a prototype of its own. `ObjPrototypes.cfg` takes its `BoneDamageMap` blocks from it by `refurl`, which is how one damage map is shared by every character of a kind. A body damage map says which bones of a skeleton count as which part of the body.

```config keys ref/refs
[].DamageBone: The part of the body the listed bones count as.
[].CapsuleNames: The bones, by name, that belong to that part.
[].AttachID: Blank in the file. The two attachment blocks are empty shapes, three items each.
```

## Text files

The seven small files under `Texts/` are not in this format. They are lists of text keys, one per line, each starting with `@`:

```text
@SQ13_mat_Name
@SQ13_mat_Description_0
```

They are covered on the [Quests](/config/quests) page.

## Oddities worth knowing

- **Misspelled names are the real names.** The keys `RightPoition` and `Intencity`, the entry `Tamplate_Key_Chest` and the file `VitalFloatProviderProtototypes.cfg` are how the game spells them. A corrected spelling is a different name, and the game does not know it.
- **The shipped files do not all balance.** Eight files have one `struct.begin` too many or too few, and one quest file has a `struct.end` run into the next line. The game loads them anyway. Do not take a shipped file as proof that a layout is correct.
- **`empty` and `Empty` are both used**, and so are a blank value and `None`. Which one a key wants is not uniform: copy what the neighbouring entries do.
- **Encoding.** Nearly all files are UTF-8 with a byte order mark and Windows line endings. 2,019 have no mark and 473 use Unix line endings, and the game reads those too.

## Where this page comes from

The syntax was worked out by reading every one of the 151,618 config files of game version 2.1.0 with a parser and counting what occurs. The counts on this page are from that pass. The inheritance rules are our reading of how the shipped files are built. The two statements marked as tested were checked directly in the editor.
