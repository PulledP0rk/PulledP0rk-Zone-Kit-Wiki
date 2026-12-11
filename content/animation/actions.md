---
title: Actions and collections
description: Which clips a firearm has, read from the names of the shipped clips across every rig, and where to find which montage plays for which action.
order: 10
status: draft
updated: 2026-12-09
game: 2.1.0
---

A weapon needs a clip for everything the game can ask it to do. This page is that list, read from the clips themselves: every action name the shipped firearms use, and how many rigs have a clip of that name. The assets that tell the game which clip to play, the animation collections, are on [Player animation collections](/animation/player-collections) and [Character and creature animation collections](/animation/character-collections).

## Action names across the firearms

An action name is the part of a clip's name that says what the clip is for. In `AS_ak74_fp_reload_tactical` it is `reload_tactical`. The tables below take the 39 firearm rigs, read the action out of every clip named for its own rig, and count the rigs that have each one.

Read them as a checklist with a warning. A name that every rig has is a fair sign that the game expects that action of any firearm. A name that few rigs have is usually tied to something only those weapons can do: a fire mode switch, a paired magazine, a scope of one kind. And the count is of **names**: two rigs can do the same thing under two names, and then each name counts once.

### First person, older naming

Clips named `AS_<weapon>_fp_<action>`.

```animation actions old fp
```

### First person, newer naming

Clips named `AS_FP_<Weapon>_<Action>_<number>`. Four weapons use this convention for all their first-person clips: the Fora-230, the ARev, the SIC carbine and the GP3A. Sixteen older rigs have a handful of clips named this way beside their older ones. No third-person clip uses it. Read from the names, the actions are the same things under different words: `Reload-MagDefault` here is `reload` above.

```animation actions new fp
```

### Third person, older naming

Clips named `AS_<weapon>_tp_<action>`: what an NPC, or the player seen from outside, does with the weapon.

```animation actions old tp
```

## Which montage plays

An action name says what a clip is for, but the game does not find clips by name. It asks the weapon's **animation collection** for an action, and the collection names the montages to play. Every collection of the kit is in full on [Player animation collections](/animation/player-collections) and [Character and creature animation collections](/animation/character-collections).

## Where this page comes from

```animation source
```

The action names are read from the names of the shipped clips. A name says what the clip is for only as far as GSC named it so.