---
title: Dialogs and contextual actions
description: How conversations are stored: the chain, its phrases and replies, the pools of lines NPCs say on their own, and the contextual actions that give NPCs something to do. Also the constants for barks and dialog lighting.
order: 115
status: draft
updated: 2026-12-08
game: 2.1.0
---

Everything a character says is on this page, from a scripted conversation with choices down to the shout of a bandit who has spotted you. So is everything an NPC does when nothing is happening: sitting by a fire, smoking, sniffing the ground.

Like quests, most of these files are written out by the editor's tools and are for reading more than for typing. The page covers these groups:

| Folder or file | What one file holds | How many |
|---|---|---|
| `DialogChainPrototypes/` | One conversation: who takes part and where it starts. | 8,314 files |
| `DialogPrototypes/` | Every phrase and reply point of one conversation. | 8,227 files, 27,486 entries |
| `DialogPoolPrototypes.cfg` and its folder | Which conversations NPCs may start on their own, and when. | 25 files, 748 entries |
| `ContextualActionBlueprintPrototypes/` | Who can perform one contextual action. | 318 files |
| `ContextualActionNodePrototypes/` | What that contextual action plays. | 318 files |
| `InfotopicPrototypes.cfg` | The rumours NPCs tell. | 38 topics |
| `SingletonConstants.cfg` and its folder | Fixed numbers: time, barks, the light on a speaker's face. | 3 files |

## How a conversation is stored

A conversation is two files with one name.

- The file in `DialogChainPrototypes/` is the **chain**: the conversation as a whole. It names the speakers and the first phrase.
- The file in `DialogPrototypes/` holds the **dialogs**: one block per phrase, and one block for each point where the game waits for a reply or tests something. Every block says which blocks may follow it.

Of the 8,298 chain files in the top folder, 8,210 have a dialog file of the same name.

Nothing here contains the words that are spoken. A phrase names a text entry, and the text and the voice file are found by that name. Text is made with the editor's Mod TextTool, which GSC documents separately.

A chain starts in one of three ways:

- a quest node of the type `SetDialog` names it (see [Quests](/config/quests))
- a dialog pool offers it for an event, such as an NPC being hit
- an NPC's own entry names it as a standing topic, such as its greeting or its goodbye

## Dialog chains

```config file DialogChainPrototypes
The template of a chain.
```

```config keys DialogChainPrototypes
@under DialogChainPrototypes
```

```config file DialogChainPrototypes/*
One file per conversation: who takes part, where it starts and what may interrupt it.
```

```cfg
// DialogChainPrototypes/Alaf_scen_giveme.cfg
Alaf_scen_giveme : struct.begin
   SID = Alaf_scen_giveme
   DLC = None
   StartingDialogPrototypeSID = Alaf_scen_giveme_hello_55645
   DialogOnTheGo = false
   CanBeInterrupted = false
   ContinueAfterInterrupt = false
   IsInteractive = true
   DialogMembers : struct.begin
      [0] : struct.begin
         DialogMemberName = cernozem_0
         OptionalMember = false
      struct.end
   struct.end
   IsPCDialogMember = true
struct.end
```

```config keys DialogChainPrototypes/*
SID: The chain's name. The file is named after it, and so is its dialog file.
DLC: `None` or `BaseGame` in the shipped files.
StartingDialogPrototypeSID: The first block of the conversation: an entry of the dialog file.
DialogOnTheGo: `true` on three chains in five. Nearly every chain named `..._Comment_...` sets it, and few chains with replies do. Read from that and from its name: the line is said while the characters carry on with what they were doing.
CanInterruptByCombat: Read from its name: a fight may cut the conversation short.
CanInterruptByEmission: Read from its name: an emission may cut the conversation short.
ContinueAfterInterrupt: Read from its name: the conversation picks up again after an interruption.
IsInteractive: The player is given replies to choose from. `true` on 650 chains.
DialogMembers: The speakers, in order. A dialog names its speaker by position in this list.
DialogMembers[].DialogMemberName: The speaker, by character name. The most common are `freestalkers_0`, `army_0` and `bandits_0`, used by the general lines of those factions.
DialogMembers[].OptionalMember: The conversation can go ahead without this speaker.
IsPCDialogMember: The player character takes part.
CanBeInterrupted: 1,367 chains have this key and the other 6,947 have the two `CanInterruptBy...` keys, so it reads as an older form of that pair.
```

