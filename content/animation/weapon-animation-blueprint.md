---
title: The first-person Animation Blueprint of a new weapon
description: What a weapon's first-person Animation Blueprint does, how it is tied to the weapon and to its animation collection, why a new weapon needs copies of its own, how the part-fitting animation hands a part from the hand to the weapon, and how the Animation Blueprint can move a socket with the fitted barrel. Tested in the editor's play mode on a new rifle.
order: 510
status: draft
updated: 2026-12-09
game: 2.1.0
---

Every weapon in the player's hands runs an **Animation Blueprint**: a Blueprint whose job is to pose a skeletal mesh every frame. For a weapon, that mesh is the weapon's rig, with the part models attached to its bones and sockets ([How weapon animation is put together](/animation#how-weapon-animation-is-put-together)). This page is what you need to know to give a new weapon an Animation Blueprint of its own, and one thing you can build in it with a few nodes: a socket that moves with the barrel.

It assumes your weapon was built on a donor: a vanilla weapon whose rig and animations it reuses, as our rifle reused the Kharod's.

## What the Animation Blueprint does

A first-person weapon Animation Blueprint is built on the game's class `AnimInstancePlayerFirearm` ([Animation Blueprints: player, weapons and items](/blueprints/animation-blueprints-weapons)). Its **Anim Graph** picks the weapon's resting poses (at the hip, aiming, with a launcher fitted) and has the **slots** that montages play in. Its **Event Graph** runs every frame and can compute values for the Anim Graph, which is what the last part of this page uses.

The game ties it to the weapon in a chain:

| Link | Where it is set | Example (the Kharod) |
| --- | --- | --- |
| The weapon names its Animation Blueprint | `AnimBlueprint` in the weapon's player entry of `PlayerWeaponAttributesPrototypes.cfg` ([Weapons](/config/weapons)) | `GunKharod_ST_Player` names `AnimBP_kharod_fp` |
| The Animation Blueprint names its collection | `Weapon Anim Collection`, in the Animation Blueprint's **Class Defaults** | `AnimCollection_fp_kharod` |
| The collection names the montage pair of each action | `InternalAnimations` and `WeaponAnimations` in the collection | `AttachingBySID[EN_Silen_3]`, the pair for fitting that suppressor |

The [Player animation collections](/animation/player-collections) page has every collection in full. Two parts of a collection matter most for a new weapon:

- **`InternalAnimations.AttachingBySID`** holds one entry per part the player can fit in first person, keyed by the part's ID: the pair that plays while it is fitted (`AttachAnimation`), the pair for taking it off (`DetachAnimation`), and for an underbarrel launcher its own Animation Blueprint.
- **`WeaponAnimations.AttachWeaponAnimCollections`** maps a part's ID to another collection, used instead of this one while that part is fitted. The game uses it for underbarrel launchers. Seen in play mode on our rifle: the switch happens live; an entry for a barrel wins over an entry for a launcher, whatever order they were fitted in; and the collections do not nest: while a barrel's collection is active, a fitted launcher's collection is not used.

## Give the weapon copies of its own

A weapon that points at its donor's Animation Blueprint also uses the donor's collection, and with it the donor's list of parts. A part of yours that is not in that list is fitted but never shown ([The install animation decides when a part appears](/internals/attachments#the-install-animation-decides-when-a-part-appears)). So a new weapon needs its own pair of assets:

1. **Copy the donor's collection** into your mod's folder under a name of your own, for example `AnimCollection_fp_myrifle`. Keep the donor's at its own path: a copy at the same path would replace it for every weapon that uses it.
2. **Copy the donor's first-person Animation Blueprint** the same way, for example `AnimBP_myrifle_fp`.
3. **Open your Animation Blueprint**, select **Class Defaults**, and set **Weapon Anim Collection** to your collection. Compile and save.
4. **Point your weapon at it**: in your weapon's player entry, `AnimBlueprint = AnimBlueprint'/<your path>/AnimBP_myrifle_fp.AnimBP_myrifle_fp'`, written in a patch or in your weapon's own entry ([Loading and patching](/config/loading-and-patching)).
5. **Add an `AttachingBySID` entry** to your collection for every part that can be fitted in first person, including parts the donor never took.

We made our copies with the editor's duplicate function, called from Python. Tested in play mode on our rifle: with its own collection and Animation Blueprint, suppressors fitted from the inventory and from the quick selector animated and showed; with the donor's, the parts the donor's collection did not list stayed invisible.

If you make more than one collection (one per barrel, through `AttachWeaponAnimCollections`), **every collection needs every part's entry**, because whichever collection is active is the one asked.

## How a part goes from the hand to the weapon

When the player fits a part in first person, the game plays the pair in the active collection's `AttachingBySID` entry for that part. The arms' montage carries two notifies of the class `AnimNotify_AttachItem`, and they do the hand-off:

![A timeline of four moments. One, fitted and hidden: the part is fitted in the data and built on the weapon, hidden. Two, in the hand: an AttachItem notify puts a copy of the part on the bone jnt_l_weapon. Three, on the weapon, the highlighted moment: a second AttachItem notify removes the copy, shows the part at its socket and finishes the fit. Four, blend out: the arms montage blends out, and only then can the player act. Moments two and three are marked as notifies on the arms montage. Under the timeline, two failures: with no entry for the part nothing plays and the part stays hidden; with an entry whose clips are empty the part shows at once but nothing blends out and the player is stuck.](/media/animation/attach-hand-off.svg "What the pair of AttachingBySID does, in order. Traced in play mode with a per-frame monitor.")

1. **Fitted, hidden.** The part is in the weapon's data from the start, and the game builds its model on the weapon hidden.
2. **In the hand.** The first notify puts a copy of the part's model on the arms' bone `jnt_l_weapon`, a child of the left hand. Which part's model is set on the notify itself (`binded_attach_sid`, as the editor's Python names it).
3. **On the weapon.** The second notify removes the copy and shows the real part at its socket. This is also when the game counts the fit as finished.
4. **Blend out.** Only when the arms' montage blends out does the player leave the fitting state and can aim, fire or open the selector again.

What follows from it, each seen in play mode:

- **The copy must arrive where the part goes.** Any distance between the copy in the hand at the second notify and the part's socket shows as a jump. A donor's clip on a longer or shorter weapon puts the hand in the wrong place; ours jumped by 6 to 31 cm until each barrel length had a clip of its own. In the game's own suppressor clips the copy lands within 1.3 cm.
- **An entry needs two real clips to attach.** With empty clips the part appeared at once, but the player stayed stuck until a reload or the inventory interrupted. A copy of the weapon's own draw pair, with an `AnimNotify_AttachItem` that finishes the fit placed 0.03 seconds into the arms' clip, worked for every part we tried: the part showed 0.05 seconds into the raise.
- **Taking a part off tolerates empty clips.** The game removes the part at once and plays the weapon's raise itself. One exception, seen with a magazine: when the quick selector replaced it with another, an empty detach pair made the swap repeat every frame. A magazine needs a real detach pair.
- **Clips made from a donor must end on your weapon's idle pose**, or the weapon jumps when the montage ends.
- **Both montages of a pair need the curve `left_hand_curve`**, or the weapon's left-hand bone stays at its idle hold ([Playing a first-person animation from a Blueprint](/animation/playing-first-person-animations#what-you-need-first)).

## Moving a socket with the barrel

The visible muzzle flash comes out of a socket on the weapon's rig: the `SocketName` of the weapon's `ParticlesBasedOnHeating` entry, or the suppressor's own, `SilencerMuzzle` ([Where the muzzle flash is](/internals/first-person#where-the-muzzle-flash-is)). A socket sits at one place on the rig. A weapon with barrels of several lengths, fitted as parts, would flash at the same place whatever the barrel, and its muzzle devices would hang at one length.

The fix we use: put those sockets on a bone of their own, and let the weapon's Animation Blueprint move that bone forward by the length of the barrel that is fitted. An Animation Blueprint is ordinary content, so the fix ships inside the weapon mod with no code.

### Prepare the rig

1. **Add a bone** to the weapon's skeleton and skeletal mesh, as a child of the bone the barrel is attached to (on the Kharod's rig, `jnt_offset`), with no offset and no rotation. No animation needs to key it. We added ours from the editor's Python with the engine's skeleton modifier (`SkeletonModifier`).
2. **Move the sockets that must follow onto the new bone**: the flash socket, the suppressor's flash socket and the sockets your muzzle devices mount on. Python cannot change a socket's bone, so drag them in the skeleton editor. Leave their offsets as they are for the shortest barrel.
3. **In your copy of the Animation Blueprint**, add two variables: `BarrelMuzzleOffsets`, a **Map** from `Static Mesh` to `Vector`, and `MuzzleOffset`, a `Vector`. In the map's default value, add one row per barrel model: the model, and how far forward its muzzle is from the shortest barrel's, in centimetres along the bone's X. The shortest barrel gets `0, 0, 0`. Every barrel the weapon can have must be in the map, the shortest included.

