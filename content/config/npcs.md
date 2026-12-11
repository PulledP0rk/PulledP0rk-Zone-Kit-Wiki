---
title: NPCs and factions
description: The files a human NPC is built from: who they are, their body and stats, their names, needs and daily routine, the factions and how they feel about each other, and the abilities of humans and bosses.
order: 75
status: draft
updated: 2026-12-08
game: 2.1.0
---

A human NPC is not one block in one file. It is a short entry that names a dozen other entries, and each of those says one thing about the character: what it carries, what it looks like, what it says, what it does all day. This page follows that chain from the top.

Mutants are built on the same base and have a page of their own: [Mutants](/config/mutants). The base that everything inherits from is on [The player character](/config/player), and this page assumes you have read the first section of it.

## How an NPC is put together

There are two halves to an NPC, in two files.

- The **object** is the body in the world: health, speed, faction, weapons, model. It is an entry in one of the files of the `ObjPrototypes` folder.
- The **person** is who that body is: a name, a voice, what they say in greeting, whether they trade or repair. It is an entry in `NPCPrototypes.cfg`.

The object points at the person with `NPCPrototypeSID`, and many objects can share one person. Every generic Duty soldier, whatever his class, is the same "person" called `GeneralNPC_Duty`.

```cfg
// ObjPrototypes/GeneralNPCObjPrototypes.cfg: the body
GeneralNPC_Duty_CloseCombat : struct.begin {refkey=NPCBase}
   SID = GeneralNPC_Duty_CloseCombat
   Faction = Duty
   ItemGeneratorPrototypeSID = GeneralNPC_Duty_CloseCombat_ItemGenerator
   NPCPrototypeSID = GeneralNPC_Duty
   TradePrototypeSID = GeneralNPC_TradePrototype_Duty
   NeedsPresetSID = DutyNeedsPreset
   MeshGeneratorPrototypeSID = DOL_01_a_MeshGenerator
struct.end

// NPCPrototypes.cfg: the person
GeneralNPC_Duty : struct.begin {refkey=HumanBase}
   SID = GeneralNPC_Duty
   HelloDialogChain = General_army_0_HelloTopic
   ByeDialogChain = General_army_0_ByeTopic
   // ... five more lines of the same kind
   NPCType = ENPCType::Trader
struct.end
```

The object inherits a long way. Read from the bottom up:

| Block | File | Inherits |
|---|---|---|
| `[0]`, the base object | `ObjPrototypes.cfg` | nothing |
| `NPCBase` | `ObjPrototypes/GeneralNPCObjPrototypes.cfg` | `[0]` of `ObjPrototypes.cfg` |
| `GuardBase` and every generic soldier | the same file | `NPCBase` |
| every guard | the same file | `GuardBase` |
| every generic zombie | the same file | the living soldier of the same faction and class |
| `QuestNPCBase` | `ObjPrototypes/QuestObjPrototypes.cfg` | `NPCBase` |
| every named character | the same file | `QuestNPCBase` |
| the bosses | one file each in `ObjPrototypes` | `NPCBase` |

So a key missing from a soldier's entry has the value of `NPCBase`, and a key missing from `NPCBase` has the value of the base object on the player's page.

## Soldiers, guards and zombies

```config file ObjPrototypes/GeneralNPCObjPrototypes
The human NPC base, and every generic human: the soldiers of each faction, guards, zombies, psy copies and the plain traders.
```

The file opens with `NPCBase`, which is the base object plus everything a human needs to fight: abilities, how it advances, flanks, evades and retreats, and its movement speeds. Nearly everything after it is a few lines long. The entries come in families, and the family is in the name.

| Name | What it is | Inherits |
|---|---|---|
| `GeneralNPC_<Faction>_<Class>` | A soldier of a faction. The classes are `CloseCombat`, `Recon`, `Stormtrooper`, `Sniper` and `Heavy`; not every faction has all five. | `NPCBase` |
| `GuardNPC_<Faction>_<Class>` | The same soldier as a base guard: tougher and harder to hurt. | `GuardBase` |
| `GeneralZombie_<Faction>_<Class>` | The zombie of that soldier. | the `GeneralNPC_` entry it was |
| `PsyNPC_...` and `PhantomNPC_...` | Psy copies and phantoms of a soldier, with their own actor. | the `GeneralNPC_` entry they copy |
| `TraderNPC`, `TechnicianNPC`, `MedicNPC`, `GuiderNPC` | Templates for NPCs who offer a service. | `NPCBase` |

What a soldier's entry sets is the same handful of keys every time.

