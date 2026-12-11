---
title: Effects and damage
description: The effect prototypes that every item, upgrade, artifact, anomaly and mutant ability applies, the files that cap and order them, the damage sources, the screen effects, and the small condition and value providers that effects read.
order: 65
status: draft
updated: 2026-12-08
game: 2.1.0
---

Almost nothing in the game changes a number directly. A medkit does not say "add 70 health". It names an **effect**, and the effect says what to change, by how much and for how long. Armor upgrades, artifacts, scopes, anomalies, mutant attacks, hunger and radiation all work the same way. That makes one file, `EffectPrototypes.cfg`, the place where most of the game's numbers meet.

This page covers that file and the files around it.

| File | What it holds |
|---|---|
| `EffectPrototypes.cfg` | Every effect. |
| `EffectSourcePriorityPrototypes.cfg` | The order in which the sources of effects are ranked. |
| `ObjEffectMaxParamsPrototypes.cfg` | The most that effects of one type can add up to. |
| `DamageSourcePrototypes.cfg` | What being hurt by each source of damage sounds like. |
| `PostEffectProcessorPrototypes.cfg`, `PostProcessParamPrototypes.cfg`, `PostProcessMaterialPrototypes.cfg` | The chain from a screen effect to the material that draws it. |
| `BoolProviderPrototypes.cfg` and its folder | Named yes-or-no questions: is the player indoors, does the target have this effect. |
| `FloatProviderPrototypes.cfg` and its folder | Named numbers that change while the game runs: the player's radiation, how far the aim has come up. |

## Effects

```config file EffectPrototypes
Every effect in the game: what it changes, by how much, for how long, and what it is called in a description.
```

### How to read an effect

The file opens with one base block, `[0]`, that gives every key a default. Each effect inherits it and sets what it needs. Most effects are five to ten lines.

```cfg
MedkitHealing3 : struct.begin {refkey=[0]}
   SID = MedkitHealing3
   Type = EEffectType::Health
   ValueMin = 70
   ValueMax = 70
   Duration = 1.0
   Charges = 4
   EffectLevel = EEffectLevel::Strong
   Text = Restore Health
   LocalizationSID = restore_health
   Positive = EBeneficial::Positive
struct.end
```

Four questions cover nearly every entry.

1. **What does it change?** `Type` answers that. It is the most important line: the same number means health in one type and recoil in another.
2. **By how much?** `ValueMin` and `ValueMax`. When the two differ, the game picks a random value between them each time. In the shipped file they are almost always equal.
3. **For how long?** Either `bIsPermanent = true`, which means for as long as the thing that gave it is there, or a timing made of `Duration` and `Charges`.
4. **What does the player see?** `LocalizationSID`, `EffectLevel`, `Icon` and `Positive`.

An effect does not know who applies it. `MedkitHealing3` is given by the medkit item, but any other item, anomaly or ability could name it too.

### A number or a percentage

A value is written in one of two ways, and they are not the same thing.

```cfg
ValueMin = 10       // an absolute amount: ten points of whatever the type counts
ValueMin = 10%      // a share: ten percent of the base value
```

For the stats of an item, such as a weapon's recoil or an armor's durability, game version 2.1.0 collects the item's effects of one type and works out

```text
value = (base + sum of the absolute effects) x (1 + sum of the percent effects)
```

So two `-10%` recoil effects make `-20%`, not `-19%`: percentages are added to each other before they are applied. And the sign does what the arithmetic says, whatever the effect's name suggests: a positive percentage on `FireInterval` makes the interval longer, which is a slower rate of fire.

Whether a vital such as health or radiation takes its value as points, as points per second or as a share depends on the type. The shipped entries are the guide: copy the form the existing effects of that type use.

### Where effects are named

39 other files refer to entries of this file. The main ones:

