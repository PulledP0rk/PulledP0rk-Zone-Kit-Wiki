---
title: Reading the held weapon from a Blueprint
description: How a Blueprint of your own finds out what the player is holding: whether it is a firearm, which weapon it is, and which parts are fitted to it. The reads on this page were tested in the editor's play mode and in the packaged game.
order: 500
status: draft
updated: 2026-12-09
game: 2.1.0
---

Many weapon features start with the same question: what is the player holding right now? An inspect animation needs to know that a firearm is in the hands. A rule that refuses a bad combination of parts needs the list of parts. A message on the screen may want the weapon's name.

This page builds that reading, step by step, in a Blueprint of your own. It ends with a list of the parts on the weapon in the player's hands, which the next guide, [Reacting when the held weapon's parts change](/internals/reacting-to-part-changes), uses to act when that list changes.

## What a Blueprint can see

A weapon's numbers, its parts list and its upgrades live in the game's config entries, the **prototypes**. Prototypes are GSC's own data structures, not Unreal objects, so a Blueprint cannot read them ([Engine Internals](/internals#how-these-facts-were-found-and-how-sure-they-are)). What a Blueprint can see is what the game **builds** from them: the player character, and the models the game puts in the player's hands.

That is enough for most features. Read in the editor's list of Blueprint functions in November 2026, and tested where the table says so:

| Question | How | Tested |
| --- | --- | --- |
| What kind of thing is in the main hand? | `Get Main Hand Equip Type` on the player character | Packaged game |
| Is the player aiming? | `Is Aiming` on the player character | Packaged game |
| Which weapon is it? | The name of the rig in the hands: `Get Weapon In Hands Mesh Component`, then `Get Skeletal Mesh Asset` | Packaged game |
| Which parts are fitted? | The models attached to that rig: its child components | Packaged game |
| Which pose is the weapon held in (plain, foregrip, launcher)? | The weapon's animation instance; see [Playing a first-person animation from a Blueprint](/animation/playing-first-person-animations#choosing-a-version-by-what-is-fitted) | Packaged game |
| How many of an item does the player carry? | `Get Items Count In Inventory` on the mediator | Packaged game |

