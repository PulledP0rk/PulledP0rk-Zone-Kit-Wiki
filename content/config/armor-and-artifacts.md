---
title: Armor and artifacts
description: Body armor and helmets with their protection values and upgrade lists, and the artifacts, from the effects they give to the way they hop around an anomaly field.
order: 60
status: draft
updated: 2026-12-08
game: 2.1.0
---

Armor and artifacts are the two things a character wears for protection, and they lean on each other: a suit of armor decides how many artifacts can be worn. Both are ordinary items. They inherit the base item described on [Items](/config/items), so everything said there about `SID`, `Icon`, `Weight`, `Cost` and the effect lists holds here too. This page covers what the two types add.

Three files are involved.

| File | What it holds |
|---|---|
| `ItemPrototypes/ArmorPrototypes.cfg` | Every suit of body armor and every helmet, for the player and for NPCs. |
| `ItemPrototypes/ArtifactPrototypes.cfg` | Every artifact, its fake twin, and the handful of unique artifacts. |
| `ArtifactPrototypes/QuestArtifactPrototypes.cfg` | Two quest artifacts in an older layout. |

Neither type carries numbers of its own for most of what it does. Armor names **upgrades** and **effects**; an artifact is little more than a list of **effects**. Those live on other pages: [Effects and damage](/config/effects) and [Attachments and upgrades](/config/attachments-and-upgrades).

## Armor and helmets

```config file ItemPrototypes/ArmorPrototypes
Every suit of body armor and every helmet: how much it protects, how many artifacts it holds, which upgrades it can take and what it looks like when worn.
```

The file opens with two templates. `TemplateArmor` inherits the base item and adds everything armor has. `TemplateHelmet` inherits `TemplateArmor` and changes five things: it goes in the `Head` slot instead of `Body`, takes a 2 by 2 space in the inventory instead of 2 by 3, has no artifact slots, and uses the helmet's sound and physics. So a helmet is armor in every other respect, and the tables below describe both.

The real entries fall into three groups.

- **Suits the player can wear.** Each inherits `TemplateArmor` and sets its own protection, durability, weight, price and upgrade list.
- **Ten helmets.** Each inherits `TemplateHelmet`.
- **NPC suits.** 34 entries set `Invisible = true`, and all of their names begin with `NPC_`. They exist so that an NPC has protection values and a look. They never show up as an item.

```cfg
Jemmy_Neutral_Armor : struct.begin {refkey=TemplateArmor}
   SID = Jemmy_Neutral_Armor
   MeshPrototypeSID = Jemmy_Neutral_Armor
   BaseDurability = 780.0
   Weight = 2.0
   Cost = 11600.0
   ArtifactSlots = 1
   Protection : struct.begin
      Strike = 0.75
      Radiation = 10.0
      Burn = 7
      Shock = 7
      ChemicalBurn = 7
      PSY = 0.0
      Fall = 0.0
   struct.end
struct.end
```

### The item

These are base item keys, shown here for the values armor uses.

```config keys ItemPrototypes/ArmorPrototypes
@only SID, Type, Icon, ItemGridWidth, ItemGridHeight, ItemSlotType, MaxStackCount, MeshPrototypeSID, BaseDurability, Weight, Cost, Invisible, LocalizationSID, ItemTypeSwitchValue, PhysicsInteractionPrototypeSID
ItemSlotType: `Body` in `TemplateArmor`, `Head` in `TemplateHelmet`. No real entry sets it.
ItemGridHeight: `3` for a suit, `2` for a helmet.
BaseDurability: The durability of the item when it is in perfect condition.
Invisible: `true` on the 34 `NPC_` suits and on nothing else.
LocalizationSID: Set on one entry, a second copy of the scientific suit, so that it shares the name and description of the first.
```

### Protection

Every suit and helmet carries two blocks with the same seven keys. Read from their names, `Protection` is what the item gives the player and `ProtectionNPC` is what it gives an NPC who wears it. The player-only suits fill in both, and the two often differ.

The seven values are not all the same kind of number.

