---
title: Anomalies, artifact spawns and emissions
description: What each kind of anomaly is and does, which anomalies may overlap, where artifacts appear and how often, and the timetable of an emission.
order: 105
status: draft
updated: 2026-12-08
game: 2.1.0
---

These are the files of the Zone's hazards. An **anomaly prototype** defines one kind of anomaly: how big it is, how it is set off and what it does to whatever touches it. An **artifact spawner** says which artifacts appear at a place and how often. An **emission prototype** is the timetable of a blowout.

None of these files puts anything in the world. Where an anomaly or a spawner stands is a spawn record, one file per placed object, covered on [Spawning and the living world](/config/spawning). The record names the prototype from this page in its `SpawnedPrototypeSID`.

| File | What it holds |
|---|---|
| `AnomalyPrototypes.cfg` | Every kind of anomaly. |
| `AnomalyPrototypes/QuestAnomalyPrototypes.cfg` | One quest anomaly in an older layout. |
| `AnomalyOverlapPrototypes.cfg` | Which two kinds of anomaly may stand in the same place. |
| `ArtifactSpawnerPrototypes.cfg` | Every artifact spawner. |
| `ArtifactSpawnerPrototypes/QuestArtifactSpawnerPrototypes.cfg` | Four spawners that quests use. |
| `EmissionPrototypes.cfg` | The standard emission and five quest emissions. |

An anomaly does its harm through effects. Its entry names them, and what they do is on [Effects and damage](/config/effects). The artifacts a spawner hands out are items, on [Armor and artifacts](/config/armor-and-artifacts).

## Anomalies

```config file AnomalyPrototypes
Every kind of anomaly: its size, its timing, the effects it applies, and the settings that only that kind has.
```

The first entry, `Empty`, is the base. It gives a default to every key that all anomalies share. Each anomaly inherits it, sets those shared keys to its own values, and then adds keys that exist for its kind alone. A few entries are variants that inherit another anomaly and change a line or two.

```cfg
ElectroAnomaly : struct.begin {refkey=Empty}
   SID = ElectroAnomaly
   Type = EAnomalyType::ElectroAnomaly
   AnomalyElementType = EAnomalyElementType::Electro
   Radius = 200.0
   Cooldown = 3.0
   Duration = 0.1
   ActivationDelay = 0.1
   InteractionEffectPrototypeSIDs : struct.begin
      [0] = ElectroAnomaly
      [1] = ElectroCorrosion
   struct.end
struct.end

// A variant: the same anomaly with another actor.
ElectroAnomaly_Dynamic : struct.begin {refkey=ElectroAnomaly}
   SID = ElectroAnomaly_Dynamic
   Blueprint = Blueprint'/Game/GameLite/Blueprints/Anomalies/BP_ElectroAnomaly_Dynamic.BP_ElectroAnomaly_Dynamic'
struct.end
```

The file ships 25 anomalies.

