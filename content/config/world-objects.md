---
title: World objects and physics
description: Breakable objects, doors and barbed wire, and the three files that give physical things their sounds, bullet marks and footsteps.
order: 102
status: draft
updated: 2026-12-08
game: 2.1.0
---

This page covers the things in the world that react when touched, shot or walked on. It has two halves.

- **Objects with rules of their own:** crates and bottles that break, doors that lock, barbed wire that cuts.
- **How physical things sound and look:** the noise an object makes when it is knocked over, the mark a bullet leaves on each kind of surface, and the dust and sound of a footstep.

The six files do not inherit from one another. They are joined by names: a breakable object names a physics interaction entry for its sounds, and a projectile or a creature names an entry of the other two.

## Breakable objects

```config file DestructibleObjectPrototypes
Every object that can be broken: what it looks like, how much damage each stage takes, and what happens when a stage ends.
```

An object of this file is placed in a level by a spawn record of the kind `DestructibleObject`, whose `SpawnedPrototypeSID` is the name of an entry here. Those records are on the [Spawning and the living world](/config/spawning) page, and there are more of them than of any other kind.

An entry has two parts. The first says what the object is: its model, whether it can be pushed around, how heavy it is. The second, `ObjectPhaseSettings`, is a list of **phases**. A phase says how much damage it takes and which actions run when it is over. Most objects have one phase: take enough damage, play an effect and a sound, disappear.

```cfg
[1] : struct.begin {refkey=[0]}
   ID = 1
   SID = D_WoodenBox_01
   OriginalMesh = StaticMesh'/Game/_Stalker_2/items/interactive/SM_int_woodbox_01_a.SM_int_woodbox_01_a'
   bSimulatePhysics = true
   PhysicsInteractionPrototypeSID = WoodenBoxLarge
   MassMultiplier = 7.0
   ObjectPhaseSettings : struct.begin
      [0] : struct.begin
         DamageIgnoranceThreshold = 3.0
         DamageDestroyThreshold = 40.0
         IgnoredDamageTypes : struct.begin
            [0] = EDamageType::Physics
         struct.end
         DestructibleActions : struct.begin
            [0] : struct.begin
               ActionType = EDestructionActionType::PlayVisualEffect
               // the effect asset is listed here
            struct.end
            [1] : struct.begin
               ActionType = EDestructionActionType::PlaySound
            struct.end
            [2] : struct.begin
               ActionType = EDestructionActionType::Destroy
            struct.end
            [3] : struct.begin
               ActionType = EDestructionActionType::SpawnItems
            struct.end
         struct.end
      struct.end
   struct.end
struct.end
```

This is a wooden crate. Read from the key names: it ignores hits below 3 and physical knocks, breaks at 40 damage, and then plays its splinters and its sound, removes itself and drops its items.

### The object

```config keys DestructibleObjectPrototypes
@skip ObjectPhaseSettings
ID: A running number.
SID: The entry's name. Spawn records point at it.
OriginalMesh: The model of the object while it is whole.
bSimulatePhysics: Whether the object can be knocked over and pushed. `true` on 386 entries.
PhysicsInteractionPrototypeSID: An entry of `PhysicsInteractionPrototypes.cfg`, further down this page: the object's sounds and how hard the player can push it.
Blueprint: The actor used for the object. Most entries use `BP_DestructibleObject_Small` in place of the base block's `BP_DestructibleObject`.
DestructAudioEvent: The sound of the object breaking.
ExplosionPrototypeSID: For gas cylinders and fuel barrels: the explosion they cause, as an entry of `ExplosionPrototypes.cfg` on the Weapons page.
MassMultiplier: Read from its name: multiplies the mass the model has by itself.
ImpulseToDamageCoef: Set in the base block only. Read from its name: how much of a physical knock counts as damage.
MinDamageForLoudness: Set in the base block only, like `MaxDamageForLoudness`.
TileOffsetMin: Set in the base block only, like `TileOffsetMax`. Spawn records of breakable objects carry a `TileOffsetIndex`.
FallingVelocityThreshold: Set in the base block only.
WindowDestructVFX: Read from its name: the effect of a window breaking. Set on five entries.
```

### Phases and actions

