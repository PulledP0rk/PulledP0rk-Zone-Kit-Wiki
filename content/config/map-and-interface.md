---
title: Map, travel and interface
description: Fast travel and what it costs, the markers on the map, the PDA's tutorial pages, popups and notifications, achievements, the statistics screen and the credits.
order: 130
status: draft
updated: 2026-12-08
game: 2.1.0
---

This page collects the config files behind what the player sees around the game itself: the map and the ways to cross it, the tutorial pages of the PDA, the popups at start-up, the achievements and the credits.

| Files | What they hold |
|---|---|
| `FastTravelPrototypes.cfg`, `FastTravelLocationPrototypes.cfg`, `FastTravelDestinationPrototypes.cfg`, `FastTravelEconomyPrototypes.cfg` | Fast travel: who offers it, where it goes and what it costs. |
| `MarkerPrototypes.cfg` | The markers of the map. |
| `PDATutorialPrototypes.cfg` | The tutorial hints and the tutorial pages of the PDA. |
| `GreetingsPopupPrototypes.cfg`, `UpdatePopupPrototypes.cfg` | The popups shown at start-up. |
| `UserNotificationPrototypes.cfg`, `NotificationEventPrototypes.cfg` | Messages to the player, and noises that NPCs notice. |
| `Achievements.cfg`, `Statistics.cfg`, `Credits.cfg` | Achievements, the statistics screen and the credits. |

## Fast travel

Fast travel is a conversation. The player talks to a guide, picks a place from the replies, pays, and arrives. Four files stand behind it, and they describe two kinds of guide.

- **Hub guides** stand in the 14 large settlements. Each has a fixed list of routes with a fixed price. `FastTravelPrototypes.cfg` holds the guides and `FastTravelLocationPrototypes.cfg` the places.
- **A-Life guides** are squad leaders out in the Zone. Their destinations are worked out on the spot and so is the price. `FastTravelDestinationPrototypes.cfg` holds the places they can go and `FastTravelEconomyPrototypes.cfg` the price formula. GSC's comments in these two files are detailed, and the notes below quote them.

The pieces are tied together by name:

1. An NPC entry names its guide with `FastTravelPrototypeSID` (see [NPCs and factions](/config/npcs)).
2. The guide's `SID` is also the name of its conversation, in `DialogChainPrototypes/FastTravel/` (see [Dialogs and contextual actions](/config/dialogs)).
3. Each route of the guide names two locations, where it starts and where it ends.
4. A location is open only once its global variable is set. The shipped ones are named `<Place>_Guideway` (see [Quests](/config/quests) for global variables).

### Places

```config file FastTravelLocationPrototypes
The 14 places a hub guide can take the player to: where the player lands and what unlocks the place.
```

```cfg
[1] : struct.begin {refkey=[0]}
   SID = terricon
   Name = hub_terricon
   PlayerLocation : struct.begin
      X = 421180.0
      Y = 412370.0
      Z = 2120.0
      Yaw = -160.0
   struct.end
   RequiredGlobalVariables : struct.begin
      [0] : struct.begin
         GlobalVariablePrototypeSID = Terricon_Guideway
         GlobalVariableValue = 1
      struct.end
   struct.end
struct.end
```

```config keys FastTravelLocationPrototypes
SID: The place's name. Guides and destinations refer to it.
Name: The place's name on the map. By GSC's comment in the destinations file, a place's title is usually the text entry `sid_locations_<Name>_name`.
PlayerLocation: Where the player lands and which way the player faces.
RequiredGlobalVariables: Global variables that must hold a value before the place is offered.
RequiredGlobalVariables[].GlobalVariablePrototypeSID: The variable. One `..._Guideway` variable per place in the shipped file.
RequiredGlobalVariables[].GlobalVariableValue: The value it must have.
BlockingGlobalVariables: Global variables that close the place. Only the template has an entry, an empty one.
```

### Hub guides

```config file FastTravelPrototypes
The 14 hub guides: every route each one offers and its price.
```

One block is one guide. Its `Locations` list holds one route per destination, so the shipped guides have 13 routes each: every other hub.

