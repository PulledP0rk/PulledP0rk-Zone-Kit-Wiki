---
name: Zone-Kit Wiki
description: A monochrome field manual. The ORBITAL look of the Proximo marketing site (true black, hairlines, signal white) laid out in the borderless language of Proxima-Frontend, where content sits on the ground and nothing is held in a tile.
colors:
  void: "#000000"
  panel-0: "#060607"
  panel-1: "#0c0d0f"
  panel-2: "#141517"
  line: "rgba(255,255,255,0.10)"
  line-strong: "rgba(255,255,255,0.22)"
  steel-dim: "#4a4e53"
  steel: "#71767c"
  ghost: "#d7dade"
  signal: "#ffffff"
typography:
  display:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "clamp(32px, 20px + 3cqi, 44px)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: 1.2
  lede:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.7
  ui:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.45
  eyebrow:
    fontFamily: "Chakra Petch, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 500
    letterSpacing: "0.34em"
    textTransform: uppercase
  data:
    fontFamily: "Space Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  surface: "3px"
spacing:
  flow-pair: "4px"
  flow-item: "8px"
  flow-group: "16px"
  flow-region: "32px"
  flow-chapter: "64px"
---

# Design System: Zone-Kit Wiki

## Overview

**Creative north star: "The Field Manual."**

This is a reference a modder keeps open on a second monitor while the editor
is on the first. It is read in short visits, by someone who already knows what
they are looking for. So it is dark, quiet and dense with structure: a page
says where it sits, what it is, how far to trust it, and then gets out of the
way.

It is the meeting of two systems that already exist.

The **look** is ORBITAL, from the Proximo marketing site: a true-black ground,
one-pixel hairlines, a greyscale text ramp, and signal white as the only
accent. Chakra Petch for everything read, Space Mono for everything a machine
said. A pulsing status LED beside the wordmark, wide-tracked uppercase
eyebrows, and a soft bloom on the few things that are lit.

