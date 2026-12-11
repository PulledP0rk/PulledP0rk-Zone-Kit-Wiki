---
title: Blueprints and Editor
description: Every Blueprint in the Zone Kit with its parent, variables, functions, events, components and defaults; the kit's data tables, enums, structs, data assets and curves; and how to script and test in the editor.
status: draft
updated: 2026-12-09
game: 2.1.0
---

This section documents every Blueprint the Zone Kit ships, 1,847 of them, and the data assets Blueprints read. Each Blueprint has a sheet that says what it is made of: the class it extends, the variables, functions and events it adds, the components it builds and every default it changes. The node graphs themselves are not reproduced; open the Blueprint in the editor to read them.

The last pages are guides: [Scripting the editor](/blueprints/editor-scripting) and [Testing in play mode](/blueprints/play-mode-testing).

Guides with graphs for the Blueprint side of any mod: [Where a mod's Blueprint starts](/blueprints/guide-mod-entry-point), [One host, one component per feature](/blueprints/guide-host-and-components) and [Calling the game's own functions](/blueprints/guide-calling-game-functions). Every function of the game that a Blueprint can call is on [The game's Blueprint functions](/blueprints/native-functions).

## What the kit holds

| Kind | In the kit | Where it is documented |
|---|---:|---|
| Blueprint | 1,105 | the pages of this section, by folder |
| Widget Blueprint | 444 | [Interface](/interface), by screen; the editor tools among them on [Editor tools](/blueprints/editor-tools) |
| Animation Blueprint | 262 | [Animation Blueprints: player, weapons and items](/blueprints/animation-blueprints-weapons) and [characters, creatures and objects](/blueprints/animation-blueprints) |
| Editor utility widget | 33 | [Editor tools](/blueprints/editor-tools) |
| Control Rig | 3 | [Animation Blueprints](/blueprints/animation-blueprints) |
| Blueprint generated class | 210 | Cooked Blueprints, mostly in cutscene folders: they hold no graph or variables to read |
| Quest Blueprint | 1,205 | GSC's own graph assets for quests; counted on [World and Levels](/world) |
| Dialog Blueprint | 8,062 | GSC's own graph assets for dialogs; counted on [World and Levels](/world) |

The pages of Blueprints, by what they are for:

| Page | Blueprints |
|---|---|
| [Interactive objects](/blueprints/interactive-objects) | doors, buttons, levers, valves, locks, containers, stashes, packs of items |
| [Quest objects](/blueprints/quest-objects) | radios, elevators, locators, and the machines of the main story |
| [Characters and AI](/blueprints/characters-and-ai) | the player, NPCs, mutants, navigation areas |
| [Anomalies and artifacts](/blueprints/anomalies-and-artifacts) | anomalies, artifacts, telekinetic shields, teleports |
| [Projectiles, grenades and camera shakes](/blueprints/weapons-and-projectiles) | projectiles by ammunition, grenades, bolts, camera shakes |
| [Lights](/blueprints/lights) | every light Blueprint of the levels |
| [World, environment and effects](/blueprints/world-and-effects) | water, environment effects, destructible objects, roads, level helpers |
| [UI Blueprints](/blueprints/ui) | the UI folder's Blueprints that are not widgets |
| [Editor tools](/blueprints/editor-tools) | GSC's editor utility widgets and tool Blueprints |
| [Other Blueprints](/blueprints/other-blueprints) | the rest |

The data Blueprints read: [Data tables](/blueprints/data-tables), [Enums and structs](/blueprints/enums-and-structs), [Data assets](/blueprints/data-assets) and [Curves](/blueprints/curves).

## The native classes they build on

A Blueprint extends either another Blueprint or a class written in C++. The kit's Blueprints rest on these native classes, most of them the game's own (`/Script/Stalker2`). A Blueprint whose parent is another Blueprint links to that parent's sheet instead.

```kit natives Blueprint
```

The native classes cannot be opened in the editor, and the kit ships no C++ source. What a native class does is known from its name, the properties and functions it exposes to Blueprints (the editor shows them), and, for a few, how they behave: see [Engine Internals](/internals).

## How to read a sheet

Each sheet starts with a line of facts: the kind of Blueprint and how many widgets, variables, functions, events and components it has. Then:

| Part | What it holds |
|---|---|
| Asset | The Blueprint's path in the content browser. |
| Parent class | The class it extends: a native class with its module, or a Blueprint, linked to that Blueprint's sheet. |
| Interfaces | The Blueprint interfaces it implements. |
| Functions | The functions it defines, by name. `Construction script` says it has one. |
| Events it handles | Every event node in its graphs: the engine's and the parent's events it overrides (`ReceiveBeginPlay` is Begin Play, `ReceiveTick` is Tick), its own custom events (marked custom), events bound to a component's delegate (`OnComponentBeginOverlap of Trigger`), and input events. |
| Event dispatchers, macros, event graphs | What else its graph list holds. |
| Variables | Every variable it adds: its type, its category in the editor, how it is set (editable per instance, read only, exposed on spawn, private, saved, replicated) and its tooltip. A variable's default value is in the class defaults. |
| Components added here | The components the Blueprint adds, indented under the component they are attached to, with every value each sets apart from its class defaults. One attached to a component of the parent says so. |
| Inherited components it changes | Components of a parent Blueprint whose values this one changes, and the values. |
| Class defaults it sets | Every property whose default the Blueprint changes, its own variables included. |

Values are written as the asset stores them: a struct as `{Name: value, ...}`, a list as `[a, b]`, a reference as the asset's path, an enum as its member. A value longer than 600 characters (baked data, long lists of points) shows its start and its length; the rest is in the asset.

## Where this section comes from

```kit source
```

Each Blueprint is read from its asset: the Blueprint's own properties (parent, variables, graphs), the class default object, the construction script's nodes and their component templates, and the graph's event nodes. What the graphs do is not read.
