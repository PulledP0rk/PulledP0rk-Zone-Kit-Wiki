---
title: One host, one component per feature
description: How to structure a mod's Blueprints so they stay easy to find, change and test: a host actor that owns the order of things, input and shared state, and one Actor Component per feature. With the graphs, tested in play mode and the packaged game.
order: 510
status: draft
updated: 2026-12-09
game: 2.1.0
---

A mod's logic grows. The first version of our sights feature lived in one graph of almost nine hundred nodes, and every change meant finding the right corner of it; the editor slowed down with it open. We split it the way code is split into classes and functions, and every feature we have built since starts out that way. This page is that structure.

You will need the host actor from [Where a mod's Blueprint starts](/blueprints/guide-mod-entry-point): an actor of yours, spawned once per world. It becomes the centre of your mod.

## The shape

![A diagram. At the top, the host actor BP_MyMod_Host, spawned once per world; its event graph keeps the order: BeginPlay, Tick, input events, then each feature's turn. Inside it, a dashed box: shared state, Pawn, Held Item, Aiming. From the host a line branches down, labelled "calls their functions", to three component boxes: BPC_MyMod_Scan, which finds what the player holds and writes it to the host; BPC_MyMod_Inspect, which plays the inspect animation and reads the host's state; BPC_MyMod_Zoom, which changes the zoom and reads the host's state. Between neighbouring components a dashed line is crossed out. The note under them: components never call each other; each one reads and writes the host's shared state through a Host variable, and the host decides when each one runs.](/media/blueprints/guide-host-components.svg "The host and its feature components. The names are examples.")

1. **The host** owns three things: when things happen (its BeginPlay, Tick and input events), the input itself, and the state several features share, such as the player character and what the player holds.
2. **One component per feature.** A feature is something you could describe in one sentence and switch off on its own: finding the held weapon's parts, playing an inspect animation, zooming a scope. Each is an Actor Component Blueprint, `BPC_MyMod_<Feature>`.
3. **Components never call each other.** A component reads and writes the host's shared state and is called by the host. When one feature needs to react to another, it reacts to the state the other wrote on the host.

The rules we hold ourselves to:

- **Split by feature, not by size.** There is no node budget: one of our components has almost three hundred nodes, and one of our Blueprints about twenty. Split when one graph mixes two features and gets confusing; merge back a split that only adds plumbing.
- **Inside a component, use functions.** A step with a name of its own, or a step used twice, becomes a function with inputs and outputs, so the event graph reads as a short list of named steps. The event graph keeps what cannot go in a function: the order of things, and latent nodes such as Delay.
- **Shared state has one writer.** Each variable on the host is written by the host or by one component, and read by any.
- **Not everything runs every frame.** Our scan of the held weapon's parts runs four times a second and once more when the player starts aiming; only what follows the camera runs every frame.

## Step 1: make the components

1. In your mod, right-click, **Blueprint Class**, pick **Actor Component**, and name it `BPC_MyMod_Inspect`.
2. Give it the functions its feature needs. For an inspect feature, ours has `Toggle` (start or stop), `Stop` and `Resolve` (find the animations for the held weapon), and a Tick that watches for anything that should end the inspect.
3. Open `BP_MyMod_Host`. In its **Components** panel, select **Add**, find `BPC_MyMod_Inspect`, and name the new component `Inspect`.

Adding the components in the Components panel, rather than with Add Component by Class while the game runs, puts them in front of you in the editor, and the host can call each one by its variable. Our sights director started with run-time adding in its plan and moved to the panel before the first build for these reasons.

> [!WARNING]
> Never change a Blueprint's components or defaults while play runs. The live host is rebuilt and loses what it held at run time; ours lost a variable and every key press afterwards failed. Stop play, change, and press Play again ([Scripting the editor](/blueprints/editor-scripting#calls-that-crash-the-editor)).

## Step 2: the host forwards input to the feature

The host holds the input. Its BeginPlay calls Enable Input (shown on [Where a mod's Blueprint starts](/blueprints/guide-mod-entry-point#step-1-make-the-host-actor)), and its input events pass each key to the feature that owns it.

![A Blueprint graph. The Enhanced Input action event EnhancedInputAction IA_MyMod_Inspect has execution outputs Triggered, Started, Ongoing, Canceled and Completed, and a bool Action Value. Its Started output runs Toggle, a function of BPC My Mod Inspect, whose Target comes from the Inspect component variable.](/media/blueprints/bp-guide-host-input-to-component.svg "A key press on the host runs the feature's function. Tested in the packaged game.")

1. **Started** fires once per press. Depending on the triggers set on the input action, Triggered can fire on every frame the key is held, which is not what a toggle wants.
2. **The component's variable**, `Inspect`, dragged in from the Components panel.
3. **The feature's own function.** The host does not know how an inspect works; it only says when.

For the action event to fire, the player's input subsystem must be using a mapping context that holds your input action. Our host adds its own context with **Add Mapping Context** at priority -100, the lowest, so a key the game also uses stays the game's. It checks on its twice-a-second tick with **Has Mapping Context** and adds it again if it has gone, in case the game ever clears the player's mappings. Both nodes are on the **Enhanced Input Local Player Subsystem**, which you get from the player controller. The log line our host prints when it adds the context is in the packaged game's log. Which keys a mod can bind, and how the game's own key settings work, is on [Input](/interface/input).

## Step 3: a component finds its host

A component needs the host to read the shared state, so it keeps the host in a variable of its own, `Host`, of the host's class. There are two ways to fill it, and our host uses both:

- **The host hands itself over.** In its BeginPlay, after Enable Input, the host sets each component's `Host` variable to itself (a **Set Host** node with the component as its target and a **Self** node as the value).
- **The component looks for it.** A component that may run before that, like our scan, checks its variable first and finds the host itself when it is empty. That is the graph below.

![A Blueprint graph inside a component's function named Frame. A Branch checks Is Valid on the Host variable. Its True output is labelled "carry on". Its False output runs Cast To BP_MyMod_Host, whose Object comes from Get Owner with target self. The cast's As BP My Mod Host output is stored by Set Host.](/media/blueprints/bp-guide-host-component-finds-host.svg "A component finds its host on its first frame and keeps it. Tested in play mode.")

1. **Is Valid** on the component's own `Host` variable. After the first frame it is set, and the function carries on.
2. **Get Owner** gives the actor the component belongs to: the host.
3. **Cast To BP_MyMod_Host** turns that actor into your host's class, so its variables and functions can be reached.
4. **Set Host** keeps it for every later frame.

Our scan does this at the top of the function the host calls each frame (`Frame`), so it works whatever order things start in. After that, a component reads what it needs by dragging from a **Host** node and picking the host's variables, such as `Pawn` or `Held Item`.

## Pitfalls we met

- **A pure node runs again every time its value is used.** Between two uses its answer can change. Our bench menu stayed empty because a pure Get Parent was asked again after the step that removed the parent. Keep such a value in a local variable before the step that changes it.
- **Only one place decides the order.** When two components each tick on their own, Unreal does not promise which runs first. If the order matters, let the host's Tick call each component's `Frame` function in the order you want, as ours does.
- **Features meet other mods' content.** A component that looks at weapons sees weapons from other mods too. Work from patterns the content shows (a rig with geometry, a socket name), never from another mod's item IDs or asset paths.

## What was tested

- **Tested in the packaged game:** a host with a feature component; the host's input event calling the component's `Toggle`; the host adding its mapping context at priority -100.
- **Tested in play mode:** five feature components on one host, the host setting each one's `Host` variable in its BeginPlay and calling their `Frame` functions in a fixed order every frame, and the scan component finding the host itself through Get Owner and a cast; the pure-node trap and the rebuilt-while-playing trap.

## Where this page comes from

Our own Blueprint mods, November and December 2026, at game version 2.1.0: a sights system rebuilt from one graph into a host and five components, checked against its old behaviour in play mode; an inspect feature on the same pattern, checked in the packaged game; and a gunsmith bench built that way from its first version.
