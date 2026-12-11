---
title: AI and combat
description: How characters sense the world and decide what to do in a fight. The global AI settings, the hearing, vision, smell and movement sensors, threat, cover, picking an enemy, and the tokens that make fighters take turns.
order: 85
status: draft
updated: 2026-12-08
game: 2.1.0
---

These files do not describe any one character. They hold the settings that characters share: how far a shot is heard, how wide a guard sees, how much alarm a footstep causes, which cover is worth running to. A character's own file then picks a set of them by name.

The page goes from the general to the particular:

- [Global settings](#global-settings): one file of numbers for all AI.
- [The senses](#the-senses): hearing, vision, smell and movement.
- [Threat](#threat): how what is sensed turns into alarm, and alarm into "that is an enemy".
- [Cover](#cover) and [Choosing an enemy](#choosing-an-enemy).
- [Taking turns in a fight](#taking-turns-in-a-fight): the combat synchronizer.

The characters that use these settings are on [The player character](/config/player), [NPCs and factions](/config/npcs) and [Mutants](/config/mutants).

## How a character picks its settings

Each sensor and threat file is a list of named entries. A character's object prototype names the entry it wants with one key per file.

| Key in the object prototype | File it names an entry of | Value in the base object |
|---|---|---|
| `VisionScannerPrototypeSID` | `AIPrototypes/VisionScannerPrototypes.cfg` | `DefaultNPC` |
| `ZombieVisionScannerPrototypeSID` | the same file | `ZombieHuman` |
| `HearingSensorPrototypeSID` | `AIPrototypes/HearingSensorPrototypes.cfg` | `DefaultNPC` |
| `ZombieHearingSensorPrototypeSID` | the same file | `ZombieHuman` |
| `FlairSensorPrototypeSID` | `AIPrototypes/FlairSensorPrototypes.cfg` | `DefaultFlairSensor` |
| `MovementSensorSID` | `AIPrototypes/MovementSensorPrototypes.cfg` | `DefaultMovementSensor` |
| `ThreatPrototypeSID` | `AIPrototypes/ThreatPrototypes.cfg` | `DefaultNPC` |
| `SmartCoverID` | `SmartCoverPrototypes.cfg` | `SmartCoverOffsets` |
| `CoverEvaluatorSID` | `CoverEvaluatorPrototypes.cfg` | not set in the base |

The base object is block `[0]` of `ObjPrototypes.cfg`. Everything inherits it, so a character that names nothing gets the defaults above. The player's own block changes the vision entry to `Player`. Every mutant gets `MutantsHearingSensor`, `NoVision` and `DefaultMutants` from the mutant template. `CoverEvaluatorSID` is set by the human NPC template (`DefaultCoverEvaluator`) and by four bosses.

Four files on this page are named by no key that we could find in the config files: `AIPrototypes/VisionTickPrototypes.cfg`, `AIPrototypes/ConstraintPrototypes.cfg`, `EnemyEvaluatorPrototypes.cfg` and `CombatSynchronizationPrototypes.cfg`. The first three hold a single entry each. The last holds one entry per difficulty.

## Global settings

```config file AIGlobals
One block of numbers that apply to every AI character: senses, light, flashlights, threat, emissions and combat by faction.
```

The file has two blocks. `AISettings` holds everything. `Empty` holds only its own `SID`. The tables below split `AISettings` by subject.

Two values at the top of the file are written with a semicolon after them, `1000.f;` and `10.f;`. That is how they ship, and the census counts them as text for that reason.

### Movement, spawning and actions

```config keys AIGlobals
@under AISettings
@only MaxHideWeaponWarningFollowDistance, HideWeaponWarningBarkDelay, MinALifeSpawnDistance, MinALifeDespawnDistance, MaxAgentsCount, DistanceToSwitchToWalkIn, DistanceToSwitchToWalkOut, ForceRunInsteadSprintDistanceFromPathStart, ForceRunInsteadSprintDistanceToPathEnd, ForceRunInsteadSprintDistanceToNextPortal, ForceRunInsteadSprintPortalRotationAngleThreshold, TimeToSkipLairPeacefulSpawnAfterMemberDies, OfflineUsingGameGraphMoveFactor, ALifeSettings, ContextualActionSettings, FocusLocationSelectionSettings
MaxHideWeaponWarningFollowDistance: Written `1000.f;` in the file, with the semicolon.
HideWeaponWarningBarkDelay: Written `10.f;` in the file, with the semicolon.
MinALifeSpawnDistance: Read from its name: the nearest to the player that the living world may spawn a character.
MinALifeDespawnDistance: Read from its name: the nearest to the player that it may remove one.
MaxAgentsCount: Read from its name: the most AI characters alive at once.
OfflineUsingGameGraphMoveFactor: GSC's comment in the file: "moving by gamegraph vertices takes much longer time, NPC doesnt cut corners etc."
ContextualActionSettings: Distances for contextual actions, the scripted animations characters play at a place: how far they look for one, and when they put the weapon away or switch the flashlight off before it.
```

### Bodies, looting and healing

```config keys AIGlobals
@under AISettings
@only AllowCorpseProcessForQuestAgent, DeadBodyToConsiderAsThreatDuration, WeaponLootDistance, AllowWeaponPickupWhenLooting, AllowWeaponPickupBasedOnPrice, HealAllyRadius, HealAllyNavigationAcceptanceDistance, CorpseBehaviorFactionRestrictions, MutantCorpseProcessFactionPerRank
DeadBodyToConsiderAsThreatDuration: Read from its name: seconds for which a body still counts as a sign of danger.
CorpseBehaviorFactionRestrictions: A list of factions. The shipped list is `Varta` alone.
MutantCorpseProcessFactionPerRank: Per faction, the ranks that are allowed to handle a mutant's body. Three ranks for `Neutrals` and `Bandits`, `All` for six other factions.
```

### How well a character is seen and heard

```config keys AIGlobals
@under AISettings
@only HearingSensorSettings, TouchSensorSettings, WeatherSettings, CharacterPoseSettings, PhysMatSettings, MaterialTranslucencyList, SoundEventTypeSpreadSpeedList, AudioRoomLoudnessMultiplierList, WeaponAttachmentsModifiersList, PreyLighterOnVisibilityCoef, PreyLighterOffVisibilityCoef
WeatherSettings: One entry per weather: multipliers on sight, hearing distance and smell. The shipped values are in the table below.
CharacterPoseSettings: One entry per stance: how visible and how loud a character is in it. The shipped values are in the table below.
PhysMatSettings: One noise multiplier per surface the character walks on. All 34 are `1.0` in the shipped file, so the surface makes no difference.
MaterialTranslucencyList: How far a material lets sight through. `1` for a metal grid, `0.75` for glass, `0.3` for grass and leaves.
SoundEventTypeSpreadSpeedList: Empty in the shipped file.
AudioRoomLoudnessMultiplierList: How loud a sound stays by the kind of room: `0.9` in the open, `0.6` half open, `0.1` closed, `0` isolated.
WeaponAttachmentsModifiersList: Per weapon attachment, multipliers on how far the weapon is heard and how much threat it causes. The shipped list has one entry with a blank attachment and both multipliers at `1`.
```

The weather table of the shipped file:

| `WeatherSID` | `VisibilityCoef` | `HearingDistanceCoef` | `FlairCoef` |
|---|---|---|---|
| `Clearly` | 1.0 | 1.0 | 1.0 |
| `Cloudy` | 0.95 | 1.0 | 1.0 |
| `LightRainy` | 0.95 | 0.7 | 0.9 |
| `Rainy` | 0.9 | 0.7 | 0.65 |
| `Thundery` | 0.8 | 0.6 | 0.45 |
| `Fogy` | 0.7 | 0.7 | 0.7 |

The stance table of the shipped file:

| `Pose` | `VisibilityCoef` | `NoiseCoef` |
|---|---|---|
| `LowCrouchInPlace` | 0.75 | 0.05 |
| `Crouch` | 0.75 | 0.1 |
| `Walk` | 1.0 | 0.6 |
| `Run` | 1.1 | 0.8 |
| `Sprint` | 1.2 | 1.0 |
| `None` (anything else) | 1.0 | 0.8 |

### Light and flashlights

```config keys AIGlobals
@under AISettings
@only FlashlightTimeOfDayOn, FlashlightTimeOfDayOff, FlashlightInteractDuration, PlayerFlashlightVisionSettings, LuminanceSettings, FlashlightUseSettings
FlashlightTimeOfDayOn: The hour of the day, `22`.
FlashlightTimeOfDayOff: The hour of the day, `5`.
PlayerFlashlightVisionSettings: The cone of the player's flashlight as characters see it: its length, its half angle, and how fast being in it adds to their vision score.
LuminanceSettings: How light or dark a place is, which the vision scanners use.
LuminanceSettings.BaseLuminance: GSC's comment in the file: "Only used by agents, player model uses environment Luminance instead (see EnvironmentLuminanceCoefficients)".
LuminanceSettings.EnvironmentLuminanceCoefficients: Three tables that give the surrounding light: by weather, by kind of room, and by hour of the day.
LuminanceSettings.EnvironmentLuminanceCoefficients.TimeOfDayBaseLuminance: From `0.2` between midnight and 4, up to `1` between 8 and 17, and down to `0.3` after 22.
FlashlightUseSettings: When NPCs switch their own flashlights on, and how many may be lit at once.
```

### Threat, crossfire, danger and emissions

```config keys AIGlobals
@under AISettings
@only MinSafeDistanceToIgnoreCrossfire, MaxDistanceToPerceiveToCrossfire, MaxDistanceToReportCrossfire, CrossfireReactSoundTypes, ThreatsSettings, DangerAreaSettings, ReactionOnEmissionSettings, AnomalyRestrictionsSettings
CrossfireReactSoundTypes: Several sound types on one line, joined with `|`: `BulletFlyby | BulletHit | Explosion | Shot | GrenadeHit`.
ThreatsSettings: Delays before a threat or an enemy is reported to others, and two timings for bodies.
DangerAreaSettings: A danger area is a place characters learn to avoid. Its radius, how long it lasts, how many there may be.
ReactionOnEmissionSettings: What NPCs do when an emission is coming: how far they look for a shelter, and how much damage makes them fight during it anyway.
AnomalyRestrictionsSettings.AnomalyRestrictionsIgnoreChanceZombie: The zombie counterpart of the `AnomalyRestrictionsIgnoreChance` key in a creature's own file.
```

### Combat by faction and rank

```config keys AIGlobals
@under AISettings
@only ThrowGrenadeSettings, CombatTacticsSettings, RegionRank
ThrowGrenadeSettings.AvailableGrenadesPerFaction: One block per faction, with a number for each of the four ranks. The shipped values are in the table below.
CombatTacticsSettings.CombatTacticsParamsPerFactions: One block per faction. GSC's comment in the file: "Parent Factions (such as Humanoid or Mutant should be last in the list)".
RegionRank: For each region of the map, the lowest and highest rank of the characters there.
RegionRank[].Region: The region.
RegionRank[].MinRank: `Newbie` for `MalayaZona` and for `Zone`, `Veteran` for `Pripyat` and `Generatory`, `Experienced` for the other nineteen regions.
```

Grenades by faction and rank, as shipped:

| Faction | `Newbie` | `Experienced` | `Veteran` | `Master` |
|---|---|---|---|---|
| `Bandits` | 0 | 2 | 3 | 4 |
| `Humanoid` | 0 | 3 | 5 | 8 |
| `Army` | 3 | 5 | 8 | 13 |
| `KorshunovBoss_Faction` | -1 | -1 | -1 | -1 |

Combat tactics by faction, as shipped. The interval and the change chance are the same for all four (`30` to `60` seconds, `0.5`).

| Faction | `ConfidenceToAttack` | `ConfidenceToRetreat` |
|---|---|---|
| `Bandits` | 2 | 1 |
| `Monolith` | 0.5 | 0 |
| `Humanoid` | 3 | 0.5 |
| `Mutant` | 3 | 0.5 |

## The senses

### Hearing

```config file AIPrototypes/HearingSensorPrototypes
How far each kind of sound is heard, per kind of listener.
```

One entry is one kind of ear: a loudness threshold and a list of sound types with a distance each. A character names an entry with `HearingSensorPrototypeSID`.

```config keys AIPrototypes/HearingSensorPrototypes
HearingVolumeThreshold: The quietest sound that is heard. In decibels, by GSC's comment in the file.
SoundEvents: One entry per kind of sound.
SoundEvents[].Type: The kind of sound.
SoundEvents[].HearingDistance: How far away that sound is heard, in engine units. One unit is one centimetre.
```

The distances of the shipped file. `BaseHearingSensor`, `DefaultNPC` and `Default` hold the same numbers, so they share a column.

| Sound | `DefaultNPC` | `ZombieHuman` | `MutantsHearingSensor` | `HumanFWHearingSensor` |
|---|---|---|---|---|
| `Shot` | 4600 | 3500 | 10000 | 3500 |
| `Explosion` | 6000 | 8000 | 10000 | 3500 |
| `Voice` | 3000 | 1000 | 6000 | 3000 |
| `Guitar` | 3000 | 3000 | 3000 | 3000 |
| `Bolt` | 2500 | 2000 | 2500 | 2500 |
| `Steps` | 1200 | 600 | 2400 | 1200 |
| `Jump` | 1200 | 500 | 1500 | 1200 |
| `DoorKnockedOut` | 1000 | 1000 | 2000 | 1000 |
| `GrenadeHit` | 1000 | 1000 | 2000 | 1000 |
| `Reload` | 750 | 600 | 600 | 750 |
| `PhysObjectImpact` | 750 | 750 | 1500 | 750 |
| `StealthKill` | 500 | 100 | 1000 | 500 |
| `BulletHit` | 300 | 400 | 600 | 300 |
| `BulletFlyby` | 200 | 200 | 300 | 200 |
| `AnomalyActivated` | 0 | 0 | 0 | 0 |
| `Interactable` | 0 | 0 | 0 | 0 |

Mutants hear a shot at more than twice the distance a human does. Zombies hear shots, steps, voices and reloads at a shorter distance than humans and explosions at a longer one, and their threshold is `4` where the others have `6`.

### Vision

```config file AIPrototypes/VisionScannerPrototypes
How far and how wide each kind of character sees, and how darkness reduces it.
```

Read from the key names: a scanner has two ranges, a long one straight ahead and a short one to the sides. What it sees adds up to a score, and the target counts as seen once the score passes a threshold.

```config keys AIPrototypes/VisionScannerPrototypes
CentralVisionDistance: How far the character sees straight ahead.
PeripheralVisionDistance: How far it sees at the edges of its view.
HorizontalVisionHalvedAngleDegrees: Half the width of the view, in degrees.
VerticalVisionHalvedAngleDegrees: Half the height of the view, in degrees.
MaxVisibilityScore: The most the score can reach. `1000` in every entry that sets it.
MinSignificantVisibilityScore: Read from its name: the score at which a target is noticed. A list of four numbers, all the same in each shipped entry.
MinCombatSignificantVisibilityScore: The same during a fight.
LostVisibilityScorePerSecondLoss: Read from its name: how fast the score drains once the target is out of sight.
LuminanceToDistancePenaltyFactor: GSC's comment in the file: "How much target Luminance value affects vision distance and angles".
LuminanceToDistanceFlashlightPenaltyFactor: Read from its name: the same factor where a flashlight is involved. `0.3` on the ordinary NPC.
LuminanceToDistanceNVGPenaltyFactor: Read from its name: the same factor where night vision is involved. `0.1` on the ordinary NPC.
LuminanceToScorePenaltyFactor: GSC's comment in the file: "How much target Luminance value affects vision score".
TooCloseVisionDistance: Read from its name: inside this distance, detection is multiplied by `TooCloseVisionDistanceMultiplier`.
```

The entries of the shipped file:

| Entry | Central distance | Peripheral distance | Half angle | Darkness counts |
|---|---|---|---|---|
| `DefaultNPC`, `Default` | 8000 | 2500 | 85 | yes |
| `ZombieHuman` | 5000 | 1500 | 60 | yes |
| `ScarBoss` | 8000 | 2500 | 85 | no |
| `Boss` | 15000 | 15000 | 90 | no |
| `Player` | 6700 | 5200 | 85 | no |
| `NoVision` | 0 | 0 | 0 | no |

"Darkness counts" means the two luminance penalty factors are above zero. Only the ordinary NPC and the zombie have them, at `0.5` for distance and `0.75` for score.

```config file AIPrototypes/VisionTickPrototypes
A budget: how many vision checks of each kind are run per update.
```

```config keys AIPrototypes/VisionTickPrototypes
PlayerEnemyBudget: `5`, the largest of the budgets. Read from its name: checks on the player by characters hostile to them.
PopulateTargetsDelay: Read from its name: the delay between refreshes of the list of targets.
```

### Smell

GSC's name for it is flair.

```config file AIPrototypes/FlairSensorPrototypes
The sense of smell: who has one, how far it reaches and how fast it finds a target.
```

Smell works like vision with a score: points build up while a target is in range and drain when it is not. A sensor can also have a stronger front zone.

```config keys AIPrototypes/FlairSensorPrototypes
IsActive: Whether the sensor works at all. The default entry has `false`.
SensingRadius: How far it reaches.
DetectionSpeed: How fast points build up.
DistancePenaltyCurve: How the build-up falls off with distance.
MaxFlairPoints: The most the points can reach.
LosePointsPerSecond: How fast they drain.
LoseFlairFreezetime: Seconds before they start to drain.
FrontSensingRadius: The reach of the front zone.
FrontSensingAngle: The half angle of the front zone. `70` in all three entries that have one.
FrontDetectionSpeed: The build-up speed in the front zone.
```

| Entry | Active | Radius | Speed | Front zone |
|---|---|---|---|---|
| `DefaultFlairSensor`, `Default` | no | 0 | 0 | - |
| `BlindDogFlairSensor` | yes | 4000 | 110 | 4000 at 400 |
| `FleshFlairSensor` | yes | 2000 | 110 | 2000 at 400 |
| `ChimeraFlairSensor` | yes | 7000 | 110 | 3500 at 400 |
| `PoltergeistFlairSensor` | yes | 1000 | 110 | - |
| `PoltergeistFlairSensorYanivToxicRozliv` | yes | 200 | 110 | - |
| `PsyNPCFlairSensor` | yes | 7500 | 999999 | - |
| `BossFlairSensor` | no | 8200 | 1000 | - |
| `DugaSniperFlairSensor`, `GuardNPCFlairSensor` | no | 7500 | 2000 | - |

The blind dog's entry is also the one the mutant template names, so it is the smell of every creature that does not pick another.

### Movement

```config file AIPrototypes/MovementSensorPrototypes
A sensor that notices things by their speed. Only the poltergeists use a working one.
```

```config keys AIPrototypes/MovementSensorPrototypes
Enabled: `false` in the base and default entries.
DetectionRadius: How far the sensor reaches.
MinObjectSpeedRange: GSC's comment in the file: "Minimal object speed (units/second) required for detection depending on the DistancePenaltyCurve".
IdentificationThreshold: GSC's comment in the file: "How much points threat should accumulate in order to consider it as Combat worth threat (eg Threat becomes Enemy)".
```

## Threat

```config file AIPrototypes/ThreatPrototypes
How much alarm each thing a character notices causes, and what the character does as the alarm rises.
```

A threat prototype has two lists. `ThreatParams` says how many points each noticed thing is worth. `Actions` says what the character does while its total is inside a given range. This is read from the names and the numbers; we have not tested it in the game.

The entries are `DefaultNPC` for humans, `BossNPC`, which inherits it and hides the threat indicator, and five for mutants: `DefaultMutants`, `Bloodsucker`, `BlindDog`, `Flesh` and `Snork`.

```config keys AIPrototypes/ThreatPrototypes
MaxThreatLevelValue: The most the total can reach. `1000` in every entry.
MaxThreatLevelValueBeforeIndentification: The most it can reach before the source is identified. `800` in every entry. The key is spelled this way in the file.
DefaultThreatValueFreezeTimeSeconds: Seconds before the total starts to fall. `30` for humans, `2` for mutants.
DefaultThreatValueLossPerSecond: How fast it then falls. `30` for humans, `5` for mutants.
ShowThreatIndicator: Whether the player's threat indicator shows this character. `false` only for `BossNPC`.
ThreatParams: One entry per thing that can be noticed.
ThreatParams[].Type: What was noticed.
ThreatParams[].SoundType: For `Sound`: which kind of sound.
ThreatParams[].ThreatValue: The points it is worth.
ThreatParams[].ConfidenceDropToZeroTimeSeconds: Read from its name: seconds after which the character stops trusting what it noticed.
ThreatParams[].RelationLevels: Whose doing counts: the relation of the source to the character. A shot counts from anyone; a footstep only from an enemy.
Actions: One entry per thing the character can do about it.
Actions[].Type: What it does.
Actions[].ThreatLevelValueMin: The total at which it starts doing it.
Actions[].ThreatLevelValueMax: The total up to which it keeps doing it.
IdentifyAsEnemyRadius: Set by the five mutant entries only.
AlertedRadius: Set by the five mutant entries only.
IdentifyAsEnemyTime: Set by the five mutant entries only: `10`, or `5` for the bloodsucker and the snork.
ReachedThrealLevelSpeechCommands: Spelled this way in the file.
```

What a human NPC makes of things, from the `DefaultNPC` entry. "Anyone" means the entry lists all four relation levels.

| Noticed | Points | Trusted for, seconds | Counts from |
|---|---|---|---|
| Sound: `Explosion` | 2000 | 60 | anyone |
| Sound: `StealthKill` | 800 | 60 | anyone |
| Sound: `Shot` | 700 | 60 | anyone |
| `Corpse` | 700 | no limit | friends |
| Sound: `Reload` | 600 | 60 | enemies |
| Sound: `Bolt` | 600 | 15 | enemies |
| `Hit` | 500 | 120 | anyone |
| Sound: `GrenadeHit` | 500 | 30 | anyone |
| Sound: `Guitar` | 500 | 15 | enemies |
| `CharacterTouch`, `PhysicsTouch` | 300 | 10 | enemies |
| `Flashlight` | 300 | 60 | enemies |
| Sound: `BulletFlyby` | 200 | 30 | anyone |
| Sound: `DoorKnockedOut` | 200 | 60 | enemies |
| Sound: `Jump` | 150 | 30 | enemies |
| Sound: `Steps`, `Voice` | 100 | 30, 60 | enemies |
| Sound: `BulletHit` | 100 | 30 | anyone |
| Sound: `PhysObjectImpact` | 50 | 30 | enemies |
| Sound: `AnomalyActivated` | 100 | 0 | nobody listed |

The entry also lists `IdentifiedEnemy` and `UnidentifiedEnemy`, both worth `0` points.

And what the human NPC does as its total rises:

| Total | `Actions[].Type` |
|---|---|
| 200 and up | `TurnHead` |
| 350 and up | `SearchEnemy` |
| 500 and up | `MoveToLocation` |
| 700 and up | `CallAllies` |

The mutant entries have one action, `MoveToLocation`, from `0` (from `300` for the bloodsucker). Read that way, a mutant moves toward anything it notices, where a human first turns its head.

### Limits on how many act at once

```config file AIPrototypes/ConstraintPrototypes
A cap on how many characters do one thing at the same place and time.
```

The shipped file has one constraint, of type `PrepareForEmission`, with a count of `2`, a radius of `3000` and a duration of `10`. Read from its names: at most two characters within that radius prepare for an emission at once.

```config keys AIPrototypes/ConstraintPrototypes
Constraints[].ConstraintType: What is limited.
Constraints[].MaxCount: How many characters at most.
Constraints[].Radius: Within what distance of each other.
```

```config file AIPrototypes/FocusLocationSelectorPrototypes
An empty file: zero bytes in the shipped game.
```

## Cover

```config file CoverEvaluatorPrototypes
How a character scores the places it could stand in a fight, and when it moves to a better one.
```

Each entry is a set of weights. A character names one with `CoverEvaluatorSID`. `DefaultCoverEvaluator` is the full set, and the others inherit it and change a few values.

| Entry | Inherits | What it changes |
|---|---|---|
| `DefaultCoverEvaluator` | nothing | The full set. |
| `Default` | `DefaultCoverEvaluator` | Nothing. |
| `AttackCoverEvaluator` | `DefaultCoverEvaluator` | Three values: `ShouldApproachEnemy = true`, `WeaponDistanceCoeff` raised from `50` to `700`, and `PathLengthExponentBase` at `0.99`. |
| `LeaveCrossfireCoverEvaluator` | `DefaultCoverEvaluator` | Most of the weights. It leaves its place after `10` damage, and also reacts to damage from NPCs. |
| `ZombieCoverEvaluator` | `DefaultCoverEvaluator` | `CanUseCovers = false`, and it may stand as near as `25` units to the enemy. |
| `DLC01_ZulusMateCoverEvaluator` | `DefaultCoverEvaluator` | A `MaxPathLength` of `15000` and a dozen other weights. |
| `BossCoverEvaluator` | `DefaultCoverEvaluator`, written `refkey=[0]` | The farthest distance to the enemy, `3000` in place of `7000`. |
| `StrelokCoverEvaluator` | `BossCoverEvaluator` | A `MaxPathLength` of `15000` and a dozen other weights, nearly the same set as the entry above it. |
| `ScarCoverEvaluator`, `KorshunovCoverEvaluator` | `BossCoverEvaluator` | `CanUseCovers = false`, and one or two weights each. |

```config keys CoverEvaluatorPrototypes
CanUseCovers: Whether the character takes cover at all.
MaxPathLength: The longest way it will go to reach a place.
NewLocationAdvantageCoeff: GSC's comment in the file: how much better a new place must score than the current one. "0 means that the new score just must be less then selected location's score".
DamageThresholdToChangeLocation: Read from its name: the damage that makes the character leave its place. `-1` in the default.
ShouldApproachEnemy: Whether the character closes in.
MaxCoverageByType: One number per kind of cover: `NoCover`, `NoShootingPosition`, `Generic`, `BehindTreeCover`, `Low` and `High`. These are the members of `ESmartCoverType`.
DefaultCoverSettings: The distances a place must keep: to allies, and the nearest and farthest to the enemy.
ExplosivesCoverSettings: The same distances, used when explosives are about.
```

```config file SmartCoverPrototypes
Where a character's body, head and weapon are when it leans out of each kind of cover.
```

The file is a table of offsets measured from animations. For each weapon type and each kind of cover it lists the positions for looking out, and the positions for getting in. There are two real entries: `SmartCoverOffsets`, which the base object names, and `WomanSmartCoverOffsets`.

```config keys SmartCoverPrototypes
WeaponTypes[].WeaponType: `Rifle` or `Pistol` in the shipped file.
WeaponTypes[].LookFromCoverOffsets: The positions for looking and shooting out of cover.
WeaponTypes[].LookFromCoverOffsets[].SmartCoverType: The kind of cover.
WeaponTypes[].LookFromCoverOffsets[].PerCoverTypeOffsets[].RootOffset: Where the character stands, written as `X=... Y=... Z=...`.
WeaponTypes[].LookFromCoverOffsets[].PerCoverTypeOffsets[].HeadOffset: Where its head is.
WeaponTypes[].LookFromCoverOffsets[].PerCoverTypeOffsets[].WeaponOffset: Where its weapon is.
WeaponTypes[].LookFromCoverOffsets[].PerCoverTypeOffsets[].LookOutSide: The side it leans out on.
WeaponTypes[].EnterCoverOffsets: The positions for getting into cover.
```

## Choosing an enemy

```config file EnemyEvaluatorPrototypes
The weights by which a character picks which enemy to fight.
```

One entry, with no name of its own (`SID = empty`).

```config keys EnemyEvaluatorPrototypes
DistanceCoeff: The weight of how far the enemy is.
NotPlayerCoeff: The weight given to an enemy that is not the player.
NPCSelectedAsTargetByOtherCoeff: The weight for an NPC that others already target.
PlayerSelectedAsTargetByOtherCoeff: The same for the player.
DamageAccumulationDurationSeconds: The window over which damage received from an enemy is added up.
ChangeEnemyCooldown: Seconds before the character may switch to another enemy.
```

## Taking turns in a fight

```config file CombatSynchronizationPrototypes
The tokens that stop every fighter doing the same thing at the same moment, per difficulty and per rank.
```

Many blocks in the character files carry a token tag: `AttackSyncTag = TokenTag.Melee` on a mutant's claw attack, `SyncTag = TokenTag.Ability.Knockdown` on a charge. This file is where those tags are given their limits.

Our reading of it, from the names and the numbers and not from a test: an action must hold a token with its tag while it runs. The tags form a tree, so `TokenTag.Ability.Knockdown` is also a `TokenTag.Ability`. A filter group names one or more tags, the highest total score of tokens that may be out at once under them, and a range of seconds before the next one is handed out. `SynchronizationPrimitives` gives the score of a token: `0` for `TokenTag.Range.Shot`, `1` for everything else.

The file has five entries. `Default` holds four blocks, one per rank: `Newbie`, `Experienced`, `Veteran` and `Master`. Each of the other four names a difficulty with `DifficultySID`. `CombatSynchronizerEasy`, `CombatSynchronizerMedium` and `CombatSynchronizerHard` add nothing to `Default`. `CombatSynchronizerStalker` rewrites all four rank blocks.

```config keys CombatSynchronizationPrototypes
CombatEnteringUncheckedTags: Tags that are not checked while a fight is starting. The shipped list is `TokenTag.Movement.PositionChange`.
DifficultySID: The difficulty this entry is for: an entry of `DifficultyPrototypes.cfg`.
<name>.SynchronizationPrimitives[].Score: What one token with this tag counts for.
<name>.FilterGroups[].MaxScore: The highest total allowed at once for the tags of this group.
<name>.FilterGroups[].AllowedTags: The tags the group covers.
<name>.FilterGroups[].CooldownMin: The shortest wait before the next token.
<name>.FilterGroups[].CooldownMax: The longest wait before the next token.
```

The rows named *name* in the table stand for the four rank blocks.

The filter groups for a `Newbie`, in `Default` and on the hardest difficulty. Where the two differ, the hardest difficulty roughly halves the wait.

| Tags | Max score | Wait in `Default`, seconds | Wait in `CombatSynchronizerStalker` |
|---|---|---|---|
| `Movement` | 2 | none | none |
| `Range` | 1000 | none | none |
| `Melee` | 5 | 1 | 1 |
| `Ability` | 1 | 8 to 12 | 4 to 6 |
| `Ability.Knockdown` | 1 | 8 to 12 | 4 to 6 |
| `CombatAction.Flank` | 1 | 10 to 20 | 5 to 10 |
| `CombatAction.Advance.Action` | 1 | 12 to 25 | 6 to 12 |
| `CombatAction.Advance.Approach` | 1 | 25 to 40 | 12 to 20 |
| `CombatAction.ThrowGrenade` | 1 | 20 to 35 | 10 to 17 |
| `CombatAction.Special.ThrowGrenade` | 1 | 20 to 35 | 10 to 17 |
| `CombatAction.SuppressiveFire` | 2 | 15 to 25 | 7 to 12 |
| `CombatAction.Evade.Side`, `CombatAction.Evade.Granit.Side` | 2, and 3 on the hardest | 5 to 15 | 1 to 3 |
| `CombatAction.Evade.Back`, `CombatAction.Evade.Granit.Back` | 2 | 5 to 15 | 5 to 10 |
| `CamperPunish` | 1 | 2 to 5 | 2 to 5 |
| `Alerted.Growl` | 1 | 4 to 6 | 4 to 6 |
| `Range.ActivateAnomaly.Poltergeist` | 1 | 5 to 10 | 5 to 10 |

Every tag in the table begins with `TokenTag.`, left off here to save room. One more group covers the two back evades together with `CombatAction.Advance.Action`, with a max score of `1000` and a wait of 2 to 3 seconds.

Rank changes little. In `Default` the higher ranks get a `Movement` score of `3` in place of `2`, and the score for suppressive fire rises with rank: `2`, `3`, `4`, `5`.

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. The plain tables were built by reading the same files, with each entry followed through the entry it inherits. What a key does is taken from GSC's comments in the files where there is one (marked as such), from the shipped values, and from the key's name. Where a note only describes the shipped values, it is because we have not confirmed what the key does in the game. Nothing on this page has been tested by changing a value and watching the result.
