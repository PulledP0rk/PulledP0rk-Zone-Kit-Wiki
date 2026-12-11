---
title: Meshes and character appearance
description: The files that say which 3D model a thing uses, and how a character's body, clothes, face and hair are put together from parts.
order: 90
status: draft
updated: 2026-12-08
game: 2.1.0
---

No item and no character names a 3D model directly. They name an **entry** in one of the files on this page, and the entry names the model. That extra step is what lets one model be shared, swapped or varied without touching the thing that uses it.

There are two separate systems here.

- **Items** use `MeshPrototypes.cfg`. One entry is one model, with an optional material, rotation and scale.
- **Characters** are assembled. A character names a **mesh generator**. The generator lists slots (body, face, mask, hands, backpack and so on) and, for each slot, the **body meshes** that may fill it. A body mesh in turn lists its materials, its hair and what it hides.

## How a character's look is put together

Following one NPC from its own entry down to the hair on its head:

1. The NPC's entry on the [NPCs and factions](/config/npcs) page names a mesh generator with `MeshGeneratorPrototypeSID`. A suit of armor on the [Armor and artifacts](/config/armor-and-artifacts) page does the same, once for NPCs and once for the player.
2. The **mesh generator** has a list of slots. Each slot lists candidate body meshes, each with a weight.
3. Each candidate is an entry of `AttachMeshPrototypes.cfg`: a **body mesh**. It names the model, its skeleton, its material variations, and the things it blocks.
4. A face names a **groom** entry in `GroomGeneratorPrototypes.cfg`: the haircuts, beards, eyebrows and eyelashes that fit that face.
5. A helmet or mask names a **groom blocking mapping** (which hair it hides) and a **face mask** (which facial movement it switches off).

> [!NOTE]
> None of the character files carries a comment, and we have not changed them in a mod of our own. Where this page says what a key does, that is read from the key's name and from how the shipped entries use it. It is marked as such in the tables.

## Item meshes

```config file MeshPrototypes
The model of every item: one entry per model, named by the items that use it.
```

An item's `MeshPrototypeSID` and `MeshInWorldPrototypeSID` name entries of this file. So do magazines and other attachment parts, and the lists of compatible attachments on a weapon.

The file starts with a base block, `[0]`, and nearly every other entry inherits it and sets a name and a model:

```cfg
[2] : struct.begin {refkey=[0]}
   ID = 2
   SID = CannedFood
   MeshPath = StaticMesh'/Game/_Stalker_2/items/consumable/SM_cns_canned_food_g.SM_cns_canned_food_g'
struct.end
```

The older entries are numbered (`[2]`, `[3]`) and carry an `ID`. The newer ones use their name as the block name and often leave `ID` out. Either way, other files refer to the entry by its `SID`.

A weapon has more than one entry. The rifle `GunKharod_ST`, for example, names `Kharod_Skeletal` as its `MeshPrototypeSID`, a skeletal model with `MeshType` set to `Skeletal`, and `GunKharod_StaticMesh` as its `MeshInWorldPrototypeSID`, a static model for when it lies in the world.

> [!IMPORTANT]
> The model an item uses in the world needs a collision shape. Tested in the editor: an item whose model has none hangs in the air when dropped and cannot be picked up. This is a property of the model asset, not of this file, but this file is where the model is chosen.

```config keys MeshPrototypes
ID: A running number on the numbered entries. 598 of the 873 entries set one.
SID: The entry's name. This is what `MeshPrototypeSID` and `MeshInWorldPrototypeSID` in other files point at.
MeshPath: The model. Two shipped entries misspell the class in front of the path, as `SstaticMesh` and `StasticMesh`.
MaterialPath: One material for the whole model, in place of the model's own.
MeshType: Whether the model is static or skeletal. The base block says `Static`, so only skeletal models set it.
Roll: Read from its name: a turn applied to the model. Set on five entries.
ScaleX: Read from its name: a scale applied to the model. Among the few entries above `1.0` are the energy drink and the bandage.
AdditionalMeshes: More models shown together with the main one. Each is given either by path or as another entry of this file.
SizeX: Set on twelve entries only, the underbarrel grenade launchers among them. What reads it is not confirmed.
Materials: Material overrides, one per material slot of the model.
Materials[].MaterialSlot: The number of the slot on the model.
Materials[].MaterialPath: The material put in that slot.
```

## Mesh generators

A mesh generator is the recipe for one kind of character. The same structure is used in six files, which differ in what they are for.

