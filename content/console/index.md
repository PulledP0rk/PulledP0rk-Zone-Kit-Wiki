---
title: Console Commands
description: Every console command and console variable of the Zone Kit, the game's own X commands, where to type them, how to run the X commands in play mode and from a Blueprint, and what we have tested.
order: 1
status: draft
updated: 2026-12-09
game: 2.1.0
---

The console is a text line where you type a command or a setting by name, and Unreal runs it at once. The Zone Kit's console knows the engine's commands and settings and GSC's own debug commands, the **X commands**, which can spawn items, start quests, change the weather, make the player invulnerable and much more. This section lists every one of them in the kit, and says which the retail game has too.

```console summary
```

## Where to type a command

**In the editor**, the console is the field at the bottom left of the window, next to the Output Log button. Click it, type, and press Enter. What the command prints goes to the Output Log.

![The bottom-left corner of the Zone Kit editor: the Content Drawer and Output Log buttons, then a button reading Cmd with a small arrow, then an empty field that reads Enter Console Command.](/media/console/editor-cmd-field.png "The console field of the Zone Kit editor. The Cmd button beside it switches the field between console commands and other languages such as Python; leave it on Cmd.")

How the field answers is how Unreal's console works everywhere:

- **A variable's name alone** prints its value, for example `t.MaxFPS`.
- **A name and a value** sets it: `t.MaxFPS 60`.
- **A name and a question mark** prints its help text: `t.MaxFPS ?`.
- **A command and its parameters**, separated by spaces, runs it: `XSetGameTime 12 0 0`.

**In play mode**, the game's own console opens over the game view with the console key. The kit's `DefaultInput.ini` sets these keys: the key under Escape (`Tilde`), the slash on the number pad (`Divide`), and a third whose character was lost when the file was saved (it is written as `?`, probably the same key on another keyboard layout). We have not checked how the game's console behaves in play mode.

```console keys
```

**In the packaged game**, we have not checked whether the console can be opened. A Blueprint of your mod can still run any command: `ExecuteConsoleCommand` ran an X command in the packaged game for us (see [Testing in the game](/packaging/testing-in-the-game)).

**When the game starts**, Unreal applies the variables written in the `[SystemSettings]` and `[ConsoleVariables]` sections of the engine config. The kit's own `DefaultEngine.ini` uses both; what it sets is on [Quality levels and config](/console/quality-levels). The game also runs lists of console commands of its own when a game starts, kept in the config data (`Scripts/OnGameLaunch`, see [Quests](/config/quests#scripts-run-when-a-game-starts)).

## Three kinds of name

- **Console variables** hold a value: a number, true or false, or text. Typing one with a value changes how something behaves from then on. There are about eight thousand. Most are the engine's; a few hundred are GSC's.
- **Console commands** do something once: dump a list to the log, reload something, start a recording. Each was registered with a help text, which the tables show.
- **Console functions** are functions of a class that are marked as typeable. The game's X commands are console functions, and so are some of the engine's, such as `FOV`. A console function runs only when an object of its class receives what you type: the player controller, its HUD and input do, and the game's console managers do for the X commands.

