---
title: Writing pages
description: Where a page lives, what its header fields mean, and what the build refuses.
order: 1
status: verified
updated: 2026-12-08
---

## Where a page lives

Every page is one Markdown file under `content/`. The folder is the section and the file name is the URL.

| File | URL |
| --- | --- |
| `content/weapons/index.md` | `/weapons` |
| `content/weapons/attachment-slots.md` | `/weapons/attachment-slots` |

File and folder names are kebab-case: lowercase letters, digits and hyphens. They become the address of the page, so renaming a file breaks every link to it.

Each section needs an `index.md`. It is the section's overview. Once the section has other pages, a list of them is added under it automatically; a section that is only its overview gets no list.

## Adding a section

Sections are listed in `content/sections.json`, in the order they appear in the navigation. Add an entry, create a folder with the same name as its `id`, and put an `index.md` in it.

```json
{
  "id": "weapons",
  "title": "Weapons",
  "blurb": "Weapon assets, attachments, upgrades and balance values."
}
```

The `blurb` is the line shown beside the section on the index. It is also the summary on the section's overview page, unless that page sets its own `description`.

## The header

A page starts with a header block between two `---` lines.

```md
---
title: Attachment slots
description: How a weapon decides which part may sit where.
order: 2
status: draft
updated: 2026-12-08
game: 2.1.0
---
```

| Field | Required | Meaning |
| --- | --- | --- |
| `title` | Yes | The page title. Do not repeat it as a heading in the body. |
| `description` | No | One sentence, shown under the title and beside the page in lists. |
| `order` | No | Position within the section, lowest first. Pages without it come last, sorted by title. |
| `status` | No | `stub`, `draft` or `verified`. Defaults to `draft`. |
| `updated` | No | Date of the last real change, as `YYYY-MM-DD`. Feeds the recently updated list on the index. |
| `game` | No | The game version the page was checked against. |

The header is flat `key: value` lines. It is not full YAML: there are no lists and no nesting.

## Status

| Status | What it promises |
| --- | --- |
| `stub` | The page exists so that it can be linked to. Nothing in it can be relied on. |
| `draft` | Written, but not yet checked against the game or the editor. |
| `verified` | Checked. The `game` field says against which version. |

## The body

- Start at `##`. The page title is the only level-1 heading, and it comes from the header.
- `##` and `###` headings are listed under "On this page" and can be linked to directly.
- Link to another page by its address: `[Attachment slots](/weapons/attachment-slots)`.
- Pictures and diagrams have their own rules, [further down](#pictures-and-diagrams).
- Raw HTML is switched off. A page is plain Markdown, so every page is styled by the same rules.

The [style reference](style-reference.md) shows each element.

## Pictures and diagrams

Pictures live in `public/media/`, in a folder named after the section. Put the picture on a line of its own and link it by its address:

```md
![What the picture shows, in a sentence or two.](/media/weapons/attachment-slots.png "The caption under it.")
```

- The text in square brackets is required. Screen readers read it out, and it is what a reader sees while the picture is missing.
- The text in quotes is the caption. It is optional.
- Figures number themselves. Never type "Fig. 3" in a page.

What the build makes of that line depends on the file.

| File | Result |
| --- | --- |
| `.png`, `.jpg`, `.webp` | A picture. Use PNG for screenshots. |
| `.svg` | A diagram. It is drawn into the page itself, in the page's own lettering and tones. |
| A file that does not exist yet | A "graphic pending" placeholder, and a line in the build output. |

### Writing a page before its pictures exist

Link the picture as if it were there, and say in the square brackets what it will show. The page builds with a placeholder in its place. When the file is added to `public/media/`, the placeholder becomes the picture, and the page does not need to be touched.

Two things keep track of what is owed:

- `npm run build` ends with the list of pictures that are still missing.
- `GRAPHICS.md`, in the root of the repository, says how each one should be captured.

### Drawing a diagram

A diagram is an `.svg` file that holds shapes and words and nothing else. It sets no colour, no font and no size of its own. Each element takes one of the classes below, which is what keeps every diagram in the same hand.

| Class | Use it on | What it draws |
| --- | --- | --- |
| `dg-line` | A line, a path, an outline | A hairline. Add `dg-line--faint`, `dg-line--bright` or `dg-line--dash`. |
| `dg-ring` | A circle | A step on a line. |
| `dg-disc` | A circle | The one live point: lit and filled. |
| `dg-badge`, `dg-badge-text` | A circle and the number in it | A numbered callout. Match it with a numbered list under the figure. |
| `dg-arrow`, `dg-glyph` | A filled shape | An arrowhead, or a small solid mark. |
| `dg-plate` | A rectangle | The body of a window or a device. |
| `dg-title`, `dg-body`, `dg-small` | Text | A name, its description, a fine label. |
| `dg-eyebrow` | Text | An uppercase label for a group. |
| `dg-mono`, `dg-path` | Text | A number or a file path. `dg-path--bright` lights the part that matters. |

Rules for the file itself:

- Start it with `<svg viewBox="0 0 800 ...">`. A width of 800 is the article at full size, so the lettering is seen at its real size.
- Leave `class`, `width` and `height` off the `<svg>` element, and use no `style` anywhere. The build refuses a diagram that carries its own styling.
- Draw arrowheads as small shapes. Markers need an `id`, and two diagrams on one page would then share it.
- Look at the result in a browser. Lettering that collides is easy to miss in the file and obvious on the page.

### Drawing a Blueprint snippet

A Blueprint graph is not drawn by hand. Write it as JSON in `diagrams/<section>/<name>.json` and let `tools/diagrams/bpgraph.mjs` draw it in the same kit: nodes as plates with their kind in small capitals above the title (`EVENT`, `PURE`, `MACRO`...), execution pins as arrows and data pins as circles (filled when wired), each data pin's type written beside its name since a diagram has no colours, a literal value in a small box, execution wires bright and data wires plain, comment boxes dashed, and numbered badges.

```sh
npm run diagrams:bp -- diagrams/<section>
node tools/diagrams/preview.mjs <folder for pictures> public/media/<section>/bp-<name>.svg
```

The first writes the SVG named by the spec's `out` and refuses a figure whose nodes touch, whose wires name a missing pin, or that is wider than 800; the second photographs it with the site's fonts, to look at before it goes on a page. The spec format is in the header of `tools/diagrams/bpgraph.mjs`. Every function node must be a real one: the game's are listed on [The game's Blueprint functions](/blueprints/native-functions). Draw your own example graphs; never redraw one of GSC's.

