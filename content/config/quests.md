---
title: Quests
description: How a quest is stored: the quest, its graph of nodes, its journal entry, the global variables it reads and writes, and the scripts that run when the game starts.
order: 110
status: draft
updated: 2026-12-08
game: 2.1.0
---

A quest in this game is a graph. Small boxes called **nodes** each do one thing (spawn a character, start a dialog, wait for the player to enter an area), and wires between them say what happens after what. GSC builds these graphs in the editor's Quest Graph tool, and the config files on this page are that graph written out as text: one block per node.

This page is for reading those files. To make a quest of your own, GSC's guide "Zone Kit Quest Toolset" has you build it in the editor as a Quest Blueprint asset, node by node. The nodes it uses there (Spawn, Trigger, Show Fade Screen, Set Item Generator, On Interact Event, Change Relationships) are the same node types listed below.

## How a quest is spread over the files

One quest touches several folders. The files are tied together by name.

| Folder or file | What one file holds | How many |
|---|---|---|
| `QuestPrototypes/` | One quest: little more than its name. | 1,307 files |
| `QuestNodePrototypes/` | Every node of one quest's graph. The file has the same name as the quest's file. | 1,295 files, 84,547 nodes |
| `JournalQuestPrototypes/` | What the PDA journal shows for a quest: its title, its stages, its reward icons. | 193 files |
| `GlobalVariablePrototypes.cfg` and its folder | Named values that quests and dialogs set and test. | 470 variables |
| `Scripts/OnGameLaunch/` | Lists of console commands run when a game starts. | 333 files |

Of the 1,295 quest files in the top folder, 1,294 have a node file of the same name. Not every one of them is a quest the player sees. Many are pieces of logic that never reach the journal: the life of a hub, a cutscene, a test map.

A node points at things outside these files in two ways:

- **By name.** A dialog chain, a journal quest, an item, a global variable: the node holds that entry's `SID`.
- **By a 32-character id**, such as `68D4F4484A12C0490E36B6B3157C2B67`. This is the `SID` of a spawn record: an actor that a designer placed in a level, kept in `SpawnActorPrototypes/` (see [Spawning and the living world](/config/spawning)). A quest does not create characters or containers out of nothing. It spawns ones that were placed and left switched off.

One id is special. `AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA` has no spawn record. The shipped nodes that use it are named after the player (`ANCQ13_TeleportCharacter_Player`), and GSC's guide has a **Target Player** tick box on the same nodes, so we read it as "the player".

## The quest

```config file QuestPrototypes
The template of a quest: the keys a quest may set, all of them empty.
```

```config keys QuestPrototypes
SID: The quest's name.
MainQuest: Read from its name: whether this is a main-story quest. No shipped quest file sets it to `true`; the journal files carry their own `MainQuest`.
StartQuestNodeSID: Read from its name: the node the quest begins at. Two shipped quest files set it.
```

```config file QuestPrototypes/*
One file per quest. Most hold two lines: the quest's name and a `DLC` value.
```

The quest file is nearly empty because the quest *is* its nodes. Every node carries the quest's name in its `QuestSID`, and that is the whole link.

```cfg
// QuestPrototypes/ANCQ13.cfg
ANCQ13 : struct.begin
   SID = ANCQ13
   DLC = None
struct.end
```

Twelve files sit in a subfolder, `QuestPrototypes/SpawnOnStart/`. Their names end in `SpawnOnStart`, all twelve set `LocalQuest = false`, two of them name a start node, and none has a node file in `QuestNodePrototypes/`.

```config keys QuestPrototypes/*
SID: The quest's name. The file is named after it, and so is the quest's node file.
DLC: `None` or `BaseGame` in the shipped files.
StartQuestNodeSID: Set by two of the `SpawnOnStart` files, to a node named `<quest>_Start`.
```

## The nodes

```config file QuestNodePrototypes
The template of a node.
```

```config keys QuestNodePrototypes
SID: The node's name.
QuestSID: The quest the node belongs to.
NodeType: What the node does. The full list is below.
TargetQuestGuid: The spawn record the node acts on.
```

```config file QuestNodePrototypes/*
One file per quest, holding every node of its graph.
```

### What a node looks like

This is a whole node from a shipped quest. It gives a note to the player once the player has picked up a PDA.

```cfg
ANCQ13_AddNote_ANCQ13_AudiologName : struct.begin
   SID = ANCQ13_AddNote_ANCQ13_AudiologName
   QuestSID = ANCQ13
   NodeType = EQuestNodeType::AddNote
   Launchers : struct.begin
      [0] : struct.begin
         Excluding = false
         Connections : struct.begin
            [0] : struct.begin
               SID = ANCQ13_OnPlayerGetPDA_ANCQ13
               Name =
            struct.end
         struct.end
      struct.end
   struct.end
   NotePrototypeSID = ANCQ13_AudiologName
   PlayWhenReceived = false
struct.end
```