| Who | Key | When the effect applies |
|---|---|---|
| Consumables | `EffectPrototypeSIDs` | When the item is used. See [Items](/config/items). |
| Armor, artifacts | `EffectPrototypeSIDs` | While the item is worn. See [Armor and artifacts](/config/armor-and-artifacts). |
| Upgrades | `EffectPrototypeSIDs` | Once the upgrade is installed. See [Attachments and upgrades](/config/attachments-and-upgrades). |
| Attachments, binoculars | `AimingEffects` and others | While aiming. |
| Night vision goggles | `ActiveEffectSIDs` | While switched on. |
| Money cards, fake artifacts | `EffectOnPickPrototypeSIDs` | On pickup. |
| Anomalies | `InteractionEffectPrototypeSIDs` and others | On contact. See [Anomalies, artifact spawns and emissions](/config/anomalies-and-emissions). |
| Mutant and human abilities | `Effects` | When the ability is used. See [Mutants](/config/mutants). |
| The player character | `ApplicableMechanicsEffects` and others | Always. See [The player character](/config/player). |
| Other effects | `ApplyExtraEffectPrototypeSIDs` and others | When the effect that names them applies. |

### Effect types

`Type` takes one of 161 values. The table lists the ones the shipped file uses, most used first, with the keys each kind of effect sets. An entry that sets no `Type` of its own is counted under the type it inherits. Those are mostly the weapon upgrade effects, which come in families under templates such as `RecoilTemplate` and `AimingTimeTemplate`.

```config kinds EffectPrototypes
ProtectionStrike: Adds to protection from bullets and blows. Given by armor upgrades and artifacts.
ProtectionBurn: Adds to protection from fire.
ProtectionShock: Adds to protection from electricity.
ProtectionChemical: Adds to protection from chemical burns.
ProtectionRadiation: Adds to protection from radiation.
ProtectionPSY: Adds to PSY protection.
Composite: Does nothing itself. Applies every effect in `ApplyExtraEffectPrototypeSIDs`.
MaxDurability: Changes an item's maximum durability.
ArtifactSlots: Adds artifact slots to the armor.
Corrosion: Wears down the item in the equipment slot named by `InventoryEquipmentSlot`. Anomalies use it.
Radiation: Adds or removes radiation. The anti-radiation drugs are negative values of this type.
PostProcessing: Starts a screen effect, through the processor named by `ProcessorSID`.
Damage: Deals damage of the kind named by `DamageType`.
ArmorItemWeight: Changes the armor's own weight.
RegenStamina: Changes how fast stamina comes back.
AdditionalInventoryWeight: Raises the weight the character can carry.
PenaltyLessWeight: Shipped as the second half of each carry-weight upgrade, with the same value as the `AdditionalInventoryWeight` effect beside it.
SoundEffect: Plays or stops a sound, or sets a sound parameter, as `SoundEffectSubtype` says.
PsyPoints: Adds or removes PSY points.
AddAttachment: Fits the attachment named by `AttachmentItemPrototypeSID` to the weapon. This is how an upgrade adds a part.
DegenBleeding: A steady change of bleeding.
DegenRadiation: A steady change of radiation. The radiation every ordinary artifact gives off is of this type.
HungerPoints: Adds or removes hunger.
Health: Adds or removes health.
MechanicsEffect: Watches one vital and applies other effects as it crosses thresholds. See below.
Bleeding: Adds or removes bleeding.
CameraShake: Starts or stops a camera shake named by `CameraShakePrototypeSID`.
SPDrain: Changes the stamina cost of the actions listed in `AffectedStaminaActionTypes`.
BlockAnimationActionType: Forbids the actions listed in `BlockAnimationTypes` while it lasts.
Drunkness: Adds or removes drunkenness.
FlagEffect: Changes nothing. It is a marker that other things test for, by its name.
Teleport: Moves the character, in the way `TeleportType` says.
Conditional: Asks the bool provider named by `ConditionSID` and applies `TrueEffectSID` or `FalseEffectSID`.
ArtifactSlotBlock: Read from its keys: switches off the effects listed in `EffectsToBlockIDs` for the artifact slots listed in `ArtifactEquipmentSlots`.
OpenSlotForAttachments: Lets the weapon take attachments of the type named by `AttachType`.
ChangeCaliber: Changes the caliber the weapon takes to `Caliber`.
ChangeAmmoTypes: Sets which projectile each kind of round fires, in `AmmoTypeProjectiles`.
ChangeFireTypes: Sets the weapon's fire modes to the list in `FireTypes`.
AddMoney: Pays the amount in `Money`.
EffectModifier: Changes the duration and value of other effects. See below.
SpawnPsyPhantoms: Spawns phantoms round the player, with the settings in the phantom keys.
```

