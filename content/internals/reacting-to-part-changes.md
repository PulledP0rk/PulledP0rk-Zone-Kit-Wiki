---
title: Reacting when the held weapon's parts change
description: How a Blueprint notices that the parts of the weapon in the player's hands have changed, and acts on it. The example puts away a weapon that carries a part your mod forbids, which was tested in the editor's play mode and in the packaged game. Also what a Blueprint can do to change parts and upgrades itself.
order: 510
status: draft
updated: 2026-12-09
game: 2.1.0
---

The player changes a weapon's parts in three places: the inventory, the quick attach selector in the hands, and the technician's upgrade screen. A feature of yours may need to know when that happens: to refresh something on the screen, to play a sound, or to refuse a combination of parts the game itself allows.

This page builds that watch, and one reaction to it: a **build gate** that takes a weapon out of the player's hands when it carries a part your mod does not allow. It builds on [Reading the held weapon from a Blueprint](/internals/reading-the-held-weapon), whose function `Read Held Weapon` fills the array `Parts` with the model name of every fitted part. Read that page first.

## Why you have to watch

The game does announce some of these moments. The player character's class, `PC`, has events such as `On Requested Attach Equip Completed BP`, `On Requested Attach Equip Interrupted BP` and `On Detach Ended BP`, listed on [The game's Blueprint functions](/blueprints/native-functions). But they are events that a Blueprint **of that class** implements: the game calls them on the player's own Blueprint. A mod does not own that Blueprint, and replacing a vanilla class has strict rules ([copies of vanilla widgets keep the vanilla property list](/packaging/release-checks#1-copies-of-vanilla-widgets-keep-the-vanilla-property-list)); we have not tried it for the player.

So a mod watches instead: it reads the parts at a regular rate, compares the result with the last reading, and acts when they differ. A weapon has a handful of child components, so a reading is cheap.

## What you need first