Three keys are on every node, a handful more on most, and the rest belong to the node's type.

```config keys QuestNodePrototypes/*
@depth 1
@only SID, QuestSID, NodeType, Launchers, LaunchOnQuestStart, Repeatable, OutputPinNames, TargetQuestGuid, NodePrototypeVersion
SID: The node's name. In the shipped files it is the quest's name, the node type, and a label, as in `ANCQ13_AddNote_ANCQ13_AudiologName`.
QuestSID: The quest the node belongs to.
NodeType: What the node does. The types are listed further down.
Launchers: Which nodes start this one. See the next section.
LaunchOnQuestStart: The node starts with the quest and needs no launcher. Event nodes and each quest's start node set it.
Repeatable: The node may run more than once. Set on about one node in eight.
OutputPinNames: The names of the node's outputs, for a node with more than one.
TargetQuestGuid: The placed actor the node acts on: the `SID` of a spawn record, or the player's id.
NodePrototypeVersion: A version number written by the tool.
```

Nodes of 122 types share this folder, and each type has keys of its own, so one table of every key would run to several hundred rows. This page shows the shared keys above, the types with the keys each one adds in the type table, and after that the keys of the types that make up most quests.

### How nodes are wired

A node does not say what comes after it. It says what comes **before** it. `Launchers` lists the nodes whose finishing starts this one.

```cfg
E01_MQ01_SetCharacterParam_Player_1 : struct.begin
   ...
   Launchers : struct.begin
      [0] : struct.begin
         Excluding = false
         Connections : struct.begin
            [0] : struct.begin
               SID = E01_MQ01_If_DistanceTooCloseToScanner
               Name = True
            struct.end
         struct.end
      struct.end
      [1] : struct.begin
         Excluding = true
         Connections : struct.begin
            [0] : struct.begin
               SID = E01_MQ01_If_DistanceTooCloseToScanner
               Name = False
            struct.end
         struct.end
      struct.end
   struct.end
   ...
struct.end
```

Four nodes in five that have launchers have exactly one. This is what one launcher holds:

```config keys QuestNodePrototypes/*
@under Launchers[]
Excluding: `false` on nine launchers in ten. Read from its name and from the node state `Excluded`: a launcher with `true` switches this node off instead of starting it. In the example above the `False` output of the `If` does that.
Connections: The wires into this launcher. One on most launchers; about one launcher in eight has several.
Connections[].SID: The node the wire comes from.
Connections[].Name: Which output of that node the wire leaves from. Blank when that node has a single output.
```

The value of `Name` follows the type of the node the wire comes from. In the shipped files it is:

- blank, for nodes with one output (27,142 wires from `Technical` nodes alone)
- `True` or `False`, for the 3,496 wires from `If` nodes
- a number, for the 2,185 wires from `Random` nodes
- a phrase of the dialog, for the 7,844 wires from `SetDialog` nodes: the dialog's endings
- one of the node's `OutputPinNames`, for `Container` and `SetAIBehavior` nodes

GSC's guide says a node with two wires into one input starts only after both have signalled. In the files, we read the `Connections` of one launcher as the wires into one input, and several launchers as several inputs. That matches the guide; we have not tested it.

A wire can also carry a condition. Every one of the 9,147 `Condition` nodes is named `<node>_Pin_<number>` and appears as an extra connection in a launcher of the node it is named after. We read it as a test on that input: the launcher needs the condition as well as the node it is wired to.

### The node types

Every type the shipped quests use, with how many nodes have it and the keys that type adds. The notes describe a type from its name, its keys and the way the shipped quests use it. Where GSC's guide covers a type, the note says so. A type with no note is one we could not describe from the files.

