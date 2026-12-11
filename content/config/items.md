---
title: Items
description: The base item every other item inherits from, and the item types that are not weapons, attachments, armor or artifacts. Ammunition, consumables, grenades, detectors, binoculars, night vision, money, quest items and notes.
order: 40
status: draft
updated: 2026-12-08
game: 2.1.0
---

Everything the player can carry is an **item prototype**: one block in a config file that says what the thing is, what it weighs, what it costs and what it does. This page covers the base item and the simpler item types. Weapons, attachments, armor and artifacts are items too, and big enough to have pages of their own:

- [Weapons](/config/weapons)
- [Attachments and upgrades](/config/attachments-and-upgrades)
- [Armor and artifacts](/config/armor-and-artifacts)

## How an item is put together

No item file starts from nothing. There is one base item, and every item type builds on it in two steps.

1. `ItemPrototypes.cfg` holds a single block, `[0]`. It lists every key that all items share, with a default for each.
2. Each type has its own file in the `ItemPrototypes` folder. That file opens with a **template** (`TemplateAmmo`, `TemplateConsumable` and so on) which inherits the base block from the other file and adds the keys only that type has.
3. Every real item in the file inherits the template, or another item, and writes down only what is different.

```cfg
// ItemPrototypes/AmmoPrototypes.cfg

// The template: the base item, plus what all ammunition has.
TemplateAmmo : struct.begin {refurl=../ItemPrototypes.cfg;refkey=[0]}
   SID = TemplateAmmo
   Type = EItemType::Ammo
   MaxStackCount = 900
   DamageMod = 1.0
struct.end

// A real cartridge: the template, plus what this one changes.
A918D : struct.begin {refkey=TemplateAmmo}
   SID = A918D
   Weight = 0.006
   Cost = 8.5
   Caliber = EAmmoCaliber::A918
struct.end

// A variant: the cartridge above, plus two differences.
A918A : struct.begin {refkey=A918D}
   SID = A918A
   AmmoType = EAmmoType::ArmorPiercing
   ArmorPiercingMod = 0.5
struct.end
```

So a key missing from an item is not missing from the game. It has the value of the block the item inherits from, and that block may have it from the one before. The tables below count only the places a key is **written**, which is why a key every item has can show as used once: it is set in the template and never touched again. How inheritance works in full is on [The config file format](/config/file-format).

> [!NOTE]
> The **Values** column lists every value the game accepts for an enum. The ones in dim type are accepted but not used by any shipped item. For numbers the column shows what the shipped files use, which is a guide to sensible values and not a limit.

## The base item

```config file ItemPrototypes
The one block every item inherits from: the keys all items share, with their defaults.
```

```config keys ItemPrototypes
SID: The item's name. It must be the same as the name of the block. Every other file refers to the item by this name.
Icon: The picture shown in the inventory.
MeshPrototypeSID: An entry of `MeshPrototypes.cfg`: the 3D model of the item.
MaxStackCount: How many of the item fit in one inventory stack.
ConsumeOnUse: Using the item uses it up.
Usable: The item can be used from the inventory.
Invisible: The item exists but is never shown. The NPC-only night vision goggles are set this way.
InvisibleInPlayerInventory: Hidden in the player's inventory only.
Weight: In kilograms.
ItemGridWidth: How many inventory cells wide the item is.
ItemGridHeight: How many inventory cells tall the item is.
ItemSlotType: The equipment slot the item goes in, if it can be worn or held.
Type: What kind of item this is. Each type's template sets it once.
SortGroup: The group the item is filed under. The shipped consumables use `HP`, `Bleeding`, `Radiations`, `Hunger`, `Stamina` and `Buff`.
SortPriority: The item's place inside its group.
EffectPrototypeSIDs: The effects the item gives, as entries of `EffectPrototypes.cfg`. For a consumable these are applied on use.
ShouldShowEffects: One `true` or `false` per effect above, in the same order: whether that effect is listed in the item's description.
EffectsDisplayTypes: One per effect above, in the same order: how that effect is written in the description.
Cost: The base price. What a trader charges or pays is worked out from it.
DestroyOnPickup: The item is removed the moment it is picked up. The money cards use it together with `EffectOnPickPrototypeSIDs`.
IgnoreEquippedWeight: GSC's comment in the file: "Weight will be ignored if item is equipped and flag set to true".
EffectOnPickPrototypeSIDs: Effects applied when the item is picked up.
ItemTypeSwitchValue: The sound set used when the item is moved, dropped or picked up.
PhysicsInteractionPrototypeSID: An entry of `PhysicsInteractionPrototypes.cfg`: how the item behaves as a physical object in the world.
FittingWeaponsSIDs: The weapons the item belongs to. Ammunition and attachments fill it in.
```