What a Blueprint **cannot** read, checked against the same list: a weapon item's attachment list or upgrade list as data, any weapon other than the one in the hands, and the weapon's animation collection (the property is protected). There is also no Blueprint function that fits a named part or buys an upgrade; what can be done instead is on [the next guide](/internals/reacting-to-part-changes#changing-the-parts-yourself).

## What you need first

- **A Blueprint of yours that runs in the game.** A Blueprint in your mod does nothing until something creates it. [Where a mod's Blueprint starts](/blueprints/guide-mod-entry-point) builds a **host** actor that exists while the player is in the world. Put the graphs of this page in the host, or better, in an **Actor Component** of your own on the host (for example `BPC_MyMod_HeldWeapon`), one component per feature.
- **Three variables**, made in the component's **My Blueprint** panel:

| Variable | Type | What it holds |
| --- | --- | --- |
| `Pawn` | `Obj` (Object Reference) | The player character |
| `WeaponMesh` | `Skeletal Mesh Component` (Object Reference) | The weapon's rig in the hands |
| `Parts` | `String` array | The model name of every fitted part |

The editor shows a variable named `WeaponMesh` as "Weapon Mesh" on its nodes, so that is how the figures write it.

Two class names to know before you search the node menu:

- **`Obj`** is the game's class behind every object it simulates: characters, the player, items in the world. Most functions about the player are on it.
- **`PC`** is the class of the **player character**, a child of `Obj`. Despite the name it is not a player controller. A few functions, such as `Equip Last Held Item`, are only on `PC`.

## Step 1: keep the player character in a variable

The player character exists for the whole time the player is in the world, so find it once, when your Blueprint starts, and keep it.

![A Blueprint graph. Event BeginPlay runs Cast To Obj. The cast's Object input is wired from the Return Value of Get Player Pawn, a Gameplay Statics function, whose Player Index is 0. The cast's As Obj output is wired into a Set node for the variable Pawn, which runs after the cast.](/media/internals/bp-held-weapon-pawn.svg "Keep the player character in a variable. Tested in play mode and in the packaged game.")

1. **Get Player Pawn** with Player Index `0` returns the pawn the first player controls: the player character. The node's type is the engine's `Pawn`, which knows nothing about the game's functions.
2. **Cast To Obj** checks that the pawn is one of the game's objects and gives it back as an `Obj`, so the game's functions appear on it. If your component starts before the player exists, the cast fails; read it again later (our feature components cast again whenever `Pawn` is not valid).
3. **Set Pawn** keeps the result. Every later figure starts from a `Pawn` getter.

In a component, **Event BeginPlay** is the component's own; it runs when the host is spawned.

## Step 2: is a firearm in the hands?

![A Blueprint graph. A custom event named CheckHeldWeapon runs Switch on EMainHandEquipmentType. The switch's Selection is wired from the Return Value of Get Main Hand Equip Type, whose Target is the Pawn variable. The switch shows three exits: Primary Weapon, Pistol and Secondary Weapon. A note says the switch has an exit for every value of the enum and only the three firearm exits are drawn.](/media/internals/bp-held-weapon-firearm.svg "What kind of thing is in the main hand. The read was tested in the packaged game, where our weapon inspect checks the same three values.")

1. **Get Main Hand Equip Type** returns what the main hand holds, as the enum `EMainHandEquipmentType`. Its values, by name: None, Knife, Pistol, Primary Weapon, Secondary Weapon, Grenade, Bolt, Binoculars and Item (the [Value reference](/config/values) lists the whole enum).
2. **Switch on EMainHandEquipmentType** has one exit for each value. Wire the three firearm exits, Primary Weapon, Secondary Weapon and Pistol, to whatever your feature does with a gun. The editor draws the other exits too; the figure leaves them out.

The same `Pawn` also answers **Is Aiming** (true while the player aims down the sights). Our weapon inspect refuses to start while it is true and stops when it becomes true: seen in play mode.

## Step 3: the rig in the hands

A weapon in the hands is a **rig**: a skeletal mesh with no real geometry, carrying one static model per part ([How weapon animation is put together](/animation#how-weapon-animation-is-put-together)). The game builds it as a component of the player character when the weapon is drawn, and destroys it when the weapon is put away or the inventory or PDA opens ([How a held weapon is built](/internals/first-person#how-a-held-weapon-is-built)). So read it fresh each time and check it before using it.

Make a function in your component named `Read Held Weapon` and build this in it:

![A Blueprint function named Read Held Weapon. Its entry runs Clear on the Parts array, then a Set node for the variable Weapon Mesh, whose value comes from Get Weapon In Hands Mesh Component with the Pawn variable as Target. The Set node then runs the Is Valid macro, whose Input Object is a Weapon Mesh getter. Is Valid has two exits, Is Valid and Is Not Valid.](/media/internals/bp-held-weapon-mesh.svg "Start of the function Read Held Weapon: find the rig in the hands. Redrawn from a Blueprint tested in play mode and in the packaged game; the two variables are our tidied version.")

1. **Clear** empties the `Parts` array, so a weapon put away leaves an empty list rather than the last one.
2. **Get Weapon In Hands Mesh Component**, on `Obj`, returns the rig in the player's hands, a `Skeletal Mesh Component`. With nothing in the hands there is no rig, and the result is not valid.
3. **Set Weapon Mesh** keeps it for the rest of the function.
4. **Is Valid** (the macro with two exits, from the node menu's Utilities) goes on only when there is a rig. Leave **Is Not Valid** unwired: the list stays empty.

**Which weapon it is** comes from the same component: `Get Skeletal Mesh Asset` on `Weapon Mesh`, then `Get Object Name`, gives the rig's asset name, such as `SK_sa58` for the rifle we tested on. Several weapons can share a rig (the game's variants of one weapon do), so the name says which model, not which item. Keep it in a string variable if your feature needs it.

## Step 4: the parts on the rig

Every fitted part is a static mesh component attached to the rig. So the rig's children are the parts, plus a few other things the game attaches there.

![A Blueprint graph continuing from the Is Valid macro. Its Is Valid exit runs a For Each Loop. The loop's Array is wired from the Children output of Get Children Components, whose Target is a Weapon Mesh getter and whose Include All Descendants is false. The loop has the outputs Loop Body, Array Element of type Scene Component, Array Index and Completed.](/media/internals/bp-held-weapon-loop.svg "Go through the rig's children. Tested in play mode and in the packaged game.")

1. **Get Children Components** on the rig, with **Include All Descendants** off, lists what is attached directly to it.
2. **Loop Body** runs once for each child: the next figure.
3. **Array Element** is the child, as a `Scene Component`.
4. **Completed** runs after the last child. When it runs, `Parts` is complete.

The loop body keeps the children that are models and writes down which model each one shows:

![A Blueprint graph for the loop body. Cast To StaticMeshComponent, wired from the loop's Loop Body and Array Element, has the exits then and Cast Failed and the output As Static Mesh Component. That output is the Target of a Static Mesh getter, whose Static Mesh output goes into Get Object Name. The cast's then exit runs Add, an array node whose Target Array is the Parts variable and whose New Item is the Return Value of Get Object Name.](/media/internals/bp-held-weapon-part.svg "The loop body: add the model name of each part to Parts. The reads were tested in play mode and in the packaged game; collecting them in an array, as drawn, is our tidied version.")

1. **Cast To StaticMeshComponent** passes only the models. **Cast Failed** catches the rest: the weapon's two sound emitters (`WeaponAkComponent` and `LastBulletAkComponent`) and the muzzle effects (Niagara components). A grenade launcher is a skeletal mesh of its own, so it lands here too; `Get Weapon Attach Mesh Component` and `Get Weapon Attach Mesh Type` on `Obj` are, by their names, for it (not tested).
2. **Static Mesh** (a getter on the component) is the model asset the part shows.
3. **Get Object Name** turns it into its asset name.
4. **Add** appends the name to `Parts`.

On our rifle one child was a static mesh component with no model at all, at a socket of the rig; its name came out as `None`. If that matters to you, check the Static Mesh with **Is Valid** before adding it.

## What you end up with

After `Read Held Weapon` runs, `Parts` holds one model name per fitted part and is empty when no weapon is in the hands. Some things to know before you build on it:

- **A part can be in the list and not be drawn yet.** A newly fitted part is built hidden until its install animation shows it ([The install animation decides when a part appears](/internals/attachments#the-install-animation-decides-when-a-part-appears)), and a hide list can hide another part. Our test Blueprint also read **Is Visible** and **Hidden In Game** on each part when we needed to know.
- **A name says which model, not how it got there.** In the packaged game our rifle carried a stock fitted by an upgrade, and the player carried a separate stock item with the same model. From the model name the two cannot be told apart. If your feature must know, count the item in the bag as a second sign: `Get Items Count In Inventory` (on the mediator, `Cpp Mediator`) takes the player as `Obj` and an item ID, and returns how many the player carries. The count itself was tested in the packaged game; using it as the second sign was not.
- **Do not measure part positions in the rig's own space.** The rig's component space moves with the animation: aiming moved a socket 5 cm, some clips up to 33 cm, and it was still 0.5 cm off for 0.3 seconds after a clip ended. Measure against a bone of the weapon that the parts sit on, or not at all. Seen in play mode with a per-frame recorder.
- **Read it every time you need it.** The components are destroyed and built again when the weapon is put away and drawn, and when the inventory opens, so a reference kept from an earlier frame may point at nothing.
- **No names are built by hand here, which is why it works in the packaged game.** The packaged game renames objects that the editor names automatically, so a lookup built from such a name works in play mode and fails in the packaged game ([Before a release](/packaging/release-checks#2-nothing-is-looked-up-by-an-automatic-name)). Component children, asset names and the functions above have no such problem.

`Cpp Mediator` also has `Get Player Item In Hands Data`, which returns a number for the item in each hand. We have not used it from a Blueprint, how its number maps to an item ID is not known, and calling it from the editor's Python during play crashed the editor ([The game's Blueprint functions](/blueprints/native-functions)).

## What was tested

- **Packaged game, 23 November 2026:** `Get Main Hand Equip Type`, `Is Aiming` and `Get Weapon In Hands Mesh Component`, in our weapon inspect.
- **Play mode, 27 November 2026:** the part list read by a test Blueprint matched a frame-by-frame recorder for five different builds of one rifle.
- **Packaged game, 30 November 2026:** the same test Blueprint read the rig name and the parts, and acted on them ([the next guide](/internals/reacting-to-part-changes)); `Get Items Count In Inventory` counted items in the bag.
- **Not tested:** the grenade launcher functions, `Get Player Item In Hands Data` from a Blueprint, and the array form of the loop body exactly as drawn (our test kept the names in one string).

## Where this page comes from

Our own weapon mods, November 2026: a weapon inspect released to the packaged game, and a test Blueprint that read the held weapon several times a second in play mode and in the packaged game from a private Steam Workshop item. Which functions a Blueprint can reach was checked in the editor, and the function names here are checked against the kit's list ([The game's Blueprint functions](/blueprints/native-functions)). The graphs are redrawn from those Blueprints with example names.
