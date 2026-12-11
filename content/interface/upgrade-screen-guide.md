---
title: The upgrade screen
description: How the technician's upgrade screen works: its widgets, where each upgrade dot goes, which state each upgrade shows in, the rules for buying and switching upgrades, and what a Blueprint can see of it.
order: 35
status: draft
updated: 2026-12-09
game: 2.1.0
---

The upgrade screen is where a technician installs upgrades on a weapon or a suit. Its widgets are on [Upgrade screen widgets](/interface/upgrade-screen); the upgrades themselves are config entries, on [Attachments and upgrades](/config/attachments-and-upgrades). This page explains how the two meet.

## The widgets

- `W_UpgradePage` (native `UpgradePage`) holds `Upgrade/W_UpgradeMenuNew` (native `UpgradeMenuWidget`).
- `W_UpgradeMenuNew` holds the item's picture, `UpgradedItemIcon` (a `W_LayeredImage`, native `LayeredItemImage`), the artifact quick-slot pictures `AttachImages` (`W_Attaches`), five upgrade sections and the backgrounds.
- Each section is a `W_UpgradeSectionDefault` (or its left and right forms). A section holds two panels, **Upgrades** and **Modules**, of three columns each; every column is a vertical box of upgrade tiles.
- The PDA shows the same tree when it shows a suit's or a weapon's upgrades without a technician.
- `UpgradedItemIcon` is hit-test invisible in vanilla: the mouse goes through it.

## Where an upgrade's dot goes

- **The section is the upgrade's `UpgradeTargetPart`**: `Stock`, `Body`, `Handguard`, `Barrel` or `PistolGrip`. `None` puts it in no section, and it is not shown.
- **The panel is `IsModification`**: a module (true) goes in the Modules panel, any other upgrade in the Upgrades panel.
- **The column is `HorizontalPosition`**, counted from 0. Only 0, 1 and 2 exist, because the three columns are made in the section's Blueprint graph. A value outside them creates the tile but never places it: the upgrade is invisible. A copy of the section widget with more columns should allow more (not tested).
- **`VerticalPosition`**: `Top` puts the upgrade first in its column (the one that was first moves to the end); `Down` or nothing adds it at the end. A column grows without limit.
- In the vanilla game a weapon has at most 27 upgrades, never more than two in one column of one panel, and no upgrade uses a column past 2.

### Where the sections sit

The weapon's `SectionSettings` place the five section dots on the picture:

- They are applied only when the weapon gives **exactly five** entries. With any other number nothing is applied, and the screen keeps the dots of the weapon shown before.
- A disabled entry hides its section. An enabled one shows it and sets the offsets of its canvas slot. The anchor is the centre of the picture; the Barrel dot keeps its alignment of (1, 0.5), Body (0.5, 0.5), the others (0, 0).
- The Upgrades panel sits above the dot, offset (15, -42.5); the Modules panel below it, offset (-15, 45). The left and right directions decide which way each panel grows.
- A tile is 120 x 70, with 30-unit spacers between tiles.

## Which state an upgrade shows in

The states (`UpgradeAvailability`) are Unavailable 0, Available 1, Purchased 2, Blocked 3, BlockedNoImage 4, BlockedHidden 5, ModuleOn 6, ModuleOff 7, LastUpdate 8 and PreInstalled 9.

Without a technician (the PDA) the screen only shows: bought and pre-installed upgrades as such, everything else as unavailable. With a technician, in this order:

1. Bought upgrades show as Purchased or PreInstalled; modules as on or off.
2. If the item's condition is at or below the technician's threshold: Blocked.
3. **An upgrade the technician does not offer** (not in the technician's `Upgrades` list): Blocked. It still shows, in red.
4. An entry with `Enabled` false: Unavailable.
5. If the upgrade needs items (`RequiredItemPrototypeSIDs`) the player does not have and it is set `HiddenWihoutItem` (GSC's spelling): BlockedHidden, the **only** state that is not shown.
6. A `BlockingUpgradeIDs` entry that is active: Unavailable.
7. The technician's skill below the upgrade's level: Blocked.
8. An upgrade in the same `InterchangeableUpgradeIDs` group already bought: Available.
9. Then the required upgrades are checked.

In the vanilla game 105 upgrades need an item (79 different blueprints), and 4 are hidden without it. Whether buying uses the item up is not known. An upgrade's `ID` is not unique (4 values are used twice) and does not seem to identify it.

## Rules for buying and switching

- **Buying needs any one** of the `RequiredUpgradeIDs` active, but **switching a module back on needs all** of them. A required list of upgrades that exclude each other therefore kills a module after it is switched off once.
- **Blocking is checked against bought upgrades**, so a blocked upgrade stays blocked for good once the blocker is bought.
- An upgrade whose interchangeable group already has a bought member shows as Available before its required list is checked.
- Buying switches off the active members of the new upgrade's interchangeable group, then switches the new one on. Modules are only ever switched off, and switching off is refused while an active upgrade requires the module. Nothing cascades.
- An upgrade fits parts (`AttachPrototypeSIDs` and the like) only when `IsModification` is true.

What fitting and removing parts does to the weapon's slots when an upgrade is applied or reverted is on [Engine Internals](/internals).

## What a Blueprint sees

- The native code calls two Blueprint events on `UpgradeMenuWidget`, `DrawAttaches(Texture2D, index)` and `ClearAttaches()`, which the Blueprint forwards to `W_Attaches`. These are the artifact quick-slot pictures, **not** the weapon's layers. The weapon's picture is filled by the native `LayeredItemImage` directly: `MainImage` holds the body and each part is a new widget in `HighPrioOverlay` or `LowPrioOverlay`.
- Every part change or new selection rebuilds all layers as new widgets; the old ones stay alive with no parent.
- `W_LayeredImage`'s graph has only Construct, PreConstruct and Tick, and no native event tells it of a redraw, so a Blueprint that follows the picture has to look at the overlays on Tick.
- No reflected class gives the Blueprint the item, its ID or its parts.

## Where this page comes from

The rules date from November 2026 (game 2.0.x). The widget behaviour was checked in the editor's play mode at a technician in the open world (13 to 15 November 2026), while building a mod that replaces the picture with a live 3D view. The vanilla counts (27 upgrades, 105 needing items) are from the config files.