```config keys ObjPrototypes/GeneralNPCObjPrototypes
@only SID, Faction, NPCPrototypeSID, ItemGeneratorPrototypeSID, TradePrototypeSID, NeedsPresetSID, MeshGeneratorPrototypeSID, CustomMeshGeneratorPrototypeSID, NPCType, BinocularsParamsSID, FlashlightPrototypeSID, AimAssistParamsSID, FlairSensorPrototypeSID, Blueprint, IsZombie, IgnoreEmission, OfflineCombatWeight, Omniscient, ReactOnApproachWithWeapon, IsAffectingByMaxAttaches, Mass, Type, Anim, CanBeKnockedDown, ArmorDifferenceCoefProjectiles, ArmorDifferenceCoefMeleeAttacks
Faction: The faction: a name from the `Factions` list of `RelationPrototypes.cfg`, [further down](#factions-and-relations).
NPCPrototypeSID: The person: an entry of `NPCPrototypes.cfg`. All soldiers of a faction share one, such as `GeneralNPC_Duty`.
ItemGeneratorPrototypeSID: The loadout: an item generator, nearly always from `ItemGeneratorPrototypes/DynamicItemGenerator.cfg`. There is one per faction and class, named `GeneralNPC_<Faction>_<Class>_ItemGenerator`. The generators are on the [Loot, stashes and trade](/config/loot-and-trade) page.
TradePrototypeSID: What the NPC buys and sells when the player trades with it: an entry of `TradePrototypes.cfg`, on the same page.
NeedsPresetSID: The needs preset, [below](#needs-and-daily-schedules). Guards use the presets ending in `_Guard`, and zombies use `ZombieNeedsPreset`.
MeshGeneratorPrototypeSID: The body: a mesh generator, on the [Meshes and character appearance](/config/appearance) page.
CustomMeshGeneratorPrototypeSID: A second mesh generator. The zombie and psy entries set it to the zombie or psy version of the body and leave `MeshGeneratorPrototypeSID` as they inherited it.
NPCType: Set by the service templates only.
BinocularsParamsSID: How the character is framed in the player's binoculars. On the player's page.
FlashlightPrototypeSID: `NPCBase` sets `NPCFlashlight`. On the player's page.
FlairSensorPrototypeSID: One of the sensors, on the [AI and combat](/config/ai) page. Set by `GuardBase` and by `SniperDuga`.
Blueprint: The actor. Only the psy and phantom entries, and the two `FaustMonolith_` entries, change it.
IsZombie: `true` on the 51 zombie entries.
IgnoreEmission: Read from its name: an emission does not harm the character. Set on every zombie, and on a few others.
OfflineCombatWeight: `10` in `NPCBase`, `25` in `GuardBase`, `4` on zombies. Read from its name: the character's strength in fights the game works out away from the player.
Omniscient: Read from its name: the NPC always knows where its enemy is. `GuardBase` sets it to `false`; `SniperDuga` and the bosses set it to `true`.
ReactOnApproachWithWeapon: `true` in `GuardBase`: a guard reacts to someone walking up with a weapon in hand.
CanBeKnockedDown: `true` in `NPCBase`.
ArmorDifferenceCoefProjectiles: `2.0` in `NPCBase`, against the base object's `1.6`. What the number does is in the note on [the player's page](/config/player#taking-damage).
```

### Health and protection

`NPCBase` sets no health of its own, so a plain soldier has the base object's 100. The entries that set `VitalParams` are `GuardBase`, the zombies and one special sniper.

```config keys ObjPrototypes/GeneralNPCObjPrototypes
@only VitalParams, Protection, BoneDamageCoefficients
VitalParams.MaxHP: `200` for guards and for zombies, `1000` for `SniperDuga`.
VitalParams.RegenHP: `20.0` in `GuardBase`: a guard's health comes back quickly.
Protection: The body's own protection, before armor. `GuardBase` and `SniperDuga` set every kind to `90.0`; nobody else sets it.
BoneDamageCoefficients: A damage multiplier per part of the body. `NPCBase` has head `6.0`, body `1.0` and limbs `0.7`. Every zombie raises the head to `12.0`.
```

### Abilities

```config keys ObjPrototypes/GeneralNPCObjPrototypes
@only Abilities, SequentialAbilities, SequentialAbilitiesActionData, SpawnPhantomParams, CamperFeatureData
Abilities: The abilities the character has. Each line is one ability: its entry in the ability files, [at the end of this page](#abilities-of-humans-and-bosses), and the tag that sets it off.
SequentialAbilities: A list of ability tags. `NPCBase` lists the two melee attacks.
SpawnPhantomParams: Read from its names: the phantom copy a psy attack makes of this character.
SpawnPhantomParams.PhantomAllowedEquipItems: The weapons a phantom may hold. `NPCBase` lists one.
CamperFeatureData: Read from its names: when an enemy who stays in one small area counts as camping.
```

### Combat behaviour

These blocks are set once, in `NPCBase`, and inherited by every human. The boss files override some of them.

