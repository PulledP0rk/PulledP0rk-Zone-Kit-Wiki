---
title: Materials and textures
description: The parent materials every weapon material hangs off, each value a weapon material sets, how the three texture maps are set up and how large they are, and the same counts for the whole kit.
order: 10
status: draft
updated: 2026-12-09
game: 2.1.0
---

A weapon's look is a short chain: a mesh shows material instances, each instance has a parent, and each instance names a few textures. This page is that chain taken across every weapon and every part at once, and then across the whole kit.

## The materials at the top

Every material a weapon, a part or an item shows was followed up its parents to the material at the top. These are the tops, with how many instances sit under each.

```art masters
```

How to read it:

- **One material carries almost everything.** The file is `M_PBR_FOV_OLD`, and the material inside it is named `M_PBR_FOV`. A reference to it by path reads `M_PBR_FOV_OLD.M_PBR_FOV`.
- **Reached through** is the instance between a weapon's material and the top. For the ordinary weapon material that is `MI_PBR_Weapons`: the place where everything common to weapons is set once.
- **Most of the other tops are translucent.** Going by their names they are scope glass and reticle marks. The blend mode and the shading model of each are in the table.

A new weapon material made as an instance of `MI_PBR_Weapons` starts with everything a shipped weapon has. That matters for one thing in particular.

> [!IMPORTANT]
> Found in the editor on a mod weapon: the weapon parent material moves its vertices so that a first-person weapon is drawn at the weapon's own field of view and squeezed toward the camera in depth. In the shipped parent a material function, `MF_ForegroundWithShadowSwitch`, does it on World Position Offset. A material that does not do the same is drawn at its true depth, and stock parts fitted to the weapon then show through it. We met this with materials built from scratch, where the first sign was a stock foregrip drawn through a mod handguard. Nanite was not the cause: it happened on parts with Nanite on.

## What a weapon material sets

Every value any of those instances sets, with how many of them set it. A value an instance does not set is its parent's.

```art parameters
```

How to read it:

- **Texture** rows are slots: the instance puts a texture there. The three `_VT` slots are the ordinary weapon material's maps. The names without `_VT` belong to the glass and marking materials.
- **Number** and **Colour or vector** rows are the parent's dials. Most belong to scope glass and reticles; the last column says which parent each belongs to.
- **Material setting** rows change how the material is drawn, not what it shows: the blend mode, the mask's cut-off, two-sidedness.
- **Under** is the top material of the instances that set the value, which tells you which parent the value belongs to.

What each value does is in the parameter tables further down, in GSC's own description where the graph has one.

## Every parameter of the parent materials

The tables above show what the weapon and item instances set. These show everything they could set: every parameter of each material at the top of a chain, read from the material's own graph and from the material functions it calls.

How to read them:

- **Parameters are grouped** the way the material editor groups them for an instance, by the group GSC gave each one.
- **Default** is the value an instance gets when it does not set the parameter.
- **Slider** is the range the editor's slider offers. A value outside it can still be typed.
- **GSC's description** is the text GSC wrote on the parameter in the graph, word for word. Many parameters have none.
- **In the function** under a name means the parameter is inside a material function the material calls, not in the material's own graph.
- A **Switch** is a static switch: changing it on an instance compiles a new version of the shader.

### M_PBR_FOV_OLD

377 parameters, 61 of them with a description, 272 weapon and item instances under it.

```art master M_PBR_FOV_OLD
```

### M_PBR_Cloth

156 parameters, 14 of them with a description, 92 weapon and item instances under it.

```art master M_PBR_Cloth
```

### M_PBR

403 parameters, 75 of them with a description, 80 weapon and item instances under it.

```art master M_PBR
```

### M_PBR_WeaponMark_01

23 parameters, 0 of them with a description, 13 weapon and item instances under it.

```art master M_PBR_WeaponMark_01
```

### M_PBR_WeaponGlass_01

27 parameters, 0 of them with a description, 9 weapon and item instances under it.

```art master M_PBR_WeaponGlass_01
```

### M_PBR_WeaponGlass_02_glass

16 parameters, 0 of them with a description, 5 weapon and item instances under it.

```art master M_PBR_WeaponGlass_02_glass
```

### M_PBR_Glass

183 parameters, 9 of them with a description, 4 weapon and item instances under it.

```art master M_PBR_Glass
```

### M_PBR_Glass_Emissive

265 parameters, 13 of them with a description, 4 weapon and item instances under it.

```art master M_PBR_Glass_Emissive
```

### M_PBR_Glass_TT_FOV