| Entry | Inherits | `Type` | Element |
|---|---|---|---|
| `ElectroAnomaly` | `Empty` | `ElectroAnomaly` | Electro |
| `ElectroAnomaly_Dynamic` | `ElectroAnomaly` | | |
| `ChemicalAnomaly` | `Empty` | `ChemicalAnomaly` | Chemical |
| `CarouselAnomaly` | `Empty` | `CarouselAnomaly` | Gravity |
| `RazorAnomaly` | `Empty` | `RazorAnomaly` | Gravity |
| `PsyAnomaly` | `Empty` | `PSYAnomaly` | PSY |
| `PSYControllerAnomaly`, `PSYEmitterAnomaly` | `PsyAnomaly` | their own | |
| `ClassicFireAnomaly` | `Empty` | `ClassicFireAnomaly` | Fire |
| `SteamAnomaly` | `Empty` | `SteamAnomaly` | Fire |
| `PillowAnomaly` | `Empty` | `PillowAnomaly` | Gravity |
| `SpringboardAnomaly` | `Empty` | `PillowAnomaly` | Gravity |
| `LightningBallMediumAnomaly` | `Empty` | `LightningBallAnomaly` | Electro |
| `LightningBallSmallAnomaly`, `LightningBallBigAnomaly`, `LightningBallPrologueAnomaly` | `LightningBallMediumAnomaly` | | |
| `FireBallAnomaly` | `Empty` | `LightningBallAnomaly` | Fire |
| `FlycatcherAnomaly` | `Empty` | `FlycatcherAnomaly` | PSY |
| `SoapBubbleAnomaly` | `Empty` | `SoapBubbleAnomaly` | Chemical |
| `LavaLampAnomaly` | `Empty` | `LavaLampAnomaly` | Fire |
| `ExpulsionAnomaly` | `Empty` | `ExpulsionAnomaly` | Gravity |
| `ClickerAnomaly` | `Empty` | `ClickerAnomaly` | Fire |
| `ToxicCloudAnomaly_Box` | `Empty` | `ToxicCloudAnomaly` | Chemical |
| `ToxicCloudAnomaly_Cylinder` | `ToxicCloudAnomaly_Box` | | |
| `DiamondAnomaly` | `Empty` | `DiamondAnomaly` | Gravity |

Two things in this table are worth noticing. `Type` is the behaviour, and two entries can share it: the springboard is a pillow anomaly with other settings, and the fire ball is a lightning ball with fire effects. And a new kind of behaviour cannot be made in a config file. `Type` has to be one of the values the game knows, so a new anomaly is always a new set of numbers and effects on an existing type.

### The keys every anomaly has

```config keys AnomalyPrototypes
@only SID, Type, AnomalyElementType, Blueprint, Radius, Cooldown, Duration, ActivationDelay, ActivationSpeedThreshold, ActivateFeedbackRadius, DefaultHeightOffset, CollisionHeight, bHasSpaceRestrictor, bTraceObjectsOnOverlap, BonesToTrace, ImmuneObjPrototypeSIDs
SID: The anomaly's name. Spawn records, detectors and mutant abilities refer to it by this.
Type: The behaviour. One of the kinds the game has.
AnomalyElementType: The element. Detectors pick their screen icon by it, and artifacts carry the same key.
Blueprint: The actor that is the anomaly in the world.
Radius: The size of the anomaly.
Cooldown: Seconds before the anomaly can go off again.
Duration: How long the active phase lasts. GSC's comment on the carousel's value: "Do not change this value (animation duration of NPCs and mutants)". On the expulsion anomaly the comment reads "Push duration".
ActivationDelay: The time between being set off and striking. GSC's comments on the carousel explain that there the active phase lasts `ActivationDelay` plus `Duration`, and the delay is "a small period of time ... that player can use to escape from anomaly before getting damaged". On the expulsion anomaly the comment reads "Pull duration".
ActivationSpeedThreshold: Read from its name: how fast something has to move to set the anomaly off. `5.f` in the base. Four anomalies change it: `0.f` on the carousel, `60.f` on the clicker, `100.f` on the expulsion anomaly and `191.0` on the razor.
DefaultHeightOffset: How far above the ground the anomaly sits.
CollisionHeight: The height of the anomaly's volume. Not in the base: eleven anomalies set it.
bHasSpaceRestrictor: `true` in the base.
bTraceObjectsOnOverlap: `false` in the base, `true` on the electro anomaly.
BonesToTrace: Which part of a body is tested against the anomaly. `EveryBone` in the base, `Head` on the electro anomaly.
ImmuneObjPrototypeSIDs: Characters and mutants the anomaly does not harm. Three anomalies set it.
```

### What it does to you

An anomaly has four lists of effects, one for each moment of contact. Most anomalies fill only `InteractionEffectPrototypeSIDs`, and most of those lists are a damage effect paired with a corrosion effect, which is why crossing an anomaly wears equipment as well as health.

