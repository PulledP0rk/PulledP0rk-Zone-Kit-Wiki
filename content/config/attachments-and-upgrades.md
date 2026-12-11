---
title: Attachments and upgrades
description: The parts fitted to a weapon (sights, silencers, magazines, grips, lasers, launchers), the upgrade trees bought from a technician, and the blueprints that unlock upgrades.
order: 55
status: draft
updated: 2026-12-08
game: 2.1.0
---

Two systems change a weapon after it is made, and they are easy to mix up.

- An **attachment** is a part on the weapon: a sight, a silencer, a magazine, a grip. It is an item, and it sits in a slot.
- An **upgrade** is a node in the tree a technician sells. It changes numbers through effects, and some upgrades put a part on the weapon as well.

They meet in three places, all on the weapon's behaviour entry, which is on the [Weapons](/config/weapons) page: the list of parts the weapon accepts, the list of parts it comes with, and the list of upgrades that can be bought for it.

| File | What it holds |
|---|---|
| `ItemPrototypes/AttachPrototypes.cfg` | The parts. |
| `UpgradePrototypes.cfg` | The upgrade nodes, for weapons and for armor. |
| `ItemPrototypes/BlueprintPrototypes.cfg` | The blueprint items that unlock some upgrades. |
| `WeaponData/WeaponGeneralSetupPrototypes.cfg` | For each weapon: `CompatibleAttachments`, `PreinstalledAttachmentsItemPrototypeSIDs` and `UpgradePrototypeSIDs`. |

## How a part gets onto a weapon

A part is described once, in the attachments file. Whether it fits a given weapon, and where on that weapon it goes, is written on the **weapon**: one entry of `CompatibleAttachments` per part the weapon accepts.

```cfg
// ItemPrototypes/AttachPrototypes.cfg : the part
EN_X4Scope_1 : struct.begin {refkey=TemplateScopeX4}
   SID = EN_X4Scope_1
   MeshPrototypeSID = EN_X4Scope_1
   Cost = 7500.0
   Weight = 0.3
struct.end

// WeaponData/WeaponGeneralSetupPrototypes.cfg : the weapon allows it
GunKharod_ST : struct.begin {refkey=TemplateRifle}
   CompatibleAttachments : struct.begin {bskipref}
      [5] : struct.begin
         AttachPrototypeSID = EN_X4Scope_1
         Socket = X4ScopeSocket
      struct.end
   struct.end
struct.end
```

The weapon's list is the one the game checks when a part is fitted. The part has a list of its own, `FittingWeaponsSIDs`, which names the weapons for the part's description. The shipped files keep the two in step; whether anything but the description reads the part's list is not confirmed.

A part reaches a weapon in one of three ways.

1. **It comes with the weapon.** The weapon's `PreinstalledAttachmentsItemPrototypeSIDs` lists it. Most weapons ship their magazine this way, and their iron sights and bare muzzle.
2. **The player fits it by hand.** The part is an item in the inventory, with a price and a weight.
3. **An upgrade puts it on.** The upgrade's `AttachPrototypeSIDs` names it. Grips, lasers, muzzle brakes and rails are of this kind: their templates set a price of zero and `bPermanent`, because they are never loose items.

## Type and slot

Every part has two classifications, and they are not the same thing.

- **`AttachType`** says what the part **is**: a scope, a silencer, a magazine.
- **`Slot`** says where it **mounts**.

Several types share a slot. A silencer and a muzzle brake both mount on the barrel, and a grip and a grenade launcher both mount on the handguard.

A slot holds one part. Fitting a part first removes whatever part is already in that slot. So the slot, not the type, decides what cannot be on the weapon together.

The file's templates set both values, and a real part inherits them:

| Template | `AttachType` | `Slot` | `bPermanent` |
|---|---|---|---|
| `TemplateScope`, `TemplateScopeX2`, `X3`, `X4`, `X8` | `Scope` | `Scope` | not set |
| `IronsightTemplate` | `IronSight` | `Scope` | not set |
| `SilencerTemplate` and its four class templates | `Silencer` | `Barrel` | not set |
| `MuzzleTemplate` | `Muzzle` | `Barrel` | `true` |
| `DefaultMuzzleTemplate` | `Muzzle` | `Barrel` | `false` |
| `GripTemplate` | `Grip` | `Handguard` | `true` |
| `UnderbarrelTemplate` | `GrenadeLauncher` | `Handguard` | not set |
| `LaserTemplate`, `LaserHPTemplate` | `Lasersight` | `Lasersight` | `true` |
| `MagTemplate`, `PairedMagTemplate`, `BigMagTemplate`, `HugeMagTemplate` | `Magazine` | `Magazine` | not set |
| `RailTemplate` | `PlankScope` | `PlankScope` | `true` |

"Not set" means the value of `TemplateAttach`, which is `false`. The one underbarrel shotgun, `EN_BuckLaunch_1`, inherits `UnderbarrelTemplate` and changes its type to `Shotgun`.

Three more keys decide how parts live together.

**`bPermanent`.** The player cannot take a permanent part off by hand, and it does not turn into an inventory item when it leaves the weapon. It can still be replaced, by another part in its slot or by an upgrade.

**`HideOnAttachPrototypeIDInstalled`.** The part's model is hidden while one of the listed parts is on the weapon. The bare muzzle is hidden by every silencer and muzzle brake, the iron sights by every scope, and a grip by an underbarrel launcher. The part stays installed. Seen in play: the part is hidden only when the listed part is installed after it.

**`AdditionalRestoreSlots`.** When the part is taken off, the weapon gets back the parts it comes with for the part's own slot and for each slot listed here. Two shipped parts use it. `TopRailGrim` is a rail in the `PlankScope` slot that lists `Scope`. `MagFedM860` sits in the `Flashlight` slot, which that shotgun has no other use for, and lists `Barrel`.

> [!WARNING]
> A weapon that takes magazines must not be left with nothing in its `Magazine` slot. Tested in the editor: after a magazine is taken off in the inventory, the screen looks up the part in that slot without checking that there is one, and a weapon with no magazine to fall back on crashed the game. Nearly every shipped weapon whose magazine the player can change lists a magazine among the parts it comes with, and that one goes back on when another is taken off.

## The parts

```config file ItemPrototypes/AttachPrototypes
Every part that goes on a weapon: sights, silencers and muzzle devices, magazines, grips, lasers, rails and underbarrel launchers.
```

`TemplateAttach` inherits the base item and adds one block for each kind of part: `Magazine`, `Scope`, `IronSight`, `ShootingAttach`, `WeaponFlashlight`. A part fills in the block of its own kind and leaves the others alone. The keys every part shares come first.

```config keys ItemPrototypes/AttachPrototypes
@skip Magazine, Scope, IronSight, LaserSight, ShootingAttach, WeaponFlashlight, FPParticlesBasedOnHeating
AttachType: What the part is. The config writes `Lasersight`; the game's own name for it is `LaserSight`, and the file is read without regard to case.
Slot: Where the part mounts. One part per slot.
AdditionalRestoreSlots: See above.
bPermanent: See above.
HideOnAttachPrototypeIDInstalled: See above.
InventoryActionTime: Seconds it takes to fit the part by hand.
CanHoldBreath: Whether the breath can be held while aiming through this sight. `true` on the 3x, 4x and 8x scope templates and on one built-in scope.
EffectPrototypeSIDs: The effects the part gives the weapon while it is fitted, as entries of `EffectPrototypes.cfg`. This is where a part's numbers come from: a scope's magnification, a silencer's quietness, a heavy magazine's slower aiming.
LayerImagePriority: The order in which the part's picture is drawn over the weapon. Only the upgrade screen uses it; a higher number is drawn later and so on top, a number below zero is drawn under the weapon itself, and two parts with the same number come out in reverse order.
SortGroup: The shipped parts use `Up` for sights, `Left` for silencers, `Right` for magazines and `Down` for underbarrel launchers, which reads as the four sides of the attachment selector shown while the weapon is in the hands.
SortPriority: The part's place inside its group.
MeshPrototypeSID: The part's model, as an entry of `MeshPrototypes.cfg`.
MeshInWorldPrototypeSID: The model of the part lying in the world, where that differs.
FittingWeaponsSIDs: The weapons the part's description names.
LocalizationSID: The part whose name and description this one shows.
Cost: The templates of grips, lasers, muzzle devices and rails set `0`: those parts are not sold loose.
AttachInstallSound: The sound of fitting a part. Set once, on the template.
AttachUninstallSound: The sound of taking one off.
```