```config keys ObjPrototypes/GeneralNPCObjPrototypes
@only AdvanceParameters, FlankParameters, EvadeParameters, SuppressiveFireParameters, EscapeParameters, HumanAmbushParameters, SyncParameters, CombatParameters, DoorTransitionSettings
AdvanceParameters: Read from its name: moving up on an enemy.
FlankParameters: Read from its name: going round an enemy. It has path lengths, a delay before it may start, and the damage that calls it off.
EvadeParameters: Read from its name: stepping away under fire, with one animation each for back, left and right.
SuppressiveFireParameters: Read from its name: firing at where an enemy was last seen.
EscapeParameters: Read from its name: running away. `SquadLostFractionToEscape` is `100%` in `NPCBase`.
HumanAmbushParameters: Read from its name: lying in wait. The boss files set `EntryDelay` to `100000` to switch it off, as GSC's comments beside those lines say.
SyncParameters: The token tags the combat actions are taken under. Tokens are in `CombatSynchronizationPrototypes.cfg`, on the [AI and combat](/config/ai) page.
CombatParameters.CoverEvaluatorSID: An entry of `CoverEvaluatorPrototypes.cfg`, on the same page.
CombatParameters.RetreatToCoverDistance: GSC's comment in the file: "If agent run out of ammo and has selected cover within given distance, it will move to cover in order to reload the weapon".
DoorTransitionSettings: One entry per way of holding a weapon: the distance from a door at which the animation starts, and the animation.
```

### Movement

`NPCBase` walks at `115` and runs at `300`. The player's numbers for the same keys are `160` and `370`.

```config keys ObjPrototypes/GeneralNPCObjPrototypes
@under MovementParams
```

## Named characters

```config file ObjPrototypes/QuestObjPrototypes
Every named character: quest givers, traders, technicians, guides and the people of the story.
```

This is the largest object file by count, with 1,382 entries, and the simplest. `QuestNPCBase` inherits `NPCBase` from the soldiers' file and changes a few defaults. Every character after it inherits `QuestNPCBase` and sets who they are.

```cfg
QuestNPCBase : struct.begin {refurl=GeneralNPCObjPrototypes.cfg;refkey=NPCBase}
   SID = QuestNPCBase
   UnkillableByALife = true
   NeedsPresetSID = QuestNPCNeedsPreset
   TradePrototypeSID = NoTrade
   IgnoreDamageType = EIgnoreDamageType::IgnorePSY
   CanProcessCorpses = false
struct.end

VartaColonelKorshunov : struct.begin {refkey=QuestNPCBase}
   SID = VartaColonelKorshunov
   Faction = Varta
   NPCPrototypeSID = Polkovnik_korsunov
   BinocularsParamsSID = NamedHumanBinocularsParams
   ItemGeneratorPrototypeSID = VartaColonelKorshunov_ItemGenerator
   CustomMeshGeneratorPrototypeSID = VartaColonelKorshunov_MeshGenerator
struct.end
```

A named character differs from a soldier in three ways. It has a person of its own in `NPCPrototypes.cfg`. It has a body of its own, named by `CustomMeshGeneratorPrototypeSID`. And it often has an item generator of its own: 799 of the entries name one.

Two entries of the file are written with `#` or `##` in front of every line, the name included. That makes them entries whose names and keys all begin with `#`, which nothing reads, so they are switched off in effect. The table leaves their keys out.

```config keys ObjPrototypes/QuestObjPrototypes
@skip #ID, #SID, #Faction, #NPCPrototypeSID, #TradePrototypeSID, #Mesh, #CustomMeshGeneratorPrototypeSID, #MinDialogInteractDistance, #MaxDialogInteractDistance, ##ID, ##SID, ##Faction, ##NPCType, ##TradePrototypeSID, ##NPCPrototypeSID, ##ItemGeneratorPrototypeSID, ##MinDialogInteractDistance, ##MaxDialogInteractDistance, VitalParams, AttackParams, Abilities, Protection
UnkillableByALife: `true` in `QuestNPCBase`. Read from its name: a named character cannot die in the fights the game works out away from the player.
ItemGeneratorPrototypeSID: What the character carries: nearly always an entry of `ItemGeneratorPrototypes/QuestItemGeneratorPrototypes.cfg`.
TradePrototypeSID: `NoTrade` in `QuestNPCBase`. The traders among them name their stock here.
IgnoreDamageType: A kind of damage the character does not take. `QuestNPCBase` sets `IgnorePSY`.
CanProcessCorpses: `false` in `QuestNPCBase`: named characters do not loot bodies.
Faction: Many named characters are in a small faction of their own, such as `ShahBandits`. Those are in the `Factions` list too.
NPCPrototypeSID: The person. Nearly every named character has an entry of its own in `NPCPrototypes.cfg`.
BinocularsParamsSID: `NamedHumanBinocularsParams` on 161 of them, which shows the name in the binoculars.
CustomMeshGeneratorPrototypeSID: The character's own body: an entry of `MeshGeneratorPrototypes/QuestMeshGeneratorPrototypes.cfg`.
Rank: The character's rank, where it matters.
NPCType: The service the character offers. One entry writes `EObjType::NPC` here, a value of a different enum, which is why the table lists two.
MinDialogInteractDistance: The nearest the player may stand to talk to the character.
MaxDialogInteractDistance: The farthest the player may stand to talk to the character.
DuplicateFacialAnimationNPCs: Read from its name: other characters that copy this one's face animation. Set on one entry, for four copies of a hologram.
```