```config keys AnomalyPrototypes
@only PassiveEffectPrototypeSIDs, PreInteractionEffectPrototypeSIDs, InteractionEffectPrototypeSIDs, PostInteractionEffectPrototypeSIDs
PassiveEffectPrototypeSIDs: Read from its name: effects applied for being inside the anomaly, set off or not. The fire and steam anomalies use it for heat.
PreInteractionEffectPrototypeSIDs: Set only in the base, to `empty`.
InteractionEffectPrototypeSIDs: The effects applied when the anomaly strikes.
PostInteractionEffectPrototypeSIDs: Read from its name: effects applied after the strike. The fire and steam anomalies use it for burning.
```

All four lists carry `{bskipref}` in the base, so a variant that sets one of them replaces the list of the anomaly it inherits and does not add to it.

### Sound

```config keys AnomalyPrototypes
@only SoundEventPath, IdleSwitchPath, FadeSwitchPath, ActiveSwitchPath, TriggerSwitchPath, FirstPersonSwitchPath, ThirdPersonSwitchPath
SoundEventPath: The anomaly's sound.
IdleSwitchPath: The six switch keys tell that sound which state the anomaly is in and whether the listener is the one inside it. They are set in the base, and one anomaly, `PsyAnomaly`, blanks all six.
```

### Settings of one kind of anomaly

Everything below belongs to one type, or to a few related ones. This table shows which entry sets what, counted from the file.

| Entry | Keys of its own |
|---|---|
| `ElectroAnomaly` | `SpawnParticleTopThreshold`, `SpawnParticleBottomThreshold` |
| `ChemicalAnomaly` | `LinearDamping`, `AngularDamping`, `ExplosionActiveTime` |
| `CarouselAnomaly` | `TimeToCenter`, `EpicenterRadius`, `PlayerSpiralingPower`, `SpeedRotationInPlace`, `LiftingHeight`, `CullingDistance`, `AlphaAngleDeg`, `LiftUpTime`, `WaterContactMaxApplicationDistance`, `WaterContactNiagaraSystemVFX`, `ShouldLiftUpSimulatePhysics` |
| `RazorAnomaly` | `DamageEffectSpawnChance`, `PlayerStanceChangeEffectPrototypeSIDs` |
| `PsyAnomaly`, `PSYEmitterAnomaly` | `FakeArtifactSpawnAmountMin`, `FakeArtifactSpawnAmountMax`, and on `PsyAnomaly` `VFXBlendInTime`, `VFXHideRadius`, `VFXBlendOutTime` |
| `ClassicFireAnomaly`, `SteamAnomaly` | `FlamePillarRadius`, `FlamePillarHeight` |
| `PillowAnomaly`, `SpringboardAnomaly` | `CharacterPushingImpulse`, `MaxPushingImpulse`, `PushingForce`, `DefaultAnomalyRadius`, `PillowVFXLerpDuration`, and on the springboard `PushForceMultiplier`, `SpringBoardMode`, `HoverOnRecharge`, `HoverPushingImpulse` |
| `LightningBallMediumAnomaly`, `FireBallAnomaly` | The movement and artifact keys, from `MovementSpeed` to `MoveToTargetUpdateDelay` |
| `FlycatcherAnomaly` | The velocity multipliers, the sound bus keys, `IgnoredProjectileSIDs` |
| `SoapBubbleAnomaly` | `ParticlePrototype`, `BubblePrototype`, `bBulletDestruction` |
| `LavaLampAnomaly` | `LavaClotTTLMin`, `LavaClotTTLMax`, `VoidRadiusMin`, `VoidRadiusMax`, `TargetChaseTime`, `DestructibleDamage`, `PushingImpulse`, `LavaHitEffectPrototypeSIDs`, `LavaItemHitEffectPrototypeSIDs`, `FadeTime` |
| `ExpulsionAnomaly` | `PullForce`, `PushImpulse`, `ZeroGravityRadius`, `BoltActivationAngle` |
| `ClickerAnomaly` | The `Particle...` and `Clicker...` keys |
| `ToxicCloudAnomaly_Box` | The `ToxicCloud...` keys, `CollisionFormType`, `ToxicCloudBoxCollision` |
| `DiamondAnomaly` | `EquipmentDamage`, `ObjectDamageDistanceThreshold`, `OverridePhysicsMaterial`, `DiamondParticle`, `DiamondAuxFilter` |