```config keys DestructibleObjectPrototypes
@under ObjectPhaseSettings[]
DamageIgnoranceThreshold: Read from its name: a hit weaker than this does nothing.
DamageDestroyThreshold: Read from its name: the damage that ends the phase.
IgnoredDamageTypes: Kinds of damage that do nothing to the object. `Physics` on nearly all of them, so a crate is not broken by being bumped.
DestructibleActions: What happens when the phase ends, in order.
DestructibleActions[].ActionType: The action. The shipped files use `PlaySound`, `PlayVisualEffect` and `Destroy` most, then `SetNewMesh`, `SpawnItems`, `Explode` and `EnablePhysics`.
DestructibleActions[].ActionCompletionDelay: `0.0` wherever it is set.
DestructibleActions[].AssetOptions: The assets the action may use: an effect for `PlayVisualEffect`, a model for `SetNewMesh`. Where there are several, each has a weight.
```

## Doors

```config file DoorPrototypes
The kinds of door: plain, opening both ways, and locked by a key or by a game variable.
```

The file has a base block and five doors. Each door after the first changes one thing.

| Entry | What it changes |
|---|---|
| `DefaultDoor` | Nothing. The base block under a name. |
| `DefaultDoorBothWays` | `bOpenInBothSides = true`. |
| `DefaultLockedDoor` | `LockedByGlobalVariable` names the variable `TestIntVariable` with the value `4`. |
| `DefaultKeyLockedDoor` | `LockedByItemPrototype` names the item `DoorKey`, and `bConsumeItemCountOnOpen` is `-1`. |
| `DefaultKeyLockedDoorNonConsume` | The door above with `bConsumeItemCountOnOpen = 0`. |

No other config file names these entries, and the variable and the key they use are test names. They read as examples of the three kinds of lock a door can have. Which entry a door in a level uses is chosen outside the config data. The real keys of the game are items, on the [Items](/config/items) page.

```config keys DoorPrototypes
Blueprint: The door actor.
OpenCurve: The name of the curve the door swings by.
LockedByScenarioFlag: A lock that opens on a game variable having a value.
LockedByItemPrototype: A lock that opens when the player has an item. Each line is an item and a count.
LockedByGlobalVariable: A lock that opens on a game variable having a value. Game variables are on the [Quests](/config/quests) page.
bConsumeItemCountOnOpen: Read from the two entries that differ only in this: `-1` takes the key items away on opening, `0` leaves them.
bOpenInBothSides: The door swings away from whoever opens it, in either direction.
```

## Barbed wire

```config file BarbedWirePrototypes
What barbed wire does to a character caught in it: damage, bleeding, wear on armor and a slowdown.
```

The base block holds every number, and the two real entries add the slowdown effects. They differ in one flag.

```config keys BarbedWirePrototypes
Damage: Damage per hit.
DamageDelay: Read from its name: seconds between hits.
BleedingChance: The chance that a hit starts bleeding.
BleedingValue: How much bleeding it starts.
ArmorDamage: Wear on the armor per hit.
ArmorPiercing: How well the wire gets through armor.
MovementSpeedDegradeDelay: Read from its name: seconds before the slowdown sets in.
bOverlappable: `true` on `OverlappableBarbedWire` and `false` on `LimitingBarbedWire`. Read from the names: one kind can be walked into, the other blocks the way.
NegativeEffectPrototypeSIDs: Effects put on the character, as entries of `EffectPrototypes.cfg`. Both entries use `BarbedWireVelocityChange` and `BarbedWireTurnRateChange`.
```

## Physics interaction

```config file PhysicsInteractionPrototypes
The sounds and the feel of physical objects: what they sound like when hit, rolled or dragged, in and out of water, and how hard the player can push them.
```

An entry is one kind of object by material and size: `WoodenBoxLarge`, `BottleItem`, `Ammo_S`, `DeadBodyHuman`. Items name one with `PhysicsInteractionPrototypeSID`, breakable objects do the same, and movement effects name one for a creature's body.

Nearly everything in an entry is about sound. An object makes three kinds of noise: a **hit**, **rolling** and **dragging**. For each, a pair of speeds says where the sound is at its quietest and its loudest, and thresholds say when it plays at all. The base block, `Empty`, has a comment from GSC above most keys, and the notes below quote them.

### Sounds