Every value `Type` accepts, used or not:

```config values EEffectType
```

### What it is and what it says

```config keys EffectPrototypes
@only SID, Type, Text, LocalizationSID, EffectLevel, Icon, Hint, Positive, ShowUpgradeEffect, ShowUpgradeEffectValue
SID: The effect's name. Everything that applies the effect names it by this.
Type: What the effect changes.
Text: A label for whoever edits the file. It is not what the game shows.
LocalizationSID: The name under which the effect's shown label is looked up. The game's text table holds it as `sid_effects_<LocalizationSID>_name`. Many effects share one label.
EffectLevel: The strength shown when an item displays the effect as a level instead of a number.
Icon: The small picture beside the effect in a description.
Hint: Set only in the base block.
Positive: Whether the effect counts as good or bad for the one who has it.
ShowUpgradeEffect: `true` in the base block. `false` hides the effect on the upgrade screen.
ShowUpgradeEffectValue: `true` in the base block. `false` shows the effect on the upgrade screen without its number.
```

### How much

```config keys EffectPrototypes
@only ValueMin, ValueMax, ValueProviderSID, EffectCurvePath, IsCurvePercent, bUpdateValueEachTickPlayer, bUpdateValueEachTickNPC
ValueMin: The value, or the low end of it. With a `%` it is a share of the base value, without one it is an amount. GSC's comment on three entries of the type `WoundedHPOverTime`: "hp per minute".
ValueMax: The high end. Equal to `ValueMin` in almost every shipped effect.
ValueProviderSID: A float provider that supplies the value in place of `ValueMin` and `ValueMax`. Twelve shipped effects use one, among them the sway and aiming changes of scopes.
EffectCurvePath: A curve that shapes the value over the effect's time. Six shipped effects, all healing.
IsCurvePercent: Whether the curve's values are percentages.
bUpdateValueEachTickPlayer: Read from its name: the value is read again every tick, for the player. Set with a value provider.
```

### How long and how often

Effects come in two kinds here. An effect with `bIsPermanent = true` has no clock: it holds while its source is there, which is how the effects of armor, upgrades and artifacts are written. The others are timed, which is how consumables and hits are written.

Read from the names, a timed effect delivers its value in `Charges` portions, and `Duration` and the `TimePerCharge...` keys set the pace. The exact arithmetic is not confirmed. The safe way to make a timed effect is to copy a shipped one of the same type and change the value.

```config keys EffectPrototypes
@only bIsPermanent, Duration, DelayMin, DelayMax, Delay, Charges, TimePerChargeMin, TimePerChargeMax, TimePerCharge, InstantFirstCharge, bIsSmooth, DuplicationType, IsSaveable, ShouldPauseByDialog, DialogIntensityMultiplier, DialogBlendInDuration, DialogBlendOutDuration
bIsPermanent: `false` in the base block. `true` on 1,668 entries: the effects that last as long as what gives them.
Duration: Seconds.
DelayMin: Seconds before the effect starts. A random value up to `DelayMax`.
Charges: How many times the effect acts.
InstantFirstCharge: Read from its name: the first charge acts at once instead of after the first interval.
bIsSmooth: `true` in the base block.
DuplicationType: What happens when the effect is applied to someone who already has it: keep both, keep the new one or keep the old one.
IsSaveable: `true` in the base block. Read from its name: whether the effect is written into a save.
ShouldPauseByDialog: `true` in the base block, and nearly every entry that sets it sets `false`. Read from its name: whether the effect's clock stops during a dialog.
DialogIntensityMultiplier: For screen effects: how strong the effect stays during a dialog.
```

### Effects that use other effects

