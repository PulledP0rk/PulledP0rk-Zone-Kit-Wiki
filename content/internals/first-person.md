---
title: First-person rendering and animation
description: Why a new weapon's parts draw through each other in first person, where the muzzle flash is attached, how the game builds a held weapon, and the additive clips that play as full poses.
order: 40
status: draft
updated: 2026-12-09
game: 2.1.0
---

A weapon in the player's hands is drawn and animated differently from anything else in the world. These are the rules we met making new weapons.

## Parts drawing through the weapon

**Every vanilla weapon material squashes the model in first person.** The weapon materials (`MI_PBR_Weapons` under `M_PBR_FOV`) run the material function `MF_ForegroundWithShadowSwitch` on **World Position Offset**: it reprojects the model to the weapon's own field of view (`MPC_FOV.TanFOV`) and squashes its depth towards the camera (`MPC_FOV.DepthScale` = 0.225). It is switched on by the scalar `ForegroundFOVEnabled` times `MPC_FOV.IsFOVEnabled`.

A new weapon whose materials leave World Position Offset empty is drawn at true depth, while every vanilla part fitted to it is squashed towards the camera: a vanilla grip or sight then draws **through** the new handguard. This has nothing to do with Nanite. Give every material of a new weapon or part the same function on World Position Offset. Python cannot wire World Position Offset in this editor (the property is hidden from it); the wire has to be drawn in the material editor.

No vanilla material instance sets `ForegroundFOVEnabled`, so the game switches it on at run time. That is inferred from names, not watched.

Every parameter of the weapon materials is on [Materials and textures](/art/materials-and-textures).

## How a held weapon is built

- A weapon is a skeletal mesh with no real geometry (a rig) and static meshes on its bones and sockets ([Animation](/animation#how-weapon-animation-is-put-together)). In the player's hands the rig is a `WeaponInHandsMesh` component and each part a `WeaponAttachment<mesh name>` component on it.
- **Opening the inventory or the PDA holsters the weapon**: its components are destroyed, and built again on return.
- After a part is fitted, the weapon is built again with the new part hidden until its install animation shows it ([Attachments and slots](/internals/attachments#the-install-animation-decides-when-a-part-appears)).

## Where the muzzle flash is

Seen in play mode with a monitor on the effect components:

- The first-person flash and heat haze are Niagara components attached to the in-hands rig at the `SocketName` of an entry of `ParticlesBasedOnHeating`, from the weapon's player attributes.
- A part in the muzzle slot can replace an entry: its `FPParticlesBasedOnHeating` entry wins when it has the same `VFXGroupName`. The suppressor template's group is `SilencerEffect`, at the socket `SilencerMuzzle`; brakes and default muzzles have no group and replace nothing.
- The compat row's `Muzzle` socket does **not** move the flash; it moves the sound ([Attachments and slots](/internals/attachments#rules-of-the-lists)).
- Vanilla suppressors use one socket name on every weapon. A flash that follows different barrel lengths needs the socket itself to move: we put the sockets on a bone of their own and moved the bone from the weapon's Animation Blueprint by the barrel fitted.

## Additive clips that play as full poses

An additive clip (one played on top of another pose) is only valid with a pose to be additive to. A clip set to be additive to a frame of another clip (`ABPT_ANIM_FRAME`) with **no** clip named (`RefPoseSeq` empty) is invalid, and Unreal plays it as a **full pose**. On a mod weapon this showed as the gun drifting and snapping while firing in and out of aiming. The vanilla shoot clips are additive to the idle clip (hip) and the aiming idle (aim). Check `ref_pose_seq` on every new additive clip.

The clip tables on [Animation](/animation) give every clip's additive type and the clip it is additive to.

## Where this page comes from

Found while making a new rifle for the game, November 2026: the material network read in the assets, the flash and the build order watched in play mode with per-frame monitors, and the additive clips read from the assets and fixed.