```config keys PhysicsInteractionPrototypes
@only SID, PhysicalObjectAudioEventPlay, PhysicalObjectAudioEventStop, DraggingParameterSwitch, RollingParameterSwitch, HitParameterSwitch, PhysicalObjectContinuousSpeedRTPC, PhysicalObjectInstantSpeedRTPC, MaxSoundDistance
PhysicalObjectAudioEventPlay: The sound of this kind of object. Set per entry.
PhysicalObjectAudioEventStop: The event that stops it.
DraggingParameterSwitch: Set in the base block only, like the other two switches: they tell the sound which of the three noises is wanted.
PhysicalObjectContinuousSpeedRTPC: Set in the base block only: the sound parameter the object's speed is fed to.
MaxSoundDistance: GSC's comment in the file: "Default distance to cut all sounds is 10m".
```

### Speeds and thresholds

```config keys PhysicsInteractionPrototypes
@only MinHitVelocityVolume, MaxHitVelocityVolume, MinRollingVelocityVolume, MaxRollingVelocityVolume, MinDraggingVelocityVolume, MaxDraggingVelocityVolume, HitVelocityThreshold, DamageToVelocityMultiplier, HitDamageThreshold, MinDraggingRollingVelocityThreshold, MaxDraggingRollingVelocityThreshold, MinTimeout, MaxTimeout
MinHitVelocityVolume: GSC's comment in the file: "Minimal speed for hit event at which rtpcparam is 0".
MaxHitVelocityVolume: GSC's comment in the file: "Maximal speed for hit event at which rtpcparam is 1".
MinRollingVelocityVolume: GSC's comment in the file: "Minimal speed for rolling event at which rtpcparam is 0".
MaxRollingVelocityVolume: GSC's comment in the file: "Maximal speed for rolling event at which rtpcparam is 1".
MinDraggingVelocityVolume: GSC's comment in the file: "Minimal speed for dragging event at which rtpcparam is 0".
MaxDraggingVelocityVolume: GSC's comment in the file: "Maximal speed for dragging event at which rtpcparam is 1".
HitVelocityThreshold: GSC's comment in the file: "Minimal speed at which hit sound played".
DamageToVelocityMultiplier: GSC's comment in the file: "Approximate damage value to squared velocity multiplier".
HitDamageThreshold: GSC's comment in the file: "Minimal damage (incoming impulse) at which hit sound played".
MinDraggingRollingVelocityThreshold: GSC's comment in the file: "Minimal speed at which dragging or rolling sounds are played".
MaxDraggingRollingVelocityThreshold: GSC's comment in the file: "Maximal speed at which dragging or rolling sounds are played".
MinTimeout: GSC's comment in the file, above this key and `MaxTimeout`: "Timeout between sounds being triggered by Hit event."
```

The shipped speeds are large numbers, up to the billions. The comment on `DamageToVelocityMultiplier` speaks of squared velocity, which suggests these keys are compared with speed squared. That is not confirmed.

### Water and pushing

```config keys PhysicsInteractionPrototypes
@only WaterContactNiagaraSystemVFX, WaterContactAudioEvent, WaterDepthRTPC, WaterImpulseReduction, WaterLinearDampingModifier, WaterAngularDampingModifier, WaterParticleSpeedThreshold, PlayerPushImpulse, ApplyImpulseToHitLocationFromPlayer
WaterContactNiagaraSystemVFX: The splash.
WaterContactAudioEvent: The sound of the splash.
WaterImpulseReduction: Set in the base block only, like the two damping keys. Read from the names: how much water slows the object.
PlayerPushImpulse: GSC's comment in the file: "Max impulse to apply to the object when pushed by player".
ApplyImpulseToHitLocationFromPlayer: `false` on the 33 entries that set it.
```

## Impact materials

```config file ImpactPhysicalMaterialPrototypes
What a hit leaves behind on each kind of surface: the puff of particles, the mark and how large it is.
```

An entry is one class of thing that hits: `SmallCaliber`, `MediumCaliber`, `BigCaliber`, `Knife`, and one for each explosion. Inside it is a long list with one line per surface material, and each line gives the effect of that hit on that surface. A projectile names its entry with `ImpactPhysicalMaterialPrototypeSID`, an explosion does the same, and corpses name one for their decals.

So a new caliber does not need its own entry. It can point at one of the three caliber entries. A new entry is needed only when a hit should look different.