What these keys do was not tested. The notes in the six sections that follow describe the shipped values or read the names, and say so.

### Anomalies that hurt on contact

Electro, chemical, razor, fire, steam and diamond.

```config keys AnomalyPrototypes
@only SpawnParticleTopThreshold, SpawnParticleBottomThreshold, LinearDamping, AngularDamping, ExplosionActiveTime, DamageEffectSpawnChance, PlayerStanceChangeEffectPrototypeSIDs, FlamePillarRadius, FlamePillarHeight, EquipmentDamage, ObjectDamageDistanceThreshold, OverridePhysicsMaterial, DiamondParticle, DiamondAuxFilter
LinearDamping: Chemical. Read from its name: how much the pool slows what moves through it.
ExplosionActiveTime: Chemical. `5.f`.
DamageEffectSpawnChance: Razor. `0.5f`.
PlayerStanceChangeEffectPrototypeSIDs: Razor. The block is there and its three lines are commented out in the shipped file.
FlamePillarRadius: Fire and steam. The size of the jet.
FlamePillarHeight: Fire and steam. The height of the jet.
EquipmentDamage: Diamond. Read from its name: the damage done to equipment.
```

### Anomalies that throw you

Carousel, pillow, springboard and expulsion.

```config keys AnomalyPrototypes
@only TimeToCenter, EpicenterRadius, PlayerSpiralingPower, SpeedRotationInPlace, LiftingHeight, CullingDistance, AlphaAngleDeg, LiftUpTime, WaterContactMaxApplicationDistance, WaterContactNiagaraSystemVFX, ShouldLiftUpSimulatePhysics, CharacterPushingImpulse, MaxPushingImpulse, PushingForce, DefaultAnomalyRadius, PillowVFXLerpDuration, PushForceMultiplier, SpringBoardMode, HoverOnRecharge, HoverPushingImpulse, PullForce, PushImpulse, ZeroGravityRadius, BoltActivationAngle
TimeToCenter: Carousel. Read from its name: seconds to pull a victim to the middle.
LiftingHeight: Carousel. How high the victim is lifted.
CullingDistance: Carousel. GSC's comment in the file: "cm".
CharacterPushingImpulse: Pillow and springboard. The shove given to a character.
SpringBoardMode: Springboard. `true`. It is what makes this pillow anomaly a springboard.
PullForce: Expulsion. The pull before the push.
PushImpulse: Expulsion. The push.
BoltActivationAngle: Expulsion. `360.f`.
```

### Anomalies that move

The lightning ball and the fire ball share one type and one set of keys. Read from the names, these anomalies travel, hunt for artifacts, and blow up after swallowing one. The clicker is a different type, with projectiles of its own.

```config keys AnomalyPrototypes
@only MovementSpeed, MovementLocationPriorityRadius, MaxArtifactsToUpSpeed, CloseArtifactRadius, AnomalySpeedToMaxArtifacts, AnomalyInterpolationSpeed, AnomalyStuckTime, ArtifactEatingTime, ArtifactEatingRadius, ArtifactEatingExplodeRadius, ArtifactEatingExplodeHeight, ArtifactNavigationHeight, EMIRadius, EMIDuration, HuntDistance, OnlyDetectSlotsArtifacts, TargetLostDelay, MoveToTargetUpdateDelay, ParticleMaxCount, ParticleCooldownTime, ParticleMinDistanceToTarget, ParticleSpawnPredictionTime, ParticleCollisionRadius, ParticleDamageRadius, ParticleSpawnHeight, ParticleChargeTime, ParticleSpawnDelay, ClickerOuterRadius, ClickerOuterRadiusJumpChance, ClickerOtherAnomalyJumpChance
MovementSpeed: Lightning ball and fire ball. How fast the anomaly travels.
HuntDistance: How near an artifact has to be for the anomaly to go after it.
OnlyDetectSlotsArtifacts: Read from its name: only artifacts worn in slots draw the anomaly, not ones in the backpack.
ArtifactEatingTime: Seconds to swallow an artifact.
ArtifactEatingExplodeRadius: The radius of the blast that follows.
EMIRadius: Lightning ball. `1000.0`, and `0` on the fire ball.
ParticleMaxCount: Clicker. GSC's comment in the file: "max value is 255".
ClickerOuterRadius: Clicker. `3000.f`.
```