## Config tables

The pages of the [Config Data](/config) section do not type out the keys of a config file. They name the file, and the build draws the table from a count of the game's own files. A page only adds what the files cannot say: what a key is for.

The count is called the census. It lives in `data/config-data/`, with the full member list of every enum the game accepts. Make the count again when the game updates, and every table follows:

```sh
npm run config:census -- "<path to a copy of GameData>" --game 2.1.0
```

The census groups files into **units**. A unit is one config file (`ItemPrototypes/AmmoPrototypes`) or a family of files with one shape (`SpawnActorPrototypes/*`). List them with `npm run config:show`, and look at one with `npm run config:show -- <unit>`.

A table is a fenced block whose language is `config`. The first word after it says which table.

| Block | Draws |
|---|---|
| `config file <unit>` | What the file is: its path, entries and size, what it inherits from and who refers to it. The body is one sentence saying what the file holds. Each unit gets exactly one of these, on the page that documents it. |
| `config keys <unit>` | The key table. Body lines are notes, `Key: text`. |
| `config kinds <unit>` | For a unit whose entries come in kinds: each kind, how many, and the keys it sets. Body lines are notes, `Kind: text`. |
| `config compare <units>` | Files with one shape, side by side: only the keys whose values differ. |
| `config values <EnumName>` | The members of one enum. |
| `config enums` | Every enum. Used once, on the value reference. |
| `config catalogue` | Every unit and the page that documents it. Used once, on the section's overview. |

`<unit>` can be several units separated by commas, or a prefix ending in `*`. The keys are then listed once for the whole group, and a key that only some of the files have says which.

A `config keys` block takes options, each on a line of its own starting with `@`:

| Option | Effect |
|---|---|
| `@depth 2` | Show nothing nested deeper than two levels. |
| `@under SectionSettings[]` | Show only the keys inside that key. |
| `@only A, B` | Show only these top-level keys and what is inside them. |
| `@skip A, B` | Show everything but these. |

Use them to break a large file into several tables under headings of their own. A table of three hundred rows is not read by anyone.

### Writing a note

A note is the one part of a table that a person writes, so it is the part that can be wrong. Write one only when it adds something to the key's name, and say where it comes from when that matters:

- GSC's comment in the file: quote it and say so.
- Something that was tested: say that it was.
- A plain description of the values the game ships.
- "Read from its name:" when the meaning is a guess worth giving.

A key with no note is fine. A note that guesses and does not say so is not.

Check a page's blocks without building the site:

```sh
npm run config:check -- content/config/items.md
```

## Weapon tables

The pages of the [Weapons](/weapons) section do not type a weapon's numbers. They name the weapon, and the build draws its tables from `data/weapon-data/weapons.json`. That file holds every weapon with the values it ends up with once inheritance is followed, and is made again when the game updates.

List the weapons with `npm run weapons:show`, and look at one with `npm run weapons:show -- <SID>`.