172 parameters, 8 of them with a description, 3 weapon and item instances under it.

```art master M_PBR_Glass_TT_FOV
```

### M_PBR_WeaponGlass_03

37 parameters, 0 of them with a description, 3 weapon and item instances under it.

```art master M_PBR_WeaponGlass_03
```

### M_PBR_WeaponGlass

22 parameters, 0 of them with a description, 2 weapon and item instances under it.

```art master M_PBR_WeaponGlass
```

### M_PBR_WeaponGlass_02_mark

13 parameters, 0 of them with a description, 2 weapon and item instances under it.

```art master M_PBR_WeaponGlass_02_mark
```

### M_PBR_Creature

126 parameters, 7 of them with a description, 2 weapon and item instances under it.

```art master M_PBR_Creature
```

### M_detectors_bear_screen

14 parameters, 0 of them with a description, 1 weapon and item instances under it.

```art master M_detectors_bear_screen
```

### M_detectors_bear_smallScreen

12 parameters, 0 of them with a description, 1 weapon and item instances under it.

```art master M_detectors_bear_smallScreen
```

### M_detector_echo_lamp

13 parameters, 0 of them with a description, 1 weapon and item instances under it.

```art master M_detector_echo_lamp
```

### M_GilkaDisplay

11 parameters, 0 of them with a description, 1 weapon and item instances under it.

```art master M_GilkaDisplay
```

### M_NumericDisplay

13 parameters, 2 of them with a description, 1 weapon and item instances under it.

```art master M_NumericDisplay
```

### M_VelesScreen

12 parameters, 0 of them with a description, 1 weapon and item instances under it.

```art master M_VelesScreen
```

### M_art_Thinfilm_VAT

53 parameters, 27 of them with a description, 1 weapon and item instances under it.

```art master M_art_Thinfilm_VAT
```

### M_Phantom_Minor_Details

2 parameters, 0 of them with a description, 1 weapon and item instances under it.

```art master M_Phantom_Minor_Details
```

### M_Kanifol01

3 parameters, 0 of them with a description, 0 weapon and item instances under it.

```art master M_Kanifol01
```

### M_ChornobylHeart

1 parameters, 0 of them with a description, 0 weapon and item instances under it.

```art master M_ChornobylHeart
```

## The three maps

An ordinary weapon material carries three textures. This is how the textures in each slot are set up across every weapon and part. A number beside a value counts the textures that have it, where they do not all agree.

```art slots
```

The pattern for the three weapon slots:

| Slot | Holds | Compression setting | sRGB | Format in the game |
|---|---|---|---|---|
| `Diffuse_VT` | The colour. | `TC_Default` | yes | `DXT1`, or `DXT5` when it carries an alpha channel |
| `Normal_VT` | The normal map. | `TC_Normalmap` | no | `BC5` |
| `RMAE_VT` | Read from its name and its setting: roughness, metallic, ambient occlusion and emissive, one per channel. | `TC_Masks` | no | `DXT1` |

All three are **virtual textures**, as the `_VT` in the slot name says, and each kind has a texture group of its own: `TEXTUREGROUP_GSC_Weapon_D`, `_N` and `_Masks`. A texture made for a weapon and set up any other way would be the odd one out among several hundred.

## Texture sizes

The size of every texture a weapon or part material uses, by the slot it fills.

```art sizes
```

## Across the whole kit

The tables above are the weapons. These are the same questions asked of every asset in the kit's packages.

### Parent materials

The parents with the most material instances directly under them. `MI_PBR_Weapons` is in the list, well below `MI_PBR_Cloth`, `MI_PBR` and `MI_PBR_Metall`.

```art census parents
```

### Texture sizes

```art census textures
```

A few sizes in that list are not powers of two. They are pictures for the interface, not textures for a model, and their sizes are explained on [Pictures and icons](/art/pictures).

### Texture groups

A texture group is the engine's bucket for streaming and quality settings. GSC added its own, named `TEXTUREGROUP_GSC_...`, by kind of asset and kind of map.

```art census groups
```

## Named, but not in the kit

Assets that a config file or another asset names and that the kit's package does not hold. Two are models under `DLCGameData/Ultimate`, content of an edition of the game that the kit does not ship. The rest are two materials under `old_weapons`, a placeholder picture and a handful of inventory pictures.

```art missing
```

The shipped config files name them all the same. What the game shows in their place was not checked.

## Where this page comes from

```art source
```

The first-person statement in the callout comes from our own work in the editor on a mod weapon. What the channels of `RMAE_VT` hold is read from the slot's name and its compression setting, and was not confirmed in the parent's graph.