```config keys EffectPrototypes
@only ApplyExtraEffectPrototypeSIDs, ConditionSID, TrueEffectSID, FalseEffectSID, EffectModifiers, StopEffectSID, MechanicsSourceEffectSID
ApplyExtraEffectPrototypeSIDs: More effects applied together with this one. A `Composite` effect is nothing but this list.
ConditionSID: For a `Conditional` effect: the bool provider that decides.
TrueEffectSID: The effect applied when the answer is yes. Blank in all four shipped entries.
FalseEffectSID: The effect applied when the answer is no.
EffectModifiers: For an `EffectModifier` effect: the effects it changes. GSC's comments in the file: "duration - is multiplied", and "Value - sum for continous effects, multiplier for instant ones".
EffectModifiers[].EffectPrototypeSID: The effect that is changed.
EffectModifiers[].DurationMultiplier: Multiplies that effect's duration.
EffectModifiers[].ValueMultiplier: Changes that effect's value, as the comments above say.
StopEffectSID: For a looped sound: the effect that stops it.
MechanicsSourceEffectSID: For a sound effect: the `MechanicsEffect` it belongs to.
```

### Mechanics effects

A `MechanicsEffect` is how the game ties a state of the body to its consequences. It watches one vital, and it holds a list of named thresholds. Each threshold has a value and the effects that apply once the vital is past it.

```cfg
HealthMechanics : struct.begin {refkey=[0]}
   SID = HealthMechanics
   Type = EEffectType::MechanicsEffect
   MechanicsEffect : struct.begin
      VitalBarType = EVitalType::HP
      ConditionComparance = EConditionComparance::LessOrEqual
      ConditionEffects : struct.begin
         LowHPThreshold : struct.begin
            ConditionValue = 30
            ApplicableEffects : struct.begin
               [0] : struct.begin
                  EffectSID = LowHealthPostProcess
                  RemoveOnTransition = false
               struct.end
            struct.end
         struct.end
      struct.end
   struct.end
struct.end
```

At 30 health or less, the low-health screen effect starts. The other vitals are built the same way, hunger, radiation, sleepiness and bleeding among them, 19 entries in all. The names of the thresholds (`LowHPThreshold`, `Medium`, `Strong`) are free: they are labels, and the table shows them as one row.

```config keys EffectPrototypes
@under MechanicsEffect
VitalBarType: The vital that is watched.
ConditionComparance: Which side of a threshold counts as past it.
ConditionEffects: The thresholds, each under a name of its own.
ConditionEffects.<name>.ConditionValue: The threshold.
ConditionEffects.<name>.ApplicableEffects: The effects that apply past the threshold.
ConditionEffects.<name>.ApplicableEffects[].EffectSID: An effect of this file.
ConditionEffects.<name>.ApplicableEffects[].RemoveOnTransition: Read from its name: whether the effect is taken away again when the vital moves to another threshold.
```

### Damage

```config keys EffectPrototypes
@only DamageType, DamageSource, ShouldIgnoreArmor, ArmorPiercing, MinSpeed, MaxSpeed, InventoryEquipmentSlot, CauseOfDeath, Radius
DamageType: The kind of damage. It decides which protection counts against it.
DamageSource: What caused it. It names an entry of `DamageSourcePrototypes.cfg`, which holds the sounds.
ShouldIgnoreArmor: Whether protection is skipped.
ArmorPiercing: `0.f` on most damage effects, `5.f` on fourteen.
MinSpeed: For the `Velocity...` types: the slowest movement at which the effect acts. Anomalies that hurt only what moves use these.
MaxSpeed: The fastest.
InventoryEquipmentSlot: For `Corrosion`: the equipped item that is worn down.
CauseOfDeath: For `InstantDeath`: what the death is recorded as.
```

### Weapons and equipment

These keys belong to single effect types. Each is the payload of the type named in its note.