```config file MeshGeneratorPrototypes
The generators of ordinary NPCs, one per outfit and variant, and the template all the other generator files inherit.
```

```config file MeshGeneratorPrototypes/SettingsMeshGeneratorPrototypes/LR_MeshGeneratorPrototypes
A second copy of every ordinary generator, named with `_LR`, which the first file points at for a quality preset.
```

```config file MeshGeneratorPrototypes/QuestMeshGeneratorPrototypes
The generators of named and quest characters, where every slot has one fixed choice.
```

```config file MeshGeneratorPrototypes/PlayerMeshGeneratorPrototypes
The player character's body for each suit of armor: one slot, one mesh.
```

```config file MeshGeneratorPrototypes/PsyMeshGeneratorPrototypes
Generators for phantoms and other psy apparitions, built from the phantom and dissolve versions of the body meshes.
```

```config file MeshGeneratorPrototypes/BenchmarkMeshGeneratorPrototypes
The characters of the benchmark scene.
```

### Where the six files differ

| File | Inherits | What is particular to it |
|---|---|---|
| `MeshGeneratorPrototypes.cfg` | Its own `empty_template`, through `empty` | Slots are named blocks with several weighted candidates, so two NPCs of one kind look different. Each entry names its `_LR` twin under `QualityPresetsMeshGenerators`. |
| `LR_MeshGeneratorPrototypes.cfg` | Its own `empty_template_LR`, through `empty_LR` | The same 179 entries as the file above with `_LR` added to every name. It has no `QualityPresetsMeshGenerators`, and some weights differ. |
| `QuestMeshGeneratorPrototypes.cfg` | `empty` of the first file, across files | Slots are a plain list. Almost every weight is `1.0` with one candidate per slot: the character always looks the same. Most entries name a `ParentMeshGeneratorSID` and a `MergedMesh`. |
| `PlayerMeshGeneratorPrototypes.cfg` | `empty` of the first file | Only a `BodyArmor` slot, holding the `Player_...` body mesh of one suit. Armor items name these entries. |
| `PsyMeshGeneratorPrototypes.cfg` | `empty` of the first file | Few slots, no materials, hair or custom data of its own. |
| `BenchmarkMeshGeneratorPrototypes.cfg` | `empty` of the first file | Fixed looks like the quest file. Its `CustomData` gives a `ParameterValue` where the other files give a `VariationIndex`. |

The `_LR` copy is a full second file, not a patch. One entry and its twin, compared line by line, are the same except for a handful of weights:

```cfg
// MeshGeneratorPrototypes.cfg
SEL_01_a_MeshGenerator : struct.begin {refkey=[empty]}
   SID = SEL_01_a_MeshGenerator
   QualityPresetsMeshGenerators : struct.begin {bskipref}
      [0] : struct.begin
         MeshGeneratorSID = SEL_01_a_LR_MeshGenerator
         QualityPresetIndex = 0
      struct.end
   struct.end
```

Read from the names: on quality preset `0` the game builds the character from the `_LR` entry. Which preset that is in the settings menu is not confirmed. A mod that changes an ordinary NPC's generator has to change both files, or the change shows on some settings and not on others.

### The keys of an entry

The tables in this section are drawn from all six files together. A note says so where only some of the files use a key.

```config keys MeshGeneratorPrototypes, MeshGeneratorPrototypes/*, MeshGeneratorPrototypes/SettingsMeshGeneratorPrototypes/LR_MeshGeneratorPrototypes
@depth 1
ParentMeshGeneratorSID: Read from its name: a generator this one is based on. The quest entries name an ordinary generator here, most often `WAR_01_a_MeshGenerator`.
Attachments: The slots of the body. See the next table.
Materials: Which material variation each material group gets.
CustomData: Which value each material parameter group gets: dirt, skin tone, damage marks and so on.
Groom: Which hair variation each hair category gets.
MergedMesh: One ready-made model of the whole character. Set on 919 quest entries.
QualityPresetsMeshGenerators: The entry to use in place of this one on a quality preset. It names the `_LR` twin.
```

### Slots

`Attachments` is written in two ways, and both mean the same thing. The quest and benchmark files write a list, `[0]`, `[1]` and so on. The ordinary file writes each slot as a block named after the slot:

```cfg
Attachments : struct.begin
   Mas : struct.begin
      SlotName = Mas
      Attaches : struct.begin
         [0] : struct.begin
            BodyMeshSID = Empty
            Weight = 3.33
         struct.end
         [1] : struct.begin
            BodyMeshSID = Mas_sel_01_a_fac_40_01
            Weight = 1.0
            BlockingSlots : struct.begin
               [0] = Gla
            struct.end
         struct.end
         // a second mask follows as [2]
      struct.end
   struct.end
struct.end
```