Three more keys appear on most real items without being in the base block. They are listed in the tables of the types that set them.

| Key | What it is |
|---|---|
| `MeshInWorldPrototypeSID` | The model used when the item lies in the world, when that differs from the one in the hands. |
| `LocalizationSID` | The name under which the item's text is looked up. Without it the item's own `SID` is used. Variants that share one name and description point it at the original. |
| `Icon1x1` | A second picture for places that show the item in a single cell. |

## Ammunition

```config file ItemPrototypes/AmmoPrototypes
Every cartridge, shell and launcher grenade: its caliber, its kind, and how it changes the shot.
```

One block is one kind of round. The round does not carry damage of its own. A weapon has the base numbers, and the round multiplies or shifts them through its `...Mod` keys, which is why the template sets most of them to `1.0`.

The shipped rounds come in families. A standard round inherits the template, and its armor-piercing, expanding and supersonic variants inherit the standard round and change `AmmoType` and a few modifiers.

```config keys ItemPrototypes/AmmoPrototypes
Caliber: Which cartridge this is.
FractionCount: How many projectiles one round fires. `12` is the buckshot shell.
AmmoType: The kind of round: standard, armor-piercing, expanding or supersonic.
CrosshairMod: The crosshair shape while this round is loaded.
DamageSource: The kind of damage the round deals, as an entry of `DamageSourcePrototypes.cfg`.
ArmorPiercingMod: `0.0` on standard rounds, `0.5` on armor-piercing ones and `-0.7` on expanding ones.
CoverPiercingMod: The same three values as `ArmorPiercingMod`, for shooting through cover.
ArmorDamageMod: How hard the round wears armor down.
WeaponExhaustionMod: How fast the round wears the weapon. `1.3` on armor-piercing rounds.
DamageMod: Multiplies the weapon's damage.
BleedingMod: Multiplies the bleeding a hit causes.
AmmoPackCount: How many rounds are in one box when the item is sold or found.
ImpulseToObjectsMod: Multiplies the push a hit gives to physical objects.
FlatnessMod: Multiplies how flat the bullet flies.
RecoilMod: Multiplies recoil.
DispersionMod: Multiplies spread when firing from the hip.
AimDispersionMod: Multiplies spread while aiming.
OffsetAimDispersionMod: Multiplies spread while aiming with canted sights.
FPShellFXPath: The spent case thrown out in first person.
TPShellFXPath: The spent case thrown out on a character seen from outside.
ShellSoundEventPath: The sound of the case hitting the ground.
CaliberSoundSwitch: The sound set for this caliber.
FittingWeaponsSIDs: The weapons that take this round. It is what the item description lists.
```

## Consumables

```config file ItemPrototypes/ConsumablePrototypes
Food, drink and medicine: what each one does when used, and the animation of using it.
```

A consumable is a list of effects and an animation. Using it plays the animation, then applies every entry of `EffectPrototypeSIDs`. The three lists `EffectPrototypeSIDs`, `ShouldShowEffects` and `EffectsDisplayTypes` go together, line by line: the second and third say, for each effect in the first, whether and how the description shows it.

```cfg
Medkit : struct.begin {refkey=TemplateConsumable}
   SID = Medkit
   ConsumableType = EConsumableType::Medicine
   EffectPrototypeSIDs : struct.begin
      [0] = MedkitHealing3
      [1] = MedkitBleeding2
      [2] = MedkitPostProcess
   struct.end
   ShouldShowEffects : struct.begin
      [0] = true
      [1] = true
      [2] = false
   struct.end
struct.end
```

Here the third effect is the screen effect of the injection. It is applied like the others and hidden from the description.

```config kinds ItemPrototypes/ConsumablePrototypes
Food: Bread, sausage, canned food and the drinks.
Medicine: Medkits, bandages, anti-radiation drugs and the stimulants.
Guitar: The guitar is a consumable in name only: an item that plays an animation when used.
```

```config keys ItemPrototypes/ConsumablePrototypes
ConsumableType: The kind of consumable.
UIUseSound: The interface sound played on use.
InventoryActionTime: Seconds the use takes.
bIsUsesLeftHand: The use animation holds the item in the left hand.
bIsUsesRightHand: The use animation holds the item in the right hand.
SocketName: The hand bone the item's model is attached to while it is used.
MeshPath: The first-person model shown in the hand.
AnimBlueprint: The animation of using it.
AlternativeEffectPrototypeSIDs: A second list of effects. Nine shipped items have one. When the game uses it in place of the first list is not confirmed.
NegativeEffectPrototypeSIDs: Bad effects the item may also give. Each entry is an effect and a weight; one is picked by weight.
NegativeEffectsChance: The chance that one of the negative effects is applied. `1.0` is always.
ItemTags: Tags other systems look for. The only one shipped is `Item.WoundedHeal`, on the three medkits.
IsQuestItemPrototype: See the quest items below.
FastUseGroup: The quick-use group the item belongs to.
FastUsePrio: The item's place inside its quick-use group.
StaticMeshPrototypeSID: The model used where a static mesh is needed. Only the guitar sets it.
```

