---
title: Art and Materials
description: Every weapon's models, the materials on them, the textures those use and its pictures, from the kit itself, plus a count of every asset the kit holds.
status: draft
updated: 2026-12-09
game: 2.1.0
---

This section is the art data: for every weapon, which models it is made of, which materials sit on them, which textures those materials use, and which pictures stand for it in the inventory. It is the third view of the same weapons. [Weapons](/weapons) holds their numbers and [Animation](/animation) their rigs; each sheet links to the other two.

Everything here is from the 2.1.0 kit. The config files say which assets a weapon uses, and the assets themselves say what they are.

## How a weapon's art is put together

**The model in the hands is a rig. The parts are the art.** A weapon item names a skeletal mesh for the hands, and for 38 of the 43 weapons that mesh is one triangle: a stub that exists so the bones have something to belong to. What you see is a set of static meshes, one for the body and one for each part that moves, each bound to a bone. They are listed in the weapon's behaviour entry, in `WeaponStaticMeshParts`. The first table of every sheet shows them.

**Every part is a Nanite mesh.** All 340 part meshes have Nanite on. That gives each one two triangle counts. The Nanite count is the model the artist made. The fallback count is a much smaller stand-in the engine builds for the cases Nanite does not cover. Tested in the kit: an FBX export of such a mesh holds the fallback unless the export asks for the source mesh (`export_source_mesh` in an editor script). One Kharod part came out with 198 points that way, against 9,788 with the option on, and the export reported success both times.

**A second model lies in the world.** A dropped weapon is not the rig with its parts. It is one static mesh of the whole weapon, named by `MeshInWorldPrototypeSID`. For 38 of the 43 weapons it carries collision shapes, which the parts in the hands do not.

**Materials hang off one parent.** A part's material is a material instance. Nearly all of them have the same parent, `MI_PBR_Weapons`, which is itself an instance of the material in the file `M_PBR_FOV_OLD`. An instance supplies three textures, in the slots `Diffuse_VT`, `Normal_VT` and `RMAE_VT`, and little else. The parents, the slots and every other value an instance sets are on [Materials and textures](/art/materials-and-textures).

**A skin is a list of materials.** A variant that looks different is nearly always the same models with other materials. The config does it in two places: `Materials` on a part of `WeaponStaticMeshParts` replaces one slot of that part's model, and `MaterialPath` on a mesh prototype replaces the material of a whole model. Each sheet ends with the variants that look different and what they show instead.

**Pictures come in fixed sizes.** The inventory picture, the layers drawn over it for fitted parts, the picture on the upgrade screen and the one in the PDA each have a size of their own. They are on [Pictures and icons](/art/pictures).

## Every weapon

```art roster pistol, smg, rifle, mg, shotgun, dmr, sniper, special
```

How to read the columns:

- **Parts** counts the models of `WeaponStaticMeshParts`. **Triangles in its parts** adds up their Nanite triangle counts: the weapon as it is drawn in the hands, without anything fitted to it.
- **Size in the world** is the size of the world model, as the editor rounds it: length, width, height.
- **Materials** and **Textures** count what the weapon's own models use. A material or a texture shared with another weapon counts for both.
- **Largest texture** is the largest of those textures.
- **Inventory cells**, **Inventory picture** and **Picture layers** are the weapon's place in the inventory, the size of its picture, and how many of its compatible parts have a picture of their own to draw over it.

## The kit as a whole

The same reader can open every asset in the package, not only the weapons'. This is all of them, by kind. It shows where the weapon art sits in the whole: a few thousand of the textures and a few hundred of the meshes below.

```art census classes
```

The texture sizes and the most used parent materials of the whole kit are on [Materials and textures](/art/materials-and-textures).

The count covers all four of the kit's package files: the editor package with most of the game's assets, the world map package with the levels, cutscenes and the world's own assets, the audio package and a small package of game data. The 690,434 level actor files of the world map are counted on [World and Levels](/world), not here. A few hundred files with the asset extension are not Unreal assets at all, such as GSC's own level bitmaps, and are left out.

## How to read a sheet

Each weapon has one sheet, on the page of its class. A sheet is up to five tables.

| Table | What it holds | Where it comes from |
|---|---|---|
| Models | The model in the hands, the model in the world, and each part with the bone it is bound to. For each: triangle counts, size, collision shapes and the materials it shows. | The weapon's config entries name the models. The numbers are the mesh asset's own. |
| Materials | Every material those models show: its parents, the texture in each slot, and any other value it sets. | The material assets. |
| Textures | Every texture those materials use: size, format in the game, and how it is set up. | The texture assets. |
| Pictures | The inventory picture, the upgrade screen picture, the PDA picture, and the layer for each part that has one. | The config entries name them; the upgrade screen picture is found by its name. |
| Variants that look different | The variants that do not share the weapon's models, materials or picture, and what each shows instead. | The variants' own config entries. |

Things to know about the numbers:

- **Size** is in centimetres, rounded to whole numbers by the editor.
- **Collision shapes** counts the simple shapes on a mesh. A mesh with none cannot be stood on or picked up by itself. That matters when a part becomes an item, and is covered on [Attachment models](/art/attachments).
- **"Set by the config"** beside a model's materials means the config files replace the materials the mesh was saved with.
- **A name with a folder under it** is an asset: the name is the asset, the folder is where to find it in the editor's content browser.

## What else is in this section

- **What a material does.** Every parameter of every parent material, with its group, its default and GSC's own description where the graph has one, is on [Materials and textures](/art/materials-and-textures#every-parameter-of-the-parent-materials).
- **Every other item.** Armor, artifacts, consumables, detectors, quest items and the rest are on [Item models](/art/items).
- **Where everything is.** Every folder of the kit, with what it holds, is on [Where things are in the kit](/reference/content-map).

The pages describe GSC's assets; they do not reproduce them. Textures are named and measured but not shown, and meshes are counted but not copied. To see the art itself, open the asset in the editor.

## Where this section comes from

- **Which assets a weapon uses** comes from the config files of game version 2.1.0, with inheritance followed, as on the [Weapons](/weapons) pages.
- **What each asset is** comes from the asset itself: the assets it refers to, the properties it stores, and the facts the editor recorded when it was saved, which are the same facts the editor shows when you hover over an asset in the content browser.
- **The counts** come from reading every asset in that package the same way.

The export statement in the Nanite paragraph is from our own work in the kit. Everything else is what the files hold.