```config kinds QuestNodePrototypes/*
Technical: Does nothing itself: it waits `StartDelay` seconds and passes the signal on. Each quest's start node is one, with `LaunchOnQuestStart = true`.
Condition: A test on another node's input. Always named `<node>_Pin_<number>`.
SetDialog: Starts a dialog chain between the characters in `DialogMembers`. Its outputs are the dialog's endings.
SetAIBehavior: Gives an NPC or a squad a behaviour, chosen by `BehaviorType`, with flags for what may interrupt it.
Spawn: GSC's guide: spawns the placed entity it targets.
SetJournal: Starts, finishes, fails or cancels a journal quest or one of its stages, and can place map markers.
BridgeEvent: An event node that fires when the node named in `LinkedNodePrototypeSID` changes state. In the shipped files its `OutputPinNames` are that node's outputs.
SendSignal: Sends a signal to a placed object, such as a door or a lamp.
OnTickEvent: An event node that fires on the quest's tick. Used to keep testing a condition.
Trigger: GSC's guide: fires when its target enters a placed trigger volume. `TriggerQuestGuid` is the volume and `TargetQuestGuid` is who must enter it.
ChangeRelationships: GSC's guide: changes how two characters, squads or factions stand to each other.
If: Tests its conditions and continues through its `True` or its `False` output.
End: Ends the quest. GSC's guide: it fires once every node wired into it has signalled.
OnNPCCreateEvent: Event: the targeted NPC has been created.
Container: Runs another quest file as a part of this one. `ContaineredQuestPrototypeSID` names it, and the outputs are that quest's endings.
TeleportCharacter: Moves its target to a position.
Despawn: Removes a spawned entity.
OnJournalQuestEvent: Event: a journal quest or one of its stages started, finished, failed or was cancelled.
OnNPCDeathEvent: Event: the targeted NPC died.
OnSignalReceived: Event: a placed object sent a signal.
ItemAdd: Gives `ItemsCount` of `ItemSID` to its target.
SaveGame: Saves the game.
SetGlobalVariable: Sets or changes a global variable.
OnHitEvent: Event: `HitProducer` hit `HitReceiver`.
ShowFadeScreen: GSC's guide: fades the screen for `FadeTime` seconds and shows `ScreenText`.
SetCharacterParam: Changes health, money, rank or another parameter of a character.
SetItemGenerator: GSC's guide: fills the target's inventory from an item generator.
PlaySound: Plays a sound at a place.
OnPlayerGetItemEvent: Event: the player holds `ExpectedItemsCount` of an item.
ToggleNPCHidden: Hides or shows an NPC.
ActivateRestrictor: Switches on a placed restrictor volume.
AddNote: Adds a note to the PDA.
OnNPCBecomeEnemyEvent: Event: the targeted NPC turned hostile.
ToggleLairActivity: Switches a lair on or off.
SwitchQuestItemState: Marks an item as a quest item, or clears the mark.
DisableNPCInteraction: Stops the player from talking to, looting or moving an NPC or its body.
Random: Continues through one of its numbered outputs, picked by `PinWeights`.
ResetAI: Clears the behaviour a quest set on an NPC.
ItemRemove: Takes `ItemsCount` of `ItemSID` from its target.
OnInteractEvent: GSC's guide: fires when the player interacts with the target, for example closes a container.
PlayEffect: Plays a visual effect at a place.
OnPlayerNoticedEvent: Event: an NPC noticed the player.
LookAt: Makes a character look at a place or at an actor.
SetMeshGenerator: Changes how an NPC looks, by giving it another mesh generator.
ShowMarker: Shows a map marker.
ShowTutorialWidget: Shows a tutorial hint.
HideTutorial: Hides a tutorial hint.
ConsoleCommand: Runs a console command.
SequenceStart: Plays a level sequence, such as a cutscene.
SetQuestGiver: Marks an NPC as a quest giver.
AddOrRemoveFromSquad: Moves an NPC into or out of a squad.
SetTimer: Waits a number of in-game hours.
RestrictSave: Blocks the kinds of save listed in `SaveTypes`.
EnableDataLayer: Switches a data layer of the level on or off.
SetCharacterEffect: Applies an effect to a character.
ChangeFaction: Moves a character to another faction.
LoadAsset: Loads assets ahead of their use.
OnEmissionStartEvent: Event: an emission started.
SetTime: Sets the time of day.
SetWounded: Puts an NPC into the wounded state, or takes it out.
SetWeather: Sets the weather.
FlashlightOnOff: Turns a character's flashlight on or off.
SpawnSingleObj: Has the same keys as `Spawn`.
PlayPostProcess: Plays a screen effect.
ActivateAnomaly: Switches an anomaly on.
EmissionScheduleControl: Pauses or resumes the scheduled emissions.
OnEmissionFinishEvent: Event: an emission ended.
EquipItemInHands: Puts an item in its target's hands.
OnFactionBecomeEnemyEvent: Event: a faction turned hostile.
AchievementUnlock: Unlocks an achievement.
MoveInventory: Moves items from one inventory to another.
ScheduledContainer: A `Container` that runs between `StartHour` and `EndHour` on the chosen days.
AddTechnicianSkillOrUpgrade: Gives a technician new upgrades to offer.
PlayVideo: Plays a video file.
DisableNPCBark: Silences the listed barks of an NPC.
EmissionStart: Starts an emission.
OnDialogStartEvent: Event about the dialog named in `DialogToStart`.
SpawnSquad: Has the same keys as `Spawn`.
OnEmissionStageActivated: Event: an emission reached the stage in `StageID`.
OnAbilityUsedEvent: Event: the target used an ability.
ShowLoadingScreen: Shows a loading screen.
HideLoadingScreen: Hides the loading screen.
ForceInteract: Makes an interaction with a placed object happen.
OnPlayerLostItemEvent: Event: the player no longer holds an item.
SetDurabilityParam: Sets the condition of the target's weapons, in percent.
OnAbilityEndedEvent: Event: the target's ability ended.
SpawnItemContainer: Has the same keys as `Spawn`.
OnEmissionStageFinished: Event: an emission left the stage in `StageID`.
SetName: Gives a character another name.
AddTutorialToPDA: Adds a tutorial page to the PDA.
NPCBark: Makes an NPC say a bark.
SetLocationName: Gives a map location another title and description.
OnPlayerRankReachedEvent: Event: the player reached a rank.
OnNPCBecomeFriendEvent: Event: the targeted NPC turned friendly.
OnUpgradeInstallEvent: Event: an upgrade was installed.
OnNPCDefeatEvent: Event: the targeted NPC was defeated.
CancelAllSideQuests: Cancels every side quest.
OnMoneyAmountReachedEvent: Event: the player's money reached an amount.
OnFactionBecomeFriendEvent: Event: a faction turned friendly.
StartBenchmark: Starts the benchmark run.
```

