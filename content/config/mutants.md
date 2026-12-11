---
title: Mutants
description: The 22 creature files and the 20 ability files that go with them. One shape for each, documented once, and then where the creatures differ.
order: 80
status: draft
updated: 2026-12-08
game: 2.1.0
---

A mutant is described in two places.

- Its **object prototype** says what the creature is: health, speed, senses, how it behaves in a fight, and which abilities it may use. One file per creature, in the `ObjPrototypes` folder.
- Its **ability prototypes** say what each attack, roar and jump does: damage, cooldown and animation. One file per creature, in the `AbilityPrototypes` folder.

The 22 object files all have the same shape, and so do the 20 ability files. This page documents each shape once and then lists, in tables, where the creatures differ.

Related pages:

- [The player character](/config/player) for the base object every creature inherits from.
- [NPCs and factions](/config/npcs) for human characters, including the named bosses, and for the ability files of humans.
- [AI and combat](/config/ai) for the sensors, threat settings and combat tokens these files refer to.
- [Effects and damage](/config/effects) for the effects an attack applies.
- [Loot, stashes and trade](/config/loot-and-trade) for what is found on a body.

## How a creature is put together

A creature inherits in a chain, and each step writes down only what it changes.

1. `ObjPrototypes.cfg` holds the base object, block `[0]`. It belongs to every character in the game, human or not.
2. `ObjPrototypes/MutantBase.cfg` holds one block, `MutantBase`. It inherits the base object and sets what all mutants share.
3. Each creature file opens with the creature itself, which inherits `MutantBase`.
4. Further blocks in the same file are variants. They inherit the creature and change a few things.

```cfg
// ObjPrototypes/MutantBase.cfg
MutantBase : struct.begin {refurl=../ObjPrototypes.cfg;refkey=[0]}
   SID = MutantBase
   Faction = Mutant
   ThreatPrototypeSID = DefaultMutants
struct.end

// ObjPrototypes/BlindDog.cfg
Blinddog : struct.begin {refurl=MutantBase.cfg;refkey=[0]}
   SID = Blinddog
   AgentType = EAgentType::BlindDog
   Faction = Blinddog
struct.end

// A variant: the dog above with a different body loot.
Blinddog_Collar : struct.begin {refkey=Blinddog}
   SID = Blinddog_Collar
   ItemGeneratorPrototypeSID = MutantElectrocollarGenerator
struct.end
```

`refkey=[0]` needs a word. `MutantBase.cfg` has no block called `[0]`; its only block is called `MutantBase`. In these files `[0]` is used for the first block of the file that is named, and `[1]` for the second. `MistBloodsucker` inherits `[0]` of its own file, which is `Bloodsucker`. `Poltergeist_Toxic` inherits `[1]`, which is `Poltergeist_Electro`. That reading fits every case we checked in the creature and ability files.

> [!NOTE]
> In a mod's patch file, inherit by name. In our tests an index such as `refkey=[0]` did not resolve from a patch file, and the new block was silently not built.

### How a creature gets its abilities

Three things are joined by one tag.

```cfg
// ObjPrototypes/Boar.cfg: WHEN the boar may attack
ClawAttackData : struct.begin
   StartAttackMinDistance = 200.f
   StartAttackMaxDistance = 400.f
   AttacksConditions : struct.begin
      [*] : struct.begin
         AbilityTag = Abilities.ClawAttack
      struct.end
   struct.end
struct.end

// ObjPrototypes/Boar.cfg: WHICH ability answers to that tag
Abilities : struct.begin
   Boar_ClawAttack : struct.begin
      SID = Boar_ClawAttack
      ActivationTag = Abilities.ClawAttack
   struct.end
struct.end

// AbilityPrototypes/BoarAbilities.cfg: WHAT the ability does
Boar_ClawAttack : struct.begin {refurl=../AbilityPrototypes.cfg;refkey=[0]}
   SID = Boar_ClawAttack
   AbilityType = EAbility::Attack
   Damage = 20
struct.end
```

The behaviour block in the creature file holds the conditions and a tag. The creature's `Abilities` list gives that tag to one ability by its `SID`. The ability file holds the block with that `SID`. This is read from how the three blocks name each other in every creature file; we have not changed one in the game to confirm it.

## The creature files

```config file ObjPrototypes/MutantBase
The template every mutant inherits: the defaults all creatures share.
```

```config file ObjPrototypes/AshyBloodsucker, ObjPrototypes/BlindDog, ObjPrototypes/Bloodsucker, ObjPrototypes/Boar, ObjPrototypes/BoggyFlesh, ObjPrototypes/Burer, ObjPrototypes/Cat, ObjPrototypes/Chimera, ObjPrototypes/Controller, ObjPrototypes/Deer, ObjPrototypes/Flesh, ObjPrototypes/HelmedBoar, ObjPrototypes/MoldyBlindDog, ObjPrototypes/Poltergeist, ObjPrototypes/PorcupineBoar, ObjPrototypes/PrologueBloodsucker, ObjPrototypes/PseudoDog, ObjPrototypes/Pseudogiant, ObjPrototypes/RatSwarm, ObjPrototypes/Snork, ObjPrototypes/Tushkan
One file per creature, each holding the creature and its variants.
```

The name of a file and the names of the blocks inside it do not always match. `Cat.cfg` holds `Bayun`, and `BlindDog.cfg` holds `Blinddog`. Everything else in the game refers to the block name.

| File | Blocks in it |
|---|---|
| `MutantBase.cfg` | `MutantBase` |
| `AshyBloodsucker.cfg` | `AshyBloodsucker` |
| `BlindDog.cfg` | `Blinddog`, `Blinddog_Collar` |
| `Bloodsucker.cfg` | `Bloodsucker`, `MistBloodsucker`, `Bloodsucker_Collar` |
| `Boar.cfg` | `Boar` |
| `BoggyFlesh.cfg` | `BoggyFlesh` |
| `Burer.cfg` | `Burer`, `Burer_ShootingSpecial` |
| `Cat.cfg` | `Bayun`, `Bayun_Collar`, `Bayun_Collar_Clone`, `Bayun_E10_MQ01` |
| `Chimera.cfg` | `Chimera` |
| `Controller.cfg` | `Controller`, `Controller_Collar`, `Controller_Deer` |
| `Deer.cfg` | `Deer` |
| `Flesh.cfg` | `Flesh` |
| `HelmedBoar.cfg` | `HelmedBoar` |
| `MoldyBlindDog.cfg` | `MoldyBlinddog` |
| `Poltergeist.cfg` | `Poltergeist`, `Poltergeist_Electro`, `Poltergeist_Toxic`, `Poltergeist_Fire`, `Poltergeist_YanivToxicRozliv`, `Poltergeist_Explosives` |
| `PorcupineBoar.cfg` | `PorcupineBoar` |
| `PrologueBloodsucker.cfg` | `PrologueBloodsucker` |
| `PseudoDog.cfg` | `PseudoDogBase`, `PseudoDog`, `PseudoDogCombatSummon`, `PseudoDogRetreatSummon` |
| `Pseudogiant.cfg` | `Pseudogiant`, `Pseudogiant_Collar` |
| `RatSwarm.cfg` | `Rat`, `RatSwarm_75`, `RatSwarm_150`, `RatSwarm_225`, `RatSwarm_300` |
| `Snork.cfg` | `Snork`, `Snork_Collar` |
| `Tushkan.cfg` | `Tushkan` |

The tables below list every key these 22 files set, merged into one list. The **Uses** column counts the blocks that write a key. A key marked "Only in" is set by those files alone; the other creatures have whatever `MutantBase` or the base object gives them. The keys are split by subject so that no one table is too long.