A table is a fenced block whose language is `weapons`. The first word after it says which table.

| Block | Draws |
|---|---|
| `weapons sheet <SID>` | Everything about one weapon: its entries, item, behaviour, hit numbers for the player and NPCs, ammunition, parts, upgrades, variants and assets. The body is an optional sentence about it. Each weapon gets one, under a heading with its name. |
| `weapons roster <classes>` | The weapons of those classes side by side. Classes are `pistol`, `smg`, `rifle`, `mg`, `shotgun`, `dmr`, `sniper`, `special` and `melee`. |
| `weapons variants <kinds>` | Every variant of those kinds and the weapon it is a version of. Kinds are `guard`, `unique`, `named`, `quest`, `cut` and `tutorial`. |
| `weapons attachments <types>` | Every part of those attach types, with its effects and the weapons that accept it. Each type is listed on one page only. |
| `weapons effects` | Every effect a weapon, part, upgrade or round names. |
| `weapons ammo` | Every round, by caliber. |
| `weapons projectiles`, `weapons grenades`, `weapons explosions`, `weapons melee` | Those files, one column per entry. |

A list can be `all`. A table links to rows on other pages by itself: a part name in a sheet goes to its row on the attachments page, an effect to its row on the effects page.

Write the heading above a sheet by hand, with the weapon's name in the game. Keep the prose of a Weapons page to what the files show. What a key means belongs on the [Config Data](/config) page for its file, with the source of the claim.

## Animation tables

The pages of the [Animation](/animation) section do not type a bone list or a clip's length. They name a rig, and the build draws its tables from `data/animation-data/animations.json`.

That file is not made from the config files: rigs and clips are assets inside the kit, so the data comes from the kit itself.

A table is a fenced block whose language is `animation`.

| Block | Draws |
|---|---|
| `animation rig <Skeleton>` | Everything about one rig: its asset, bones, sockets, virtual bones, slot groups, meshes, physics assets, animation blueprints, blend spaces, clips and montages. A body line `@tables bones, sockets` keeps only the tables named. Each rig gets one, under a heading. |
| `animation clips <Skeleton> <folder>`, `animation montages <Skeleton> <folder>` | A rig's clips or montages kept under one folder (a path below `/Game/`), for a rig too large for one page. |
| `animation rigs <categories>` | The rigs of those categories side by side. A category is the kit's own folder name: `player`, `pt`, `smg`, `ar`, `shg`, `mg`, `gl`, `dmr`, `sr`, `attaches`, `grenades`, `knifes`, `bolt`, `items`, `item`, `creatures`, `characters`, `interactables`, `props`, `developers`, `other`. |
| `animation actions <old or new> <fp or tp>` | Every action name of that naming convention and view, with the rigs that have a clip of that name. |
| `animation facial` | The facial rig's clips by folder and every curve they drive, with the link to the full list. |
| `animation collection <Name>`, `animation collections <Class>` | One animation collection in full, or every collection of a class, each behind its line. |
| `animation source` | One line saying which kit version the data is from. Put it at the foot of every page that shows animation data. |

## Art tables

The pages of the [Art and Materials](/art) section do not type a triangle count, a texture's size or an asset's path. They name a weapon, and the build draws its tables from `data/art-data/art.json`. That file is made from the config files and from the kit's assets.

A table is a fenced block whose language is `art`.

| Block | Draws |
|---|---|
| `art sheet <SID>` | One weapon: its models, their materials, the textures, its pictures, and the variants that look different. Each weapon gets one, under a heading. |
| `art roster <classes>` | The weapons of those classes side by side. The classes are the ones `weapons roster` takes. |
| `art attachments <types>` | The models and pictures of the parts of those attach types. |
| `art masters`, `art parameters`, `art slots`, `art sizes` | Across every weapon and part: the materials at the top of each chain, every value a material sets, how the textures of each slot are set up, and their sizes. |
| `art pictures kinds`, `weapons`, `items` or `upgrades` | The interface pictures: their kinds and sizes, each weapon's set, the size for each number of inventory cells, and the upgrade pictures. |
| `art census classes`, `textures`, `groups` or `parents` | Every asset in the kit's package, counted. |
| `art missing` | Assets that are named but not in the package. |
| `art master <Material>` | Every parameter of one parent material, with its group, default, slider and GSC's description. |
| `art items <ItemFile>` | The models of every item of one item file, such as `ArmorPrototypes`. |
| `art folders` | Every folder of the kit three levels down, with what it holds. |
| `art source` | One line saying which version of the kit the tables were read from. Put it at the foot of every page that shows art data. |

## Kit tables