The engine knows more node types than the shipped quests use. This is the full list; the ones in dim type are never used.

```config values EQuestNodeType
```

### Event nodes

A node whose type begins with `On`, and `BridgeEvent` and `Trigger`, is an event node. It has no launchers. It sets `LaunchOnQuestStart = true`, waits, and fires when its event happens. GSC's guide puts it this way: event nodes "activate autonomously when certain actions are performed", so they need no input.

```config keys QuestNodePrototypes/*
@depth 1
@only EventType, TrackBeforeActive
EventType: The event the node waits for.
TrackBeforeActive: Read from its name: whether an event that happened before the node became active still counts. `true` on about one event node in three.
```

Each event node type uses one event, or a few:

| Node type | `EventType` in the shipped files |
|---|---|
| `BridgeEvent` | `OnQuestNodeChangeState`, rarely `OnQuestNodeFinish` |
| `OnTickEvent` | `OnTick` |
| `OnNPCCreateEvent` | `OnModelCreate` |
| `OnNPCDeathEvent`, `OnKillerCheckEvent` | `OnObjDeath` |
| `Trigger` | `OnTriggerEnter`, less often `OnTriggerExit` |
| `OnSignalReceived` | `OnSignalReceived` |
| `OnHitEvent` | `OnHit` |
| `OnPlayerGetItemEvent` | `OnPlayerGetItem` |
| `OnNPCBecomeEnemyEvent` | `OnBecomeEnemy` |
| `OnJournalQuestEvent` | `OnJournalQuestStart`, `OnJournalQuestFinish`, `OnJournalQuestFail`, `OnJournalQuestCancel`, and the same four for a stage |
| `OnInteractEvent` | `OnInteract`, rarely `OnQuestInteractionFinish` |
| `OnPlayerNoticedEvent` | `OnPlayerNoticed` |
| `OnInfotopicFinishEvent`, `OnDialogStartEvent` | `OnDialogFinished` |

Every event the engine can raise:

```config values EQuestEventType
```

### Conditions

`If` nodes and `Condition` nodes hold a `Conditions` block. It is a list of groups, and each group is a list of conditions.

```cfg
E04_MQ01_Trigger_Player_14_Pin_1 : struct.begin
   SID = E04_MQ01_Trigger_Player_14_Pin_1
   NodeType = EQuestNodeType::Condition
   QuestSID = E04_MQ01
   Launchers =
   Conditions : struct.begin
      [0] : struct.begin
         [0] : struct.begin
            ConditionType = EQuestConditionType::NodeState
            ConditionComparance = EConditionComparance::Equal
            TargetNode = E04_MQ01_Trigger_Player_4
            NodeState = EQuestNodeState::Finished
         struct.end
         [1] : struct.begin
            ConditionType = EQuestConditionType::NodeState
            ConditionComparance = EConditionComparance::Equal
            TargetNode = E04_MQ01_Trigger_Player_4
            NodeState = EQuestNodeState::Excluded
         struct.end
      struct.end
      ConditionCheckType = EConditionCheckType::Or
   struct.end
struct.end
```

`ConditionCheckType` sits beside the groups and is `And` or `Or`. In this example it is `Or` and the node passes if the other node is finished or excluded. Three nodes in four have a single group. How several groups combine with `ConditionCheckType` is not something we have confirmed.