## Dialogs

```config file DialogPrototypes
The template of a dialog block.
```

```config keys DialogPrototypes
SID: The block's name.
DialogChainPrototypeSID: The chain the block belongs to.
```

```config file DialogPrototypes/*
One file per conversation, holding a block for every phrase, reply point and test in it.
```

### One phrase

```cfg
ANCQ02_Comment_Fight_angry_FF_51569 : struct.begin
   SID = ANCQ02_Comment_Fight_angry_FF_51569
   TextToolPhraseSID = ANCQ02_Comment_Fight_angry_FF_51569
   DialogChainPrototypeSID = ANCQ02_Comment_Fight
   DialogMemberIndex = 0
   Unskippable = true
   DialogMembersAnimations : struct.begin
      [0] : struct.begin
         EmotionalState = EEmotionalFaceMasks::None
         LookAtTarget = -1
         DialogAnimations =
      struct.end
   struct.end
   NextDialogOptions : struct.begin
      [0] : struct.begin
         NextDialogSID =
         Terminate = true
      struct.end
   struct.end
   HasVOInSequence = false
struct.end
```

This is a whole conversation of one line. One speaker says one phrase, and the only option after it ends the conversation.

Not every block is a phrase. Three kinds of block carry no text:

- A block named `..._WaitForReply` stops and shows the player the replies listed in its `NextDialogOptions`. It sets `ShowNextDialogOptionsAsAnswers = true`.
- A block named `..._If` tests conditions. Its `NextDialogOptions` holds two named blocks, `True` and `False`, in place of a numbered list.
- Some blocks name level sequences to play, such as a cutscene, in `LocalizedSequences`.

```config keys DialogPrototypes/*
@depth 1
@only SID, TextToolPhraseSID, DialogChainPrototypeSID, DialogMemberIndex, Unskippable, HasVOInSequence, VisibleOnFailedCondition, MainReply, NodePrototypeVersion, Text, AnswerText, CanBeInterrupted, SpeechDuration, ShowNextDialogOptionsAsAnswers, DialogMemberName, BrokenGameDataFilter
SID: The block's name. In the shipped files a phrase is named after its chain, a label and a number.
TextToolPhraseSID: The name of the phrase's text. In the shipped files it is the same as the `SID`.
DialogChainPrototypeSID: The chain the block belongs to.
DialogMemberIndex: Who speaks: a position in the chain's `DialogMembers`, counted from `0`. In the shipped files `-1` is on the player character's lines and on the blocks that wait or test.
Unskippable: The player cannot skip the phrase.
HasVOInSequence: Read from its name: the voice is part of a level sequence and is not played separately.
NodePrototypeVersion: A version number written by the tool.
Text: A text entry named directly, on the blocks that do not use `TextToolPhraseSID`.
AnswerText: The short label of a reply, where the reply button shows other words than the phrase itself.
ShowNextDialogOptionsAsAnswers: The options after this block are shown to the player as replies.
DialogMemberName: The speaker's name as a text entry, on blocks that set it directly.
```

### What may follow

`NextDialogOptions` is the list of blocks that may come next. On a phrase it has one entry. On a block that waits for a reply it has one entry per reply.

```config keys DialogPrototypes/*
@under NextDialogOptions[]
@depth 1
NextDialogSID: The block that follows. Blank on the option that ends the conversation.
Terminate: `true` ends the conversation here.
AvailableFromStart: Read from its name: the reply is on offer from the first time the player reaches this point.
VisibleOnFailedCondition: Read from its name: a reply whose conditions fail is still shown.
IncludeBy: Phrases. Read from its name: saying one of them adds this reply.
ExcludeBy: Phrases. Read from its name: saying one of them removes this reply.
Conditions: Tests the reply must pass to be offered. The next section has the fields.
ImportantChoiceBranch: Set on 30 replies: the story branch the reply commits the player to.
```

### Conditions

A reply can be tied to conditions: having enough money, holding an item, a quest being at a certain stage. The block is the same one quest nodes use, a list of groups of conditions, and [Quests](/config/quests) describes its fields. Three fields appear only in dialogs: `RandomProbability`, `FastTravelPrototypeSID` and `LocationIndex`.