The pages of [Interface](/interface), [Audio](/audio), [Blueprints and Editor](/blueprints), [World and Levels](/world) and parts of [Reference](/reference) draw their tables from `data/kit-data/`, read from the kit's packages without the editor. A table is a fenced block whose language is `kit`. A `<folders>` argument is a comma list of folder prefixes under `/Game`, or `all`.

| Block | Draws |
|---|---|
| `kit blueprint <name or /Game path>` | One Blueprint or widget: its parent, interfaces, functions, events, variables, components, class defaults and, for a widget, its widget tree. Each Blueprint gets one, under a heading. Use the path when two Blueprints share a name. |
| `kit blueprints <folders>` or `here` | Blueprints side by side; `here` lists the ones whose sheets are on the page. |
| `kit natives <classes>` | The native classes that Blueprints of those kinds (`Blueprint`, `WidgetBlueprint`) build on. |
| `kit table <name>`, `kit tables <folders>` | One data table with every row, or the tables under those folders. |
| `kit enums <folders>`, `kit structs <folders>` | Blueprint enums with every member, Blueprint structs with every field. |
| `kit input actions` or `contexts` | Every input action, or every key binding by mapping context. |
| `kit assets <classes>` | Every asset of those classes with every value it sets. |
| `kit curves <folders>` | Curve assets with every key. |
| `kit audio summary`, `folders <folders>`, `named <class>`, `units`, `files` | Sound events by folder, Wwise objects of one class, the Wwise project's work units and files. |
| `kit world maps`, `levels <folders>`, `classes`, `sequences`, `counted <class>`, `graphs` | Maps, levels with their actors by class, every actor class, level sequences, assets of one class by folder, quest and dialog assets. |
| `kit prefixes` | Asset name prefixes and the kinds they mark. |
| `kit api <classes>` | The game's functions a Blueprint can call or implement, for those native classes: parameters, return, kind, GSC's description. |
| `kit source` | One line saying which kit version the tables are from. |

The sheet pages of the Interface and Blueprints sections are written by `tools/kit-data/pages.mjs`: change a page's intro or which Blueprints it holds there, not in the page, then run it.

## Console tables

The pages of [Console Commands](/console) draw their tables from `data/console-data/console.json`. A table is a fenced block whose language is `console`. A `<prefixes>` argument is a comma list of what comes before a name's first dot, in lower case (`r`, `gsc`); `-` stands for names without a dot.

| Block | Draws |
|---|---|
| `console summary` | How many of each kind, in the kit and in the retail game. |
| `console commands <group>` | The game's X commands of one group. Body lines `Name: text` add notes. |
| `console enums game` or `engine` | The enums those commands take, with every member's number. |
| `console functions engine` or `tests` | Console functions of engine classes, by class. |
| `console registered <prefixes> [from <name>] [to <name>]` | Registered console commands with their help text. |
| `console variables <prefixes> [from <name>] [to <name>]` or `game ...` | Console variables: type, default, what the kit's config sets, flags, retail, help text. Body lines `name: text` add notes. |
| `console autocomplete`, `console keys`, `console kit` | The engine's autocomplete list, the console keys, every variable the kit's config sets. |
| `console scalability settings` or `<Group>` | The quality system's settings, or one quality group with a column per level. |
| `console retail`, `console source` | Names only the retail game has; where the data comes from. |

The reference pages are written by `tools/console-data/pages.mjs`; change their words there. The build warns about any variable or command that no page lists.

## What the build refuses

The build stops, and names the file, when:

- a file or folder name is not kebab-case
- a page has no `title`
- `status` is not one of the three values
- `order` is not a number
- a section folder has no `index.md`, or is not listed in `content/sections.json`
- a page body contains a level-1 heading
- a picture is linked from anywhere but `/media/`, or has no text in its square brackets
- a diagram carries its own styling, or has no `viewBox`
- a `config` block names a unit the census does not have, or a note names a key the file does not have
- two pages both carry the `config file` block of one unit
- a `weapons` block names a weapon, class, kind or attach type the data does not have
- two pages both carry the sheet of one weapon, or list one attach type
- an `animation` block names a rig, a category or a collection the data does not have
- two pages both carry the sheet of one rig
- an `art` block names a weapon, a class or an attach type the data does not have
- two pages both carry the art sheet of one weapon
- a kit block names a Blueprint, table, class or folder the data does not have, or two Blueprints share the name it gives
- two pages both carry the sheet of one Blueprint
- a page or the search index holds a folder name under `Developers/` that is not a `staff-folder-<n>` placeholder

A picture that does not exist yet does not stop the build. It is listed instead. So is a config file that no page documents, and a weapon, a rig or a Blueprint that no page gives a sheet.

## Previewing

Run the development server from the repository root and open the address it prints. Saving a file reloads the page.

```sh
npm run dev
```
