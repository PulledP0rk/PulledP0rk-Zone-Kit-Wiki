---
title: Moving a part's picture layer
description: How a mod finds the layers of an item's picture while the inventory is open, reads which texture each layer shows, and moves a layer, so that a part's picture can follow a part that moves on the weapon. Tested in play mode; the reading is proven in the packaged game.
order: 530
status: draft
updated: 2026-12-09
game: 2.1.0
---

A weapon's picture in the inventory is its body with one picture layer laid over it for each part fitted ([How item pictures are drawn](/interface/item-pictures)). The game draws one fixed picture per part per weapon, and it never looks at the rest of the weapon. That is a problem for a part that sits in different places: on our SA58 a suppressor goes on the end of the barrel, the barrel comes in three lengths, and the suppressor's one picture is drawn at the end of the longest barrel whatever is fitted.

This page builds the Blueprint that fixes it while the game runs: it finds every picture layer on the screen, reads which texture each one shows, and moves the suppressor's layer by the right amount when the short barrel's layer is in the same picture. The same steps work for anything you want to do to item pictures.

It assumes a host actor with one component per feature, as on [Where a mod's Blueprint starts](/blueprints/guide-mod-entry-point). Here the feature is a component, `BPC_MyMod_PictureFollow`, on that host.

## How a picture is put together

What the graphs below rely on, checked in play mode:

- **Every layer is a widget of its own**, a `W_Image` (native class `ImageWidget`). In the inventory grid, the equipment slots, the trade screen and the quick item wheel, the layers sit in a panel named `AttachesOverlay` inside the item's slot. On the upgrade screen they sit in `LowPrioOverlay` and `HighPrioOverlay`.
- **The texture is not on the widget's brush.** The layer's brush only holds the base material `MI_ItemIcon`. The picture is the texture parameter `Icon` of a dynamic material on the image inside the layer, a widget named `ImageObj`, and a Blueprint has no node that goes down into a widget's own tree to reach it.
- **Layers exist only while the inventory is open, and they are reused.** A layer widget that showed one part shows another one the next time the picture is built, and keeps whatever you changed on it.
- **A layer is laid out at half its texture's size.** A 908 x 258 texture asks for 454 x 129, and the scale box around the picture scales the whole stack after that.

## Step 1: run the component often, also while paused

In the component's **Event BeginPlay**, call **Set Component Tick Interval** with `0.05` (twenty times a second) and **Set Tickable When Paused** with **Tickable When Paused** ticked, so the component also runs while a menu has paused the game. Its **Event Tick** calls the function `Scan` below. No event tells a Blueprint that a picture was rebuilt, so the component looks every time.

## Step 2: find the picture layers

![A Blueprint function named Scan. It runs Get All Widgets Of Class with the Widget Class Image Widget and Top Level Only false. Its Found Widgets array goes into a For Each Loop. The Loop Body runs a Branch whose Condition comes from Is Picture Layer, given the Array Element. On True, the Branch runs Update Layer with the Array Element as its Layer.](/media/interface/bp-layer-scan.svg "Finding every picture layer on the screen. Tested in play mode and in the packaged game.")

1. **Widget Class** is `Image Widget`, the native class of every layer.
2. **Top Level Only** must be **unticked**. Ticked, the node finds only widgets added straight to the screen, and picture layers are deep inside the inventory.
3. **Is Picture Layer** is a pure function of yours: **Get Parent** on the layer, **Get Object Name** on the parent, and true when the name is `AttachesOverlay`, `LowPrioOverlay` or `HighPrioOverlay`. Other `W_Image` widgets on the screen are icons, not item pictures.
4. **Update Layer** is a function of yours that does the rest for one layer, in steps 3 to 5: read the layer's texture, look up how far it must move, and move it.

## Step 3: build the path to the layer's inner image

A Blueprint cannot walk down into the layer, but it can find any live object by its path. The inner image's path is the layer's path, then the name of the layer's own widget tree, then `ImageObj`:

![A pure Blueprint function named Layer Image Path with the inputs Tree Name, a string, and Layer, an Image Widget. Get Path Name of the Layer goes into input A of Append. B is a full stop, C is the Tree Name, and D is .ImageObj. The Append result is returned as Image Path.](/media/interface/bp-layer-image-path.svg "Building the inner image's path. Tested in play mode and in the packaged game.")

1. **A**: the layer's own path, from **Get Path Name**.
2. **C**: the name of the layer's widget tree. This is the part that differs between the editor and the packaged game (see below).
3. **D**: `.ImageObj`, the name of the image inside every `W_Image`.

**The tree's name is the trap.** Unreal names the tree itself, and the name depends on where the game runs:

- **In the editor and in play mode** it is always `WidgetTree_0`.
- **In the packaged game** every automatically named object takes its number from one counter that counts down from 2147482647, so the tree is `WidgetTree_` and a large number. For a layer the game made (named `W_Image_C_` and a number), the tree's number is the layer's own number minus 1. For a layer placed in the designer, such as the base picture `MainImage` on the upgrade screen, the layer's name has no number; its tree's number is the number of the tree it sits in, which is in its path, minus 1.

Our module tries the gap that worked last time first, then the gaps 1 to 24 one after the other, remembers the first that resolves, and writes it to the log once. In the packaged game the log showed `tree gap 1` for both kinds of layer. A path built with `WidgetTree_0` works in play mode and finds nothing in the packaged game, without any error: this is exactly how our first packaged build failed. More on automatic names in [Before a release](/packaging/release-checks#2-nothing-is-looked-up-by-an-automatic-name).

## Step 4: read the texture

![A Blueprint function named Layer Texture with an Image Path string input. Make Soft Object Path turns the Image Path into a path, which goes into the Asset input of Load Asset Blocking. Its Return Value goes into Cast To Image. The cast's As Image goes into Get Dynamic Material, and its Return Value into Get Texture Parameter Value with the Parameter Name Icon. The Return Node returns that Texture.](/media/interface/bp-layer-texture.svg "Reading which texture a layer shows. Tested in play mode and in the packaged game.")

1. **Make Soft Object Path** turns the text into a path. When you connect it to Load Asset Blocking, the editor puts a conversion to a soft object reference between the two by itself.
2. **Load Asset Blocking** returns the object at that path. For an object that is already alive, such as the inner image of a layer on the screen, it finds it and loads nothing. The path being wrong is silent: the result is empty and nothing is logged.
3. **Get Dynamic Material** on the image gives the dynamic material that holds the picture.
4. **Get Texture Parameter Value** with the name `Icon` gives the texture. Its name (`Get Object Name`) is what our rules compare.

Handle the failures: when the cast fails or a node returns nothing, return an empty result and remember that layer as unreadable, so it is not tried again on every tick. Our second packaged build had a safety switch that turned the module off after too many failures, counted in total; one layer it could not read, tried again on every tick, set it off within eight seconds. Count failures in a row instead, and skip what you already know you cannot read.

## Step 5: move the layer

![A Blueprint function named Place Layer with the inputs Layer, an Image Widget, Offset, a Vector2D, and Scale, a float. Offset and Scale go into Multiply, and the result is the Translation of Set Render Translation on the Layer.](/media/interface/bp-layer-place.svg "Moving one layer. Tested in play mode; our graph multiplied X and Y one at a time, which gives the same result.")

1. **Offset** is how far the part's picture must move, in pixels of its texture. Measure it on the pictures themselves: for our SA58 the suppressor moves 184.73 pixels to the right on the shortest barrel in the inventory picture.
2. **Scale** turns texture pixels into the layer's own units: the layer's **Get Desired Size** X divided by the texture's width (from **Get Size X** on the texture). For the game's own layers it comes out at 0.5. Be careful with Get Size X: on a texture that is not loaded yet we have seen it report 32.
3. **Set Render Translation** moves the layer's drawing without changing its place in the panel.

**Call it for every picture layer, every time,** with an offset of zero for the layers that should not move. Because the game reuses layer widgets, a widget that showed your suppressor a moment ago may be showing the barrel now, and it keeps the translation you gave it. Our first version only set the translation on the parts it moved, and after a barrel swap the barrel itself was drawn 91 pixels out of place.

Which layer moves, and by how much, is data. Our module keeps it in a small data asset next to the weapon's textures: for each rule a follower texture, an anchor texture and an offset. A layer whose texture is a follower moves by the rule's offset when the anchor's texture is a layer of the same picture. To find "the same picture", go up from the layer with Get Parent twice to the item's `ItemAndAttachesOverlay`, and read the textures of every layer under it.

## What was tested

- **Play mode, 22 November 2026**: the suppressor and the muzzle brake of the SA58 following the barrel in the inventory grid and an equipment slot, through several barrel swaps; the quick item wheel needed no extra code, its slots use an `AttachesOverlay` too; on the upgrade screen the suppressor sat right on the shortest barrel. The picture that follows the mouse while an item is dragged has a desired size of zero until it is first laid out, so it is corrected on the next pass.
- **Packaged game, 25 November 2026**: the reading works. The log showed the tree gap found for both kinds of layer, the rules loaded, and no unreadable layer. Whether every picture then sits right in the packaged game has not been reported yet.
- **Not tested**: pictures of weapons with skinned parts, such as grenade launchers.

## Where this page comes from

Our own weapon mod's picture-follow module, built and tested between 22 and 25 November 2026 in play mode and in the packaged game. The layer layout was read from the live widgets in play mode; the naming of automatic objects was read in the engine source and then seen in the packaged game's log. The graphs are simplified from the module with example names.
