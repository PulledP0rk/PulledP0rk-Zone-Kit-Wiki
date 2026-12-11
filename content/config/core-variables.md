---
title: Core variables and difficulty
description: The game-wide constants in CoreVariables.cfg, grouped by what they are about, and the difficulty levels that scale them.
order: 30
status: draft
updated: 2026-12-08
game: 2.1.0
---

Most config files describe things: an item, a mutant, a quest. The three files on this page describe no thing in particular. They hold the numbers that apply to the whole game.

- `CoreVariables.cfg` is one long list of constants: how fast time runs, how far the player can reach, how long a corpse stays, which widget is the inventory.
- `CoreVariablesCustom.cfg` is a short list of overrides left by the developers.
- `DifficultyPrototypes.cfg` is the four difficulty levels, each a set of multipliers on damage, prices and survival.

A value here is not attached to any entry, so there is nothing to inherit and nothing to refer to. To change one, a mod patches the section it is in. The first worked example on [Getting Started](/getting-started#make-your-first-change) does exactly that with `RealToGameTimeCoef`, and [Loading and patching](/config/loading-and-patching) has the rules.

> [!NOTE]
> Distances in these files are in Unreal units, and one unit is one centimetre. GSC's own comments confirm it: a squared distance of `100000000.0` is annotated "100m in radius". Times are in seconds unless a key says otherwise.

## CoreVariables.cfg

```config file CoreVariables
The game-wide constants. One section, DefaultConfig, holds nearly all of them.
```

### How the file is laid out

The file has four sections and two loose lines.

```cfg
CurrentConfig : struct.begin
   LaunchConfig = DefaultConfig
struct.end
DefaultConfig : struct.begin
   // about 580 values
struct.end
LowMemoryProfile : struct.begin
   CorpseDespawnToOfflineTimeCoef = 0.1
struct.end
LowMemoryProfileXSS : struct.begin
   CorpseTimeout = 300
   // eight more corpse values
struct.end
StashClueBlockedBoolProviderPrototypeSID = StashClueBlocked
RegionNotificationBlockedBoolProviderPrototypeSID = RegionNotificationIsBlocked
```

`DefaultConfig` is the one that matters, and the rest of this section goes through it group by group. The groups follow the comments GSC left in the file, which divide it into about a hundred small blocks; neighbouring blocks on one subject are put together here.

```config keys CoreVariables
@only CurrentConfig, LowMemoryProfile, LowMemoryProfileXSS, StashClueBlockedBoolProviderPrototypeSID, RegionNotificationBlockedBoolProviderPrototypeSID
CurrentConfig.LaunchConfig: Read from its name: which section the game takes its values from.
LowMemoryProfile: Read from its name: values that replace those of `DefaultConfig` when the machine is short of memory. It changes one corpse setting.
LowMemoryProfileXSS: Read from its name: the same for the Xbox Series S. Every key in it is one of the corpse settings below, with a smaller value.
StashClueBlockedBoolProviderPrototypeSID: The name of a bool provider. See [Effects and damage](/config/effects) for what a provider is.
RegionNotificationBlockedBoolProviderPrototypeSID: The name of a bool provider, an entry of `BoolProviderPrototypes.cfg`.
```

A patch that changes a value in `DefaultConfig` looks like this. Only the keys it lists are touched.

```cfg
DefaultConfig : struct.begin {bpatch}
   PlayerStartingMoney = 5000
struct.end
```

In the editor, the config patches of the selected mod are read again every time Play starts. We have seen that with other files and have no reason to think this one differs, so a new value can be tried without restarting the editor.

### A-Life and the size of the live world

A-Life is the simulation that keeps NPCs and mutants living their lives away from the player. Near the player they are **online**: real characters in the world. Farther away they are **offline**: only simulated. These keys set the distances and the budgets of that switch.

The block of `ALifeStreamingDistanceDynamicRange...` keys is one of the best documented in the file. GSC's comment above it says: "A-Life NPC streaming distance = distance from the player at which A-Life NPCs switch between online and offline", and "Minimum boundary of 100 m is fixed. Maximum above 200 m is unsupported: more NPCs, collision and streaming load".

```config keys CoreVariables
@under DefaultConfig
@only ALifeGridUpdateDelay, ALifeGridVisionRadius, SimulatePhysicsDistance, GenericModelGridVisionRadius, AgentSpawnNavMeshQueryDistance, bALifeTick, FaustCloneCountCap, LairSearchingRadius, RadiusWithAmountOfActorWithSimulation, bAnomalyVFXForceLiveToStreamingDistance, bOverrideALifeStreamingDistanceDynamicRange, ALifeStreamingDistanceDynamicRangeMax, ALifeStreamingDistanceDynamicRangeSubsteps, ALifeStreamingDistanceDynamicRangeShrinkThresholdMB, ALifeStreamingDistanceDynamicRangeGrowthThresholdMB, ALifeStreamingDistanceDynamicRangeMaxUnitModelNum, ALifeStreamingDistanceDynamicRangeGrowthCooldownSeconds, MaxUObjectsInGame, OnlineDirectorModelsPerTick, TriggersToUpdatePerTick, RegenerateItemsOnRankUpdateRadius, RegenerateItemsOnRankUpdateTimer
bALifeTick: Read from its name: the switch for the whole simulation.
bAnomalyVFXForceLiveToStreamingDistance: GSC's comment in the file: "true = anomaly VFX (Electro, Carousel, SoapBubble) stay live up to anomaly streaming distance", "false = base culling distance at 100 m ALife streaming distance, selected streaming distance otherwise".
bOverrideALifeStreamingDistanceDynamicRange: GSC's comment in the file: "false = per-platform values from SettingsVariables<Platform>.cfg (vanilla). true = values below replace them on every platform". Those per-platform values are on [Settings, input and saves](/config/settings-and-input).
ALifeStreamingDistanceDynamicRangeMax: GSC's comment in the file: "Meters, clamped to >= 100".
ALifeStreamingDistanceDynamicRangeSubsteps: GSC's comment in the file: "Number of equal steps used to grow or shrink the range, clamped to >= 1", and "Step = (Max - 100 m) / Substeps, e.g. 10 m at 200 m / 10, so 100 m to 200 m takes at least 10 seconds".
ALifeStreamingDistanceDynamicRangeShrinkThresholdMB: GSC's comment in the file: "Available physical memory below which the range shrinks".
ALifeStreamingDistanceDynamicRangeGrowthThresholdMB: GSC's comment in the file: "Required predicted free memory after full-range growth".
ALifeStreamingDistanceDynamicRangeMaxUnitModelNum: GSC's comment in the file: "Online NPC budget the range may grow to before holding or shrinking. 0 = global agents limit".
ALifeStreamingDistanceDynamicRangeGrowthCooldownSeconds: GSC's comment in the file: "Game seconds after a shrink before growth may resume".
MaxUObjectsInGame: GSC's comment in the file: "Max UObjects for heavy mods. 0 = engine default (750000). Lower values ignored, capped at 4194304. Applies after a game restart".
OnlineDirectorModelsPerTick: Read from its name: how many characters the online director handles per tick.
TriggersToUpdatePerTick: Read from its name: how many trigger zones are checked per tick.
RegenerateItemsOnRankUpdateRadius: Under GSC's heading "Ranking updates". Read from its name: when the player's rank changes, loot within this radius is generated again.
```

### Starting a game, time and the day

The clock a new game starts on, how fast it runs, where the day's four parts begin, and the state the player starts in.

```config keys CoreVariables
@under DefaultConfig
@only StartYear, StartMonth, StartDay, StartHour, StartMinute, StartSecond, RealToGameTimeCoef, ItemSelectorTimeDilationCoefficient, SkyLightUpdateDeltaTime, DawnStartTime, DayStartTime, EveningStartTime, NightStartTime, WeatherTimeCoefficientCurvePath, WorldWindDirectionInitial, PlayerPrototypeSID, DefaultItemGeneratorTemplate, PlayerStartingCoords, PlayerStartingMoney, bStartWithLoadedWeapon, bStartWithMenu, TraceCheckLengthOnSpawn, MinDistanceToFloorOnSpawn, MaxTimeSpentOnLoading
StartYear: The six `Start...` keys are the date and time on the game's clock when a new game begins: 1 August 2021, 09:00.
RealToGameTimeCoef: Read from its name: how many times faster game time runs than real time. At `24`, a game day would last one real hour. We have not measured it.
ItemSelectorTimeDilationCoefficient: Read from its name: how much time slows while the item wheel is open. `0.3` would be 30% speed.
SkyLightUpdateDeltaTime: GSC's comment in the file: "frequency in seconds".
DawnStartTime: The four `...StartTime` keys are hours of the day: dawn at 4, day at 6, evening at 20, night at 0.
WorldWindDirectionInitial: GSC's comment in the file: "X, Y must be normalized values ( -1.0 <= X <= 1.0 ), ( -1.0 <= Y <= 1.0 )". The comment also draws the map, with X = 1.0, Y = 0.0 pointing along its top edge.
PlayerPrototypeSID: The object prototype of the player character: the `Player` entry of `ObjPrototypes.cfg`, on [The player character](/config/player).
PlayerStartingCoords: Where in the world a new game puts the player.
PlayerStartingMoney: The money a new game starts with.
bStartWithLoadedWeapon: Read from its name: weapons the player starts with are loaded.
bStartWithMenu: Read from its name: the game opens on the main menu.
```

### Corpses and mutant parts

How long a dead body stays in the world, when it is taken out of the live world, and the handling of bodies: dragging them, and cutting parts from mutants.

The corpse keys are a ladder of conditions, and GSC annotated most of them. Note that the three `...SquaredDistance` values are distances multiplied by themselves: `100000000.0` is 10,000 units squared, which is 100 metres.

```config keys CoreVariables
@under DefaultConfig
@only CorpseTimeout, PsyNPCCorpseTimeout, FaustCloneCorpseTimeout, CorpseOfflineSquaredDistance, CorpseOfflineTimeConditionSquaredDistance, CorpseOfflineCountConditionSquaredDistance, CorpseConditionOnlineCount, CorpseOnlineTime, CorpseLootedOnlineTime, CorpseSeenOnlineTime, CorpseALifeOnlineTime, CorpseDespawnToOfflineTimeCoef, CorpseOffscreenLifetime, CorpseRagdollQuestProtectionCheckTime, CorpseRagdollQuestProtectionEnableTime, DistanceToDestroyCorpsesIfOverpopulated, AlifeCorpsesHardcap, DragDeadBodyInteractRange, PutDeadBodyDistance, DeadBodyPickUpTime, DeadBodyStaminaJumpMultiplier, DeadBodyDragAnimationRagdollTransitionSpeed, DeadBodyInvalidationTime, DraggingCorpseSpeedCoef, MutantLootContainerInteractRange, MutantLootAnimCollection, MutantLootAnimCollectionWithoutWidget, UseMutantLootWithoutWidget, MutantLootParams, MutantLootInteractHeightMin, MutantLootInteractHeightMax
CorpseOfflineSquaredDistance: GSC's comment in the file: "100m in radius".
CorpseOfflineTimeConditionSquaredDistance: GSC's comment in the file: "50m in radius".
CorpseOfflineCountConditionSquaredDistance: GSC's comment in the file: "30m in radius".
CorpseConditionOnlineCount: GSC's comment in the file: "Corpses count which not need to remove anyway".
CorpseOnlineTime: GSC's comment in the file: "Max live time, when near player <ConditionDistance and views >OnlineCount, 10 minutes or 2h gametime". The shipped value is 1800 seconds, so the "10 minutes" of the comment is out of date.
CorpseDespawnToOfflineTimeCoef: GSC's comment in the file: "Coefficient for corpse stay online after conditions and time passed (CorpseOnlineTime)". This is the one value `LowMemoryProfile` lowers.
CorpseOffscreenLifetime: GSC's comment in the file: "Duration in seconds for which corpses remain always online after exiting the players view".
AlifeCorpsesHardcap: Read from its name: the most corpses the simulation keeps at all.
DeadBodyInvalidationTime: GSC's comment in the file: "this parameter is needed for Merry-Go-Round achievement".
MutantLootParams: One entry per kind of mutant: how big the cut is and which bone the cut mark is drawn on.
```

### Damage, armor and wounds

The constants of taking and dealing damage that do not belong to any one weapon or creature: armor against explosions, melee and anomalies, bleeding, and the wounded state in which an NPC lies on the ground and can be healed or finished.

> [!IMPORTANT]
> `ArmorDifferenceCoef` is not the number that decides bullet damage against armor. Bullet damage takes its base from a different key, `ArmorDifferenceCoefProjectiles`, on the object prototype of whoever is **hit** (the player, an NPC, a mutant). What reads `ArmorDifferenceCoef` from this file we have not found. This has not been measured in play.

```config keys CoreVariables
@under DefaultConfig
@only ArmorDifferenceCoef, ExplosionArmorDifferenceCoef, PlayerMeleeArmorDifferenceCoef, StrikeAnomalyArmorDifferenceCoef, StrikeGrenadeResistCoefs, CalmDamageFromPlayerCoef, ArmorDeflectDamageCoefHuman, ArmorDeflectDamageCoefMutant, ArmorDeflectMinChance, ArmorDeflectMaxChance, AccumulateNPCToPlayerDamageSeconds, DeferredDeathMaxTime, HPThresholdToKill, LastBulletStartScalingPlayerHPPercent, LastBulletBaseDamageMultiplier, DegenSuppressionDelayTimeSeconds, CriticalDamageSoundCooldown, CriticalShotDamageSound, PossessedWeaponFireIntervals, DamageInteractVFXs, BleedingTimer, BleedingTimerDrop, BleedingChanceNonPenetrationMod, BleedingPointsNonPenetrationMod, BleedingChanceStackMaxSize, BoneToHitAreaMap, WoundHitAreasThresholds, WoundCausingDamageSourceTypes, WoundedHealHoldInteractTime, WoundedStateHealthRegen, DelayBetweenMoaning, ChanceToGetHealOverTimeWhenWounded, HpThresholdToHealWound, CooldownOnFallingWounded, UnkillableNPCWoundedStateResurrectionTime, EffectsRemovedOnHealWounded, EffectsOnDestructWindowApplied
ArmorDifferenceCoef: Under GSC's heading "Strike Damage". See the note above: bullet hits do not use it.
StrikeGrenadeResistCoefs: A table from strike protection to grenade damage resistance. The shipped rows run from protection `0` with no resistance to `4` with 60%.
CalmDamageFromPlayerCoef: Read from its name: a multiplier on the player's damage against a target that is not in combat.
PossessedWeaponFireIntervals: A firing interval per caliber, for a "possessed" weapon. Read from the name and from the Burer's `WeaponRiseAndShoot` ability: a weapon that mutant lifts and fires.
DamageInteractVFXs: The effect shown on a body by each kind of burn or shock, and how long it lasts.
BoneToHitAreaMap: Which bones count as the head, the torso and the legs. The lists hold words such as `head` and `spine`, which read as parts of bone names.
WoundHitAreasThresholds: One number per hit area. Read from the name: how much it takes, per area, to put a character into the wounded state.
WoundCausingDamageSourceTypes: Read from its name: the kinds of damage that can leave a character wounded.
EffectsRemovedOnHealWounded: The effects taken off a wounded character when it is healed.
EffectsOnDestructWindowApplied: The effect applied when a window is broken: `WindowBreakBleeding`.
```

### The player's body

Stamina, the vital meters, falling, breathing, sleeping and the energy drink.

```config keys CoreVariables
@under DefaultConfig
@only StaminaRegenStateCoefs, SlowRunThreshold, StaminaWeightCurve, StaminaFallingDamageCoef, VitalBaseBleedingValue, VitalMaxPoppyFieldSleepiness, VitalMaxPsyPoints, VitalPsyTickTime, LimpEffectSIDToThresholdMap, MaxFallingVelocity, MinFallingVelocity, ClampedMaxFallingVelocity, ClampedMinFallingVelocity, MaxFallHeight, IKTraceDistance, BaseActorHeight, ActorCrouchHeight, IdleSwayInterpolationSpeed, InhaleExhaleTime, InhaleExhaleTimeMin, InhaleExhaleTimeMax, PlayerBedFadeToBlackTime, PlayerBedBlackScreenTime, PlayerAudioLogVolumeDecreaseTime, VitalMaxEnergeticOveruse, VitalMaxEnergeticTolerance, VitalEnergeticOveruseDegen, VitalEnergeticToleranceDegen, VitalEnergeticToleranceDegenDelay, VitalEnergeticOveruseSoundForwardMultiplier
StaminaRegenStateCoefs: One entry per movement state. The shipped values are zero or negative and largest for sprinting, so they read as the stamina change of each state.
StaminaWeightCurve: A curve asset. Read from its name: how carried weight changes stamina use.
LimpEffectSIDToThresholdMap: Two limp effects, each with a threshold: `WeakLimp` with 25 and `MediumLimp` with 65. Both are entries of `EffectPrototypes.cfg`.
MaxFallHeight: Under GSC's heading "Player jump consts".
VitalMaxEnergeticOveruse: The five `VitalEnergetic...` keys stand under GSC's heading "EnergyDrink reworks": the limits and the decay of the two energy drink meters.
```

### Camera, aiming and binoculars

Field of view, how far the view can tilt, the socket and material names the aiming code looks for on a weapon, aim assist, and the binoculars.

The `...SocketName` and `...ParamName` keys matter to anyone making a weapon or a sight. They are the names the code searches for: a socket called `AimSocket` on the weapon's mesh, a material parameter called `OpticScope_Center` on a scope's lens. They are read from the names here; we have not tried changing them.

```config keys CoreVariables
@under DefaultConfig
@only FOVDefault, CutsceneFOVDefault, DialogFOVDefault, DialogDofMaxFocusDistance, DialogDepthOfFieldFstop, DialogDepthOfFieldSensorWidth, HandlessFOVAimModifier, SettingsFOVParameterName, CurrentFOVParameterName, LODFOVDelayDefault, LODFOVDelayDisabled, LODFOVDelayAiming, ViewPitchUpLimit, ViewPitchDownLimit, ClimbViewYawLimit, ClimbViewPitchLimit, BaseTurnRate, BaseLookUpRate, DefaultMouseSensitivityModifier, MaxRecoilPitchDifference, AimSocketName, OpticCutoutSocketName, OpticCutoutLocationParamName, OpticCutoutRadiusParamName, OpticCutoutThresholdParamName, AimAlphaParamName, OpticCutoutEnabledParamName, OffsetAimingDefaultSocketName, OffsetAimingChangeTime, AimFOVRestoreTime, AimAssistBoneLocationOffset, AimAssistMinOverlapsThreshold, AimAssistMaxOverlapsThreshold, AimAssistSnappingBones, UnfocusableTargetLooseTime, UnfocusableWeaponTraceDistance, UnfocusableKnifeTraceDistance, UnfocusableMinSweepRadius, UnfocusableFOVAngle, PlayerBulletDropLengthMultiplier, BinocularsZoomGainMultiplier, BinocularsMagnificationMultiplier, BinocularsSmoothZoomAlphaRange, BinocularsIdentificationRangeMultiplier, BinocularsStreamingMagnificationAtMaxDistance, BinocularsStreamingIdentificationRangeAtMaxDistance
FOVDefault: The field of view, in degrees, before the player's own setting.
ViewPitchUpLimit: How far up the view can tilt, in degrees.
ViewPitchDownLimit: How far down the view can tilt, in degrees.
AimSocketName: The socket on a weapon the eye lines up with when aiming.
OffsetAimingDefaultSocketName: The socket used for canted aiming.
AimAssistSnappingBones: The bones aim assist may snap to.
PlayerBulletDropLengthMultiplier: GSC's comment in the file: "bullet drop-length multiplier, player shots only. 1.0 = projectile data as is, higher = flatter trajectory".
BinocularsZoomGainMultiplier: GSC's comment in the file: "Scales magnification gained over the min zoom level, min zoom unchanged; e.g. 4x max becomes 7x at 2.0". The heading above the binoculars keys adds: "1.0 = stock behavior".
BinocularsMagnificationMultiplier: GSC's comment in the file: "Scales whole magnification range, min zoom included; e.g. 1x..4x becomes 2x..8x at 2.0".
BinocularsSmoothZoomAlphaRange: GSC's comment in the file: "Smooth zoom only: extends zoom alpha range to [0, value], magnification past 1 continues linearly. Below 1.0 ignored".
BinocularsIdentificationRangeMultiplier: GSC's comment in the file: "Scales max target identification range (binoculars with MaxHighlightDistance > 0 only)".
BinocularsStreamingMagnificationAtMaxDistance: GSC's comment in the file: "Binocular scale grows linearly with ALife streaming distance: 1.0 at 100 m, these values at 200 m", and "Magnification stops growing past 200 m, identification range keeps growing".
```

The binoculars themselves are items, on [Items](/config/items#binoculars).

### Movement, throwing and ladders

```config keys CoreVariables
@under DefaultConfig
@only ClimbUpSpeed, ClimbDownSpeed, ClimbEnterUpSpeed, ClimbEnterDownSpeed, ClimbExitUpSpeed, ClimbFastAscendingSpeedScale, ClimbMediumAscendingSpeedScale, JumpFromLadderRepulseForce, LadderEnterUpZOffset, LadderEnterUpXOffset, ThrowSpeedMultiplierMin, ThrowSpeedMultiplierMax, DeltaShiftStartThrowPosition, TorqueOfThrowingItem, ThrowGrenadePathMaxTime, ThrowGrenadePathSimFrequency, BoltLifetime, BoltPrototypeSID, KnifePrototypeSID, BoltCrosshairType
BoltLifetime: Read from its name: seconds a thrown bolt stays in the world.
BoltPrototypeSID: The bolt the player throws: the `Bolt` entry of `BoltPrototypes.cfg`.
KnifePrototypeSID: The player's knife: the `Knife` entry of `MeleeWeaponPrototypes.cfg`.
BoltCrosshairType: The crosshair shape while a bolt is in the hand.
```

### Interaction and items in the world

How close the player must be to use something, the dots that mark what can be used, and what happens to an item that is dropped.

```config keys CoreVariables
@under DefaultConfig
@only HoldPreventFromDefaultInteractionPercent, MaxInteractionDistance, NarrowTraceInteractionRadius, WideTraceInteractionDistance, WideTraceInteractionRadius, InteractionDotsTraceRadius, InteractionDotsInnerConeAngle, InteractionDotsOuterConeAngle, MaxNumberOfVisibleInteractionDots, AutoInteractionDistance, ItemContainerInteractRange, ItemDropHeight, ItemDropHeightFromFloor, ItemDropDistance, WeaponDropForce, ItemCollisionEnableDelay, UntouchedDespawnItemTime, DespawnItemTime
MaxInteractionDistance: How far the player can reach, in centimetres.
UntouchedDespawnItemTime: Read from its name: seconds before an item nobody touched is removed. `3600` is one hour.
DespawnItemTime: Read from its name: seconds before a dropped item is removed. `10800` is three hours.
```

### Inventory, trade, repair and durability

```config keys CoreVariables
@under DefaultConfig
@only InventorySPDrainCoef, InventorySPOverweightDrainCoef, InventoryPenaltyLessWeight, bAutoEquipArtifacts, MediumEffectStartUI, CriticalEffectStartUI, ItemCostMinPercent, BaseRepairCostModifier, ReputationRepairCostModifiers, DisassemblyWeaponDurabilityRangeMin, DisassemblyWeaponDurabilityRangeMax, ItemDurabilityStackDifference, ArmorDurabilityParamsCoef, HelmetDurabilityParamsCoef, DurabilityRound, LowDurabilityThreshold, UIFloatPrecision, bEnableDisassembleUI, bEnableHideInformationUI
InventorySPDrainCoef: Under GSC's heading "Inventory consts". Read from its name: how fast carried weight drains stamina.
InventoryPenaltyLessWeight: Read from its name: the carried weight below which there is no penalty.
ItemCostMinPercent: GSC's comment in the file: "Price percentage of base price for item with durability = 0. for item with durability = 0.5, price will be = 0.55f, for fully repaired = 1.f".
BaseRepairCostModifier: A multiplier on the price of a repair.
ReputationRepairCostModifiers: A second multiplier on repairs, by how the technician's faction regards the player: `0.75` for a friend, `1.0` neutral, `1.5` and `2.0` for the two hostile levels.
```

#### The stat bars of an item

The bars in a weapon's description (damage, handling, range and so on) move when an upgrade or an attachment is fitted. This table is the reason. For each bar it lists the effect types that move it, and how strongly.

```config keys CoreVariables
@under DefaultConfig
@only ItemInfoAffectingEffects, WeaponInfoMaxDamage, WeaponInfoMaxPiercing, WeaponInfoMaxFireInterval, WeaponInfoMinFireInterval, WeaponInfoMaxFireDistance, WeaponInfoMaxAccuracy
ItemInfoAffectingEffects: One entry per bar.
ItemInfoAffectingEffects[].ItemInfoType: Which bar.
ItemInfoAffectingEffects[].AffectingEffectTypes: The effect types that move this bar.
ItemInfoAffectingEffects[].AffectingEffectTypes[].EffectType: A kind of effect, as used in `EffectPrototypes.cfg`.
ItemInfoAffectingEffects[].AffectingEffectTypes[].Multiplier: How far that effect moves the bar. A negative number turns it round: less aiming time is better handling.
```

The effects themselves are on [Effects and damage](/config/effects), and the bars a weapon starts with are on [Weapons](/config/weapons).

### NPC awareness, talk and factions

How NPCs notice threats and forget them, how far speech and subtitles carry, how characters in a camp look around, and a few values about factions.

```config keys CoreVariables
@under DefaultConfig
@only ThreatConfidenceDropToZeroDeviation, StartCombatCooldown, StartThreatCooldown, MinDeadThreatForgetTime, MaxDeadThreatForgetTime, GuitarPlayThreatLoudness, CheckCombatStateInterval, PerceptionJournalEnemyRelevanceLifetimeSeconds, NoiseIndicatorMaxHearingDistance, DestructibleNoiseTimeout, DialogLookAtConstraint, DialogDistance, MinimalSubtitlesDuration, MaxSubtitlesRange, RadioRange, MaxDialogActionsCount, CommentRange, AttentionConeAngle, InfotopicRefreshHours, RadiusSearchTargetToLook, RadiusSearchPlaceToSit, TargetToLookViewingAngle, PermissibleAngleOfRotation, MaxAngleOfRotation, WaitingTimeToRotationCamera, TimeComeBackRotation, CoefTimeForInterp, FlashlightCombatUseChance, FlashlightDialogIntensityPercent, FlashlightDialogIntensityLerpTime, FactionRelationUpdateDelay, PersonalRelationUpdateDelay, ZombieFactionUIDName
PerceptionJournalEnemyRelevanceLifetimeSeconds: GSC's comment in the file: "game seconds an enemy stays relevant after it was last seen or smelled".
AttentionConeAngle: GSC's comment in the file: "Player attention angle (for comments around) in deg".
RadiusSearchTargetToLook: The eight keys from here to `CoefTimeForInterp` stand under GSC's heading "Camp constants".
FlashlightCombatUseChance: GSC's comment in the file: "Values from 0.0 to 1.0". One chance per NPC rank: the higher the rank, the less likely the NPC is to use a flashlight in a fight.
ZombieFactionUIDName: The name of the zombie faction.
```

### Map, markers and travel

The size of the world as the map sees it, when markers appear, the named places, and the loading screen of a teleport.

```config keys CoreVariables
@under DefaultConfig
@only WorldMapActualWidth, WorldMapActualHeight, UpperLeftLocation, LowerRightLocation, DefaultMapSize, MinHeightToShowMarkerHeightIndicatorAbove, MinHeightToShowMarkerHeightIndicatorBelow, MarkerShowingDistance, MarkerExploringDistance, MarkerRevealingDistance, SignalStrength, PlacesOfInterest, GenericTeleportScreenHideDelay, GenericTeleportScreenShowDelay, DefaultTeleportScreenHideDelay, DefaultTeleportScreenShowDelay
WorldMapActualWidth: The width of the world in centimetres: 8.16 kilometres.
UpperLeftLocation: Read from its name: the world position of the map picture's top left corner.
LowerRightLocation: Read from its name: the world position of the map picture's bottom right corner.
SignalStrength: Three distances, under GSC's heading "Hubs".
PlacesOfInterest: Nineteen named points with their world positions.
```

### Radiation, anomalies, emissions and artifacts

```config keys CoreVariables
@under DefaultConfig
@only ObjRadiationSphereMinRadius, ObjRadiationSphereMaxRadius, RadiationCurveIconAnim, RadiationPostEffectSID, RadiationPresetValues, RadiationInnerOffsetPresetValues, EmissionNeutralityTimer, EmissionStartLocation, LightningBallAnomalyAppearanceTime, WeightAzimuthArrayPsyPhantom, FaradayParams, ArtifactStrafeMinDistance, ArtifactOffsetFromAnomalyBorder, ArtifactSpawnDistanceDelta, ArtifactSpawnAttemptsCount, ArtifactSpawnHeightToNavmesh, ArtifactSpawnPityStructs, bResetArtifactLuckOnPickup, PDADisabledEffectSID, PDADisabledMaterialPath, PDADisabledMaterialSlot, TopazDisplayMaterialIndex, TopazDiodsMaterialIndex, TopazDisplayEnableParamName, TopazDisplayPhaseParamName, TopazDisplayCaribsParamName, TopazDisplayTimeParamName, TopazDisplaySievertsParamName, TopazDisplayHueParamName, TopazDiodsEnableParamName, TopazDiodsProgressParamName
RadiationPresetValues: What each radiation strength means: one row of numbers per preset. Read from the names, a radiation zone placed in a level picks a preset and this table turns it into numbers.
RadiationPresetValues[].RadiationPerSecondValue: Read from its name: how fast radiation builds up in the zone.
RadiationPresetValues[].GeigerRadiationIntensity: How hard the Geiger counter clicks.
RadiationPresetValues[].PostProcessRadiationIntensity: How strong the screen effect is.
RadiationPostEffectSID: The screen effect of radiation: the `RadiationPostEffectProcessor` entry of `PostEffectProcessorPrototypes.cfg`.
EmissionStartLocation: A point in the world, by X and Y. Read from its name: where an emission starts from.
ArtifactSpawnPityStructs: Per player rank, a luck increase for each artifact rarity. Read from the name "pity": the rise after attempts that gave nothing.
bResetArtifactLuckOnPickup: GSC's comment in the file: "If this is false, ArtifactLuck will be reset on Artifact Spawn".
TopazDisplayMaterialIndex: The ten `Topaz...` keys stand under GSC's heading "Topaz Scanner": which materials of the scanner's model are its screen and its lights, and the names of the material parameters that drive them.
```

Anomalies and emissions have their own files, on [Anomalies, artifact spawns and emissions](/config/anomalies-and-emissions).

### Water and wetness

```config keys CoreVariables
@under DefaultConfig
@only bEnableWaterElement, UnderwaterTestTraceDist, PathToWaterObstructionTestTraceDist, WaterWetnessDryingConstValue, WaterWetnessDryingConstValueNotInWater, WaterParticleDepthThreshold, WaterParticleSizeMultiplier, WaterParticleMinInterval, WetnessDryingConstValue, WetnessTraceHeight, WetnessProximityUpdateDistance
WetnessDryingConstValue: Under GSC's heading "Wetness Mechanics". Read from its name: how fast a wet character dries.
```

### Visual effects, decals and physics

Bullet marks, footprints, impact particles, and how many of each the game keeps.

```config keys CoreVariables
@under DefaultConfig
@only ParticleTraceLength, RainImpactParticle, ProjectileGaranteedVFXSpawnDistance, ProjectileMaxVFXSpawnDistance, ProjectileDecalLifeSpan, ProjectileDecalLifeSpanOnCorpse, ProjectileDecalMaxSaveCountOnCorpse, ProjectileDecalFadeOutTime, ProjectileExplosionOffset, ProjectileAdditionalTraceDistance, ImpactParticleVFXCritName, ImpactParticleVFXSizeName, ImpactParticleVFXSpreadName, ImpactParticleVFXHeadshotName, ImpactParticleVFXNpcSizeName, FleshIshPhysicalMaterials, AgentsDecalsPoolSize, MeshesDecalsPoolSize, CorpsesDecalsPoolSize, FootStepsDecalsPoolSize, MovementVFXFootStepDecalLifetime, FootstepsDecalFadeOutTime, MovementVFXArmorScale, ObjPhysicsHitTimeDelay, ObjPhysicsHitSqareMinVelocity, PhysicalMaterialFrictionCoefficients, MaxPostProcessCount, NiagaraProviderUpdateTimings
ProjectileDecalLifeSpan: Seconds a bullet mark stays.
AgentsDecalsPoolSize: The four `...DecalsPoolSize` keys are how many marks of each kind exist at once: on characters, on objects, on corpses, and footprints.
ImpactParticleVFXCritName: The five `ImpactParticleVFX...Name` keys are names of parameters on the impact particle effects.
FleshIshPhysicalMaterials: The surface types that count as flesh.
MovementVFXArmorScale: Which armor protection value counts as light, medium or heavy armor for footstep effects.
PhysicalMaterialFrictionCoefficients: Friction for the surface types that differ from the default.
```

Surfaces and what a hit on them looks like are on [World objects and physics](/config/world-objects).

### Sound and music

Almost every key here is the path of a Wwise object: an event to play, a state to set, or a parameter to drive.

```config keys CoreVariables
@under DefaultConfig
@only GameMusicEvent, RegionAmbientState, LocationAmbientState, NoMusicAmbientState, MusicVolumeSlider, CombatStateAction, CombatStateActionEnd, MusicManagerCombatScoreThreshold, MusicManagerCombatEnemyAttackActionLifetimeSeconds, DefaultState, FastbackState, PlayVideoState, PlayerDeathState, IdleState, MainMenuState, FirstTimeSettingsState, SystemNotificationSpecificReward, GeigerSFXStart, GeigerSFXStop, GeigerCurve, RadioactivityParameter, EnergeticOveruseParameter, PauseMenuOn_SFX, PauseMenuOff_SFX, LootNPCDeadBodySound, LootMutantDeadBodySound, GameLoadingScreenStart, GameLoadingScreenStop, GameWaitingForInputStart, GameWaitingForInputStop, DropItemSFX, PerspectiveThirdPersonRTPC, AnomalyAkComponentOffset, ObjRootAkComponentOffset, AudioRoomPresetBandwidth, MotionOnState, MotionOffState, ControllerSpeakerDiegeticMixState, ControllerSpeakerDiegeticSoloState, ControllerSpeakerDiegeticOffState, ControllerSpeakerHazardsMixState, ControllerSpeakerHazardsSoloState, ControllerSpeakerHazardsOffState, ControllerSpeakerInteractiveObjectsMixState, ControllerSpeakerInteractiveObjectsSoloState, ControllerSpeakerInteractiveObjectsOffState, ControllerSpeakerInterfaceMixState, ControllerSpeakerInterfaceSoloState, ControllerSpeakerInterfaceOffState, ControllerSpeakerRadioMixState, ControllerSpeakerRadioSoloState, ControllerSpeakerRadioOffState, ControllerSpeakerRadioAUXBus
GameMusicEvent: The event that starts the game's music.
MusicManagerCombatScoreThreshold: Under GSC's heading "Combat Music".
AudioRoomPresetBandwidth: One Wwise state per kind of audio room. The room presets are on [Audio](/config/audio).
MotionOnState: The two `Motion...State` keys stand under GSC's heading "Wwise Motion (Controller Advance Vibration)".
ControllerSpeakerDiegeticMixState: The sixteen `ControllerSpeaker...` keys are the states of the five sound groups a gamepad's speaker can play, three states each, plus one bus.
```

The surface sounds are one key per surface type, each naming the Wwise switch for that surface.

```config keys CoreVariables
@under DefaultConfig
@only DefaultSurfaceMaterial, DirtSurfaceMaterial, GrassSurfaceMaterial, BrickSurfaceMaterial, GlassSurfaceMaterial, SandSurfaceMaterial, RockSurfaceMaterial, AsphaltSurfaceMaterial, ClothSurfaceMaterial, LeatherSurfaceMaterial, RubberSurfaceMaterial, PaperSurfaceMaterial, PlasticSurfaceMaterial, FleshSurfaceMaterial, FleshClothSurfaceMaterial, FleshMetalSurfaceMaterial, FleshRubberSurfaceMaterial, WoodThinSurfaceMaterial, WoodSolidSurfaceMaterial, MetalThinSurfaceMaterial, MetalSolidSurfaceMaterial, MetalGridSurfaceMaterial, SlateSurfaceMaterial, WaterSurfaceMaterial, ChemicalSurfaceMaterial, BreadSurfaceMaterial, MeatSurfaceMaterial, VegetableSurfaceMaterial, TreeSurfaceMaterial, ForestGrassSurfaceMaterial, PuddleSurfaceMaterial, GravelSurfaceMaterial, BrokenGlassSurfaceMaterial, GroundSurfaceMaterial, AirPoltergeistSurfaceMaterial, TreeNoParticlesSurfaceMaterial, GlassNoParticlesSurfaceMaterial, BoneSurfaceMaterial, FleshCorpsesSurfaceMaterial, ClothCorpsesSurfaceMaterial, LeavesSurfaceMaterial, ForestPineSurfaceMaterial, CeramicSurfaceMaterial, ArtifactSurfaceMaterial
```

### Input curves

How stick movement on a gamepad is turned into movement in the game. The player picks a curve by name in the settings; these lists are what the names stand for.

```config keys CoreVariables
@under DefaultConfig
@only DeadZonesConfig, MoveGamepadInputCurve, LookUpGamepadInputCurve, PathToInputActionAssets, PathToInputCurveAssets, MoveGamepadInputCurves, LookGamepadInputCurves, MotionAccelerationCurves
MoveGamepadInputCurves: Five curves, in the order of GSC's comment in the file: "None|Low|Medium|High|Custom".
LookGamepadInputCurves: Five curves, in the order of GSC's comment in the file: "None|Low|Medium|High|Custom".
MotionAccelerationCurves: Four curves for motion aiming, in the order of GSC's comment in the file: "None|Linear|Relax|Aggressive".
PathToInputActionAssets: The content folder the input actions are loaded from.
PathToInputCurveAssets: The content folder the player's own curves are loaded from.
```

### Interface classes and language

Which widget is which screen. Every key is the path of a widget blueprint. Read from the keys, the code opens the widget named here when it needs that screen. We have not tried pointing one at a different widget: our own interface mods replace the widget asset at its own path instead, which needs no config change.

```config keys CoreVariables
@under DefaultConfig
@only MainMenuWidgetClass, GamePauseMenuClass, HUDWidgetClass, DebugHUDWidgetClass, InventoryWidgetClass, RightClickMenuWidgetClass, TradeWidgetClass, UpgradesWidgetClass, UpgradeWidgetClass, UpgradeTooltipWidgetClass, ItemSelectorClass, PDAClass, InteractWidgetClass, InteractDotsWidgetClass, WaterElementWidgetClass, FastDialogClass, ImportantDialogClass, DialogWidgetClass, SubtitleClass, SkipHintClass, FadeoutScreenWidgetClass, SleepWidgetClass, MarkerWorldMapWidgetClass, FactionWarSquadWidgetClass, MarkerCompassWidgetClass, ThreatPointerWidgetClass, WorldMapScene, WorldMapRegionMarkerClass, WorldMapLocationMarkerClass, WorldMapHubMarkerClass, PlayVideoWidgetClass, FinalCreditsWithVideoClass, AutonomicTutorialWidgetClass, ReferenceTutorialWidgetClass, ReferenceTutorialLeftWidgetClass, SplashTutorialWidgetClass, NewDLCPopupWidgetClass, NewDLCPopupDisplayTime, PopupViewClass, PopupClass, DemoPopupClass, UpdatePopupClass, RestoreBackupClass, PNRSaveRestoreClass, EndGamePopupClass, LoadingScreenWidgetClass, VideoLoadingScreenWidgetClass, DefaultTimedLoadingScreenWidgetClass, WhiteBridgeLoadingScreenWidgetClass, TeleportLoadingScreenWidgetClass, BubbleTeleportLoadingScreenWidgetClass, InspectArtifactWidgetClass, GuitarPlayWidgetClass, BackgroundBlurViewClass, BinocularsViewWidgetClass, bShouldSaveDefaultLanguage, DefaultSaveLanguage
UpgradesWidgetClass: The technician's upgrade screen.
ItemSelectorClass: The item wheel.
DefaultSaveLanguage: Under GSC's heading "Localisation".
```

### Other assets the code needs

Blueprints, meshes, curves, material parameter collections and data tables that the code loads by these names.

```config keys CoreVariables
@under DefaultConfig
@only MPC_FOV, MPC_PPM, MPC_PPM_Faraday, MPC_Foliage, MPC_Environment, DetectorMPC, GaussGunHit, GaussGunTrace, GaussGunReload, BodyExplodeParticle, EmissionCrowsFallFX, MarkerSettingsAsset, WorldMapTexture, WorldMapRegionTexture, LevelTreesCollection, BoltBlueprint, BP_DeveloperSpectator, StaticItemContainer, SkeletalItemContainer, DoorBlueprint, KnifeAnimationBlueprint, BoltAnimationBlueprint, PDAAnimationBlueprint, KnifeSkeletal, GuitarSkeletal, BoltSkeletalMeshes, BoltStaticMeshes, ScopeMaterialInWorld, LandPredictionAlphaCurve, LadderEnterCurve, DefaultLeverCurve, DefaultLeverCurveReverse, AimingWeaponDirtCurve, ToggleButtonCurve, MeshSoundPlacerDataTable, StaticParticlesDataTable, DynamicParticlesDataTable
MPC_FOV: A material parameter collection: a set of values every material can read. By its name, and the two `...FOVParameterName` keys above, this one carries the field of view to materials.
WorldMapTexture: The picture of the map.
ScopeMaterialInWorld: Read from its name: the lens material of a scope seen on a weapon lying in the world.
```

## CoreVariablesCustom.cfg

```config file CoreVariablesCustom
A short list of overrides and developer switches. It reads as a file left over from development.
```

The file has one section, `CustomConfigOverride`. Four of its keys repeat values of `DefaultConfig` with the same numbers. The rest are switches for the developers' own tools, and one of them is a folder on a GSC build machine. We have not found whether the shipped game reads this file at all, so treat it as a curiosity and patch `CoreVariables.cfg` instead.

```config keys CoreVariablesCustom
CustomConfigOverride.bGSCEnsure: A developer switch.
CustomConfigOverride.bShowBrokenGameDataWindows: A developer switch. Read from its name: show a window when a config file has an error.
CustomConfigOverride.PathToBrokenGameData: Where reports of broken config data are written. The shipped value is a path on a GSC machine.
CustomConfigOverride.TriggerDebugDrawDistance: A developer setting for drawing trigger zones.
```

## DifficultyPrototypes.cfg

```config file DifficultyPrototypes
The difficulty levels: multipliers on damage, prices, rewards and survival, and which saves each level allows.
```

One entry is one difficulty. Every entry inherits `Empty`, in which every multiplier is `1.0`, and writes down only what it changes. So a difficulty that does not mention a value leaves it at its normal strength.

The entry names are not the names shown in the menu. The menu text is looked up through `TitleSID`, and the text keys show which is which.

| Entry | Title key ends in | Inherits |
|---|---|---|
| `Easy` | `difficultyNovice` | `Empty` |
| `Medium` | `difficultyStalker` | `Empty` |
| `Hard` | `difficultyVeteran` | `Empty` |
| `Stalker` | `difficultyMaster` | `Empty` |
| `Custom` | `diff_Constructor2` | `Empty` |
| `Easy_Xbox`, `Medium_Xbox`, `Hard_Xbox`, `Stalker_Xbox` | (inherited) | the entry of the same name |
| `Default` | none | `Empty` |

The four `..._Xbox` entries add nothing but an `NPC_HP` line to their parent, and `Stalker_Xbox` adds nothing at all. `Custom` is the difficulty the player builds from separate sliders in the menu: it sets a title, the save types, and `BlockSettings`.

The values the four difficulties set, as shipped in 2.1.0. A dot means the entry does not mention the key, so it stays at the `Empty` value.

| Key | `Empty` | `Easy` | `Medium` | `Hard` | `Stalker` |
|---|---|---|---|---|---|
| `NPC_Weapon_BaseDamage` | 1.0 | 0.17 | 0.85 | 1.02 | 1.35 |
| `NPC_HP` | 1.0 | . | 1.2 | . | 1.5 |
| `Mutant_BaseDamage` | 1.0 | 0.35 | 1.0 | 1.35 | 1.5 |
| `Weapon_BaseDamage` | 1.0 | 1.3 | 1.0 | 0.75 | 0.75 |
| `Anomaly_Damage` | 1.0 | 0.3 | . | 1.45 | 1.75 |
| `Explosion_BaseDamage` | 1.0 | 0.25 | . | . | 1.2 |
| `Radiation_AccumulationSpeed` | 1.0 | 0.6 | . | 1.5 | 1.85 |
| `Effect_Bleeding` | 1.0 | 0.25 | . | . | 1.5 |
| `Regen_HP` | 1.0 | 1 | . | 0.75 | 0.5 |
| `Armor_Durability` | 1.0 | 1.35 | . | 0.9 | 0.6 |
| `Effect_Satiety` | 1.0 | 1 | . | 2 | 2.5 |
| `Reward_MainLine_Money`, `Reward_SideLine_Money` | 1.0 | 1.35 | . | 0.75 | 0.55 |
| `BuyCondition` | 1.0 | 1 | . | 0.65 | 0.55 |
| `SellCondition` | 1.0 | 1 | . | 1.25 | 1.65 |
| `Upgrade_Cost` | 1.0 | 1 | . | 1.25 | 1.5 |

### Money

```config keys DifficultyPrototypes
@only EconomyDifficulty
EconomyDifficulty.Consumable_Cost: The eight `..._Cost` keys from here to `Repair_Cost` are price multipliers by kind of item. No shipped difficulty changes them.
EconomyDifficulty.Reward_MainLine_Money: A multiplier on the money main quests pay.
EconomyDifficulty.Reward_SideLine_Money: A multiplier on the money side quests pay.
EconomyDifficulty.BuyCondition: A trade multiplier that falls as the difficulty rises: `1` on the easiest, `0.55` on the hardest.
EconomyDifficulty.SellCondition: A trade multiplier that rises as the difficulty rises: `1` on the easiest, `1.65` on the hardest.
EconomyDifficulty.Upgrade_Cost: A multiplier on the price of upgrades.
EconomyDifficulty.CorpseSmartLoot: Extra loot rules for bodies. Only the two easiest difficulties set it, naming item generators for medicine, ammunition and water.
```

### Fighting people

```config keys DifficultyPrototypes
@only NPCCombatDifficulty
NPCCombatDifficulty.NPC_HP: A multiplier on the health of human NPCs.
NPCCombatDifficulty.NPC_Weapon_BaseDamage: A multiplier on the damage of NPC weapons. It is the biggest single difference between the difficulties.
NPCCombatDifficulty.AccumulatedDamageReductionCurveWeightMax: There is a reduction of the damage the player takes that depends on the damage taken shortly before. This key and `...WeightMin` weight it per difficulty, and both fall as the difficulty rises.
NPCCombatDifficulty.AccumulatedDamageReductionIncludesHealedHealth: `true` on the two hardest difficulties.
NPCCombatDifficulty.PlayerWeapon_HeadshotMultiplier: `2.0` on the hardest difficulty, `1.0` elsewhere.
NPCCombatDifficulty.Weapon_JammingMultiplier: `1.5` on the hardest difficulty, `1.0` elsewhere.
NPCCombatDifficulty.PsyPhantomNPCOverrides: Changes to the phantoms of psy fields. Only the hardest difficulty has entries: a count multiplier of `2.0`, half the delay before a new wave, bleeding switched on, and a durability damage multiplier of `2.0`.
```

### Fighting mutants

```config keys DifficultyPrototypes
@only MutantCombatDifficulty
MutantCombatDifficulty.Mutant_BaseDamage: A multiplier on the damage mutants deal.
MutantCombatDifficulty.AgentCooldownMultipliers: Per kind of mutant, a multiplier on the cooldown of its abilities. Only the hardest difficulty has entries, and every one is `0.5`.
MutantCombatDifficulty.AgentCooldownMultipliers[].AgentPrototypeSID: The mutant.
MutantCombatDifficulty.AgentCooldownMultipliers[].CooldownMultipliers[].CooldownTag: The ability's cooldown, by its tag. The abilities are on [Mutants](/config/mutants).
```

### The world

```config keys DifficultyPrototypes
@only EnvironmentDifficulty
EnvironmentDifficulty.Regen_HP: GSC's comment in the file: "multiplier for final regeneration value in player model".
EnvironmentDifficulty.Weapon_BaseDamage: `1.3` on the easiest difficulty and `0.75` on the two hardest. Read from where it stands: the player's weapon damage, since NPC weapons have their own multiplier above.
EnvironmentDifficulty.Weather_Storm_Weight: Read from its name: a weight on how often storms are picked. `1.25` on the hardest difficulty.
EnvironmentDifficulty.Weather_Emission_Weight: The same for emissions. `1.25` on the hardest difficulty.
EnvironmentDifficulty.bShouldDisableCrosshair: The four `bShouldDisable...` keys take interface help away. All four are `true` on the hardest difficulty only.
EnvironmentDifficulty.AdditionalMechanicsEffects: Effects applied for as long as the difficulty is in use. Only the hardest difficulty has any: five entries of `EffectPrototypes.cfg` for hunger, radiation, sleepiness and health regeneration.
```

### Saves, title and the rest

```config keys DifficultyPrototypes
@skip EconomyDifficulty, NPCCombatDifficulty, MutantCombatDifficulty, EnvironmentDifficulty
TitleSID: The text key of the difficulty's name.
DescriptionSID: The text key of its description.
TotalSaveLimits: A limit on how many saves of each kind may exist. Only the hardest difficulty sets it: one manual, one automatic and one quick save.
DefaultAimAssistPresetType: The aim assist a new game on this difficulty starts with: `Full` on the easiest, `Disable` on the hardest.
AllowedSaveTypes: The kinds of save the difficulty allows. The hardest one swaps free manual, automatic and quick saving for saves at fixed moments: entering and leaving a hub, starting and finishing a main quest, and quitting.
AutosaveAfterQuests: Quests after which the game saves by itself. Only the hardest difficulty lists any.
ShowWarningPopup: Whether choosing this difficulty shows a warning first. `true` on the easiest and the hardest.
BlockSettings: `true` on the hardest difficulty and on `Custom`.
NPC_HP: Written at the top level of the three `..._Xbox` entries, outside the `NPCCombatDifficulty` block where the other entries keep it. Whether the game reads it there is not known.
```

The limits on saves in general, and the save types named here, are in `SaveLoadVariables.cfg` on [Settings, input and saves](/config/settings-and-input#saves).

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. What a key does is taken from GSC's comments in the files where there is one (marked as such), from the shipped values, and from the key's name. Where a note only describes the shipped values, or says it is read from the name, it is because we have not confirmed what the key does in the game.

Two statements come from our own work. That bullet damage does not read `ArmorDifferenceCoef` has not been measured in play. That a patch to this file is read again at each Play start is from our use of the editor.