```cfg
Conditions : struct.begin
   [0] : struct.begin
      [0] : struct.begin
         ConditionType = EQuestConditionType::Money
         ConditionComparance = EConditionComparance::GreaterOrEqual
         Money : struct.begin
            VariableType = EGlobalVariableType::Int
            VariableValue = 1000
         struct.end
         TargetCharacter = AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
      struct.end
   struct.end
struct.end
```

The id made of 32 letters `A` stands for the player, as it does in quest nodes.

```config keys DialogPrototypes/*
@under NextDialogOptions[].Conditions[][]
@depth 1
ConditionType: What is tested.
ConditionComparance: How the tested value is compared with the one given.
Money: For `Money`: the amount.
TargetCharacter: Whose value is tested.
ItemPrototypeSID: For the item types: the item.
ItemsCount: For the item types: how many.
RandomProbability: A chance, from `0` to `1`.
FastTravelPrototypeSID: On fast travel replies: the guide.
LocationIndex: On fast travel replies. Read from its name: which of the guide's destinations.
```

The same block appears in three more places with the same fields: under `True` in a block that tests, in `TopicAvailabilityConditions` on a phrase, and in a top-level `Conditions` on 240 blocks.

### Actions

A phrase can do something when it is said: take money, hand over an item, open the trade screen, end the conversation.

```cfg
DialogActions : struct.begin
   [0] : struct.begin
      DialogAction = EDialogAction::Bribe
      DialogActionParam : struct.begin
         VariableType = EGlobalVariableType::Int
         VariableValue = 1000
      struct.end
   struct.end
struct.end
```

```config keys DialogPrototypes/*
@under DialogActions[]
DialogAction: What happens.
DialogActionParam: The action's value: an amount of money, an item, a number. Some actions need none.
DialogActionParam.VariableType: The kind of value.
DialogActionParam.VariableValue: The value.
ItemsCount: For the item actions: how many.
WithEquipped: For the item actions: count items that are worn or held.
GlobalVariablePrototypeSID: For `SetGlobalVariable`: the variable.
ChangeValueMode: For `SetGlobalVariable`: how the variable is changed.
VariableValue: For `SetGlobalVariable`: the value.
ConsumablePrototypeSID: A consumable, such as `Vodka`, `Water` or `Bread`.
```

A second list, `DialogAnswerActions`, has the same shape. In the phrase this example is taken from, the two lists hold the same action. What separates them in the game is not something we have confirmed.

### Faces and gestures

`DialogMembersAnimations` has one entry per speaker, in the chain's order, for the time this phrase is on screen.

```config keys DialogPrototypes/*
@under DialogMembersAnimations[]
EmotionalState: The speaker's expression.
LookAtTarget: Read from its name: which speaker this one looks at, by position. `-1` on most.
DialogAnimations: Gestures played during the phrase.
DialogAnimations[].GestureTiming: When, in seconds.
DialogAnimations[].DialogAnimationType: Which gesture.
```

### Voice and sequences

```config keys DialogPrototypes/*
@depth 1
@only AKEventName, AKEventSubPath, FaceAnimationSubPath, FaceAnimationAssetName, AssetsSubPath, VoiceModulatorPrototypeID, LocalizedSequences, LoopSequence, PreblendSequence, PreblendTime, BlendExpForEaseInOut, WaitForSequenceToFinish, TargetLocation, SelfLocation, RotationTime
AKEventName: The voice event, on the phrases that name it directly.
AKEventSubPath: The folder of the voice event.
FaceAnimationSubPath: The folder of the face animation.
FaceAnimationAssetName: The face animation.
AssetsSubPath: One folder for both voice and face animation.
VoiceModulatorPrototypeID: A voice filter, for a line heard over a radio.
LocalizedSequences: Level sequences to play, one per voice language.
LoopSequence: The sequence loops until the conversation moves on.
```

## Dialog pools

```config file DialogPoolPrototypes
The template of a pool, and five pools kept beside it.
```

```config file DialogPoolPrototypes/*
The pools, 24 files of them: one per faction and group size, one per named character, and a few for special cases.
```