### Magazines

The magazine decides how many rounds the weapon holds. The weapon's own `MaxAmmo` is only a default, and GSC's comment beside it says it is usually overridden by the magazine.

```config keys ItemPrototypes/AttachPrototypes
@under Magazine
MaxAmmo: The capacity the weapon has with this magazine.
IsTwinMagazine: Two magazines joined together. The five paired magazines set it.
BindBulletsToAttach: Read from its name: the rounds stay with the magazine when it is taken off. `true` on four shipped magazines.
HasMultipleMeshes: The magazine has more than one model, listed in `MeshArray`.
MeshArray: The models of the magazine in its different states, so that it is seen to empty.
MeshArray[].MagazineMeshType: The state the model is for. `LeftEmpty` and `RightEmpty` are for paired magazines.
PhysicsInteractionPrototypeSID: How the dropped magazine behaves as an object.
AttachSelectorMagIcon: The magazine's picture in the attachment selector.
```

### Sights

A scope's magnification is not in its `Scope` block. It is an effect in the part's `EffectPrototypeSIDs`, such as `AimingFOVX4Effect`, which narrows the field of view while aiming. The `Scope` block holds the zoom steps, the mask of the lens and the blur of what is outside it.

```config keys ItemPrototypes/AttachPrototypes
@under Scope
ZoomCoefficients: The zoom steps of a scope that can change magnification. Every shipped scope has the single step `1.0`.
BaseZoomCoefficientIndex: The step the scope starts on.
ChangeZoomScopeSound: The sound of changing step.
bOverrideAimingEffects: The scope replaces the weapon's own aiming effects with the ones listed below.
AimingEffects.PlayerOnlyEffects: The effect applied while aiming through the scope: the blur of the edges.
AimingCutoutRadius: The size of the lens opening on the screen.
AimingCutoutThreshold: `0.9` on the four templates of magnifying scopes, and `0.3` on every scope that sets its own.
```

```config keys ItemPrototypes/AttachPrototypes
@only IronSight
IronSight: Iron sights can be two models, a front post and a rear notch, each on its own socket.
IronSight.MeshArray[].MeshPrototypeSID: The model of one piece.
IronSight.MeshArray[].Socket: The socket on the weapon that piece goes on.
```

### Lasers, launchers and the flashlight

```config keys ItemPrototypes/AttachPrototypes
@only LaserSight, ShootingAttach, WeaponFlashlight
LaserSight: The beam of a laser sight: how far it reaches and what it looks like.
LaserSight.MaxLaserDistance: How far the beam reaches, in centimetres.
LaserSight.StartSocketName: The socket the beam starts from.
LaserSight.VFXPath: The beam as others see it.
LaserSight.PlayerVFXPath: The beam as the player sees it.
ShootingAttach: For a part that fires by itself.
ShootingAttach.WeaponPrototypeSID: An underbarrel launcher is a second weapon. This names the weapon entry that is its behaviour, with ammunition, sounds and reloading of its own.
WeaponFlashlight.FlashlightPrototypeID: The flashlight this part is, by number, in `FlashlightPrototypes.cfg`. Only the template sets it.
```