- **`Strike`** is protection from bullets and blows. The shipped values run from 0 to 5. In game version 2.1.0, a bullet's damage is multiplied by a coefficient raised to the power of the shot's armor piercing minus the target's `Strike`. The coefficient belongs to the one being hit: 1.6 for the player and 2.0 for human NPCs in the shipped files. So one point of `Strike` is a large step, and armor weaker than the gun's piercing makes the hit stronger. For a hit to the body the suit's value is used, for a hit to the head the helmet's. This has not been measured in play.
- **`Radiation`, `Burn`, `Shock`, `ChemicalBurn` and `PSY`** are percentages. The shipped values run from 0 to 80. For these damage types the game multiplies the damage by 100 minus the protection, in percent.
- **`Fall`** is `0.0` in every shipped entry.

Effects add to these values: upgrades and artifacts give `Protection...` effects of the same seven kinds, and `ObjEffectMaxParamsPrototypes.cfg` caps the total. See [Effects and damage](/config/effects).

```config keys ItemPrototypes/ArmorPrototypes
@only Protection, ProtectionNPC
Protection: The protection the item gives the player.
Protection.Strike: Against bullets and blows. An exponent, not a percentage.
Protection.Radiation: Percent.
Protection.Burn: Percent. Fire.
Protection.Shock: Percent. Electricity.
Protection.ChemicalBurn: Percent. Acid and chemical anomalies.
Protection.PSY: Percent.
Protection.Fall: `0.0` everywhere.
ProtectionNPC: Read from its name: the same seven values, used when an NPC wears the item.
```

### What wearing it does

```config keys ItemPrototypes/ArmorPrototypes
@only ArtifactSlots, bBlockHead, bPreventFromLimping, IncreaseSpeedCoef, NoiseCoef, ArmorSoundType, StaggerEffectPrototypeSID, EffectPrototypeSIDs, VoiceModulatorSID
ArtifactSlots: How many artifacts can be worn with this suit. `0` in the helmet template. Upgrades add to it through `ArtifactSlots` effects.
bBlockHead: Read from its name: the suit covers the head, so no helmet goes with it. `false` in the template and `true` on the 35 entries that set it.
bPreventFromLimping: Read from its name: the wearer does not limp when hurt. `true` on the nine exoskeletons.
IncreaseSpeedCoef: Set only in the template, to `0.0`.
NoiseCoef: Set only in the template, to `1.0`.
ArmorSoundType: The sound set for moving in the suit: `Light`, `Medium`, `Heavy` or `Exoskeleton`.
StaggerEffectPrototypeSID: Set only in the template, to `empty`.
EffectPrototypeSIDs: Effects the wearer has for as long as the item is worn. The most common shipped one is `GameplayGasImmune`, on 23 suits.
VoiceModulatorSID: An entry of `VoiceModulatorPrototypes.cfg`: how the wearer's voice is filtered. One shipped suit and one helmet use `Gasmask`.
```

### How it looks when worn

Armor is not a single model. Putting it on swaps the character's body for one built by a **mesh generator**, which is described on [Meshes and character appearance](/config/appearance). An item names the generators it may use, each with a weight. The player and NPCs have separate lists, because the player's body is built from its own set of parts.

```config keys ItemPrototypes/ArmorPrototypes
@only MeshGenerator, NpcMeshGenerator
MeshGenerator: The look on the player. Each entry that sets it lists one generator.
MeshGenerator[].MeshGeneratorPrototypeSID: An entry of `MeshGeneratorPrototypes/PlayerMeshGeneratorPrototypes.cfg`.
MeshGenerator[].Weight: The chance weight of this generator against the others in the list.
NpcMeshGenerator: The looks on an NPC. Suits list several, so that two NPCs in the same armor need not look the same.
NpcMeshGenerator[].MeshGeneratorPrototypeSID: An entry of `MeshGeneratorPrototypes.cfg`.
NpcMeshGenerator[].Weight: The chance weight of this generator. `0` on 17 shipped lines, which switches that look off without deleting it.
```

### Upgrades

A suit lists the upgrades a technician can install on it. The names are entries of `UpgradePrototypes.cfg`, covered on [Attachments and upgrades](/config/attachments-and-upgrades). The list carries `{bskipref}`, so a suit that inherits from another suit does not inherit its upgrades: it has to give the whole list again.

