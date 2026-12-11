---
title: Style reference
description: Every element a page can use, rendered as it will appear.
order: 2
status: verified
updated: 2026-12-08
---

## Text

A paragraph is running text at a comfortable line length. Use **bold** for the one term a reader must not miss and *italic* for a title or a word used as a word. Put anything the game or a tool spells exactly in `monospace`: a property name, a file path, a console command, a value.

A link to [another page](writing-pages.md) is underlined. A link that [leaves the wiki](https://www.stalker2.com) is marked with an arrow and opens in a new tab.

## Headings

A level-2 heading opens a major part of the page and draws a rule across the column. Level 3 and level 4 sit inside it.

### A level-3 heading

Use it for the steps or cases inside one part.

#### A level-4 heading

Use it rarely. If a page needs many of these, it is probably two pages.

## Lists

Use a bulleted list when the order does not matter:

- A first point
- A second point, which runs long enough to wrap onto another line so that the hanging indent can be seen
  - A nested point
  - Another nested point
- A third point

Use a numbered list when it does:

1. Do this first.
2. Then this.
3. Finish here.

## Code

A fenced block names its language and can be copied with one press. The sample below is placeholder text, not game data.

```cfg
ExamplePrototype : struct.begin
   SID = ExamplePrototype
   ExampleValue = 1.0
   ExampleList : struct.begin
      [0] = First
      [1] = Second
   struct.end
struct.end
```

A long line scrolls sideways inside the block instead of widening the page:

```text
Content/GameLite/GameData/ExampleFolder/ExampleSubfolder/AnotherSubfolder/ExamplePrototypes/ExampleFileWithALongName.cfg
```

## Tables

A table is for values that are looked up, not read through.

| Property | Type | Meaning |
| --- | --- | --- |
| `ExampleValue` | Float | A number the sample above sets to `1.0`. |
| `ExampleList` | List | An ordered list of names. |
| `SID` | Name | The identifier other entries refer to. |

### Config tables

A table of a config file's keys is not typed. It is drawn from a count of the game's files, and the page supplies the notes. The type sits under the key, a nested key is indented, and a value the game accepts but never uses is dim:

```config keys BoltPrototypes
CrosshairType: A note written on the page.
```

The members of one enum, the same way:

```config values EAmmoType
```

[Writing pages](writing-pages.md#config-tables) lists every kind of config table.

### Weapon tables

A weapon's numbers are not typed either. They are drawn from the game's files with inheritance followed. A value is printed as the file writes it, and what it comes to stands beside it in dim words:

```weapons projectiles
```

A full weapon sheet is a run of such tables under one heading; see any page of the [Weapons](/weapons) section. [Writing pages](writing-pages.md#weapon-tables) lists every kind of weapon table.

### Animation tables

A rig's bones, sockets and clips are drawn from a dump of the editor. A bone is indented under its parent, and a page that shows such data ends with a line saying which version of the kit it was dumped from:

```animation rigs gl
```

```animation source
```

[Writing pages](writing-pages.md#animation-tables) lists every kind of animation table.

### Art tables

Models, materials, textures and pictures are read from the kit's own asset files. A number beside a value counts the assets that have it, where they do not all agree:

```art pictures kinds
```

[Writing pages](writing-pages.md#art-tables) lists every kind of art table.

## Figures

A picture on a line of its own becomes a figure, with a number and a caption under it. A diagram is drawn in the wiki's own lettering and tones, and has no frame:

![A sample diagram: three points on a line, joined left to right. The first two are rings, each with a number, a name and a line of description. The third is a lit disc, the one live point.](media/sample-diagram.svg "A diagram. On a narrow screen it scrolls sideways instead of shrinking.")

A screenshot keeps a thin edge, because it is a picture of another window. A picture whose file has not been added yet is shown as a dashed outline that says what it will be. [Writing pages](writing-pages.md#pictures-and-diagrams) explains all three.

## Callouts

Start a quote with a marker to turn it into a callout. Use them sparingly: a page where everything is a warning has no warnings.

> [!NOTE]
> Background that helps but can be skipped.

> [!TIP]
> A faster or safer way to do the thing just described.

> [!IMPORTANT]
> Something the reader must know for the rest of the page to work.

> [!WARNING]
> Something that breaks a mod, a save or a build if it is ignored.

> [!CAUTION]
> Something that cannot be undone.

The first two carry a ring and the last three a filled mark. The difference is shape, not colour, so it survives a greyscale screen.

## Quotes

A quote without a marker is someone else's words:

> Quoted text is set back from the page with a single rule.

## Rules

A horizontal rule separates two parts that have no heading between them.

---

It is rarely needed. A heading usually does the job better.