### Identity

```config keys ObjPrototypes/MutantBase, ObjPrototypes/AshyBloodsucker, ObjPrototypes/BlindDog, ObjPrototypes/Bloodsucker, ObjPrototypes/Boar, ObjPrototypes/BoggyFlesh, ObjPrototypes/Burer, ObjPrototypes/Cat, ObjPrototypes/Chimera, ObjPrototypes/Controller, ObjPrototypes/Deer, ObjPrototypes/Flesh, ObjPrototypes/HelmedBoar, ObjPrototypes/MoldyBlindDog, ObjPrototypes/Poltergeist, ObjPrototypes/PorcupineBoar, ObjPrototypes/PrologueBloodsucker, ObjPrototypes/PseudoDog, ObjPrototypes/Pseudogiant, ObjPrototypes/RatSwarm, ObjPrototypes/Snork, ObjPrototypes/Tushkan
@only SID, Blueprint, Mass, Type, Anim, Mesh, ID, Faction, AgentType, NameSID, Icon, IconSecondary, npc_size, VFXSize, MovementVFXPrototypeSID, AimAssistParamsSID, MusicManagerCombatScore, ItemGeneratorPrototypeSID, MeshGeneratorPrototypeSID, CustomMeshGeneratorPrototypeSID, NPCPrototypeSID, FlashlightPrototypeSID, BinocularsParamsSID, ShouldGenerateStashClues, OfflineCombatWeight, NeedsPresetSID, CanProcessCorpses, PrepareForEmissionContextualAction, TremblingWhileEmissionContextualAction
SID: The block's name. Spawns, quests and summon abilities name the creature by it.
Blueprint: The actor that is spawned for the creature.
ID: Set on two blocks only: `Pseudogiant` (`7`) and `Rat` (`17`).
Faction: The faction the creature belongs to. Related creatures mostly share one: the three boars are `Boar`, the three bloodsuckers `Bloodsucker`, the two fleshes `Flesh`. The moldy blind dog has a faction of its own.
AgentType: The kind of creature, as the AI counts it. Variants keep their creature's type: all bloodsuckers are `Bloodsucker`, both fleshes are `Flesh`.
NameSID: The text key of the creature's name in the PDA statistics.
Icon: The large picture in the PDA statistics.
IconSecondary: The small picture in the PDA statistics.
npc_size: `0.7` for the tushkan, `1.3` to `1.5` for the fleshes, the deer, the boars, the chimera and the pseudogiant.
MovementVFXPrototypeSID: An entry of `MovementFXPrototypes.cfg`: the dust and splashes under its feet.
AimAssistParamsSID: An entry of `ObjAimAssistParamsPrototypes.cfg`: how controller aim assist treats the creature.
MusicManagerCombatScore: `3` for the tushkan, `7` for the blind dogs and the fleshes, `20` for ten others, from the bloodsuckers to the pseudogiant. Read from its name: how much the creature counts toward combat music.
ItemGeneratorPrototypeSID: What is found on the body: an entry of the item generators. Every `_Collar` variant uses `MutantElectrocollarGenerator`, and the summoned copies use `empty`.
BinocularsParamsSID: An entry of `ObjBinocularsParamsPrototypes.cfg`.
OfflineCombatWeight: From `1` for a rat to `100` for the pseudogiant. Read from its name: the creature's strength when a fight is settled away from the player.
NeedsPresetSID: An entry of `NPCNeedsPresetPrototypes.cfg`. The template uses `MutantGenericNeedsPreset`; nine creatures use `MutantGenericNeedsNoExpansionPreset`.
CanProcessCorpses: `false` in the template, `true` on the creatures that feed on bodies. See `ProcessCorpseSubjectFeatureData` under Behaviour.
PrepareForEmissionContextualAction: The contextual action the creature plays as an emission approaches.
TremblingWhileEmissionContextualAction: The contextual action the creature plays during an emission.
```

### Senses and threat

Each of these names an entry of a file on the [AI and combat](/config/ai) page.

```config keys ObjPrototypes/MutantBase, ObjPrototypes/AshyBloodsucker, ObjPrototypes/BlindDog, ObjPrototypes/Bloodsucker, ObjPrototypes/Boar, ObjPrototypes/BoggyFlesh, ObjPrototypes/Burer, ObjPrototypes/Cat, ObjPrototypes/Chimera, ObjPrototypes/Controller, ObjPrototypes/Deer, ObjPrototypes/Flesh, ObjPrototypes/HelmedBoar, ObjPrototypes/MoldyBlindDog, ObjPrototypes/Poltergeist, ObjPrototypes/PorcupineBoar, ObjPrototypes/PrologueBloodsucker, ObjPrototypes/PseudoDog, ObjPrototypes/Pseudogiant, ObjPrototypes/RatSwarm, ObjPrototypes/Snork, ObjPrototypes/Tushkan
@only HearingSensorPrototypeSID, VisionScannerPrototypeSID, FlairSensorPrototypeSID, MovementSensorSID, ThreatPrototypeSID, FlairParams
HearingSensorPrototypeSID: An entry of `AIPrototypes/HearingSensorPrototypes.cfg`. Set once, in the template, to `MutantsHearingSensor`.
VisionScannerPrototypeSID: An entry of `AIPrototypes/VisionScannerPrototypes.cfg`. The template sets `NoVision`, and the only creature files that write the key write `NoVision` again.
FlairSensorPrototypeSID: An entry of `AIPrototypes/FlairSensorPrototypes.cfg`: the creature's sense of smell. The template uses the blind dog's; the chimera, the flesh and the poltergeist have their own.
MovementSensorSID: An entry of `AIPrototypes/MovementSensorPrototypes.cfg`. Only the poltergeists use one.
ThreatPrototypeSID: An entry of `AIPrototypes/ThreatPrototypes.cfg`: how quickly the creature is alarmed and when it decides something is an enemy. The template uses `DefaultMutants`; bloodsuckers, blind dogs, the flesh and the snork have their own.
FlairParams: Smell switched on, with a radius, in the creature's own block. Set on the bloodsuckers and the snork.
```

### Health, stamina and speed

```config keys ObjPrototypes/MutantBase, ObjPrototypes/AshyBloodsucker, ObjPrototypes/BlindDog, ObjPrototypes/Bloodsucker, ObjPrototypes/Boar, ObjPrototypes/BoggyFlesh, ObjPrototypes/Burer, ObjPrototypes/Cat, ObjPrototypes/Chimera, ObjPrototypes/Controller, ObjPrototypes/Deer, ObjPrototypes/Flesh, ObjPrototypes/HelmedBoar, ObjPrototypes/MoldyBlindDog, ObjPrototypes/Poltergeist, ObjPrototypes/PorcupineBoar, ObjPrototypes/PrologueBloodsucker, ObjPrototypes/PseudoDog, ObjPrototypes/Pseudogiant, ObjPrototypes/RatSwarm, ObjPrototypes/Snork, ObjPrototypes/Tushkan
@only VitalParams, StaminaPerAction, MovementParams
VitalParams.MaxHP: Health. The per-creature values are in the table under "Where the creatures differ".
VitalParams.MaxSleepinessPoints: `57600` on every creature. GSC's comment in the file: "16*60*60".
VitalParams.RegenHP: Health regained over time. `0.05` on most creatures, `2` on the bloodsuckers, `0` on the summoned copies.
VitalParams.RegenHPDelayTimeSeconds: Read from its name: seconds without damage before health starts to come back.
StaminaPerAction: Read from its name: stamina spent by each kind of movement. The same six values in all fourteen files that set it; the snork adds five more.
MovementParams.WalkSpeed: In engine units a second. One unit is one centimetre.
MovementParams.RunSpeed: In engine units a second.
MovementParams.SprintSpeed: In engine units a second.
```