Read from the names and the values: this is the mask slot. Most of the time (`3.33` against `1.0`) it stays empty. When the mask is picked, the glasses slot `Gla` is blocked, so the character does not get glasses over a mask.

The table shows the list form. The named form has the same keys.

```config keys MeshGeneratorPrototypes, MeshGeneratorPrototypes/*, MeshGeneratorPrototypes/SettingsMeshGeneratorPrototypes/LR_MeshGeneratorPrototypes
@under Attachments[]
SlotName: The slot. The shipped files use over fifty slot names. `BodyArmor`, `Face`, `Hea`, `Mas`, `Han`, `Gla` and `Bpa` are the common ones.
Attaches: The candidates for the slot.
Attaches[].BodyMeshSID: A body mesh from `AttachMeshPrototypes.cfg`, or `Empty` for the choice of leaving the slot empty.
Attaches[].Weight: Read from its name and the values: this candidate's share of the draw against the others in the slot.
Attaches[].BlockingSlots: Read from its name: slots that are left empty when this candidate is picked.
Attaches[].BlockingBodyMeshes: Read from its name: particular body meshes that may not be picked together with this one.
Attaches[].BlockingGroomSIDs: Read from its name: particular hair pieces hidden by this candidate.
Attaches[].BlockingGrooms: Read from its name: whole hair categories hidden by this candidate, such as `Beard` or `Haircut`.
Name: Set only in the two templates.
IsSkeletal: Set only in the two templates, like the offset, rotation and scale keys below it.
```

### Materials, custom data and hair

These three lists pick variations. Each names a group and gives the variations allowed, by number and weight. The numbers refer to lists kept elsewhere: material variations and parameter values on the body mesh, hair variations in the groom file.

```config keys MeshGeneratorPrototypes, MeshGeneratorPrototypes/*, MeshGeneratorPrototypes/SettingsMeshGeneratorPrototypes/LR_MeshGeneratorPrototypes
@under Materials[]
MaterialGroup: The group of materials this line is about. The same names appear as `MaterialGroup` on the body meshes: `"BodyArmor"`, `"Face"`, `"IrisColor"` and so on.
Variations[].VariationIndex: The number of a variation in that group.
Variations[].Weight: Its share of the draw. `0.0` rules a variation out.
Variations[].BodyMeshSID: Only in the `_LR` file, on three variations.
```

```config keys MeshGeneratorPrototypes, MeshGeneratorPrototypes/*, MeshGeneratorPrototypes/SettingsMeshGeneratorPrototypes/LR_MeshGeneratorPrototypes
@under CustomData[]
MaterialGroup: The parameter group: `"SkinTone_Index"`, `"Dirt_Intensity"`, `"Chevron_index"` and others.
Distribution: Whether every variation is equally likely or the weights below are used.
Variations[].ParameterValue: Only in the benchmark file: the value itself.
```

```config keys MeshGeneratorPrototypes, MeshGeneratorPrototypes/*, MeshGeneratorPrototypes/SettingsMeshGeneratorPrototypes/LR_MeshGeneratorPrototypes
@under Groom[]
CategoryName: The hair category: `Haircut`, `Beard`, `Bridle`, `Eyebrows`, `Eyelashes` and others.
Variations[].VariationIndex: The number of a variation in that category, as numbered in `GroomGeneratorPrototypes.cfg`.
```

```config keys MeshGeneratorPrototypes
@under QualityPresetsMeshGenerators[]
MeshGeneratorSID: The `_LR` entry.
QualityPresetIndex: `0` on all 176 entries.
```

## Body meshes

```config file BodyMeshPrototypes
A single template block listing the keys of a body mesh. It holds no real entries.
```

```config file BodyMeshPrototypes/AttachMeshPrototypes
Every part a character can be built from: bodies, faces, heads, hands, masks, helmets, backpacks and cloth.
```

This is the largest file on the page, with 2,731 entries. An entry is one model for one slot, plus everything the game needs to dress it: its materials, its extra collision shapes and its links to hair and voice.

Entry names follow the model names, and their first letters match the slot the part goes in: `Fac_...` is a face, `Ful_...` a full body, `Hea_...` head gear, `Mas_...` a mask, `Han_...` and `Glo_...` hands and gloves, `Bpa_...` a backpack. Many names have `_with_` in them, which reads as two models joined into one entry.