```cfg
[1] : struct.begin {refkey=[0]}
   SID = TerriconGuider
   Locations : struct.begin
      [0] : struct.begin
         Name = Zalesie
         CurrentFastTravelLocationPrototypeSID = terricon
         DestinationFastTravelLocationPrototypeSID = zalesie
         RequiredMoney = 1500.0
         RequiredItems =
      struct.end
      ...
   struct.end
struct.end
```

Only the template sets the price multipliers, the overweight rule and the delay, so all 14 guides share them.

```config keys FastTravelPrototypes
SID: The guide's name. Its conversation is the dialog chain of the same name.
Locations: The routes the guide offers.
Locations[].Name: A label for the route.
Locations[].CurrentFastTravelLocationPrototypeSID: Where the route starts: an entry of `FastTravelLocationPrototypes.cfg`. On a hub guide this is the guide's own hub.
Locations[].DestinationFastTravelLocationPrototypeSID: Where the route ends.
Locations[].RequiredMoney: The base price.
Locations[].RequiredItems: Items the trip costs as well. No shipped route asks for any.
DiscountCoefficients: Price multipliers, by their names.
DiscountCoefficients.RankDiscountCoefficient: One multiplier per player rank. The shipped values run from `1.5` for a newbie to `0.5` for a master.
DiscountCoefficients.ReputationDiscountCoefficient: One multiplier per level of standing with the guide's faction, from `5.0` for an enemy to `0.5` for a friend.
DiscountCoefficients.GlobalVariableCoefficient: A multiplier applied while a global variable holds a value. The shipped list is empty.
OverweightLock: What carrying too much does to fast travel.
GuideDelay: `120.0` in the template. What it delays is not confirmed.
MaxAccumulatedPointsForVitals: Read from its name: a cap on how much hunger, radiation and bleeding build up over the trip.
```

### Destinations of A-Life guides

```config file FastTravelDestinationPrototypes
The 71 places an A-Life guide can offer, each with its marker, its gates and where the player arrives.
```

Every note in this table that is in quotation marks is GSC's comment in the file.

```config keys FastTravelDestinationPrototypes
SID: The destination's name. The shipped ones begin with `dest_`.
TitleSID: "Localization SID shown in the dialogue answer, usually sid_locations_<FastTravelLocation Name>_name."
FastTravelLocationPrototypeSID: "Optional. Reuses an already authored arrival transform and its Guideway gates from FastTravelLocationPrototypes.cfg." Nine destinations use it.
MarkerPrototypeSID: "Optional. Used for discovery gating and as a world position fallback only." An entry of `MarkerPrototypes.cfg`.
bIsMajorLocation: "Major destinations ignore the guide proximity radius and are offered anywhere once unlocked." `false` on every shipped destination.
bEnabled: `true` in the template.
AvailabilityRadius: "Overrides FastTravelEconomyPrototypes MinorLocationRadius for this destination. 0 keeps the global value."
PriceSurcharge: "Flat surcharge added on top of the calculated price."
bIgnoreHostileTerritory: "Whether to ignore hostile territory when determining availability."
ArrivalPoint: "Explicit arrival transform, ignored when FastTravelLocationPrototypeSID is set."
AnchorPoint: "Optional override for the stable anchor used by pricing and availability checks, ignored when zero."
RequiredGlobalVariables: Global variables that must hold a value before the destination is offered.
BlockingGlobalVariables: Global variables that close the destination. All 71 destinations are closed by `IsPointOfNoReturn`.
```

### The price of an A-Life guide

```config file FastTravelEconomyPrototypes
The price formula and the limits of A-Life guides: one template and the one entry the game uses.
```

GSC's comment in the file gives the formula:

```text
Price = GeneralCoefficient * DifficultyCoefficient * Sum(RegionCoefficient * DistanceInRegion) / PriceDivisor
```

The trip is cut into the regions it crosses, each stretch is multiplied by that region's coefficient, and the total is scaled. The entry in use, `ALifeGuideEconomy`, sets `GeneralCoefficient` to `1.3`, a least price of `100`, and region coefficients from `1.0` to `1.8`.