### Muzzle flash

A part can bring a muzzle flash of its own. Silencers use it to replace the weapon's flash with a smaller one.

```config keys ItemPrototypes/AttachPrototypes
@under FPParticlesBasedOnHeating[]
VFXGroupName: The name of the group. Most weapons list an empty group named `SilencerEffect` in their attributes entry, and the silencers carry a group of that name, so the name looks to be how the part's flash takes the place of the weapon's. Read from the data, not confirmed in the game.
Shooting: The flash of a shot.
Shooting.SocketName: The socket it appears at.
Shooting.MinHeatingValueToAppear: The heat the weapon needs before the effect shows.
PostShooting: What the muzzle gives off after firing, once the weapon is hot enough.
```

## Upgrades

```config file UpgradePrototypes
Every upgrade a technician can sell, for weapons and for armor: what it costs, what it needs, and the effects and parts it gives.
```

One entry is one node of an upgrade tree. All of them inherit the `[0]` block at the top of the file. Weapon nodes and armor nodes are in the same file and use the same keys.

A weapon's tree is not stored as a tree. The weapon's behaviour entry lists its nodes in `UpgradePrototypeSIDs`, and each node says by itself where it sits on the screen and which other nodes it depends on.

```cfg
GunKharod_Upgrade_Stock_2_1 : struct.begin {refkey=[0]}
   SID = GunKharod_Upgrade_Stock_2_1
   BaseCost = 8200
   HorizontalPosition = 1
   VerticalPosition = EUpgradeVerticalPosition::Top
   UpgradeTargetPart = EUpgradeTargetPartType::Stock
   EffectPrototypeSIDs : struct.begin
      [0] = RecoilPos10Effect
   struct.end
   RequiredUpgradePrototypeSIDs : struct.begin
      [0] = GunKharod_Upgrade_Stock_1
   struct.end
   BlockingUpgradePrototypeSIDs : struct.begin
      [0] = GunKharod_Upgrade_Stock_2_2
   struct.end
struct.end
```

This node is in the stock section, second column, top row. It lowers recoil by 10 percent, it can be bought once `Stock_1` is, and buying `Stock_2_2` locks it for good.

### Upgrades and modules

`IsModification` splits the nodes into two kinds.

| | Upgrade | Module |
|---|---|---|
| `IsModification` | `false` | `true` |
| On the screen | The panel above the part's dot | The panel below it |
| What it can give | Effects | Effects and parts |
| After buying | Permanent | Can be switched off and on again |

Parts are put on the weapon only by a node with `IsModification = true`.

```config keys UpgradePrototypes
@only IsModification, EffectPrototypeSIDs, AttachPrototypeSIDs
IsModification: `true` makes the node a module.
EffectPrototypeSIDs: The effects the node gives while it is active, as entries of `EffectPrototypes.cfg`. Most nodes have one.
AttachPrototypeSIDs: The parts a module puts on the weapon, as entries of `AttachPrototypes.cfg`.
```

How an effect changes a weapon's number is the same for parts and for upgrades. The result is the base value plus every absolute effect of that kind, times one plus the sum of the percent effects of that kind. Three effects of `-10%` on recoil make it 30 percent lower, not 27.1.

The effects themselves are on the [Effects and damage](/config/effects) page.

### What a node needs

