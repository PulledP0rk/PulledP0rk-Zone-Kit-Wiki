---
title: Giving a weapon its own sound
description: A worked guide to new fire sounds for a weapon, from recordings to a packaged mod: how the game picks a gunshot, the one-time setup, building the sound in Wwise by script, generating banks, hooking the events into the config, testing and packaging.
order: 40
status: draft
updated: 2026-12-09
game: 2.1.0
---

This guide gives a weapon gunshots of its own. It follows what we did for a new battle rifle in November 2026: copy a vanilla weapon's whole fire sound, swap only its recorded shots for new recordings, and keep everything that makes a gunshot sit in the world (distance, rooms, suppressors, echoes). The result is three new events that the weapon's config names.

## How the game picks a gunshot

A weapon's sound settings are in its general setup entry (`WeaponGeneralSetupPrototypes`, see [Weapons](/config/weapons)). There are only three events and one switch:

| Config key | Plays when |
|---|---|
| `FireEventOneShot` | A single shot is fired |
| `FireEventLoop` | Full auto starts; it loops while the trigger is held |
| `FireEventBreak` | Full auto stops: it ends the loop and plays the tail |
| `WeaponTypeSoundSwitch` | The weapon family, for the sounds all weapons of a family share |

Everything else happens inside Wwise. Take the Kharod's fire sound (`Actor-Mixer Hierarchy/S2 Live/Weapons/AR/Kharod/Kharod Fire.wwu`). It chooses by:

1. **Perspective**: NPC or Player.
2. **BakedReflection**: Exterior or Interior.
3. **Silencer**: True or False.

Outside and unsuppressed, four **Body** layers play at once, and their distance curves set the mix:

| Layer | Heard from |
|---|---|
| Close | 0 to 30 m |
| Medium1 | 7 to 60 m |
| Medium2 | 30 to 80 m |
| Distant | 50 to 150 m |

Inside, Close and Medium1 play. Suppressed, one layer plays (0 to 100 m). The player's own shots use only Close and Silenced. On top of every shot play a mechanical layer, a sweetener, a sub-bass layer and a controller rumble layer. Single shots have 4 takes per container, the loop 6.

The break event stops the loop and plays the shared assault rifle tail (`AR Tails.wwu`), picked by switches for tail type, room and suppressor, not by weapon.

Where on the weapon the sound comes from is set by the muzzle attachment rows: a fitted suppressor's or brake's `Muzzle` socket moves the weapon's sound emitters (see [Engine Internals](/internals)).

## One-time setup

1. **Install Wwise 2024.1.10** from the Audiokinetic Launcher, the version the game's sound engine is. In the Launcher, add the **Convolution Reverb** and **Motion** plug-ins to it: without Motion, bank generation stops with `No valid Audio Device for Bus 'Motion Master Bus'`.
2. **Install the kit's "Audio via Wwise" part.** It unpacks the game's recordings into the `O` folder beside the kit. The copied fire sound still uses the game's recordings for its mechanical and sub layers, so they must be there.
3. **Set the mod up for Wwise in the editor.** This copies the game's Wwise project into `Mods/<YourMod>/S2_WwiseProject`, with its originals pointing at `O` and its bank output pointing at the kit's shared bank folder.
4. **Give the project a licence key.** Without one, Wwise runs as a trial limited to 200 media, and the game's project has about 106,000, so generation fails with `Maximum number of media items exceeded`. Register the project with Audiokinetic (a free non-commercial licence exists) and add the key to `S2_WwiseProject.wproj` as a project-level property, inside the **Project** `PropertyList`: `<Property Name="LicenseKey" Type="string" Value="..."/>`. The `LicenseKey` entry under `SharedPropertyList` is only the schema. The key is yours: never share the mod's Wwise project folder. The packaged mod does not contain it.
5. **Back up** the mod's Wwise project and, from the shared bank folder, `Init.bnk` and its descriptions, `PlatformInfo.json`, `PluginInfo.json` and `ProjectInfo.*`.

## Prepare the recordings

One set of takes for each Body layer you want to replace: close, distant and far outside, close and distant inside, and suppressed. We used 8 takes per set. Keep your originals untouched and give the game edited copies. The Kharod's shots peak about 2 dB below full scale; matching that level keeps the new weapon from standing out. Dry shots about 0.4 s long match the Kharod's own; longer takes with their recorded tails work, but the game's tails still play on top, and full auto can turn muddy.

## Build the sound in Wwise

Wwise has a remote-control API, WAAPI. With Wwise Authoring closed, start a headless server on the mod's project:

```powershell
WwiseConsole.exe waapi-server "<mod>\S2_WwiseProject\S2_WwiseProject.wproj" --http-port 8095 --wamp-port 8085 --no-source-control
```

