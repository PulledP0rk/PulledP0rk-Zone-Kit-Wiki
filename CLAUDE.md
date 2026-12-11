# PulledP0rk Zone-Kit Wiki

A documentation site for the S.T.A.L.K.E.R. 2 Zone Kit. Informative only: no
login, no accounts, no backend, no user data. One SolidJS app (monolithic, no
frontend/backend split) built to static files and hosted on Cloudflare.

- **Stack:** SolidJS + `@solidjs/router` + Vite + Tailwind 3. Plain JS/JSX.
- **Content:** Markdown under `content/`, rendered at build time by
  `plugins/wiki-content.js`. Authoring rules: `docs/writing-pages.md`.
- **Design:** the monochrome ORBITAL look of the Proximo marketing site, laid
  out with the borderless (no tiles, no cards) language of Proxima-Frontend.
  The rules are below; the reasoning and the token tables are in `DESIGN.md`.

```
npm run dev       # http://localhost:5175
npm run build     # static site -> dist/
npm run preview   # serve dist/ on http://localhost:4175
```

```
content/                 the pages (Markdown) + sections.json
docs/                    building the site, authoring rules, the element reference (in the repo, not published)
public/media/            the pages' pictures and diagrams, one folder per section
GRAPHICS.md              pictures still to be captured, and how
plugins/wiki-content.js  Markdown -> page modules + the navigation index
plugins/config-tables.js the `config` blocks: key tables drawn from the census
plugins/weapon-tables.js the `weapons` blocks: weapon sheets drawn from the resolved data
plugins/animation-tables.js the `animation` blocks: rigs, clips and collections
plugins/art-tables.js    the `art` blocks: models, materials, textures, pictures
plugins/table-kit.js     helpers the weapon, animation and art table plugins share
data/config-data/        the census of the game's config files (generated; do not edit)
data/weapon-data/        every weapon with inheritance followed (generated; do not edit)
data/animation-data/     every weapon and item rig with its clips (generated; do not edit)
data/art-data/           every weapon's models, materials, textures, pictures (generated; do not edit)
data/kit-data/           Blueprints, widgets, data assets, input, audio, levels, Blueprint functions (generated)
data/console-data/       every console command and variable (generated; do not edit)
tools/config-data/       makes the census from the config files (census.mjs) and inspects it
tools/weapon-data/       the config parser (cfg.mjs) and inspectors for the weapon data
tools/animation-data/    inspects the animation data (build.mjs makes it from dumps taken in the editor)
tools/kit-data/          writes the sheet pages (pages.mjs) and the Blueprint functions page (api-page.mjs)
tools/console-data/      writes the Console Commands reference pages (pages.mjs)
tools/diagrams/          Blueprint snippets: a graph in JSON drawn as a dg-* SVG (bpgraph.mjs),
                         and a picture of a diagram with the site's fonts (preview.mjs)
diagrams/<section>/      the JSON specs of the Blueprint snippet figures
tools/privacy.mjs        the masking of GSC staff names, and the build's check for them
src/index.css            EVERY design token and shared class
src/shared/              shared primitives + helpers (barrel: primitives.js)
src/shared/icons/        every glyph, one .svg file each
src/shell/               top bar, search, navigation tree, drawer, on-this-page list, footer
src/site.js              the site's name, and the footer's AI disclosure (owner's words)
src/pages/               HomePage, DocPage, SearchPage (every result of a query), NotFound
src/content/index.js     the content model the UI reads
```

Every rule below applies to every UI change by default, whether or not the
request restates it.


# UI design principles

All visual values come from tokens (`src/index.css` `:root` +
`tailwind.config.js`), never literals in feature files.

- **Hierarchy via size, position, and brightness, not decoration.** The most
  important element is the largest/boldest and highest. Contrast (big vs small,
  bright vs dim) *is* the hierarchy. If everything looks equally weighted, it
  reads like a spreadsheet.
- **Monochrome. There is no hue.** The palette is a greyscale ramp plus
  signal-white, and that is the whole palette. Emphasis is carried by
  brightness, weight, fill (ring vs disc) and bloom. Never introduce a colour
  to mean warning, success or danger; say it with the word and the mark.
  Signal-white is the one accent: keep it scarce (headings, the current item,
  one primary action), or it stops signalling.