`SectionSettings` lays out the upgrade screen. It has five entries, one per panel of that screen. The panels are named after weapon parts (`Barrel`, `Handguard`, `Body`, `PistolGrip`, `Stock`) because armor reuses the weapon upgrade screen.

```config keys ItemPrototypes/ArmorPrototypes
@only UpgradePrototypeSIDs, PreinstalledUpgrades, SectionSettings
UpgradePrototypeSIDs: Every upgrade this item can take.
PreinstalledUpgrades: Upgrades the item already has when it is created. One shipped entry uses it, a scientific suit that comes with a PSY protection upgrade.
SectionSettings: The five panels of the upgrade screen.
SectionSettings[].SectionIsEnabled: Whether the panel is shown. `false` on the template's five panels and `true` on every real entry that lists them.
SectionSettings[].UpgradeTargetPartType: Which panel this entry is.
SectionSettings[].RightPoition: The key is spelled this way in the game. Keep the spelling.
SectionSettings[].UpgradeLineDirection: Set only in the template.
SectionSettings[].ModuleLineDirection: Set only in the template.
```

## Artifacts

```config file ItemPrototypes/ArtifactPrototypes
Every artifact: the effects it gives when worn, its rarity and price, and how it moves and hides while it lies in an anomaly field.
```

An artifact is an item for one of the five artifact slots. Worn, it applies its list of effects for as long as it stays in the slot. Everything else in the file is about the artifact as an object in the world: how it hops about, when a detector is needed to see it, and what it sounds like.

`TemplateArtifact` inherits the base item and sets a default for every artifact key. A real artifact inherits the template and changes little: its effects, its element, its rarity, its price and weight, and its model.

```cfg
EArtifactFlash : struct.begin {refkey=TemplateArtifact}
   SID = EArtifactFlash
   MeshPrototypeSID = EArtifactFlash
   Cost = 12000.0
   Weight = 0.3
   AnomalyElementType = EAnomalyElementType::Electro
   ArtifactType = EArtifactType::Electro
   EffectPrototypeSIDs : struct.begin
      [0] = ArtifactProtectionShock1
      [1] = ArtifactAddRadiation1
   struct.end
struct.end
```

This one gives protection from electricity and, like most artifacts, a steady dose of radiation as its price.

### What kind of artifact it is

```config keys ItemPrototypes/ArtifactPrototypes
@only SID, Type, Icon, MeshPrototypeSID, Blueprint, ItemSlotType, MaxStackCount, Weight, Cost, Rarity, AnomalyElementType, ArtifactType, ArchiartifactType, LocalizationSID, ItemGridWidth, ItemGridHeight, IsQuestItem, ViewOffset
Blueprint: The actor that is the artifact in the world. Each artifact has its own.
ItemSlotType: `Artifact1` in the template, and no artifact changes it. There are five artifact slots, `Artifact1` to `Artifact5`.
MaxStackCount: `999` in the template. The unique artifacts set `1`.
Cost: The shipped artifacts use five prices: 12000, 20000, 36000, 70000 and 80000.
Rarity: How rare the artifact is. An artifact spawner that picks by rarity reads it. See [Anomalies, artifact spawns and emissions](/config/anomalies-and-emissions).
AnomalyElementType: The element the artifact belongs to: the kind of anomaly field it comes from.
ArtifactType: The same elements, plus `Fake` for the fake twins.
ArchiartifactType: Which unique artifact this is. `None` for all the ordinary ones.
LocalizationSID: The fakes point it at the real artifact, so the two cannot be told apart by name or description.
ViewOffset: A shift of the model, set on most artifacts. What it is applied to is not confirmed.
```

### The effects

The three lists work as they do for a consumable on [Items](/config/items): the first names the effects, and the other two say, line by line, whether and how each one is shown in the description. Every shipped artifact shows its effects as a level (`EffectLevel`) and never as a number. The level itself is the `EffectLevel` key of each effect.

```config keys ItemPrototypes/ArtifactPrototypes
@only EffectPrototypeSIDs, ShouldShowEffects, EffectsDisplayTypes
EffectPrototypeSIDs: The effects the artifact gives while worn. Most shipped artifacts pair one or two good effects with an `ArtifactAddRadiation` effect.
ShouldShowEffects: One per effect: whether the description lists it.
EffectsDisplayTypes: One per effect: how the description writes it.
```