```config keys EffectPrototypes
@only AttachmentItemPrototypeSID, AttachType, Caliber, FireTypes, FireIntervals, AmmoTypeProjectiles, AmmoType, OverrideWeaponPattern, ApplyToMainHandedEquipment, EffectsToBlockIDs, ArtifactEquipmentSlots, GadgetTypes, bEnable, DurabilityDamageRange, DragImpulseRangeNPC, UseOnlyOnPlayer, Money
AttachmentItemPrototypeSID: `AddAttachment`: the attachment that is fitted, an entry of `AttachPrototypes.cfg`. Blank in nine shipped effects.
AttachType: `OpenSlotForAttachments`: the type of attachment the weapon can now take.
Caliber: `ChangeCaliber`: the new caliber.
FireTypes: `ChangeFireTypes`: the fire modes.
FireIntervals: `ChangeFireIntervals`: one shipped effect.
AmmoTypeProjectiles: `ChangeAmmoTypes`: one line per kind of round.
AmmoTypeProjectiles[].ProjectilePrototypeSID: An entry of `ProjectilePrototypes.cfg`.
AmmoType: `FractionCount`: the kind of round the effect counts for.
OverrideWeaponPattern: `ChangeWeaponPattern`: a different shot pattern for a shotgun.
EffectsToBlockIDs: `ArtifactSlotBlock`: the effects that are switched off. The shipped entries list the artifacts' radiation effects.
ArtifactEquipmentSlots: `ArtifactSlotBlock`: the artifact slots it holds for.
GadgetTypes: `ForceGadgetsState`: the gadgets that are forced on or off.
bEnable: `ForceGadgetsState`: on or off.
Money: `AddMoney`: the amount.
```

### Screen, sound and camera

```config keys EffectPrototypes
@only ProcessorSID, bStartEffect, AssetPath, SoundEffectSubtype, InterpolationTime, bIsLooped, CameraShakeEffectSubtype, CameraShakePrototypeSID, Tag
ProcessorSID: `PostProcessing`: an entry of `PostEffectProcessorPrototypes.cfg`. See the screen effects below.
bStartEffect: `true` in every entry that sets it.
AssetPath: The asset an effect plays or uses. A sound event for `SoundEffect`.
SoundEffectSubtype: `SoundEffect`: what is done with the sound.
bIsLooped: `SoundEffect`: the sound loops until `StopEffectSID` is applied.
CameraShakePrototypeSID: `CameraShake`: an entry of `CameraShakePrototypes.cfg`.
Tag: `ForceFeedback`: the controller rumble that is played.
```

### Movement and input

```config keys EffectPrototypes
@only AffectedStaminaActionTypes, AxisType, XAxisMinValue, XAxisMaxValue, YAxisMinValue, YAxisMaxValue, BlockAnimationTypes, TeleportType, TeleportGroupSID
AffectedStaminaActionTypes: `SPDrain`: the actions whose stamina cost changes.
AxisType: `InputAxisMultiplier` and `InputInertia2DAxis`: which input is scaled.
BlockAnimationTypes: `BlockAnimationActionType`: the actions that are forbidden.
TeleportType: `Teleport`: the way the character is moved.
TeleportGroupSID: `Teleport`: a group of destinations. One shipped effect.
```

### Vitals

```config keys EffectPrototypes
@only VitalType, ConditionComparance, TargetValue, Param1
VitalType: `AutoDepletionEffect`: the vital that drains. One shipped effect.
```

### PSY phantoms

These keys belong to the `SpawnPsyPhantoms` type. The base block sets each of them to `empty`, which is why the table shows that word as a value.

```config keys EffectPrototypes
@only PsyNPCType, PhantomPlayerMinDistance, PhantomPlayerMaxDistance, PhantomPhantomMinDistance, PhantomPhantomMaxDistance, DelayBeforeNewSpawnCycleMin, DelayBeforeNewSpawnCycleMax, TimeBetwenSpawnPhantomMin, TimeBetwenSpawnPhantomMax, TimeBetwenDespawnPhantomMin, TimeBetwenDespawnPhantomMax, MinSpawnPhantoms, MaxSpawnPhantoms, AvailableObjPrototypes
PsyNPCType: The kind of apparition.
PhantomPlayerMinDistance: The nearest to the player a phantom appears.
PhantomPlayerMaxDistance: The farthest.
MinSpawnPhantoms: The fewest spawned in one cycle.
MaxSpawnPhantoms: The most.
AvailableObjPrototypes: Which characters and mutants the phantoms may be.
TimeBetwenSpawnPhantomMin: The key is spelled this way in the game. Keep the spelling.
```

## Limits and priorities

```config file ObjEffectMaxParamsPrototypes
The ceiling on what effects of one type can add up to, whatever gives them.
```