### Protection and damage taken

```config keys ObjPrototypes/MutantBase, ObjPrototypes/AshyBloodsucker, ObjPrototypes/BlindDog, ObjPrototypes/Bloodsucker, ObjPrototypes/Boar, ObjPrototypes/BoggyFlesh, ObjPrototypes/Burer, ObjPrototypes/Cat, ObjPrototypes/Chimera, ObjPrototypes/Controller, ObjPrototypes/Deer, ObjPrototypes/Flesh, ObjPrototypes/HelmedBoar, ObjPrototypes/MoldyBlindDog, ObjPrototypes/Poltergeist, ObjPrototypes/PorcupineBoar, ObjPrototypes/PrologueBloodsucker, ObjPrototypes/PseudoDog, ObjPrototypes/Pseudogiant, ObjPrototypes/RatSwarm, ObjPrototypes/Snork, ObjPrototypes/Tushkan
@only Protection, ArmorDifferenceCoefProjectiles, ArmorDifferenceCoefMeleeAttacks, IgnoreDamageType, IgnoreEmission, ShouldTriggerAnomalies, AnomalyRestrictionsIgnoreChance, ShouldAvoidDangerPolygons, BoneDamageMap, BoneDamageCoefficients, DeathHitImpulseMultiplier, DeathVelocityImpulseMultiplier
Protection: One number per kind of damage. In the shipped files only `Strike` is ever above zero.
Protection.Strike: Protection against bullets and blows. `1` on the weak creatures, up to `4` on the burer, the chimera, the controller and the pseudogiant.
ArmorDifferenceCoefProjectiles: Not measured in the game: a bullet's damage on this creature is multiplied by this number raised to the power of (the shot's armor piercing minus the creature's `Strike`). `1.5` in the template, `1.3` or `1.4` on five creatures.
ArmorDifferenceCoefMeleeAttacks: The same for melee hits. `1.0` in the template, which makes it do nothing.
IgnoreDamageType: A kind of damage the creature does not take. The template sets `IgnorePSY`.
IgnoreEmission: `true` on eleven creatures.
ShouldTriggerAnomalies: Read from its name: whether the creature sets off the anomalies it touches. `false` on ten creatures, `true` on the two summoned pseudodogs.
AnomalyRestrictionsIgnoreChance: Read from its name: the chance that the creature ignores the no-go areas round anomalies. `0.2` for the cat up to `0.7` for the fleshes.
BoneDamageMap: Which collision capsules of the body count as the head, or as the limbs.
BoneDamageCoefficients: The damage multiplier for a hit to the head, the body and the limbs.
BoneDamageCoefficients[].DamageCoef: Body and limbs are `1.0` on every creature. The head is `1.0`, `1.5` or `2.0`; see the table under "Where the creatures differ".
```

### Close attacks

These blocks say **when** an attack may start: how far the enemy must be, and at what angle. They hold no damage. The damage is in the ability the block names with its tag.

```config keys ObjPrototypes/MutantBase, ObjPrototypes/AshyBloodsucker, ObjPrototypes/BlindDog, ObjPrototypes/Bloodsucker, ObjPrototypes/Boar, ObjPrototypes/BoggyFlesh, ObjPrototypes/Burer, ObjPrototypes/Cat, ObjPrototypes/Chimera, ObjPrototypes/Controller, ObjPrototypes/Deer, ObjPrototypes/Flesh, ObjPrototypes/HelmedBoar, ObjPrototypes/MoldyBlindDog, ObjPrototypes/Poltergeist, ObjPrototypes/PorcupineBoar, ObjPrototypes/PrologueBloodsucker, ObjPrototypes/PseudoDog, ObjPrototypes/Pseudogiant, ObjPrototypes/RatSwarm, ObjPrototypes/Snork, ObjPrototypes/Tushkan
@only ClawAttackData, ClawAttackAnyAngleData, RunAttackData, JumpAttackData, ChargeActionData
ClawAttackData: The standing attack: a claw swipe or a bite.
ClawAttackData.AttacksConditions: One entry per attack the block can choose from. Most creatures have two: the plain attack, and a turning attack for an enemy behind them.
ClawAttackData.AttacksConditions[].AbilityTag: The tag of the ability to start. It must match an `ActivationTag` in the creature's `Abilities` list.
ClawAttackData.StartAttackMinDistance: The nearest the enemy may be for the attack to start.
ClawAttackData.StartAttackMaxDistance: The farthest the enemy may be for the attack to start.
ClawAttackData.AttackSyncTag: A token of the combat synchronizer: `TokenTag.Melee` on every creature. See [AI and combat](/config/ai).
ClawAttackAnyAngleData: A second standing attack with no limit on the angle. Only the two blind dogs have it.
RunAttackData: The attack made on the run, from farther away.
JumpAttackData: The leaping attack.
ChargeActionData: The charge of the boars, the deer and the pseudogiant. GSC's comment in the file: "Charge action".
ChargeActionData.SyncTag: `TokenTag.Ability.Knockdown` on all five.
```

### Special attacks

```config keys ObjPrototypes/MutantBase, ObjPrototypes/AshyBloodsucker, ObjPrototypes/BlindDog, ObjPrototypes/Bloodsucker, ObjPrototypes/Boar, ObjPrototypes/BoggyFlesh, ObjPrototypes/Burer, ObjPrototypes/Cat, ObjPrototypes/Chimera, ObjPrototypes/Controller, ObjPrototypes/Deer, ObjPrototypes/Flesh, ObjPrototypes/HelmedBoar, ObjPrototypes/MoldyBlindDog, ObjPrototypes/Poltergeist, ObjPrototypes/PorcupineBoar, ObjPrototypes/PrologueBloodsucker, ObjPrototypes/PseudoDog, ObjPrototypes/Pseudogiant, ObjPrototypes/RatSwarm, ObjPrototypes/Snork, ObjPrototypes/Tushkan
@only ShortJumpAttackData, LongJumpAttackData, KickAttackData, ShockwaveAttackData, ThrowActionData, AttackParams, MeleeAttackData
ShortJumpAttackData: The chimera's short pounce.
LongJumpAttackData: The chimera's long pounce.
KickAttackData: The snork's kick.
ShockwaveAttackData: The pseudogiant's ground slam.
ThrowActionData: The pseudogiant's thrown object. The `_Collar` variant is the block that switches it on.
AttackParams: The melee settings of the base object. The template fills them in, and four creatures override parts.
AttackParams.MutantAttackParams.JumpAttack.MaxAttackAngle: GSC's comment in the file: "angle between Attacker-Attacked actors line and AttackerForwardVector".
```

### Moving in a fight

