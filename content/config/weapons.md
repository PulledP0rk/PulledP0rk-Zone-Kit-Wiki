---
title: Weapons
description: The four layers a firearm is made of (the item, its behaviour, its attributes and its settings for the player and for NPCs), and the files beside them for melee, projectiles, explosions, camera shake and aim assist.
order: 50
status: draft
updated: 2026-12-08
game: 2.1.0
---

A weapon is not one block in one file. It is an item, and the item points at three more entries that say how the weapon behaves, how it looks in somebody's hands and how hard it hits. This page goes through those layers one at a time, then through the smaller files a weapon refers to.

Two things that belong to weapons have pages of their own:

- The parts fitted to a weapon and the upgrades bought for it: [Attachments and upgrades](/config/attachments-and-upgrades).
- The base item every weapon inherits, and ammunition: [Items](/config/items).

## How a weapon is put together

The weapon item is the entry everything else refers to: loot lists, traders, quests. It carries the facts of an inventory item and three names. Each name is an entry in another file.

```cfg
// ItemPrototypes/WeaponPrototypes.cfg
GunKharod_ST : struct.begin {refkey=TemplateRifle}
   SID = GunKharod_ST
   Weight = 3.3
   Cost = 28000.0
   GeneralWeaponSetup = GunKharod_ST
   PlayerWeaponAttributes = GunKharod_ST_Player
   NPCWeaponAttributes = GunKharod_ST_NPC
struct.end
```

| Layer | File | What it holds |
|---|---|---|
| The item | `ItemPrototypes/WeaponPrototypes.cfg` | Weight, price, picture, durability, and the three names. |
| Behaviour | `WeaponData/WeaponGeneralSetupPrototypes.cfg` | How the weapon works whoever holds it: fire rate, recoil, spread, jams, reloading, ammunition, the parts it accepts, its upgrades, its sounds. |
| Attributes | `WeaponData/WeaponAttributesPrototypes/`, one file for the player and one for NPCs | How it is shown in that holder's hands: the animation blueprint and the muzzle flash. For NPCs also how they shoot it. |
| Settings | `WeaponData/CharacterWeaponSettingsPrototypes/`, one file for the player and one for NPCs | What a hit does when that holder fires: damage, armor piercing, range, bleeding, noise. |

The item names the behaviour entry and the two attributes entries. The settings are one step further on: an attributes entry names the settings entry it uses.

```cfg
// WeaponData/WeaponAttributesPrototypes/PlayerWeaponAttributesPrototypes.cfg
GunKharod_ST_Player : struct.begin {refurl=../WeaponAttributesPrototypes.cfg;refkey=TemplateWeapon}
   SID = GunKharod_ST_Player
   DefaultWeaponSettingsSID = GunKharod_ST_Player
struct.end
```

Attributes and settings exist twice because the player and the NPCs do not use the same numbers. The same rifle does 18 damage in the player's hands and 9 in an NPC's.

```cfg
// WeaponData/CharacterWeaponSettingsPrototypes/PlayerWeaponSettingsPrototypes.cfg
GunKharod_ST_Player : struct.begin {refurl=../CharacterWeaponSettingsPrototypes.cfg;refkey=TemplateRifle}
   SID = GunKharod_ST_Player
   BaseDamage = 18.0
   ArmorPiercing = 3.0
struct.end

// WeaponData/CharacterWeaponSettingsPrototypes/NPCWeaponSettingsPrototypes.cfg
GunKharod_ST_NPC : struct.begin {refurl=PlayerWeaponSettingsPrototypes.cfg;refkey=GunKharod_ST_Player}
   SID = GunKharod_ST_NPC
   BaseDamage = 9.0
struct.end
```

Note what the NPC entry inherits. It is the **player's** entry for the same weapon, from the other file, so an NPC value that is not written is the player's value.

So a weapon that is new from the ground up is five entries: the item, the behaviour, player attributes, player settings, and the NPC pair. A variant of an existing weapon can be one entry: an item that inherits the original and points at the same behaviour, attributes and settings.

> [!NOTE]
> The tables count only the places a key is **written**. A key that every weapon has can show as used once, because it is set in a template and never touched again. How inheritance works is on [The config file format](/config/file-format).

## The weapon item

```config file ItemPrototypes/WeaponPrototypes
Every weapon as an inventory item: its weight, price, picture and durability, and the names of the entries that make it work.
```

The file opens with eight templates. `TemplateWeapon` inherits the base item, and `TemplatePistol`, `TemplateSMG`, `TemplateRifle`, `TemplateMG`, `TemplateShotgun`, `TemplateDMR` and `TemplateSniper` inherit that. A class template sets the equipment slot, the size in the inventory and the sound set of its class.

The entries after the templates are of three kinds:

- **Real weapons**, each with a model of its own.
- **Guard copies.** The 32 entries named `GuardGun...` inherit a real weapon and change almost nothing as items. What sets them apart is further down the chain: their NPC settings entries all give a base damage of 500, where the ordinary weapons have one or two digits.
- **Named variants.** Unique and faction versions inherit a real weapon and change the price, the durability, the picture or the parts it comes with. No new model is involved.