### PSY anomalies and toxic clouds

```config keys AnomalyPrototypes
@only FakeArtifactSpawnAmountMin, FakeArtifactSpawnAmountMax, VFXBlendInTime, VFXHideRadius, VFXBlendOutTime, ToxicCloudDisappearChance, ToxicCloudDisappearCheck, ToxicCloudDisappearTime, ToxicCloudAppearTime, CollisionFormType, ToxicCloudBoxCollision
FakeArtifactSpawnAmountMin: PSY. The fewest fake artifacts the anomaly puts out. See the fakes on [Armor and artifacts](/config/armor-and-artifacts).
FakeArtifactSpawnAmountMax: PSY. The most.
ToxicCloudDisappearChance: Toxic cloud. Read from the names: every `ToxicCloudDisappearCheck` seconds the cloud has this chance of fading out for a while.
CollisionFormType: Toxic cloud. The shape of the cloud. The two shipped clouds are the same anomaly as a box and as a cylinder.
ToxicCloudBoxCollision: The size of the box.
```

### The flycatcher

Read from the names, the flycatcher slows what flies through it: bullets, bolts, grenades and thrown items each have a multiplier. The rest of its keys are sound.

```config keys AnomalyPrototypes
@only GrenadeAngularVelocityMultiplier, ItemDefaultVelocityMultiplier, BulletSpeedOverride, BoltLinearVelocityMultiplier, BoltAngularVelocityMultiplier, GrenadeLinearVelocityMultiplier, FadeRate, OutputBusVolumeInterpolationTime, OutputBusVolume, AuxBusPath, RTPC_Anomaly_Flycatcher_InfluenceLevel, SFX_Anomaly_Flycatcher, ST_GameState-Default, ST_GameState-Flycatcher, IgnoredProjectileSIDs
BulletSpeedOverride: The speed bullets are given inside the anomaly.
IgnoredProjectileSIDs: Projectiles the anomaly leaves alone. The shipped list has one entry.
```

### The soap bubble and the lava lamp

Both spawn smaller things that do the harm. The soap bubble has two blocks, one for its particles and one for its bubbles, each with a health, a speed and a damage radius.

```config keys AnomalyPrototypes
@only ParticlePrototype, BubblePrototype, bBulletDestruction, LavaClotTTLMin, LavaClotTTLMax, VoidRadiusMin, VoidRadiusMax, TargetChaseTime, DestructibleDamage, PushingImpulse, LavaHitEffectPrototypeSIDs, LavaItemHitEffectPrototypeSIDs, FadeTime
ParticlePrototype: Soap bubble. The small particles.
ParticlePrototype.InteractionEffectPrototypeSIDs: The effects a particle applies on touch.
BubblePrototype: Soap bubble. The bubbles.
bBulletDestruction: Soap bubble. `false`. Read from its name: whether bullets pop the bubbles.
LavaClotTTLMin: Lava lamp. Read from its name: the shortest life of a clot of lava.
LavaHitEffectPrototypeSIDs: Lava lamp. The effects of being hit by a clot.
LavaItemHitEffectPrototypeSIDs: Lava lamp. The effect on an item that is hit.
```

## The quest anomaly

```config file AnomalyPrototypes/QuestAnomalyPrototypes
One chemical anomaly for a quest, written in an older layout.
```