As in the table above, the notes in quotation marks are GSC's comments in the file.

```config keys FastTravelEconomyPrototypes
ALifeGuideDialogChainPrototypeSID: "Shared dialogue chain every A-Life guide offers. Destinations are injected into it at runtime."
OverweightCoefficient: "Price multiplier reached when the player is loaded to their hard weight limit. It scales linearly from 1.0 at the green capacity". `3` in the entry in use.
DefaultRegionCoefficient: "Applied to any region without an explicit entry below, and to routes outside the world map (DLC, underground)."
MinorLocationRadius: "A-Life guides offer non major destinations only within this radius around themselves."
MinTravelDistance: "Destinations closer than this to the guide are not offered, walking is cheaper than a ride."
RegionSamplingStep: "Path sampling granularity for the regional part of the formula."
TravelCorridorGoalRadiusScale: "A migrating squad widens the search into a cone from the guide towards their A-Life goal. Radius multiplier at the far end of that cone, 1.0 keeps it parallel sided."
TravelCorridorOvershoot: "The cone is extended this far past the goal so destinations just behind it stay offered."
MaxDynamicDestinations: "Hard cap on dynamically injected dialogue answers."
PriceRoundingStep: "Quoted prices are rounded up to a multiple of this value."
MaxPrice: "0 disables the cap."
PrimaryArrivalSafetyRadius: "Enemy scan radius used when picking between a destination's arrival points."
GuideMarkerRadius: "Squad leaders that could guide the player are marked on the compass within this radius around them."
LairOwnershipSearchRadius: "Broadphase radius for the lair search that decides territory ownership for hostile-territory filtering."
SquadMaxDistanceToGuide: "Members of the guide's squad within this distance from the guide travel together with the player."
SquadDistanceBehindPlayer: "The travelling squad arrives behind the player, spread over an arc this far from them."
SquadArcHalfAngleDegrees: "Half the angle of that arc, 180.0 spreads the squad all around the player."
SquadArrivalPrepareDuration: "Max game seconds the relocated squad spends on PDA preparation after arrival before moving on."
bSquadTravelsWithGuide: "true: the guide and the nearby members of their squad arrive together with the player. false: only the player moves."
GuideCooldownHours: "Game hours a squad that guided the player refuses to guide again. Its leader loses the compass marker and the travel topic for that time. 0.0 disables the cooldown."
DifficultyCoefficients: The `DifficultyCoefficient` of the formula, one per difficulty. From `0.75` on Easy to `1.5` on Stalker in the entry in use.
RegionCoefficients: The `RegionCoefficient` of the formula, one per region.
DiscountCoefficients: The same three sets of multipliers as on a hub guide.
```

## Map markers

```config file MarkerPrototypes
Every marker the map can show: the icon kinds, the regions and the named locations.
```

The file has three kinds of entry, all inheriting the first block:

- **Icon kinds**, such as `BedMarker`, `PlayerStorage`, `Trader`. They set a `MarkType` and a title and are used wherever that kind of thing is.
- **Regions.** 22 entries inherit `base_region`, which sets `MarkType` to `RegionMarker`. Each adds its `RegionType` and a `WorldPosition`.
- **Locations.** The bulk of the file: 314 entries of the type `Location`, each a named place with a radius.

```cfg
PoppyFieldArchAnomaly : struct.begin {refkey=[0]}
   SID = PoppyFieldArchAnomaly
   MarkType = EMarkerType::ArchAnomaly
   MarkerRadius = 3000.0
   Title = sid_locations_archanomaly_poppy_field_name
   Description =
   MarkerRevealDistance = 12000.0
   MarkerExploreDistance = 5000.0
struct.end
```