```config keys ItemPrototypes/WeaponPrototypes
@skip SectionSettings
MeleeWeaponSID: The strike made with the weapon itself, as an entry of `MeleeWeaponPrototypes.cfg`. The template sets `WeaponButt` for every firearm.
MeshPrototypeSID: The model held in the hands, as an entry of `MeshPrototypes.cfg`.
MeshInWorldPrototypeSID: The model of the weapon lying in the world.
GeneralWeaponSetup: The behaviour entry, in `WeaponGeneralSetupPrototypes.cfg`.
PlayerWeaponAttributes: The attributes entry used when the player holds the weapon.
NPCWeaponAttributes: The attributes entry used when an NPC holds it.
BaseDurability: The durability of a new weapon, in points. Each shot takes `DurabilityDamagePerShot` points off, which is a key of the weapon settings.
PreinstalledUpgrades: Upgrades the weapon already has when it is created, as entries of `UpgradePrototypes.cfg`. Any entry here also puts the "modified" marker on the weapon's inventory tile.
ItemSlotType: `Pistol` on the pistol template, `PrimaryWeapon` on the other class templates.
EffectPrototypeSIDs: Effects the weapon always carries. The only one shipped is `CanToggleOffsetAiming`, on the pistol template and on two weapons.
StatisticIconImagePath: The picture of the weapon in the PDA's statistics.
ForceFeedbackSID: Read from its name and values: the weapon whose controller vibration this one uses. Every value is a weapon name.
LocalizationSID: The weapon whose name and description this one shows. Variants point it at the original.
IsQuestItem: See quest items on the [Items](/config/items) page.
```

### The upgrade screen layout

`SectionSettings` has nothing to do with how the weapon shoots. It places the five dots of the upgrade screen on the picture of the weapon, one entry per part of the weapon.

The list is used only when it has **exactly five** entries, one for each of `Barrel`, `Handguard`, `Body`, `PistolGrip` and `Stock`. A weapon with no list, or with a different number of entries, is not laid out at all, and the screen keeps the dots where the last weapon left them.

```config keys ItemPrototypes/WeaponPrototypes
@under SectionSettings[]
SectionIsEnabled: `false` hides this part's dot.
UpgradeTargetPartType: Which part of the weapon the entry is for.
LeftPosition: The dot's place, measured from the centre of the weapon picture.
TopPosition: The dot's place, measured from the centre of the weapon picture.
RightPoition: The width of the section's box. The spelling is the game's own, and the key has to be written this way.
BottomPosition: The height of the section's box.
ModuleLineDirection: Which side of the dot the modules panel opens to.
UpgradeLineDirection: Which side of the dot the upgrades panel opens to.
```

## Behaviour

```config file WeaponData/WeaponGeneralSetupPrototypes
How each weapon works whoever holds it: firing, recoil, spread, jams, reloading, ammunition, the parts it accepts and its sounds.
```

This is the big one. `TemplateWeapon` at the top of the file lists every key with a default, about 200 of them, and GSC's own section comments in it are the grouping used below.

Ten class templates inherit it: `TemplatePistol`, `TemplateSMG`, `TemplateMAC`, `TemplateRifle`, `TemplateRifleSingleFire`, `TemplateMG`, `TemplateShotgun`, `TemplateDMR`, `TemplateSniper` and `TemplateGLaunch`. A weapon inherits a class template or another weapon.

```config keys WeaponData/WeaponGeneralSetupPrototypes
@only SID, WeaponType
SID: The name the weapon item gives in `GeneralWeaponSetup`.
WeaponType: A coarse class. Only templates and a few weapons set it; what a weapon is like comes from the template it inherits, not from this key.
```

### Aiming and handling