## Grenades and the bolt

```config file ItemPrototypes/GrenadePrototypes
The two hand grenades: timing, the throw and which explosion they cause.
```

The grenade item holds the throw and the fuse. What the blast does is in the explosion it names with `ExplosionPrototypeSID`, on the [Weapons](/config/weapons) page.

```config keys ItemPrototypes/GrenadePrototypes
GrenadeType: Which grenade this is.
CrosshairType: The crosshair shape while the grenade is in the hand.
Blueprint: The actor that is thrown.
TimeToExplode: Seconds from the throw to the blast.
SafeTimeAfterThrow: Seconds after the throw in which the grenade cannot go off.
GrenadeAnimBlueprint: The first-person animation of the throw.
ExplosionPrototypeSID: The explosion it causes: an entry of `ExplosionPrototypes.cfg`.
ImpulseStrength: The push of the throw.
MeshInWorldPrototypeSID: The model of the grenade lying in the world.
NPCWeaponAttributes: The weapon attributes an NPC uses when throwing it.
```

```config file BoltPrototypes
The bolt the player throws to test anomalies.
```

```config keys BoltPrototypes
CrosshairType: The crosshair shape while the bolt is in the hand.
```

## Detectors

```config file ItemPrototypes/DetectorPrototypes
The artifact detectors: how far each one senses and what it shows.
```

The four detectors share a template and differ in their radii. `Veles` is the only one with a screen, so the keys about rendering, sprites and anomaly icons are set on it alone.

```config keys ItemPrototypes/DetectorPrototypes
DetectorType: Which detector this is.
ShowArtifactRadius: GSC's comment in the file: artifacts become visible within this radius.
DetectorWorkRadius: GSC's comment in the file: the detection sound plays within this radius.
DetectorWorkSFX: The beep.
DetectorWorkCurve: How the beep rate rises as the artifact gets closer.
ArtifactSignalCurve: How the beep pitch rises as the artifact gets closer.
ExclusionArtifactList: Artifacts no detector reacts to. The shipped list is the unique quest artifacts.
SonarRadius: How far the screen shows artifacts.
AnomalyDetectionRadius: How far the screen shows anomalies.
AnomalyTexturePaths: The screen icon for each anomaly element.
ExclusionAnomalyList: Anomalies the screen does not show.
```

```config file PassiveDetectorPrototypes
Detection that needs no item in the hand: the anomaly warning beep and the search point signal.
```

```config keys PassiveDetectorPrototypes
Type: What this detector listens for.
DetectorRadius: GSC's comment in the file: the detection sound plays within this radius.
ExclusionAnomalyList: Anomalies that give no warning.
```

## Binoculars

```config file ItemPrototypes/BinocularsPrototypes
The three binoculars: zoom, sway, and the highlighting of what is seen through them.
```

Binoculars are built like a weapon that cannot fire. They have aiming time, sway and a field of view, plus two things of their own: a zoom that is either stepped or smooth, and frames drawn round the characters in view.

```config keys ItemPrototypes/BinocularsPrototypes
StaticMeshParts: Extra model parts attached to the binoculars' skeleton.
ShowEquipmentTime: Seconds to raise them.
HideEquipmentTime: Seconds to put them away.
AimingTime: Seconds to bring them to the eyes.
AimingFOV: The field of view while looking through them. A smaller number is a stronger magnification.
AimingMovementSpeedModifier: Multiplies walking speed while looking through them.
IdleSwayXModifier: Multiplies sideways sway.
IdleSwayYModifier: Multiplies up-and-down sway.
ZoomType: Whether the zoom moves in steps or smoothly.
ZoomModifiers: The steps of a stepped zoom.
DefaultZoomModifier: Which step the zoom starts on.
ZoomModifierCurve: The curve of a smooth zoom.
MinHighlightDistance: The nearest a target is framed.
MaxHighlightDistance: The farthest a target is framed. `0.0` turns framing off.
MaxHighlightsCount: How many targets are framed at once.
AimPostProcessSID: The screen overlay while looking through them: an entry of `PostProcessMaterialPrototypes.cfg`.
AimingEffects: Effects applied while they are raised.
FullAimingEffects: Effects applied once they are fully at the eyes.
```

## Night vision goggles

```config file ItemPrototypes/NightVisionGogglesPrototypes
Night vision goggles for the player, and the hidden ones NPCs wear.
```