A pool answers one question: something has happened to an NPC, so what does it say? Each pool names an event, the NPCs it applies to, and the chains to choose from.

```cfg
Army_Combat_Start_G : struct.begin {refurl=../DialogPoolPrototypes.cfg;refkey=Default}
   SID = Army_Combat_Start_G
   RequiresGroup = true
   DialogEventType = EDialogEventType::Combat_Start
   DialogMemberRestrictions : struct.begin
      FactionRestrictions : struct.begin
         Faction = Army
      struct.end
      ExcludedObjPrototypes : struct.begin
         [0] = Doktor_dalin
         [1] = Polkovnik_korsunov
      struct.end
   struct.end
   AvailableDialogs : struct.begin
      [0] = General_army_0_NPC_Combat_Start_Group_1
      [1] = General_army_0_NPC_Combat_Start_Group_2
   struct.end
struct.end
```

Read: when a fight starts, a soldier of the Army faction who is in a group, and is not one of the named officers, says one of these two lines.

All 24 files have one shape. The faction, hub and quest files inherit `Default` from the file above the folder; the named-character files write every pool out in full. They differ in who they are for:

| Files | Who the pools are for |
|---|---|
| `Group_Army`, `Group_Bandits`, `Group_FreeStalkers`, `Group_Monolith` | A faction's NPCs when they are in a group. `RequiresGroup = true`, and only these files set how many members a line needs. |
| `GroupAgnostic_Army`, `GroupAgnostic_Bandits`, `GroupAgnostic_FreeStalkers`, `GroupAgnostic_Monolith` | The same factions and the same events, alone or in a group. `RequiresGroup = false`. |
| `Zombie` | Zombies: twelve pools, among them their own attack and moan events. |
| `Brodyaga`, `Dalin`, `Degtarev`, `Faust`, `German`, `Kajmanov`, `Korshunov`, `Mikluha`, `Rihter`, `Scar`, `Strelok`, `Voronin` | One named character each. The pool is tied to the character with `ObjPrototypeRestrictions`. |
| `Hub_Emission` | The emission warnings given by the leaders of hubs. |
| `QuestNPC_Busy_Notopics`, `QuestNPC_Death` | Quest characters: their "busy" line and their death sound. |

```config keys DialogPoolPrototypes, DialogPoolPrototypes/*
SID: The pool's name.
DialogEventType: The event the pool answers.
RequiresGroup: The speaker must be in a group.
RequiredMembersCount: How many speakers the line needs.
OptionalMembersCount: How many more may join in.
DialogMemberRestrictions: Who the pool is for.
DialogMemberRestrictions.FactionRestrictions: The factions the speaker must belong to.
DialogMemberRestrictions.ExcludedFactions: Factions left out.
DialogMemberRestrictions.ObjPrototypeRestrictions: The characters the pool is for, by their NPC entry.
DialogMemberRestrictions.ExcludedObjPrototypes: Characters left out. The faction pools list the named characters here, so that they keep to their own lines.
AvailableDialogs: The chains to choose from.
```

The lists inside `DialogMemberRestrictions` are written two ways in the shipped files, as numbered entries (`[0] = Zombie`) and under a key (`Faction = Army`). That is why some rows of the table come in pairs.

Every event a pool can answer:

```config values EDialogEventType
```

## Infotopics

```config file InfotopicPrototypes
The rumours and small talk an NPC offers: lists of chains, each with rules for who tells them and where.
```

An infotopic is a list of chains and a set of gates. The gates come in pairs: a `Required...` list that must be met and a `Blocking...` list that must not. The notes in the table are read from the key names and the shipped values.

```config keys InfotopicPrototypes
SID: The topic's name.
InfotopicDialogs: The chains the topic can play.
RandomWeight: How likely this topic is to be picked over the others on offer.
ZoneSearchRadius: The radius used with `RequiredZoneSIDs`, in centimetres.
RequiredGlobalVariables: Global variables that must hold a value.
BlockingGlobalVariables: Global variables that must not. The shipped ones are named `DAF_QuestSwitch_DutyTopicOff` and the like.
RequiredNPCs: The topic is told only by these characters.
RequiredFactions: The topic is told only by these factions.
RequiredReputations: The player's standing with a faction must be at this level.
RequiredRegions: The topic is told only in these regions.
RequiredZoneSIDs: The topic is told only near these placed zones.
RequiredLairs: The topic is told only near a lair of this faction.
LairSearchRadius: The radius used with `RequiredLairs`, in centimetres.
```