Four blocks are set by one or two entries each, for characters that need numbers of their own. They are listed apart so that they do not crowd the table above.

```config keys ObjPrototypes/QuestObjPrototypes
@only VitalParams, AttackParams, Abilities, Protection
VitalParams: Set on two entries. One of them uses key names that appear nowhere else in the object files, such as `MaxFP` and `MaxFoodPoint`.
Abilities: One entry gives its character a psy attack that does no damage.
```

## The bosses

```config file ObjPrototypes/Faust, ObjPrototypes/Granit, ObjPrototypes/Korshunov, ObjPrototypes/Scar, ObjPrototypes/Strelok, ObjPrototypes/Supersoldier
Six characters with a file each: the four boss fights, the Granit squad and the supersoldier.
```

Each of these files holds one character, or one character and its variants, and each starts from `NPCBase`. What they add is what a boss needs: a great deal of health, a faction of their own, their own cover evaluator and their own abilities. `Faust.cfg` has three entries (a base, the boss and the copies he summons) and `Granit.cfg` has four (a base and three classes). The other four files have one entry each.

The first table is every key the six files set at the top level, with the files that set it. Because the files share one shape, they are listed once.

```config keys ObjPrototypes/Faust, ObjPrototypes/Granit, ObjPrototypes/Korshunov, ObjPrototypes/Scar, ObjPrototypes/Strelok, ObjPrototypes/Supersoldier
@depth 1
Faction: The four bosses each have a faction to themselves, ending in `Boss_Faction`.
CriticalDamageAccumulationPeriod: GSC's comment beside it in two of the files: "Don't want to play critical hits animation for proper blend out from CAs".
CriticalDamageThreshold: `100000` on Scar and `5000` on Korshunov, under the same comment.
Omniscient: `true` on the four bosses.
StealthKillUnavailable: `true` on the four bosses.
MusicManagerCombatScore: `0` on Scar.
CustomAbilityDialogSID: Korshunov's lines, in `ObjCustomAbilityDialogPrototypes.cfg` on the player's page.
ThreatPrototypeSID: `BossNPC` on the bosses.
FlairSensorPrototypeSID: `BossFlairSensor` on the bosses.
```

The second table opens the blocks where the bosses differ most.

```config keys ObjPrototypes/Faust, ObjPrototypes/Granit, ObjPrototypes/Korshunov, ObjPrototypes/Scar, ObjPrototypes/Strelok, ObjPrototypes/Supersoldier
@only VitalParams, CombatParameters, HumanAmbushParameters, Abilities, SequentialAbilities, DashParameters, FlairParams
VitalParams.MaxHP: From `170` for the Granit soldiers to `6000`.
CombatParameters.CoverEvaluatorSID: Each boss has a cover evaluator of its own.
Abilities: Each boss lists its own abilities, from its own ability file.
DashParameters: Strelok's dash: its animation, its trail and its sound.
FlairParams: Read from its name: the supersoldier senses enemies within a radius without seeing them.
```

```config file ObjPrototypes/TestNPCObjPrototypes
Two characters left over from testing.
```

```config keys ObjPrototypes/TestNPCObjPrototypes
```

## People: NPCPrototypes.cfg

```config file NPCPrototypes
The people behind the bodies: name, voice, greetings, and whether they trade, repair or guide.
```

An entry here is what makes a body somebody. It answers three questions: what does this person say, what service do they offer, and what are they called.

The file opens with the base entry, `empty`, and a few templates. Entries inherit the base in two ways that mean the same thing: `refkey=[0]` (the first entry of the file, by position) is used by 1,163 of them, and the name is used by a few.

- `HumanBase` is for people with no name of their own. It only sets `UseGeneratedName`, so the game makes a name up from `NPCNames.cfg`.
- `TraderNPC`, `TechnicianNPC`, `MedicNPC` and `GuiderNPC` are the service templates.
- `GeneralNPC_<Faction>` is the shared person of a faction's soldiers. It names the faction's stock greetings.
- Everyone else is a named character, with `NameTextKey`, a voice and usually `QuestNPC = true`.

