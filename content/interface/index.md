---
title: Interface
description: How the game's interface is built in the Zone Kit: where the widgets are, the native classes behind them, what a Blueprint can and cannot reach, how a mod changes a screen, and every widget of the kit.
status: draft
updated: 2026-12-09
game: 2.1.0
---

Everything the player reads on screen is a widget: the HUD over play, the inventory, the PDA, menus and pop-ups. This section documents all 444 Widget Blueprints the kit ships, each with its widget tree, and explains how they connect to the game.

## Where the interface lives

Almost all of it is under one folder, `/Game/GameLite/FPS_Game/UIRemaster`. The name says it is the second version of the UI; the first, `/Game/GameLite/FPS_Game/UI`, still holds the loading screens, the video widget and most of the textures the remaster uses.

| Folder under `UIRemaster` | What it holds | Page |
|---|---|---|
| `HUD` | What is drawn over play: crosshairs, ammo counter, compass, quick slots, stat panel, threat indicator, hints | [HUD widgets](/interface/hud) |
| `Inventory`, `View/AttachSelector`, `View/ItemSelector`, `Inspect` | The inventory, trade, stash, item tooltips, the in-hand attachment selector and the quick item wheel | [Inventory widgets](/interface/inventory) |
| `PDA` | The world map, journal, notes, statistics, tutorials | [PDA widgets](/interface/pda) |
| `PDA/Upgrade` | The technician's upgrade screen | [Upgrade screen widgets](/interface/upgrade-screen) |
| `Dialogue`, `MenuWidget`, `View/Tutorials` | Conversations, the task list, tutorial pop-ups | [Dialogue and tutorial widgets](/interface/dialogue) |
| `View/Settings` | The settings menu | [Settings menu widgets](/interface/settings-menu) |
| `View/MenuMainView`, `View/PauseMenu`, `View/SaveLoad`, `View/Popup`, `InitScreens`, `Credits` | Every screen outside play | [Menu widgets](/interface/menus) |
| `View/Modio` | The in-game mod browser | [Mod browser widgets](/interface/modio) |
| `CommonWidgets` | Buttons, hints, progress bars and other shared pieces | [Common widgets](/interface/common-widgets) |

The data the interface reads (fonts, styles, map and marker settings, the tables of marker icons) is on [Styles, fonts and UI data](/interface/styles-and-data). The keys the game binds are on [Input](/interface/input), and how text reaches the screen is on [Text and localization](/interface/localization).

## A native class does the work, a Blueprint lays it out

Nearly every widget extends a class written in C++ in the game's own module, `/Script/Stalker2`, not `UserWidget` directly. The native class decides when the widget is shown, what data it receives and how it reacts to the player; the Widget Blueprint holds the layout, the pictures, the animations and some glue logic.

You can see this on every sheet: the **Parent class** line names the native class, and many widget names in the tree are fixed by it. A native class binds to widgets by name (Unreal's `BindWidget`), so a Blueprint that extends it must keep a widget of that name and kind. Rename it and the native code finds nothing.

The native classes the kit's widgets build on:

```kit natives WidgetBlueprint
```

## What a Blueprint can reach

The native classes expose little of the game's data to Blueprints. What we found while building interface mods, all checked in the editor's play mode:

- **Items are not readable from a Blueprint.** No reflected class gives a widget the item it shows: its ID, its upgrades or its attachments. The upgrade screen hands its Blueprint only textures (`DrawAttaches(Texture2D, index)` and `ClearAttaches()`). The one helper that reads the player's held item is `CppMediator.GetPlayerItemInHandsData`, which gives the slot and the item's prototype ID.
- **Pictures are textures in a dynamic material.** An item picture's layers are `W_Image` widgets whose inner image uses the material `MI_ItemIcon`; the texture is the material's `Icon` parameter. Reading the widget's brush gives the template material, not the picture. How the layers are built is on [How item pictures are drawn](/interface/item-pictures).
- **Opening the PDA or the inventory holsters the weapon.** Its components are destroyed while the screen is open, so a widget there cannot read the held weapon's parts.
- **Screens are rebuilt, not updated.** The upgrade screen makes new layer widgets for every change, and the inventory reuses slot and layer widgets for different items. Anything a mod sets on such a widget has to be set again, on every widget, every time.

## How a mod changes a screen

A mod changes a vanilla widget by keeping a copy of it at the same path inside the mod: `/YourMod/GameLite/FPS_Game/UIRemaster/HUD/...` stands in for `/Game/GameLite/FPS_Game/UIRemaster/HUD/...`. In the packaged game the replacement is applied as the game loads (the log line is `LogModActorReplacementSubsystem: Class replacement loaded successfully`).

Two things we learned the hard way:

- **In the editor only the selected mod's copies apply.** A mod that is only a dependency of the selected mod does not replace anything in play mode. Select the mod that holds the copy, and restart the editor after adding a copy: the vanilla widget stays loaded until then.
- **A replacement must keep the vanilla widget's property list exactly.** The packaged game reads cooked data by the position of each property, and vanilla screens that contain the widget were cooked against the vanilla list. A copy that adds a variable, makes a widget "Is Variable", reparents the Blueprint or adds an event graph where vanilla had none crashes the packaged game while it loads (an access violation in the async loading thread), though the editor shows nothing wrong. A user widget dragged into a tree is "Is Variable" by default, so untick it. Values may change freely: defaults, and widgets added to the tree that are not variables. Put your own logic in a widget of your own that you place inside the copy.

Step-by-step guides with Blueprint graphs are in this section's list of pages. They build on [Where a mod's Blueprint starts](/blueprints/guide-mod-entry-point), which gets a Blueprint of yours running in the game through a copy of a HUD widget.

## How to read a widget sheet

Each Widget Blueprint has a sheet on the page of its folder. The sheet is the same as a Blueprint's (how to read one is on [Blueprints and Editor](/blueprints#how-to-read-a-sheet)), with one more table, the **widget tree**:

| Column | What it holds |
|---|---|
| Widget | Every widget, indented under the panel that holds it, with the label the designer shows when it differs from the name. |
| Kind | The widget class, or the Widget Blueprint it is an instance of (linked to its sheet). |
| Shows | Its text (the English, or the string table entry), its picture with the size the brush asks for, its font, and whether it is a variable of the Blueprint when the asset says so. |
| Place in its panel | How its slot places it: offsets, anchors and alignment in a canvas, padding and alignment in a box or overlay. |
| Other values it sets | Every other property the widget sets apart from its class defaults. |

The tree is the designer's tree, read from the asset. Widgets a native class creates while the game runs (item picture layers, list entries) are not in it.

## Where this section comes from

```kit source
```

The statements about what a Blueprint can reach and how overrides behave come from our own work on interface mods in the editor's play mode and in the packaged game, between November and December 2026.