This file has a base that inherits from the anomaly file and one real entry, `QuestChemicalAnomaly`. It is not a pattern to copy. Its blueprint line has lost its key, so it reads as a bare path with nothing in front of it, and it sets keys that no anomaly of the main file has.

```config keys AnomalyPrototypes/QuestAnomalyPrototypes
ID: A number. The anomalies of the main file have none.
ObjectMaxSize: Set here and on no anomaly of the main file.
LiftForce: Set here and on no anomaly of the main file.
PushForce: Set here and on no anomaly of the main file.
VelocityThreshold: Set here and on no anomaly of the main file.
```

## Which anomalies may overlap

```config file AnomalyOverlapPrototypes
A list of pairs of anomaly types, each marked as allowed or not allowed to stand in the same place.
```

Every entry is one pair. The file ships 55 pairs, and all but one are allowed. The exception is a soap bubble anomaly on top of another soap bubble anomaly.

The entries are numbered, not named: block `[7]` has `SID = 7`. Read from the base block, where `IsOverlapAllowed` is `false`, a pair that is not listed is not allowed.

```config keys AnomalyOverlapPrototypes
SID: The entry's number, the same as the number of its block.
FirstAnomalyType: One anomaly type of the pair.
SecondAnomalyType: The other.
IsOverlapAllowed: Whether the two may overlap.
```

## Artifact spawners

```config file ArtifactSpawnerPrototypes
Every artifact spawner: which artifacts it can produce, how likely a spawn is, and how those numbers change with the player's rank.
```

A spawner is a point in an anomaly field that produces artifacts. Its entry answers two questions: **which** artifact, and **how often**.

**Which.** Nearly every spawner sets `UseListOfArtifacts = true` and names its artifacts in `ListOfArtifacts`. 80 of them list a single artifact: `BatteryArtifactSpawner` produces `EArtifactBattery` and nothing else. A few list up to 18. The other way is to leave the list off and let the spawner choose by rarity. `UniversalArtifactSpawner` does this. Its `RarityChance` block gives a percentage to each rarity, and `ExcludeRules` in the base keeps quest artifacts and unique artifacts out of that draw.

**How often.** The timing and the chances are not written once. They are written four times, in four blocks named after the player's ranks: `Newbie`, `Experienced`, `Veteran` and `Master`. Read from those names, the spawner uses the block that matches the player's rank. In most shipped spawners the four blocks are identical. `UniversalArtifactSpawner` is where they differ:

| Rank | Common | Uncommon | Rare | Epic |
|---|---|---|---|---|
| `Newbie` | 80 | 20 | 0 | 0 |
| `Experienced` | 50 | 48 | 1.9 | 0.1 |
| `Veteran` | 30 | 59 | 10 | 1 |
| `Master` | 10 | 65 | 20 | 5 |

Read from the names, the rarity a spawner draws is matched against the `Rarity` key of the artifact items.

```config keys ArtifactSpawnerPrototypes
ID: A number, different for every spawner.
SID: The spawner's name. A spawn record names it in `SpawnedPrototypeSID`.
<name>: One block per player rank.
<name>.Count: How many artifacts. `1` in every real spawner.
<name>.Radius: `0.f` in most spawners. `2000.f` in the universal spawner.
<name>.MinCooldown: Read from the names: the wait before the spawner tries again is picked between `MinCooldown` and `MaxCooldown`. `3.0` and `15.0` in most spawners, `5400.f` for both in the universal spawner.
<name>.SpawnChanceBase: The chance of a spawn, in percent. `40.0` in most spawners.
<name>.SpawnChanceBonus: `5.0` in most spawners. Read from its name: an amount added to the chance. When it is added is not confirmed.
<name>.RarityChance: The share of each rarity, for a spawner that does not use a list. All zero in the spawners that do.
UseListOfArtifacts: `true` draws from `ListOfArtifacts`. `false`, the base's value, draws by rarity.
ExcludeRules: What a draw by rarity leaves out. Set once, in the base.
ListOfArtifacts: The artifacts this spawner can produce: entries of `ItemPrototypes/ArtifactPrototypes.cfg`.
SingleArtifactSpawner: `true` on the six spawners of the unique artifacts.
```