```config keys NPCPrototypes
HelloDialogChain: What the person says when the player starts talking to them. Like every key here that ends in `DialogChain`, it names an entry of the dialog chain files, on the [Dialogs and contextual actions](/config/dialogs) page.
ByeDialogChain: What they say when the talk ends.
BusyCommentDialogChain: Read from its name: what they say when they cannot talk now.
CallPlayerCommentDialogChain: Read from its name: what they call out to get the player's attention.
TradeTopicDialogChain: Read from its name: the line that opens trading. Set on fifteen `GeneralNPC_` people, who share three chains between them: one for the army factions, one for the free stalkers and one for the bandits.
UpgradeTopicDialogChain: `empty` in the base entry, and no other entry sets it.
TravelTopicDialogChain: `empty` in the base entry, and no other entry sets it.
FastTravelPrototypeSID: For a guide: the entry of `FastTravelPrototypes.cfg` with the places they can take the player. On the [Map, travel and interface](/config/map-and-interface) page.
NPCType: The service the person offers.
NPCMarker: The marker shown for the person on the map: an entry of `MarkerPrototypes.cfg`.
UpdateMarkerOnMap: The base entry writes this value as `false;`, with a stray semicolon.
Money: Read from its name: the money the person has to buy things with. `20000` on the service templates.
Upgrades: For a technician: the upgrades they can install. Technicians differ in what they offer, and this list is where.
Upgrades[].UpgradePrototypeSID: An entry of `UpgradePrototypes.cfg`, on the [Attachments and upgrades](/config/attachments-and-upgrades) page.
Upgrades[].Enabled: `true` on every real line.
UseGeneratedName: The person gets a name made up from `NPCNames.cfg`. `true` on `HumanBase` and the service templates.
NameTextKey: For a named character: the key of the name in the game's text.
ThreshHoldItemCondition: `0.5` in the base entry and `0.8` on seventeen technicians. What it is the threshold of is not confirmed.
VoiceUA: Read from its name: a letter that picks the person's voice in the Ukrainian voice-over.
VoiceEN: Read from its name: the same for the English voice-over.
QuestNPC: `true` on nearly every named character.
BuyCoefficient: Set to `0.8` on eight traders. Read from its name: a multiplier on what the trader pays.
SellCoefficient: Set to `2.0` on the same eight. Read from its name: a multiplier on what the trader charges.
```

## Generated names

```config file NPCNames
The names given to NPCs who have none of their own, by faction and rank.
```

The file has one block per faction, and in it one block per rank: `newbie`, `experienced`, `veteran`, `master`, and `any_rank` for names that fit all of them. Each rank has a list of first names and a list of last names. The table shows the ranks as a single `name` row because they are data and not keys.

The entries are identifiers written in Latin letters, not the names as the game shows them. For Duty the "first names" are military ranks, from `radovoj` up to `podpolkovnik`. The `monolith` block is empty and inherits `noon`, so the two factions draw from the same names.

```config keys NPCNames
```

## Needs and daily schedules

Between fights an NPC keeps itself busy: it eats, smokes, sleeps, cleans its weapon. Two files decide what it feels like doing and when.

```config file NPCNeedsPresetPrototypes
What an NPC wants to do with its time, and how strongly: a list of needs per faction, plus the wish to expand or return home.
```

A preset has three parts. `Needs` is the list of everyday activities, each with a rate at which the wish for it grows. `GoalNeeds` and `NeedsResolvers` are about the squad as a whole.

`HumanGenericNeedsPreset` is the default, named by the base object. Eight of the faction presets inherit it and change a few rates; the others are written out in full. Eight factions also have a second preset ending in `_Guard`, which inherits the faction's own.

```config keys NPCNeedsPresetPrototypes
Needs[].NeedType: The activity. The same names appear in the daily schedules below.
Needs[].IncreaseRateMin: With `IncreaseRateMax`, how fast the wish grows. GSC's comment beside both says "per min".
Needs[].Radius: Read from its name: how far away the NPC looks for a place to do it.
GoalNeeds: GSC's comment in the file: "what needs does the character have. This needs possibly can be satisfied with NeedsResolvers(if corresponding satisfier is present)". The two shipped ones are `AI.Need.Expansion` and `AI.Need.ReuniteWithLair`.
GoalNeeds[].InitialNeedValue: Where the need starts.
GoalNeeds[].NeedSatisfactionThreshold: The level at which the need is acted on. `100.0` everywhere.
GoalNeeds.bEmpty: Some presets, the guards' among them, write this one line in place of the list.
NeedsResolvers: What acts on a goal need. Read from the names, the two shipped resolvers send a squad out to another lair and bring one back to its own. Lairs are on the [Spawning and the living world](/config/spawning) page.
NeedsResolvers[].OnCompleted: What finishing does to the need.
NeedsResolvers.bEmpty: As with `GoalNeeds.bEmpty`.
```

```config file DailySchedulePrototypes
The day split into intervals, with the activities allowed in each.
```

A schedule does not tell an NPC what to do. It tells it what it **may** do at this hour, and the needs preset decides among those. `GenericDailySchedule` has two intervals: a night from 21:30 to 05:30 that allows sleep, and a day that allows eating, work, patrolling and the guitar. The other schedules belong to particular camps.

```config keys DailySchedulePrototypes
ScheduleIntervals[].IntervalStartTime: A time of day, written `hours:minutes`.
ScheduleIntervals[].IntervalEndTime: A time of day. An interval may run past midnight.
ScheduleIntervals[].AvailableNeeds: The activities allowed during the interval.
```