- The component and the three variables of [Reading the held weapon](/internals/reading-the-held-weapon#what-you-need-first), and its function `Read Held Weapon`.
- Two more variables:

| Variable | Type | What it holds |
| --- | --- | --- |
| `LastSignature` | `String` | The parts as they were at the last reading |
| `PutAwayPending` | `Boolean` | True between the two calls of a put-away |

- Three empty functions, filled in below: `Detect Change`, `Check Build` and `Finish Put Away`.

## Step 1: run the steps in order, every tick

Use the component's **Event Tick**. A component ticks every frame unless you change its **Tick Interval** in the Class Defaults.

![A Blueprint graph. Event Tick runs a Sequence with four exits. Then 0 runs a Branch whose Condition is the Put Away Pending variable; its True exit runs Finish Put Away. Then 1 runs Read Held Weapon, Then 2 runs Check Build and Then 3 runs Detect Change.](/media/internals/bp-parts-tick.svg "The watch, in the component's Event Tick. This order was tested in play mode and in the packaged game.")

1. **Finish a put-away first.** If the last frame started a put-away, its second call runs now, before anything is read ([step 4](#step-4-finish-the-put-away)). Putting it first means it never runs in the same frame as the first call.
2. **Read Held Weapon** refreshes `Parts`.
3. **Check Build** applies your rule to the fresh list ([step 3](#step-3-put-away-a-weapon-with-a-forbidden-part)).
4. **Detect Change** compares the list with the last one ([step 2](#step-2-notice-a-change)).

A **Sequence** runs its exits one after another, top to bottom, in the same frame.

**How often.** Our test read the parts five times a second. A weapon with a forbidden part was then visible for 0.05 to 0.19 seconds before it was put away. Reading every frame, as drawn, should shorten that to about one frame; we did not measure it.

## Step 2: notice a change

![A Blueprint function named Detect Change. Its entry runs a Branch. The Branch's Condition is the Return Value of a Not Equal (String) node, shown as !=, which compares the Return Value of Join String Array with the Last Signature variable. Join String Array takes the Parts variable as Source Array and a single space as Separator. The Branch's True exit runs Set Last Signature, whose value is the same Join String Array result. A note says that after it comes whatever your feature does when the parts change.](/media/internals/bp-parts-change.svg "Notice that the parts changed. A suggestion: our tested Blueprint did the same with one string built during the reading.")

1. **Join String Array** turns `Parts` into one line of text, the names separated by a space. Call it the **signature** of the build.
2. **Not Equal (String)**, drawn by the editor as `!=`, compares it with the signature of the last reading.
3. **Set Last Signature** remembers the new one. Then do what your feature does on a change: print it, refresh a widget, or call a function of yours.

A weapon put away gives an empty signature, and drawing it again gives a change, so this also notices weapon switches.

## Step 3: put away a weapon with a forbidden part

This is the rule of a build gate. Ours refused a particular stock on a particular rifle; here the rule is simpler: no weapon may carry the part whose model is `SM_BadStock`.

![A Blueprint function named Check Build. Its entry runs a Branch. The Branch's Condition is the Return Value of an array Contains Item node, shown as CONTAINS, whose Target Array is the Parts variable and whose Item to Find is SM_BadStock. The Branch's True exit runs Remove Weapon From Hands, whose Target is the Pawn variable, then Set Put Away Pending to true.](/media/internals/bp-parts-check.svg "The rule and the first call of the put-away. The put-away was tested in play mode and in the packaged game; the rule as drawn is a simplified suggestion.")

1. **Contains Item** (drawn as `CONTAINS`) is true when the model name is in `Parts`. Any rule works here: our test checked that the rig's name started with the rifle's rig and that the parts contained the stock's model.
2. **Remove Weapon From Hands**, on `Obj`, takes the weapon out of the player's hands in one frame. Nothing is dropped, the weapon keeps its slot, its parts and its rounds, and it can be drawn again.
3. **Set Put Away Pending** to true, so that the next frame makes the second call.

Why a second call: after **Remove Weapon From Hands** alone, the game still believes the weapon is in the hands. 1.5 seconds later it still reported a primary weapon in the main hand, with empty hands on screen, and the first press of the weapon's key played the bare-hands clips instead of drawing the weapon. Only the second press drew it.

## Step 4: finish the put-away

![A Blueprint function named Finish Put Away. Its entry runs Set Put Away Pending to false, then Cast To PC with the Pawn variable as Object, then Equip Last Held Item with the cast's As PC output as Target.](/media/internals/bp-parts-finish.svg "The second call of the put-away, one frame after the first. Tested in play mode and in the packaged game.")

1. **Set Put Away Pending** back to false first, so the call is made once.
2. **Cast To PC**: `Equip Last Held Item` exists only on the player character's class, `PC`.
3. **Equip Last Held Item** draws whatever the player held **before** the weapon. Right after a put-away that means:
   - **Nothing was held before:** the bare-hands clips play (0.72 seconds), the hands are empty and the game knows it. One press of the weapon's key draws it again.
   - **Another weapon was held before**, such as a pistol: that weapon comes back by itself, about 0.55 seconds after the put-away.

The two calls one frame apart behaved exactly as two seconds apart. Calling `Change Main Hand Weapon` with None instead is not a put-away: the weapon's own put-away clips played and the weapon was back in the hands two seconds later.

### What the put-away does and does not do

Seen in play mode, unless a point says otherwise:

- **It does not undo the part.** A part is fitted when its install animation starts; putting the weapon away during that animation leaves it fitted. The player removes it in the inventory, and the repaired weapon draws and fires normally.
- **A reload finishes anyway.** Put away 0.5 seconds into a reload, the arms played the rest of the reload empty-handed, the reload completed on the holstered weapon, and the rounds added up.
- **The ammunition counter** on the HUD stayed for about a second after the put-away.
- **It catches every route in.** A part fitted from the quick selector was caught 0.12 seconds into its install animation, a weapon being drawn 0.05 seconds into the draw, and a weapon the game drew again by itself when the inventory closed, with the part dragged on there, 0.19 seconds after the draw. In the packaged game the rifle was put away 0.29 seconds after the quick selector closed, once, with no loop.
- **Two forbidden weapons in a row** could pass the hands back and forth, since `Equip Last Held Item` brings back the one before. We have not seen it; a guard that makes only the first call when the weapon that came back is forbidden too would stop it (not tested).

## Changing the parts yourself

A Blueprint cannot fit or remove a named part, and cannot buy, apply or switch off an upgrade: no function for any of it is open to Blueprints (checked in the editor, November 2026). What exists:

- **The quick attach selector's own calls.** `Attach Selector Slot Select`, `Attach Selector Detach All` and `Attach Selector Slot Right` on the selector widget, and `On Toggle Attach Mode`, `On Attach Install Default` and `Install Requested Attach` on `PC`. They take no item: they act on whatever the selector or the game has already chosen. Not tested from a Blueprint.
- **The game's debug commands**, sent with **Execute Console Command**. They are console commands, not Blueprint functions, but a Blueprint can send any console command. This route is proven in the packaged game with the command that drops an item next to the player ([Running the game's X commands](/console#running-the-game-s-x-commands)).

The upgrade commands, from a custom event of yours:

![A Blueprint graph. A custom event named FitLongBarrel runs Execute Console Command, from Kismet System Library. Its Command input holds the text XApplyUpgradeBySID GunMyRifle_ST MyRifle_Long. Its Specific Player input is wired from the Return Value of Get Player Controller with Player Index 0.](/media/internals/bp-upgrade-command.svg "Applying an upgrade by its ID through the debug command. A suggestion: the command was tested in play mode, but not sent from a Blueprint, and not in the packaged game.")

1. **The command**: `XApplyUpgradeBySID`, then the weapon's item ID, then the upgrade's ID. `GunMyRifle_ST` and `MyRifle_Long` stand for your own IDs. `XRevertUpgradeBySID` with the same two IDs takes the upgrade back off.
2. **The player**: the first player controller, as on the console page.

What the commands do, tested in play mode ([Debug commands that apply upgrades](/internals/upgrades#debug-commands-that-apply-upgrades)):

- They act on the **first item of that ID** the player carries, the backpack first, then the equipment slots. They worked on the weapon in the hands.
- A part the upgrade grants is fitted at once and the model in the hands changes; a revert puts the factory part back.
- A revert takes off the parts the upgrade grants even if it was never applied to that weapon, and gives no money back.
- **Too early does nothing.** Twice, an apply sent about five seconds after play started did nothing, and the same command a little later worked. Send it after the player has been in the world for a while, and check the result.

The command applies the upgrade directly, without the technician and the upgrade screen. Whether the packaged game accepts the upgrade commands from a Blueprint has not been tested; the retail game has them.

**Giving items** rather than fitting them has its own routes: the drop command above, the game's quest nodes ([Running quest nodes from a Blueprint](/world/quest-nodes-from-blueprints)), and `Provide Items` on the game's `Item Give Component`, which creates the items of its list in the player's inventory (not tested).

## What was tested

- **Play mode, 27 November 2026:** the put-away pair from a test Blueprint, three put-aways through three routes, each caught once with no loop; the pistol case; the repaired rifle drawn and fired.
- **Packaged game, 30 November 2026:** the same test Blueprint put a rifle with a forbidden stock away once, and a save made after it loaded with the build and the bag intact.
- **Play mode, October and November 2026:** `XApplyUpgradeBySID` and `XRevertUpgradeBySID` swapping a rifle's handguard, barrel and stock live, sent from the editor.
- **Suggestions, not run as drawn:** the signature and change check of step 2 (our test built one string while reading), the rule of step 3 in its array form, the guard for two forbidden weapons, and the upgrade commands sent from a Blueprint.

## Where this page comes from

Our own work on a gunsmith feature for a weapon mod, November 2026: a test Blueprint that watched the held weapon several times a second, run in the editor's play mode and in the packaged game from a private Steam Workshop item, with a per-frame recorder alongside in play mode. Which functions a Blueprint can reach, and that the player's events belong to its own class, was checked in the editor. The graphs are redrawn from that Blueprint with example names.
