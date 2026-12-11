---
title: Attachments and slots
description: How the game handles weapon attachments: the two enums of type and slot, one part per slot and per type, the values a mod can safely add, invisible parts and the slots that must never be empty, the install animation gate, and what dropped weapons show.
order: 10
status: draft
updated: 2026-12-09
game: 2.1.0
---

A weapon's parts are attachment prototypes (`AttachPrototypes`), fitted where the weapon's `CompatibleAttachments` list allows ([Attachments and upgrades](/config/attachments-and-upgrades), [Weapons: Attachments](/weapons/attachments)). This page is how the game treats them once fitted.

## Two enums: type and slot

Every attachment has an `AttachType` (what it is) and a `Slot` (where it mounts).

| `EAttachType` | Value |
|---|---:|
| Silencer | 0 |
| Muzzle | 1 |
| FlashSuppressor | 2 |
| Scope | 3 |
| Grip | 4 |
| GrenadeLauncher | 5 |
| Shotgun | 6 |
| WeaponFlashlight | 7 |
| LaserSight | 8 |
| Magazine | 9 |
| IronSight | 10 |
| PlankScope | 11 |
| GetCount | 12 |

The type values were read from the editor's enum.

| `EAttachSlot` | Value |
|---|---:|
| None | 0 |
| Scope | 2 |
| Handguard | 3 |
| Magazine | 4 |
| PlankScope | 5 |
| GetCount | 8 |
| Barrel, Flashlight, Lasersight | 1, 6 and 7 |

The slot values of Scope, Handguard, Magazine, PlankScope and the refused 0 and 8 are certain. Barrel, Flashlight and Lasersight take the three values left; which has which is not known.
Several types share a slot: the Barrel slot holds muzzle devices and suppressors, the Handguard slot grips and underbarrel launchers, the Scope slot scopes and iron sights. **`Barrel` is the muzzle device slot**, not the barrel itself.

## One part per slot

Fitting a part removes up to two parts already in the same slot before adding it, `bPermanent` or not. The factory parts (`PreinstalledAttachmentsItemPrototypeSIDs`) are installed one per slot. So a slot holds one part.

`bPermanent` does not protect a part from this. It stops the **player** from removing the part, and it keeps the part out of the inventory as an item.

### Borrowing and adding slots

- **`AdditionalRestoreSlots`** on an attachment gives the weapon extra slots while that part is fitted. The game uses it twice: the Grim's custom top rail sits in its own `PlankScope` slot and restores `Scope`, so buying the rail is what lets the weapon take optics; the M860's magazine conversion parks in the unused `Flashlight` slot and restores `Barrel`. It is the cleanest way to make a new part add a rail. Not tested: restoring a slot the weapon never had, or two parts restoring different slots at once.
- **A weapon that needs parts in more slots than the game has** can use a new slot number (below).

## One fitted part per type, too

- **On the model, each type has one bucket.** The first-person, holstered and dropped models are built one bucket per `AttachType`, destroyed and rebuilt when parts change: the last part of a type built wins. Two fitted parts of one type means one of them is not drawn.
- **The in-hand attachment selector removes by type.** Removing a part takes the first installed part of that type, whatever its slot or ID. A muzzle brake of type `Muzzle` in a slot of its own, next to a default muzzle of type `Muzzle` in the Barrel slot, was removed together with every suppressor removal (seen in play mode).

So give a new family of parts its own type and its own slot, and never let a weapon carry two fitted parts of one type.

## Values a mod can add

Tested in play mode: the config parser turns an enum name it does not know into 0 (or `None` for a slot), but **a number is stored as it is**, with no check. And at run time types and slots are single bytes compared to fixed values. So a mod can add its own types and slots as numbers (`AttachType = 200`, `Slot = 200`):

- **Safe: types 14 to 255, slots 10 to 255.** We recommend 200 to 250, out of reach of the game's own enums growing.
- **Never slot 0 or 8.** The slot lookup refuses them: a part in slot 8 is fitted, evicts others, and then cannot be removed by an upgrade's revert. Slot 0 parts are skipped by the factory pass.
- **Avoid slots 2 and 5.** A part in slot 2 (or 5 when 2 is empty) counts as a scope for the aiming animation.
- **Avoid types 12 and 13 and slot 9**: 12 is the enum's count, the default the attachment template inherits, and 13 and 9 are added by the engine as each enum's maximum.
- The game treats only types 0 to 11 specially. A new type is not special anywhere, with one exception: the player's foregrip pose needs the part in the Handguard slot to be of type `Grip` (4). Keep handguards that carry a foregrip on `Grip`.
- Saves keep parts by ID, and the type is read again from the prototype on load, so renumbering a family does not break saves.