The goggles do nothing by themselves. Switching them on applies the effects in `ActiveEffectSIDs`, and those effects are the green picture, the grain and the blur. The three `NVG_NPC_...` entries are invisible items that give NPCs the same generations; each names its setup in `NPCNightVisionSetupPrototypes.cfg`.

```config keys ItemPrototypes/NightVisionGogglesPrototypes
ActiveEffectSIDs: The effects applied while the goggles are on.
TurnOnAudioEvent: The sound of switching on.
TurnOffAudioEvent: The sound of switching off.
MalfunctionDuration: Seconds a malfunction lasts.
NPCGogglesPrototypeSID: For the NPC goggles: the setup they use.
```

## Money and mutant parts

```config file ItemPrototypes/MoneyPrototypes
The money cards found in the world. Picking one up pays out and removes the card.
```

A money card is never in the inventory. `DestroyOnPickup` removes it on pickup, and the entry of `EffectOnPickPrototypeSIDs` is the effect that adds the money.

```config keys ItemPrototypes/MoneyPrototypes
EffectOnPickPrototypeSIDs: The effect that pays out. One per card rarity.
DestroyOnPickup: `true` in the template: the card is used up by picking it.
```

```config file ItemPrototypes/MutantLootPrototypes
The body parts taken from mutants. Things to sell: a name, a weight and a price.
```

```config keys ItemPrototypes/MutantLootPrototypes
LocalizationSID: The name under which the part's text is looked up.
```

## Quest items and keys

```config file ItemPrototypes/QuestItemPrototypes
Everything a quest hands out or asks for: PDAs, notes, keycards, and quest copies of ordinary items.
```

This is the largest item file, with 581 entries, and almost all of them are one or two lines long. A quest item is a named copy of a template, and the quest refers to it by name.

The file opens with six templates. `QuestItemTemplate` is for plain objects. The other five take an ordinary item type and turn it into a quest version: `TemplateQuestArmor`, `TemplateQuestArtifact`, `TemplateQuestConsumable`, `TemplateQuestDetector` and `TemplateQuestWeapon` each inherit the template of that type from its own file. That is why keys of artifacts and consumables show up in the table below: a handful of quest items are real artifacts or real consumables.

```config keys ItemPrototypes/QuestItemPrototypes
@only SID, IsQuestItemPrototype, IsQuestItem, ShouldTriggerAnomalies, RequireWeight, Type, MeshPrototypeSID, Icon, Weight, ItemGridWidth, ItemGridHeight, Cost, LocalizationSID
IsQuestItemPrototype: GSC's comment in the file: "Flag representing lookup key switch for localization string". The item's text is looked up among the quest texts.
IsQuestItem: GSC's comment in the file: "Flag marking item as quest item in terms of logical operations, eg can not be Dropped, Used or Sold".
ShouldTriggerAnomalies: Read from its name: whether the item sets off anomalies it touches. `false` on every quest template.
RequireWeight: Read from its name: whether the item counts toward carried weight. `false` on every quest template.
Type: `Info` for nearly all of them.
```

```config file ItemPrototypes/KeyItemPrototypes
The keys that open locked doors, chests and padlocks around the Zone.
```

A key is a quest item with nothing added. There are four key templates, one per kind of lock, and each inherits a quest item of the same kind. The 26 real keys inherit a template and set only their `SID`, so a new key for a new lock is two lines.

```config keys ItemPrototypes/KeyItemPrototypes
LocalizationSID: The four templates point it at the quest item they come from, so every key of a kind shares one name and description.
```

```config file ItemPrototypes/GDItemPrototypes
Three PDAs carried by particular corpses.
```

```config keys ItemPrototypes/GDItemPrototypes
```

## The backpack

```config file BackpackPrototypes
The backpack the player character wears: its model and its animation.
```

```config keys BackpackPrototypes
MeshPath: The backpack's model.
AnimationPath: The backpack's animation.
```

```config file BackpackAttachPrototypes
Things hung on the backpack: a model, the socket it hangs from and its offset.
```

```config keys BackpackAttachPrototypes
SocketName: The socket on the backpack the model is attached to.
OffsetVector: The model's shift from the socket.
OffsetRotator: The model's turn from the socket.
```

## Notes

```config file NotePrototypes
The notes and audio logs collected in the PDA.
```

A note here is the PDA record, not the object in the world. The object is a quest item, and reading it or picking it up unlocks the note of this file. Most entries set nothing but their `SID`: the title and the text are looked up by that name.

```config keys NotePrototypes
NoteType: Which PDA list the note is filed in.
AudiologChainPrototypeSID: For an audio log: the dialog chain that is its recording.
CustomIconPath: A picture shown with the note.
```

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. What a key does is taken from GSC's comments in the files where there is one (marked as such), from the shipped values, and from the key's name. Where a note only describes the shipped values, it is because we have not confirmed what the key does in the game.