```config keys ObjPrototypes/MutantBase, ObjPrototypes/AshyBloodsucker, ObjPrototypes/BlindDog, ObjPrototypes/Bloodsucker, ObjPrototypes/Boar, ObjPrototypes/BoggyFlesh, ObjPrototypes/Burer, ObjPrototypes/Cat, ObjPrototypes/Chimera, ObjPrototypes/Controller, ObjPrototypes/Deer, ObjPrototypes/Flesh, ObjPrototypes/HelmedBoar, ObjPrototypes/MoldyBlindDog, ObjPrototypes/Poltergeist, ObjPrototypes/PorcupineBoar, ObjPrototypes/PrologueBloodsucker, ObjPrototypes/PseudoDog, ObjPrototypes/Pseudogiant, ObjPrototypes/RatSwarm, ObjPrototypes/Snork, ObjPrototypes/Tushkan
@only MoveToEnemyActionData, RetreatActionData, RetreatDuration, RetreatRadius, DamageAccumulatedToRetreat, DamageAccumulationDurationSeconds, FlankThreatActionData, PrepareForAttackActionData, RoarActionData, ChangeCombatLocationActionData, MutantCoverSelectorFeatureData, MutantAmbushParameters, MutantEscapeParameters, EnemyValidationActionParams
MoveToEnemyActionData: Closing in on the enemy.
RetreatActionData: Backing off after being hurt.
RetreatActionData.DamageAccumulatedToRetreat: Read from its name: the damage that makes the creature retreat, if taken within `DamageAccumulationDurationSeconds`. `1000` on seven creatures, and for all of those but the pseudogiant that is more than their whole health.
RetreatActionData.RetreatRadius: How far it backs off.
RetreatActionData.RetreatCooldown: Seconds before it may retreat again.
RetreatDuration: The controller writes its four retreat values at the top level of the block and has no `RetreatActionData`.
FlankThreatActionData: Circling to the side of the enemy.
PrepareForAttackActionData: Circling the enemy at a distance before going in.
RoarActionData: When the creature may roar, howl or squeak at the enemy.
RoarActionData.bEnaable: Spelled this way in the file. Only `Blinddog_Collar` writes it, as `false`.
MutantCoverSelectorFeatureData: How the creature picks something to hide behind.
MutantCoverSelectorFeatureData.MinimalCoverSize: The smallest object that counts as cover, from `60` to `180`.
MutantCoverSelectorFeatureData.SafeDistanceToExplosives: GSC's comment in the file: "Distance from cover candidate to explosive at which cover should be rejected (value <= 0 will ignore explosives check)".
MutantCoverSelectorFeatureData.SafeDistanceToEnemy: GSC's comment in the file: "Distance from cover candidate to enemy at which cover should be rejected (value <= 0 will ignore enemy safe distance check)".
MutantCoverSelectorFeatureData.EffectiveDistanceToEnemy: GSC's comment in the file: "Preffered maximum distance from cover to enemy (value <= 0 will ignore enemy effective distance check)".
MutantCoverSelectorFeatureData.ExplorationRadius: GSC's comment in the file: "Max cover exploration radius". A number in two files, and a `Min` and `Max` pair in the poltergeist's.
MutantCoverSelectorFeatureData.MinResampleDelay: GSC's comment in the file: "Minimum delay at which covers should be reexplored even if Input Parameters did not change".
MutantAmbushParameters: Lying in wait for the enemy.
MutantEscapeParameters: Running away. Set in the template and overridden by the tushkan, which sets `SquadLostFractionToEscape` to `70%` where the template has `100%`.
EnemyValidationActionParams: Going to check a place where an enemy was noticed. Only the snork fills the block in. The two blind dogs set one contextual action, `BlindDogSniff`; the deer and the tushkan set an empty list; the poltergeist sets `GenerateValidationLocations` to `false`.
EnemyValidationActionParams.PossibleContextualActions: GSC's comment in the file: "Names of spawneable contextual actions agent can play while waiting in validation location".
EnemyValidationActionParams.MinDistanceToValidationPoint: GSC's comment in the file: "Minimal distance to validation points at which agent can start validating point with sensors".
EnemyValidationActionParams.PointsSpreadDistance: GSC's comment in the file: "Spread distance for generated validation points".
EnemyValidationActionParams.MinValidationTimeAtLocation: GSC's comment in the file: "How long agent should wait at selected validation point once it is validated".
EnemyValidationActionParams.GroupSpreadingMinDistance: GSC's comment in the file: "Min distance between agents in group for points validation".
EnemyValidationActionParams.MinAdditionalValidationPoints: GSC's comment in the file: "Minimum additional points to generate around Last known enemy location".
EnemyValidationActionParams.WaitForContextualAction: GSC's comment in the file: "Should agent wait for contextual action to complete before proceeding to next point validation".
```

### Jumps and dodges

Three creatures leap about the battlefield: the cat, the chimera and the snork. These blocks are theirs alone, and `BlinkTeleportActionData` is the cat's alone.

```config keys ObjPrototypes/MutantBase, ObjPrototypes/AshyBloodsucker, ObjPrototypes/BlindDog, ObjPrototypes/Bloodsucker, ObjPrototypes/Boar, ObjPrototypes/BoggyFlesh, ObjPrototypes/Burer, ObjPrototypes/Cat, ObjPrototypes/Chimera, ObjPrototypes/Controller, ObjPrototypes/Deer, ObjPrototypes/Flesh, ObjPrototypes/HelmedBoar, ObjPrototypes/MoldyBlindDog, ObjPrototypes/Poltergeist, ObjPrototypes/PorcupineBoar, ObjPrototypes/PrologueBloodsucker, ObjPrototypes/PseudoDog, ObjPrototypes/Pseudogiant, ObjPrototypes/RatSwarm, ObjPrototypes/Snork, ObjPrototypes/Tushkan
@only JumpActionData, SideJumpActionData, JumpToEnemyActionData, FlyThroughData, EscapeIsolatedNavmeshActionData, BlinkTeleportActionData
JumpActionData: A jump from one place to another.
SideJumpActionData: A dodge to the side.
JumpToEnemyActionData: A jump that lands next to the enemy.
FlyThroughData: A leap past the enemy that hits on the way through.
EscapeIsolatedNavmeshActionData: A jump out of a spot the creature cannot walk out of.
BlinkTeleportActionData: The cat's teleport.
```

### Behaviour

```config keys ObjPrototypes/MutantBase, ObjPrototypes/AshyBloodsucker, ObjPrototypes/BlindDog, ObjPrototypes/Bloodsucker, ObjPrototypes/Boar, ObjPrototypes/BoggyFlesh, ObjPrototypes/Burer, ObjPrototypes/Cat, ObjPrototypes/Chimera, ObjPrototypes/Controller, ObjPrototypes/Deer, ObjPrototypes/Flesh, ObjPrototypes/HelmedBoar, ObjPrototypes/MoldyBlindDog, ObjPrototypes/Poltergeist, ObjPrototypes/PorcupineBoar, ObjPrototypes/PrologueBloodsucker, ObjPrototypes/PseudoDog, ObjPrototypes/Pseudogiant, ObjPrototypes/RatSwarm, ObjPrototypes/Snork, ObjPrototypes/Tushkan
@only CamperFeatureData, ChaserFeatureData, PeacefulChatterFeatureData, ProcessCorpseSubjectFeatureData, ProcessCorpseObjectFeatureData, InvisibilityFeatureData, CombatSummonFeatureData, SpawnPhantomParams, ShieldFeatureData, ShieldActionData, DeathHandlerFeatureData, SleepinessActivationDistance, SleepinessDeactivationDistance, InstanceDamageData, DoorTransitionSettings
CamperFeatureData: Read from its names: an enemy that stays within `CamperRadius` for `TimeToAssumeAsCamper` seconds counts as camping. The ability that answers is `BerserkAbilityCamper`, which clears the claw and bite cooldowns.
CamperFeatureData.TimeToAssumeAsCamper: `10` on nine blocks, `2` to `40` on six. `MistBloodsucker`, the controller and the deer have `10000` or more, which in effect switches it off.
ChaserFeatureData: Read from its names: the same for an enemy who keeps close while the creature moves. The ability that answers is `BerserkAbilityChaser`, which clears six attack cooldowns.
PeacefulChatterFeatureData: Read from its name: the distances at which the creature's idle sounds start and stop.
ProcessCorpseSubjectFeatureData: How the creature feeds on a body: the contextual action it plays, and which bodies it accepts.
ProcessCorpseObjectFeatureData: Read from its name: how the creature's own body is approached by something that feeds on it. A bone and a distance.
InvisibilityFeatureData: The bloodsuckers' cloak: how long fading in and out takes, and how much a hit shows them.
InvisibilityFeatureData.EnterInvisibilityAbility: Only `Bloodsucker_Collar` sets it, to the tag of its anomaly ability.
CombatSummonFeatureData: The tag of the ability that calls in helpers. The pseudodog, the cat, the deer and one controller variant have it.
SpawnPhantomParams: The psi phantom of the creature: its actor, the tag of its attack and the distances it attacks from.
ShieldFeatureData: Read from its names: the burer raises its shield after `DamageAccumulationThreshold` damage within `DamageAccumulationTime` seconds.
ShieldActionData: When the collared blind dog raises its shield: the distance and the angle to the enemy. The two plain dogs have the block with `Enabled = false`.
DeathHandlerFeatureData: Effects given to the player when the creature dies. Only the cat has it.
InstanceDamageData: The rat swarm's damage. GSC's comments in the file: "Damage is calculated as num attacking instances * InstanceDamageData * DeltaTime" and "Make sure to enter damage values in units / second".
DoorTransitionSettings: How the rat swarm passes a door.
```

