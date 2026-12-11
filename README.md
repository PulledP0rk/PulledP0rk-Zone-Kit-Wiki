# PulledP0rk Zone-Kit Wiki

The source of [pulledp0rk.com](https://pulledp0rk.com), a guide and reference
for the S.T.A.L.K.E.R. 2 Zone Kit, the mod editor GSC Game World released for
S.T.A.L.K.E.R. 2: Heart of Chornobyl.

The aim is one place that answers what a modder needs to know about the kit,
from installing it to releasing a mod. Beginners get step-by-step guides with
diagrams. Experienced modders get the complete reference: every config file
and the values its keys accept, every weapon with its final values, and every
rig, Blueprint, sound event and console command in the kit.

The site is informative only. There is no login, no account and no server
behind it: it is a static site built from this repository.

## What it covers

| Section | What is in it |
| --- | --- |
| Getting Started | Installing the Zone Kit, how a mod project is laid out, and the first build. |
| Config Data | The cfg files that define game data, and how a mod patches them. |
| Weapons | Weapon assets, attachments, upgrades and balance values. |
| Animation | Rigs, first-person clips, montages and the round trip through other tools. |
| Art and Materials | Meshes, textures, materials and item icons. |
| Interface | Widgets, menu screens, inventory pictures and localization. |
| Audio | Sound events and the Wwise project. |
| Blueprints and Editor | Blueprint structure, editor scripting and testing in the editor. |
| Console Commands | Every console command and variable in the kit, the game's X commands, and how to run them. |
| World and Levels | Levels, lighting, weather and world data. |
| Packaging and Release | Cooking, packaging, checks before release, and publishing. |
| Engine Internals | How the game behaves where the kit does not say, with how each fact was checked. |
| Reference | Lookup tables, naming conventions and a glossary. |
| PulledP0rk Mods | The mods PulledP0rk has made with the Zone Kit. |

## Where the facts come from

The tables are drawn from the Zone Kit and the game at version 2.1.0. The
guides come from building and testing mods with the kit. Every fact says how
far it was checked: tested in the editor, tested in the released game, or not
run. Pages stay marked **Draft** until their facts have been checked.

## What is in this repository

| Path | What it holds |
| --- | --- |
| `content/` | Every page, as Markdown, and the list of sections |
| `data/` | The game data the tables are drawn from, taken from the Zone Kit 2.1.0 |
| `plugins/` | The build steps that turn the pages and the data into the site |
| `src/` | The site itself, a SolidJS app |
| `diagrams/` | The Blueprint snippet figures, written as graphs in JSON |
| `public/` | Pictures, diagrams and the larger tables offered as downloads |
| `tools/` | Scripts that inspect and check the data and write the generated pages |
| `docs/` | Notes for whoever edits the wiki: building it, writing a page, every element a page can use |
| `DESIGN.md`, `CLAUDE.md` | The design and writing rules, for people and for the AI that helps edit the wiki |
| `GRAPHICS.md` | Pictures still to be captured |

## Not affiliated with GSC Game World

This is a fan project by PulledP0rk. It is not made, endorsed or supported by
GSC Game World. S.T.A.L.K.E.R. 2: Heart of Chornobyl and the Zone Kit belong
to GSC Game World, and so does the game content the wiki describes. GSC's own
documentation is the
[Zone Kit Help Center](https://zonekit-support.stalker2.com/en-US/kb/category/14).

## AI disclosure

> I use Claude to help me make this and other things. I do this shit for free as a hobby. If you have a problem with a dev using a tool with their hobby then Ctrl+W now

## Licence

The code, writing and diagrams in this repository are licensed under the
GNU General Public License, version 3: see [LICENSE](LICENSE). The licence
does not cover S.T.A.L.K.E.R. 2's own content. Game data, names and assets
quoted or described here remain GSC Game World's.
