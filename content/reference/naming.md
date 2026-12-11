---
title: Asset names
description: The prefixes of the kit's asset names and the kinds of asset each one marks, counted over every asset, and the codes that quest, dialog and cutscene names use.
order: 20
status: draft
updated: 2026-12-09
game: 2.1.0
---

GSC names most assets with a prefix that says what kind of asset it is: `SM_` for a static mesh, `T_` for a texture. The table counts every prefix used by 20 assets or more, with the kinds of asset that carry it, read from all of the kit's assets. A prefix that marks more than one kind usually has a main kind and a few strays.

## The usual prefixes

| Prefix | Kind | Notes |
|---|---|---|
| `SM_` | Static mesh | `SM_wpn_` for weapon parts. |
| `SK_` | Skeletal mesh | A weapon's `SK_` is its rig, with no real geometry. |
| `SKEL_` | Skeleton | Also `SK_<name>_Skeleton` on older rigs. |
| `T_` | Texture | Inventory pictures are `T_inv_`; picture layers of a weapon part add the weapon. |
| `M_` and `MI_` | Material and material instance | |
| `MF_` | Material function | |
| `AS_` | Animation sequence (a clip) | `AS_<weapon>_fp_<action>` on a weapon, `AS_fp_<weapon>_<action>` on the player. |
| `MG_` | Animation montage | Same naming as the clips. |
| `BP_` | Blueprint | |
| `W_` | Widget Blueprint | `WE_` for GSC's editor widgets. |
| `DA_` and `DT_` | Data asset and data table | |
| `IA_` and `IMC_` | Input action and mapping context | |
| `NS_` | Niagara system | |
| `SFX_`, `VO_`, `MUS_` | Wwise events of effects, voice and music | |
| `P_` | Prefab | |
| `ABC_` | Groom binding (hair) | |

## Codes in quest, dialog and cutscene names

- **`E<number>`** is an episode of the story: `E03_MQ06_...` is episode 3.
- **`MQ<number>`** is a main quest within the episode; **`SQ<number>`** a side quest.
- Hubs and regions appear by name (`Zalesie_Hub`, `SIRCAA`).

Dialog and its runtime data use these codes most: by count, `E03_` to `E16_` are among the commonest prefixes of the kit.

## Every prefix, counted

```kit prefixes
```

## Where this page comes from

```kit source
```