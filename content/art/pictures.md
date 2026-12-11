---
title: Pictures and icons
description: The pictures that stand for a weapon or an item in the interface: their kinds, their exact sizes, how a weapon's inventory picture is layered, and the picture size for each number of inventory cells.
order: 20
status: draft
updated: 2026-12-09
game: 2.1.0
---

A weapon is shown as a flat picture in four places: in the inventory, on the upgrade screen, in the PDA's statistics and, part by part, on the cards of its upgrades. Each place has its own picture at its own size. This page is those sizes, read from the textures themselves, and the rules that can be seen in them.

## The kinds of picture

```art pictures kinds
```

How to read it:

- A number beside a value counts the textures that have it, where they do not all agree. No number means every texture of that kind has the value.
- **Format in game** `B8G8R8A8` is an uncompressed picture with an alpha channel. It goes with the compression setting `TC_EditorIcon`, which is how the inventory pictures are all set up.
- Every one of these is in the texture group `TEXTUREGROUP_UI`.

Seen on the Kharod's pictures, exported from the kit:

- **The inventory picture** is a flat side view with the muzzle to the left, on a transparent background.
- **The upgrade screen picture** is a three-quarter view with the muzzle to the right, transparent.
- **The PDA picture** is a three-quarter view, transparent.
- **An upgrade's card** is an opaque close-up of the part the upgrade is about.

## A weapon's pictures

```art pictures weapons
```

**The upgrade screen picture is not in any config file.** Nearly every weapon has a texture next to its inventory picture with the same name and `_upgrade` on the end, and that texture is always 1940 by 800. No key of any config names it. That the game finds it by that name is what the files suggest; it was not tested.

**A variant with its own inventory picture has its own twin.** All 25 variants that name an inventory picture of their own have a texture with `_upgrade` on the end beside it. The sheets of the weapons show which variants those are.

## How the inventory picture is layered

A weapon in the inventory is drawn with whatever is fitted to it. The picture is put together from layers: the weapon's own picture, which shows it bare, and one more picture for each fitted part.

The layer for a part is named in the weapon's `CompatibleAttachments` entry for that part, in `WeaponSpecificIcon`. It is made for that one weapon. The **Layers** column above counts them, and each weapon's sheet lists them.

Two things the files show about layers:

- **Every layer is the size of the weapon's own picture.** That holds for all of them, with no exception in the shipped files.
- **The part is drawn in place.** Seen on the exported pictures of the Kharod: a layer is mostly empty, with the part painted where it sits on the weapon, so the layers are stacked corner on corner with nothing to line up.

That leaves `IconPosX` and `IconPosY`, the two numbers beside `WeaponSpecificIcon`, without an obvious job. They are not offsets for the layers, which need none. What they do is not known.

## Picture size and inventory cells

The size of an item's picture goes with the number of cells it takes. This is every item of the item config files, by file and by cells.

```art pictures items
```

The rule in those numbers is 130 pixels a cell, less two: 128 for one cell, 258 for two, 388 for three, and so on along each side. Most items follow it.

Three things do not:

- **Two-row weapons are drawn on one of two canvases.** Those four or five cells across have a picture 648 wide, the width for five cells. Those six or seven across have one 908 wide, the width for seven. The one family that breaks even that is the SVU-MK S-3 and its variants: five cells across, with a picture of 778 by 257.
- **Quest items and artifacts use plain powers of two** in many cases: 256 by 128 where the rule gives 258 by 128.
- **A few entries name a picture the kit does not hold.** They are shown as such.

## Upgrade pictures

An upgrade names two pictures: `Image`, the card, and `Icon`, a small symbol for the kind of effect. The cards are made one for each upgrade. The symbols are a small set shared by all of them.

```art pictures upgrades
```

## Where this page comes from

```art source
```

The views of the pictures and the way a layer is painted come from pictures of the Kharod that we exported from the kit and looked at. They were not checked for every weapon.