Then, by script or by hand in Wwise Authoring:

1. **Make two work units of your own**, one under `Actor-Mixer Hierarchy/S2 Live/Weapons/AR` and one under `Events/S2 Live/Weapons/AR`, so your objects stay apart from the game's.
2. **Copy the donor's fire sound** (`Kharod Fire`) into the first and rename the copies.
3. **Swap the Body layers**: in each copied Body container, delete the donor's sounds and import your takes. For the Kharod that is 24 containers (one-shot and loop, NPC and player). Wwise copies the imported recordings under `O`.
4. **Copy the donor's three events** into the second work unit under new names, and point each of their actions at your copies. Leave the actions that play shared objects (tails, early reflections) alone.
5. **Save the project**, and stop the server.

## Generate the banks

```powershell
WwiseConsole.exe generate-soundbank "<mod>\S2_WwiseProject\S2_WwiseProject.wproj" --platform Windows --no-source-control
```

- It rebuilds **every** bank of the project, even when given one with `--bank`: the project defines a bank per event. About two minutes with warm caches.
- The banks go straight into the kit's shared bank folder, the only one the editor reads; the editor notices them by itself.
- Exit code 2 means warnings only.
- **Never pass `--output`.** It does not set the bank folder: it sets the external sources folder and writes it into the shared `PlatformInfo.json`. A plain run puts it back.

## Hook the events into the game

1. **Read each event's IDs** from its bank description, `GeneratedSoundBanks/Windows/Event/<event>.json`: under `SoundBanksInfo.SoundBanks[0].Events[0]`, the `Name`, the short `Id` and the `GUID`. They stay the same when you regenerate.
2. **Make an event asset for each**, in your mod, with play stopped (saves fail during play). From the editor's Python:

```python
import unreal
tools = unreal.AssetToolsHelpers.get_asset_tools()
asset = tools.create_asset(name, folder, unreal.AkAudioEvent, unreal.AkAudioEventFactory())
info = asset.get_editor_property('event_info')
guid = unreal.GuidLibrary.parse_string_to_guid(guid_text)
info.set_editor_property('wwise_guid', guid[0] if isinstance(guid, tuple) else guid)
info.set_editor_property('wwise_short_id', short_id)
info.set_editor_property('wwise_name', name)
asset.set_editor_property('event_info', info)
unreal.EditorAssetLibrary.save_asset(asset.get_path_name(), only_if_is_dirty=False)
```

   The duration fields fill in by themselves once the editor has read the banks.
3. **Point the weapon's config at them**: `FireEventOneShot`, `FireEventLoop` and `FireEventBreak` name your three assets (`AkAudioEvent'/YourMod/.../SFX_X_Oneshot.SFX_X_Oneshot'`). Keep `WeaponTypeSoundSwitch` on the donor's family so the shared sounds behave as before.

## Test

Select the mod, press Play and click into the game window. Fire single shots and full auto, inside and outside, with and without a suppressor. To check an event without firing, post it from Python during play (`unreal.AkGameplayStatics.post_event(event, pawn, 0, unreal.OnAkPostEventCallback(), False)`): a playing ID that is not 0 and no `LogWwise` errors in the log mean the event and its bank load.

To change the sounds later, the Wwise objects and the event assets stay: stop play, copy the new recordings over the imported ones under the same names, run the plain generate command, wait for the editor to read the banks again, and play.

## Package

Nothing special: the packager cooks the banks (`LogModKitWwise: Cooking sound banks for platform [Windows]`) and bakes each event's bank and media into its event asset. Our package's log listed every media file of the new events.

## Troubleshooting

| What you see | Why | What to do |
|---|---|---|
| `Maximum number of media items exceeded` | No licence key | Add the key as above |
| `No valid Audio Device for Bus 'Motion Master Bus'` | Motion plug-in missing | Install Motion and Convolution Reverb |
| `--bank` rebuilt everything | Normal for this project | Expect two minutes a build |
| The weapon still sounds like the donor | The config still names the donor's events, or play was not restarted | Check the three keys, restart play |
| Silent in the editor | Another mod is selected, so your banks are not in the shared folder | Select your mod |
| `post_event` returns 0 | Bank missing, or the asset's IDs are wrong | Compare `event_info` with the bank description |
| Other game sounds wrong in the editor | The full rebuild rewrote the shared base banks | Restart the editor: it reverts them |

## Where this page comes from

Our own build of new fire sounds for a battle rifle, 10 to 13 November 2026, at game version 2.0.x: the Kharod's Wwise structure was read in the project, the build was done over WAAPI, and the packaged mod's cook log was checked. An in-game listening test of the packaged mod is not on record.