One real entry, `DefaultEffectMaxParamsSID`, and the base block of `ObjPrototypes.cfg` names it in `EffectMaxParamsSID`. It lists ten effect types with a maximum for each: 90 for the fire, electricity, chemical and PSY protections, 85 for radiation protection, 4.5 for `Strike` protection, and four more.

```config keys ObjEffectMaxParamsPrototypes
MaxEffectValues[].EffectSID: An effect type. The key is called `EffectSID`, and it holds a type, not the name of an effect.
MaxEffectValues[].MaxValue: The most the effects of that type may add up to.
```

```config file EffectSourcePriorityPrototypes
A ranking of where an effect came from: the character itself, a weapon, armor, an artifact, a consumable, water.
```

One table of eight lines, in the base block, and an entry `Main` that inherits it unchanged. What the game does with the ranking is not confirmed. Read from the name, it settles which effect wins when two sources give effects that cannot both hold.

```config keys EffectSourcePriorityPrototypes
SourcePriorities[].EffectSource: Where an effect came from.
SourcePriorities[].Priority: Its rank. `1` is the character itself and `7` is water.
```

## Damage sources

```config file DamageSourcePrototypes
One entry per source of damage: the sound of being hurt by it, and what the player character says.
```

An effect of the type `Damage`, and every round of ammunition, carries a `DamageSource` such as `EDamageSource::Bullet`. This file has an entry of the same name for nearly every value of that enum. The entry holds nothing but sound: the hit sound, the switch that picks its variation, and the player character's grunt.

Three entries at the top are templates. `OneshotBase` is for a single hit, `LoopedBase` for damage that goes on, such as standing in fire, and `WithoutSFX` for damage that makes no sound.

```config keys DamageSourcePrototypes
SID: The name, which matches a value of `EDamageSource`.
PlayAudioEvent: The sound of the hit.
StopAudioEvent: For looped damage: the event that ends the sound.
AudioSwitch: Picks the variation of the hit sound for this source.
PlayerVoiceoverEventPath: What the player character voices when hurt this way.
VoiceOverCooldown: Read from its name: seconds before the character voices pain again.
VoiceOverNeededDamage: Read from its name: the damage that has to be taken before the character voices it.
VoiceOverAccumulationTime: Read from its name: the time over which that damage is added up.
bIsLooped: `true` in `LoopedBase`.
bWithoutSFX: `true` in `WithoutSFX`.
```

## Screen effects

The blur of a concussion, the green of night vision and the blood at the edge of the screen are all drawn by materials, and three files lead from an effect to its material.

1. An effect of the type `PostProcessing` names a **processor** in `ProcessorSID`.
2. The processor, in `PostEffectProcessorPrototypes.cfg`, says how the strength of the effect moves over time, and names a **parameter** in `ParamSID`.
3. The parameter, in `PostProcessParamPrototypes.cfg`, is one named input of a **material**.
4. The material, in `PostProcessMaterialPrototypes.cfg`, is the asset that draws on the screen.

```config file PostEffectProcessorPrototypes
How a screen effect's strength moves: held steady, faded in and out, driven by a value such as the player's radiation, or cycled.
```

`Type` decides which of the other keys matter.

| Type | What drives the strength | Its keys |
|---|---|---|
| `Constant` | A fixed strength, eased in and out | `Intensity`, `PositiveInterpSpeed`, `NegativeInterpSpeed` |
| `Lerp` | A rise, a hold and a fall | `LerpInDuration`, `PeakDuration`, `LerpOutDuration`, `Intensity`, `bAddIntensity` |
| `FloatProvider` | A float provider, such as the player's health | `IntensityProviderSID`, `bInverted`, the two speeds |
| `Cyclical` | A repeating cycle | `SpeedProviderSID`, `ProviderSIDs` |
| `Raw` | Nothing in the file. The two shipped entries are the underwater effects. | |

```config keys PostEffectProcessorPrototypes
Type: How the strength is driven.
DuplicateResolveType: What happens when the same processor is started twice.
ParamSID: The material parameter that is driven: an entry of `PostProcessParamPrototypes.cfg`.
PositiveInterpSpeed: How fast the strength rises.
NegativeInterpSpeed: How fast it falls.
IntensityProviderSID: The float provider that supplies the strength.
bInverted: The strength is one minus the provider's value. The low-health effect uses it: the less health, the stronger.
LerpInDuration: Seconds to rise.
PeakDuration: Seconds at full strength.
LerpOutDuration: Seconds to fall.
bAddIntensity: Read from its name: a second start adds to the strength instead of restarting it. The damage direction marks use it.
Intensity: The full strength.
```

