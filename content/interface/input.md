---
title: Input
description: Every input action of the game and every key and button bound to it by default, in all 49 mapping contexts, with their triggers and modifiers, and what we learned about adding input in a mod.
order: 110
status: draft
updated: 2026-12-09
game: 2.1.0
---

The game uses Unreal's Enhanced Input. An **input action** is something the player can do (jump, aim, open the PDA); a **mapping context** binds keys and buttons to actions, and the game adds and removes contexts as the player moves between states (exploring, aiming, driving the PDA, in a dialog). This page lists all 409 actions and every binding of the 49 contexts, read from the kit's assets in `/Game/_Stalker_2/data/input`.

How to read the tables:

- **Value** is what the action carries: `Boolean` for a press, `Axis1D` for one axis (a trigger, a scroll), `Axis2D` for two (mouse movement, a stick).
- **A trigger** decides when an action fires: `InputTriggerPressed` once on press, `InputTriggerDown` every frame it is held, `InputTriggerReleased` on release, `InputTriggerTap` and `InputTriggerHold` by duration. Triggers whose names do not start with `InputTrigger` are the game's own (`InputTriggerHoldWithActivationDelay`, for one). A trigger on a binding replaces the action's own for that key.
- **A modifier** changes the value before the action gets it: `InputModifierNegate` turns a key into the negative half of an axis, `InputModifierSwizzleAxis` moves a value to the other axis, dead zones and scales shape a stick.
- **Default keys** lists every key bound to the action, with the context that binds it. Which keys the player has rebound is not in the kit.

## Every input action

```kit input actions
```

## Every binding, by mapping context

```kit input contexts
```

## Adding input in a mod

What we learned while adding a key in a mod, in the editor's play mode and in the packaged game:

- **The weapon slot keys are actions of their own.** `IA_MainHandEquipKnife`, `...Pistol`, `...PrimaryWeapon`, `...SecondaryWeapon`, `...Grenade`, `...Bolt`, `...Detector` and `...Binoculars` are keys One to Eight in `IMC_Exploration`, all `InputTriggerPressed`, and they have no gamepad binding.
- **The game already tells a tap from a hold on one key**: Z is `IA_QuickSlot1` as a tap (`InputTriggerTap`) and `IA_QuickSlot2` as a hold (`InputTriggerHoldWithActivationDelay`).
- **A Blueprint can run the game's console commands**, the `X…` cheats included, with `ExecuteConsoleCommand`. In the packaged game, `XSpawnItemNearPlayerBySID <SID>` run this way dropped the item next to the player every time. That is how a mod's Blueprint can give the player an item.

## Dead zones and triggers of the gamepad

The stick dead zones and the adaptive triggers of the DualSense are data assets; every value they set:

```kit table DT_DeadZoneConfigs
```

```kit assets S2DeadZoneTriggersDataAsset, GSCAdaptiveTriggersDataAsset, GSCLightBarDataAsset, ForceFeedbackDataAsset, AimAssistTargetDataAsset
```

## Where this page comes from

```kit source
```

The section on adding input comes from our own work: the bindings were read in the editor on 22 November 2026, and the console route was proven in the packaged game on 30 November 2026.
