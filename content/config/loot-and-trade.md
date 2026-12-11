---
title: Loot, stashes and trade
description: The item generators that fill NPC pockets, trader shelves, stashes and quest rewards, and the files that turn them into shops, stashes, item packs and containers.
order: 95
status: draft
updated: 2026-12-08
game: 2.1.0
---

Almost nothing in the game hands out a fixed list of items. A trader's shelf, the pockets of a dead bandit, a backpack hidden in an attic and the payment for a quest are all rolled from an **item generator**: a named recipe that says which items may come out, how many, and how likely each one is.

This page covers the generators first, because eleven files and folders hold them and they all have one shape. After that come the files that use them: traders, stashes, packs of items, containers.

The items themselves are on [Items](/config/items), [Weapons](/config/weapons), [Attachments and upgrades](/config/attachments-and-upgrades) and [Armor and artifacts](/config/armor-and-artifacts). Where the stashes and containers stand in the world is on [Spawning and the living world](/config/spawning).

## How a generator is put together

A generator has three levels.

1. **The generator.** One block with a name (`SID`). An NPC, a trader or a stash refers to it by that name.
2. **Its groups.** The `ItemGenerator` list. Each group has a `Category` (primary weapon, body armor, consumable and so on) and may be limited to some player ranks or some difficulty levels.
3. **Each group's lines.** The `PossibleItems` list. A line names one item, or another generator to run in its place, with a chance or a weight and a count.

```cfg
// ItemGeneratorPrototypes/DynamicItemGenerator.cfg, shortened

GeneralNPC_Neutral_Stormtrooper_ItemGenerator : struct.begin {refurl=../ItemGeneratorPrototypes.cfg;refkey=[0]}
   SID = GeneralNPC_Neutral_Stormtrooper_ItemGenerator
   RefreshTime = 1d
   ItemGenerator : struct.begin

      // A group whose lines are other generators.
      [*] : struct.begin
         Category = EItemGenerationCategory::SubItemGenerator
         PossibleItems : struct.begin
            [0] : struct.begin
               ItemGeneratorPrototypeSID = GeneralNPC_Neutral_WeaponPistol
               Chance = 0.4
            struct.end
            [1] : struct.begin
               ItemGeneratorPrototypeSID = GeneralNPC_Consumables_Stormtrooper
               Chance = 1
            struct.end
         struct.end
      struct.end

      // The rifle, while the player is a newbie.
      [*] : struct.begin
         Category = EItemGenerationCategory::WeaponPrimary
         PlayerRank = ERank::Newbie
         PossibleItems : struct.begin
            [0] : struct.begin
               ItemPrototypeSID = GunAK74_ST
               Weight = 1000
               MinDurability = 0.25
               MaxDurability = 0.5
               AmmoMinCount = 0
               AmmoMaxCount = 7
            struct.end
         struct.end
      struct.end

   struct.end
struct.end
```

Three things in that example are worth knowing before reading the tables.

- **`Chance` and `Weight` are two different ways to choose.** The shipped files put `Chance` on lines that are each decided on their own: the pistol generator above comes up four times in ten, the consumables always. They put `Weight` on lines that compete for one place: the weapon groups list several rifles with weights of 1000, 500 and 100. That is how the data reads. We have not measured the odds in the game.
- **`PlayerRank` is the player's rank, not the NPC's.** The same stormtrooper carries one set of rifles while the player is a newbie and another once the player is a master, because the generator has one weapon group per rank.
- **A line can point at another generator.** That is how one list of ammunition or one tier of trader stock is shared by many generators.

## The generator, key by key

The three tables below count all eleven generator files and folders together. A note of the form "Only in ..." marks a key that some of the files never use.

### The generator itself

```config keys ItemGeneratorPrototypes, ItemGeneratorPrototypes/*, ItemGeneratorPrototypes/QuestRewardsPrototypes/*, ItemGeneratorPrototypes/QuestStashBodyItemGeneratorPrototypes/*, ItemGeneratorPrototypes/QuestNPCGeneratorPrototypes/*, ItemGeneratorPrototypes/GDItemGeneratorPrototype/*
@only SID, ID, RefreshTime, SpecificRewardSound, MoneyGenerator, GeneratedItems
SID: The generator's name. NPCs, traders, stashes and other generators refer to it by this name.
ID: A number that 66 of the entries carry. Nothing on this page refers to a generator by number.
RefreshTime: `1d` on the NPC and trader generators of `DynamicItemGenerator.cfg`. Read from its name: how often the generator is rolled again.
SpecificRewardSound: The interface sound played when the generator pays out as a reward.
MoneyGenerator: Money to hand out, between `MinCount` and `MaxCount`. The quest rewards use it: 230 reward entries pay money this way.
GeneratedItems: A plain list of item names. Only the default quest reward has it.
```