```config keys MarkerPrototypes
SID: The marker's name. NPC entries, fast travel destinations and the `ShowMarker` quest node refer to it.
MarkType: The kind of marker, which decides its icon.
RegionType: For a region marker: the region.
MarkerRadius: The size of the marked area, in centimetres.
HubRadius: Set on eight entries.
Title: The text entry of the marker's name.
Description: The text entry of the marker's description.
WorldPosition: Where the marker is, for the ones that are not tied to a placed object. The regions use it.
InitDiscoverState: The state the marker starts in. `Default` in the template.
MarkerRevealDistance: Read from its name: how near the player must come for the marker to appear on the map.
MarkerExploreDistance: Read from its name: how near the player must come for the place to count as explored.
```

> [!NOTE]
> `base_region` writes its state as `EMarkerState:Hidden`, with one colon where an enum value has two. Every region marker inherits that line. Whether the game still reads it as `Hidden` is not something we have checked. Do not "fix" it in a patch without testing.

## PDA tutorials

```config file PDATutorialPrototypes
The tutorial hints shown on screen and the tutorial pages kept in the PDA.
```

One entry is one tutorial: a title, a text, the pictures and the key prompts to show with it. Quest nodes of the types `ShowTutorialWidget` and `AddTutorialToPDA` name these entries.

```config keys PDATutorialPrototypes
Id: A number, counted up through the file.
SID: The tutorial's name.
TutorialNameSID: The text entry of the title.
TutorialDetailsSID: The text entry of the body.
TutorialCategory: The PDA section a tutorial page is filed in.
Images: Pictures shown with the tutorial, by name.
InputMappings: The controls the tutorial shows prompts for.
InputMappings[].InputAction: The action whose key is shown, such as `IA_Inventory`.
InputMappings[].PCInputMappingNames: For an action with several keys, which of them to show. The movement tutorial lists `MoveForward`, `MoveLeft`, `MoveBack` and `MoveRight`.
InputMappings[].GamepadInputAction: A different action to show on a gamepad.
InputMappings[].InputMappingContext: The control scheme the action belongs to.
InputMappings[].ShouldAnimate: The prompt is animated.
ItemSIDs: Items shown with the tutorial.
MasterDifficultyEquivalentSid: The tutorial to show in its place on the hardest difficulty. Three survival tutorials have one.
VisibleDifficulties: The difficulties the tutorial is shown on.
RelevantPDANoteTutorial: The PDA page that goes with an on-screen hint.
ExclusiveGamepadType: The tutorial is only for this gamepad. `DualSense` on five entries.
```

## Popups at start-up

```config file GreetingsPopupPrototypes
The thank-you popup for each edition of the game.
```

Each entry is one popup: a text, a background picture and the edition it is for. `EditionBitFlag` is a sum: `1` for the pre-order, `2` for Deluxe and `4` for Ultimate, so `PreOrderDeluxePopup` is `3` and `PreOrderUltimatePopup` is `7`.

```config keys GreetingsPopupPrototypes
LocalizationSID: The text entry of the popup.
EditionBitFlag: Which editions the popup is for.
Background: The picture behind the text.
```

```config file UpdatePopupPrototypes
The "what's new" popup: its tabs, and the text and pictures on each.
```

Two entries are in use, `PatchPopup` and `DLCPopup`. Each has a list of tabs, and each tab a list of content that mixes text entries and pictures in the order they are shown.

```config keys UpdatePopupPrototypes
SaveFileVersion: A version number. `142` on `PatchPopup`.
TabData: The tabs.
TabData[].TabBackground: The picture on the tab's button.
TabData[].Background: The picture behind the tab's page.
TabData[].TabSID: The text entry of the tab's short title.
TabData[].ContentSID: The text entry of the page's title.
TabData[].ContentData: The page, top to bottom: text entries and pictures.
TabData[].Tags: Labels on the tab.
TabData[].DLCID: A number for the DLC the tab is about. `0` on the patch tabs.
TabData[].PageType: The page layout.
```

## Notifications

```config file UserNotificationPrototypes
Four messages to the player about emissions: three sounds and one line of side text.
```

```config keys UserNotificationPrototypes
Type: How the message is given: as a sound or as text at the side of the screen.
Title: For side text: the title. Written in the file as plain English, not as a text entry.
Text: For side text: the message.
Sound: For a voice message: the sound.
```

