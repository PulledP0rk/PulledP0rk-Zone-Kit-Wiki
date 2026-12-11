---
title: The player character
description: The base object every character inherits from, the player's own block, the small parameter files a character points at, and the flashlight.
order: 70
status: draft
updated: 2026-12-08
game: 2.1.0
---

In the config files the player is not a special thing. He is an **object prototype**: one block in `ObjPrototypes.cfg`, of the same kind that describes a bandit, a trader or a boar. That block says how much health he has, how fast he runs, what he is carrying when he appears and which other config files describe the rest of him.

This page covers that file and the files the player's block points at. The other characters build on the same base and have pages of their own:

- [NPCs and factions](/config/npcs)
- [Mutants](/config/mutants)

## How a character is put together

1. `ObjPrototypes.cfg` holds two blocks. The first, `[0]`, is the **base object**: about 380 keys with a default for each. Every character in the game inherits it.
2. The second block, `Player`, inherits `[0]` and writes down what is different for the player.
3. The other character files start the same way. The first block of `ObjPrototypes/GeneralNPCObjPrototypes.cfg` and the first block of `ObjPrototypes/MutantBase.cfg` both inherit `[0]` from this file, and every human and every mutant inherits one of those two.

```cfg
// ObjPrototypes.cfg
[0] : struct.begin
   SID = empty
   Faction = Humanoid
   CanBeKnockedDown = false
   // ... about 380 more keys
struct.end

Player : struct.begin {refkey=[0]}
   SID = Player
   Faction = Player
   CanBeKnockedDown = true
   FlashlightPrototypeSID = PlayerFlashlight
   WeatherParamsSID = PlayerWeatherParams
   // ... and the other differences
struct.end
```