- **Spacing on the 4-point grid.** Use multiples of 4. Group related items with
  tighter spacing and separate distinct groups with larger gaps. Take every gap
  from the flow scale by its meaning (see Borderless content), never ad-hoc px.
- **Typography: one family per role, restrained scale.** `--font-display`
  (Chakra Petch) for everything read; `--font-mono` (Space Mono) for anything
  the game or a tool emits: names, paths, values, dates, counts. Do NOT add
  fonts. Use the named type scale (`text-micro` ... `text-title`, `.display`,
  `.lede`). Large headings use `.display`, which sets tightened tracking and
  line-height together; never inline `letter-spacing` / `line-height`.
- **Depth is lightness.** The site is dark only. A thing nearer the reader is
  lighter than what it sits on. Shadows are for floating surfaces only, and if
  the shadow is the first thing you notice, it is wrong.
- **Icons sized to their text.** Match an icon to the adjacent line box, not
  oversized.
- **Every interactive element needs a full state matrix.** Default / hover /
  active (pressed) / disabled, and a visible `:focus-visible` ring for keyboard
  navigation on everything interactive. Hover and keyboard focus resolve to the
  same state wherever a row or link lifts.
- **Signifiers + feedback on every action.** Highlight the current navigation
  item, give hover states, and respond when the reader does anything (the copy
  button says "Copied").
- **Tooltips are styled in line with the UI, never the native browser tooltip.**
  Do NOT use the `title=` attribute for user-facing hints. Put `data-tip="..."`
  on the element (or wrap it in `Tooltip`); the single `TooltipLayer` draws it.
  The element still needs its own accessible name (`aria-label` or text).
- **True centring, no optical nudges.** An element is geometrically centred in
  its container: equal padding above and below. Never write a resting
  `top: -1px` to "correct" alignment. If something looks off-centre, the cause
  is a measurement error: measure with `getBoundingClientRect()`, never the
  whole-pixel `offset*` properties. Hover lift (`translateY`) is motion
  feedback and is fine.

When in doubt, look at how the best documentation sites solve the same
component before inventing a layout.


# Borderless content: no cards, no tiles in page flow

Content is NOT held in cards. A region of a page is grouped by a heading, a
hairline, a tint shift, or whitespace, never by a bordered box. This is the
DEFAULT for all UI on this site. Named rules: `DESIGN.md` (Structure and
Grouping). `HomePage.jsx` and `DocPage.jsx` are the reference implementations.

- **No card, tile, or panel around content in page flow.** A div with a border +
  background + radius + padding is a card whatever it is named. A card inside a
  card is always wrong. Reach for `Section` (`src/shared/Section.jsx`) where a
  card with a header would go: it renders `SectionRule` + the rhythm + the
  `aria-labelledby` wiring.
- **A surface is for what FLOATS, and nothing else:** the navigation drawer,
  tooltips, and any dialog, popover or menu added later. If it scrolls with the
  content, it sits on the ground.