```config keys UpgradePrototypes
@only RequiredUpgradePrototypeSIDs, BlockingUpgradePrototypeSIDs, InterchangeableUpgradePrototypeSIDs, RequiredItemPrototypeSIDs, HiddenWihoutItem, RequiredGlobalVariables, BlockingGlobalVariables, Skills
RequiredUpgradePrototypeSIDs: Nodes that come first. Buying the node needs **any one** of them to be active, but switching a module back on needs **all** of them.
BlockingUpgradePrototypeSIDs: The node is locked once any node in this list has been **bought**. The lock is permanent, which is how the game makes two upgrades a choice.
InterchangeableUpgradePrototypeSIDs: Buying this node switches the listed nodes off. Modules that share a place, such as two lasers for one rail, name each other here and can be swapped back and forth.
RequiredItemPrototypeSIDs: An item the player must own: a blueprint from `BlueprintPrototypes.cfg`.
HiddenWihoutItem: The node is not shown at all until the required item is owned. The spelling is the game's own.
RequiredGlobalVariables: Set only on the base block, with an empty entry. No shipped node uses it.
BlockingGlobalVariables: Set only on the base block, with an empty entry. No shipped node uses it.
Skills: Set only on the base block, with an empty entry. No shipped node uses it.
```

The parts a module gives are also subject to the weapon's `CompatibleAttachments` entries, which can name upgrades in `RequiredUpgradeIDs` and `BlockingUpgradeIDs`. Those two lists gate fitting a part **by hand** only. A part an upgrade gives is put on regardless.

### Where a node sits on the screen

The upgrade screen shows the weapon with up to five dots on it, one for each part named in `UpgradeTargetPart`. Where each dot is on the picture is set on the weapon item, in `SectionSettings`, described on the [Weapons](/config/weapons) page.

```config keys UpgradePrototypes
@only UpgradeTargetPart, HorizontalPosition, VerticalPosition, ConnectionLines
UpgradeTargetPart: Which dot the node belongs to. Armor nodes use the same five names as places on the screen.
HorizontalPosition: The column inside the panel. A panel has three columns, `0` to `2`, and a node given a higher number is made but never shown.
VerticalPosition: `Top` puts the node in the first row of its column. `Down` puts it after what is already there.
ConnectionLines: Read from its name and values: the connecting lines drawn from the node.
```

### Name, price and picture

```config keys UpgradePrototypes
@only SID, ID, Text, Hint, Image, Icon, BaseCost, DiscountCoefficient, RepairCostModifier, LocalizationSID, UpgradeSound, UpgradeModificationSound, UpgradeCancelSound
SID: The node's name. Weapons, armor and technicians list nodes by it.
ID: A number that 90 nodes carry. Several nodes share one, so it does not identify a node.
Text: The name of the upgrade, as the name of a text entry. About twenty armor nodes hold the words themselves.
Hint: The description of the upgrade, in the same way.
Image: The large picture shown for the node.
Icon: The small symbol of what the node improves.
BaseCost: The price before the technician's terms.
RepairCostModifier: `0.2` on the base block. No node changes it.
LocalizationSID: The node whose texts this one uses.
```

### Who sells an upgrade

Being in the weapon's list makes a node part of the tree. It does not make it for sale. A technician offers only the nodes named in the `Upgrades` list of that NPC's entry in `NPCPrototypes.cfg`, on the [NPCs and factions](/config/npcs) page. The other nodes of the tree are shown as blocked.

A weapon can also come with nodes already active, through `PreinstalledUpgrades` on the weapon item.

## Blueprints

```config file ItemPrototypes/BlueprintPrototypes
The blueprint items that unlock particular upgrades once the player has found them.
```

A blueprint is an item with almost nothing in it. It is hidden in the player's inventory, weighs nothing, and exists so that an upgrade can ask for it in `RequiredItemPrototypeSIDs`.

Every blueprint inherits `BlueprintTemplate` and sets two things.

```config keys ItemPrototypes/BlueprintPrototypes
LocalizationSID: The texts the blueprint shows. Blueprints point it at the name of an upgrade.
FittingWeaponsSIDs: The weapon or the armor the blueprint is for.
InvisibleInPlayerInventory: `true` on the template: a blueprint the player owns is not shown among the items.
```

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. What a key does is taken from GSC's comments in the files where there is one (marked as such), from the shipped values, and from the key's name. Statements marked "tested" or "seen in play" were tried in the editor's play mode. Where a note only describes the shipped values, or says it is read from a name, it is because we have not confirmed what the key does in the game.
