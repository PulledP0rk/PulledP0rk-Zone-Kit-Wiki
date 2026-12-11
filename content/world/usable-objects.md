---
title: Making an object the player can use
description: A Blueprint actor of your own that shows the game's interact prompt and runs your graph when the player presses the interact key. The hidden box the game looks for, the prompt's text, the event, and a key check of your own for when the event is not enough.
order: 500
status: draft
updated: 2026-12-09
game: 2.1.0
---

This guide builds an object the player can walk up to and use. When the player looks at it from close by, the game shows its own prompt (the word "Use" and the interact key, `F` on a keyboard), and pressing the key runs a graph of yours. It is the same prompt the game shows for its own doors, so the object feels like part of the game.

We built this for a workbench in our own mod work and tested it in the editor's play mode. Each part below says what was tested and what was not.

## What you need first

- **A mod of your own**, selected in the editor. [Getting Started](/getting-started) shows how.
- **A level to test in.** A level of your own is easiest; [Making a level of your own](/world#making-a-level-of-your-own) lists what one needs.
- **A Blueprint class.** In the Content Browser, inside your mod's folder, right-click, choose **Blueprint Class**, pick **Actor** as the parent, and name it, for example `BP_MyMod_Switch`. An **actor** is anything that can be placed in a level. A **component** is a part of an actor: a model, a box, a light, or a piece of behaviour.

## How the game finds things to use

![Two parts. The top row is four steps on a line: the player looks, which is a query on the collision channel InteractiveActor; a volume answers, because only the game's own collision presets block that channel; the prompt shows, with its text and distances taken from the Interact component; the key is pressed, and On Interacted Event runs your graph. The bottom row is the component tree of BP_MyMod_Switch: DefaultSceneRoot, whose place is the interact point; under it Mesh, what the player sees, and InteractVolume, a hidden box with the preset InteractiveActorNotBlockPlayer; and beside them Interact, the game's SingleClickComponent with the prompt text, the distances and the event.](/media/world/usable-object-anatomy.svg "What the game needs to offer your object, and the four components that give it. Tested in play mode.")

The game does not find an object by its interaction component. It looks for something that blocks one collision channel of its own; an actor with an interaction component and nothing of that kind was never offered to the player in our tests.

- **The channel is called `InteractiveActor`.** A **collision channel** is a named kind of trace: when the game "looks" along a channel, only things set to block that channel are hit. The kit's `DefaultEngine.ini` defines `InteractiveActor` as one of the game's own channels, and every object ignores it unless told otherwise.
- **Unreal's usual presets do not block it.** A **collision preset** is a named set of answers to every channel. `BlockAll` and `BlockAllDynamic` leave `InteractiveActor` at "ignore", so a mesh with either is never found. The game's own presets that block it are `Items`, `Doors`, `Artifact`, `Pawn`, the ragdoll presets, `InteractiveActorBlockPlayer`, `InteractiveActorNotBlockPlayer` and `InteractionBackTrace`.
- **The game's own pattern** for a place to use with nothing to see is `BP_PlayerContextualAction` (sitting down at a campfire): a hidden cube, `/Game/OLD_Stalker/Meshes/GamedataObjects/game_designers/cube`, with the preset `InteractiveActorNotBlockPlayer`. That preset only answers the interaction channel, so the player walks straight through the box.

Tested in play mode: our first actor had the interaction component, among the workbench's ordinary models, and showed no prompt at all. With a hidden box of that kind added, the prompt showed and the key worked.

Two older Blueprints of the kit, `BP_InteractableDoor` and `BP_Stalker2SimpleLever` under `/Game/GameLite/Blueprints/Interactable/`, wire the same event in their graphs but give their meshes `BlockAll` in their defaults; by the rule above, such a mesh alone is not found. `BP_InteractableDoor` is still placed six times in the game's quest levels, and we have not looked at how those copies are set up. Do not take either as a model without checking.

## Step 1: the components

Open `BP_MyMod_Switch` and add these, as in the lower half of the figure:

1. **A mesh** for what the player sees. Add a **Static Mesh** component, name it `Mesh` and pick a model. Its collision does not matter for the prompt.
2. **The box the game looks for.** Add another **Static Mesh** component and name it `InteractVolume`. Set its mesh to the designers' cube `/Game/OLD_Stalker/Meshes/GamedataObjects/game_designers/cube`, which is 100 cm on each side with its pivot in the middle of its bottom face. In **Details**, under **Collision**, set **Collision Presets** to `InteractiveActorNotBlockPlayer`, and under **Rendering** tick **Hidden in Game**. Scale it to cover the part of the object the player should be able to look at. Ours covers a whole workbench top: 162 by 95 by 65 cm.
3. **The game's interaction component.** Add a `SingleClickComponent` and name it `Interact`. It is the game's own class for "press once to use". We added ours from Python, so we have not seen how the **Add** menu lists it; search the menu for "Single Click".

Then mind where things are:

- **The interact point is the actor's origin**, moved by the component's `Offset`. Put the origin in free air where the player's eye should land, not inside a mesh. Ours sits 16 cm over the workbench top. The game also has a preset named `InteractionBackTrace`, which suggests it checks the line from the point back to the player; that is a reading of the name, not something we tested.
- **The distances** come from the component. Its defaults, read from the class: `MinInteractionRadius` 50 and `MaxInteractionRadius` 200 (centimetres), `InteractionHeight` 70, `bShowInteractionDot` true. The component also has a Blueprint function, **Set Interaction Distance** (Min Distance, Max Distance), which we have not used.
- **Each placed copy gets an ID of its own.** The component is one of the game's ID-carrying components, and a copy placed in a level received its `Guid` by itself.

> [!WARNING]
> When we changed the collision preset on the Blueprint from Python, a copy already placed in the level kept its old preset. After changing a component in the Blueprint, check the placed copy's **Details** too.

## Step 2: the prompt's text

The prompt's text is a key into the game's text table, held in the component's `InteractionData`, field `InteractableTextToolAction`. The game's own door uses `sid_misc_inv_hint_use`, which shows "Use"; its buttons use `hint_pressbutton`.

The game looks the key up by one rule, tested in play mode:

- **A key that starts with `sid_misc_`** is looked up as it is.
- **Any other key** gets `sid_misc_` put in front of it. Our first key, `sid_` followed by a name of ours, was shown raw on screen as `sid_misc_sid_...`, and in that test the key press did nothing.

So name a text of your own `sid_misc_mymod_use_switch`, add it to your mod's text asset ([Text in a mod](/interface/localization#text-in-a-mod)), and run **Tools > Refresh Mod TextTool**. After that our own label showed in play.

Python does not see the field directly. This sets it on the Blueprint's component; set it on each placed copy the same way, because a placed copy kept its own value for us:

```python
data = component.get_editor_property('interaction_data')
data.import_text('(InteractableTextToolAction="sid_misc_inv_hint_use")')
component.set_editor_property('interaction_data', data)
```

We have not checked how the **Details** panel shows this field.

## Step 3: react to the key

The component has an event that fires when the player uses the object: **On Interacted Event**. It has no parameters. Bind your own event to it when play begins.

![A Blueprint graph. Event BeginPlay runs Bind Event to On Interacted Event. Its Target is the Interact variable, a Single Click Component, and its Event input is wired from the delegate pin of a custom event named OnUsed. OnUsed runs Print String with the text The switch was used.](/media/world/bp-interact-bind.svg "Binding your own event to the game's interaction. Tested in play mode: the game's prompt showed on our own actor and the event fired.")

1. **Target**: the `Interact` component. Drag it from the **Components** list into the graph.
2. **Event**: the small square delegate pin of your custom event. Create the custom event first (right-click, **Add Custom Event**), then drag from its delegate pin to **Event**.
3. **What happens on use.** Here a **Print String**, so you can see the press in the log. Put your object's own work after `OnUsed`.

Instead of binding, you can select the `Interact` component and press the **+** next to **On Interacted Event** under **Events** in its **Details**. The game's own Blueprints do it that way (their sheets list "OnInteractedEvent of SingleClick"). Both use the same event. Ours binds at `BeginPlay` because our graphs are pasted in from text, and a pasted component event turns into a plain custom event.

The component has two more events, read from its class: **On End Interacted Event** and **On Notify Interact Event**. The first is used on [Items, stashes and containers](/world/items-and-containers#noticing-when-a-stash-is-opened).

What we saw in play mode: the event arrives about a quarter of a second after the key goes down, and it still fired while the camera was looking through another camera of ours.

## When the event is not enough: a key check of your own

In our later tests the event became unreliable. We sent real key presses to the editor and watched the player's input: every press reached the player, but the event fired for only some of them, always half a second after the press when it did. We found no pattern in how long the key was held, the time since the last use, or what the player held, and the game logged nothing about the presses it dropped.

So our workbench now checks the key itself, every frame, and keeps the game's event only for the prompt. The game's interact key can be rebound by the player, so the check asks the game which keys are bound to its interact action instead of assuming `F`.

![A Blueprint graph. Get Player Controller with Player Index 0 feeds Get EnhancedInputLocalPlayerSubsystem. Its Return Value is the Target of Query Keys Mapped To Action, whose Action is IA_Interact. That node's Return Value, a Key array, is wired into Set Keys, which Event BeginPlay runs.](/media/world/bp-interact-keys.svg "Asking the game which keys the player uses for interact. Tested in play mode as part of our workbench, which asks again every two seconds.")

1. **The Enhanced Input subsystem** of the player. Enhanced Input is how the game maps keys to actions; this node gives you its per-player part.
2. **Query Keys Mapped To Action** with `IA_Interact`, the game's interact action (`/Game/_Stalker_2/data/input/InputActions/Delayable/IA_Interact`). It returns the keys bound to it; the game's own mapping binds `F` and a gamepad button.
3. **Store them** in a variable of type **Key**, made an array (`Keys`). Our component repeats this every two seconds, so a key the player rebinds during play is followed.

![A Blueprint graph. Event Tick runs For Each Loop over the Keys array. Get Player Controller feeds the Target of Was Input Key Just Pressed, whose Key comes from the loop's Array Element. Its Return Value is the Condition of a Branch that the Loop Body runs. A note under the Branch reads True: call OnUsed.](/media/world/bp-interact-check.svg "The check every frame, shortened from our tested component: ours first tests that the player is at the object (distance and angle, described below). Tested in play mode.")

1. **The keys** stored at the start.
2. **Was Input Key Just Pressed** asks the player controller whether that key went down in this frame. It is true for one frame only, which is why this runs in **Event Tick**.
3. **True**: the player pressed the interact key in this frame. Call `OnUsed`.

Before the loop, our component tests that the player is at the object, with a **Branch** on a function of its own:

- **Near**: the distance from the player's camera (**Get Player Camera Manager**, then **Get Camera Location**) to the middle of `InteractVolume` is under 220 cm.
- **Looking at it**: the camera's forward direction (**Get Camera Rotation**, then **Get Forward Vector**) and the direction to the box differ by less than 45 degrees. In vector terms, their **Dot Product** is greater than the cosine of 45 degrees. We first allowed 30 degrees, and every press that then missed was between 30 and 41 degrees off.

Tested in play mode: of eight presses we sent, all eight worked (four in, four out), each in the frame of the press. By hand, about nine presses in ten worked, before the angle was widened to 45 degrees. A test after widening it is not on record.

## Things that went wrong

- **Switching the interaction off and on.** We called **Set Interaction Active** on the component, off while our own view was open and on again afterwards. With that in place, later presses of the interact key were ignored, and the game hid our menu's mouse pointer one to three frames after we had shown it. We stopped switching it. To hide the prompt while your own screen is open, hide the game's prompt widgets instead: we set `W_InteractView` and `W_InteractViewDots` to opacity 0. (The pointer still disappeared now and then afterwards, so our menu turns it back on every frame.)
- **Moving a placed interactable during play.** Its interaction broke: it stays registered where the object was when it was spawned. Put the object where it will stay.

## What was tested

- **In play mode:** the prompt on our own actor only after the hidden box was added; the prompt text rule; the bound event, a quarter of a second after the key; the event later firing for only some presses; the key check of our own; the two things that went wrong.
- **Not tested:** the older door and lever Blueprints of the kit, **Set Interaction Distance**, the **Details** panel view of the prompt text, and anything in the packaged game.

## Where this page comes from

Our own work on a workbench for a mod, 3 to 7 December 2026, in a test level of our own, in the editor's play mode. The channel, the presets and `BP_PlayerContextualAction` were read from the kit's config and assets; the component's defaults from an export of its class; the delegates and functions from the kit's list of Blueprint functions. The sheets of the Blueprints named here are on [Interactive objects](/blueprints/interactive-objects).
