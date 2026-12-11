---
title: Item models
description: The model of every item that is not a weapon or a part, from armor and artifacts to quest items, with its triangle count, collision, materials, textures and inventory picture.
order: 110
status: draft
updated: 2026-12-09
game: 2.1.0
---

Every item of the item config files other than weapons and their parts, with the model it shows. An item names its model by a mesh prototype, in `MeshPrototypeSID`; a grenade names two, one for the hands and one for the world, in `StaticMeshPrototypeSID` as well. The mesh prototypes themselves are on [Meshes and character appearance](/config/appearance) in Config Data.

How to read the columns:

- **Models** gives the key that names the model, the mesh, its triangle count (the Nanite count where Nanite is on), and its collision shapes. An item lying in the world needs collision to be picked up; see [Attachment models](/art/attachments#why-collision-matters-for-a-part).
- **Materials**, **Textures** and **Largest** are what the item's model uses. The parent materials and every parameter they take are on [Materials and textures](/art/materials-and-textures).
- **Inventory picture** is the item's own picture and its size. How that size follows the item's cells is on [Pictures and icons](/art/pictures#picture-size-and-inventory-cells).
- An item with no name is one the game has no English text for.

## Armor and helmets

Every entry of `ItemPrototypes/ArmorPrototypes.cfg`.

```art items ArmorPrototypes
```

## Artifacts

Every entry of `ItemPrototypes/ArtifactPrototypes.cfg`.

```art items ArtifactPrototypes
```

## Consumables

Every entry of `ItemPrototypes/ConsumablePrototypes.cfg`.

```art items ConsumablePrototypes
```

## Ammunition

Every entry of `ItemPrototypes/AmmoPrototypes.cfg`.

```art items AmmoPrototypes
```

## Grenades

Every entry of `ItemPrototypes/GrenadePrototypes.cfg`.

```art items GrenadePrototypes
```

## Detectors

Every entry of `ItemPrototypes/DetectorPrototypes.cfg`.

```art items DetectorPrototypes
```

## Binoculars

Every entry of `ItemPrototypes/BinocularsPrototypes.cfg`.

```art items BinocularsPrototypes
```

## Night vision goggles

Every entry of `ItemPrototypes/NightVisionGogglesPrototypes.cfg`.

```art items NightVisionGogglesPrototypes
```

## Mutant parts

Every entry of `ItemPrototypes/MutantLootPrototypes.cfg`.

```art items MutantLootPrototypes
```

## Money

Every entry of `ItemPrototypes/MoneyPrototypes.cfg`.

```art items MoneyPrototypes
```

## Keys

Every entry of `ItemPrototypes/KeyItemPrototypes.cfg`.

```art items KeyItemPrototypes
```

## Blueprints

Every entry of `ItemPrototypes/BlueprintPrototypes.cfg`.

```art items BlueprintPrototypes
```

## Game design items

Every entry of `ItemPrototypes/GDItemPrototypes.cfg`.

```art items GDItemPrototypes
```

## Quest items

Every entry of `ItemPrototypes/QuestItemPrototypes.cfg`.

```art items QuestItemPrototypes
```

## Where this page comes from

```art source
```