```config values EConditionCheckType
```

One condition is a type, a comparison, and the fields that type needs. The table lists every field a shipped condition sets. Most belong to one or two condition types: `TargetNode` and `NodeState` to `NodeState`, `Trigger` to `Trigger`, `Money` to `Money`.

```config keys QuestNodePrototypes/*
@under Conditions[][]
@depth 1
ConditionType: What is tested.
ConditionComparance: How the tested value is compared with the one given. The spelling is the game's.
TargetCharacter: Whose value is tested: a spawn record, or the player's id.
NumericValue: The number compared against, for the types that test a number. A distance is in centimetres.
TargetPoint: For `DistanceToPoint`: the place.
RequiredSquadMembers: When the target is a squad: whether every member must pass or any one.
Trigger: For `Trigger`: the placed trigger volume.
ReactType: For `Trigger`: whether a living target counts, a dead one, or both.
TargetNode: For `NodeState`: the node whose state is tested.
NodeState: For `NodeState`: the state it must be in.
TargetNPC: For the types about another character: that character.
LinkedNodePrototypeSID: For `Bridge`: the node on the other side.
ItemPrototypeSID: For the item types: the item.
ItemsCount: For the item types: how many.
WithEquipped: Count items that are worn or held.
WithInventory: Count items in the backpack.
NotePrototypeSID: For `Note`: the note.
JournalEntity: For `JournalState`: whether a quest or a stage is tested.
JournalState: For `JournalState`: the state it must be in.
JournalQuestSID: For `JournalState`: the journal quest.
JournalQuestStageSID: For `JournalState`: the stage, when a stage is tested.
GlobalVariablePrototypeSID: For `GlobalVariable`: the variable.
VariableValue: For `GlobalVariable`: the value compared against.
Equipment: For `EquipmentInHands`: what must be in the hands.
Relationships: For the relationship types: the level compared against.
Faction: For the faction types: the faction.
ThreatAwareness: For `Awareness`: the level of alarm.
EffectPrototypeSID: For `Effect`: the effect.
Rank: For `Rank`: the rank.
Weather: For `Weather`: the weather.
Money: For `Money`: the amount.
```

The same condition block, with the same types and fields, is used by dialogs to decide which replies are offered. See [Dialogs and contextual actions](/config/dialogs).

## The common node types

A dozen node types make up most of every quest. These are their keys. Where a row is an enum, the table lists every value the game accepts, with the ones no shipped quest uses in dim type. The notes are read from the key names and the shipped values, except where they name GSC's guide.

### Dialogs: SetDialog

```config keys QuestNodePrototypes/*
@only DialogChainPrototypeSID, DialogMembers, TalkThroughRadio, DialogObjectLocation, LastPhrases, NPCToStartDialog, StartForcedDialog, WaitAllDialogEndingsToFinish, IsComment, OverrideDialogTopic, CanExitAnytime, CallPlayer, SeekPlayer, CallPlayerRadius, ContinueThroughRadio
DialogChainPrototypeSID: The conversation to start: an entry of `DialogChainPrototypes/`.
DialogMembers: The placed characters who take part. About one entry in five is blank.
TalkThroughRadio: One per member: that member is heard over the radio.
DialogObjectLocation: A list of positions, about one per member. Most are zero.
LastPhrases: The dialog's endings. We read each as an output of the node, since the wires that leave `SetDialog` nodes are named after phrases.
LastPhrases[].LastPhraseSID: The phrase that ends the dialog this way.
LastPhrases[].FinishNode: Read from its name: whether reaching this ending finishes the node.
NPCToStartDialog: Which member starts the dialog, by position. `-1` on four nodes in five.
StartForcedDialog: Read from its name: the dialog starts by itself and does not wait for the player to talk to the NPC.
IsComment: Read from its name: the dialog is a comment, a line said in passing and not a conversation. `true` on a quarter of the nodes.
OverrideDialogTopic: Read from its name: the dialog takes the place of one of the NPC's standing topics.
CanExitAnytime: Read from its name: the player may leave the dialog at any point.
CallPlayer: Read from its name: the NPC calls out to the player. `true` on two nodes.
CallPlayerRadius: The distance for `CallPlayer`, in centimetres.
ContinueThroughRadio: Read from its name: the dialog carries on over the radio when the player moves away.
```

### Behaviour: SetAIBehavior

The node hands an NPC or a squad a job. `BehaviorType` says which job, and each job brings a few keys of its own that are not all listed here, such as a placed patrol route for `Patrol` and a placed contextual action for `Stay`.