```config keys WeaponData/WeaponGeneralSetupPrototypes
@only AimingTime, OffsetAimingTime, LeanAimingTime, LeanAimingRestoreTime, AimingFOVModifier, OffsetAimingFOVModifier, AimingMovementSpeedModifier, AimVFXSocketMinAlpha, AimingCurve, AimingWeaponFOVCurve, OffsetAimingWeaponFOVCurve, AimingEffects, OffsetAimingConditionSID, ToggleOffsetAimingConditionSID, HoldBreathDrainModifier, ShowEquipmentTime, HideEquipmentTime, CrosshairType, ShowCrosshair, HipMouseAimAssistPresetSID, HipGamepadAimAssistPresetSID, AimMouseAimAssistPresetSID, AimGamepadAimAssistPresetSID
AimingTime: Seconds to bring the sights up.
OffsetAimingTime: The same for the canted sights, the second way of aiming that some weapons have.
LeanAimingTime: GSC's comment in the file: "aim time when auto avoid cover".
AimingFOVModifier: Multiplies the field of view while aiming. Below `1` is a zoom.
OffsetAimingFOVModifier: The same for the canted sights.
AimingMovementSpeedModifier: Multiplies walking speed while aiming.
AimingEffects: Effects applied while aiming. `PlayerOnlyEffects` is the blur of the background, and applies only when the player aims.
OffsetAimingConditionSID: GSC's comment in the file: "This condition is called on Weapon Owner". A condition from the bool providers on the [Effects and damage](/config/effects) page that says whether the canted sights may be used.
ToggleOffsetAimingConditionSID: GSC's comment in the file: "This condition is called on Weapon".
HoldBreathDrainModifier: Multiplies how fast holding the breath drains.
ShowEquipmentTime: Seconds to draw the weapon.
HideEquipmentTime: Seconds to put it away.
CrosshairType: The crosshair shape when not aiming.
HipGamepadAimAssistPresetSID: The aim assist used on a gamepad when firing from the hip. See aim assist at the end of this page.
AimGamepadAimAssistPresetSID: The aim assist used on a gamepad while aiming.
HipMouseAimAssistPresetSID: `Empty` on the template and never set by a weapon.
AimMouseAimAssistPresetSID: `Empty` on the template and never set by a weapon.
```

### Firing

```config keys WeaponData/WeaponGeneralSetupPrototypes
@only BoltActionState, AmmoPerShot, ShootingAnimationNumberToSkip, FireInterval, FireIntervalModifiers, RecoilInterval, FireTypes, FireQueueCount, DefaultFireType, ShouldOverrideCooldownAfterShots, NumberOfShotsBeforeDelay, PostShotDelay, ShootCameraShakePrototypeSID, SpeedCoef, ProjectileSpawnOffset, LastClipBulletsCount, LastTotalBulletsCount, LastClipBulletsDamageModifier, LastTotalBulletsDamageModifier
AmmoPerShot: GSC's comment in the file: "how many ammo will be spend each shot".
FireInterval: Seconds between two shots. `0.1` is 600 rounds a minute, `0.085` about 706.
RecoilInterval: A stat of its own, changed by its own kind of effect and not by an effect on `FireInterval`. Shipped weapons give it the same number as `FireInterval` or one close to it.
FireTypes: The fire modes the weapon can be switched between.
FireQueueCount: How many rounds a burst fires, for the `Queue` mode.
DefaultFireType: The mode a new weapon is in.
ShootCameraShakePrototypeSID: The camera shake of a shot, as an entry of `CameraShakePrototypes.cfg`.
ShouldOverrideCooldownAfterShots: Set on one weapon only, with the two keys below it.
```

A fire-rate change made through an effect multiplies the interval. A stat is its base value plus the absolute effects, times one plus the sum of the percent effects. So an effect of `-10%` on `FireInterval` shortens the interval and makes the weapon fire **faster**.

### Recoil

The path the camera takes is not in the config. `CameraRecoilPatternPath` names an asset, and the asset holds a small picture with one dot per shot: where the camera goes for the first shot, the second, and so on. The keys here scale that pattern and say how it behaves in each stance.

```config keys WeaponData/WeaponGeneralSetupPrototypes
@only CameraRecoilPatternPath, CameraRecoilPatternBlendCurve, LinearCurveStartShot, LinearCurveShotsToNormalize
CameraRecoilPatternPath: The recoil pattern asset. Shotguns use a pattern asset of their own class.
LinearCurveStartShot: GSC's comment in the file: "from this value curve CameraRecoilPatternBlendCurve will start blend to linear".
LinearCurveShotsToNormalize: GSC's comment in the file: "from LinearCurveStartShot + LinearCurveShotsToNormalize shot CameraRecoilPatternBlendCurve becomes linear".
```

```config keys WeaponData/WeaponGeneralSetupPrototypes
@under RecoilParams
RecoilRadius: The size of the recoil. There is no key for vertical or sideways recoil alone: to change one of them, the pattern picture has to be redrawn.
RecoilMaxPitch: Set on the template and one weapon.
CameraAimRecoilPatternLoopStartKeyIndex: Read from its name: the dot of the pattern from which it repeats in sustained fire, while aiming.
CameraHipRecoilPatternLoopStartKeyIndex: The same when firing from the hip.
ShootingStateParams: How the stance changes the recoil. The same block exists under `DispersionParams` for spread.
ShootingStateParams.HipModifiers: Firing from the hip: standing, jumping, crouched and fully crouched.
ShootingStateParams.AimModifiers: Aiming: standing, crouched and fully crouched.
ShootingStateParams.OffsetAimModifiers: Aiming with the canted sights.
ShootingStateParams.MovementSpeedModifiers: While moving.
ShootingStateParams.HealthPointsModifiers: When wounded.
ShootingStateParams.RadiusNormalizationModifiers: GSC's comment in the file: "time for camera to return to start position".
ShootingStateParams.RadiusExtensionModifiers: Growth with each shot of a burst. Used for spread; every recoil entry sets it to zero.
CameraRecoilPatternPath: The launcher template writes the two pattern keys inside this block. Every other entry writes them outside it.
```

