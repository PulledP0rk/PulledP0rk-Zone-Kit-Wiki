---
title: Effects
description: Every effect a weapon, an attachment, an upgrade or a round names, with its type, its value and how many things use it.
order: 110
status: draft
updated: 2026-12-08
game: 2.1.0
---

A weapon's numbers are changed by effects. An upgrade node, an attachment and a round each carry a list of effect names, and each name is an entry of `EffectPrototypes.cfg`. This page lists every effect that the weapons data names anywhere, so that a name met on another page can be looked up here.

What an effect entry is, and every effect type, is on [Effects and damage](/config/effects) in Config Data.

## How a value is applied

A stat is its base value plus the absolute effects on it, times one plus the sum of the percent effects on it. So `10%` and `10` are different things, and two `10%` effects on one stat add up to 20%, they do not compound.

The sign is the file's own, and a positive value is not always the good direction. By the formula above, `15%` on `AimingTime` lengthens the time it takes to aim, and the shipped effect that carries it is marked `Negative`. The **Marked as** column is that mark: the effect's own `Positive` key.

## Every effect the weapons data names

Sorted by type, then by name. **Name in the tooltip** is the base game's English text for the effect's `LocalizationSID`, where it has one.

```weapons effects
```

## Where this page comes from

The table is drawn from the config files of game version 2.1.0, with inheritance followed, as described on the [Weapons overview](/weapons#where-this-section-comes-from). The paragraph on how a value is applied is from game version 2.1.0 and was not measured in play.