The root file's template and this file's own `empty_attach_template` list the same keys. The entries here inherit the one in this file.

### What the part is

```config keys BodyMeshPrototypes/AttachMeshPrototypes
@only SID, MeshPath, AnimPath, BodyMeshType, SkeletonPath, MaterialCount, ItemPrototypeSID, GroomPrototypeSID, GroomBlockingMappingPrototypeSID, FaceBlockingBlendMaskPrototypeSID, VoiceModulatorSID, ParentMeshPath, ShadowMeshPath, AdditionalMesh
MeshPath: The model. A few shipped entries misspell the class as `SSkeletalMesh`.
AnimPath: An animation blueprint for the part. Faces and exoskeletons have one.
BodyMeshType: What kind of part this is.
SkeletonPath: The skeleton the model is bound to.
MaterialCount: How many material slots the model has.
ItemPrototypeSID: An armor or helmet item from `ArmorPrototypes.cfg`. Set on 407 entries.
GroomPrototypeSID: For a face: its hair, as an entry of `GroomGeneratorPrototypes.cfg`.
GroomBlockingMappingPrototypeSID: The hair this part hides, as an entry of `GroomBlockingMappingPrototypes.cfg`.
FaceBlockingBlendMaskPrototypeSID: The facial movement this part switches off, as an entry of `FaceBlockingBlendMaskPrototypes.cfg`.
VoiceModulatorSID: How this part changes the wearer's voice. `Gasmask` on 355 entries.
ParentMeshPath: Read from its name: the model this part is fitted to. Some shipped lines repeat the key inside the value (`ParentMeshPath = ParentMeshPath =SkeletalMesh'...'`).
ShadowMeshPath: A separate model used for the shadow. Set on the player's bodies.
AdditionalMesh: More models that belong to the part, each given by path or as another entry of this file.
```

### Materials

Each material slot of the model belongs to a group and has a list of variations. The mesh generator picks among them by group name and number.

```config keys BodyMeshPrototypes/AttachMeshPrototypes
@under Materials[]
@depth 2
MaterialSlot: The number of the slot on the model.
MaterialGroup: The group this slot belongs to. Mesh generators refer to it by this name.
Variations: The materials that may go in the slot.
Variations[].MaterialPath: One material.
Variations[].Weight: Its share of the draw. `0.0` on 4,990 of them: present, and never picked unless a generator asks for it.
Variations[].VariationIndex: A fixed number for the variation, where the position in the list is not enough.
CustomData: Material parameters that vary from character to character. See the next table.
```

`CustomData` holds one block per parameter group, named after the group (`SkinTone_Index`, `Dirt_Intensity`, `Chevron_index` and sixteen more). Each block has these keys:

```config keys BodyMeshPrototypes/AttachMeshPrototypes
@under Materials[].CustomData.<name>
ParameterID: The number of the parameter on the material.
MaterialGroup: The parameter group, repeated from the block's name.
Distribution: `Uniform` draws evenly from `VariationCount` values. `Custom` uses the list of variations and their weights.
VariationCount: How many values there are, when the draw is even.
Variations[].ParameterValue: The value written to the parameter.
Variations[].MaterialInstanceParameters: Textures set together with the value, each by parameter name and texture path.
```

### Extra collision shapes

A helmet or a backpack can add its own hit shapes to the character. There are two lists, boxes and capsules, under `AdditionalCollisions`.

```config keys BodyMeshPrototypes/AttachMeshPrototypes
@under AdditionalCollisions
@depth 2
BoxCollisions[].SocketName: The bone the shape is fixed to.
BoxCollisions[].CollisionProfileName: `NPCProjectileCollision` on every shipped shape.
BoxCollisions[].PhysicalMaterialPath: What the shape is made of, which decides the hit effect and how a bullet gets through.
CapsuleCollisions[].SocketName: `jnt_head` on every shipped capsule.
CapsuleCollisions[].PhysicalMaterialPath: What the shape is made of. `PM_Glass` on 268 of them.
```

### Level of detail and rendering

```config keys BodyMeshPrototypes/AttachMeshPrototypes
@only bShouldUseParentBound, MaterialLODs, bUseCustomLODSync, SyncOption, LODSyncMapping, bHasClothSimulation, bReceiveDecals, bReceiveAttachedDecals, bHasExoskeleton, bRenderCustomDepthPass, ComponentTags
MaterialLODs: Materials swapped in at lower levels of detail: the level, the section of the model, and the ending added to the material's name.
SyncOption: How this part's level of detail follows the rest of the body.
bHasClothSimulation: The part has simulated cloth.
bHasExoskeleton: The part is an exoskeleton. Set on ten entries.
```