### Spread

GSC's comment on this block in the file: "Checked. Share state params structure with recoil. If theres no params, they will be tooked on they own".

```config keys WeaponData/WeaponGeneralSetupPrototypes
@under DispersionParams
FirstShotDispersionRadius: The spread of the first shot. The player settings entry of a weapon carries the same number in `DispersionRadius` for all but one shipped weapon.
ShootingStateParams.AimModifiers: A negative number tightens the spread. The template sets `-1.0` for aiming.
ShootingStateParams.HipModifiers.HipFullCrouchModifier: GSC's comment in the file: "one of them will be depricated".
ShootingStateParams.RadiusExtensionModifiers.PerIterationRadiusExtensionModifier: How much the spread grows with each shot of a burst.
ShootingStateParams.RadiusExtensionModifiers.MaxRadiusExtensionModifier: The most it may grow.
```

### Jamming

```config keys WeaponData/WeaponGeneralSetupPrototypes
@only WeaponDurabilityCurve, JamType, MinJamChance, MaxJamChance, MinJamDurabilityThreshold, MaxJamDurabilityThreshold, WeaponJamParams
JamType: What a jam is on this weapon.
MinJamChance: Read from the names and the template's values: the chance of a jam once durability falls to `MinJamDurabilityThreshold`.
MaxJamChance: Read from the names and the template's values: the chance of a jam once durability has fallen to `MaxJamDurabilityThreshold`.
MinJamDurabilityThreshold: The share of durability below which jams begin. `0.8` on the template.
MaxJamDurabilityThreshold: The share of durability at which the chance is at its highest. `0.1` on the template.
```

### Reloading and ammunition

```config keys WeaponData/WeaponGeneralSetupPrototypes
@only PerBulletReloadingAmmoCount, AdditionalBulletsAfterReloadingCount, WeaponReloadTimePerAttachment, ReloadTypes, TacticalReloadTimeMultiplier, FullReloadTimeMultiplier, SingleBulletReloadTimeMultiplier, UnloadTime, MaxAmmo, AmmoCaliber, AmmoTypeProjectiles, MinDeadNPCLoadedAmmoCount, MaxDeadNPCLoadedAmmoCount
PerBulletReloadingAmmoCount: GSC's comment in the file: "Zero means full mag reload". Otherwise the number of rounds loaded at a time, as on shotguns.
AdditionalBulletsAfterReloadingCount: `1` lets the weapon hold one round more than its magazine: the round in the chamber. A reload is possible while the loaded rounds are fewer than the capacity plus this number.
WeaponReloadTimePerAttachment: One entry per magazine the weapon accepts, with a multiplier for each kind of reload. Every multiplier in the shipped file is `1.0`.
ReloadTypes: The kinds of reload the weapon has animations for.
TacticalReloadTimeMultiplier: Six entries write the reload multipliers here, outside the per-magazine list.
MaxAmmo: GSC's comment in the file: "default value. Usually overrided by mag atachment".
AmmoCaliber: The cartridge the weapon takes. It matches the `Caliber` of the ammunition items.
AmmoTypeProjectiles: For each kind of round, the projectile that is fired, as an entry of `ProjectilePrototypes.cfg`.
MinDeadNPCLoadedAmmoCount: The fewest rounds left in the weapon of a dead NPC.
MaxDeadNPCLoadedAmmoCount: The most rounds left in the weapon of a dead NPC.
```

### Parts and upgrades

Three lists tie the weapon to the parts and upgrades described on [Attachments and upgrades](/config/attachments-and-upgrades). All three carry `{bskipref}`, which means they are **not inherited**. Tested in game: a weapon that inherits another weapon and leaves one of these lists out gets nothing for it, so a variant has to write each list again in full.

`CompatibleAttachments` is the list the game checks when a part is fitted. One entry allows one part and says where on the weapon it goes.

```config keys WeaponData/WeaponGeneralSetupPrototypes
@under CompatibleAttachments[]
AttachPrototypeSID: The part this entry allows, as an entry of `AttachPrototypes.cfg`.
Socket: The socket on the weapon's model the part is placed on.
Muzzle: For a silencer or a muzzle device, the socket the weapon's sound and muzzle point move to while the part is fitted. It is not read for parts of other types.
WeaponSpecificIcon: The picture of this part on this weapon. It is drawn over the weapon's own picture in the inventory, so it is made for one weapon. A path that is filled in but fails to load blanks every part picture on the upgrade screen; an empty one is harmless.
IconPosX: Not an offset for the part's picture, whatever its name suggests: the picture is a full-size layer with the part drawn in place. What the number does is not known. See [Pictures and icons](/art/pictures#how-the-inventory-picture-is-layered).
IconPosY: See `IconPosX`.
RequiredUpgradeIDs: Every upgrade listed must be active before the player can fit the part by hand.
BlockingUpgradeIDs: Any one active upgrade in this list stops the player from fitting the part. The template writes the key this way and leaves it blank.
BlockingUpgradeIds: The same key as the three weapons that use it write it.
MeshPrototypeSID: A different model for the part on this weapon only.
AdditionalMeshes: Extra models shown with the part: a rail under a sight, or the folded version of the iron sights.
AimMuzzleVFXSocket: The socket the muzzle flash uses while aiming through this sight.
AimShellShutterVFXSocket: The socket spent cases come from while aiming through this sight.
AimingWeaponFOVCurve: A different aiming curve while this sight is fitted.
```