## Contextual actions

A contextual action is something an NPC does at a spot: lean on a wall, warm its hands, eat. It is what makes a camp look lived in. Each one is two files with one name, and of the 318 names, 317 have both.

- The **blueprint** says who can do it: what kind of creature, with which skeleton, to meet which need.
- The **node** file says what is played: a tree that ends in animations.

A level designer places a contextual action as a spawn record of the type `ContextualAction`; 23,308 of the shipped spawn records are of that type, and they carry a `ContextualActionSID` key (see [Spawning and the living world](/config/spawning)).

### Who can do it

```config file ContextualActionBlueprintPrototypes
The template of a contextual action blueprint.
```

```config keys ContextualActionBlueprintPrototypes
@under default
```

```config file ContextualActionBlueprintPrototypes/*
One file per contextual action: the kind of creature it is for, the needs it meets and the skeleton it is animated on.
```

```config keys ContextualActionBlueprintPrototypes/*
@depth 1
SID: The action's name. The node file of the same name holds what it plays.
InvolvedAgentCount: How many characters take part. `2` on two shipped actions, `1` on the rest.
ContextualAgentType: The kind of creature the action is for.
Needs: The needs the action meets. Read from its name and from `NPCNeedsPresetPrototypes.cfg`, which uses the same list: an NPC picks an action that answers what it currently needs.
AttachReferenceNames: Props the action uses, such as a glass or a bolt.
Skeleton: The skeleton the animations are made for.
SkeletalMesh: A mesh on that skeleton. Most human actions name a test mesh here, `SK_mon_01_AnimTest`.
CanInteractWithPlayer: Read from its name: the player can talk to the NPC while it performs the action.
UsingWeapon: The action is performed with the weapon in hand.
AnimationFinalFrameTransforms: Read from its name: where the character stands at the end of the animation.
Factions: The factions the action is limited to.
```

Every need an action can meet:

```config values EContextualActionNeeds
```

### What it plays

```config file ContextualActionNodePrototypes
The template of a contextual action's node tree.
```

```config keys ContextualActionNodePrototypes
@under ContextualActionNodePrototypes
```

```config file ContextualActionNodePrototypes/*
One file per contextual action: the tree of animations it plays on the way in, while it lasts, on the way out and when it is cut short.
```

The file holds one block of the type `Start`, and that block holds up to four smaller trees:

| Key | What it is |
|---|---|
| `Enter` | Played to get into the action. Set on about half the actions. |
| `Execute` | The action itself. Always set. |
| `Exit` | Played to leave the action. |
| `Interrupt` | Played when the action is cut short. |

Each of those is a node, and a node is either an animation or a selector that holds more nodes:

```config values EContextualActionNodeType
```

- `Animation` plays the montages in its `AnimationData`.
- `SequentialSelector` plays its nodes one after another.
- `RandomSelector` picks among its nodes by `Weights`, and repeats as `Repetitions` says.
- `ConditionalSelector` picks the node that fits the NPC's current `Need`.
- `DistanceSelector` is what `Enter`, `Exit` and `Interrupt` use in the shipped files.

These one-line descriptions are read from the type names and the shipped trees, not tested.

A short one, in full. It plays an "in" animation, then the main animation twice, then an "out" animation:

```cfg
// ContextualActionNodePrototypes/CA_Blinddog_Pee.cfg, shortened
Execute : struct.begin
   NodeType = EContextualActionNodeType::ConditionalSelector
   ConditionalSelectorNodes : struct.begin
      [0] : struct.begin
         Need = EContextualActionNeeds::Work
         NodeType = EContextualActionNodeType::SequentialSelector
         Effects : struct.begin
            [0] : struct.begin
               Type = EContextualActionEffectType::ChangeNeedValue
               ContextualActionNeed = EContextualActionNeeds::Work
               ChangeValuePerSelector = -100.0
            struct.end
         struct.end
         SequentialSelectorNodes : struct.begin
            [0] : struct.begin
               NodeType = EContextualActionNodeType::Animation
               AnimationData : struct.begin
                  [0] : struct.begin
                     MontagePath = /Script/Engine.AnimMontage'/Game/.../MG_blinddog_pee.MG_blinddog_pee'
                     MontageSection = in
                  struct.end
               struct.end
            struct.end
            [1] : struct.begin
               NodeType = EContextualActionNodeType::RandomSelector
               Repetitions = ERepetitions::PlayCount
               RepetitionsCount = 2
               ...
            struct.end
            ...
         struct.end
      struct.end
   struct.end
struct.end
```