The **layout** is the borderless language of Proxima-Frontend. Content is not
packaged. A page is one continuous face: regions are told apart by a heading,
a hairline, a shift of tint, or simply by distance. There are no cards and no
tiles, and the absence is the design. A card is one bit of information ("these
belong together") sold at the price of a border, a background, a shadow and
padding on four sides, and a grid of them forces every item to the same size
whether or not it deserves it.

The two fit because ORBITAL was already made of lines and light rather than of
boxes. Take away its one container (the bracketed panel) and what is left
is hairlines and type, which is exactly what a borderless page is built from.

**Key characteristics:**

- Monochrome. Emphasis is brightness, weight, fill and bloom. There is no hue.
- Borderless content: heading, hairline, tint and air, never a box.
- Collections are ledgers. There is no grid of tiles anywhere.
- A named spacing rhythm doing the work a card's padding would do.
- Mono type marks provenance: this value came out of the game or a tool.
- Surfaces only for what floats (the drawer, tooltips).
- Short, mechanical motion. Nothing bounces.

## Colors

A greyscale ramp on true black. Every value is a token in `src/index.css`.

| Token | Value | Role |
| --- | --- | --- |
| `--void` | `#000000` | The page ground. |
| `--panel-0` | `#060607` | A floating surface resting near the ground (the drawer). |
| `--panel-1` | `#0c0d0f` | The code well. |
| `--panel-2` | `#141517` | The nearest surfaces: tooltips, the default button. |
| `--line` | white at 10% | Hairlines between things. |
| `--line-strong` | white at 22% | A hairline that must hold: table head, a floating edge. |
| `--steel-dim` | `#4a4e53` | Decoration only. Fails AA as text. |
| `--steel` | `#71767c` | Secondary text. 4.6:1 on the void. |
| `--ghost` | `#d7dade` | Body text. |
| `--signal` | `#ffffff` | Headings, the current item, the one accent. |

Three tints shift the ground without becoming a surface: `--tint-band` (4%,
callouts), `--tint-lift` (6%, a hovered row), `--tint-code` (8%, inline code).

### Named rules

**The No-Hue Rule.** Nothing on this site is coloured. A warning is not amber
and a verified page is not green. Kind and state are said with a word and with
the *shape* of a mark, so the page reads the same in greyscale, on a projector,
and to a colour-blind reader. Adding a hue "just for warnings" spends the whole
system.

**The Scarce-Signal Rule.** Signal white is the accent, and an accent that
covers the page is not one. It belongs to headings, the current navigation
item, strong text, links, and one primary action. Body copy is `--ghost`;
everything supporting is `--steel`.

**The Fill-Means-Live Rule.** A ring is a state that is merely true (stub,
draft, a note). A filled, lit disc is one that is live or must be acted on
(verified, a warning). One mark, `.lamp-mark`, two fills.

**The AA Floor Rule.** `--steel` is the dimmest tone allowed to carry words.
`--steel-dim` is for marks and separators only.

## Typography

**Display and body:** Chakra Petch. **Data:** Space Mono. No third family.

| Step | Size | Use |
| --- | --- | --- |
| `.display` | 32 to 44px, fluid | The page title. One per page. |
| `text-title` | 22px | A region heading inside a page (`##`). |
| `text-lede` | 18px | A page's one-line summary; `###` headings. |
| `text-body` | 16px | Prose. |
| `text-ui` | 14px | Navigation, row descriptions, tables. |
| `text-detail` | 13px | Code, the on-this-page list. |
| `text-meta` | 12px | Dates, versions, counts (mono). |
| `text-micro` | 11px | Eyebrows, lamps, table heads. |

### Named rules

**The Tight-Crown Rule.** The page title uses `.display`, which sets tracking
and line-height together. Never write inline `letter-spacing` or `line-height`
on a heading.

**The Mono-For-Machine Rule.** Space Mono means *this was emitted, not
written*: a property name, a path, a command, a value, a date, a count. Never
use it for prose or for a heading.

**The Eyebrow Rule.** Wide-tracked uppercase is for labels that name a thing
(a region, a column, a status), never for a sentence. It is the smallest size
on the site, so it is always short.

**The Measure Rule.** Running text stops at `--measure` (70ch). Code, tables
and callouts may use the full column, because they are looked at, not read
across.

## Layout

A fixed top bar, a navigation rail, and one content column. The *document*
scrolls, not an inner pane, so anchors, find-in-page and scroll position all
behave natively. Below 1024px the rail becomes a drawer.

The content column is not a fixed width. An article grows with the window up
to `--article-max` (1600px), because its tables are worth more columns than a
reading measure allows; what is read as running text inside it still stops at
`--measure`, and a diagram at the width it was drawn for. A page with no
tables (the index, the 404) keeps a reading width. Past the cap the shell is
centred: a row of a table longer than that cannot be followed across.

Every page ends in the footer, the top bar's counterpart: one hairline across
the window and then ground again, with no fill of its own. It holds the site's
AI disclosure and follows the body's columns, so the label stands under the
rail and the words under the article. The words are the owner's and are kept
in `src/site.js`; they are not edited for tone.

Inside the content column a page is a vertical flow: a header (where it sits,
its title, its summary, how far to trust it), the body, and the way on. On a
wide column an on-this-page list stands beside the article.

### Named rules

**The Four-Point Rule.** Every spacing value is a multiple of 4, taken from the
scale.

**The Doubling Rule.** The rhythm is 4 / 8 / 16 / 32 / 64 and the ratio is the
point: at 2x, "belongs to" and "is next to" are told apart by eye alone, which
is what lets a page nest several levels deep with no enclosure anywhere. Use a
step by its *meaning* (`pair`, `item`, `group`, `region`, `chapter`). If two
things seem to need something between two steps, they are either one group or
two regions.

**The Heading-Asymmetry Rule.** A heading takes more space above it than below:
the gap above ends the last region, the gap below binds the heading to what it
introduces. Equal margins leave it floating between two regions.

**The Container-Not-Viewport Rule.** Anything inside the content column that
splits into columns does so on a container query (`@container main`). The rail
takes a fixed slice of the window, so one screen width is several content
widths. Only the shell (rail or drawer) answers to the viewport.

## Structure and Grouping

Where content is allowed to live, and it is deliberately not "in a card".

**Grouping is done with four devices, reached for in this order:**

1. **Whitespace.** The flow rhythm. The cheapest boundary, and most groupings
   need nothing else.
2. **A heading and a hairline.** `SectionRule`: the label names the region and
   the rule carries the eye across to the count. This is what a card *with a
   header* becomes. A `##` in a page is drawn the same way.
3. **A tint shift.** `.flow-band`: a change of ground so slight it reads as the
   page lightening, not as a panel arriving. Callouts are bands.
4. **A well.** Only where the content genuinely has an edge of its own. A code
   block scrolls sideways, so it is one. Nothing else is.

### Named rules

**The No-Container Rule.** Nothing is a container merely because it holds
things. A region in the body of a page has no border, no background, no radius,
no shadow and no padding on four sides. A card in page flow is a defect.

**The Continuous-Flow Rule.** A collection is a ledger: one continuous run of
rows the reader scrolls. A grid of tiles charges every item the same width and
height regardless of weight, and turns "show me the sections" into a mosaic
read cell by cell. There is no tile grid on this site, including the index.

**The Inline-Hierarchy Rule.** Inside a row, rank is carried by weight and
micro-spacing: one line at 600 in the bright ink, its supporting facts at 400
in the dim one, four pixels apart (`.line-primary` / `.line-meta`).

**The Rules-Separate-Never-Enclose Rule.** A hairline goes *between* siblings
(`.flow-divide`), not around a group. A rule that closes a group has drawn
three sides of a card.

**The Corner-Means-Surface Rule.** There is one radius (3px) and it belongs to
controls and floating surfaces. Content on the ground has no corners because it
has no edges. A band is square and full width: give a tint a radius and an
inset and it is a card wearing a lighter coat.

**The Resolve-On-Approach Rule.** An action that belongs to a row or a heading
appears when it is approached. Space is reserved at rest (opacity only), it
stays in the tab order so keyboard focus reveals it, and it is always shown
where there is no hover.

**The Ground-Is-Not-Empty Rule.** Removing containers is not licence to remove
structure. A borderless page needs *more* rhythm discipline than a carded one,
because nothing is left to rescue a lazy gap. A page where the eye cannot find
the joints has not achieved this language; it has only lost its boxes.

## Elevation

Three heights, and no nesting in the same direction.

- **Inset (−1):** the code well. `--panel-1`, a hairline, the radius.
- **Ground (0):** everything that is content. No material at all.
- **Floating (+1):** the drawer and tooltips, and any dialog, popover or menu
  added later. A surface tone, a `--line-strong` edge and `--shadow-float`.

Depth is lightness: nearer is lighter. A hovered row gets *lighter*, because a
darkening row would read as sinking at the moment it becomes pressable.

**The Floating-Only-Surface Rule.** If an element scrolls with the content, it
gets the ground. The test is not "does this hold content" but "has this left
the page".

## Components

All in `src/shared/`, exported through `primitives.js`.

- **Section / SectionRule.** The region. Label, hairline, optional count.
- **LedgerRow.** One pressable entry: optional ordinal, title over description,
  optional trailing fact, chevron. Lifts on hover and on focus.
- **StatusLamp.** A mark and a word. No border, fill or padding: an enclosed
  word is drawn like a button. Meaning lives in `statusModel.js`.
- **Button.** `.btn`: uppercase, wide-tracked, hairline edge, bloom on hover.
  `primary` is the lit one and there is one per view. `ghost` has no fill.
- **`.icon-btn`.** A glyph-only control. 36px, 44px on a coarse pointer.
- **Brand.** Status LED, owner wordmark, site name.
- **Loading.** The ORBITAL ring. The only loading indicator.
- **Tooltip / TooltipLayer.** `data-tip` on the trigger, one layer drawing it.
- **Navigation.** Section labels with pages hanging from a guide line
  (`.guide-list`). The current page is signal white with a keyline: colour and
  a mark, no weight change, so nothing reflows when the selection moves. The
  on-this-page list is the same object one size down.
- **Prose.** The rendered body of a Markdown page, styled once under `.prose`.
  The reference for every element is `docs/style-reference.md`.
- **Figure.** A picture on a line of its own, numbered by CSS and captioned in
  the dim ink. It comes in three kinds, and the build picks the kind from the
  file (`plugins/wiki-content.js`):
  - *Picture.* A screenshot. It is an image of another window, so it keeps a
    hairline edge and the radius: it genuinely has an edge to show.
  - *Diagram.* An `.svg` from `public/media/`, inlined at build time and drawn
    only with the `dg-*` classes in `index.css`. It sits on the ground with no
    frame, like a table, and like a table it scrolls sideways in its wrapper
    rather than shrink until its lettering is unreadable (`--diagram-min`).
  - *Pending.* The file does not exist yet. A dashed outline holding the word
    "Graphic pending", what the picture will show, and its file name. Dashed,
    so it cannot be mistaken for a finished picture.

- **Config tables.** The reference tables of the Config Data section, drawn at
  build time by `plugins/config-tables.js` from a count of the game's own files
  (a fenced `config` block). Two objects, both on the ground:
  - *File.* What one config file is: its path in mono signal, a line of facts,
    one sentence, then label-and-value lines for what it inherits from and who
    refers to it. Lines, not a card.
  - *Keys.* A prose table one type step smaller, because it is looked things up
    in and not read through. The key's type sits UNDER the key, not in a column
    of its own: the table has to fit an 800px column, and the cells that need
    room are the values and the notes. Nesting is an indent of one group per
    level. Inside these tables mono is the whole content, so a name does not
    also take the tinted chip it has in running text. A value the game accepts
    but never uses is set dim, and that is the only emphasis.

- **Weapon tables.** The sheets of the Weapons section, drawn at build time by
  `plugins/weapon-tables.js` from the resolved weapon data (a fenced `weapons`
  block). A sheet is the same two objects as a config table, used differently:
  the *file* lines say what the weapon is and name its five entries, and a run
  of *key* tables follows, one per subject, each named by its `<caption>` set
  like a level-4 heading. So one weapon is one heading in the page's contents
  and a dozen tables under it, not a dozen headings. Inside a table a row of
  small capitals names the group of keys under it. A value is printed as the
  file writes it; what it comes to (metres, shots a minute) stands beside it
  in the dim ink and never replaces it. An English name sits on the line above
  the game's own name for the thing. In the player-and-NPC table an NPC value
  that equals the player's is dim, so the differences are what is lit.

- **Animation tables.** The rig sheets of the Animation section, drawn by
  `plugins/animation-tables.js` (a fenced `animation` block). The same sheet as
  a weapon's: lines of facts, then captioned tables. Three things are its own.
  The bone table shows the skeleton as a tree by indenting each bone under its
  parent, the way a config key table indents a nested key. The clip table is
  grouped by the folder the kit keeps each clip in, so GSC's own sorting is the
  structure and none is invented. And a page ends with one dim line saying
  which kit version the data was dumped from, because this data cannot be
  remade from files and ages with the kit.

- **Art tables.** The sheets of the Art and Materials section, drawn by
  `plugins/art-tables.js` (a fenced `art` block). Again a weapon's sheet: facts,
  then captioned tables for its models, materials, textures and pictures. An
  asset is shown as its name with the folder it lives in on the line under it,
  dim: the name is what is read, the folder is what is copied into the content
  browser. A count that says nothing ("0 collision shapes" on every part of a
  weapon) is still printed, because the one row where it differs is the row
  the reader came for.

- **Search.** A field in the top bar, with the hairline edge of the bar's other
  controls, and a panel of results that slides down out of the bar: a floating
  surface, so it has an edge and a shadow. A result is a ledger row: where it
  is (dim, tracked), what it is (bright), and the words round the match, with
  the matched words lit and never painted. The marked row is one state,
  whether the pointer or the arrow keys put it there. `/` or Ctrl+K reaches
  the field from anywhere. Below 768px the bar shows a glyph button, and
  pressing it lays the field over the whole bar.
- **Table bar.** A table wider than its column scrolls sideways in its own box
  and carries its own scrollbar: a hairline track and a thumb in the dim ink,
  lit while held. It stays on the bottom edge of the window for as long as the
  table is on screen and comes to rest under the table's last row, so the far
  columns are always one drag away and the bar is never over another table.
  A table that fits has none.

**The Counted-Not-Typed Rule.** Nothing in a config table is typed by hand but
the notes. Keys, types, values and counts come from the census, so a table
cannot drift from the game's files, and a note about a key that no longer
exists fails the build. A page that needs a different table changes the
renderer, not the page. The Weapons tables keep the same rule one step
further: there the values are resolved through inheritance before they are
drawn, and a page writes no number at all.

**The Diagram-Has-No-Paint Rule.** A diagram file carries geometry and words. It
never sets a colour, a font or a size: those come from the `dg-*` classes, so
every diagram is monochrome and on the type scale by construction. Lines are
hairlines, a step is a ring, the one live point is a lit disc, and a callout is
a numbered badge matched by a numbered list under the figure. A diagram that
needs a hue to be understood needs redrawing.

## Motion

Six easing tokens (`--ease-standard` is the default) and three durations:
150ms for colour, border and opacity; 250ms for small transforms and glow;
280ms for anything sliding in from an edge. Mirrored in `src/shared/easing.js`.

Things arrive decelerating and leave accelerating. A floating surface slides
from the edge it is anchored to and stays mounted so it can slide back. Nothing
bounces, overshoots, or animates a property that forces layout.
`prefers-reduced-motion` is honoured in full.

## Do's and Don'ts

### Do

- Group with a heading, a hairline, a tint or air, in that order.
- Take every gap from the flow scale by its meaning.
- Lay every collection out as a ledger of `LedgerRow`.
- Say state with a word and a mark's fill.
- Keep signal white scarce.
- Put names, paths and values in mono.
- Check a change by screenshot at a desktop and a phone width.

### Don't

- Wrap a region in a card, tile, panel or any bordered box.
- Lay a collection out as a grid of equal tiles.
- Introduce a colour, for any reason.
- Give content on the ground a radius, or draw a rule around a group.
- Hand-write a margin, a hex value, a `cubic-bezier`, or a pixel size in a
  feature file.
- Put an `<svg>` in a feature file, or an emoji anywhere.
- Give a diagram its own colours, fonts or sizes, or a frame around it.
- Use the `title` attribute for a hint.
- Add a font, a second radius, or a second loading indicator.
- Use a regular expression.