### The ability list

```config keys ObjPrototypes/MutantBase, ObjPrototypes/AshyBloodsucker, ObjPrototypes/BlindDog, ObjPrototypes/Bloodsucker, ObjPrototypes/Boar, ObjPrototypes/BoggyFlesh, ObjPrototypes/Burer, ObjPrototypes/Cat, ObjPrototypes/Chimera, ObjPrototypes/Controller, ObjPrototypes/Deer, ObjPrototypes/Flesh, ObjPrototypes/HelmedBoar, ObjPrototypes/MoldyBlindDog, ObjPrototypes/Poltergeist, ObjPrototypes/PorcupineBoar, ObjPrototypes/PrologueBloodsucker, ObjPrototypes/PseudoDog, ObjPrototypes/Pseudogiant, ObjPrototypes/RatSwarm, ObjPrototypes/Snork, ObjPrototypes/Tushkan
@only Abilities, SequentialAbilities, SequentialAbilitiesActionData
Abilities: Every ability the creature may use. One named entry per ability; by habit the entry is named after the ability.
Abilities.<name>.SID: The ability: a block of the creature's ability file, or of `AbilityPrototypes.cfg` for the shared ones such as `BerserkAbilityCamper`.
Abilities.<name>.ActivationTag: The tag the behaviour blocks use to start it.
SequentialAbilities: For the burer, the controller and the poltergeists, which fight with a rotation of abilities and not with attack blocks: the tags they rotate through. GSC's comment in the file: "Allowed sequential abilities go here".
SequentialAbilitiesActionData: Whether the creature turns to face its target while it uses them.
```

### Keys only the snork sets

The snork walks on two legs, and its file is the only creature file that touches the keys the base object has for human characters: vaulting, stealth, weight limits and what happens when it is raised as a zombie. They are described with the base object on [The player character](/config/player).

```config keys ObjPrototypes/MutantBase, ObjPrototypes/AshyBloodsucker, ObjPrototypes/BlindDog, ObjPrototypes/Bloodsucker, ObjPrototypes/Boar, ObjPrototypes/BoggyFlesh, ObjPrototypes/Burer, ObjPrototypes/Cat, ObjPrototypes/Chimera, ObjPrototypes/Controller, ObjPrototypes/Deer, ObjPrototypes/Flesh, ObjPrototypes/HelmedBoar, ObjPrototypes/MoldyBlindDog, ObjPrototypes/Poltergeist, ObjPrototypes/PorcupineBoar, ObjPrototypes/PrologueBloodsucker, ObjPrototypes/PseudoDog, ObjPrototypes/Pseudogiant, ObjPrototypes/RatSwarm, ObjPrototypes/Snork, ObjPrototypes/Tushkan
@only StaminaPerActionLightOverweight, VaultingParams, StealthParams, BoneBleedingCoefficients, SkeletalMeshTraceBoneMap, AIVisionTargetParams, DisableMovementWeightThreshold, AgentBehaviourParameters, ZombieBehaviourParameters, PostResurrectionEffects
DisableMovementWeightThreshold: GSC's comment in the file: "One can specify blocking movement actions for certain weight status".
VaultingParams.VaultOverLandOffset: GSC's comment in the file: "offset from obstacle behind character when landing after vault over action".
VaultingParams.MinForwardAxisInputValue: GSC's comment in the file: "Minimum forward input that allows vaulting [0, 1]".
```

## Where the creatures differ

### Health, speed and toughness

A dash means the block does not write the key and keeps what it inherits. For `OfflineCombatWeight` that is the template's `8`.

| Block | MaxHP | Walk | Run | Sprint | Strike | Head hit | Offline weight |
|---|---|---|---|---|---|---|---|
| `MutantBase` | 300 | 140 | 300 | 470 | 1 | - | 8 |
| `Tushkan` | 19 | 200 | 400 | 550 | 1 | x1 | 2 |
| `Rat` | 60 | 400 | 400 | 400 | 1 | - | 1 |
| `Blinddog` | 63 | 150 | 600 | 600 | 1 | x1.5 | 5 |
| `MoldyBlinddog` | 63 | 150 | 600 | 600 | 1 | x1.5 | - |
| `Snork` | 150 | 200 | 450 | 620 | 3 | x2 | 20 |
| `PrologueBloodsucker` | 200 | 300 | 750 | 900 | 2 | x2 | - |
| `Flesh` | 280 | 320 | 400 | 400 | 1 | x1.5 | - |
| `BoggyFlesh` | 280 | 320 | 400 | 400 | 1 | x1.5 | - |
| `Boar` | 300 | 180 | 535 | 750 | 1 | x1 | 18 |
| `HelmedBoar` | 300 | 180 | 535 | 750 | 1 | x1 | - |
| `PorcupineBoar` | 300 | 180 | 535 | 750 | 1 | x1 | - |
| `PseudoDogBase` | 300 | 300 | 480 | 550 | 3 | - | 30 |
| `Bayun` (the cat) | 400 | 300 | 450 | 570 | 3 | x2 | 25 |
| `Burer` | 400 | 150 | 200 | 300 | 4 | x2 | 40 |
| `Poltergeist` | 400 | 400 | 650 | 800 | 3 | - | 20 |
| `Bloodsucker` | 500 | 300 | 750 | 900 | 2 | x2 | 25 |
| `AshyBloodsucker` | 500 | 300 | 750 | 900 | 2 | x2 | - |
| `Controller` | 500 | 150 | 200 | 300 | 4 | - | 60 |
| `Deer` | 600 | 200 | 750 | 700 | 3 | - | 75 |
| `Chimera` | 1400 | 275 | 650 | 800 | 4 | x2 | 75 |
| `Pseudogiant` | 2500 | 200 | 640 | 500 | 4 | - | 100 |

Three variants change health and nothing else in this table: `MistBloodsucker` has `1000`, the cat's summoned copy `Bayun_Collar_Clone` has `5`, and the two summoned pseudodogs have `1`.

Several creatures are plain copies as far as these numbers go. The three boars are identical here, and so are the two fleshes, the two blind dogs, and the bloodsucker with its ashy twin. They differ in their models and, in places, in their abilities.

### The variants

