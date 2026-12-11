---
title: Engine Internals
description: How the game behaves where the Zone Kit does not say: attachments and slots, upgrades and saves, damage, fire rate and recoil, first-person rendering and animation, each fact with how it was found and how far it was checked.
status: draft
updated: 2026-12-09
game: 2.1.0
---

The Zone Kit gives the data and the assets, but not the code that reads them. Some rules only show when something goes wrong: a part that stays invisible, a crash in the inventory, a weapon that fires faster in the editor than in the game. This section collects the rules we found while building weapon and interface mods and testing them in the editor and the packaged game.

| Page | What it covers |
|---|---|
| [Attachments and slots](/internals/attachments) | Attachment types and slots, what fits where, what evicts what, invisible parts, the install animation, dropped weapons |
| [Upgrades and saves](/internals/upgrades) | What an upgrade does to a weapon's parts, applying and reverting, the gates, and what a save keeps |
| [Damage, fire rate and recoil](/internals/combat) | The armour formula, why play mode fires twice as fast, how recoil is drawn and how gunshots keep time |
| [First-person rendering and animation](/internals/first-person) | Why a part draws through the weapon, where the muzzle flash sits, and additive clips that play as full poses |

Two Blueprint guides build on these rules: [Reading the held weapon from a Blueprint](/internals/reading-the-held-weapon) and [Reacting when the held weapon's parts change](/internals/reacting-to-part-changes).

Config loading and patching is on [Loading and patching](/config/loading-and-patching). What the interface's native classes do is on [Interface](/interface), [The upgrade screen](/interface/upgrade-screen-guide) and [How item pictures are drawn](/interface/item-pictures).

## How these facts were found, and how sure they are

Each fact on these pages says how far it was checked:

- **Seen in play mode.** Tested in the editor's play mode, usually with a monitor that logs components and values every frame.
- **Seen in the packaged game.** Tested in the real game with a mod from a private Steam Workshop item, with its log unlocked.

A fact that has not been run is marked so.

The game's prototypes (its config entries) are GSC's own data structures, not Unreal objects, so the editor's Python and Blueprints cannot read them. Their enums are ordinary Unreal enums, and the editor lists their members ([Value reference](/config/values)).

## Where this section comes from

Our own testing between October and December 2026, on game versions 2.0.x and 2.1.0, while building weapon, attachment, upgrade screen and gunsmith mods.