```config file PostProcessParamPrototypes
A named input of a screen material: which material, and what the input is called inside it.
```

```config keys PostProcessParamPrototypes
ParameterName: The name of the parameter inside the material.
MaterialSID: The material: an entry of `PostProcessMaterialPrototypes.cfg`.
```

```config file PostProcessMaterialPrototypes
The materials that draw screen effects, with the order they are layered in.
```

```config keys PostProcessMaterialPrototypes
MaterialPath: The material.
HDRMaterialPath: A second version of the material for HDR displays. 24 of the 53 materials have one.
Priority: The material's place in the stack of screen effects.
```

## Bool providers

```config file BoolProviderPrototypes, BoolProviderPrototypes/*
Named yes-or-no questions that other files ask by name.
```

A bool provider is a condition with a name. Other files do not write conditions out. They name a provider, and the provider is defined once, here. A `Conditional` effect names one in `ConditionSID`, a float provider of the type `Conditional` does the same, and the trade and weapon files use them too.

All five files hold entries of one shape. Every entry inherits the base block `[0]` of the root file, and `Type` decides which other keys it reads.

| Type | The question | Its keys |
|---|---|---|
| `Constant` | Always the same answer | `Value` |
| `ObjParam` | A state of a character: night vision on, detector in hand, aiming | `ParamType`, `bPlayerTarget` |
| `TargetHasEffectBoolProvider` | Does the target have this effect | `EffectSID`, `bPlayerTarget` |
| `TargetInShelter`, `PlayerUnderRoof` | Is the character in a shelter, or under a roof | `bPlayerTarget`, `TraceHeight` |
| `GlobalVar` | The value of a quest variable | `GlobalVarSID` |
| `PlayerRank`, `TargetRank` | Is the rank one of these | `Ranks` |
| `FactionRelation`, `TargetRelation` | Is the reputation at least this | `Faction`, `ReputationThreshold` |
| `TraderRegenerationDays`, `TraderRegenerationHours` | Has this much game time passed since the trader last restocked | `Days`, `Hours` |
| `And`, `Or` | Several providers combined | `ProviderSIDs` |
| `Not` | One provider turned round | `ProviderSID` |

The files differ only in which questions they collect.

- `BoolProviderPrototypes.cfg` has the base block and the general ones: indoors, in a shelter, night vision, detector, two quest switches.
- `ConstBoolProviderPrototypes.cfg` has `ConstTrue` and `ConstFalse`.
- `EffectBoolProviderPrototypes.cfg` has 19 "does the target have this effect" questions. This is where a `FlagEffect` gets its use: the effect is a marker, and a provider here tests for it.
- `OffsetAimingBoolProviderPrototypes.cfg` has three that decide whether canted sights can be used.
- `TradeTestBoolProviderPrototypes.cfg` is a set of examples for trade conditions, and GSC commented nearly every entry. One of them: "Multiple condition providers can be combined using EBoolProviderType::And provider".

```config keys BoolProviderPrototypes, BoolProviderPrototypes/*
Type: The kind of question.
bInvert: Set only in the base block, to `false`.
bPlayerTarget: `true` asks about the player. `false` asks about whoever the condition is checked for.
ParamType: For `ObjParam`: which state.
EffectSID: For `TargetHasEffectBoolProvider`: the effect looked for, an entry of `EffectPrototypes.cfg`.
GlobalVarSID: For `GlobalVar`: the name of a global variable.
ProviderSID: For `Not`: the provider that is turned round.
ProviderSIDs: For `And` and `Or`: the providers that are combined. They may come from any of the five files.
Days: GSC's comment in the file: "The amount of in-game days passed since trader regenerated his items last time."
Hours: GSC's comment in the file: "The amount of in-game hours passed since trader regenerated his items last time."
Ranks: The ranks that count as yes.
Faction: The faction whose reputation is checked.
ReputationThreshold: GSC's comments in the file read it as "at least" this much reputation.
TraceHeight: For `PlayerUnderRoof`: how far up the game looks for a roof.
```