## Spawn groups

```config file NPCSpawnerPrototypes
Named groups of characters for a spawn point: which objects it may create, and how many at once.
```

Every entry inherits the first and usually sets nothing but its list. The lists mix freely: there is one per faction with all of that faction's classes, and one per kind of mutant.

```config keys NPCSpawnerPrototypes
SpawnRadius: Read from its name: how far from the point the characters appear.
QuantityMinInSquad: The fewest in a group.
QuantityMaxInSquad: The most in a group.
MinPopulationCountToRefresh: Read from its name: the number below which the group is filled up again.
ObjPrototypeSIDs: The objects the spawner picks from: entries of the object files on this page and the [Mutants](/config/mutants) page.
```

## Night vision on NPCs

```config file NPCNightVisionSetupPrototypes
How night vision goggles sit on an NPC's head, for each of the three generations and every helmet.
```

The goggles an NPC wears are an invisible item, on the [Items](/config/items) page, and that item names one of the three setups here. A setup is mostly a list, like the flashlight's: for each head and helmet model, where the goggle model is fixed.

```config keys NPCNightVisionSetupPrototypes
@skip SocketNamesMeshes
PointLightOffsets: Read from its name: where the lights of the goggles sit.
BlockAttachSuffixes: Read from its name: head pieces, by the end of their names, that the goggles cannot be worn with.
IncompatibleSuffixes: Read from its name: clothing, by the end of its name, that rules the goggles out.
SpotlightBrightnessOverride: `60` on all three generations.
```

```config keys NPCNightVisionSetupPrototypes
@under SocketNamesMeshes[]
HelmetAttachmentMesh: Read from its name: the mount that holds the goggles on the helmet.
SocketName: The socket or bone it hangs from.
RelatedMeshes: The head and helmet models this entry is for.
MeshOffsetParams: The models of the goggles themselves, each with its own shift and turn.
```

## Voices through a mask

```config file VoiceModulatorPrototypes
How a voice is changed when it comes through a radio, a gas mask or a closed helmet.
```

Each entry sets a value on one sound parameter, and that value selects the treatment in the sound engine. Head pieces name a modulator, and so do some dialog lines.

```config keys VoiceModulatorPrototypes
PresetRTPCValue: The number that selects the treatment: `1` for the walkie-talkie up to `5` for the military radio.
PresetRTPCPath: The sound parameter the number is written to.
ObjectOnSFX: A sound played when the voice starts, such as a radio click.
ObjectOffSFX: A sound played when the voice stops.
```

## The dead

```config file CorpsePrototypes
How a body placed dead in the world looks: its pose, its wounds and its blood.
```

```config keys CorpsePrototypes
Pose: The pose the body lies in.
CauseOfDeath: What killed it.
DecalsMaterialSID: The wound marks: an entry of `ImpactPhysicalMaterialPrototypes.cfg`. The shipped entries use small, medium and big caliber.
Severity: Read from its name: how badly damaged the body looks.
HitsCount: How many wounds are drawn.
BonesToHit: The bones the wounds are drawn on.
```

```config file CorpseClueStashPrototypes
The chance, region by region, that a looted body gives the player the location of a stash.
```

`Default` holds all the numbers, and the 23 other entries are one per region. Each inherits `Default` and sets only its region. What the file is for is read from its name and from the key `ShouldGenerateStashClues` on the object entries; we have not watched it work.

```config keys CorpseClueStashPrototypes
BaseSpawnChance: Read from its name: the starting chance. `0.02`.
AddSpawnChance: Read from its name: what is added each time the chance fails. `0.01`.
Region: The region the entry is for.
CorpseClueData: One entry per rank, each holding a weight for every rank. Read from the names: for a body of one rank, how likely the clue is to lead to a stash of each rank. Every weight in the shipped file is `10.0`.
CorpseClueData[].RankClue[].Weight: Written `10.0;` in the file, with a stray semicolon.
```

## Factions and relations

```config file RelationPrototypes
Every faction in the game, who each belongs to, and how each feels about the others.
```

This one file is the whole of faction politics. It has a single entry, `Default`, with several large blocks inside it.

There is a file called `FactionPrototypes.cfg`, and it is empty. A faction exists because it has a line in the `Factions` block of this file. That is the list to add to when a mod needs a faction of its own.

```config file FactionPrototypes
An empty file. The factions are listed in `RelationPrototypes.cfg`.
```

### The list of factions

Each line of `Factions` is a faction and, after the equals sign, the faction it belongs to.

```cfg
Factions : struct.begin {bskipref}
   Humanoid =
   Player =
   Army = Humanoid
   FreeStalkers = Humanoid
   Duty = Army
   Freedom = FreeStalkers
   VaranBandits = Bandits
   Mutant =
   Bloodsucker = Mutant
struct.end
```