| Variant | What it changes from its creature |
|---|---|
| `Blinddog_Collar`, `Bloodsucker_Collar`, `Bayun_Collar`, `Controller_Collar`, `Pseudogiant_Collar`, `Snork_Collar` | The body loot becomes `MutantElectrocollarGenerator`, and one behaviour or ability is added or switched on: the dog's shield is switched on, the bloodsucker gets an anomaly ability to go invisible with, the cat gets a summon, the controller a psi attack, the pseudogiant's throw is switched on, and the snork's jump attack is swapped for another. |
| `MistBloodsucker` | `1000` health, and its own set of attack abilities with longer cooldowns. |
| `Burer_ShootingSpecial` | The burer without its two throw abilities, and with its own versions of the two weapon abilities. |
| `Bayun_Collar_Clone` | The copy the collared cat summons: `5` health and no loot. |
| `Bayun_E10_MQ01` | A quest cat with its own three trick sounds. |
| `Controller_Deer` | A controller whose one added ability is the deer's summon. |
| `Poltergeist_Electro`, `Poltergeist_Toxic`, `Poltergeist_Fire`, `Poltergeist_YanivToxicRozliv` | The anomaly the poltergeist sets off, and the passive attack that goes with it. |
| `Poltergeist_Explosives` | A poltergeist that throws only explosives. |
| `PseudoDog` | The real pseudodog. `PseudoDogBase` holds the shared numbers and has an empty ability list. |
| `PseudoDogCombatSummon`, `PseudoDogRetreatSummon` | The phantom dogs a pseudodog calls: `1` health, no loot. |
| `RatSwarm_75`, `RatSwarm_150`, `RatSwarm_225`, `RatSwarm_300` | Nothing: each sets only its `SID`. GSC's comment in the file: "Ditto as legacy Rat proto". |

## The ability files

```config file AbilityPrototypes/AshyBloodsuckerAbilities, AbilityPrototypes/BlindDogAbilities, AbilityPrototypes/BloodsuckerAbilities, AbilityPrototypes/BoarAbilities, AbilityPrototypes/BoggyFleshAbilities, AbilityPrototypes/BurerAbilities, AbilityPrototypes/CatAbilities, AbilityPrototypes/ChimeraAbilities, AbilityPrototypes/ControllerAbilities, AbilityPrototypes/DeerAbilities, AbilityPrototypes/FleshAbilities, AbilityPrototypes/HelmedBoarAbilities, AbilityPrototypes/MoldyBlindDogAbilities, AbilityPrototypes/PoltergeistAbilities, AbilityPrototypes/PorcupineBoarAbilities, AbilityPrototypes/PrologueBloodsuckerAbilities, AbilityPrototypes/PseudoDogAbilities, AbilityPrototypes/PseudogiantAbilities, AbilityPrototypes/SnorkAbilities, AbilityPrototypes/TushkanAbilities
One file per creature, each holding that creature's attacks, roars, jumps and special abilities.
```

One block is one ability. A handful of shared abilities live in `AbilityPrototypes.cfg`, one folder up, which is covered on [NPCs and factions](/config/npcs): the base attack that most attacks inherit, the two berserk abilities, and the base phantom attack. The rat swarm has no ability file; its damage is in its object file.

An attack looks like this.

```cfg
Boar_ClawAttack : struct.begin {refurl=../AbilityPrototypes.cfg;refkey=[0]}
   SID = Boar_ClawAttack
   AbilityType = EAbility::Attack

   // Using it starts these cooldowns. The first is its own.
   CooldownTag = Ability.Cooldown.ClawAttack
   TriggeredCooldowns : struct.begin
      [0] : struct.begin
         CooldownTag = Ability.Cooldown.ClawAttack
         Duration = 10.f
      struct.end
      [1] : struct.begin
         CooldownTag = Ability.Cooldown.RunAttack
         Duration = 8.f
      struct.end
   struct.end

   // What the target suffers on a hit, besides the damage.
   Effects : struct.begin
      [0] : struct.begin
         EffectPrototypeSID = MutantHitStagger
         Chance = 1.f
      struct.end
   struct.end

   Damage = 20
   ArmorPiercing = 1.f
   Bleeding = 30.0f
   DamageSource = EDamageSource::CutSmall

   Montages : struct.begin
      [*] = AnimMontage'/Game/_STALKER2/Animations/Creatures/Boar/AnimSequences/combat/attack/MG_boar_attack_left.MG_boar_attack_left'
   struct.end
struct.end
```

An ability has a cooldown tag of its own, and using it can start any number of other cooldowns. That is how one attack holds back another: the boar's claw attack above also puts its run attack on hold for eight seconds.

### Keys every ability can have

```config keys AbilityPrototypes/AshyBloodsuckerAbilities, AbilityPrototypes/BlindDogAbilities, AbilityPrototypes/BloodsuckerAbilities, AbilityPrototypes/BoarAbilities, AbilityPrototypes/BoggyFleshAbilities, AbilityPrototypes/BurerAbilities, AbilityPrototypes/CatAbilities, AbilityPrototypes/ChimeraAbilities, AbilityPrototypes/ControllerAbilities, AbilityPrototypes/DeerAbilities, AbilityPrototypes/FleshAbilities, AbilityPrototypes/HelmedBoarAbilities, AbilityPrototypes/MoldyBlindDogAbilities, AbilityPrototypes/PoltergeistAbilities, AbilityPrototypes/PorcupineBoarAbilities, AbilityPrototypes/PrologueBloodsuckerAbilities, AbilityPrototypes/PseudoDogAbilities, AbilityPrototypes/PseudogiantAbilities, AbilityPrototypes/SnorkAbilities, AbilityPrototypes/TushkanAbilities
@only SID, AbilityType, CooldownTag, TriggeredCooldowns, ConditionalCooldowns, MinCooldown, MaxCooldown, CooldownMin, CooldownMax, AbilityTags, CancelAbilitiesWithTag, RemoveCooldownTags, Effects, EffectsRadius, EffectsDistanced, Montages, MontagesMove, EnemyVisibilityParams, DebugTag
SID: The ability's name. A creature's `Abilities` list refers to it.
AbilityType: What kind of ability this is. It decides which of the other keys are read. The kinds each creature has are in the table below.
CooldownTag: The cooldown the ability itself waits on.
TriggeredCooldowns: The cooldowns that using the ability starts: a tag and a number of seconds each. GSC's comment in the file: "Another cooldowns can be added".
TriggeredCooldowns[].bForce: Set to `true` in two files.
ConditionalCooldowns: Cooldowns that depend on how the ability ended: one list for success, one for failure. Only the chimera uses it.
AbilityTags: Tags the ability carries, so that another ability can cancel it.
CancelAbilitiesWithTag: The tags of the abilities this one cancels. The `Empty` abilities exist for this: `CancelCharge` stops a charge, `CancelBerserkCamper_Boar` ends a berserk.
RemoveCooldownTags: Read from its name: cooldowns the ability clears at once. The berserk abilities are the ones that have it.
Effects: Effects applied to the target: an entry of `EffectPrototypes.cfg` and a chance each. Knockdown, stagger and camera shake are all done this way.
EffectsRadius: Set on roars, howls and squeaks: how far their effects reach.
EffectsDistanced: Effects that depend on how far the target is: each has its own distance window.
Montages: The animations of the ability. Several attacks list a left and a right version.
MontagesMove: A second list of animations, on some jumps and charges.
EnemyVisibilityParams: Conditions on seeing the enemy before the ability may start.
EnemyVisibilityParams.DistanceRange: GSC's comment in the file: "Distance at which agent can start an ability".
EnemyVisibilityParams.CanSeeThroughOcluders: GSC's comment in the file: "Ability can be started even if enemy behind the wall".
```

### Attacks

