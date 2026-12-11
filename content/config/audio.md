---
title: Audio
description: The four config files that place sound in the world. How a room echoes, which background noises drift past, which music plays in a fight and which in each region.
order: 125
status: draft
updated: 2026-12-08
game: 2.1.0
---

Sound in the game is made in Wwise, and the sounds themselves are not in the config files. What the config files hold is the **wiring**: which Wwise event, bus or switch is used where. Every asset path on this page that starts with `AkAudioEvent`, `AkAuxBus`, `AkSwitchValue` or `AkStateValue` is a reference to something in the game's Wwise project.

Four files are about sound and nothing else.

| File | What it decides |
|---|---|
| `AudioRoomPrototypes.cfg` | How an enclosed space sounds: its reverb and its background loop. |
| `AudioScattererPrototypes.cfg` | The ambient sounds of the open world: a background bed per kind of terrain, and single sounds placed around the player at random. |
| `MusicManagerPrototypes.cfg` | Which combat tracks may play against which enemy. |
| `RegionMusicPrototypes.cfg` | Which music plays in which region of the map. |

Many other files carry sound keys of their own, next to the thing that makes the sound: an item's handling sounds on [Items](/config/items), footsteps and impacts on [World objects and physics](/config/world-objects), and so on. Those are documented with their files.

## Rooms

```config file AudioRoomPrototypes
The acoustics of enclosed spaces, by material and size: reverb, a background loop and how the room takes priority over its neighbours.
```

An entry is one kind of room. The names say what they are for: `RoomWoodSmall`, `RoomConcreteLarge`, `CaveRockMedium`, `TunnelLarge`, `BasementSmall`, down to single places such as `Strelok_Arena` and `Lab_X7`. `GlobalExterior` is the outdoors.

No other config file names these entries. The event paths put them under `GSCAudioVolumes`, the game's audio volumes, and what assigns an entry to a volume is outside the config data.

Each entry has two blocks. `Room` describes the space itself and `LateReverb` the reverb sent to it. The key names in both are the ones Wwise uses for a room and for late reverb in Unreal.

```config keys AudioRoomPrototypes
Room.RoomTone: Blank in every shipped entry.
Room.BeginRoomOverlapEvent: Read from its name and the event names, which end in `_Loop`: the room's background sound, started when the listener enters.
Room.EndRoomOverlapEvent: The sound event sent on leaving. The forty entries that set it all use the same one, `SYS_AV_Stop_3s`.
Room.AuxSendLevel: `1.0` on every entry that sets it.
Room.Priority: In Wwise, which room wins where two overlap. `10.0` on the indoor rooms and `1.0` on `GlobalExterior`.
Room.TransmissionLoss: `0.0` on every entry.
LateReverb.AuxBux: The reverb bus. The key is spelled this way in the files.
LateReverb.SendLevel: How much sound is sent to the reverb. `1.0` on every entry that sets it.
LateReverb.FadeRate: `1.0` on every entry that sets it.
LateReverb.Priority: The same numbers as `Room.Priority`.
AudioRoomBakedReflection: A switch for the reflections of the room, such as `BakedReflection-InteriorLarge` or `BakedReflection-Exterior`.
AudioRoomBandwidth: Set on one entry only, `RoomConcreteMedium`.
```

## Ambient sound

```config file AudioScattererPrototypes
The ambient sound of the open world: fifteen terrain kinds, each with a background bed and a list of sounds scattered around the player.
```

The file has one entry, and all of it is one list, `ListOfBrushes`. A **brush** is a kind of terrain: `Default`, `Forest`, `Swamp`, `Lake`, `Urban`, `Pripyat`, `CNPP` and so on.

Read from the key names: the world is painted with these brushes on a map, the asset named by `AudioScattererMap`, with each brush a colour number. Where the player stands decides the brush. The brush then gives a continuous background sound (`2DEvent`) and a list of single sounds (`ListOf3DEvents`), such as a dog barking, a crow or insects, which are played now and then at a random place around the player.