A character is spread over several files. The block here holds the numbers that fit on a line, and for everything larger it holds a **name** that another file answers to. `FlashlightPrototypeSID = PlayerFlashlight` means "my flashlight is the entry called `PlayerFlashlight` in `FlashlightPrototypes.cfg`". The section [The files a character points at](#the-files-a-character-points-at) lists every such key and where its other end is.

> [!NOTE]
> Most of the base block is there for NPCs. The player inherits all of it, and the game simply never asks the player's block for things like how he loots a corpse or which weapons he may carry as a zombie. Those keys are listed at the end of the page, under [Keys only NPCs use](#keys-only-npcs-use).

## The base object and the player

```config file ObjPrototypes
The base object every character inherits from, and the block for the player himself.
```

The file has two entries, so the tables below show two values wherever the player's block changes a key. The first table of each group says which value belongs to whom when that matters.

### What the player's block changes

The `Player` block is short. It sets these groups and leaves the rest of the base alone.

| Group | What changes |
|---|---|
| Identity | `SID`, `Blueprint`, `Type`, `Faction`, the mesh generator |
| Switches | `CanBeKnockedDown` to `true`, `ShouldHideUnequippedPrimaryWeapon` and `ShouldGenerateStashClues` to `false` |
| Body | All of `StaminaPerAction`, most of `VitalParams` and `MovementParams`, the two bone tables |
| Systems | `ApplicableMechanicsEffects`, which exists only on the player |
| Weight | `DisableMovementWeightThreshold`: what being overloaded stops him doing |
| Water | Two curve lists inside `WaterContactInfo` |
| Being seen | `AIVisionTargetParams`: more points, with their own scores |
| Pointers | The flashlight, the two detectors, the vision scanner, and the weather, crouch and on-hit parameter sets |

### Identity

```config keys ObjPrototypes
@only ID, SID, Text, Hint, Icon, Blueprint, Type, Faction, AgentType, NPCType, NPCPrototypeSID, TradePrototypeSID, ItemGeneratorPrototypeSID, Mesh, MeshGeneratorPrototypeSID, CustomMeshGeneratorPrototypeSID
ID: A number for the entry. `0` for the base block, `1` for the player.
SID: The entry's name. Every other file refers to the character by it.
Blueprint: The actor the game creates for this character. The base block names the human NPC actor, the player's block names the player's.
Type: What kind of object this is. `NPC` for every character, the player included.
Faction: The faction the character belongs to: a name from the `Factions` list of `RelationPrototypes.cfg`, on the [NPCs and factions](/config/npcs) page. The base block says `Humanoid`, the player's says `Player`.
AgentType: Which kind of creature the game treats it as. The base says `Human`; each mutant file sets its own.
NPCType: For an NPC who offers a service: trader, technician or guide.
NPCPrototypeSID: For an NPC: the entry of `NPCPrototypes.cfg` with its name, voice and greetings.
TradePrototypeSID: For an NPC: the entry of `TradePrototypes.cfg` that says what it buys and sells.
ItemGeneratorPrototypeSID: The item generator that equips the character. The generators are on the [Loot, stashes and trade](/config/loot-and-trade) page.
MeshGeneratorPrototypeSID: The mesh generator that builds the character's body, on the [Meshes and character appearance](/config/appearance) page. Blank in the base block.
CustomMeshGeneratorPrototypeSID: Blank in both blocks here. Read from how the NPC files use it: a mesh generator for one particular character, used in place of the general one.
```

### Health, stamina and needs

`VitalParams` holds the gauges: the top of each one and how fast it moves by itself. The names use two words for that movement. GSC's comment beside `RegenSleepinessPoints` reads "Sleepiness increase per second", so `Regen` is a rise per second whatever the gauge measures, and by the same naming `Degen` is a fall. `RegenSleepinessPoints` is then how fast the character gets sleepy, and `DegenRadiation` how fast radiation wears off.

The numbers that differ between the two blocks:

| Key | Base block | Player |
|---|---|---|
| `RegenHP` | `1.0` | `0.0` |
| `RegenSP` | `10` | `5.0` |
| `DegenBleeding` | `1` | `0.3` |
| `DegenRadiation` | `1` | `0.05` |
| `DegenPsyPoints` | `0.1` | `1.0` |
| `DegenSuppressionPoints` | `1` | `33.0` |
| `RegenHungerPoints` | `0.1` | `0.015` |
| `RegenSleepinessPoints` | `1` | `0.01` |

```config keys ObjPrototypes
@under VitalParams
MaxHP: The top of the health gauge.
MaxSP: The top of the stamina gauge.
RegenHP: Health that comes back by itself, per second. `0.0` for the player.
RegenHPDelayTimeSeconds: Read from its name: seconds after a hit before health starts coming back.
RegenSP: Stamina that comes back per second.
StaminaDisableThresholds: Stamina levels below which some actions are switched off.
StaminaDisableThresholds[].Threshold: GSC's comment in the file: "Threshold of stamina at which current settings are applied".
StaminaDisableThresholds[].RegenerationDelay: Read from its name: seconds before stamina starts to return.
StaminaDisableThresholds[].StateTags: GSC's comment in the file: "Blocked actions during current state of configuration". The player's first step blocks `Sprint` below `16.1` stamina.
```

`StaminaPerAction` is what each action costs. The base block charges small amounts for walking and running, the way an NPC needs. The player's block sets those to zero and charges for sprinting, jumping, vaulting and the three melee attacks. Whether a cost is taken once or per second is not written in the file.

```config keys ObjPrototypes
@under StaminaPerAction
Sprint: `0.1` in the base block, `5.25` for the player.
Jump: `20` in the base block, `16.0` for the player.
MeleeNormal: `0` in the base block, `16.0` for the player.
MeleeStrong: `0` in the base block, `25.0` for the player.
MeleeButstock: `0` in the base block, `12.0` for the player.
Vault: `10` in the base block, `12.0` for the player.
```

`ApplicableMechanicsEffects` is on the player only. It is the list of survival systems that run on him: hunger, bleeding, sleep, radiation and the rest. Each name is an entry of `EffectPrototypes.cfg`, on the [Effects and damage](/config/effects) page.

```config keys ObjPrototypes
@only ApplicableMechanicsEffects
ApplicableMechanicsEffects: The survival systems that run on the player.
```

### Movement

The speeds are plain numbers with no unit written beside them. The engine measures distance in centimetres, which would make the player's `SprintSpeed` of `820` a little over eight metres a second. We have not measured it.

| Key | Base block | Player |
|---|---|---|
| `WalkSpeed` | `400` | `160` |
| `RunSpeed` | `600` | `370` |
| `JoggingSpeed` | `600` | `625` |
| `SprintSpeed` | `600` | `820` |
| `CrouchSpeed` | `150` | `190` |
| `LowCrouchSpeed` | `100` | `130` |

```config keys ObjPrototypes
@under MovementParams
ClimbSpeedCoef: Multiplies speed while climbing.
LimpSpeedCoef: Multiplies speed while limping.
WalkBackCoef: Multiplies walking speed when moving backwards. The other `...Back...Coef` keys do the same for running, crouching and moving diagonally backwards.
AirControlCoef: How much the character can steer while in the air.
BaseTurnRate: Turning speed, left and right.
BaseLookUpRate: Turning speed, up and down.
```

Vaulting over an obstacle is described by its own block. The player's block does not change it.

```config keys ObjPrototypes
@under VaultingParams
IsAllowed: Whether the character may vault at all.
MinObstacleHeight: The lowest obstacle that is vaulted.
MaxObstacleHeight: The highest obstacle that is vaulted.
VaultOverLandOffset: GSC's comment in the file: "offset from obstacle behind character when landing after vault over action".
MinForwardAxisInputValue: GSC's comment in the file: "Minimum forward input that allows vaulting [0, 1]".
```

`DisableMovementWeightThreshold` says which movements are blocked at which carried weight. GSC's comment in the file: "One can specify blocking movement actions for certain weight status". The base block lists the three weight states and blocks nothing. The player's block has one entry: when `Overweight`, he cannot run, sprint, jump, vault, climb, jog or walk. The weights at which the states begin are in `ObjWeightParamsPrototypes.cfg`, below.

```config keys ObjPrototypes
@only DisableMovementWeightThreshold
DisableMovementWeightThreshold[].WeightStatus: The weight state this entry is for.
DisableMovementWeightThreshold[].BlockingMovement: The movements switched off in that state.
```

`WaterContactInfo` is what wading does. The depth of the water is sorted into four levels, and each level can apply effects.

```config keys ObjPrototypes
@under WaterContactInfo
WaterImmersionLevels[].WaterLevel: The level's name.
WaterImmersionLevels[].MinDepthThreshold: How deep the water must be for the level to apply. The shipped levels begin at `1`, `31`, `76` and `126`.
WaterImmersionLevels[].Effects: Effects applied at this depth. From `Medium` up it is a stamina penalty, and at `Deadly` damage as well.
SingleCurveEffects: Player only. An effect whose strength follows the depth along one curve. The two shipped ones change the turning rate.
DualCurveEffects: Player only. An effect with two curves, one used while going deeper and one while coming out. The shipped one changes movement speed.
```

### Taking damage

```config keys ObjPrototypes
@only ArmorDifferenceCoefProjectiles, ArmorDifferenceCoefMeleeAttacks, CriticalDamageCoefThreshold, CriticalDamageAccumulationPeriod, CriticalDamageThreshold, CriticalDamageCooldownMin, CriticalDamageCooldownMax, DeathHitImpulseMultiplier, DeathVelocityImpulseMultiplier, Protection, BoneDamageMap, BoneDamageCoefficients, BoneBleedingCoefficients, SkeletalMeshTraceBoneMap
ArmorDifferenceCoefProjectiles: Not measured in play: a bullet's damage is multiplied by this number raised to the power of the bullet's armor piercing minus the Strike protection of the armor it hits. So armor weaker than the bullet makes the hit worse, not just less reduced. `1.6` here, which the player keeps; the NPC base sets `2.0`.
ArmorDifferenceCoefMeleeAttacks: Read from its name: the same number for melee hits.
Protection: The character's own protection against each kind of damage, before any armor. All zero in the base block.
BoneDamageMap: Which bone counts as which part of the body. Inherited from the entry `GasmanBoneDamageMap` of `ref/refs.cfg`.
BoneDamageCoefficients: A damage multiplier for each part of the body. The base block has head `2.0`, body `1.0` and limbs `0.7`. The player's block sets all three to `1.0`.
BoneBleedingCoefficients: The same for bleeding. `1.0` everywhere.
SkeletalMeshTraceBoneMap: The bones used when the game needs a point on a named part of the body.
```

### Stealth and being seen

These keys describe the character as a **target**: how easy it is to see and hear, and what it takes to kill it silently. How an NPC does the seeing and hearing is in the sensor files, on the [AI and combat](/config/ai) page.

```config keys ObjPrototypes
@only StealthParams, StealthKillParams, StealthKillUnavailable, AIVisionTargetParams, HideWeaponWarning
StealthParams: Read from their names: multipliers on how visible and how loud the character is when crouching, jumping, behind an obstacle or carrying a lit flashlight.
StealthKillParams: Where the attacker must stand, and how much room there must be, for a stealth kill on this character.
StealthKillUnavailable: The character cannot be stealth killed. The boss files set it to `true`.
AIVisionTargetParams: The points on the body that NPC vision tests against.
AIVisionTargetParams.TracePoints: One entry per point: a bone, a label and a score per second. The base block has six points and the player's has eight.
AIVisionTargetParams.TracePoints[].Label: A name for the point. `PerBoneIgnoreDispersionModifiers`, further down, refers to the points by these labels.
AIVisionTargetParams.TracePoints[].RelativeLocation: Player only. A shift of the point away from its bone.
AIVisionTargetParams.FriendlyTracePoints: The points used by characters who are not hostile.
HideWeaponWarning: Read from its names: how an NPC warns someone who walks up with a weapon in hand, and how many warnings come before it turns hostile.
```

### Switches and plain numbers

```config keys ObjPrototypes
@only IgnoreEmission, CanBeKnockedDown, SpendStaminaInSafeZone, ShouldTriggerAnomalies, AnomalyRestrictionsIgnoreChance, UnkillableByALife, CanPeekOut, ShouldHideUnequippedPrimaryWeapon, ReactOnApproachWithWeapon, ReactOnNonEnemySounds, ShouldAvoidDangerPolygons, SpaceRestrictorTag, OfflineCombatWeight, MusicManagerCombatScore, RepairCostModifier, MinDialogInteractDistance, MaxDialogInteractDistance, IgnoreWoundedRestriction, IsZombie, ZombieLayingIdleTime, CanProcessCorpses, ShouldGenerateStashClues, MinReactionTimeToExplosion, MaxReactionTimeToExplosion, VFXSize, npc_size, ImpactVFXSize, UseGroomReplacement, IsAffectingByMaxActorWithSimulation, IsAffectingByMaxAttaches, ShouldRenderTextureInsteadOfGroom, UpdateSpawnPositionConsideringSurroundingAgents, PrepareForEmissionContextualAction, TremblingWhileEmissionContextualAction, PathFailedContextualAction, ZombiePathFailedContextualAction
IgnoreEmission: Read from its name: an emission does not harm the character. The NPC files set it to `true` on their zombies.
CanBeKnockedDown: `false` in the base block, `true` for the player and for the NPC base.
ShouldHideUnequippedPrimaryWeapon: `true` in the base block, `false` for the player.
ShouldTriggerAnomalies: Read from its name: the character sets off the anomalies it walks into.
UnkillableByALife: Read from its name: the character cannot die in the fights the game works out away from the player. The quest NPC base sets it to `true`.
OfflineCombatWeight: Read from its name: the character's strength in those fights.
MusicManagerCombatScore: Read from its name: how much the character adds to the combat music. The Scar boss sets it to `0`.
MinDialogInteractDistance: The nearest the player may stand to talk to the character.
MaxDialogInteractDistance: The farthest the player may stand to talk to the character.
IsZombie: The character is a zombie. The NPC files set it together with a zombie mesh and a zombie needs preset.
CanProcessCorpses: The character may loot bodies. See `ProcessCorpseSubjectFeatureData` below.
ShouldGenerateStashClues: `true` in the base block, `false` for the player and for some named characters.
PrepareForEmissionContextualAction: The contextual action played when an emission is about to start. Contextual actions are on the [Dialogs and contextual actions](/config/dialogs) page.
TremblingWhileEmissionContextualAction: The contextual action played during an emission.
PathFailedContextualAction: The contextual action played when the character cannot find a way to where it is going.
```

## The files a character points at

Every key in this table holds the name of an entry in another file. `Empty` or `empty` means "none".

```config keys ObjPrototypes
@only SmartCoverID, MovementVFXPrototypeSID, FlashlightPrototypeSID, AnomalyDetectorPrototypeSID, SearchpointDetectorPrototypeSID, VisionScannerPrototypeSID, ZombieVisionScannerPrototypeSID, ThreatPrototypeSID, HearingSensorPrototypeSID, ZombieHearingSensorPrototypeSID, MovementSensorSID, FlairSensorPrototypeSID, NeedsPresetSID, DailyScheduleSID, CanDailyScheduleBeOverride, SleepParamsSID, HoldBreathParamsSID, WeightParamsSID, EffectMaxParamsSID, CustomAbilityDialogSID, WeatherParamsSID, CrouchParamsSID, OnHitParamsSID, AimAssistParamsSID, BinocularsParamsSID
SmartCoverID: An entry of `SmartCoverPrototypes.cfg`, on the [AI and combat](/config/ai) page.
MovementVFXPrototypeSID: An entry of `MovementFXPrototypes.cfg`: footsteps and the dust they raise. On the [World objects and physics](/config/world-objects) page.
FlashlightPrototypeSID: An entry of `FlashlightPrototypes.cfg`, at the end of this page. The player has `PlayerFlashlight`.
AnomalyDetectorPrototypeSID: An entry of `PassiveDetectorPrototypes.cfg`, on the [Items](/config/items) page: the beep that warns of an anomaly.
SearchpointDetectorPrototypeSID: An entry of the same file: the signal of a search point.
VisionScannerPrototypeSID: An entry of `AIPrototypes/VisionScannerPrototypes.cfg`. The sensors are on the [AI and combat](/config/ai) page.
ZombieVisionScannerPrototypeSID: The vision scanner used in its place once the character is a zombie.
ThreatPrototypeSID: An entry of `AIPrototypes/ThreatPrototypes.cfg`.
HearingSensorPrototypeSID: An entry of `AIPrototypes/HearingSensorPrototypes.cfg`.
ZombieHearingSensorPrototypeSID: The hearing sensor used in its place once the character is a zombie.
MovementSensorSID: An entry of `AIPrototypes/MovementSensorPrototypes.cfg`.
FlairSensorPrototypeSID: An entry of `AIPrototypes/FlairSensorPrototypes.cfg`.
NeedsPresetSID: An entry of `NPCNeedsPresetPrototypes.cfg`, on the [NPCs and factions](/config/npcs) page.
DailyScheduleSID: An entry of `DailySchedulePrototypes.cfg`, on the same page.
SleepParamsSID: An entry of `ObjSleepParamsPrototypes.cfg`, below.
HoldBreathParamsSID: An entry of `ObjHoldBreathParamsPrototypes.cfg`, below.
WeightParamsSID: An entry of `ObjWeightParamsPrototypes.cfg`, below.
EffectMaxParamsSID: An entry of `ObjEffectMaxParamsPrototypes.cfg`, on the [Effects and damage](/config/effects) page.
CustomAbilityDialogSID: An entry of `ObjCustomAbilityDialogPrototypes.cfg`, below. Only one boss uses it.
WeatherParamsSID: An entry of `ObjWeatherParamsPrototypes.cfg`, below. Set on the player only.
CrouchParamsSID: An entry of `ObjCrouchParamsPrototypes.cfg`, below. Set on the player only.
OnHitParamsSID: An entry of `ObjOnHitParamsPrototypes.cfg`, below. Set on the player only.
AimAssistParamsSID: An entry of `ObjAimAssistParamsPrototypes.cfg`, on the [Weapons](/config/weapons) page: how strongly a controller's aim sticks to this character.
BinocularsParamsSID: An entry of `ObjBinocularsParamsPrototypes.cfg`, below.
```

## Parameter sets

These are the small files at the other end of the `...ParamsSID` keys. Each has the same shape: an empty first block, `[0]`, and one or two real entries that inherit it. They are separate files so that a mod can change one aspect of a character without touching `ObjPrototypes.cfg`, and so that several characters can share one set.

### Carried weight

```config file ObjWeightParamsPrototypes
How much a character can carry, and the penalties that grow with the load.
```

The one real entry, `DefaultWeightParams`, is used by every character through the base block. The penalties come as steps. Each step is a weight and the effects that apply from that weight up, and the shipped steps are at 50, 60, 70 and 80.

```config keys ObjWeightParamsPrototypes
MaxInventoryMass: Read from its name: the most the character can carry. `80` in the default set.
InventoryPenaltyLessWeight: Read from its name: the load below which there is no penalty at all. `49.99`, just under the first step.
WeightEffectParams: The steps.
WeightEffectParams[].Threshold: The weight at which this step begins.
WeightEffectParams[].EffectPrototypeSIDs: The effects applied from that weight up. Read from their names, the shipped ones change movement speed and stamina recovery, and from 70 they also block jogging.
```

### Sleep

```config file ObjSleepParamsPrototypes
When a character may sleep, for how long, and what sleeping does.
```

```config keys ObjSleepParamsPrototypes
AllowSleepThreshold: Read from its name: how sleepy the character must be before it may sleep. `50.0` in the default set.
MinSleepHours: The shortest sleep, in hours.
bAllowEmissionSleep: Whether sleeping through an emission is allowed. `false`.
CantSleepEffectSIDs: Effects that stop the character from sleeping. The shipped four are for radiation, bleeding, psy damage and hunger.
SleepEffectSIDs: Effects applied while asleep. The shipped ones restore bleeding, radiation, psy and suppression.
PostSleepEffectSIDs: Effects applied on waking. The shipped ones restore health, stamina and sleepiness.
PostSleepMultiplierEffectSIDs: Read from its name: effects on waking whose size depends on the hours slept. The shipped one is hunger.
```

### Holding breath

```config file ObjHoldBreathParamsPrototypes
The breath held to steady a scope: how long it lasts, how fast it returns, and the sway that follows.
```

Holding breath has a gauge of its own, which drains while the breath is held and fills again afterwards. `PostHoldBreathParameters` is a list of steps like the weight steps above, from a full gauge down to an empty one. The step for a full gauge lists no effects, and the lower steps list more of them.

```config keys ObjHoldBreathParamsPrototypes
HoldBreathStaminaThreshold: Read from its name: the stamina needed to start holding breath.
HoldBreathCooldown: Seconds before breath can be held again.
HoldBreathMaxStamina: The size of the breath gauge.
HoldBreathRegenPerSecond: How fast the gauge fills. The shipped file writes the value as `12.5.f`.
HoldBreathDrainPerSecond: How fast the gauge drains while the breath is held.
PostHoldBreathParameters[].Threshold: The gauge level this step is for.
PostHoldBreathParameters[].EffectPrototypeSIDs: The effects applied after letting go at that level. Read from their names, they change the sway of the weapon.
```

### Crouching, weather and being hit

These three sets exist only for the player. Each is a list of screen effects.

```config file ObjCrouchParamsPrototypes
The effects applied while the player crouches.
```

```config keys ObjCrouchParamsPrototypes
CrouchEffectSIDs: The shipped entry is one screen effect, `CrouchPostProcess`.
```

```config file ObjWeatherParamsPrototypes
The effects each kind of weather puts on the player.
```

```config keys ObjWeatherParamsPrototypes
WeatherAppliedEffectSIDs: One list of effects per kind of weather. The three rainy kinds each apply `RainPostProcess`.
```

```config file ObjOnHitParamsPrototypes
What the player sees when hurt: a screen effect for the direction the hit came from, and one for each kind of damage.
```

```config keys ObjOnHitParamsPrototypes
DirectionalDamageEffects: Eight entries, one per direction a hit can come from. Read from the effect names, the order is top, top right, right, bottom right, bottom, bottom left, left, top left.
DirectionalDamageEffects[][].MinDamage: The damage at which the effect is at its weakest.
DirectionalDamageEffects[][].MaxDamage: The damage at which the effect is at its strongest.
DirectionalDamageEffects[][].MinEffectValueModifier: The effect's strength at `MinDamage`.
DirectionalDamageEffects[][].MaxEffectValueModifier: The effect's strength at `MaxDamage`.
DirectionalDamageEffects[][].EffectSID: The screen effect, an entry of `EffectPrototypes.cfg`.
DamageTypeEffects: One entry per kind of damage that has a look of its own.
DamageTypeEffects[].DamageType: The kind of damage.
DamageTypeEffects[].Effects[].AccumulationTime: Read from its name: the time over which damage is added up before the effect's strength is chosen.
DamageTypeEffects[].Effects[].bIgnoreLowDamage: Only the chemical burn effect sets it.
```

### How a character looks through binoculars

```config file ObjBinocularsParamsPrototypes
The frame the binoculars draw round a character, and whether it shows the name.
```

This one is for NPCs, and it is read when the **player** looks at them. The binoculars are an item, on the [Items](/config/items) page; this file says how each character is framed.

```config keys ObjBinocularsParamsPrototypes
TracedBoneNames: Read from its name: the bones that are tested to decide whether the character is in view.
BorderWidthModifier: Multiplies the frame's width.
BorderHeightModifier: Multiplies the frame's height.
bShowName: The frame also shows the character's name. It is the only thing `NamedHumanBinocularsParams` changes, and the quest NPCs with a name point at that entry.
```

### Lines spoken with an ability

```config file ObjCustomAbilityDialogPrototypes
Lines a character says when it uses one of its abilities.
```

The one real entry belongs to the Korshunov boss fight. Each line of the list ties an ability to the dialog lines that may be said with it.

```config keys ObjCustomAbilityDialogPrototypes
AbilityDialogues[].AbilityTag: The ability, by its activation tag.
AbilityDialogues[].DialogueSIDs: The dialog lines that may be said when the ability is used.
```

## The flashlight

```config file FlashlightPrototypes
The head torch of the player and of NPCs: how it behaves, and where it sits on every head and helmet.
```

The file has four entries: an empty base, `PlayerFlashlight`, `NPCFlashlight` and a test entry for a weapon light. The first three are small where it matters and enormous where it does not. Almost all of the file's 432 KB is one list inside `NPCFlashlight`, with an entry for every head and helmet model in the game saying where on that model the torch is fixed.

```config keys FlashlightPrototypes
@skip SocketNamesMeshes
FlashlightPriority: Where the light is worn. The player's and the NPCs' are on the head.
DroppedBurnOutTimeSeconds: Read from its name: seconds a dropped torch stays lit.
BrokenCooldownSeconds: Read from its name: seconds a broken torch stays off.
HeadBoneNameToCheckHitToFlashlight: Read from its name: the bone a hit must land on to break the torch.
PathToInnerRadiusCurve: A curve for the bright centre of the beam.
PathToOuterRadiusCurve: A curve for the edge of the beam.
ExtraLightDistanceBasedParameters: Read from its name: settings of an extra light, chosen by distance. Only `NPCFlashlight` fills it in, with three steps that GSC's comments call low, mid and high distance.
ExtraLightDistanceBasedParameters[].Intencity: The light's brightness at that distance. The key is spelled this way in the file.
MalfunctionDuration: Seconds a malfunction lasts.
MinFlickerInterval: The shortest gap between flickers during a malfunction.
MaxFlickerInterval: The longest gap between flickers during a malfunction.
EffectSIDs: Effects applied while the torch is on. The player's applies `FlashlightPostProcess`.
```

Each entry of `SocketNamesMeshes` fits the torch to one model. The player's list has a single entry. In the NPC list most entries are numbered, and fifteen carry a name instead; both kinds hold the same keys.

```config keys FlashlightPrototypes
@under SocketNamesMeshes[]
RelatedMeshes: The head or helmet model this entry is for.
SocketName: The socket or bone on that model the torch hangs from.
MeshPath: The torch's own model. Blank in 28 of the entries.
MeshOffsetParams: The torch model's shift and turn from the socket.
SpotlightOffsetParams: The beam's shift and turn from the socket.
AdditionalMeshes: Further parts of the torch model, each with its own shift and turn.
```

## Keys only NPCs use

The rest of the base block describes how a character behaves when the game is driving it. The player's block changes none of these. They are listed here because this is the file they live in; the NPC files that override them are on the [NPCs and factions](/config/npcs) and [Mutants](/config/mutants) pages.

```config keys ObjPrototypes
@only MeleeAttackData, AttackParams, HumanInteractionParameters, HumanLookAtParameters, ProcessCorpseSubjectFeatureData, ProcessCorpseObjectFeatureData, CamperFeatureData, SpawnPhantomParams, EnemyValidationActionParams, SimulateBattleParams, AgentBehaviourParameters, ZombieBehaviourParameters, PostResurrectionEffects
MeleeAttackData: The distances and angles at which the character may start a melee attack.
AttackParams.MutantAttackParams: The attacks of a mutant, one named block each. The base block holds a single empty example, and the mutant files fill it in.
AttackParams.MutantAttackParams.ExampleAttack.MaxAttackAngle: GSC's comment in the file: "angle between Attacker-Attacked actors line and AttackerForwardVector".
AttackParams.FireDispersionParams: How a shooter's spread changes when moving, crouching and jumping.
HumanLookAtParameters: When and for how long an NPC turns its head to look at someone passing.
ProcessCorpseSubjectFeatureData: How the character loots bodies.
ProcessCorpseSubjectFeatureData.InteractionData: Which contextual action is played for which kind of body: one for humans, one for tushkans, one for the other mutants.
ProcessCorpseObjectFeatureData: Where on this character's body a looter kneels. GSC's comment in the file: "NOTE: Default Params meant for NPCs and Humanoid Mutants".
CamperFeatureData: Read from its names: when a character that stays in one small area counts as camping.
SpawnPhantomParams: Read from its names: the phantom copy that a psy attack makes of this character, and the effects the copy carries.
EnemyValidationActionParams: How an NPC searches the place where it last knew an enemy to be.
EnemyValidationActionParams.MinDistanceToValidationPoint: GSC's comment in the file: "Minimal distance to validation points at which agent can start validating point with sensors (eg it does not guarantee validation as for agents with enabled vision sensor validation happens only when agent can see this point)".
EnemyValidationActionParams.PointsSpreadDistance: GSC's comment in the file: "Spread distance for generated validation points".
EnemyValidationActionParams.MinValidationTimeAtLocation: GSC's comment in the file: "How long agent should wait at selected validation point once it is validated".
EnemyValidationActionParams.GroupSpreadingMinDistance: GSC's comment in the file: "Min distance between agents in group for points validation".
EnemyValidationActionParams.MinAdditionalValidationPoints: GSC's comment in the file: "Minimum additional points to generate around Last known enemy location".
EnemyValidationActionParams.WaitForContextualAction: GSC's comment in the file: "Should agent wait for contextual action to complete before proceeding to next point validation".
EnemyValidationActionParams.PossibleContextualActions: GSC's comment in the file: "Names of spawneable contextual actions agent can play while waiting in validation location". Empty in the base block.
SimulateBattleParams: Read from its names: spread and damage multipliers for a fight that is only being acted out.
AgentBehaviourParameters.WeaponHandling: How an NPC fires in bursts, and whether it changes weapon when out of ammunition.
AgentBehaviourParameters.WeaponHandling.PerBoneIgnoreDispersionModifiers[].BoneLabel: GSC's comment in the file: "Target is label property from AIVisionTargetParams Trace points".
ZombieBehaviourParameters: What changes when the character is a zombie: slower bursts, and its own firing distances.
ZombieBehaviourParameters.ZombieAllowedEquipItems: The weapons a zombie may carry. Each line is a weapon and, after it, the ranks that may have it.
PostResurrectionEffects: Effects applied to a character that rises as a zombie.
```

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. What a key does is taken from GSC's comments in the files where there is one (marked as such), from the shipped values, and from the key's name. Where a note only describes the shipped values, or says "read from its name", it is because we have not confirmed what the key does in the game. The note on `ArmorDifferenceCoefProjectiles` has not been measured in play.