```config keys WeaponData/WeaponGeneralSetupPrototypes
@only PreinstalledAttachmentsItemPrototypeSIDs, UpgradePrototypeSIDs
PreinstalledAttachmentsItemPrototypeSIDs: The parts a new weapon comes with: for most weapons the magazine, the iron sights and the bare muzzle.
PreinstalledAttachmentsItemPrototypeSIDs[].AttachSID: The part, as an entry of `AttachPrototypes.cfg`.
PreinstalledAttachmentsItemPrototypeSIDs[].bHiddenInInventory: Read from its name: the part is not shown as a thing of its own in the inventory. `true` on all but one shipped entry.
UpgradePrototypeSIDs: The weapon's upgrade tree: every upgrade that can be bought for it, as entries of `UpgradePrototypes.cfg`.
```

### Sound

```config keys WeaponData/WeaponGeneralSetupPrototypes
@only FireEventOneShot, FireEventLoop, FireEventBreak, WeaponTypeSoundSwitch, LastBulletInClipEvent, WeaponJamEvent, ItemTypeSwitchValue, WeaponInWorldUnloadSound, AimingSound, OffsetAimingOffSound, OffsetAimingOnSound, SilencerRTPCParameter, FireIntervalRTPCParameter, MechModulatorRTPCParameter
FireEventOneShot: The sound of a single shot.
FireEventLoop: The sound of sustained fire.
FireEventBreak: The sound that ends sustained fire.
LastBulletInClipEvent: The sound of the last round in the magazine.
WeaponInWorldUnloadSound: The sound of unloading a weapon picked up in the world.
FireIntervalRTPCParameter: The sound parameter the game feeds the fire interval into. Set once, on the template.
```

### Model and effects

The model the weapon item names is only the body. Every part that moves by itself, the trigger, the bolt handle, the round in the chamber, is a separate model bound to a bone, and `WeaponStaticMeshParts` is the list of them.

```config keys WeaponData/WeaponGeneralSetupPrototypes
@only WeaponStaticMeshParts, DefaultEjectMagazineSocketName, DefaultInsertMagazineSocketName, BulletsSockets, bSpawnShell, LastShootIdle, BulletMeshPath, MaxHeatingValue, PerBulletHeatingValue, CooldownTime, DisplayBP
WeaponStaticMeshParts: The moving parts. Like the three lists above it carries `{bskipref}`, so a weapon that inherits another writes it again.
WeaponStaticMeshParts[].MeshPath: The part's model.
WeaponStaticMeshParts[].SocketName: The bone it is bound to.
WeaponStaticMeshParts[].Materials: Replaces a material of the part. The shipped weapon skins are made this way.
bSpawnShell: GSC's comment in the file: "Used in revolver and some shotguns without fire automatic".
BulletMeshPath: GSC's comment in the file: "Setted only in MG. Need to check it out".
MaxHeatingValue: The most heat the weapon builds up.
PerBulletHeatingValue: The heat one shot adds. The muzzle effects of the attributes entries appear above a given heat.
CooldownTime: Seconds to cool down.
DisplayBP: The blueprint of a display on the weapon. One shipped weapon has one.
```

## Settings: what a hit does

```config file WeaponData/CharacterWeaponSettingsPrototypes
The templates of the weapon settings: every key with its default, and one template per weapon class.
```

```config file WeaponData/CharacterWeaponSettingsPrototypes/PlayerWeaponSettingsPrototypes
Each weapon's numbers in the player's hands: damage, armor piercing, range, bleeding, wear, and the bars of the item description.
```

```config file WeaponData/CharacterWeaponSettingsPrototypes/NPCWeaponSettingsPrototypes
Each weapon's numbers in an NPC's hands. An entry inherits the player's entry and changes what differs.
```

The three files share one set of keys, so they are listed once. The **Notes** column says where a key is written in only some of them.

How the player and NPC entries differ in the shipped game:

- **Damage.** NPC entries set a much lower `BaseDamage`. The exception is the 32 guard copies, whose NPC entries all set 500.
- **Wear.** Every NPC entry that sets `DurabilityDamagePerShot` sets it to `0.0`: weapons do not wear in NPC hands.
- **Spread.** NPC entries set their own `DispersionRadius`, a curve that changes it with distance, and an extra amount for zombies.
- **The description.** The five `...UI` bars are written for the player only.