### A group

```config keys ItemGeneratorPrototypes, ItemGeneratorPrototypes/*, ItemGeneratorPrototypes/QuestRewardsPrototypes/*, ItemGeneratorPrototypes/QuestStashBodyItemGeneratorPrototypes/*, ItemGeneratorPrototypes/QuestNPCGeneratorPrototypes/*, ItemGeneratorPrototypes/GDItemGeneratorPrototype/*
@under ItemGenerator[]
@skip PossibleItems, PossibleItems[]
Category: What kind of thing the group produces. `SubItemGenerator` is the group whose lines name other generators.
PlayerRank: The player ranks the group is for. One rank, or several on one line separated by commas. The shipped files leave it out on groups meant for every rank.
Diff: The difficulty levels the group is for, written the same way. The NPC weapon groups come in pairs, one for `Easy, Medium, Hard` and one for `Stalker`.
bAllowSameCategoryGeneration: Read from its name: whether the group may produce more than one item of its category. `false` on the named head and body armor groups of quest characters, `true` on most other groups that set it.
ReputationThreshold: Set on four groups of one generator, `DynamicTraderItemGenerator`.
RefreshTime: Set on five groups of the same generator, with the value `1h`.
```

A group does not have to sit at a numbered place in the list. In the quest file most groups are keyed by a **name** instead of an index, such as `Head : struct.begin` and `BodyArmor : struct.begin`. The shipped files use both forms. A named entry is also the safe way for a mod to add to a list, as explained under [Adding to a shipped generator](#adding-to-a-shipped-generator).

### A line

```config keys ItemGeneratorPrototypes, ItemGeneratorPrototypes/*, ItemGeneratorPrototypes/QuestRewardsPrototypes/*, ItemGeneratorPrototypes/QuestStashBodyItemGeneratorPrototypes/*, ItemGeneratorPrototypes/QuestNPCGeneratorPrototypes/*, ItemGeneratorPrototypes/GDItemGeneratorPrototype/*
@under ItemGenerator[].PossibleItems[]
ItemPrototypeSID: The item the line gives. `empty` is a line that gives nothing, used to leave a head or a body bare.
ItemGeneratorPrototypeSID: Another generator to run in place of an item. It may live in any of the generator files, not only the one the link shows.
Weight: The line's share when the lines of a group compete for one place. The shipped values run from below 1 to 1000; only the ratio between the lines of one group matters.
Chance: The chance that the line comes up, from `0` to `1`. A handful of lines in the oldest file use larger numbers.
MinDurability: The worst condition the item may come in, from `0` to `1`. NPC weapons ship at `0.25`.
MaxDurability: The best condition the item may come in.
MinCount: The fewest of the item.
MaxCount: The most of the item.
AmmoMinCount: On a weapon line: the fewest rounds that come with the weapon.
AmmoMaxCount: On a weapon line: the most rounds that come with the weapon.
bRequireWeapon: Set on ammunition lines. Read from its name: the ammunition is given only if a weapon that takes it was generated.
bUnloadedWeapon: Read from its name: the weapon comes with an empty magazine. Used by the quest NPC generators.
Upgrades: Upgrades already installed on the generated weapon or armor.
Upgrades.PossibleItems: The upgrades, as names from `UpgradePrototypes.cfg` on one line, separated by commas.
Upgrades.MinCount: Every shipped block sets `MinCount` and `MaxCount` to the number of names listed, and `Chance` to `1`: install them all. What a smaller count or chance does is not shown by any shipped file.
Attaches: Attachments already fitted to the generated weapon, written the same way as `Upgrades`.
Attaches.PossibleItems: The attachments, as names from `AttachPrototypes.cfg` on one line, separated by commas.
weight: The same key in lower case, with the value `0`, on 152 lines of the oldest file.
AmmoMaxcount: A misspelling of `AmmoMaxCount` on a few lines.
```

> [!NOTE]
> A few rows in the table repeat a key with a single use, all marked as only in `DynamicItemGenerator.cfg`. They come from one entry in that file where a line was written inside another line. The shipped files are not checked for slips like this one, the lower-case `weight` or `AmmoMaxcount`, so a strange row here is more often a typing mistake by GSC than a feature.

## The generator files

### The base file

```config file ItemGeneratorPrototypes
The base generator every other one inherits from, and the oldest general-purpose generators.
```

The first block, `[0]`, is the template. Every generator in every other file starts from it with `refurl=../ItemGeneratorPrototypes.cfg;refkey=[0]`.

The rest of the file is a catch-all of 416 generators. Their names say what they are for:

- simple ones, such as `SimpleFoodGenerator` and `SimpleMedkitGenerator`
- one per faction and rank, from `DutyNewbieItemGenerator` to `CorpusMasterItemGenerator`
- weapon, consumable, detector, artifact and attachment generators by rank, such as `ENStormTrooperWeaponNewbieGenerator` and `AttachVeteranGenerator`, and the shared `AllAmmosNPCGenerator`
- what the player starts with: `GameStartPlayerItemGenerator` and the prologue's `E01_MQ01_PlayerItemGenerator`
- the contents of breakable crates (`DestructibleStash_Food_Drink` and its per-rank copies) and of ordinary stashes (`Stash_Cheap_Newbie` to `Stash_Cheap_Master`)
- the contents of containers and stashes that belong to quests, named after the quest
- what a dead mutant yields: `BlinddogLootGenerator`, `BloodsuckerLootGenerator` and the rest. The mutant files of `ObjPrototypes` name their loot generator here.

The faction-and-rank generators are not what ordinary NPCs carry today. Those loadouts are in the next file.

### NPC loadouts and trader stock

```config file ItemGeneratorPrototypes/DynamicItemGenerator
What ordinary NPCs carry and what traders sell.
```

Two families of generator live here.

**NPC loadouts** are named `GeneralNPC_<Faction>_<Class>_ItemGenerator`, for example `GeneralNPC_Duty_Sniper_ItemGenerator`. The classes are `Stormtrooper`, `Sniper`, `CloseCombat`, `Recon` and `Heavy`. Each has one weapon group per player rank, and most have a second copy of each group for the `Stalker` difficulty. The NPC prototypes in `ObjPrototypes/GeneralNPCObjPrototypes.cfg` name their generator with `ItemGeneratorPrototypeSID`. Shared pieces such as `GeneralNPC_Consumables_Stormtrooper` are pulled in through `SubItemGenerator` groups.

**Trader stock** is named `<Trader>_TradeItemGenerator`, for example `TraderZalesie_TradeItemGenerator`. A trader's entry in `TradePrototypes.cfg` names its generator. Most of the goods are not listed in the trader's own generator but in shared tiers that several traders pull in: `Trader_T1_Guns_ItemGenerator` to `Trader_T4_Guns_ItemGenerator`, the same four tiers of ammunition, and three of attachments. Rare goods are lines with a low `Chance`, for example `0.3` on the submachine guns of the third tier.

### Stash and crate contents

```config file ItemGeneratorPrototypes/Gamepass_ItemGenerators
What is found in the stashes placed around the world, despite the file's name.
```

Nothing here has to do with a subscription service. The file holds the contents of the stashes placed in the world.

- Fourteen shared generators named `GamePass_Stash_ItemGenerator_...`, by quality (`Cheap`, `Common`, `Rare`) and by kind of ammunition.
- One generator per placed stash, named after the region, the place and the stash, with the stash's own identifier on the end: `Yanov_YanivStation_StashGenerator2_8F43236E45E434F4EEC67389612B9F18`. Most are a single `SubItemGenerator` group that points at one of the shared generators.

The spawn record of a stash names its generators in `ItemGeneratorSettings`, one set per player rank. See [Spawning and the living world](/config/spawning).

This file and the quest stash files further down are where weapons come with upgrades and attachments already on them, through the `Upgrades` and `Attaches` blocks of a line.

### Quest characters

```config file ItemGeneratorPrototypes/QuestItemGeneratorPrototypes
What named quest characters wear and carry.
```

One generator per quest character, 727 in all. The character's entry in `ObjPrototypes/QuestObjPrototypes.cfg` names it.

Many of them inherit an ordinary loadout from `DynamicItemGenerator.cfg` and add groups keyed by a name on top of it, most often `BodyArmor` and `Head`. Those groups fix what the character wears. A `Head` group whose only line is `ItemPrototypeSID = empty` is how a character is given no helmet.

```config file ItemGeneratorPrototypes/QuestNPCGeneratorPrototypes/*
A few quest characters whose gear is set per quest, one file per quest.
```

### Quest rewards

```config file ItemGeneratorPrototypes/QuestRewardsPrototype
The default quest reward.
```

```config file ItemGeneratorPrototypes/QuestRewardsPrototypes/*
What each quest pays out, one file per quest.
```

Each quest has a file named after it, and each file holds the quest's reward variants: `ANCQ15_reward_var1`, `ANCQ15_reward_var2` and so on. The first variant of a file inherits the base generator, and the others inherit the first and change what differs. A reward is items, money, or both: the money is the `MoneyGenerator` block.

### Quest stashes and bodies

```config file ItemGeneratorPrototypes/QuestStashBodyItemGeneratorPrototypes/*
What is found on the corpses and in the stashes that belong to a quest, one file per quest.
```

The entries are named for what they fill: `ANCQ01_QSBIG_DeadBodyHvorost` is a body, `ANCQ01_QSBIG_Stash` a stash. Being quest loot, most lines have a `Chance` of `1`.

```config file ItemGeneratorPrototypes/GDItemGeneratorPrototype/*
Two generators that put a PDA on a particular corpse.
```

The two PDAs are the items of `ItemPrototypes/GDItemPrototypes.cfg` on the [Items](/config/items) page.

### Test files

```config file ItemGeneratorPrototypes/BenchmarkItemGeneratorPrototypes
Loadouts for the characters of the benchmark scene.
```

```config file ItemGeneratorPrototypes/DebugItemGeneratorPrototypes
Four full sets of gear, one per player rank, for testing.
```

## Adding to a shipped generator

A mod that adds a weapon usually wants it sold by a trader or carried by NPCs, which means adding a line to a generator GSC wrote. Two things we tested are worth passing on.

**Add the line under a name, not an index.** Inside a `{bpatch}` of the `PossibleItems` list, a new line keyed by a name cannot land on one of the shipped lines, and two mods that both add lines do not overwrite each other.

```cfg
// GameData/ItemGeneratorPrototypes/DynamicItemGenerator/MyMod.cfg

Trader_T3_Guns_ItemGenerator : struct.begin {bpatch}
   ItemGenerator : struct.begin {bpatch}
      [0] : struct.begin {bpatch}
         PossibleItems : struct.begin {bpatch}
            MyMod_Rifle : struct.begin
               ItemPrototypeSID = MyMod_Rifle
               Chance = 1
               MinDurability = 1
               MaxDurability = 1
               MinCount = 1
               MaxCount = 1
            struct.end
         struct.end
      struct.end
   struct.end
struct.end
```

The example adds a rifle to the third tier of guns, a shared generator that the traders selling that tier pull in. This is the form published weapon mods use, and the log of the retail game shows it being applied. `[0]` reaches an existing group, including one the shipped file wrote as `[*]`. How patch files are named and where they go is on [Loading and patching](/config/loading-and-patching).

**Do not give a trader a second entry in `TradeGenerators`.** We tried it in the retail game: the trader's whole stock was replaced by the new generator. Add your line to an item generator the trader already uses instead, as above.

## Traders

```config file TradePrototypes
One entry per trader: which generator stocks the shelf, what the trader pays, and how prices change with the player's standing.
```

A trade prototype does not list goods. It names an item generator for the stock and sets the terms of trade. An NPC is made a trader by naming one of these entries with `TradePrototypeSID` in its own prototype.

The file opens with templates and test entries (`BaseTraderNPC_Template`, `BasicTrader`, `NoTrade`, `TradeTest`). The real traders follow, named `Trader_<Place>_TradePrototype`, `Bartender_<Place>_TradePrototype`, `Medic_<Place>_TradePrototype` and `Technician_<Place>_TradePrototype`.

```config keys TradePrototypes
TradeTimeStart: Read from its name: the hour of the day trading opens.
TradeTimeLength: Read from its name: for how many hours. `24` on every real trader, `0` on `NoTrade`.
Money: How much money the trader has to buy with. It matters only where `bInfiniteMoney` is `false`.
bInfiniteMoney: The trader never runs out of money. `true` on 59 of the entries.
RefreshConditionSID: When the stock is rolled again: an entry of `BoolProviderPrototypes/TradeTestBoolProviderPrototypes.cfg`. `TradeRegenHoursPassed8`, the usual one, is a condition of the kind "trader regeneration hours" with the value 8.
TradeGenerators: The stock. One entry on every real trader.
TradeGenerators[].ConditionSID: The condition under which this entry is the one in use. `ConstTrue` is always.
TradeGenerators[].ItemGeneratorPrototypeSID: The item generator that fills the shelf.
TradeGenerators[].BuyModifier: Read from its name and values: the share of an item's `Cost` the trader pays when buying from the player. `0.3` on most traders.
TradeGenerators[].SellModifier: Read from its name and values: what the trader charges, as a multiple of the item's `Cost`. `1` on every real trader.
TradeGenerators[].WeaponSellMinDurability: Read from its name: the condition below which the trader will not take a weapon. `0.4` nearly everywhere.
TradeGenerators[].ArmorSellMinDurability: The same for armor.
TradeGenerators[].BuyLimitations: Read from the shipped values: the item types the trader does not buy. A medic lists weapons, armor, ammunition, grenades, attachments and mutant parts; a bartender lists mutant parts only.
BuyDiscounts: Changes to what the trader pays, each tied to a condition. The shipped entries pay more as the player's rank rises: `1.15`, `1.2`, `1.25`.
BuyDiscounts[].ConditionSID: The condition, from the same file as `RefreshConditionSID`.
SellDiscounts: Changes to what the trader charges, each tied to a condition. The shipped entries charge less as the player's rank rises: `0.97`, `0.95`, `0.9`.
```

## Stashes

```config file StashPrototypes
Loot that looks at the player before it decides: ammunition for the weapons carried, medicine, food and grenades.
```

A stash prototype is a second way to fill a container, next to the item generators. Where a generator rolls from a fixed recipe, the entries here are built from `SmartLootParams`: rules about the player's own weapons and supplies. The entry names say which are which. `StashMedicine_Cheap` and `Stash_AmmoAll_Cheap` are plain, and the ones ending in `_Smart` use the rules.

A placed container names one or more of these entries, separated by commas, in the `StashPrototypeSID` of its spawn record: `StashMedicine_Smart,Stash_Ammo_Smart_CommonRare` is the most common pair. A container can have both a stash prototype and item generators.

Every entry has an `ItemGenerators` list with one block per player rank, and each block has the same six groups of rules.

```config keys StashPrototypes
@depth 3
SID: The stash prototype's name, as a spawn record writes it in `StashPrototypeSID`.
ItemGenerators: One block per player rank.
ItemGenerators[].Rank: The player rank the block is for.
ItemGenerators[].SmartLootParams: The rules, in six groups.
ItemGenerators[].SmartLootParams.HealthParams: Set only in the template.
ItemGenerators[].SmartLootParams.AttachParams: Set only in the template.
ItemGenerators[].SmartLootParams.PrimaryWeaponParams: Ammunition rules for the player's primary weapon.
ItemGenerators[].SmartLootParams.SecondaryWeaponParams: Ammunition rules for the player's secondary weapon.
ItemGenerators[].SmartLootParams.PistolWeaponParams: Ammunition rules for the player's pistol.
ItemGenerators[].SmartLootParams.ConsumablesParams: Rules for food, drink and medicine.
ItemGenerators[].SmartLootParams.GrenadesParams: Rules for grenades.
```

### Ammunition rules

The three weapon groups have the same keys. The table shows the primary weapon's.

```config keys StashPrototypes
@under ItemGenerators[].SmartLootParams.PrimaryWeaponParams[]
PriorityCaliber: The caliber the rule is about. Read from the names: the rule applies when the player's weapon in that slot takes this caliber.
MainWeaponAmmoCount: A number of rounds. Read from the names: the amount of that ammunition the player's supply is measured against.
MinSpawnChance: The low end of the chance that the rule's items appear.
MaxSpawnChance: The high end of that chance. How the game moves between the two ends is not confirmed.
Items: The ammunition the rule can give.
Items[].Weight: The item's share when the rule picks among its items.
Items[].Chance: Used in place of `Weight` on two items.
```

### Consumables and grenades

The consumables group and the grenades group have the same keys. The table shows the consumables'.

```config keys StashPrototypes
@under ItemGenerators[].SmartLootParams.ConsumablesParams[]
ItemSetCount: Read from its name: how many sets of the rule's items may appear.
MinSpawnChance: The low end of the chance that the rule's items appear.
MaxSpawnChance: The high end of that chance.
Items: The items the rule can give.
```

## Packs of items

```config file PackOfItemsGroupPrototypes
The small loot piles lying about the world: one kind of thing, picked by the player's rank.
```

A pack of items is the simplest loot there is: a sack that turns into one item from a short list. Each entry is one kind of pile (`Medkits`, `Drink`, `AmmoST`, `ScopeEN`, `Cabinet_village`), with one list per player rank. The better items get more weight in the lists for higher ranks.

The piles are placed by spawn records of the kind `PackOfItems`, which name an entry here with `PackOfItemsPrototypeSID`. There are 4,782 of them in the shipped levels.

```config keys PackOfItemsGroupPrototypes
PackOfItemsSettings: One block per player rank.
PackOfItemsSettings[].PlayerRank: The player rank the block is for.
PackOfItemsSettings[].MinDurability: The worst condition an item of the pile may come in.
PackOfItemsSettings[].MaxDurability: The best condition an item of the pile may come in.
PackOfItemsSettings[].Items: The items the pile can turn into.
PackOfItemsSettings[].Items[].Weight: The item's share of the pick. `0` keeps an item in the list without ever giving it at that rank.
```

## Containers

```config file ItemContainerPrototypes
The kinds of box loot sits in: backpacks, bags, safes and chests.
```

A container prototype is the box, not its contents. It names the actor that is placed, the model, the model shown once the box is empty, and the sounds. A spawn record of the kind `ItemContainer` names an entry here with `SpawnedPrototypeSID` and says what is inside. The shipped levels place the `Backpack` 560 times, the `Bag` 407 times and the `SmallSafe` 161 times.

A container that is placed by a spawn record can be filled and emptied by quests, which refer to it by the record's name. We tested this in the editor's play mode with a `SmallSafe`: a quest node put items into it and another took one out.

```config keys ItemContainerPrototypes
ItemContainerType: What the container is used as. Ten entries set `Stash`, and the base of the loot piles sets `PackOfItems`.
Blueprint: The actor that is placed in the world.
bOpeningInventory: Using the container opens the loot screen.
MeshPrototypeSID: The container's model: an entry of `MeshPrototypes.cfg`.
EmptyMeshPrototypeSID: The model shown once the container has been emptied.
RespawnTimeSeconds: Read from its name: the time after which the contents come back. `0` in the one place it is set.
StashTypeSoundSwitch: The sound set for this kind of container.
StashOpenEvent: The sound of opening it.
StashCloseEvent: The sound of closing it.
ForcePhysics: Read from its name: the container is always a physical object.
CachePrototypeID: Set on one entry, `NewbieCacheContainer`.
```

## Happy hours

```config file HappyHoursPrototypes
Named sets of times of day. Nothing else in the config files refers to them.
```

Each entry is a list of times of day with a margin. `Morning` is 5:30, `Evening` 21:30, `Night` 3:00, and `ArenaBed` is every second hour round the clock.

No other config file names one of these entries, so the data does not say what uses them. They are listed here for completeness.

```config keys HappyHoursPrototypes
HappyHoursRanges: The times of day in the set.
HappyHoursRanges[].HappyHoursTime: A time of day in hours. `21.5` is 21:30.
HappyHoursRanges[].HappyHoursDeviation: A margin in hours, `0.5` in every entry.
```

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. What a key does is taken from the shipped values and from the key's name; these files carry almost no comments by GSC. Where a note says "read from its name" or only describes the shipped values, we have not confirmed what the key does in the game.

Three things on this page were tested: adding a line to a shipped generator under a name, the trader whose stock was replaced by a second `TradeGenerators` entry (both in the retail game), and quests filling a placed container (in the editor's play mode).