```config keys QuestNodePrototypes/*
@depth 1
@only BehaviorType, GoalPriority, WeaponState, MovementType, IgnoreEmission, IgnoreRadiationFeilds, IgnoreAnomalyFields, IgnoreCombat, IgnoreThreat, FailureByEmission, FailureByCombat, FailureByThreat, FailureByTargetLost, FailureByPlayerKill, FailureByHumanKil, FailureByMutantKill, CanBeInterrupted, UseSecondaryWeapon, ThreatsReactRange, ReactOnNonEnemySounds, ReactOnApproachWithWeapon, CanBeTeleported, StayContextualAction, MoveToPath
BehaviorType: The job.
GoalPriority: How the job ranks against the NPC's other goals.
WeaponState: How the NPC carries its weapon meanwhile.
MovementType: How fast the NPC moves.
IgnoreEmission: With the four keys after it, things the NPC pays no attention to while on the job. The spelling `IgnoreRadiationFeilds` is the game's.
FailureByEmission: With the six keys after it, things that make the job fail. The spelling `FailureByHumanKil` is the game's.
CanBeInterrupted: `true` on about two nodes in three.
ThreatsReactRange: Read from its name: the distance at which the NPC reacts to a threat. `5000.0` on most.
StayContextualAction: For `Stay`: the placed contextual action to perform.
MoveToPath: For a move along a path: the placed path.
```

### Spawning: Spawn and Despawn

```config keys QuestNodePrototypes/*
@only IgnoreDamageType, SpawnHidden, SpawnNodeExcludeType, SpecificItemDespawn
IgnoreDamageType: Damage the spawned entity ignores.
SpawnHidden: The entity is spawned hidden.
SpawnNodeExcludeType: Read from its name: how the entity leaves the world when the node is excluded.
```

### The journal: SetJournal

```config keys QuestNodePrototypes/*
@depth 2
@only JournalEntity, JournalAction, JournalQuestSID, JournalQuestStageSID, JournalQuestDescriptionIndex, SetQuestActive, Markers
JournalEntity: Whether the node acts on a quest or on one stage.
JournalAction: What happens to it.
JournalQuestSID: The journal quest: an entry of `JournalQuestPrototypes/`.
JournalQuestStageSID: The stage, when the node acts on a stage.
JournalQuestDescriptionIndex: Which of the journal quest's `Descriptions` to show. `0` on nearly every node that sets it.
SetQuestActive: Read from its name: the quest becomes the tracked one.
Markers: Map markers placed with the stage.
Markers[].MarkerLocation: A fixed place for the marker.
Markers[].MarkerTargetQuestGuid: A placed actor the marker follows.
Markers[].MarkerRadius: For an area marker: its radius, in centimetres.
Markers[].AddOnCondition: Read from its name: the marker is added when its conditions pass.
Markers[].RemoveOnCondition: Read from its name: the marker is removed when its conditions pass.
Markers[].Conditions: The conditions of the marker, in the same form as on a `Condition` node.
```

### Triggers: Trigger

```config keys QuestNodePrototypes/*
@only TriggerQuestGuid, bTriggersByAnybody, TriggerAction, RequiredSquadMembers, ReactType
TriggerQuestGuid: The placed trigger volume.
bTriggersByAnybody: Anyone sets it off, not only the target.
TriggerAction: `0` on nine triggers in ten, `1` on the rest. GSC's guide names the choices of this setting in the editor; "Entered" is one. Which number is which is not confirmed.
RequiredSquadMembers: When the target is a squad: whether every member must be inside or any one.
ReactType: Whether a living target counts, a dead one, or both.
```

### Relationships: ChangeRelationships

```config keys QuestNodePrototypes/*
@only FirstTargetSID, SecondTargetSID, UseDeltaValue, UsePreset, RelationshipValue, SetFactionRelationshipAsPersonal, ShouldLockPersonalRelationship
FirstTargetSID: One side: a placed character or squad, the player's id, or a faction's name.
SecondTargetSID: The other side.
UsePreset: `RelationshipValue` is one of a few fixed levels and not a number of points. `true` on nine nodes in ten. GSC's guide sets "Relation Preset" to "Enemy" this way.
UseDeltaValue: Read from its name: `RelationshipValue` is added to the current standing and does not replace it.
RelationshipValue: The level or the points.
```

### Characters: SetCharacterParam, TeleportCharacter, ToggleNPCHidden

`SetCharacterParam` holds a list, `Params`. Each entry names a parameter, how to change it, and the amount.