The remaining keys of the file (`SocketName`, `MeshType`, `IsSkeletal`, the offsets, rotations and scales) are set in the template and almost nowhere else.

## Hair

```config file GroomGeneratorPrototypes
The hair that fits each face: haircuts, beards, eyebrows and eyelashes, with their materials.
```

One entry belongs to one face and is named after it (`Fac_30_08_Groom`). It is a list of categories, and each category is a list of variations. A variation is one groom asset with its binding to the face model. Mesh generators pick a variation by category name and number.

```config keys GroomGeneratorPrototypes
@depth 3
Category: The hair categories of this face.
Category[].CategoryName: `"Haircut"`, `"Beard"`, `"Bridle"`, `"Eyebrows"`, `"Eyelashes"` and others.
Category[].Variations: The pieces available in the category.
Category[].Variations[].GroomSID: The piece's name, such as `Haircut_7`. This is the name the blocking lists use.
Category[].Variations[].GroomPath: The groom asset.
Category[].Variations[].GroomBindingPath: The asset that binds the groom to this face's model.
Category[].Variations[].Weight: Its share of the draw.
Category[].Variations[].VariationIndex: The number mesh generators use for this piece.
Category[].Variations[].AdditionalGrooms: More groom assets that go with the piece.
Category[].Variations[].Materials: Hair materials, by slot and group, built like the materials of a body mesh.
Category[].Variations[].FromHairQualityRenderTextureInsteadOfGroom: Read from its name: from some hair quality setting on, a texture is drawn in place of the groom.
Category[].FromHairQualityUseVariationReplacementMap: Read from its name: from some hair quality setting on, the replacement list below is used.
Category[].VariationReplacementMap: Pairs of numbers, `From` and `To`: one variation stands in for another.
```

```config file GroomBlockingMappingPrototypes
Named lists of hair to hide, which helmets, hoods and masks point at.
```

A body mesh that covers the head names one of these. The entry names say what they block in two-letter pieces: `Be` beard, `Br` bridle, `Ha` haircut, `Ch` chest hair, `Eb` eyebrows, `El` eyelashes. `BeBrHaCh` blocks the four categories beard, bridle, haircut and chest. `Ha5_Ha16` blocks a run of particular haircuts, `Haircut_5` to `Haircut_17` in the shipped entry.

```config keys GroomBlockingMappingPrototypes
BlockingGrooms: Whole categories to hide.
BlockingGroomSIDs: Particular pieces to hide, by their `GroomSID`.
```

## Faces under masks

```config file FaceBlockingBlendMaskPrototypes
Named sets of face regions whose movement is switched off, for faces under a mask or helmet.
```

A body mesh that covers part of the face names one of these entries. Read from the names: the entry lists the regions of the face whose blend shapes (the shapes a face moves by) are held still under that part, so the face does not move through a mask.

```config keys FaceBlockingBlendMaskPrototypes
BlockingMasks: The regions and how strongly each is blocked.
BlockingMasks[].MaskType: A region of the face.
BlockingMasks[].BlockingWeight: `1.f` blocks the region and `0.f` leaves it free. No shipped entry uses a value in between.
bShouldDisableAllBlendShapes: Read from its name: switches every blend shape off. It is `true` on the two `BlendShapes_BlockAll...` entries. The five entries that set it to `false` carry an `AllowedBlendShapes` list.
AllowedBlendShapes: A list of blend shape names. Read from its name: the ones that keep working. Blinks and eyelid movement head the shipped lists.
ForHairQualityUseGroomBlocking: Read from its name: from some hair quality setting on, the groom blocking entry below is applied as well.
GroomBlockingMappingPrototypeSID: An entry of `GroomBlockingMappingPrototypes.cfg`.
```

## Cloth physics

```config file BodyMeshSimulatePhysicsPrototypes
One list of bones that are handed to physics: the six cloth bones of a cloak.
```

The file has an empty entry and `Cloak_Physics`. No other config file names either, so what selects it is outside the config data.

```config keys BodyMeshSimulatePhysicsPrototypes
Cloak_Physics.BonesToApplyPhysics: The bones that are simulated.
```

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. None of the character files has comments, so what a key does is taken from its name and from the shipped values, and marked "Read from its name" where that is all there is. The statement about collision on item models was tested in the editor. The comparison of the two ordinary generator files was made line by line on the shipped files.