```config keys WeaponData/CharacterWeaponSettingsPrototypes, WeaponData/CharacterWeaponSettingsPrototypes/PlayerWeaponSettingsPrototypes, WeaponData/CharacterWeaponSettingsPrototypes/NPCWeaponSettingsPrototypes
BaseDamage: The damage of a hit before the round, the distance and the target's armor change it.
ArmorPiercing: How well the weapon beats armor. See the formula below.
CoverPiercing: Read from its name: the same for shooting through cover. Most shipped weapons give it the same number as `ArmorPiercing`.
ArmorDamage: Read from its name: how much a hit wears the target's armor.
BaseBleeding: The bleeding a hit can cause.
ChanceBleedingPerShot: The chance that a hit causes bleeding. Weapons write it as a percentage, the template as a fraction.
EffectiveFireDistanceMin: GSC's comment in the file: "its better to set same distance for min/max to avoid recoil jumps". Distances are in centimetres: `3500` is 35 metres.
FireDistanceDropOff: Read from the names: the distance at which damage starts to fall.
DistanceDropOffLength: Read from the names: the stretch over which it falls.
MinBulletDistanceDamageModifier: Read from the names: the share of the damage left at the end of that stretch. GSC's comment in the file: "validated in code. Need to be checked is this legacy or not".
BulletDropLength: Read from the names: the distance a bullet flies before it starts to drop. The class templates set it, from 4000 for shotguns to 10000 for rifles.
DamageUI: The damage bar of the item description, from 0 to 1. The five bars are set by hand for each weapon and are not worked out from the real numbers.
HandlingUI: The handling bar.
RateOfFireUI: The rate of fire bar.
RangeUI: The range bar.
AccuracyUI: The accuracy bar.
DurabilityDamagePerShot: The durability points one shot costs the weapon.
StaggerEffectPrototypeSID: The effect that staggers whoever is hit, as an entry of `EffectPrototypes.cfg`.
UnequippedSocketName: The bone the weapon hangs from when it is not in the hands.
BaseComfort: GSC's comment in the file: "mltp for character step loudness. Used by AI".
FireLoudness: GSC's comment in the file: "mltp for shoot loudness. Used by AI Muzzle devices can modify it. In Gd field."
DispersionRadius: The weapon's spread for this holder.
DispersionRadiusZombieAddend: Read from its name: spread added when a zombie fires the weapon. `30.0` wherever it is set.
DispersionRadiusMultiplierByDistanceCurve: How an NPC's spread changes with the distance to the target.
NPCToPlayerDamageScaler: Set once, on the template.
CombatSynchronizationScore: How much NPCs with this class of weapon favour each combat action. See [AI and combat](/config/ai).
```

### Armor piercing and damage

Not yet measured in play. For a bullet whose armor piercing is not zero:

```text
damage = base damage x coefficient ^ (ArmorPiercing - protection)
```

- **`ArmorPiercing`** is the shooter's number from the settings above. The round's `ArmorPiercingMod` (0.5 on armor-piercing rounds) is thought to be added to it; that step is not confirmed.
- **protection** is the target's protection against bullets: the armor for a hit on the body, the helmet for a hit on the head, plus effects.
- **coefficient** is `ArmorDifferenceCoefProjectiles` of whoever is hit. It is 1.6 for the player and 2.0 for human NPCs.

Because the difference is an exponent, armor weaker than the weapon's piercing **raises** the damage, and each point matters a lot. Against the player, a weapon with piercing 3 does 4.1 times its base damage to no armor, 1.6 times to protection 2, exactly its base damage to protection 3, and 0.63 times to protection 4. This is why the NPC entries can carry such small base damage.

## Attributes: how the weapon is shown

```config file WeaponData/WeaponAttributesPrototypes
The template of the weapon attributes, with a default for every key.
```

```config file WeaponData/WeaponAttributesPrototypes/PlayerWeaponAttributesPrototypes
Each weapon in the player's hands: the first-person animation blueprint, the muzzle flash, and the settings entry it uses.
```

```config file WeaponData/WeaponAttributesPrototypes/NPCWeaponAttributesPrototypes
Each weapon in an NPC's hands: the third-person animation blueprint and effects, and how NPCs of each rank fire it.
```

A player entry inherits the template. An NPC entry inherits the **player's** entry for the same weapon and replaces the first-person things with third-person ones: the animation blueprint, the sockets and the muzzle effects.