### Find the fitted barrel every frame

The Event Graph goes through the parts on the rig and looks each model up in the map.

![A Blueprint graph in the Animation Blueprint's Event Graph. Event Blueprint Update Animation runs a For Each Loop. The loop's Array is the Children output of Get Children Components, whose Target is the Return Value of Get Owning Component with Target self, and whose Include All Descendants is false.](/media/animation/bp-barrel-loop.svg "Go through the parts on the rig, every frame. Redrawn from a graph tested in play mode.")

1. **Event Blueprint Update Animation** runs every frame, before the Anim Graph. Your copy already has this event if the donor's graph used it; then put a **Sequence** after it and hang this on a free exit.
2. **Get Owning Component** is the mesh this Animation Blueprint runs on: the weapon's rig in the hands. Its children are the part models.
3. **Loop Body** runs the next figure once for each child.

![A Blueprint graph for the loop body. Cast To StaticMeshComponent runs a Branch whose Condition is the Found output of Find Barrel Offset, a pure function of your own whose Part input is the cast's As Static Mesh Component. The Branch's True exit runs Set Muzzle Offset, whose value is the function's Offset output. A note says the cast's exec comes from Loop Body and its Object from Array Element.](/media/animation/bp-barrel-body.svg "The loop body. Redrawn from a graph tested in play mode; the lookup is moved into a function of its own, which we did not run in that form.")

