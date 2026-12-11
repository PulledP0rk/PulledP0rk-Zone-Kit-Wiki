---
title: Weather
description: Which weather an area gets and for how long, how one weather turns into another, and the four files of sky, fog and light tables.
order: 120
status: draft
updated: 2026-12-08
game: 2.1.0
---

Weather in the config files is three things that are easy to mix up.

- **Weather kinds.** A fixed list built into the game. The config files only ever name them.
- **Selection.** For an area of the map: how likely each kind is, and how long it stays. This is `WeatherSelectionPrototypes.cfg`.
- **Chains.** How to get from one kind to another without a jump: clear to rain goes through cloud. This is `WeatherChainPrototypes.cfg`.

A fourth set of files, the `WeatherPrototypes` folder, holds tables of fog, sky and light values by time of day. They look like the place to change how the game looks. On the shipped game they are not: see [What these files do not decide](#what-these-files-do-not-decide) before editing them.

## The weather kinds

These are the members of `EWeather`, with the game's own spelling. Every file on this page names weather by one of these words.

```config values EWeather
```

`Count` is the list's size marker and not a weather. `Fogy` and `Clearly` are spelled that way in the game and must be written that way.

Other pages use the same names. AI senses are scaled per weather on [AI and combat](/config/ai), the effects rain puts on the player are on [The player character](/config/player), and what an emission does is on [Anomalies, artifact spawns and emissions](/config/anomalies-and-emissions).

## Weather selection

```config file WeatherSelectionPrototypes
For each area of the map: how likely each kind of weather is, how long a spell lasts, and how often it may repeat.
```

An entry is the weather of one place. A place is a volume put in a level by a spawn record of the kind `WeatherSelection`, and the record's `VolumeSID` is the name of an entry here. Those records are on the [Spawning and the living world](/config/spawning) page.

An entry has one block per weather kind. Each block gives that kind's weight in the draw and the shortest and longest time it lasts:

```cfg
SwampWeatherSelection : struct.begin {refkey=[1]}
   SID = SwampWeatherSelection
   Priority = 1
   Clearly : struct.begin
      BlendWeight = 20.0
      WeatherDurationMin = 1500.0
      WeatherDurationMax = 2000.0
      MaximumRepeatAmount = 2
      MaximumCooldownWeatherAmount = 0
   struct.end
   Stormy : struct.begin
      BlendWeight = 0.0
      WeatherDurationMin = 200.f
      WeatherDurationMax = 400.f
   struct.end
struct.end
```

Read from the key names: in the swamp, clear weather has a weight of 20 and storms a weight of 0, so it never storms there.

### How the entries are organised

| Entries | Inherit | What they are |
|---|---|---|
| `[0]`, named `Empty` | Nothing | The base block: every weather kind, with a full set of keys. |
| `[1]`, named `BaseWeatherHistory` | `[0]` | An empty step that the regions inherit. |
| 35 regions and places, such as `SwampWeatherSelection`, `Region_ChemicalPlant`, `JupiterWeatherSelection` | `[1]` | The everyday weather of a part of the map. |
| Quest weather, such as `PrologueWeatherClearly`, `E03_MQ06_WeatherStormy` | `[0]` | One kind at a weight of `100` and the rest at `0`, with `Priority = 99`: the weather a scene needs. |
| `[2]` named `VortexWeatherSelection`, and `UndergroundWeatherVolume` | Nothing | Written out in full, without inheriting. |

```config keys WeatherSelectionPrototypes
Priority: Read from its name and the values: where areas overlap, the higher number wins. Regions use low numbers and quest weather uses `99`.
<name>: One block per weather kind.
<name>.BlendWeight: Read from its name: this kind's share of the draw. `0` is never.
<name>.BlendWeightIncrease: Read from its name: weight added over time. The base block gives `Emission` `100` and every other kind `0`.
<name>.WeatherDurationMin: The shortest a spell of this kind lasts. The unit is not confirmed.
<name>.WeatherDurationMax: The longest a spell of this kind lasts.
<name>.MaximumRepeatAmount: Read from its name: how many spells of this kind may follow one another. `-1` is used where one kind has the whole weight.
<name>.MaximumCooldownWeatherAmount: Read from its name: how many other spells must pass before this kind may come again. `18` on `Emission` in the base block.
<name>.bAllowInDialogueTransition: Read from its name: whether the weather may change to this kind while a dialogue is running. The base block has `false` on `Emission` and `true` on the others.
EmissionPrototypeSID: Set on one entry, `Emission_E15_MQ02`: a particular emission, from `EmissionPrototypes.cfg`.
```

## Weather chains

```config file WeatherChainPrototypes
The in-between weather used when one kind turns into another.
```

Each entry is one change, named for it: `ClearlyToRainy`, `RainyToEmission`, `FoggyToStormy`. It gives the weather to pass through on the way.

```cfg
ClearlyToRainy : struct.begin {refkey=Empty}
   SID = ClearlyToRainy
   SourceWeather = EWeather::Clearly
   TargetWeather = EWeather::Rainy
   TransitionSteps : struct.begin
      [0] : struct.begin
         WeatherChainWeight = 100
         WeatherChains : struct.begin
            [0] : struct.begin
               WeatherType = EWeather::Cloudy
               WeatherTransitionTimeMultiplier = 1
            struct.end
         struct.end
      struct.end
   struct.end
struct.end
```

Clear weather does not turn straight into rain. It clouds over first. Every change into an emission passes through `CalmBeforeEmission` in the same way.

There are seventeen changes in the file, far fewer than the pairs of weather kinds. What the game does for a pair with no entry is not confirmed.

```config keys WeatherChainPrototypes
SourceWeather: The weather the change starts from.
TargetWeather: The weather it ends in.
TransitionSteps: The ways to get there. Nearly every entry has one.
TransitionSteps[].WeatherChainWeight: Read from its name: this way's share of the draw where there are several.
TransitionSteps[].WeatherChains: The weather passed through, in order.
TransitionSteps[].WeatherChains[].WeatherType: One in-between weather. The shipped chains use `Cloudy`, `CalmBeforeEmission`, `Clearly` and `Stormy`.
TransitionSteps[].WeatherChains[].WeatherTransitionTimeMultiplier: Read from its name: stretches or shortens the blend into this step. `1` everywhere.
```

## The weather tables

```config file WeatherPrototypes/*
Four tables of fog, sky, light and colour values by time of day.
```

Each file holds one entry, named like the file. The entry is a list of **time steps**, `WeatherParams`, and each step is a full set of values for one time of day, given in hours by `Time`. Between two steps the values are presumably blended. The entry ends with `WeatherTransitions`, which names other entries of this folder.

| File | Time steps | `AltitudeCurveIndex` | `WeatherTransitions` names |
|---|---|---|---|
| `Cloudy.cfg` | 6 | `0` | `Cloudy`, `HeavyClouds` |
| `HeavyClouds.cfg` | 15 | `2` | `Emission` |
| `Emission.cfg` | 15 | `0` | `DefaultTest` |
| `DefaultTest.cfg` | 19 | `0` | `DefaultTest` three times, `Emission` |

The four files have the same keys, with one difference: `DefaultTest.cfg` has no `Moon` block in its steps. The values differ throughout, as four different skies must.

The tables below are drawn from `Cloudy.cfg`, so the **Values** column shows that file's six steps and the **Uses** column counts to six.

> [!NOTE]
> The names `Cloudy` and `Emission` here are entry names of this folder. They are not the weather kinds `EWeather::Cloudy` and `EWeather::Emission` that the selection and chain files use, and nothing in the config files ties the two together.

### What these files do not decide

It is natural to open these files to change the look of the game, since they have keys for exposure, film curve and colour grading. Three things are worth knowing first.

- **Nothing else in the config files names these four entries.** They refer only to each other, through `WeatherTransitions`. One of them is called `DefaultTest`. What reads them in the shipped game is not confirmed.
- **The look of the open world is set in the level.** Checked in the 2.1.0 editor: the tone curve, the exposure and the colour grading of the open world are the post-process settings of the weather actor placed in the world map. The sky, fog and sun of each weather kind are driven at run time from weather preset assets under `/Game/light/`. Neither is a config file.
- **Rain indoors is decided by the level too.** Tested in the editor: what counts as "under a roof" comes from rain shadow maps baked into a level. A level without them is rained on everywhere, indoors included, whatever the weather files say.

So a mod that wants a different look for the everyday world should not expect to get it by editing `Film` or `ColorGrading` here.

### An entry

```config keys WeatherPrototypes/Cloudy
@under Cloudy
@depth 1
SID: The entry's name, the same as the file's.
AltitudeCurveIndex: A number, `2` in `HeavyClouds.cfg` and `0` in the other three. What it selects is not confirmed.
WeatherParams: The time steps.
WeatherTransitions: Other entries of this folder that this one may turn into.
```

```config keys WeatherPrototypes/Cloudy
@under Cloudy.WeatherTransitions[]
WeatherPrototypeSID: An entry of this folder.
BlendChance: Read from its name: the chance of this change.
Timer24Normalized: A number from `-1` to `1` in the shipped files. What it measures is not confirmed.
bIsDirectTransition: Read from its name: whether the change is made at once.
```

### Time and fog

Most key names in a time step are the names of Unreal Engine settings of the same kind. The fog keys are those of exponential height fog.

```config keys WeatherPrototypes/Cloudy
@under Cloudy.WeatherParams[]
@only Time, SoundCue, FogDensity, FogHeightFalloff, SecondFogDensity, SecondFogHeightFalloff, FogHeightOffset, FogInscatteringColor, VolumetricFogAlbedo, VolumetricFogEmissive, VolumetricFogExtinctionScale
Time: The time of day this step is for, in hours from `0` to `24`.
SoundCue: Blank in every step of all four files.
FogDensity: How thick the fog is.
FogHeightFalloff: How fast the fog thins with height.
SecondFogDensity: A second fog layer. `0.0` in this file.
FogInscatteringColor: The colour of the fog.
VolumetricFogAlbedo: The colour of volumetric fog, as four numbers from `0` to `255`.
VolumetricFogExtinctionScale: How strongly volumetric fog blocks light.
```

### Exposure, bloom and film

These are the keys that look like the game's colour pipeline. See the three points above.

```config keys WeatherPrototypes/Cloudy
@under Cloudy.WeatherParams[]
@only AutoExposureBias, Bloom, Film
AutoExposureBias: Makes the picture brighter or darker, in stops.
Bloom.BloomIntensity: How strong the glow round bright things is.
Film.FilmSlope: The steepness of the tone curve. This and the four keys after it are Unreal's film tone curve.
Film.FilmToe: The dark end of the tone curve.
Film.FilmShoulder: The bright end of the tone curve.
Film.<name>: Five colour blocks, each with `R`, `G`, `B` and `A`: the white point, the shadow tint and the three channel mixers.
```

### Colour grading

One set of five controls for the whole picture, and the same five again for shadows, midtones and highlights. Each control has four numbers, `X`, `Y`, `Z` and `W`: red, green, blue and overall.

```config keys WeatherPrototypes/Cloudy
@under Cloudy.WeatherParams[].ColorGrading
@depth 2
<name>: The five controls for the whole picture: `ColorSaturation`, `ColorContrast`, `ColorGamma`, `ColorGain` and `ColorOffset`.
Shadows: The same five controls, for the dark parts.
Shadows.ColorCorrectionShadowsMax: Where the dark parts end.
Midtones: The same five controls, for the middle.
Highlights: The same five controls, for the bright parts.
Highlights.ColorCorrectionHighlightsMin: Where the bright parts begin.
```

### Sun, moon and sky light

```config keys WeatherPrototypes/Cloudy
@under Cloudy.WeatherParams[]
@only Sun, Moon, SkyLight, MoonPhase, MoonScale, SunMoonDiskLuminanceMultiplier, CloudLuminanceMultiplier
Sun.Intensity: The brightness of the sun.
Sun.Temperature: The colour of sunlight, in kelvin.
Sun.VolumetricScatteringIntensity: How much the sun lights up fog.
Moon: The same six keys for the moon. `DefaultTest.cfg` has no such block.
SkyLight.Intensity: The brightness of the light from the sky as a whole.
```

### Clouds

```config keys WeatherPrototypes/Cloudy
@under Cloudy.WeatherParams[].Clouds
CloudSpeedXY: The direction the clouds move in.
Color1: One of the two cloud colours.
Color2: The other cloud colour.
CloudSpeed: How fast the clouds move.
GlobalDensity: Read from its name: how much cloud there is overall.
CirrusDensity: The keys starting `Cirrus`, `CiN`, `CN` and `Stratus` shape four layers of cloud. Their exact effect is not confirmed.
VolumetricPhaseG: The keys starting `Volumetric` are about how light scatters inside the clouds.
```

### Atmosphere

The key names are those of Unreal's sky atmosphere.

```config keys WeatherPrototypes/Cloudy
@under Cloudy.WeatherParams[].SkyAtmosphere
<name>: Five colour blocks, each with `R`, `G`, `B` and `A`.
RayleighScatteringScale: How strongly air scatters light: the blue of the sky.
MieScatteringScale: How strongly haze and dust scatter light.
MieAnisotropy: How much haze scatters light forward, toward the viewer looking at the sun.
AerialPespectiveViewDistanceScale: Scales how fast distant things fade into the air. The key is spelled this way in the files.
HeightFogContribution: How much the height fog takes part in the atmosphere.
```

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. None of the six files has comments. What a key does is taken from its name and the shipped values, and from the Unreal Engine setting of the same name where there is one. The three statements under "What these files do not decide" come from our own checks in the 2.1.0 editor and from a search of every config file for the four entry names.