### Fake artifacts

Every ordinary artifact but one has a twin whose name ends in `_Fake`. The twin inherits the real artifact and changes four things.

```cfg
EArtifactFlash_Fake : struct.begin {refkey=EArtifactFlash}
   SID = EArtifactFlash_Fake
   LocalizationSID = EArtifactFlash
   ArtifactType = EArtifactType::Fake
   DestroyOnPickup = true
   EffectOnPickPrototypeSIDs : struct.begin
      [0] = FakeArtifactsPSYPoints
   struct.end
struct.end
```

It looks and reads like the real thing. Picking it up destroys it and applies `FakeArtifactsPSYPoints`, an effect that adds 10 to 20 PSY points. Read from the names of two keys there, the PSY anomalies are what spawns them: see `FakeArtifactSpawnAmountMin` and `FakeArtifactSpawnAmountMax` on [Anomalies, artifact spawns and emissions](/config/anomalies-and-emissions).

```config keys ItemPrototypes/ArtifactPrototypes
@only DestroyOnPickup, EffectOnPickPrototypeSIDs, FakeArtifactDistortionVFX, FakeArtifactDissolveVFX, FakeArtifactHaloVFX, FakeArtifactDistortionSound, FakeArtifactDissolveSound
DestroyOnPickup: `true` on every fake.
EffectOnPickPrototypeSIDs: `FakeArtifactsPSYPoints` on every fake. In two shipped entries a `ViewOffset` block sits inside this list, which is a slip in the file and the reason that key shows up here.
FakeArtifactDissolveVFX: The visual effect of a fake coming apart. Set once, in the template.
FakeArtifactDissolveSound: The sound of a fake coming apart. Set once, in the template.
```

### An artifact in the world

These keys are about the artifact before it is picked up. Almost all of them are set once, in the template, and left alone. The ones real artifacts change are `JumpAmount`, `JumpDelay` and `JumpSeriesDelay`.

Read from the names, an artifact in an anomaly field hops from place to place in series: `JumpAmount` hops with `JumpDelay` seconds between them, then `JumpSeriesDelay` seconds of rest. The shipped artifacts use four settings, and they follow rarity: 3 hops and 45 seconds of rest for common artifacts, 5 and 35 for uncommon, 7 and 25 for rare, 9 and 15 for epic.

```config keys ItemPrototypes/ArtifactPrototypes
@only JumpDistance, JumpAmount, JumpDelay, JumpSeriesDelay, JumpHeight, JumpForce, JumpSpeedCoef, LifeTime, LifeTimeDependant, PlayerDistance, ReturnDistanceValue, StateTransitionDelay, Radius, DetectorRequired, Persistent, DisableCollisionWhenHide, Strafe, ArtifactSpawn, DropOnPickup, PhysicsInteractionPrototypeSID
JumpDistance: How far one hop may carry the artifact.
JumpAmount: Hops in one series.
JumpDelay: Seconds between two hops.
JumpSeriesDelay: Seconds between two series.
JumpHeight: How high a hop goes.
LifeTime: `3600.0` in the template. Read from its name: seconds an artifact lasts in the world.
LifeTimeDependant: `true` in the template. Read from its name: whether `LifeTime` applies.
DetectorRequired: `true` in the template and `false` on the unique artifacts. Read from its name: the artifact stays hidden until a detector finds it.
Persistent: `false` in the template and `true` on five unique artifacts.
Strafe: `true` in the template and `false` on seven entries, the six unique artifacts among them.
```

### Sounds and particles

```config keys ItemPrototypes/ArtifactPrototypes
@only ParticleStateTransitionFadeOutDelay, ParticleStateTransitionFadeInDelay, ParticleOnShow, ParticleStateTransitionFadeOut, ParticleStateTransitionFadeIn, ParticleOnImpact, SoundStateTransitionOnHide, SoundStateTransitionOnShow, ChargingSound, JumpSound, ArtifactTypeSwitch, ItemTypeSwitchValue
SoundStateTransitionOnShow: Starts the artifact's idle sound when it appears. The same event on every real artifact.
SoundStateTransitionOnHide: Stops it when the artifact hides.
ArtifactTypeSwitch: The sound set of this particular artifact.
```