The top of every file:

```config keys ContextualActionNodePrototypes/*
@depth 1
SID: The action's name, the same as its blueprint's.
NodeType: `Start` on every file's top block.
Preconditions: What must be true of the NPC for the action to be allowed.
Effects: What performing the node changes. Blank on every top block; the shipped effects sit on nodes deeper in.
Enter: The way in.
Execute: The action itself.
Exit: The way out.
Interrupt: What plays when the action is cut short.
NodePrototypeVersion: A version number written by the tool.
```

The preconditions of the top block:

```config keys ContextualActionNodePrototypes/*
@under Preconditions[]
Type: What is tested.
AllowedAgentType: For `AllowedAgentType`: a number. `1`, `2` and `3` are used.
BodyParts: For `AvailableBodyPart`. Read from the names: the body parts that must be free of the gear listed in `ContextualActionBodyPartsPrototypes.cfg`.
```

One branch of a `ConditionalSelector`. The same keys repeat at every level of the tree, which is why the whole file is not shown as one table:

```config keys ContextualActionNodePrototypes/*
@under Execute.ConditionalSelectorNodes[]
@depth 1
Need: The need this branch answers.
NodeType: What kind of node the branch is.
Effects: What the branch changes, such as lowering the need it answers.
Weights: The weights of a `RandomSelector`'s nodes, in order.
Repetitions: How a `RandomSelector` counts its repeats.
RepetitionsCount: How many repeats, or how many seconds.
RandomSelectorNodes: The nodes a `RandomSelector` picks from.
SequentialSelectorNodes: The nodes a `SequentialSelector` plays in order.
AnimationData: The montages an `Animation` plays.
```

### Settings shared by all contextual actions

```config file ContextualActionBodyPartsPrototypes
Which pieces of gear get in the way of an action that uses the head, the back or the skirt area.
```

```config keys ContextualActionBodyPartsPrototypes
BodyParts[].BodyPart: The body part.
BodyParts[].RestrictedItems: Short names such as `mas_mil`, `hea_sci`, `Bpa` and `Exo`, which read as fragments of the names of masks, helmets, backpacks and exoskeletons.
```

```config file ContextualActionDialogSettingsPrototypes
Limits for the conversations NPCs hold as contextual actions.
```

```config keys ContextualActionDialogSettingsPrototypes
MaxDialogMembersCount: The most NPCs in one conversation.
MaxAnecdoteMembersCount: The most NPCs listening to one joke.
MinDialogNeedValue: Read from its name: how strong the need to talk must be before a conversation starts.
MinMonologNeedValue: The same, for talking alone.
MinAnecdoteNeedValue: The same, for telling a joke.
```

```config file MisansceneNodePrototypes/TestMisanscene
A test file: one small staged scene of eight nodes. Nothing else in the shipped files uses this format.
```

```config keys MisansceneNodePrototypes/TestMisanscene
NodeType: `Start`, `Action` or `Switch`.
Connections.Input: The nodes that lead here.
Connections.Output: The nodes this one leads to.
Chances: On the `Switch` node: one number per output. The shipped three add up to 100.
```

## Constants

Three files hold fixed numbers that the engine's managers read. They are not lists of entries: each key is set once.

```config file SingletonConstants
Settings of six engine managers: time and sky, input hold times, reflections, asset loading, speech cooldowns and the broken-data notice.
```

Only one of the six sections has to do with dialogs. The file is on this page because its folder is.

```config keys SingletonConstants
@only TimeManager
TimeManager.Latitude: With `Longitude`, a place on Earth. The shipped pair of numbers is the Chornobyl area.
TimeManager.TimeZone: Read from its name: hours ahead of UTC.
TimeManager.StartYear: Read from the names: with the five keys after it, the date and time a new game starts at.
```