```config keys QuestNodePrototypes/*
@only Params, TeleportLocationAndRotation, TeleportType, ShouldBlendViaFade, HideViewType
Params[].ModifiedCharacterParam: The parameter.
Params[].ChangeValueMode: How it is changed.
Params[].ChangeValue: The amount.
Params[].IgnoreDamageType: For `IgnoreDamageType`: the damage to ignore.
Params[].Rank: For `Rank`: the rank to give.
TeleportLocationAndRotation: `TeleportCharacter`: where the target is put and which way it faces.
TeleportType: `TeleportCharacter`: the kind of teleport. `None` on most.
ShouldBlendViaFade: `TeleportCharacter`: the screen fades over the jump.
HideViewType: `ToggleNPCHidden`: hide or show.
```

### Items: ItemAdd, ItemRemove, SetItemGenerator and the item events

```config keys QuestNodePrototypes/*
@only ItemSID, ItemsCount, AddToPlayerStash, ItemGeneratorSID, ReplaceInventory, EquipItems, ItemPrototypeSID, ExpectedItemsCount, WithEquipped, QuestItem
ItemSID: `ItemAdd` and `ItemRemove`: the item.
ItemsCount: `ItemAdd` and `ItemRemove`: how many.
AddToPlayerStash: `ItemAdd`: put the items in the player's stash. `false` on every shipped node.
ItemGeneratorSID: `SetItemGenerator`: the item generator to fill the target from (see [Loot, stashes and trade](/config/loot-and-trade)).
ReplaceInventory: `SetItemGenerator`: what the target already carries is removed first.
EquipItems: `SetItemGenerator`: the target puts the new items on.
ItemPrototypeSID: The item events and `SwitchQuestItemState`: the item.
ExpectedItemsCount: The item events: how many the player must hold.
WithEquipped: The item events: count items that are worn or held.
QuestItem: `SwitchQuestItemState`: `true` marks the item as a quest item, `false` clears the mark.
```

### Other common types

```config keys QuestNodePrototypes/*
@depth 1
@only StartDelay, ScreenText, FadeTime, GlobalVariablePrototypeSID, ChangeValueMode, VariableValue, ContaineredQuestPrototypeSID, LinkedNodePrototypeSID, SignalReceiverGuid, SignalSenderGuid, NotePrototypeSID, PlayWhenReceived, SaveTypes, PinWeights, ConsoleCommand
StartDelay: `Technical`: seconds to wait.
ScreenText: `ShowFadeScreen`: the text. Most shipped ones are plain English, such as `Door Closed`, and not text entries.
FadeTime: `ShowFadeScreen`: seconds.
GlobalVariablePrototypeSID: `SetGlobalVariable`: the variable.
ChangeValueMode: `SetGlobalVariable`: how it is changed.
VariableValue: `SetGlobalVariable`: the value.
ContaineredQuestPrototypeSID: `Container`: the quest file to run.
LinkedNodePrototypeSID: `BridgeEvent`: the node it watches.
SignalReceiverGuid: `SendSignal`: the placed object that gets the signal.
SignalSenderGuid: `OnSignalReceived`: the placed object that sends it.
NotePrototypeSID: `AddNote`: the note.
PlayWhenReceived: `AddNote`. Read from its name: an audio note starts playing at once.
SaveTypes: `RestrictSave`: the kinds of save to block.
PinWeights: `Random`: one weight per output.
ConsoleCommand: `ConsoleCommand`: the command.
```

## The journal

```config file JournalQuestPrototypes
The template of a journal quest.
```

```config keys JournalQuestPrototypes
@under JournalQuestPrototypes
```

```config file JournalQuestPrototypes/*
What the PDA journal shows for a quest: its name, its descriptions and its stages.
```

The journal is separate from the graph. A `SetJournal` node is what starts a journal quest, and each objective on screen is a **stage** that another `SetJournal` node starts and finishes. So we read a quest file with no journal file as one that runs unseen.

```cfg
// JournalQuestPrototypes/EQ05_EncounterJournal.cfg
EQ05 : struct.begin
   SID = EQ05
   Name = EQ05_Name
   Descriptions : struct.begin
      [0] = EQ05_Description_0
   struct.end
   ImagePath =
   MainQuest = false
   Stages : struct.begin
      EQ05_ComeToSignal : struct.begin
         SID = EQ05_ComeToSignal
         Description = EQ05_ComeToSignal_Description
         Optional = false
      struct.end
   struct.end
struct.end
```

No words are stored here. `Name`, `Descriptions` and a stage's `Description` are names of text entries, looked up in the game's localization.