So the factions form a tree. At the top are `Humanoid`, `Mutant` and `Player`, with nothing after the equals sign. Under `Humanoid` come broad groups such as `Army` and `FreeStalkers`, under those the factions the player meets, and under those the small factions of one camp or one quest. Each kind of mutant is a faction under `Mutant`. Read from this structure, and not confirmed in the game: a faction with no relation of its own toward another takes the relation of the faction it belongs to.

The table is the complete list. The key is the faction and the value is what it belongs to.

```config keys RelationPrototypes
@under Default.Factions
```

### Relation levels and how they change

A relation is a number. `RelationLevelRanges` cuts the numbers into five levels, and the reactions further down speak of those levels by name. Read from the order of the entries, and from the file's own use of `-800` between the player and mutants, the five ranges are enemy, disaffection, neutral, friend and self, in that order.

| Range | Level |
|---|---|
| `-800` and below | Enemy |
| `-799` to `-201` | Disaffection |
| `-200` to `200` | Neutral |
| `201` and above | Friend |
| `100000` | Self |

```config keys RelationPrototypes
@under Default
@skip Factions, Relations, CharacterReactions, FactionReactions, ExpansionPolicies, PositiveReactionsExcludedFactions, NegativeReactionsExcludedFactions, FactionRollbackCooldowns
RelationVersion: GSC's comment in the file: "new dlc should use the base-games current version as initial one".
RelationLevelRanges: The five levels, lowest first.
MinRelationLevelToTrade: The worst level at which a character will still trade.
ReputationRollbackCooldown: Read from its name: how long before a lost reputation starts to recover. See `FactionRollbackCooldowns` below for the unit.
```

`Relations` is the table of starting relations. Each line is a pair of factions and a number, written `A<->B = number`. The shipped file has 582 lines.

```config keys RelationPrototypes
@under Default.Relations
```

`CharacterReactions` and `FactionReactions` say how a relation moves when something happens. There is one entry per kind of event: damage, a kill, a kill of the wounded, a grenade, a melee hit, healing and so on. Inside it is a line for every pair of levels, written `A->B`, and GSC's comment above them reads "doer->receiver".

Our reading of it, from that comment and from the values: the first level is how the one **watching** feels about whoever did the thing, the second is how the watcher feels about whoever it was done to, and the number is added to the watcher's relation with the doer. Under `Damage`, `Enemy->Enemy = 10` rewards an enemy for hurting another enemy, and `Neutral->Friend = -300` punishes a neutral for hurting a friend. `Self` as the second level is the watcher being the one hurt.

```config keys RelationPrototypes
@under Default.CharacterReactions[]
Type: The event.
```

```config keys RelationPrototypes
@under Default.FactionReactions[]
Type: The event. The faction table has no `Self` lines.
```

### Who attacks whose camp

```config keys RelationPrototypes
@under Default.ExpansionPolicies
AttackLairRestrictions: One line per pair of factions, attacker first, each set to `true`. GSC's comment in the file, at the place where lines for the military would be, reads "Militaries dont attack other lairs". So a line appears to allow the attack and a missing line to rule it out, in spite of the block's name.
```

### Exceptions and cooldowns

```config keys RelationPrototypes
@under Default
@only PositiveReactionsExcludedFactions, NegativeReactionsExcludedFactions, FactionRollbackCooldowns
PositiveReactionsExcludedFactions: Pairs of factions whose relation never improves through reactions.
NegativeReactionsExcludedFactions: Pairs of factions whose relation never worsens through reactions.
FactionRollbackCooldowns: One number per faction, `900` for all 19 listed. GSC's comment in the file: "time in real seconds, converts to gametime in logics".
```

### Named lists of factions

```config file FactionActionRestrictionPrototypes
Two named lists of factions: the dogs, and the twelve human factions.
```

```config keys FactionActionRestrictionPrototypes
Factions: The factions in the list.
```

## Abilities of humans and bosses

An ability is something a character can do in a fight besides shooting: hit with the butt of a rifle, throw a grenade, raise a shield, summon copies. A character lists its abilities in the `Abilities` block of its object entry, and each line there names an entry of the ability files.

```config file AbilityPrototypes
The base ability every attack inherits from, and a few abilities shared by many creatures.
```

```config file AbilityPrototypes/HumanAbilities, AbilityPrototypes/FaustAbilities, AbilityPrototypes/KorshunovAbilities, AbilityPrototypes/StrelokAbilities
The abilities of human NPCs and of three bosses.
```

`AbilityPrototypes.cfg` holds `BaseAttackAbility`, with a default for every key an attack has. The ability files in the folder of the same name inherit it across files, one file per creature. This page covers the four files for humans; the mutants' are on the [Mutants](/config/mutants) page.

The five files share one shape, so their keys are listed together, in three tables. The first is the keys of an ordinary attack.