```config keys WeaponData/WeaponAttributesPrototypes, WeaponData/WeaponAttributesPrototypes/PlayerWeaponAttributesPrototypes, WeaponData/WeaponAttributesPrototypes/NPCWeaponAttributesPrototypes
@skip AIParameters
SID: The name the weapon item gives in `PlayerWeaponAttributes` or `NPCWeaponAttributes`.
DefaultWeaponSettingsSID: The settings entry this holder uses. Player entries name an entry of the player settings file.
AnimBlueprint: The animation blueprint of the weapon. Player entries name the first-person one, NPC entries the third-person one.
MuzzleSocketName: The socket at the muzzle. `MuzzleFOV` on the template, which player entries keep; nearly every NPC entry sets `Muzzle`.
ShellShutterSocketName: The socket spent cases come from.
ParticlesBasedOnHeating: The muzzle effects, in named groups. Most player entries list a second group named `SilencerEffect` with nothing in it, and the silencers carry a group of that name with the effects, so the name looks to be how a part's flash takes the place of the weapon's. That is read from the data, not confirmed in the game.
ParticlesBasedOnHeating[].VFXGroupName: The name of the group.
ParticlesBasedOnHeating[].Shooting: The flash of a shot. The first-person flash is placed at this block's `SocketName`.
ParticlesBasedOnHeating[].Shooting.MinHeatingValueToAppear: The heat the weapon needs before the effect shows.
ParticlesBasedOnHeating[].PostShooting: What the muzzle gives off after firing, once the weapon is hot enough.
```

### How NPCs fire

The NPC file is eight times the size of the player file because of one block. `AIParameters.BehaviorTypes` holds a full set of firing numbers for each kind of NPC: the four ranks `Newbie`, `Experienced`, `Veteran` and `Master`, and `Zombie`. Inside each, `Long`, `Medium` and `Short` are the three ranges, each with its own burst length.

GSC's comment on this block in the template: "NPC Shooting. This will migrate to another file and will be handled by AI Department".

```config keys WeaponData/WeaponAttributesPrototypes, WeaponData/WeaponAttributesPrototypes/NPCWeaponAttributesPrototypes
@under AIParameters.BehaviorTypes.<name>
CombatEffectiveFireDistanceMin: The nearest distance this kind of NPC wants to fire the weapon from.
CombatEffectiveFireDistanceMax: The farthest.
Long: Bursts at long range.
Long.MinShots: The fewest shots in a burst.
Long.MaxShots: The most shots in a burst.
Long.IgnoreDispersionMinShots: Read from its name: the fewest shots of a burst fired without spread.
Long.IgnoreDispersionMaxShots: Read from its name: the most shots of a burst fired without spread.
Long.MinSecondsDelay: The shortest pause between bursts. Written on the template and on one NPC entry only.
Long.MaxSecondsDelay: The longest pause between bursts.
Medium: Bursts at medium range. The same keys as `Long`.
Short: Bursts at short range. The same keys as `Long`.
CharacterWeaponSettingsSID: The settings entry this kind of NPC uses, as an entry of the NPC settings file. This is where an NPC's damage is picked.
NonAutomaticWeaponShotDelay: The pause between shots of a weapon that does not fire automatically.
```

## Melee

```config file MeleeWeaponPrototypes
The knife and the strike with a weapon's stock: reach, damage and bleeding.
```

There are two real entries. `Knife` is the player's knife. `WeaponButt` inherits it and is the blow every firearm deals, named by `MeleeWeaponSID` on the weapon item.

```config keys MeleeWeaponPrototypes
HitDetectionDistance: How far the strike reaches, in centimetres.
HitDetectionAngle: The width of the arc that is checked for a hit.
HitDetectionRadius: The thickness of the sweep.
Damage: The damage of a light attack.
DamageModifiers.StrongAttack: Multiplies the damage of a heavy attack.
DamageModifiers.HandOccupied: Read from its name: the multiplier when the other hand is busy.
Bleeding: The bleeding a hit causes.
BleedingChanceIncrement: Read from its name: added to the chance of bleeding.
ShouldIgnoreArmor: The strike passes armor untouched. `false` on the knife.
TargetEffects: Effects applied to whoever is hit, each with a chance.
SourceEffects: Effects applied to the attacker. The stock strike uses it to wear the weapon.
```

## Projectiles

```config file ProjectilePrototypes
The bullets in flight: their speed, how they pass through things and what they leave behind.
```

A projectile is what leaves the barrel. Neither the round nor the weapon carries the speed: the weapon's `AmmoTypeProjectiles` picks a projectile for each kind of round, and the projectile has the speed. There is one projectile per caliber, plus the launcher grenades and rockets.

```config keys ProjectilePrototypes
BlueprintFP: Read from its name (FP is first person): the projectile fired by the player.
BlueprintTP: Read from its name (TP is third person): the projectile fired by anyone else.
Speed: In centimetres a second. `20000.0` is 200 metres a second.
MaxFlyDistance: The distance after which the projectile is removed.
ImpactPhysicalMaterialPrototypeSID: Which set of impact effects and sounds the projectile uses, by caliber size.
MinExplodeDistance: For explosive projectiles: the distance flown before it is armed.
MaxSuppressionDistance: Read from its name: how close a miss must pass to suppress the one shot at.
SuppressionEffectSIDs: The effects of being suppressed.
PenetrationTraceLenght: Read from its name: how deep the game looks behind a surface the bullet may pass through. The spelling is the game's own.
PenetrationSpawnChance: Read from its name: the chance that a bullet that passes through continues on the other side.
ImpactBloodDecals: The blood marks a hit leaves on what is behind the target.
```

