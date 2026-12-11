# PulledP0rk Zone-Kit Wiki

A documentation site for the S.T.A.L.K.E.R. 2 Zone Kit. Informative only: no
login, no accounts, no backend. One SolidJS app, built to static files.

## Run it

Needs Node 24 (see `.nvmrc`).

```sh
npm install
npm run dev       # http://localhost:5175
npm run build     # static site -> dist/
npm run preview   # serve dist/ on http://localhost:4175
```

## Write a page

Every page is a Markdown file under `content/`:

```
content/sections.json            the sections, in navigation order
content/<section>/index.md       the section overview   ->  /<section>
content/<section>/<slug>.md      a page                 ->  /<section>/<slug>
```

The full authoring rules are in `docs/writing-pages.md`. Every element a page
can use is shown in `docs/style-reference.md`. Both are notes for whoever edits
the wiki: they are kept in the repo and are not published on the site.

Pictures and diagrams go in `public/media/<section>/`. A page may link a
picture that does not exist yet: it shows a placeholder until the file is added.
`GRAPHICS.md` lists the pictures still owed and how to capture each one.

## The data tables

Most tables on the site are not typed into the pages. They are drawn at build
time from the data under `data/`, which is generated from the Zone Kit at game
version 2.1.0 and kept in the repository, so the site builds from a clone with
nothing else installed. A page names what it wants in a fenced block (`config`,
`weapons`, `animation`, `art`, `kit`, `console`); every kind of block is
listed in `docs/writing-pages.md`.

| Data | Drawn into |
| --- | --- |
| `data/config-data/` | Config Data: every config file's keys, kinds and values |
| `data/weapon-data/` | Weapons: every weapon with inheritance followed |
| `data/animation-data/` | Animation: every rig with its bones, sockets and clips |
| `data/art-data/` | Art and Materials: models, materials, textures and pictures |
| `data/kit-data/` | Interface, Audio, Blueprints and Editor, World and Levels, Reference |
| `data/console-data/` | Console Commands |

The count of the config files can be made again from any copy of the game's
config folder, and the pages checked against it:

```
npm run config:census -- "<a copy of Stalker2/Content/GameLite/GameData>" --game <version>
npm run config:check
```

`npm run config:show` lists what the count holds, and
`npm run config:show -- <unit>` prints one file's keys;
`tools/config-data/pages.json` records which page documents which file.
`npm run weapons:show` lists every weapon, and `npm run weapons:show -- <SID>`
prints one record. `node tools/weapon-data/peek.mjs <GameData> <file> <entry>`
prints any config entry with everything it inherits.

Some pages are written from the data rather than by hand. Change their words
in the script, then run it:

```
npm run kit:pages        # the sheet pages of Interface and Blueprints and Editor
npm run kit:api-page     # The game's Blueprint functions
npm run console:pages    # the reference pages of Console Commands
```

### Staff names

The kit's assets record the people who made them: user names, machine names,
personal folders and file paths on GSC's machines. None of that is published.
The data here is masked: a personal folder is `staff-folder-<code>`, any other
occurrence `staff-<code>`, and an absolute Windows path
`(a path on GSC's machines)`. The masking is in `tools/privacy.mjs`; the build
refuses a page that still holds a Windows user folder, or a listed name where
the list of name hashes is present.

## Blueprint snippets

A Blueprint snippet figure is a graph written as JSON in `diagrams/<section>/<name>.json` and drawn by the build's diagram kit:

```
npm run diagrams:bp -- diagrams/<section>
node tools/diagrams/preview.mjs <folder for pictures> public/media/<section>/bp-<name>.svg
```

`bpgraph.mjs` writes the SVG named in the spec's `out` and refuses overlapping nodes, wires to missing pins, and figures wider than 800. `preview.mjs` photographs a diagram with the site's styles and fonts in headless Chrome, for looking at before it goes on a page. The spec format is in the header of `tools/diagrams/bpgraph.mjs`.

## How it is built

- **SolidJS + Vite + Tailwind**, the same stack as the Proximo marketing site.
- **`plugins/wiki-content.js`** renders Markdown at build time. Each page body
  is its own lazy chunk; the navigation reads a small index of frontmatter.
- **Search** is built in: the index is made from the pages at build time and
  fetched when the reader first uses the field in the top bar. No service, no
  key, nothing to keep up. The panel shows the best results; its last row opens
  `/search?q=<words>`, which lists every result, page by page.
- **`src/index.css`** holds every design token and shared class.
- **`CLAUDE.md`** holds the UI rules. **`DESIGN.md`** explains them.

## Deploy (Cloudflare)

Connect the repository in the Cloudflare dashboard with:

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node version | from `.nvmrc` |

`wrangler.jsonc` serves `dist/` as static assets with single-page-application
fallback, so a deep link such as `/weapons/attachment-slots` loads the app.
`public/_headers` sets caching and the content security policy.