```config keys AbilityPrototypes, AbilityPrototypes/HumanAbilities, AbilityPrototypes/FaustAbilities, AbilityPrototypes/KorshunovAbilities, AbilityPrototypes/StrelokAbilities
@only SID, AbilityType, CooldownTag, TriggeredCooldowns, AttackConditions, AttackConditionName, AttackSyncTag, AttackCollisionProfile, Damage, NPCDamageMultiplier, ArmorDamage, ArmorPiercing, Bleeding, BleedingChanceIncrement, ShouldIgnoreArmor, DamageSource, DamageType, HitDetectionDistance, HitDetectionAngle, MaxAttacksInSeries, ApplyOnAgents, ApplyOnPlayer, Effects, EffectsDistanced, Montages, AbilityTags, RemoveCooldownTags, CancelAbilitiesWithTag
AbilityType: What kind of ability this is. It decides which of the other keys are read.
CooldownTag: The cooldown the ability waits for.
TriggeredCooldowns: The cooldowns started when the ability is used: a tag and a number of seconds. GSC's comment in one file: "Another cooldowns can be added".
AttackConditions: The distances and angles at which the ability may start.
AttackConditionName: In place of `AttackConditions`: the name of a block on the character's object entry that holds them. The melee attacks name `MeleeAttackData`.
Damage: The damage of one hit.
NPCDamageMultiplier: `2.f` in the base attack. Read from its name: multiplies the damage when the target is an NPC.
ArmorPiercing: The hit's armor piercing.
DamageSource: The kind of hit, as an entry of `DamageSourcePrototypes.cfg`. The butt stroke is `WeaponButt`.
HitDetectionDistance: How far in front of the attacker the hit reaches.
HitDetectionAngle: How wide the hit is.
ApplyOnAgents: The ability works on NPCs.
ApplyOnPlayer: The ability works on the player. The human melee attack exists twice for this reason: `Human_MeleeAttack` is for the player only and `Human_MeleeAttack_Agent` for NPCs only.
Effects: Effects put on whoever is hit: an entry of `EffectPrototypes.cfg` and a chance.
EffectsDistanced: The same, with a distance range for each effect.
Montages: The animations of the ability.
RemoveCooldownTags: Cooldowns cleared when the ability is used.
CancelAbilitiesWithTag: Abilities stopped when this one is used.
```

The second table is grenade throwing, used by humans and by Korshunov.

```config keys AbilityPrototypes, AbilityPrototypes/HumanAbilities, AbilityPrototypes/FaustAbilities, AbilityPrototypes/KorshunovAbilities, AbilityPrototypes/StrelokAbilities
@only SyncTag, GrenadeSID, AbilityProbability, ThrowProbability, FailureThrowVelocity, TossLocationRadiusOffset, TimeToExplode
GrenadeSID: The grenade thrown: an entry of `ItemPrototypes/GrenadePrototypes.cfg`.
AbilityProbability: Written with a stray semicolon in the files, as `100%;`. `Woman_ThrowGrenade` sets it and the next key to `0%;`.
TimeToExplode: Seconds from the throw to the blast, for a grenade thrown by an NPC.
```

The third table is everything else: the keys of the boss abilities. Faust's psy attack and his summoning, Korshunov's jump, Strelok's anomalies, and the Granit shield.

```config keys AbilityPrototypes, AbilityPrototypes/HumanAbilities, AbilityPrototypes/FaustAbilities, AbilityPrototypes/KorshunovAbilities, AbilityPrototypes/StrelokAbilities
@skip SID, AbilityType, CooldownTag, TriggeredCooldowns, AttackConditions, AttackConditionName, AttackSyncTag, AttackCollisionProfile, Damage, NPCDamageMultiplier, ArmorDamage, ArmorPiercing, Bleeding, BleedingChanceIncrement, ShouldIgnoreArmor, DamageSource, DamageType, HitDetectionDistance, HitDetectionAngle, MaxAttacksInSeries, ApplyOnAgents, ApplyOnPlayer, Effects, EffectsDistanced, Montages, AbilityTags, RemoveCooldownTags, CancelAbilitiesWithTag, SyncTag, GrenadeSID, AbilityProbability, ThrowProbability, FailureThrowVelocity, TossLocationRadiusOffset, TimeToExplode
ShieldParams: The Granit shield: the shield's actor, the delay before it appears and the bone it is fixed to.
SummonParams: Faust's summoning: what is summoned, how many, where around him, and when the summoned die.
SummonParams.SummonObjects[].PrototypeSID: The object summoned. The shipped entry is `FaustSummon`, from `Faust.cfg`.
Anomalies: Strelok's anomalies: each is an entry of `AnomalyPrototypes.cfg` and the effect shown as it appears.
EnemyVisibilityParams: When the ability's user counts as seeing its target.
Radius: The reach of an aura.
Frequency: How often an aura is applied.
```

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. What a key does is taken from GSC's comments in the files where there is one (marked as such), from the shipped values, and from the key's name. Where a note only describes the shipped values, or says "read from its name", it is because we have not confirmed what the key does in the game. The reading of the reaction tables, of the faction tree and of the lair attack list is ours, from the structure of the file, and is marked where it is given.