The engine also reads some commands as text without registering them anywhere, such as `stat fps` and `show collision`. The console knows those only through its autocomplete list, which is on the [engine commands](/console/engine-commands#the-autocomplete-list) page.

## Running the game's X commands

The X commands live on the game's console manager objects, which exist while the game runs. In play mode, typed into the editor's field, a command can reach the editor's world instead of the game's, and nothing happens. What worked for us:

- **From a Blueprint:** `Execute Console Command` with the command as text, for example `XSpawnItemNearPlayerBySID GunAK74_ST`, and the player controller as the specific player. This works in play mode and in the packaged game.
- **From Python in the editor:** call the command as a method of the console manager that has it. How to find that object is on [Testing in play mode](/blueprints/play-mode-testing#the-game-s-debug-commands).
- **To learn a command's parameters safely**, run it with none. The error names its parameters before anything runs. The [game's X commands](/console/game-commands) page lists them all.
- **Never guess an ID.** A parameter ending in `UID` is the ID of an object in the running game. `XPrintInventory` with a wrong one crashed the editor.

The Blueprint way, as a graph. The event can be any event of your Blueprint; here it is a custom event you call when you want the rifle.

![A Blueprint graph. A custom event named SpawnTestRifle runs Execute Console Command. Its Command input holds the text XSpawnItemNearPlayerBySID GunAK74_ST; its Specific Player input is wired from the Return Value of Get Player Controller, whose Player Index is 0.](/media/console/bp-execute-console-command.svg "Running an X command from a Blueprint. Tested in play mode and in the packaged game.")

1. **The command**, written exactly as you would type it: the name, then each parameter, separated by spaces. `GunAK74_ST` is the ID of a weapon in the config data; use any item's ID.
2. **The player** the command runs for: the first player controller. We always gave it one; we have not tried without.

## What we have tested

- **Changing `r.Nanite` during play** on the world map crashed the editor within a second. Set rendering switches like it before pressing Play.
- **`XReloadGameData` during play** did nothing, and loading game data around play crashed the editor twice. Every press of Play applies your mod's config patches again, so stop play and press Play instead.
- **The engine's cheat commands** (`God`, `Fly`, `Ghost`, `Summon`, `Teleport` and the rest of the cheat manager) do nothing: the game creates no cheat manager, and `EnableCheats` changed nothing we could see. `summon` answered "Command not recognized". A cheat manager can be made from Python for testing; see [Scripting the editor](/blueprints/editor-scripting).
- **The weather and the time of day** could not be forced in play mode: see [Lighting, weather and foliage](/world/lighting-weather-and-foliage).
- **Spawning in play mode:** a paused world (the editor out of focus) silently ignores spawn commands, and the first item spawned after a level loads can come out broken. See [Testing in play mode](/blueprints/play-mode-testing).

## Reading the variable tables

Every variable page has the same columns:

- **Variable**: its name. `game` beside it means the game registers it (see below).
- **Type**: `bool` (true or false; type `1` or `0`), `int` (a whole number), `float` (a number with a fraction), or `string` (text).
- **Default**: the value it starts with. "set in code" means it is copied from another value when the game starts; "not read" means the default is not known. A second line gives what a config file of the kit sets, which wins over the default.
- **Flags**: how Unreal treats it. In Unreal's own words, a `Cheat` variable is "hidden in the console and cannot be changed by the user" in a final release build; a `ReadOnly` one cannot be changed from the console, only from code or a config file. `Scalability` means the quality levels set it, and `ScalabilityGroup` means it is a quality level itself (the `sg.` variables, see [Quality levels and config](/console/quality-levels)). `RenderThreadSafe`, `Preview` and the shader flags are for the engine.
- **In retail**: whether the retail game registers the same name.
- **Help text**: the help that comes with it, written by Epic or by GSC. It is shown as written.

The whole list is also one file for a spreadsheet: [variables.csv](/data/console/variables.csv).

## What the lists can miss

- **Names built while the game runs** are not listed. A few are missing this way; the engine's task priority settings, `TaskGraph.TaskPriorities.*`, are one such family.
- **Defaults.** A default that is not a plain value is marked "set in code" or "not read".
- **Descriptions.** The game's X commands have no description in the kit.
- **Game or engine.** A variable is marked `game` when it belongs to the game's own systems (A-Life, the weather controller, fast travel, emissions and others) or its name starts with `gsc.`. A name on the border between the game's systems and the engine's could be marked wrongly.
- **The retail game** was compared at a build a day newer than the kit's, and the two differ: the kit has names the retail game does not (mostly editor tools), and the retail game has the names below.
- **Staff names:** the game keeps its X commands on several console manager classes, one per developer and named after them. Those names are not shown; such a command's class is given as `UCustomConsoleManager (personal)`. The name of the class does not matter for typing the command.

## Only in the retail game

Names the retail game registers that the kit does not. They do not exist in the editor, so they cannot be tried there.

```console retail
```

```console source
```