```config keys AbilityPrototypes/AshyBloodsuckerAbilities, AbilityPrototypes/BlindDogAbilities, AbilityPrototypes/BloodsuckerAbilities, AbilityPrototypes/BoarAbilities, AbilityPrototypes/BoggyFleshAbilities, AbilityPrototypes/BurerAbilities, AbilityPrototypes/CatAbilities, AbilityPrototypes/ChimeraAbilities, AbilityPrototypes/ControllerAbilities, AbilityPrototypes/DeerAbilities, AbilityPrototypes/FleshAbilities, AbilityPrototypes/HelmedBoarAbilities, AbilityPrototypes/MoldyBlindDogAbilities, AbilityPrototypes/PoltergeistAbilities, AbilityPrototypes/PorcupineBoarAbilities, AbilityPrototypes/PrologueBloodsuckerAbilities, AbilityPrototypes/PseudoDogAbilities, AbilityPrototypes/PseudogiantAbilities, AbilityPrototypes/SnorkAbilities, AbilityPrototypes/TushkanAbilities
@only Damage, ArmorDamage, ArmorPiercing, Bleeding, BleedingChanceIncrement, DamageSource, DamageType, AttackCollisionProfile, CollisionProfileName, HitDetectionDistance, HitDetectionAngle, MaxAttacksInSeries, DamageParams, AttackConditions, AttackConditionName
Damage: The damage of a hit, before the target's protection. The base attack in `AbilityPrototypes.cfg` also sets `NPCDamageMultiplier = 2`, which no creature file changes.
ArmorDamage: How much the hit wears the target's armor.
ArmorPiercing: The piercing of the hit, set against the target's protection. `1` on the weak creatures, up to `4` on the burer, the chimera and the controller.
Bleeding: The bleeding a hit causes.
BleedingChanceIncrement: `.1` on most attacks.
DamageSource: The kind of wound, as an entry of `DamageSourcePrototypes.cfg`.
AttackCollisionProfile: Blank on half of the attacks and `AgentIgnoreUnits` on the rest. One block has `BlockAll`.
HitDetectionDistance: Read from its name: how far in front of the creature the hit reaches.
HitDetectionAngle: Read from its name: the angle of the hit zone, in degrees. `45` on most attacks.
MaxAttacksInSeries: Read from its name: how many times in a row the attack may repeat. `1` to `3`.
DamageParams: The charge abilities keep their damage in a block of this name and not at the top level.
AttackConditions: Distance and angle conditions kept in the ability itself.
```

### Jumps

The cat, the chimera and the snork do their leaping with `LongJump` abilities, and the bloodsuckers and fleshes have jump attacks. These keys belong to them.

```config keys AbilityPrototypes/AshyBloodsuckerAbilities, AbilityPrototypes/BlindDogAbilities, AbilityPrototypes/BloodsuckerAbilities, AbilityPrototypes/BoarAbilities, AbilityPrototypes/BoggyFleshAbilities, AbilityPrototypes/BurerAbilities, AbilityPrototypes/CatAbilities, AbilityPrototypes/ChimeraAbilities, AbilityPrototypes/ControllerAbilities, AbilityPrototypes/DeerAbilities, AbilityPrototypes/FleshAbilities, AbilityPrototypes/HelmedBoarAbilities, AbilityPrototypes/MoldyBlindDogAbilities, AbilityPrototypes/PoltergeistAbilities, AbilityPrototypes/PorcupineBoarAbilities, AbilityPrototypes/PrologueBloodsuckerAbilities, AbilityPrototypes/PseudoDogAbilities, AbilityPrototypes/PseudogiantAbilities, AbilityPrototypes/SnorkAbilities, AbilityPrototypes/TushkanAbilities
@only CriticalDamageThreshold, MaxIntervalBetweenDamage, TimeLimit, BonesDamageSet, IgnoredCalibersSet, CalculateDamageOnlyFromPlayer, ShiftbyX, MinHeightAboveGround, MaxHeightAboveGround, DamageRadius, DamageCurve, MaxZDifference
CriticalDamageThreshold: Read from the keys round it: damage taken during the jump that breaks it off. `999999` on seven of the nine blocks that set it, which in effect switches it off; `20` on the other two.
BonesDamageSet: The body regions where that damage counts.
IgnoredCalibersSet: Calibers whose hits do not count toward it. The shipped lists are the two pistol calibers, `A918` and `A919`.
MaxZDifference: GSC's comment in the file: "no limit on Z difference or angle, only distance".
```

### Special abilities

Everything else belongs to one creature or a few. The "Only in" notes say which.

- The **burer**, the **poltergeist** and the **pseudogiant** throw things: the `ThrowAbility...` and `SpawnAbility...` keys, the levitation keys, and the rows shown as *name*, which are pairs or triples of numbers (`X`, `Y`, sometimes `Z`) under names such as `ThrowAbilityDistance` and `ThrowAbilityDamage`.
- The **burer** also pulls weapons out of hands and fires them: `PossessedWeaponParams` and the three `...VisibilityParams` blocks. GSC's comments in the file call these the line of sight tests between the burer and the weapon, the burer and the enemy, and the weapon and the enemy.
- The **burer**, the **poltergeist** and the collared **blind dog** raise shields: `ShieldParams`.
- The **poltergeist** and the collared **bloodsucker** set off anomalies: `Anomalies`, `AnomalyLifetime`, `SpawnRadius`.
- The **cat** has trick sounds, a teleport and a sleep aura: `AkEvents`, the `Blink...` keys, `Radius`.
- The **cat**, the **deer** and the **pseudodog** summon helpers: `SummonParams`.
- The **controller** has the psi strike and raises the dead: the `PlayerLookAt...` keys, `PsyAbilityAimOffset`, `ZombificationType`.

```config keys AbilityPrototypes/AshyBloodsuckerAbilities, AbilityPrototypes/BlindDogAbilities, AbilityPrototypes/BloodsuckerAbilities, AbilityPrototypes/BoarAbilities, AbilityPrototypes/BoggyFleshAbilities, AbilityPrototypes/BurerAbilities, AbilityPrototypes/CatAbilities, AbilityPrototypes/ChimeraAbilities, AbilityPrototypes/ControllerAbilities, AbilityPrototypes/DeerAbilities, AbilityPrototypes/FleshAbilities, AbilityPrototypes/HelmedBoarAbilities, AbilityPrototypes/MoldyBlindDogAbilities, AbilityPrototypes/PoltergeistAbilities, AbilityPrototypes/PorcupineBoarAbilities, AbilityPrototypes/PrologueBloodsuckerAbilities, AbilityPrototypes/PseudoDogAbilities, AbilityPrototypes/PseudogiantAbilities, AbilityPrototypes/SnorkAbilities, AbilityPrototypes/TushkanAbilities
@skip SID, AbilityType, CooldownTag, TriggeredCooldowns, ConditionalCooldowns, MinCooldown, MaxCooldown, CooldownMin, CooldownMax, AbilityTags, CancelAbilitiesWithTag, RemoveCooldownTags, Effects, EffectsRadius, EffectsDistanced, Montages, MontagesMove, EnemyVisibilityParams, DebugTag, Damage, ArmorDamage, ArmorPiercing, Bleeding, BleedingChanceIncrement, DamageSource, DamageType, AttackCollisionProfile, CollisionProfileName, HitDetectionDistance, HitDetectionAngle, MaxAttacksInSeries, DamageParams, AttackConditions, AttackConditionName, CriticalDamageThreshold, MaxIntervalBetweenDamage, TimeLimit, BonesDamageSet, IgnoredCalibersSet, CalculateDamageOnlyFromPlayer, ShiftbyX, MinHeightAboveGround, MaxHeightAboveGround, DamageRadius, DamageCurve, MaxZDifference
MinAbilityDuration: GSC's comment in the file: "Minimum time should spend preparing ability".
SpawnAbilityFrontAngle: GSC's comment in the file: "Has to be from 0 to 360".
MaxObjCount: GSC's comment in the file: "Max object count in queue".
RequiredObjTypeList: GSC's comment in the file: "List of object types to init set ability".
OptionalObjTypeList: GSC's comment in the file: "List of object types that can be additionally queried after ability initiated", and "NOTE: Combined with RequiredObjTypeList".
SummonParams.SummonObjects[].PrototypeSID: The creature that is summoned: a block of a creature file. The cat summons `Bayun_Collar_Clone`, the pseudodog its two summon variants, the deer a mix of ordinary mutants.
SummonParams.SummonObjects[].PsyNPCType: GSC's comment in the file: "Leaving here for self documentation so gd aware that option to spawn psy npc is available".
PlayerLookAtBoneName: GSC's comment in the file: "Joint on Controller skeleton to LookAt during PSY Attack".
PlayerLookAtPresetName: GSC's comment in the file: "You can change profile settings in AnimBP_Player".
VitalCooldownCurve: GSC's comment in the file: "Cooldown coeficient curve".
GravityForce: GSC's comment in the file: "Variables below are responsible for force and impulse of pulling Player to the center".
```