## Explosions

```config file ExplosionPrototypes
Every blast in the game: grenades, launcher rounds, gas cylinders and fuel barrels.
```

An explosion is named by whatever causes it: a grenade item, a destructible object, a launcher's projectile. Damage is given twice throughout, once for the player and once for NPCs.

```config keys ExplosionPrototypes
Radius: The reach of the damage, in centimetres.
DamagePlayer: The damage to the player at the centre.
DamageNPC: The damage to an NPC at the centre.
DamageArmorPlayer: The wear to the player's armor.
DamageDestructible: The damage to objects that can be destroyed.
ArmorPenetrationPlayer: The armor piercing of the blast against the player.
ImpulseRadius: The reach of the push.
ImpulsePower: The strength of the push.
ExplosionDamageCurve: How the damage falls from the centre to the edge.
ConcussionRadius: The reach of the concussion.
ConcussionEffects: The effects of a concussion on the player.
NPCConcussionEffects: The effects of a concussion on an NPC.
PhysicalMaterialEffects: The screen effect of the blast, chosen by the ground it goes off on: dirt, water, rock, wood.
DefaultEffectSIDs: The screen effect on any other ground.
```

## Camera shake

```config file CameraShakePrototypes
Every shake of the camera: one for each weapon's shot, and those for melee hits, wounds and emissions.
```

Most entries inherit `ShootingCameraShake` and change only the blueprint. Those are the per-weapon shakes named by `ShootCameraShakePrototypeSID`.

```config keys CameraShakePrototypes
Type: Read from the names and from the keys each kind sets: `Constant` is a fixed shake, `Vital` follows one of the character's vital values, and `FloatProvider` follows the provider named in `IntensityProviderSID`.
CameraShakePath: The camera shake blueprint that is played.
GroupSID: The group the shake belongs to, as an entry of `CameraShakeGroupPrototypes.cfg`.
Scale: Multiplies the strength.
VitalType: For a `Vital` shake: the value it follows.
IntensityProviderSID: For a `FloatProvider` shake: the provider it follows.
```

```config file CameraShakeGroupPrototypes
The groups camera shakes are sorted into, and how many shakes of a group may run at once.
```

```config keys CameraShakeGroupPrototypes
Type: Read from the names: `MaxCount` limits how many shakes of the group run together, and `Priority` lets the shake with the highest `Priority` win.
MaxCount: The limit for a `MaxCount` group. `1` in every shipped group.
```

## Aim assist

Aim assist is for gamepads. A weapon names two presets in its behaviour entry, one for firing from the hip and one for aiming. A preset names cones, and a cone names a set of weights. The fourth file says, for each kind of creature, which bones the assist aims at.

```config file AimAssistPresetPrototypes
The aim assist presets a weapon picks from: one pair for each weapon class.
```

```config keys AimAssistPresetPrototypes
StickinessAimAssistConeSID: Read from its name: the cone inside which the view slows down over a target.
SnappingAimAssistConeSID: Read from its name: the cone inside which raising the sights pulls the view onto a target.
MovingTrackingAimAssistConeSID: Read from its name: the cone inside which the view follows a target while the player moves.
StationaryTrackingAimAssistConeSID: The same while the player stands still.
MagnetismAimAssistConeSIDs: Read from its name: the cones inside which a shot is bent toward a target.
LostTargetTrackingTime: Seconds the assist keeps following a target it can no longer see.
```

```config file AimAssistConePrototypes
The cones of the presets: how wide each one is and how it narrows with distance.
```

```config keys AimAssistConePrototypes
HeightCurvePath: The size of the cone by distance.
AngleCurvePath: The angle of the cone by distance.
AimAssistWeightsSID: How targets inside the cone are ranked, as an entry of `AimAssistWeightsPrototypes.cfg`.
TrackedBones: The body parts the cone reacts to.
```

```config file AimAssistWeightsPrototypes
The rules that rank several targets inside one cone.
```

```config keys AimAssistWeightsPrototypes
InitialWeight: The score every target starts with.
WeightRules: What lowers or raises the score.
WeightRules[].Type: What the rule measures.
WeightRules[].WeightModifier: How strongly it counts. Both shipped rules use `-1`.
```

```config file ObjAimAssistParamsPrototypes
For humans and each kind of mutant: the bones aim assist may lock on to.
```

```config keys ObjAimAssistParamsPrototypes
BoneClusters: Groups of bones that count as one target point.
BoneClusters[].MainBone: The bone the assist aims at.
BoneClusters[].VisibilityBone: The bone that has to be in sight for the cluster to count.
BoneClusters[].AdditionalBones: The other bones of the cluster.
```

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. What a key does is taken from GSC's comments in the files where there is one (marked as such), from the shipped values, and from the key's name. Statements marked "tested in game" were tried in the editor's play mode. Where a note only describes the shipped values, or says it is read from a name, it is because we have not confirmed what the key does in the game.