- **Spacing comes from the flow scale, by MEANING, never a hand-written margin:**
  `--flow-pair` (4px, a line and its own metadata), `--flow-item` (8px,
  siblings), `--flow-group` (16px, groups in a region), `--flow-region` (32px,
  the page's top-level joints), `--flow-chapter` (64px, major parts). Use the
  stack utilities: `.flow-chapter` / `.flow-region` / `.flow-group` /
  `.flow-item` / `.flow-pair` vertically, `.flow-row-group` / `-item` / `-pair`
  on a line. They are `gap`-based on purpose: a Solid `<Show>` rendering nothing
  still leaves comment markers, so sibling margins spend a gap on an absent
  block. A gap that wants a value BETWEEN two steps means the structure is wrong.
- **A heading takes more space above than below** (`--flow-heading-above` vs
  `--flow-heading-below`). `Section` inside a `.flow-region` does this for you;
  equal margins leave a heading belonging to neither region.
- **Rank inside a row is weight + micro-spacing**, not enclosure:
  `.line-primary` (600, bright) over `.line-meta` (400, dim), with `.meta-list`
  joining facts via CSS-supplied middots (never type a `·` at a call-site).
- **Grouping devices, in order of reach:** whitespace -> `SectionRule` ->
  hairline (`.flow-divide`, BETWEEN siblings only, never a frame around a group)
  -> `.flow-band` (tint, square and full width, never rounded or inset). Content
  on the ground gets NO radius: a corner means "surface".
- **Collections are lists/ledgers, not grids of equal tiles.** Sections, pages,
  search results, anything plural: rows of `LedgerRow` inside a `.flow-divide`.
- **Multi-column splits inside the content column use CSS container queries**
  (`@container main`), never viewport ones: the navigation rail takes a fixed
  slice of the window, so one screen width is several content widths. Only the
  shell itself (rail vs drawer) answers to the viewport.
- **Actions that belong to a row or a heading resolve on approach** (the
  heading anchor is the example). Non-negotiable: opacity only at rest (never
  `display`/`visibility`, or things jump); keep them in the DOM and tab order
  so keyboard focus reveals them; always visible under `@media (hover: none)`.
- **Three heights, no same-direction nesting:** inset (a code block, the one
  well) -> ground (everything else) -> floating. No inset in an inset. Needing
  another height is a structure problem, not a styling one.


# Motion

All motion is centralized. Never hardcode timing or easing per file.

- **Easing:** every animation/transition references a central token, never a
  literal `cubic-bezier(...)` or bare `ease`/`ease-out`. Source of truth:
  `--ease-*` in `src/index.css`, mirrored in JS at `src/shared/easing.js`
  (`EASING`, `easeFns`), wired into Tailwind (`ease-*`). Default is
  `--ease-standard`.
- **Duration:** `--dur-fast` (150ms: colour, border, opacity), `--dur-base`
  (250ms: small transforms, glow), `--dur-popup` (280ms: anything sliding in
  from an edge). JS timers that must agree with CSS read `DURATION` from
  `easing.js`.
- **Floating surfaces slide from the edge they are anchored to** and slide
  back out on close, decelerating in and accelerating out. Keep them MOUNTED
  and toggle a state attribute (`data-open`); an unmounted node cannot play its
  exit. `NavDrawer.jsx` is the pattern. A centred dialog, when one is added,
  slides UP on open and back DOWN on close.
- Nothing bounces or overshoots, and nothing animates a property that forces
  layout. `prefers-reduced-motion` is honoured in full.


# Controls

- **Buttons** go through the `Button` primitive (`.btn`). One `primary` per
  view; everything else is the default or `ghost`. Never hand-roll a button or
  re-style `.btn` at a call-site; tune the tokens.
- **A glyph-only control** is `.icon-btn` with an `aria-label` and a `data-tip`.
- **Any set of 2+ mutually-exclusive options shown side by side** (a view
  toggle, a filter, tabs) is ONE shared segmented control. None exists yet:
  build it in `src/shared/` the first time one is needed, then use it
  everywhere. No hand-rolled pill groups, radio rows or underline tab strips.
- **Status is a lamp, not a badge.** `StatusLamp`: a mark and a word, no
  border, no fill, no padding. What a status means lives in
  `src/shared/statusModel.js`. Fill = live (ring vs disc), never hue.
- **Loading:** there is ONE indicator, `Loading` (the ORBITAL ring). No
  hand-rolled spinners and no "Loading..." text.


# Icons: every glyph is a file, never markup in a component

Feature files MUST NOT contain a literal `<svg>`. Every glyph is its own `.svg`
in `src/shared/icons/`, registered in that directory's `index.jsx`, and used as
`{icons.menu()}` or `{icons.menu('w-5 h-5')}` (a function call, not a
component).

- **Add one:** drop a kebab-case `.svg` (house style: `viewBox="0 0 24 24"
  fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"
  stroke-linejoin="miter"`), with no `width`/`height`/`class` on the root and
  `currentColor` only; then add the `?raw` import and a camelCase key.
- **Reuse before adding.** A "different" chevron is almost always the existing
  one at another size or rotation.
- A dynamic transform is a class, not an inline style; a colour goes on the
  parent. `Loading.jsx` is the one structural exception.


# No emoji, anywhere

Never put an emoji in UI text, source, content or data. Use an icon from the
registry, and store icon KEYS, never glyphs.


# Deduplication and component extraction

- **No duplicated markup or class strings.** A UI pattern that appears in 2+
  places becomes a shared component or a class in `src/index.css`.
- **Single source of truth for visual values:** tokens, never raw hex, bare
  `cubic-bezier`, or magic px in feature files.
- **Shared primitives and helpers live in `src/shared/`**, re-exported through
  `src/shared/primitives.js`. Add new ones to the barrel.
- **Reuse before you build.** Search for an existing primitive first. Once one
  exists for a pattern, one-off inline versions are not allowed.


# No regular expressions

Not in `src/`, not in `plugins/`. No regex literals, no `new RegExp`, no String
methods called with a regex, no `pattern=` on an input. Use `includes` /
`startsWith` / `indexOf`, plain-string `split`/`replace`, a character loop, or a
named helper in `src/shared/strings.js`. (markdown-it uses them internally; it
is a third-party build-time dependency and never ships to the browser.)


# Content

- **A fact says how far it was checked.** Mark a statement by what was done
  with it: "tested in play mode", "seen in the packaged game", "not run", "not
  measured in play". Name a source only when a reader can open it themselves:
  the config files, the kit in the editor, GSC's guides, Epic's engine source,
  or our own tests. This covers generated text too (`tools/*/pages.mjs`,
  `tools/kit-data/api-page.mjs`). `CLAUDE.local.md`, where present, says more.
- A page is one Markdown file: `content/<section>/<slug>.md` ->
  `/<section>/<slug>`; `index.md` is the section overview. Sections are listed
  in `content/sections.json`. Names are kebab-case and ARE the URL.
- Frontmatter is flat `key: value`: `title` (required), `description`, `order`,
  `status` (`stub` | `draft` | `verified`), `updated`, `game`.
- Raw HTML is off in Markdown on purpose. A page must not carry its own styling;
  if a page needs an element that does not exist, add it to the renderer and to
  `.prose` in `index.css`, then to `docs/style-reference.md`.
- Pictures live in `public/media/<section>/` and are linked as
  `/media/<section>/<file>`, on a line of their own, with alt text. The build
  turns that line into a figure: a `.png` is a picture, an `.svg` is a diagram
  inlined into the page, and a file that does not exist yet is a "graphic
  pending" placeholder that the build also lists. So a page can be written
  before its screenshots exist; what is owed, and how to capture it, is in
  `GRAPHICS.md`.
- A diagram `.svg` carries geometry and words only. No `style`, no colours, no
  fonts, no `class`/`width`/`height` on the root: every element takes a `dg-*`
  class from `src/index.css` (the drawing kit is documented in
  `docs/writing-pages.md`). Draw at a `viewBox` 800 wide. Look at every
  new diagram in a browser: lettering is the first thing to collide.
- **Config Data pages never type a key table.** A fenced `config` block names a
  census unit and the build draws the table (`config file` / `keys` / `kinds` /
  `compare` / `values`; see `docs/writing-pages.md`). The page writes
  only the notes. Every unit has exactly one `config file` block, and
  `tools/config-data/pages.json` records which page owns which unit. After a
  game update: make the data again, then `npm run config:check`; a note that names a key the new version dropped
  fails the check, which is the point.
- **Weapons pages never type a number.** A fenced `weapons` block names a
  weapon, a class or a catalogue and the build draws the tables from
  `data/weapon-data/weapons.json` (`weapons sheet` / `roster` / `variants` /
  `attachments` / `effects` / `ammo` / `projectiles` / `grenades` /
  `explosions` / `melee`; see `docs/writing-pages.md`). The values are
  RESOLVED: every `refkey` and `refurl` followed, so a sheet shows what a
  weapon ends up with. Config Data says what a key means; Weapons says what
  each weapon has. Keep prose on a Weapons page to what the files show. After
  a game update the data is made again; then build: a weapon with no sheet is
  listed by the build. English names come from
  `tools/weapon-data/text-en.json`, looked up once in the editor; `null`
  there means the game has no text for that key.
- **Animation pages never type a bone, a socket or a clip.** A fenced
  `animation` block names a rig and the build draws its tables from
  `data/animation-data/animations.json` (`animation rig` / `clips` /
  `montages` / `rigs` / `actions` / `facial` / `collection` / `collections` /
  `source`; see `docs/writing-pages.md`). The data is the kit's
  own version; keep the `animation source` block at the foot
  of a page. The 40,000 facial clips are written to a downloadable CSV in
  `public/data/animation/`, not into the page data.
- **Nothing is left out.** The wiki is meant to be the single source of truth
  for the kit (the owner's words, 2026-12-09: "no information apart from staff
  names and confidential information should be omitted"). A table states
  every value; a long list goes behind a disclosure (`moreList` and the
  `.more` / `.wpn-every` styles), never behind "and N more". Two things are
  described but not reproduced: GSC's asset content itself (texture pixels,
  mesh geometry, animation keys), which stays in the kit, and the game's
  script text beyond the names the pages need.
- **Art pages never type a triangle count, a texture size or an asset path.**
  A fenced `art` block names a weapon and the build draws its tables from
  `data/art-data/art.json` (`art sheet` / `roster` / `attachments` /
  `masters` / `parameters` / `slots` / `sizes` / `pictures` / `census` /
  `missing` / `source`; see `docs/writing-pages.md`).
- **Never publish who made an asset.** The kit's assets record GSC staff user
  names, their machine names and source file paths on GSC's network. Only
  technical facts about an asset go into the data; nothing about a person goes
  into a data file, a page or a commit message.
- **Staff names hide in more than tags.** Personal folders
  (`/Game/Developers/<name>` and a few others), values typed into assets and
  absolute Windows paths all carry names. The data is masked
  (`staff-folder-<code>` in paths, `staff-<code>` elsewhere, absolute paths
  replaced whole; `tools/privacy.mjs`). The build refuses a page or search index
  with a Windows user folder, or with a listed name where the list of name
  hashes is present (`refuseStaffNames` in `plugins/wiki-content.js`). Never
  print or commit the names themselves; to locate a leak, print masked context.
- **A note is a claim.** State where it comes from when it is not obvious: a
  comment GSC left in the file, a test, the shipped values, or "Read from its
  name". Never write a mechanic that nobody observed. No note is better than
  a confident guess.
- **Search needs no upkeep.** The index is built from every page at build time
  (`virtual:wiki-search` in `plugins/wiki-content.js`): one entry per heading,
  made of the words under it. A config table puts its key names and notes in
  the index, not its value columns (`searchText` in `plugins/config-tables.js`).
  It is fetched the first time the reader goes to the field. Matching and
  ranking are in `src/shell/searchIndex.js`: plain `indexOf`, no regex. The
  panel shows the best `RESULT_LIMIT`; its last option opens `/search?q=`
  (`src/pages/SearchPage.jsx`), every result gathered by page, so `search` is
  not free as a section id (the build refuses it).
- **A table never widens the page, and its scrollbar never leaves the screen.**
  Every table is wrapped by the build (`TABLE_OPEN` / `TABLE_CLOSE`) with a bar
  of its own that `position: sticky` keeps on the bottom edge of the window
  while the table is in view (`.table-bar`, wired by
  `src/shared/tableBars.js`). Do not put `overflow` on anything between a table
  and the page: it would cut the bar off from the window.
- **The article grows with the window** up to `--article-max`; running text
  keeps to `--measure` and a diagram to `--figure-max`. Change `--article-max`
  and `--shell-max` together (the comment on the tokens says how).
- Only mark a page `verified` when it has been checked against the game or the
  editor, and say which version in `game`.
- The build fails loudly on a bad page (see `writing-pages.md`). Do not weaken
  those checks to get a page through.


# Before calling a UI change done

1. `npm run build` passes.
2. Look at it in a browser at a desktop width AND a phone width. The failure
   mode of a borderless layout is a page that adopts every class and then
   quietly re-grows its containers, and only a screenshot shows that.
3. No horizontal page scroll at 390px wide.