### Which creature has which kind of ability

Counted from the 20 files, with each block's kind followed through the block it inherits.

| File | Kinds of ability, with how many blocks |
|---|---|
| `AshyBloodsuckerAbilities.cfg` | Attack 6, Roar 2, Empty 2 |
| `BlindDogAbilities.cfg` | Attack 8, Roar 2, Berserk 2, Shield 1, Empty 2 |
| `BloodsuckerAbilities.cfg` | Attack 12, Roar 2, ActivateAnomaly 1, Empty 2 |
| `BoarAbilities.cfg` | Attack 6, Roar 2, Charge 1, Empty 3 |
| `BoggyFleshAbilities.cfg` | Attack 3, Roar 2, Empty 2 |
| `BurerAbilities.cfg` | Attack 1, Shield 1, Throw 1, ThrowQueue 1, WeaponDrag 2, WeaponRiseAndShoot 2, Empty 2 |
| `CatAbilities.cfg` | Attack 3, LongJump 5, TrickSound 6, Roar 1, Summon 1, BlinkTeleport 1, AuraEffect 1, Empty 2 |
| `ChimeraAbilities.cfg` | Attack 6, LongJump 6, Roar 1, Empty 2 |
| `ControllerAbilities.cfg` | Attack 1, PSYStrike 2, Zombification 2, Roar 1, AuraEffect 1, Empty 2 |
| `DeerAbilities.cfg` | Attack 3, Charge 1, Roar 1, Summon 1, Berserk 1, Empty 1 |
| `FleshAbilities.cfg` | Attack 4, Roar 2, Empty 2 |
| `HelmedBoarAbilities.cfg` | Attack 5, Roar 2, Charge 1, Empty 3 |
| `MoldyBlindDogAbilities.cfg` | Attack 7, Roar 2, Berserk 2, Empty 2 |
| `PoltergeistAbilities.cfg` | ActivateAnomaly 5, AOEAttackPassive 4, Throw 3, Shield 1 |
| `PorcupineBoarAbilities.cfg` | Attack 5, Roar 2, Charge 1, Empty 3 |
| `PrologueBloodsuckerAbilities.cfg` | Attack 6, Roar 1, Empty 2 |
| `PseudoDogAbilities.cfg` | Attack 10, Roar 2, Summon 2, Empty 2 |
| `PseudogiantAbilities.cfg` | Attack 5, AoEAttack 1, Charge 1, Throw 1, Roar 1, Berserk 1, Empty 1 |
| `SnorkAbilities.cfg` | Attack 4, LongJump 6, Roar 2, Empty 2 |
| `TushkanAbilities.cfg` | Attack 3, Roar 1, Empty 2 |

What the kinds are used for in these files:

| Kind | Used for |
|---|---|
| `Attack` | Every ordinary hit: claw, bite, turn attack, run attack, jump attack, phantom attack. The dodges of the cat, the chimera and the snork are `Attack` blocks with no damage. |
| `Roar` | Roars, howls, grunts and squeaks, and the short "alerted" animation. |
| `LongJump` | Every jump of the cat, the chimera and the snork, whether it attacks or only moves. |
| `Charge` | The charge of the boars, the deer and the pseudogiant. |
| `Empty` | Blocks that do nothing themselves. They cancel another ability and start cooldowns. |
| `Berserk` | The answer to a camping or closely following enemy: clears cooldowns. |
| `Shield` | The telekinetic shield of the burer, the poltergeist and the collared blind dog. |
| `Throw`, `ThrowQueue` | Throwing objects by telekinesis. |
| `WeaponDrag`, `WeaponRiseAndShoot` | The burer taking a weapon, and firing lifted weapons. |
| `ActivateAnomaly` | Setting off an anomaly. |
| `AOEAttackPassive`, `AoEAttack` | The poltergeist's area damage and the pseudogiant's shockwave. |
| `TrickSound`, `BlinkTeleport` | The cat's voices and its teleport. |
| `Summon` | Calling in other creatures. |
| `AuraEffect` | An effect on everything near the creature: the cat's sleepiness, the controller's psi field. |
| `PSYStrike`, `Zombification` | The controller's attack, and raising bodies or turning characters. |

### How hard each creature hits

The damage of the main attacks, as written in the ability files. A dash means the creature has no such attack.

| Creature | Claw or bite | Run attack | Jump attack | Charge | Armor piercing | Wound |
|---|---|---|---|---|---|---|
| Tushkan | 4 | - | 4 | - | 2 | `BiteSmall` |
| Blind dog | 10 | 5 | - | - | 1 | `BiteLarge` |
| Moldy blind dog | 20 | 30 | - | - | 1 | `BiteLarge` |
| Pseudodog | 10 | 10 | - | - | 3 | `BiteLarge` |
| Flesh, boggy flesh | 10 | - | 20 | - | 1 | `CutSmall` |
| Cat | 10 | - | - | - | 3 | `CutSmall` |
| Snork | 15 (kick 15) | - | - | - | 3 | `CutSmall` |
| Bloodsucker, ashy and prologue bloodsucker | 18 | 23 | 32 | - | 2 | `CutLarge` |
| Boar, helmed boar, porcupine boar | 20 | 30 | - | 30 | 1 | `CutSmall` |
| Burer | 30 | - | - | - | 4 | `CutSmall` |
| Controller | 30 | - | - | - | 4 | `CutSmall` |
| Deer | 30 | - | 30 | 45 | 3 | `RamLarge` |
| Chimera | 35 | 35 | - | - | 4 | `CutLarge` |
| Pseudogiant | 40 | 40 | - | 45 | 3 | `CutLarge`, `RamLarge` |

The wound column gives the `DamageSource` of the claw or bite; turn attacks and charges sometimes use another. In the numbers on this page the moldy blind dog is the plain blind dog with two to six times the damage. The summoned pseudodogs hit for `5`.

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. The tables under "Where the creatures differ" and the ability tables were built by reading the same files, with each block followed through the blocks it inherits. What a key does is taken from GSC's comments in the files where there is one (marked as such), from the shipped values, and from the key's name. Where a note only describes the shipped values, it is because we have not confirmed what the key does in the game. The note on `ArmorDifferenceCoefProjectiles` has not been measured in play.
