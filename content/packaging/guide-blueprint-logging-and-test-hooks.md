---
title: Logging and test hooks in a mod's Blueprints
description: How to see what your Blueprints do in the packaged game, where nothing shows on screen: log lines with a tag and a build stamp, written only when something changes. And test hooks, the keys and data that make testing quick, kept where one search finds them and taken out before a release. With the graphs.
order: 500
status: draft
updated: 2026-12-09
game: 2.1.0
---

In play mode you can watch a Blueprint run: messages appear on screen, the Output Log fills, and you can stop and look. The packaged game gives you none of that. What it does give you is its log file, and a Blueprint can write to it. This page is how we make our Blueprints readable there, and how we keep the shortcuts we use for testing out of what players get.

You need a Blueprint of yours running in the game ([Where a mod's Blueprint starts](/blueprints/guide-mod-entry-point)) and the game's log unlocked, which it is not by default ([Testing in the packaged game](/packaging/testing-in-the-game#the-game-s-log)).

## Where a Blueprint's lines go

**Print String** writes its text to the screen and to the log. In play mode you get both. In the packaged game the screen shows nothing, and the line reaches the log once the log is unlocked. A message meant for the player needs a widget of yours; Print String is for you.

In the log a line looks like this:

```text
LogBlueprintUserMessages: [MyMod_Agent] [MyMod] agent up (build 7)
```

- **`LogBlueprintUserMessages`** is the category of every Print String line. Search for it to see all Blueprint output, yours and other mods'.
- **`[MyMod_Agent]`** is the object that printed: for a widget placed in a tree, the name it has in that tree; for an actor that was spawned, an automatic name, which in the packaged game ends in a large number, such as `BP_MyMod_Host_C_2147479870`.
- **The rest is your text.** Start it with a tag of your own, so a search finds only your lines.

The editor and the packaged game write to the same file, so check which one wrote what you are reading (see [Testing in the packaged game](/packaging/testing-in-the-game#the-game-s-log)).

## A build stamp

The first line we put in any Blueprint mod says that it started, and which build it is.

![A Blueprint graph. Event Construct runs Print String. Its In String is "[MyMod] agent up (build 7)", Print to Screen is false, Print to Log is true, and Text Color, Duration 2.0 and Key None are left as they are.](/media/packaging/bp-guide-log-build-stamp.svg "A build stamp written to the log when the agent widget is built. Tested in the packaged game.")

1. **The text** carries your tag and a build number that you change every time you package. When the game's log shows the old number, the game is running an older copy than you think, for example because Steam has not finished downloading the new one.
2. **Print to Screen** off, so play mode is not covered in text either. It sits under the node's arrow with the other advanced inputs.
3. **Print to Log** on. It is on by default.

We put the stamp in the Construct event of the agent widget, so the line also proves that the copy of the HUD widget carrying the agent is in use. A missing stamp in the packaged game means the log is still locked, the copy did not apply, or the mod did not load.

## A tag for every feature

Give every feature its own tag: `[MyMod.Host]`, `[MyMod.Inspect]`, `[MyMod.Zoom]`. A search for `[MyMod` finds everything of yours, a search for `[MyMod.Inspect]` one feature.

What we print, by experience:

- **That something started, and what with:** the host is up; an inspect started, with which animation and how long it is.
- **That something stopped, and why:** finished, cancelled by aiming, replaced by another animation.
- **Why something did not happen:** "aiming, no inspect", "no weapon in hand". These are the lines that answer a player's "it does nothing".
- **The first failure of each kind, once.**

## Log changes, not frames

A line in a Tick is written every frame, or every time the tick runs. That buries everything else in a file that is large already: one session of ours with the log unlocked wrote 4.4 GB. Keep the last value you printed and print only when it changes.

![A Blueprint graph. A custom event ReportHeld has a string output named Value. Not Equal (String) compares Value with the LastHeld variable, and its result is the Condition of a Branch run by the event. Branch True runs Set LastHeld with Value, then Print String, whose In String is Append of "[MyMod.Host] now holding " and the new LastHeld. Branch False is labelled "no line".](/media/packaging/bp-guide-log-on-change.svg "A line only when the value changes. Suggestion: a cut-down form of the logger we ran in the packaged game, not tested as drawn.")

1. **Not Equal (String)** compares the new value with the last one printed.
2. **Set LastHeld** keeps the new value before printing, so the next call compares against it.
3. **Append** builds the line from your tag and the value.

Call `ReportHeld` from wherever the value is read, for example with the item ID from [Get Player Item in Hands Data](/blueprints/guide-calling-game-functions#what-is-in-the-player-s-hands) on the host's tick. Ours did the same for the parts of the held weapon, and the packaged game's log got one line per change.

## When something fails

A feature that runs often meets the same failure often. Two lessons from the packaged game:

- **Remember what failed, and skip it.** Our weapon picture feature counted failures and switched itself off after too many, to stay out of the player's way. It counted every failure in total, so one picture it could not read switched the whole feature off within eight seconds. Count failures in a row instead, and keep a list of what failed so it is not retried every frame.
- **Print the first failure of each thing.** Printing every failure floods the log; printing none leaves you guessing. Our failure lines name what could not be read.

## Test hooks

A test hook is anything that exists to make testing quick and must not reach players. Ours have been:

- **A key event** on the host, to set something off by hand.
- **A config patch** that gives the player the item at the start of a new game.
- **A test quest** that fills a stash.
- **Test items**, and a test layer of config patches that changes vanilla items for a test.
- **A copy of a vanilla widget** made only to try something out.
- **A probe Blueprint**, added to the host as a component, that runs a test and prints the result.

A key hook, gated by a switch:

![A Blueprint graph. A key event named Home has outputs Pressed, Released and Key. Pressed runs a Branch whose Condition is the TestHooks variable, a bool. Branch True runs Execute Console Command with Command "XSpawnItemNearPlayerBySID GunAK74_ST" and Specific Player from Get Player Controller with Player Index 0, then Print String with "[MyMod.Test] test rifle spawned".](/media/packaging/bp-guide-test-key-hook.svg "A test key on the host that spawns a rifle. Suggestion: the key event on a host and the console command each ran in the packaged game; this graph as a whole is not tested.")

1. **A key event** on the host. Search the node menu for the key's name. Key events reach an actor only after it has called Enable Input ([Where a mod's Blueprint starts](/blueprints/guide-mod-entry-point#step-1-make-the-host-actor)); a Home key event on our first host fired in the packaged game.
2. **A switch,** a bool variable on the host that you tick while testing. It stops the hook from running, but the hook still ships.
3. **The test itself:** here, one of the game's console commands, which a Blueprint can run in the packaged game ([Console Commands](/console#running-the-game-s-x-commands)).

The switch is a convenience, not a release step. A hook that gives the player items should leave the mod before a release, switch or no switch.

## Keep test content where one search finds it

The packager ships your mod's whole content folder, whether anything uses an asset or not, so test content ships unless you remove it. Name it so one search finds all of it:

- **One folder for test assets**, for example `_Test` at the top of your mod's content. Ours is named `_Spike`.
- **One word in test file names and IDs**, for example config files ending in `_test.cfg` and items whose IDs contain `Test`.
- **One word in test components' names,** for example a component on the host named `Probe_TEST`.

Before a release, search for that word in your mod's folder, and again in the package's listing (`UnrealPak <file> -List`, see [Packaging and Release](/packaging)). A test package of ours carried a layer of config patches that was meant to be thrown away; a search for the word would have caught it.

## Keeping tests out of your mod altogether

- **A mod you never package.** Our test level, and the game data it needs, live in a mod of their own that is never packaged.
- **A copy of your mod** for tests that could damage it. The copy holds the same IDs, so select one or the other in the editor, never both. Assets you copy keep pointing at the original mod's assets until you point them at the copy's.
- **Spawning the host by hand.** When you test a feature while another mod is selected, the copy of the HUD widget that would spawn your host does not apply in the editor. Spawn the host from Python instead ([Scripting the editor](/blueprints/editor-scripting#what-python-cannot-do-in-this-editor)).

## Before a release

1. Search for your test word in the mod's folder and remove or move what it finds.
2. Remove test hooks from the host, including components added for tests.
3. Remove config patches and quests that exist only for testing ([Before a release](/packaging/release-checks#5-test-content-is-out)).
4. Change the build number in your stamp.
5. Package, list the package, and search the listing for your test word.
6. Play the packaged mod and find your build stamp in the game's log.

## What was tested

- **Tested in the packaged game:** Print String lines in the unlocked log and none on screen; the line format with the object's name; a build stamp in an agent widget's Construct; a held-item logger that printed only on change; a key event on a host; Execute Console Command with `XSpawnItemNearPlayerBySID`; the failure counter that switched a feature off, and the fix.
- **Suggestions, not tested as drawn:** the change-only graph above, and the key hook with its switch.

## Where this page comes from

Our own Blueprint mods and their test builds, November and December 2026, at game version 2.1.0, read in the packaged game's log after private Workshop uploads. Every kind of test hook listed was in one of our mods at some point, and each was taken out or moved before a release.
