---
title: Where a mod's Blueprint starts
description: The game never runs a mod's Blueprint by itself. How to get one running in every game anyway: a copy of a HUD widget carries a small widget of yours, which spawns a host actor of yours once per world. With the graphs, tested in the packaged game.
order: 500
status: draft
updated: 2026-12-09
game: 2.1.0
---

A Blueprint you make sits in your mod's folder and does nothing until something creates it. The game creates its own classes, the player, the HUD, the weapons, and never yours. So before a mod can run any logic of its own, it needs a way in: one object the game creates anyway, which then creates yours.

This page builds that way in. It is the start of every Blueprint mod we have made, and it works in the packaged game. You will make three things:

- **A host actor**, `BP_MyMod_Host`: one per world, it holds your mod's logic, takes input and keeps your state.
- **An agent widget**, `W_MyMod_Agent`: a widget with nothing to show, whose only job is to spawn the host.
- **A copy of one of the game's HUD widgets** in your mod, with the agent placed inside it. The game builds the HUD in every game, so it builds your copy, so your agent runs.

![A row of four boxes joined by arrows. One, the game's HUD widget W_GameHUD, built for every game, holds two, your copy of W_SystemNotification, kept at the same path in your mod with its property list unchanged. The copy holds three, your widget W_MyMod_Agent, placed inside it and not a variable, which spawns four, your actor BP_MyMod_Host, one per world, holding input, timers and shared state. Under the host hang two component boxes, BPC_MyMod_Inspect and BPC_MyMod_Scan, one component per feature. A bracket under the copy and the agent states the rule for the copy: no new variables, no event graph where the game had none, the agent widget not "Is Variable"; the packaged game reads the copy by position.](/media/blueprints/guide-entry-chain.svg "How a mod's Blueprint gets into the game. The second box is a copy of a game class and must keep its property list; the agent, the host and its components are classes of your own, with no such limit.")

1. **The game's HUD.** `W_GameHUD` is built when a world loads. It holds the HUD's widgets, among them `W_SystemNotification`.
2. **Your copy of one HUD widget.** It sits at the same path in your mod, so the game uses it instead of its own. It must keep the game's property list exactly, which is the one hard rule on this page.
3. **Your agent widget,** placed inside the copy. When the HUD is built, its Construct event runs.
4. **Your host actor,** spawned by the agent. Everything else your mod does starts here. How to split it into features is on [One host, one component per feature](/blueprints/guide-host-and-components).

## What you need first

- A mod, created and selected in the editor ([Getting Started](/getting-started#create-your-first-mod)).
- A level to play in, with ground under the player start ([Testing in play mode](/blueprints/play-mode-testing#before-you-press-play)).
- To have read the warning about copies of the game's widgets on [Interface](/interface#how-a-mod-changes-a-screen). Breaking it crashes the packaged game, and the editor shows nothing wrong.

## Why there is no simpler way in

A mod in the Zone Kit is a Game Feature plugin: the editor keeps one asset in your mod named after it, which registers the mod with the game. That asset holds a list of actions the game performs when the mod goes active. Our mods' assets hold three: one that adds the mod's content, one that mounts the mod's own config folder (`GameLite/ModGameData/<YourMod>`), and one for world content. We looked for an action that would start a Blueprint of ours:

- **Add Components** exists in the kit. In Unreal it adds a component to every actor of a class you name, but only to actors that register themselves with Unreal's component manager, and nothing in the game registers. The register call is open to Blueprints, but that needs a Blueprint of yours running already, which is the problem being solved.
- **World content.** Every mod's asset carries a content bundle, Unreal's way for a plugin to add actors to an existing world. Placing an actor of yours in the world map this way is not tested; see [World and Levels](/world).
- **No action runs code at start-up.** The other action classes in the kit add data, configs or content, not logic. One adds cheats; by our reading it needs a cheat manager, and the game creates none ([Console Commands](/console#what-we-have-tested)).

The game also has a class named `ModWorldSubsystem`, with events a Blueprint implements: `OnInitialized`, `OnWorldBeginPlay`, `OnTick`, `OnSaveDataRequested`, `OnSaveDataLoaded`, and calls `SetDataForSave` and `SetTickEnabled` ([The game's Blueprint functions](/blueprints/native-functions)). Its name and its events read like a starting point made for mods. No Blueprint in the kit extends it, and we have not tried to: whether the game creates a mod's Blueprint of it, and when, is not known. If you try it, put a Print String in each event and read the log.

So the way in that we use, and have tested in the packaged game, is a copy of a widget the game builds anyway.

## Step 1: make the host actor

1. In your mod's folder in the Content Browser, make a folder for it, for example `Host`.
2. Right-click, **Blueprint Class**, pick **Actor**, and name it `BP_MyMod_Host`.
3. Open it and build its BeginPlay as below. Nothing spawns it yet; the agent in step 2 will.

The host needs no mesh and nothing visible. It is spawned at the world origin, which does not matter for an actor that only runs logic.

![A Blueprint graph. Event BeginPlay runs Enable Input, target self, whose Player Controller input comes from Get Player Controller with Player Index 0. Then Set Actor Tick Interval, target self, Tick Interval 0.5. Then Print String with In String "[MyMod.Host] up (build 7)".](/media/blueprints/bp-guide-entry-host-beginplay.svg "The host's start: input, a slower tick, and a line in the log. Tested in the packaged game.")

1. **Enable Input** with the first player controller. Without it, an actor receives no key events and no Enhanced Input action events. Our hosts take their keys this way, in play mode and in the packaged game.
2. **Set Actor Tick Interval** to 0.5 makes Event Tick run twice a second instead of every frame. Our host checks its state on that tick. Work that must happen every frame, such as following the camera, needs a hook of its own; ours runs in a camera modifier the host adds.
3. **Print String** writes a line to the log that says the host is up and which build of your mod it is.

## Step 2: make the agent widget

1. In the same folder, right-click, **User Interface**, **Widget Blueprint**, pick **User Widget**, and name it `W_MyMod_Agent`.
2. Leave its designer tree empty. A widget with nothing in it still runs its Construct event: ours has no root widget at all, and it ran in the packaged game.
3. Open its **Graph** and build the graph below.

![A Blueprint graph. Event Construct runs Get All Actors of Class from Gameplay Statics, whose Actor Class is BP_MyMod_Host. Its Out Actors array goes into a LENGTH node, and the length into Equal (Integer) with B set to 0. The result is the Condition of a Branch. Branch True runs SpawnActor BP My Mod Host, with Class BP_MyMod_Host, Spawn Transform from a Make Transform node, and Collision Handling Override set to Always Spawn, Ignore Collisions.](/media/blueprints/bp-guide-entry-agent-spawns-host.svg "The agent spawns the host, once per world. Tested in the packaged game.")

1. **Event Construct** runs every time the widget is built: when the HUD is built for a world, and again if the game rebuilds it.
2. **Get All Actors of Class**, with your host's class, lists the hosts that already exist in this world.
3. **Length equals 0** means there is none yet. This guard is what keeps the host to one per world: after a quick load in play mode we still had exactly one.
4. **Spawn Actor from Class** (it titles itself SpawnActor and the class's name once you pick the class) makes the host. Its Spawn Transform must be wired; a **Make Transform** with its defaults puts the host at the world origin.
5. **Collision Handling Override** set to **Always Spawn, Ignore Collisions**, so nothing in the world can stop the spawn.

Ours also printed a line to the log after the spawn, so the packaged game's log shows that the agent ran. How to write such lines is on [Logging and test hooks](/packaging/guide-blueprint-logging-and-test-hooks).

## Step 3: copy a HUD widget into your mod

Pick one HUD widget to carry your agent. It has to be built during play, and it is best to pick one that other mods are unlikely to copy. We used two, one per mod:

| Widget | Where | Why it suits |
|---|---|---|
| [`W_SystemNotification`](/interface/hud#w-systemnotification) | `/Game/GameLite/FPS_Game/UIRemaster/HUD/SystemNotification/` | Held by `W_GameHUD`. Its tree is one overlay, `NotificationContainer`, and it has no event graph. |
| [`W_ThreatIndicator`](/interface/hud#w-threatindicator) | `/Game/GameLite/FPS_Game/UIRemaster/HUD/ThreatIndicator/` | Its tree is one overlay, `ThreatsOverlay`. It has an event graph of its own, which the copy keeps as it is. |

1. Select your mod in the mod selector.
2. Find the widget in the Content Browser, right-click it and select **Checkout**. The editor copies it into your mod at the same path ([Getting Started](/getting-started#changing-an-asset-instead)).
3. Open your copy. In the **Palette**, under **User Created**, find `W_MyMod_Agent` and drag it into the root overlay (`NotificationContainer` in `W_SystemNotification`).
4. With the agent selected, look at the top of the **Details** panel and **untick Is Variable**. A widget you drag into a tree is a variable by default, and a variable is a new property on the game's class.
5. Change nothing else: no variables, no graph, no other widget. Compile and save.

> [!WARNING]
> The packaged game reads the copy by the position of each property, against the game's own list. One extra variable, a reparent, an event graph where the game had none, or an agent left as "Is Variable", and the packaged game crashes while it loads, before the main menu for a settings page or as the world loads for a HUD widget. Play mode shows nothing. Our first release of a mod crashed this way, from an agent left as a variable. See [Before a release](/packaging/release-checks#1-copies-of-vanilla-widgets-keep-the-vanilla-property-list).

Everything that is yours goes in your own classes, the agent and the host, which have none of these limits.

## Step 4: restart the editor and test

The game's own widget stays loaded until the editor restarts, so a copy made in this session does not apply yet. Save everything, restart the editor, and select your mod again.

Then test:

1. Make sure your mod is selected, open a level and press **Play**.
2. Open the **Output Log** and search for `[MyMod`. You should see the host's line once.
3. Load a save, or quick-load, and search again: a new world gets a new host, and there is still one at a time.

Things that will catch you out in play mode:

- **Only the selected mod's copies apply.** If your mod is only a dependency of the selected mod, its copy of the HUD widget is not used, and nothing spawns the host. Select the mod that holds the copy, or, to test without switching, spawn the host from Python as described on [Scripting the editor](/blueprints/editor-scripting#what-python-cannot-do-in-this-editor).
- **The pause menu pauses the world.** While it is open the host's timers do not fire (seen in play mode), and its tick stops too, as in any Unreal game. Widgets keep ticking, so a widget is the place for anything that must run in a menu.
- **The editor out of focus pauses play**, so the host looks frozen ([Testing in play mode](/blueprints/play-mode-testing)).

In the packaged game every installed mod's copies apply, whichever mod you selected in the editor. The game's log says `LogModActorReplacementSubsystem: Class replacement loaded successfully` for each copy. Your own lines appear only once the log is unlocked ([Testing in the packaged game](/packaging/testing-in-the-game#the-game-s-log)).

## When several mods do this

- **Use a different HUD widget from other mods where you can.** Two mods that copy the same widget each bring a whole copy; what the game does with two copies of one class we have not tested. Our own mods each copy a different widget for this reason.
- **Never find your host by its name.** The packaged game names spawned actors with a large counting-down number, `BP_MyMod_Host_C_2147479870`, where play mode says `BP_MyMod_Host_C_0`. Find it by class, as the agent does ([Before a release](/packaging/release-checks#2-nothing-is-looked-up-by-an-automatic-name)).

## What was tested

- **Tested in the packaged game:** the agent inside a copy of `W_SystemNotification`, and later of `W_ThreatIndicator`; its Construct with an empty tree; the spawn guard and the spawn; the host's Enable Input, tick and log lines; a host ticking for over a minute with thirteen other Workshop mods installed, and no crash.
- **Tested in play mode:** one host after a quick load; the pause menu stopping the host's timers.
- **Not run:** that Add Components adds nothing because no actor registers.
- **Not tested:** `ModWorldSubsystem`; placing a host through a mod's world content; two mods copying the same HUD widget.

## Where this page comes from

Our own mod work between November and December 2026, at game version 2.1.0: the host was built first as a spike, run in play mode and then in the packaged game from a private Workshop item, and has carried every feature of our framework since. The Game Feature actions were read from our mods' assets in the editor.
