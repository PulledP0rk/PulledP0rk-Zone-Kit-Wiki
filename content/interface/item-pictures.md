---
title: How item pictures are drawn
description: How the inventory, trade and upgrade screens build an item's picture from its body and its attachment layers, in which order the layers draw, and what a mod can change while the game runs.
order: 25
status: draft
updated: 2026-12-09
game: 2.1.0
---

An item's picture in the inventory is not one texture. A weapon's is its body picture with one picture laid over it for each attachment fitted. This page explains how that picture is put together. The textures themselves, their sizes and how many inventory cells each size covers, are on [Pictures and icons](/art/pictures).

## Where the layers come from

Each weapon's config entry lists the parts that fit it (`CompatibleAttachments`), and each row there can name a `WeaponSpecificIcon`: the picture of that part on that weapon.

- **One picture per part per weapon.** The inventory tile goes through the parts fitted to the item, finds each part's row in the weapon's list by its ID and draws that row's `WeaponSpecificIcon`. Nothing else is consulted: not the upgrades fitted, not the barrel, not whether the part is hidden on the 3D model (`HideOnAttachPrototypeIDInstalled` hides the model only). So a part cannot be drawn in two places for two barrels, and a hidden part still draws its layer. A picture that depends on the weapon's state needs a part with an ID of its own that is fitted only in that state.
- **A picture that fails to load blanks them all.** On the upgrade screen, one non-empty `WeaponSpecificIcon` that does not load hides every attachment layer. An empty one is fine.

## In which order the layers draw

- **On the upgrade screen** the order is the row's `LayerImagePriority`. Layers are sorted from low to high and a later layer draws on top. A priority below 0 draws under the body, 0 and above over it. Two layers with the same priority come out in reverse order, so give parts that overlap different values.
- **In the inventory, trade screen and item wheel** `LayerImagePriority` is ignored. Layers draw in the order their textures loaded, which once they are cached is the order the parts were fitted.

## The widgets that hold them

Checked in the editor's play mode:

- A grid, equipment or trade slot is an `ItemSlotBaseWidget` (`CustomGridSlot`, `EquipmentSlot`, `TraderGridSlot`). Inside it, `ItemAndAttachesOverlay` holds `ItemImage` (the body) and `AttachesOverlay`, and each layer is a `W_Image` widget added to `AttachesOverlay`. On the upgrade screen, `W_LayeredImage` puts the layers in `LowPrioOverlay` and `HighPrioOverlay`.
- `ItemSlotBaseWidget.AttachesOverlay`, `ItemImage` and `ItemAndAttachesOverlay` can be read from a Blueprint, and so can a layer's parent and children.
- The texture of a layer is not on the widget's brush. The brush holds the material `MI_ItemIcon`; the picture is the `Icon` texture parameter of the dynamic material on the inner image of the layer (`ImageObj`), which a Blueprint cannot reach by name.
- A layer's desired size is half its texture's size: a 908 x 258 picture asks for 454 x 129, and the scale box around the stack scales it after that.
- Pictures exist only while the inventory is open.
- Layer widgets and slot widgets are reused: a widget that showed one part shows another one next time, and keeps any change made to it. Set what you change on every layer each time the picture is rebuilt, never on one layer only.

## What a mod can do while the game runs

Tested in the editor's play mode: a layer can be moved while the inventory is open (`SetRenderTranslation` on its widget), so a part's picture can follow a part that moves on the model, such as a muzzle device that sits further forward on a longer barrel. The move has to be applied again whenever the picture is rebuilt, and to every layer, because of the reuse above.

## The marker on a tile

The small marker on an inventory or equipment tile (the native `Attach` image, `ico-weapon-attach`) does not look at parts at all. It shows when the item can be upgraded and has at least one upgrade active. Any upgrade in the weapon's `PreinstalledUpgrades` lights it on a weapon straight from the factory, so a pre-installed upgrade cannot be used as a hidden marker of state.

## Where this page comes from

The rules on layers, priorities and the tile marker date from November 2026 (game 2.0.x; the config keys involved did not change in 2.1). The widget layout and the runtime move were checked in the editor's play mode on 22 November 2026.