1. **Cast To StaticMeshComponent** keeps the part models and skips the rest (sound emitters and effects).
2. **Find Barrel Offset** is a function of your own, below. Its **Found** is true only for a barrel.
3. **Set Muzzle Offset** only when the part is a barrel, so the other parts in the loop leave it alone.

Make the function with **Pure** ticked in its details, with an input `Part` (Static Mesh Component) and two outputs, `Found` (Boolean) and `Offset` (Vector):

![A Blueprint function named Find Barrel Offset, with an input Part of type Static Mesh Component. Its entry runs the Return Node. The Part input is the Target of a Static Mesh getter, whose output is the Key of a Find node for maps, shown as FIND, whose Target Map is the Barrel Muzzle Offsets variable. Find's Value goes to the Return Node's Offset and its Return Value to Found.](/media/animation/bp-barrel-find.svg "The lookup, as a function. A suggestion with the same nodes as our tested graph.")

1. **Barrel Muzzle Offsets** is the map you filled in while preparing the rig.
2. **Find** (drawn by the editor as `FIND`) looks the part's model up. **Return Value** is true when the model is in the map, and **Value** is its offset.
3. **Return Node** hands both back.

### Move the bone in the Anim Graph

Last, in the Anim Graph, right before **Output Pose**:

![A Blueprint graph in the Anim Graph. Local To Component feeds the Component Pose of Transform (Modify) Bone, whose bone is jnt_mymod_muzzle and whose Translation is the Muzzle Offset variable; Rotation 0, 0, 0, Scale 1, 1, 1 and Alpha 1.0 are left at their defaults. Its pose goes through Component To Local into Output Pose's Result. A note says that in the node's Details, Translation Mode is Add to Existing, Translation Space is Parent Bone Space, and Rotation and Scale Mode are Ignore.](/media/animation/bp-barrel-bone.svg "Move the bone by the offset of the fitted barrel. Tested in play mode.")

1. **Local To Component**: bone controllers work on a pose in component space, so the pose is converted before and after. Its input is whatever fed **Output Pose** in your copy.
2. **Transform (Modify) Bone**: pick your new bone as **Bone to Modify** in its details, set **Translation Mode** to **Add to Existing**, **Translation Space** to **Parent Bone Space**, and **Rotation Mode** and **Scale Mode** to **Ignore**.
3. **Muzzle Offset** feeds its **Translation**.
4. **Output Pose** receives the result after **Component To Local**.

### What it gave, and its limits

Tested in play mode on our rifle with three barrels, by a monitor on the effect components and on the parts:

- **The flash** came out of each barrel's muzzle: 52.8, 65.4 and 77.7 cm forward on the rig for the three lengths, where before it always came out at 52.4. With a suppressor, the flash came out of the suppressor's tip.
- **The suppressor and the muzzle brake** sat within 0.01 cm of their place on each of the three barrels, and the suppressor followed when the barrel was swapped live by an upgrade.
- **First person only.** The third-person Animation Blueprint is separate and was left alone, so NPCs and other views keep the sockets of the shortest barrel. A weapon dropped on the ground uses its world model's own sockets, which cannot move: there a short barrel shows its device ahead of the muzzle.
- **Reimporting the rig from FBX drops a bone added in the editor**, unless the FBX has it. Keep the bone's reference pose the same in the skeleton and the skeletal mesh: in the editor, a bone with no animation was posed from the skeleton's reference pose, not the mesh's.
- **The compat row's `Muzzle` socket is not the flash.** It moves the weapon's sound emitters ([Rules of the lists](/internals/attachments#rules-of-the-lists)).

## What was tested

- **Play mode, October 2026:** a new rifle with its own copies of the collection and Animation Blueprint; suppressors fitted from the inventory and the quick selector animating and showing.
- **Play mode, November 2026:** the hand-off measured per frame for three barrel lengths; the empty-clip and draw-clip entries; the per-barrel collections; the moving muzzle bone, for the flash, a suppressor and a brake, with live barrel swaps.
- **Not tested:** the bone graph in the packaged game, and the lookup function exactly as drawn (our graph had the same nodes in the loop body itself).

## Where this page comes from

A new rifle built on the Kharod's rig for a weapon mod, October and November 2026. The binding chain and the collections were read from the kit's assets and the config files; the hand-off was traced in play mode with a per-frame monitor; the bone graph was built in the editor by hand and tested in play mode. The graphs are redrawn with example names (`AnimBP_myrifle_fp`, `jnt_mymod_muzzle`).