```config file NotificationEventPrototypes
Noises that NPCs notice: for each kind, how far it carries and how far each faction hears it.
```

Despite the name, these are not messages to the player. Each entry is a kind of event that makes noise, a shot, a grenade, an anomaly going off, an emission, and a table of how far away each faction reacts to it.

```config keys NotificationEventPrototypes
Type: The kind of event.
MaxSoundSpreadingDistance: The farthest the event is noticed at all, in centimetres.
MaxNotificationEventOccurencePerSecond: A limit on how many events of this kind are passed on each second. The spelling is the game's.
FactionBasedSoundEventInformation: One entry per faction or kind of mutant.
FactionBasedSoundEventInformation[].Faction: The faction.
FactionBasedSoundEventInformation[].FactionDetectionRadius: How far away that faction notices the event.
```

## Achievements

```config file Achievements
The goal of every achievement, and the numbers behind the ones that need more than a count.
```

The file has two parts. The first block, `AchievementGoals`, is a list with one entry per achievement: its name, the count to reach, and whether it belongs to the base game or to `DLC1`. There are 77. Most have a goal of `1`: they are unlocked by a quest node, `AchievementUnlock`, or by a single feat.

After it come 18 blocks, each named after an achievement that needs settings of its own. `Sandwich` lists the two foods and the seconds allowed between eating them. `LonerShooter` holds a headshot distance. `Bouncy` holds a height.

In the table, the first three rows are the fields of one goal. The rest are the settings of single achievements, and their notes are read from the key names.

```config keys Achievements
[].SID: The achievement's name.
[].Goal: The count to reach.
[].Version: `BaseGame` or `DLC1`.
AcceptableInterval: `Sandwich` and `HeadshotStreak`: the seconds allowed between two steps.
FoodSet: `Sandwich`: the foods.
RequiredCount: `HeadshotStreak`: how many in a row.
MutantsSID: `MutantHunter`: the mutants to kill.
Items: `ArtiHoarder`, `ArchiHoarder` and `BlueHoarder`: the artifacts or blueprints to collect.
MarkerTypes: `Discovery`: the kind of map marker to discover.
HeadshotDistance: `LonerShooter`: the distance, in centimetres.
NumberOfWeapons: `UseDifferentWeapons`: how many.
AnomalyPrototypeSID: `MerryGoRound`: the anomaly.
Calibers: `WipedOut`: the ammunition that counts.
ArmorSIDs: `CanOpener`: the armors that count.
MinHeight: `Bouncy`: the height, in centimetres.
TimeWindow: `FinishSquad`: the seconds allowed.
MinSquadSize: `SneakyClearLair`: the least number of enemies.
```

## The statistics screen

```config file Statistics
What the PDA's statistics count: which mutants, in what order, and which blueprints.
```

```config keys Statistics
Mutants.MutantsSID: The mutants the statistics list.
Mutants.IgnoreMutantsSID: Creatures that are not counted, such as summoned copies.
Mutants.ReplacementRulesSID: Special versions of a mutant that are counted as the ordinary one.
Mutants.ReplacementRulesSID[].SID: The special version.
Mutants.ReplacementRulesSID[].ReplaceSID: What it is counted as.
MutantsHierarchy.Hierarchy: GSC's comment in the file: "Range all mutants from 0 to 100. This values are used only in statistics sorting and have no other usage in game".
Blueprints.Items: The blueprints counted for the statistics.
```

## Credits

```config file Credits
The credits roll: sections, the roles in each, and the names under each role.
```

The file is a list of sections. A section has a `SectionNameSID` and a list of `Roles`; a role has a `RoleNameSID`, a list of `Names`, and on some entries a `SinceSID` such as `since 2025`. Despite the `SID` in the key names, most values are the words themselves and not text entries. The table shows the section level only.

```config keys Credits
@only SectionNameSID
SectionNameSID: The heading of the section.
```

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. What a key does is taken from GSC's comments in the files, which are quoted where they exist, and otherwise from the key's name and the shipped values. Notes that begin "Read from its name" are guesses we thought worth giving. None of the values on this page has been changed and tried in the game by us.
