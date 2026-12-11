---
title: Quests and dialogs
description: GSC's quest and dialog assets in the Zone Kit, counted by folder: quest Blueprints, dialog Blueprints, the runtime data of each dialog, and the journal entries.
order: 40
status: draft
updated: 2026-12-09
game: 2.1.0
---

The story is made with GSC's own graph assets, kept with the maps they belong to under `/Game/_Stalker_2/maps`:

- **Quest Blueprints** (`QuestBlueprint`) are the quest graphs. A quest's nodes (start a quest node, give an item, spawn a character, wait for a trigger) are also config data: see [Quests](/config/quests).
- **Dialog Blueprints** (`DialogBlueprint`) are conversation graphs, and **dialog runtime data** (`DialogRuntimeData`) is what the game reads of each line at run time. The text of every line is in the game's text table ([Text and localization](/interface/localization)), and its voice is an event ([Voice and dialog](/audio/voice)). Dialog pools and topics in config are on [Dialogs](/config/dialogs).
- **Journal quest data** (`JournalQuestDataAsset`) is what the PDA's journal shows of a quest; every value of each is on [Data assets](/blueprints/data-assets).

These assets use GSC's own editors, which the kit ships. The tables count them by folder; folders follow the regions, hubs and episodes.

```kit world graphs
```

## Where this page comes from

```kit source
```