### The unique artifacts

Six entries set `ArchiartifactType`. Each has behaviour that no ordinary artifact has, and each brings a few keys of its own. The table below is every one of those keys. A key used once belongs to one artifact.

| Entry | Its own keys |
|---|---|
| `AArtifactWeirdBall` | `DamageToStaminaCoefficient`, `DamageToWeightCoefficient`, `MinWeight`, `MaxWeight`, `WeightDecreaseDelay`, `WeightDecreaseRate`, `WeightDecreaseAmount` |
| `AArtifactWeirdWater` | `MinimalDrunkenness`, `OverrideIcon` |
| `AArtifactWeirdFlower` | `EffectsDuration`, `WakeUpEffectSIDs`, `InactiveIcon` |
| `AArtifactWeirdBolt` | `PositiveEffectPrototypeSIDs`, `NegativeEffectPrototypeSIDs`, `MaxCharge`, `ChargeThreshold`, `ChargingSpeed`, `bUseCharge`, `AnomalyDamageDeflections`, the two charge sounds, `InactiveIcon` |
| `AArtifactWeirdNut`, `AArtifactWeirdKettle` | None. What they do is in their effects. |

```config keys ItemPrototypes/ArtifactPrototypes
@only DamageToStaminaCoefficient, DamageToWeightCoefficient, MinWeight, MaxWeight, WeightDecreaseDelay, WeightDecreaseRate, WeightDecreaseAmount, OverrideIcon, InactiveIcon, MinimalDrunkenness, EffectsDuration, WakeUpEffectSIDs, PositiveEffectPrototypeSIDs, NegativeEffectPrototypeSIDs, MaxCharge, ChargeThreshold, ChargingSpeed, bUseCharge, AnomalyDamageDeflections, ChargeFullDecreaseSound, ChargeFullIncreaseSound
MinWeight: Read from the names: the ball's weight moves between `MinWeight` and `MaxWeight`, rising with the damage its wearer takes and falling back over time.
MinimalDrunkenness: Read from its name: how drunk the wearer has to be for the artifact to work.
EffectsDuration: Seconds. `7200` on the flower.
WakeUpEffectSIDs: Read from its name: effects applied when the wearer wakes from sleep.
PositiveEffectPrototypeSIDs: A second, stronger set of the bolt's five effects.
NegativeEffectPrototypeSIDs: The bolt's drawback, a stamina drain.
MaxCharge: The most charge the bolt holds.
ChargingSpeed: How fast the bolt charges.
AnomalyDamageDeflections: One entry per kind of anomaly the bolt reacts to.
AnomalyDamageDeflections[].ChargeQuantity: `3.0` for the chemical, fire, lava lamp and toxic cloud anomalies and `33.0` for the other eight.
AnomalyDamageDeflections[].DamageDeflection: `1.0` on every line.
InactiveIcon: The picture of the artifact while it is not working.
```

## Quest artifacts

```config file ArtifactPrototypes/QuestArtifactPrototypes
Two quest artifacts written in an older layout, in a folder of their own.
```

This file is not part of the item folder, and it shows its age. Three things about it are worth knowing before copying from it.

- Its first entry inherits from `ArtifactPrototypes.cfg` one folder up, and the 2.1.0 files contain no such file.
- It has one `struct.end` more than it has blocks.
- One of its two artifacts, `QuestArtifactCrystalThorn`, also exists as a quest item in `ItemPrototypes/QuestItemPrototypes.cfg`, where it inherits the real artifact of that name.

Whether the game still reads this file is not confirmed. The quest artifact spawners do name both of its entries. For a quest artifact of your own, the quest item file is the pattern to follow: see the quest items on [Items](/config/items).

```config keys ArtifactPrototypes/QuestArtifactPrototypes
ID: A number per entry. The item folder's artifacts have none.
LandingForce: Set here and on no artifact of the item folder.
```

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. What a key does is taken from GSC's comments in the files where there is one (marked as such), from the shipped values, and from the key's name. Where a note only describes the shipped values, or says it is read from the name, it is because we have not confirmed what the key does in the game. How `Strike` and the percentage protections enter the damage sum is from game version 2.1.0 and has not been measured in play.
