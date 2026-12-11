---
title: Adding a key of your own
description: How a mod gives the player a key that runs its Blueprint, with Unreal's Enhanced Input or by checking a key every frame, how to take a key away from the game while it is needed, and what we learned about the game's key settings page. Tested in the packaged game.
order: 520
status: draft
updated: 2026-12-09
game: 2.1.0
---

This page gives your mod a key: the player presses it, and a Blueprint of yours runs. It shows two ways, both tested in the packaged game. The first uses the same input system as the game, so the key can be changed by the player; the second checks one fixed key every frame, which is quicker to set up and right for keys only you will use while testing.

The graphs live in a host actor, `BP_MyMod_Host`, as built on [Where a mod's Blueprint starts](/blueprints/guide-mod-entry-point). The host must have called **Enable Input** in its BeginPlay, as shown there: without it, an actor receives no key events at all.

## Words first

The game uses Unreal's **Enhanced Input** ([Input](/interface/input) lists every action and binding of the game):

- An **input action** is something the player can do, such as "inspect the weapon". It is an asset, usually named `IA_...`, and it knows nothing about keys.
- An **input mapping context** is an asset, usually named `IMC_...`, that binds keys to actions. The game adds and removes its contexts as the player moves between states: exploring, aiming, in a menu.
- **Priority**: when two contexts bind the same key, the one with the higher priority gets it first, and if its binding **consumes** the key, the other never sees it.

## Choose a key nobody uses

Before anything else, pick a key that no context of the game uses in the state your feature runs in. Look the key up on the [Input](/interface/input) page.

- We gave our weapon inspect the key `I`. In the game, `I` is bound only in the contexts of the contextual menu, the menus and trading, never in `IMC_Exploration`, the context of walking around with a weapon.
- For test keys we used `F7`, `Home`, `End` and `Insert`, which no context of the game binds at all.

## Way 1: an input action and a context of your own

### Make the two assets

1. In your mod's folder, right-click and choose **Input**, then **Input Action**. Name it `IA_MyMod_Inspect`. Open it and set **Value Type** to **Digital (bool)**. Under **Triggers**, add **Pressed**, so the action fires once when the key goes down.
2. Right-click again, **Input**, then **Input Mapping Context**. Name it `IMC_MyMod`. Open it, add a mapping, pick `IA_MyMod_Inspect`, and set its key (`I` in our case).

### Add the context for the player

A context does nothing until it is added to the player's input. Make a function in the host that does it, and call it at the end of BeginPlay:

![A Blueprint function named Add Input Context with a Player input of type Player Controller. The Player goes into Get EnhancedInputLocalPlayerSubsystem. The function runs Add Mapping Context on that subsystem with the Mapping Context IMC_MyMod and a Priority of -100.](/media/interface/bp-ensure-input-context.svg "Adding your mapping context to the player's input. Tested in play mode and in the packaged game.")

1. **The function's input** `Player` is the player controller. Pass **Get Player Controller** with index 0 when you call it.
2. **Get EnhancedInputLocalPlayerSubsystem** is the player's input system, where contexts are added and removed.
3. **Mapping Context**: your `IMC_MyMod`.
4. **Priority** `-100` puts your context below all of the game's, so the game's own bindings win any clash. Your key is still yours as long as nothing of the game binds it.

Our host does a little more, as a precaution. It runs the same function every half second from its Tick: first it asks **Has Mapping Context** whether the context is still there, and adds it only when it is missing, in case the game ever clears the player's input. It also checks the subsystem with **Is Valid** before using it. Whether the game ever removes a mod's context we do not know.

### React to the key

Right-click in the host's EventGraph and type the action's name. The event node it offers runs when the player uses the action:

![A Blueprint graph. The event EnhancedInputAction IA_MyMod_Inspect has the exec outputs Triggered, Started, Ongoing, Canceled and Completed, and an Action Value of type bool. Its Started output runs Toggle on the Inspect component, a BPC_MyMod_Inspect.](/media/interface/bp-input-action-event.svg "The input action's event in the host. Tested in play mode and in the packaged game.")

1. **The action's event** fires only in an actor whose input is enabled, which is what Enable Input in the host's BeginPlay is for.
2. **Started** fires once, when the press begins. Our host used Started for a key that switches something on and off.
3. **Toggle** is a function of the feature's own component (here an inspect feature in `BPC_MyMod_Inspect`). Keep the host small and send the press on.

## Way 2: check a key every frame

For a key that only you will use, the input action can be skipped. Ask the player controller, every frame, whether the key went down in that frame:

![A Blueprint graph. Event Tick runs a Branch. Its Condition comes from Was Input Key Just Pressed with the Key F7, whose Target is the Return Value of Get Player Controller with Player Index 0. On True, the Branch runs Execute Console Command with the Command XSpawnItemNearPlayerBySID GunAK74_ST and the same player controller as the Specific Player.](/media/interface/bp-poll-test-key.svg "A test key checked every frame. Tested in play mode and in the packaged game.")

1. **Event Tick** of an actor that ticks every frame. In Unreal, Was Input Key Just Pressed reports a press only in the frame it happens, so an actor that ticks every half second would miss most presses. Our test keys were checked by an actor of their own that ticked every frame.
2. **Was Input Key Just Pressed** on the player controller, with the key. `F7` is free in every context of the game.
3. **Execute Console Command** is only an example of what the key does: here it drops an AK74 next to the player, the way our test builds handed out test items ([the game's X commands](/console#running-the-game-s-x-commands)).

What this way does not do: the key cannot be changed by the player, and the game still receives it as well. Use it for test keys and remove it before a release.

## Taking a key away from the game

Sometimes a feature needs a key the game already uses, only for a while: our scope zoom wanted the mouse wheel, which switches weapons, but only while aiming. What worked, in play mode:

- A second context of your own that binds the key to an action of yours, added at a **high** priority (we used `100`) when the feature starts and removed with **Remove Mapping Context** when it ends. An input action consumes its keys unless its **Consume Input** box is cleared, so while the context is added, the game's action on that key does not fire.
- **Bind exactly the keys the game binds.** The game binds weapon switching to `MouseScrollUp` and `MouseScrollDown`; a context that bound the wheel as one axis (`MouseWheelAxis`) did not take it away, because only the same key is consumed.
- **Query Keys Mapped To Action** on the subsystem gives the keys the player has bound to one of the game's actions, so your context can follow the player's own choice. It came back empty in the first moments of aiming, so keep a fallback key.

## A key in the game's key settings

The player expects to change keys in **Settings**, **Controls**, **Keyboard**. What we learned trying to put our key there:

- **The game's own list cannot take a row of yours.** The page (`W_KeyboardMappingSettings`, native class `KeyboardMappingSettingsPage`) builds its rows from a data asset of the game, `DA_InputElementsModels`. What the kit's packaging generates for a mod replaces Blueprint classes of the game, not data assets, so a mod has no way to add a row to that list. And even then: in a play mode test where the page did read a list with our row in it, the row showed with the key Escape, and changing it crashed the editor. The page looks each row's key up by name in the game's own mapping context.
- **The game keeps the player's keys** in `%LOCALAPPDATA%\Stalker2\Saved\CustomizeControls.cfg`. Our mod keeps its own key in a save game object of its own (a **SaveGame** Blueprint, written with **Save Game to Slot**).
- **What works, tested in the packaged game:** a row widget of our own added to the end of the list. An agent widget (as on [Where a mod's Blueprint starts](/blueprints/guide-mod-entry-point)) sits in a copy of `W_KeyboardMappingSettings`, beside the list: the list was wrapped in an overlay with the designer's **Wrap With**, which keeps the vanilla list widget as it was, and the agent is the overlay's second child, not a variable. The page empties its list whenever it builds its rows, so the agent adds its row again on Construct and on every Tick. The settings menu pauses the game, so timers do not fire there; a widget's Tick still runs.
- **When the player picks a key**, the mod saves it and writes it into its own mapping context:

![A Blueprint function named Apply Binding with the inputs Key, of type Key, and Player, of type Player Controller. It runs Unmap All Keys From Action on IMC_MyMod for the action IA_MyMod_Inspect, then Map Key on IMC_MyMod for the same action with the Key as To Key, then Request Rebuild Control Mappings on the subsystem that Get EnhancedInputLocalPlayerSubsystem returns for the Player.](/media/interface/bp-apply-saved-key.svg "Writing the player's key into your mapping context. Tested in play mode and in the packaged game.")

1. **Unmap All Keys From Action** removes every key your context binds to the action.
2. **Map Key** binds the player's key. Our function maps a second key the same way when the player has set one, and skips a key that is not set (**Is Valid** on the key).
3. **Request Rebuild Control Mappings** makes the player's input pick up the changed context. Our host calls this function before it adds the context, and the settings row calls it whenever the player picks a key.

Limits of our row: it listens for keyboard keys only, so mouse buttons cannot be bound to it; its label is English text typed into the widget, not a text key; and there is no gamepad binding. The game's own weapon slot keys have no gamepad binding either.

## What was tested

- **Packaged game, 23 November 2026**: the inspect key from our own settings row. The log showed the context added at priority -100, the inspect starting and stopping on the key, and the row placed at the end of the keyboard list (117 entries).
- **Packaged game, 30 November 2026**: four test keys checked every frame (`F7`, `Home`, `End`, `Insert`); `F7` dropped its items 10 times in 10 presses.
- **Packaged game, 17 November 2026**: a plain key event (`Home`) in a host with Enable Input fired.
- **Play mode, 16 to 18 November 2026**: taking the mouse wheel away from weapon switching while aiming, and following the player's key for the game's alternative aim.
- **Not tested**: gamepads.

## Where this page comes from

Our own mods, built and tested between 16 and 30 November 2026 in the editor's play mode and in the packaged game. The game's bindings were read from the kit's input assets on 22 November 2026. The graphs use example names (`IA_MyMod_Inspect`, `IMC_MyMod`, `BPC_MyMod_Inspect`).
