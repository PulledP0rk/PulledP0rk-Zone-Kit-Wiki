---
title: Damage, fire rate and recoil
description: How armour scales bullet damage, why the editor's play mode fires weapons twice as fast, how the shoot animation and gunshot sound keep time, and how a weapon's recoil pattern is a picture.
order: 30
status: draft
updated: 2026-12-09
game: 2.1.0
---

The numbers of every weapon and ammunition are on [Weapons](/weapons). This page is how the game uses some of them.

## Armour and damage

Not measured in play (game 2.1.0):

**damage = base damage x coef ^ (ArmorPiercing - Strike)**

- **coef** is the target's `ArmorDifferenceCoefProjectiles`, from its object prototype: **1.6 for the player**, 2.0 for human NPCs, 1.3 to 1.5 for mutants. `CoreVariables`' `ArmorDifferenceCoef = 2` is a different value.
- **ArmorPiercing** is the ammunition's.
- **Strike** is the armour's protection against bullets (`Protection.Strike`): the body armour's for a body hit, the helmet's for a head hit, plus effects and upgrades.

So armour below the bullet's piercing makes damage **larger**, not smaller. Against the player, at ArmorPiercing 3:

| Player's Strike | Damage taken |
|---|---:|
| no armour | x 4.1 |
| 1 | x 2.56 |
| 2 | x 1.6 |
| 3 | x 1.0 |
| 3.25 (exoskeleton) | x 0.89 |
| 4 | x 0.63 |

A vanilla NPC weapon's `BaseDamage` of 9 (the Kharod's) is therefore about 37 per hit on a player with no armour. When you set an NPC weapon's damage, divide the hit you want by `1.6 ^ (AP - Strike)` for the armour it should be balanced against.

Not confirmed: a penetration roll with a chance of `clamp(1 - (Strike - AP), 0.1, 0.9)`, where a failed roll does a tenth of the damage against the player; where the difficulty's NPC damage factor (0.17, 0.85, 1.02, 1.35) applies; and how damage accumulated over time is reduced against the player.

## Fire rate

A weapon fires once per `FireInterval` seconds (in its general setup): 60 / `FireInterval` rounds a minute.

**The editor's play mode fires every weapon about twice as fast.** Measured with a monitor on the HUD's ammo counter: the vanilla AK74, with a `FireInterval` of 0.1 (600 a minute), fired every 50.2 ms in play mode (1,195 a minute); a mod rifle at 0.09375 every 47.2 ms. The shoot animations below point to the packaged game firing at the configured rate; that was not measured there. Never halve a weapon's interval to fix a rate seen in play mode: compare with a vanilla weapon in the same session.

### The shoot animation keeps its own time

A first-person shoot montage has two sections: **Loop**, repeated while the trigger is held, and **End**. The Loop's length is fixed by the montage (the AK74's about 100 ms, the Kharod's 84 ms), whatever the weapon's fire rate: it does not follow the shots. A weapon made from another weapon's animations keeps the donor's loop. To match a new rate, set the montage's rate scale to the loop's length divided by the new `FireInterval`, on every shoot montage (weapon and arms, hip and aim).

### The gunshot sound keeps its own time too

The loop of a weapon's fire sound in Wwise plays at a rate set by the game parameter `FireInterval`, which the game sets on the weapon's sound emitter. It is not triggered by each shot. Each sound layer plays at most two voices and drops the oldest.

## Recoil is a picture

A weapon's camera recoil is not a pair of numbers. Its config names a recoil pattern data asset (`CameraRecoilPatternPath`, a `GunRecoilTextureDataAsset`), which holds two textures, one for aiming and one for the hip. Each is **200 x 200**, black, with one grey dot per shot: **the dot's brightness is its order**. The Kharod's pattern runs from brightness 35 to 212 over 30 dots, starting near the centre (100, 99) and climbing up the picture.

- The config's recoil settings (`RecoilRadius`, the per-stance modifiers) scale both directions together. To change only the vertical or only the horizontal kick, paint a new pattern.
- The textures use the editor icon compression, sRGB, nearest filtering, no mipmaps, and never stream. Keep the size at 200 x 200: whether the game scales a pattern of another size was not tested.
- To make one: export the vanilla texture, move the dots (scaling around the centre (100, 100)), and import the result over a copy of the vanilla texture so it keeps its settings.

Every pattern asset of the game, with its textures, is on [Data assets](/blueprints/data-assets#weapon-recoil-and-aim).

## Where this page comes from

The damage formula is from game version 2.1.0 and has not been measured in play. The fire rates were measured in play mode on 11 November 2026, and the shoot montages read from the assets. The recoil textures were read from the game's assets and one was rebuilt for a mod rifle.