Tested in play mode with custom types and slots from 14/10 up to 210/210: parsing, factory parts, first person, dropping, and live upgrade swaps and reverts all behaved like the game's own values. `FlashSuppressor` (2), which the game ships no part of, also works.

## Slots that must never be empty

- **The Magazine slot (4).** The inventory screen asks for a weapon's magazine after taking a magazine off and before fitting one, and uses the answer without checking it. A weapon with no magazine at that moment crashes the game (seen in play mode). A "no magazine" state needs an invisible factory magazine (a tiny mesh, `Magazine.MaxAmmo = 0`), declared like a real magazine (`MeshArray` with full and empty meshes, `HasMultipleMeshes = true`) so that removing a magazine also removes its models.
- **The Barrel slot, for suppressors.** Fitting a suppressor from the quick selector aborts when the slot has no occupant. The game's `DefaultMuzzleTemplate` parts exist for this: an invisible default muzzle.
- **An invisible part needs a mesh.** A part whose mesh prototype does not resolve shows the engine's placeholder backpack model (`SM_cha_bpa_01`), not nothing. Use a real mesh with one tiny triangle; a mesh with no triangles fails the cook.

## The install animation decides when a part appears

Traced in play mode with a per-frame monitor: when the inventory closes after a part was fitted, the game re-equips the weapon. The new part is built **hidden**; the game plays the entry of the weapon's first-person animation collection for that part's ID (`AttachingBySID[<part>]`), a notify in its montage builds the part in the left hand, and the montage reveals it on the weapon.

- **No entry for the part's ID: the part is fitted but never shown**, until something else rebuilds the weapon.
- **An entry with empty clips**: the part shows at once, but the player stays stuck in the attaching state (no aiming, no selector) until a reload or the inventory interrupts it. An entry needs two real attach clips. A copy of the weapon's raise clips with the attach notify early in the hands clip worked for every part.
- Removing parts tolerates empty detach clips.

Every new part on a weapon needs an `AttachingBySID` entry in that weapon's collection ([Player animation collections](/animation/player-collections)), and in the third-person collection if NPCs use it.

## Rules of the lists

- **One row per part.** `CompatibleAttachments` is a map by part ID: a second row for the same part replaces the first, gates and socket included. To mount a suppressor at a different place on each barrel, use a different part for each barrel.
- **Hide lists** (`HideOnAttachPrototypeIDInstalled`) hide the hider's whole type bucket with `SetHiddenInGame`, and only when the hiding part is installed after the hidden one.
- **The compat row's `Muzzle` socket moves the sound**, not the flash: the last install or removal of a type 0 or 1 part sets the socket of the weapon's sound emitters (`WeaponAkComponent`, `LastBulletAkComponent`), which is also what the game returns as the muzzle's position. Removing the part puts back the weapon's `MuzzleSocketName`. The visible flash is on [First-person rendering and animation](/internals/first-person).
- **Dead fields.** The effects `OpenSlotForAttachments` and `AddAttachment` are parsed and stored but never read. `AdditionalPlankMeshPrototypeSID` and `AdditionalPlankSocket` appear in shipped config files but are not keys the game knows.
- **Requirements of other parts do not exist.** A compat row is gated only by upgrades (`RequiredUpgradeIDs` all active, `BlockingUpgradeIDs` any active); no field makes a part require another part. Upgrade grants, factory parts and `AttachToWeapon` ignore the gates.

## What a dropped weapon shows

- A dropped weapon draws at most one part per type, the last installed. Giving each family its own type makes a full build show on the ground.
- Parts on a dropped weapon are placed at the **sockets of the weapon's world mesh**, a static mesh, not the first-person rig. A world mesh without those sockets draws every part at its origin ("the magazine inside the receiver"). Copy the rig's sockets onto the world mesh.

## Parts as items in the world

A part that becomes an item dropped in the world needs collision on its mesh, or it hangs in the air and cannot be picked up. Of the game's 58 permanent parts with a mesh, 54 have none (muzzle brakes, grips, lasers, rails); the parts that are items do, typically one simple shape with the body setup `PM_SmallItems` and the profile `BlockAll`. Copy such a mesh into the mod and add a simple shape before using it as an item.

## Where this page comes from

Tested in play mode in October and November 2026, mostly on a mod rifle and the game's M860 and Kharod. Values tested in the packaged game: the custom types and slots of a released weapon mod.
