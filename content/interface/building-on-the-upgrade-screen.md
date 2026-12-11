---
title: Building on the upgrade screen
description: What the technician's upgrade screen gives a Blueprint, where a mod's own widget goes on it, how that widget finds the screen it sits on, how to take the mouse for a drag, and which of the screen's panels accept new widgets. Tested in play mode and in the packaged game.
order: 540
status: draft
updated: 2026-12-09
game: 2.1.0
---

The upgrade screen is where a technician fits upgrades to a weapon or a suit. Our upgrade screen mod replaces the flat weapon picture there with a live 3D view the player can turn with the mouse, and adds a labelled button beside the attachment slots. This page is what we learned building it: what the screen hands a Blueprint, where your own widget has to go, and the graphs that make it work. How the screen itself works (sections, dots, upgrade states) is on [The upgrade screen](/interface/upgrade-screen-guide), and every widget of it is on [Upgrade screen widgets](/interface/upgrade-screen).

## What the screen gives a Blueprint

Very little, and it is worth knowing before you plan anything:

- **Two events, and they are not about the weapon.** The native class of the screen calls `DrawAttaches(Texture2D, index)` and `ClearAttaches()` on `W_UpgradeMenuNew`, which hands them to `W_Attaches`. Those are the pictures of the artifact quick slots.
- **The weapon's picture is filled by native code.** The native class of `W_LayeredImage` (the `UpgradedItemIcon` of the menu) puts the body in `MainImage` and makes a new layer widget in `LowPrioOverlay` or `HighPrioOverlay` for each part. Every time a part changes or another item is chosen, all the layers are made again as new widgets. The old ones stay alive with no parent, so count only layers that have one.
- **Nothing tells the Blueprint that the picture changed.** `W_LayeredImage`'s own graph has only the three greyed-out events the editor adds to every widget. A Blueprint that follows the picture has to look at the layers on every tick.
- **Nothing gives the item.** No class a Blueprint can reach hands over the item on the screen, its ID or its parts. What a Blueprint can read are the textures of the picture's layers, the same way as in the inventory: [Moving a part's picture layer](/interface/moving-picture-layers). Our mod recognises the weapon by those textures.

The screen is built only at a technician (the PDA shows the same tree when it shows an item's upgrades). To test it in play mode you need a technician to talk to, which means the open world; our small test level cannot spawn one.

## Where your widget goes

Your logic goes in a widget of your own, placed in a copy of `W_LayeredImage`, the widget that draws the weapon's picture. This is the pattern of [Where a mod's Blueprint starts](/blueprints/guide-mod-entry-point), with the same rule: the copy must keep the vanilla property list exactly.

1. Make your widget, for example `W_MyMod_UpgradeAgent` (a **User Widget**).
2. Copy `/Game/GameLite/FPS_Game/UIRemaster/PDA/Upgrade/W_LayeredImage` into your mod at the same path (Checkout).
3. In the copy, add your widget as the last child of `ItemAndAttachesOverlay`, so it is drawn over the picture, and **untick Is Variable**.
4. Add nothing to the copy's graph. Vanilla `W_LayeredImage` has no graph of its own, and adding one adds a hidden property. Our first build of this mod put its logic in the copy's graph, with new variables, and the packaged game crashed as the world loaded. The rebuilt mod keeps every node in its own widgets and is published and working.

## Finding the screen from your widget

Your widget sits inside the picture, but it needs the picture itself and the menu around it. A Blueprint can go up the tree, never down. Two steps up from any widget is the widget whose tree it is in:

![A Blueprint graph in the agent widget. Event Tick runs Cast To Widget. The Object comes from Get Outer Object of Get Outer Object of Self. The cast's As Widget is the Target of Set Visibility, whose In Visibility is Not Hit-Testable (Self Only).](/media/interface/bp-upgrade-agent-tick.svg "From the agent to the picture it sits in, made able to pass the mouse on. Tested in play mode and in the packaged game.")

1. **Get Outer Object** of your widget is the widget tree it was placed in.
2. **Get Outer Object** of that tree is the widget that owns the tree: your copy of `W_LayeredImage`, as the menu shows it.
3. **Cast To Widget** gives it a type that has the widget nodes.
4. **Set Visibility** to **Not Hit-Testable (Self Only)**. The menu has the picture **Not Hit-Testable (Self & All Children)**, which means the mouse goes through it and through everything inside it, your widget included. With "Self Only", the picture still ignores the mouse, and your widget can receive it. We set it on every tick, so it holds whatever the menu does.

From the picture, **Get Parent** goes on up the menu: its parent is `CanvasPanel_0`, and that one's parent is `Overlay_5`. The menu insets `CanvasPanel_0` in `Overlay_5` with a padding (left 400, top 45, bottom 160) that leaves room for the item's name and stats; our 3D view sets that padding to zero while it shows a weapon, and puts it back afterwards.

## Taking the mouse for a drag

Turning our 3D view with the mouse needed one more step. A press of the left button that no widget handles goes to the game's own viewport, which takes the mouse, and your widget never sees the drag that follows. Override two functions in your widget (**My Blueprint**, **Functions**, **Override**):

![The On Mouse Button Down function of the agent widget. Get Effecting Button of the Mouse Event is compared with Left Mouse Button by Equal (Key), and the result is the Condition of a Branch. On True, a Return Node returns Capture Mouse, which takes the Reply from Handled and has self as the Capturing Widget.](/media/interface/bp-upgrade-mouse-down.svg "Keeping the press: handle it and capture the mouse. Tested in play mode. The False path, returning Unhandled, is left out of the drawing.")

1. **Equal (Key)** against **Left Mouse Button**: only the press you want to use. Ours also accepted the middle button, and only while the view showed a weapon.
2. **Capture Mouse** on a **Handled** reply keeps the press and sends every mouse event to your widget until the capture is released, even when the pointer leaves it. On **False**, return **Unhandled** from a second Return Node, so the upgrade tiles and everything else still get their clicks.

![The On Mouse Button Up function of the agent widget. Has Mouse Capture on self is the Condition of a Branch. On True, a Return Node returns Release Mouse Capture, which takes the Reply from Handled.](/media/interface/bp-upgrade-mouse-up.svg "Letting go of the mouse. Tested in play mode. The False path, returning Unhandled, is left out of the drawing.")

1. **Has Mouse Capture**: only release what you captured.
2. **Release Mouse Capture** on a **Handled** reply. On False, return **Unhandled** as above.

With both in place, the widget's **On Mouse Move** override receives the drag. Ours reads **Get Cursor Delta** from the Mouse Event and turns the view by it, and its **On Mouse Wheel** zooms. The upgrade tiles kept working.

## Adding widgets to the menu while it runs

Our labelled button first moved itself into one of the menu's boxes at run time, and was never drawn. What we found, in play mode:

- **The menu's box panels do not draw a child added at run time.** `HorizontalBox_0`, `HorizontalBox_1`, `HorizontalBox_3`, `VerticalBox_5` and `ArtifactsSlots` of `W_UpgradeMenuNew` accept the child, but it never appears and never ticks.
- **Overlays and canvases do.** `Overlay_5`, `CanvasPanel_0` and `CanvasPanel` take a child at run time and draw it. Our button moves itself into `CanvasPanel_0` with **Add Child to Canvas** and places itself on every tick next to the attachment slots, from their geometry.
- **To hide a widget that must keep ticking**, set its render opacity to 0 and make it not hit-testable. A collapsed widget stops ticking.
- **Labels in the game's own text widget** (`W_Text`) need **Set Text** at run time; the designer text is not drawn. See [Showing a message to the player](/interface/showing-messages#the-game-s-own-text-widget).

## What was tested

- **Play mode, 13 to 16 November 2026**, at a technician in the open world: the agent finding its picture, the mouse capture and the drag, the button's placement, and the box panels that refused a child.
- **Packaged game, 16 November 2026**: the rebuilt mod, with no nodes in its copies, ran without a crash, its 3D view and its button worked, and it was published. The build before it, with logic in the copy's graph, crashed the game as the world loaded. We have no separate note of the drag being checked in the packaged game; it was checked in play mode.
- **Not tested**: two installed mods that both copy `W_LayeredImage`.

## Where this page comes from

Our own upgrade screen mod, built between 13 and 16 November 2026 and tested in play mode and in the packaged game. What the screen hands a Blueprint was checked in the editor and in play mode. The graphs are redrawn from the mod with example names (`W_MyMod_UpgradeAgent`).