```config file ArtifactSpawnerPrototypes/QuestArtifactSpawnerPrototypes
Four spawners that quests place, each producing one named artifact.
```

The four quest spawners have the same shape as the others. They inherit the base of the main file through a first entry, `ArtifactSpawnerBase`, and they set both cooldowns to `0`.

```config keys ArtifactSpawnerPrototypes/QuestArtifactSpawnerPrototypes
<name>: One block per player rank, as in the main file.
<name>.MinCooldown: `0` in all four spawners.
ListOfArtifacts: One artifact each. Two of the four are quest artifacts.
```

## Emissions

```config file EmissionPrototypes
The timetable of an emission: its stages, its sounds, when NPCs react and which effects it applies.
```

The first entry, `Default`, is the standard emission, and it holds every setting. The other five are named after quests. Each inherits `Default` and replaces one thing, the `Stages` list, to make the emission shorter.

### Stages

An emission is a list of five stages. Each has a start time and a length, in seconds from the start of the emission. In `Default`:

| Stage | Starts at | Lasts |
|---|---|---|
| `BeforeTheStorm` | 0 | 60 |
| `ActivateQuest` | 0 | 1 |
| `ShockWave` | 60 | 10 |
| `Active` | 60 | 60 |
| `AfterTheStorm` | 120 | 20 |

So the standard emission gives a minute of warning, a minute of the storm itself, and twenty seconds of aftermath. The quest emissions cut the warning to between 5 and 20 seconds and the storm to 15 or 30.

```config keys EmissionPrototypes
@only SID, Stages
SID: The emission's name. `Default`, or the name of the quest that uses it.
Stages[].StageID: Which stage this is.
Stages[].PhaseStartTime: Seconds from the start of the emission.
Stages[].PhaseDuration: Seconds the stage lasts.
```

### Reactions and damage

```config keys EmissionPrototypes
@only OriginX, OriginY, StartEmissionOnRedSkyDuringTranisition, MinReactionOnEmissionTimeQuest, MaxReactionOnEmissionTimeQuest, MinReactionOnEmissionTimeALife, MaxReactionOnEmissionTimeALife, MinEmissionKillDelayALife, MaxEmissionKillDelayALife, DamageSettings, AIEvents, AppliedEffects
OriginX: Read from the names: where on the map the emission comes from, as a share of the map's width and height.
StartEmissionOnRedSkyDuringTranisition: The key is spelled this way in the game. Keep the spelling.
MinReactionOnEmissionTimeQuest: Read from the names: how long quest characters take to react to an emission, picked between the minimum and the maximum.
MinReactionOnEmissionTimeALife: The same for the characters of the living world.
MinEmissionKillDelayALife: Read from the names: how long after the storm starts a character of the living world who is caught outside is killed.
DamageSettings.EmissionDamageBlendTime: `3.f`.
AIEvents: Moments at which NPCs are told something about the emission.
AIEvents[].AIEventType: What they are told.
AIEvents[].AIEventStartTime: Seconds from the start of the emission.
AppliedEffects: Effects the emission applies. The shipped two are a camera shake and a screen effect for night vision.
```

### Sounds and visuals

```config keys EmissionPrototypes
@only Assets
Assets.EmissionDamageCurve: The curve of the damage the storm does to anyone caught outside.
Assets.EmissionVFX: The visual effect of the storm.
Assets.GeneratorsStartSequence: The three `Generators...` keys are level sequences that play at the start, during and at the end.
```

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. What a key does is taken from GSC's comments in the files where there is one (marked as such), from the shipped values, and from the key's name. Where a note only describes the shipped values, or says it is read from the name, it is because we have not confirmed what the key does in the game. Nothing on this page was tested in play.