```config keys SingletonConstants
@only InputManager, SpeechManager, CustomAssetManager, BrokenGameDataManager
InputManager.Dualshock4.Actions[].TimeThresholdHold: How long the button is held before it counts as a hold, in seconds.
SpeechManager.SpeechEventCooldown[].CooldownSec: Seconds before the same kind of combat shout may be heard again.
```

```config keys SingletonConstants
@only ReflectionManager
```

```config file SingletonConstants/*
Two files: the rules for barks, and the light put on a speaker's face.
```

### Barks

A bark is a line an NPC says on its own, picked from a dialog pool. `BarkManager.cfg` decides how often barks may happen and how far they carry. Most of its sections are tables with one number per event, and a `Default...` key beside each table gives the number for every event not listed.

```config keys SingletonConstants/BarkManager
@depth 1
DefaultBarkHearingRadius: How far a bark is heard, in centimetres, unless the table below says otherwise.
BarkHearingRadii: The hearing radius for single events. Every combat event is set to `8000`.
InstantBarkTypes: Events whose bark is said at once and does not wait in the queue.
QuestNPCAllowedCommentCategories: The kinds of bark a quest character may still say.
DefaultEventTypeCooldown: Seconds before the same event may bark again.
EventTypeCooldown: The cooldown for single events, from `3` seconds for a zombie's attack to `120` for the start of a fight.
SpeakerCooldown: Seconds before the same NPC barks again.
VoiceCooldown: Seconds before the same voice is heard again.
VariantCooldown: Seconds before the same recorded variant is heard again.
GlobalCooldown: Seconds between any two barks.
DefaultBarkReactionRadius: How near an NPC must be to react to a bark.
MaxBarksInQueue: How many barks may wait at once.
DefaultBarkRequestValidityDuration: Seconds a waiting bark stays worth saying.
BarkRequestValidityDuration: The same for single events. GSC's comment in the file on `FastTravel_Arrival`: it is requested right after the fast travel loading screen, and would otherwise be dropped after the default 0.3 seconds.
VoiceGroups: The voices each faction's NPCs are given, by letter.
```

### Light on a speaker's face

By its keys, the game puts a point light and a spot light near a speaker during a conversation. `DialogLight.cfg` holds where they stand and how bright they are.

```config keys SingletonConstants/DialogLight
@depth 1
PointLight: The point light's place and colour temperature, in each of the four arrangements.
SpotLight: The spot light's place, direction and colour temperature. Four of its angles are written with a stray dot in the shipped file, as `124.5.f` and `324.5.f`.
[].Exposure: In the two intensity tables: a camera exposure.
[].Value: In the two intensity tables: the light's brightness at that exposure.
PointLightContactShadowLength: Written in the shipped file as `0.1f;`, with a stray semicolon.
EnableFadeTime: Seconds for the lights to come up.
DisableFadeTime: Seconds for the lights to go down.
UpdateLightRate: GSC's comment in the file: "During dialog, exposition and light params will be recalculated once in %UpdateLightRate% seconds".
MainLightSourceMaxDistance: GSC's comment in the file: "Ignore light sources further than MainLightSourceMaxDistance".
MainLightSourceMinIntensity: GSC's comment in the file: light sources dimmer than this are ignored.
DecreaseIntensityOverDistance: GSC's comment in the file: if true, the main light source's intensity is its original intensity divided by the distance to it.
```

The file has four arrangements, `MainLightOnLeftBack`, `MainLightOnLeftFront`, `MainLightOnRightBack` and `MainLightOnRightFront`. By their names, one is chosen by where the scene's own main light is. GSC's comment in the file: "Light location height is calculated from head socket location. Default head height is 180". Two tables, `SpotLightIntensity` and `PointLightIntensity`, give the brightness of each light for each camera exposure from `-10` to `12`.

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. The counts of files that pair up by name were made on the same files. What a key does is taken from GSC's comments in the files where the note says so, and otherwise from the key's name, the shipped values and the examples shown. Notes that begin "Read from its name" are guesses we thought worth giving. We have not changed a dialog or a contextual action and watched the result, so none of this page is tested in the game.