```config keys ImpactPhysicalMaterialPrototypes
ImpactPhysicalMaterialsResources: One line per surface material.
ImpactPhysicalMaterialsResources[].PhysicalMaterialType: The surface.
ImpactPhysicalMaterialsResources[].ImpactParticle: The particle effect at the point of the hit.
ImpactPhysicalMaterialsResources[].ImpactParticleSize: Read from its name: the scale of that effect.
ImpactPhysicalMaterialsResources[].ImpactSurfaceDecals: The marks that may be left on the surface.
ImpactPhysicalMaterialsResources[].ImpactSurfaceDecalSize: The size of the mark.
ImpactPhysicalMaterialsResources[].MaterialCoefficient: A number per surface, from `0.0` to `1.0`. What it scales is not confirmed.
ImpactPhysicalMaterialsResources[].bRandomizeRoll: Read from its name: whether the mark is turned at random.
ImpactPhysicalMaterialsResources[].AdditionalRoll: Read from its name: a fixed turn of the mark, in degrees. `90` wherever it is set.
```

## Movement effects

```config file MovementFXPrototypes
The footsteps of every kind of creature: the sounds, the dust and prints on each surface, and what happens in water and on ladders.
```

There is one entry for the player, one for each kind of mutant and a few for particular characters, all inheriting the base block `[0]`. A creature names its entry with `MovementVFXPrototypeSID` in its own prototype, on the [The player character](/config/player) and [Mutants](/config/mutants) pages.

### Sounds

```config keys MovementFXPrototypes
@only SID, FrontFootSoundEvent, BackFootSoundEvent, PlayerJumpEvent, PlayerLandingEvent, PlayerStandEvent, PlayerCrouchEvent, PlayerLowCrouchEvent, MovementTypeSprint, MovementTypeRun, MovementTypeJogging, MovementTypeWalk, DashVFXPath, PhysicsSoundSID
FrontFootSoundEvent: The step sound of a front foot. For a two-legged creature the front and back sounds are the same.
BackFootSoundEvent: The step sound of a back foot.
PlayerJumpEvent: The jump sound. The key says player, and mutants set it too.
PlayerLandingEvent: The landing sound.
MovementTypeSprint: Sound switches for the four gaits, set in the base block and on the player.
PhysicsSoundSID: An entry of `PhysicsInteractionPrototypes.cfg`, used for the creature's body as a physical object.
```

### Footsteps by surface

`FootstepFX` is a list of lists. The outer list is by how heavily the character is loaded, and the inner list has one line per surface material. The base block has four outer groups, and GSC's comments in the file label them: "LightLevel 0 - 1.5", "Medium Armor 1.5 - 2.5", "HeavyArmor 2.5 - 3.5" and "Super Heavy Armor 3.5 +".

```config keys MovementFXPrototypes
@under FootstepFX[][]
PhysicalMaterialType: The surface.
ImpactParticle: The effect of a step at a walk.
ImpactParticleRunSprint: The effect of a step at a run or sprint.
FrontFootDecal: The print left by a front foot.
BackFootDecal: The print left by a back foot.
ImpactSurfaceDecalSize: The size of the print.
FootprintTint: The colour of the print, as three numbers.
FootprintOpacityStrength: How strongly the print shows.
```

### Water and ladders

```config keys MovementFXPrototypes
@only WaterMovement, InteractLadderWood, InteractLadderMetal, InteractSoundEvent
WaterMovement.JumpWaterImpact: The splash of jumping into water.
WaterMovement.MovingThroughWaterImpact: The effect of wading.
WaterMovement.ImpactSpawnIntervalSeconds: Seconds between wading effects.
InteractLadderWood: The sound switch for a wooden ladder.
InteractLadderMetal: The sound switch for a metal ladder.
InteractSoundEvent: One sound for each moment on a ladder: getting on at the top or the bottom, a hand, a foot, the fast way down, a jump, getting off.
InteractSoundEvent[].InteractionFX: The moment.
InteractSoundEvent[].SoundEvent: The sound.
```

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. `PhysicsInteractionPrototypes.cfg` and `MovementFXPrototypes.cfg` carry comments from GSC, quoted above. The other four files have none, so what a key does is taken from its name and the shipped values, and marked "Read from its name" where that is all there is. Nothing on this page has been tested in the game by us.