```config keys JournalQuestPrototypes/*
SID: The journal quest's name. `SetJournal` nodes, conditions and dialogs refer to it.
Name: The name of the text entry holding the title, such as `EQ05_Name`. About a third of the entries set it.
Descriptions: The text entries of the quest's description. A `SetJournal` node switches between them with `JournalQuestDescriptionIndex`.
LocationSID: The map location the quest is filed under. `loc_several_places` is the most common value.
Region: The region the quest belongs to.
RewardTypes: The reward icons shown with the quest.
ImagePath: The picture shown with the quest in the journal.
MainQuest: Read from its name: `true` for a main-story quest, `false` for a side quest.
Stages: The quest's objectives. Each one is a named block.
Stages.<name>: One stage. The block is named after its `SID`.
Stages.<name>.SID: The stage's name. `SetJournal` nodes use it in `JournalQuestStageSID`.
Stages.<name>.Description: The text entry shown as the objective.
Stages.<name>.Optional: An optional objective.
SaveLoadImagePath: The picture shown on a save made during this quest.
```

## Global variables

```config file GlobalVariablePrototypes
Named values that quests and dialogs set and test: a switch, a counter or a word.
```

A global variable is how one quest leaves a mark that another quest, a dialog or a fast travel point can read later. `SetGlobalVariable` nodes and dialog actions write them. Conditions of the type `GlobalVariable` read them.

```config file GlobalVariablePrototypes/*
Three more files of global variables, grouped by what they are for.
```

The three files in the folder inherit the first block of the main file and differ only in what their variables are named for:

- `CluePrototypes.cfg` holds 112 switches named after stashes and caches.
- `QuestDependencyPrototypes.cfg` holds 24 switches named `DAF_QuestSwitch_...`.
- `SQ95_GlobalVariablePrototypes.cfg` holds one variable for one quest.

```config keys GlobalVariablePrototypes, GlobalVariablePrototypes/*
SID: The variable's name.
ID: A number. Many entries leave it out.
Description: A remark for the people who edit the file. Some shipped ones are in Russian.
Type: What the variable holds.
DefaultValue: The value at the start of a new game. `True` or `False` for a switch, a number for a counter.
```

## Scripts run when a game starts

```config file Scripts/OnGameLaunch/*
Lists of console commands, each list under a name.
```

One entry is a name and a `ScriptsArray` of console commands. By the folder's name they are run when a game starts. `OnGameLaunchScripts.cfg` holds two general lists, `DebugEditorGameLaunch` and `GameLaunchRootGraph`; the first starts the quest `rootgraph`. Nearly all the other files hold one list named after a quest. 315 of the 335 lists begin with `XSetGlobalBool DBG_IsDebug 1` and then start a quest node, which reads as a developer's way of jumping straight to a quest.

```cfg
// Scripts/OnGameLaunch/OnGameLaunchScripts_ANCQ01.cfg
[0] : struct.begin
   SID = OnGameLaunchScripts_ANCQ01
   ScriptsArray : struct.begin
      [*] = XSetGlobalBool DBG_IsDebug 1
      [*] = XStartQuestNodeBySID ANCQ01_P_Technical_DebugStart
   struct.end
struct.end
```

Two commands from these lists are worth knowing. `XStartQuestBySID <quest>` starts a quest, and is the command GSC's guide has you type to test a new one. `XStartQuestNodeBySID <node>` starts a single node.

```config keys Scripts/OnGameLaunch/*
SID: The list's name. The command `XExecuteAdditionalScript <name>` names another list; one shipped list uses it.
ScriptsArray: The console commands, in order.
```

```config file Scripts/ScenarioFlagScripts
Console commands tied to the value of a scenario flag. The shipped file holds test entries.
```

```config keys Scripts/ScenarioFlagScripts
ScriptsArray: One entry per flag value.
ScriptsArray[].ScenarioFlagKey: The flag.
ScriptsArray[].ScenarioFlagValue: The value of the flag the commands belong to.
ScriptsArray[].ScriptsSubArray: The console commands.
```

## Journal texts

```config file Texts/*
Seven leftover text files for four quests' journals, in English and Russian.
```

These files are not written in the struct syntax of the rest of the folder. Each is a list of pairs: a line that starts with `@` and names a text entry, and under it the text.

```text
	@SQ05_Name
Бандитский беспредел
	@SQ05_Description_0
...
```

The entry names match journal keys: `@SQ13_mat_Name`, `@FindArtifactSoul_Description`. Four of the seven files are empty, and the one English file that is not names its entries with no text under them. So this folder is not where the game's journal text comes from. The game's text lives in its localization assets.

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. The node counts, the wiring counts and the event table were counted from the same files. What a node type or a key does is taken from GSC's guide "Zone Kit Quest Toolset. Creating your first quest modification from a clean slate" where the note says so, and otherwise from the name, the keys and the shipped values. We have not built a quest and run it against this page, so a note that reads as a plain statement is still a reading of the files.