## Float providers

```config file FloatProviderPrototypes, FloatProviderPrototypes/*
Named numbers that are worked out while the game runs, for effects and screen effects to read.
```

A float provider is the same idea for numbers. Where a fixed value will not do, an effect names a provider in `ValueProviderSID`, and a screen effect processor names one in `IntensityProviderSID`. The provider says where the number comes from.

Again all six files hold entries of one shape, inheriting the base block `[0]` of the root file, and `Type` decides the rest.

| Type | The number | Its keys |
|---|---|---|
| `Constant` | A fixed number | `Value` |
| `PlayerVital` | One of the player's vitals | `VitalType` |
| `ObjParam` | A state of a character: how far the aim has come up, how wet | `ParamType`, `bPlayerTarget` |
| `Weather` | A weather value, such as how hard it rains | `WeatherParam` |
| `PostEffect` | The present value of a screen effect parameter | `PostProcessParamSID` |
| `Conditional` | One of two providers, chosen by a bool provider | `ConditionSID`, `TrueValueSID`, `FalseValueSID` |
| `Add`, `Multiply` | Several providers added or multiplied | `ProviderSIDs` |
| `Subtract` | One provider minus another | `FirstProviderSID`, `SecondProviderSID` |
| `Blink` | Read from its name: a value that blinks on and off | `ValueProviderSID`, `TimeFModValue`, `DelayMin`, `DelayMax` |

Providers are built out of each other. This one is the rain the player feels: none indoors, the weather's value outdoors.

```cfg
RainOutsideIntensityProvider : struct.begin {refkey=[0]}
   SID = RainOutsideIntensityProvider
   Type = EFloatProviderType::Conditional
   ConditionSID = IsPlayerInside
   TrueValueSID = Constant0Provider
   FalseValueSID = RainIntensityProvider
struct.end
```

The files differ in what they collect.

- `FloatProviderPrototypes.cfg` has the base block and the mixed ones: rain, wetness, the aiming values, the blinks.
- `ConstFloatProviderPrototypes.cfg` has the constants the others are built from. Note that `Constant2` holds `2.5`.
- `VitalFloatProviderProtototypes.cfg` has a provider for eight of the player's vitals. The file name is spelled with the extra "to".
- `EffectFloatProviderPrototypes.cfg` has two damage values that depend on whether the target has a protecting effect.
- `PostEffectFloatProviderPrototypes.cfg` has one provider that reads a screen effect parameter back.
- `WeaponFloatProviderPrototypes.cfg` has the values scopes use to change sway and aiming speed. Each is a constant multiplied by `TargetOffsetAimInvertedAlphaProvider`, which is one minus the canted-sight aiming value.

```config keys FloatProviderPrototypes, FloatProviderPrototypes/*
Type: Where the number comes from.
Value: For `Constant`: the number.
VitalType: For `PlayerVital`: which vital.
ParamType: For `ObjParam`: which state.
bPlayerTarget: `true` reads the player. `false` reads whoever the value is worked out for.
WeatherParam: For `Weather`: which weather value.
PostProcessParamSID: For `PostEffect`: an entry of `PostProcessParamPrototypes.cfg`.
ConditionSID: For `Conditional`: the bool provider that chooses.
TrueValueSID: The float provider used when the answer is yes. It may come from any of the six files.
FalseValueSID: The float provider used when the answer is no.
ProviderSIDs: For `Add` and `Multiply`: the providers that are combined.
FirstProviderSID: For `Subtract`: the provider subtracted from.
SecondProviderSID: For `Subtract`: the provider that is subtracted.
ValueProviderSID: For `Blink`: the provider whose value is used.
```

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. What a key does is taken from GSC's comments in the files where there is one (marked as such), from the shipped values, and from the key's name. Where a note only describes the shipped values, or says it is read from the name, it is because we have not confirmed what the key does in the game. The arithmetic of absolute and percent values, the random pick between `ValueMin` and `ValueMax`, and the label lookup are from game version 2.1.0 and its text table.
