---
title: Upgrades and saves
description: What an upgrade does to a weapon's parts: swapping models live, applying and reverting, the parts a revert restores, the debug commands that apply upgrades, and what a save keeps when a mod changes.
order: 20
status: draft
updated: 2026-12-09
game: 2.1.0
---

Upgrades are config entries ([Attachments and upgrades](/config/attachments-and-upgrades)); the screen that sells them is on [The upgrade screen](/interface/upgrade-screen-guide). This page is what an upgrade does to the weapon once applied.

## Upgrades swap parts, live

Proven in play mode: an upgrade whose `AttachPrototypeSIDs` names parts fits them when it is applied, and the weapon's model changes at once. That is how one weapon can have several barrels, handguards or stocks: each a part, each fitted by an upgrade.

- **At item creation**: a weapon's `PreinstalledUpgrades` applies the upgrade and fits its parts (the game's precedent is one PKP).
- **Live**: applied with the debug commands below, or at a technician, the part swaps instantly.
- **Revert**: reverting the upgrade puts the default part back. Granted **magazines** stay fitted through a revert (their loaded state); structural parts do not.
- Make the upgrades of one family `InterchangeableUpgradePrototypeSIDs` of each other (buying one switches the others off, reversibly), not `BlockingUpgradePrototypeSIDs` (a permanent lockout).
- Upgrades fit parts only when `IsModification` is true.
- A model part that an upgrade swaps must be a separate mesh: the weapon's body mesh must not include it.

## What applying and reverting do to slots

- **Applying** removes the parts that share a slot with the parts it grants, and the parts whose compat row lists the upgrade in `BlockingUpgradeIDs`.
- **Reverting** removes the parts whose compat row lists the upgrade in `RequiredUpgradeIDs`, then goes through its grants in order: an empty slot is skipped, a slot holding something else stops it.
- **A removed part restores its slot**: the slot's factory parts are fitted again, plus every `AdditionalRestoreSlots` entry of the removed part. Except when the removed part is one of the weapon's factory parts (hidden or not): then nothing is restored and no item is made. `bPermanent` only stops the item.
- **The restore** fits every factory part of the slot that no row's blocking list and no active granting upgrade forbids, in list order. It does not evict, does not check `RequiredUpgradeIDs`, and does not skip parts already fitted.
- **Switching** to another upgrade of the same interchangeable group switches the active ones off first, then the new one on, so for a moment no upgrade of the group is active.

## The gates of the compat rows

- `RequiredUpgradeIDs`: all must be active. `BlockingUpgradeIDs`: any active one blocks. A module switched off is not active.
- They gate the player fitting a part by hand only. Upgrade grants, factory parts and the game's own `AttachToWeapon` ignore them.
- **A pre-installed upgrade cannot be a hidden marker.** It lights the "modified" marker on the inventory tile ([How item pictures are drawn](/interface/item-pictures#the-marker-on-a-tile)).

## Debug commands that apply upgrades

From the editor's play mode, or from a Blueprint with `ExecuteConsoleCommand`:

- **`XApplyUpgradeBySID <item> <upgrade>`** and **`XRevertUpgradeBySID <item> <upgrade>`** act on the first item of that ID the player carries: the backpack first, then the 17 equipment slots. Only one item, and never one on the ground. A revert strips the parts the upgrade grants even if the upgrade was never on that weapon, and gives no money back.
- **`XApplyMainHandWeaponUpgradeBySID <upgrade>`** applies to the weapon in hand, but silently does nothing for an upgrade the player has not "earned"; `XApplyUpgradeBySID` works on the held weapon too.
- The retail game has 429 `X` commands; none removes an item.

## What a save keeps

Not run:

- **A save keeps a weapon's parts by ID, as text**, and each part is judged by today's prototype when the save loads. Making an old part detachable (`bPermanent = false`, out of the factory list) makes it a detachable item on every old weapon at the next load.
- **Upgrades that no longer exist are retired by the loader.** After reading a weapon, each upgrade ID with no prototype is removed from the bought and active sets. The parts it granted **stay** fitted. If the weapon belongs to the player, the game pays money for each removed upgrade, a value per difficulty from the asset `UpgradeCompensationAsset` (every value is on [Data assets](/blueprints/data-assets)). A weapon in a stash or on the ground at load loses its upgrades and pays nothing.
- **The loader fits nothing**: no factory parts and no upgrade grants are applied to loaded weapons.

## Other rules

- **Deriving a weapon's general setup from a mod's node in another file fails silently** (a bare weapon). Vary `PreinstalledUpgrades` on the weapon prototype instead.
- A modification upgrade has an on/off state of its own on the screen (modules). Whether switching it off hides the part it granted was not tested.

## Where this page comes from

The live swap, revert and debug commands were tested in play mode in October and November 2026 on a mod rifle and the game's weapons. The slot rules and the save loader date from November 2026.