```cfg
[0] : struct.begin
   SID = Default
   BrushColor = 0
   2DEvent = /Script/AkAudio.AkAudioEvent'/Game/.../SFX_Empty.SFX_Empty'
   ListOf3DEvents : struct.begin
      [0] : struct.begin
         SpawnChanceOnDay = 0.005f
         SpawnChanceOnNight = 0.018f
         MinDistFromPlayer = 500.f
         MaxDistFromPlayer = 1000.f
         Height = 150.f
         3DEvent = AkAudioEvent'/Game/.../SFX_AS_Default_Dog_3D.SFX_AS_Default_Dog_3D'
      struct.end
   struct.end
struct.end
```

This line of the default brush is a distant dog: more likely at night than by day, and placed 5 to 10 metres from the player if the distances are in centimetres as elsewhere in the engine.

```config keys AudioScattererPrototypes
AudioScattererMap: The map asset the brushes are painted on.
ScanRadiusFor2DEvents: Read from its name: the radius around the player that is looked at to choose the background sound.
CheckTime: Read from its name: seconds between checks.
ListOfBrushes: The terrain kinds.
ListOfBrushes[].SID: The brush's name. Some have a space in them, such as `Burnt Forest`.
ListOfBrushes[].BrushColor: The number this brush has on the map.
ListOfBrushes[].2DEvent: The background sound. Ten of the fifteen brushes use the empty event here.
ListOfBrushes[].Event2DFadeOutTime: Read from its name: the fade-out time of the background sound.
ListOfBrushes[].VisualizationColor: Read from its name: the colour the brush is drawn in when the map is visualised.
ListOfBrushes[].ListOf3DEvents: The single sounds of this brush.
ListOfBrushes[].ListOf3DEvents[].SpawnChanceOnDay: The chance of the sound by day.
ListOfBrushes[].ListOf3DEvents[].SpawnChanceOnNight: The chance of the sound by night.
ListOfBrushes[].ListOf3DEvents[].MinDistFromPlayer: The nearest the sound is placed.
ListOfBrushes[].ListOf3DEvents[].MaxDistFromPlayer: The farthest the sound is placed.
ListOfBrushes[].ListOf3DEvents[].Height: Read from its name: how high the sound is placed.
ListOfBrushes[].ListOf3DEvents[].3DEvent: The sound.
```

## Combat music

```config file MusicManagerPrototypes
Playlists of combat music, and which playlist goes with each faction and each kind of mutant.
```

GSC's comments split the file in three: "Playlists", "Mutants" and "Humans".

- The five **playlists** hold the tracks. `Default` has fourteen. The four moods are shorter lists: `SuspenseMood`, `SwarmMood`, `PowerMood` and `RegularNPCMood`.
- Each **mutant** entry inherits a mood and adds nothing. `Bloodsucker`, `Controller`, `Burer`, `Bayun`, `Poltergeist`, `Snork` and `Zombie` take `SuspenseMood`. `Blinddog`, `Flesh`, `Boar`, `Tushkan`, `Rat` and `Pseudodog` take `SwarmMood`. `Pseudogiant`, `Chimera` and `Deer` take `PowerMood`.
- Each **human** entry is a faction and inherits `RegularNPCMood`. `Monolith` is the exception: it has a list of its own.

So the entry names are faction and creature names, and an entry's only content is its list of tracks. Read from that: the game looks up the playlist by the name of whoever the player is fighting. Going by `Monolith`, a faction gets different fight music by having a `CombatTracks` list of its own in place of an inherited one.

```config keys MusicManagerPrototypes
SID: A playlist, a kind of mutant or a faction.
CombatTracks: The tracks that may play.
CombatTracks[].TrackSwitchValue: One track, as a Wwise switch such as `CombatTrack-Track_12`.
```

## Region music

```config file RegionMusicPrototypes
The exploration music of each region of the map.
```

One entry per region, each inheriting the base block `[0]` and setting its region and its music.

```config keys RegionMusicPrototypes
Region: The region of the map.
MusicState: `Region` in the base block, and no entry changes it.
AmbientStateMusicSwitchPath: The music of the region, as a Wwise switch such as `Region-Garbage`. Two regions can share one.
RegionSIDGlobalVariable: A game variable. Six entries name one, such as `MUS_Duga_Region_Mood`. Read from the names: a quest can change a region's mood through it.
```

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. The only comments in these four files are the three headings in `MusicManagerPrototypes.cfg`. What a key does is taken from its name, from the shipped values and, for the rooms, from the Wwise settings of the same names. Nothing on this page has been tested in the game by us.
