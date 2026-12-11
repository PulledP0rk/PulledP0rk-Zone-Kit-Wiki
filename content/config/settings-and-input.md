---
title: Settings, input and saves
description: The files around the game instead of in it. The default settings of each platform, input contexts and keyboard layouts, save and loading rules, and a few lists the engine needs at start.
order: 35
status: draft
updated: 2026-12-08
game: 2.1.0
---

The files on this page do not describe anything in the Zone. They set up the program: what the options menu shows on a fresh install, which keys do what in which screen, how many saves are kept, and which assets are loaded before the first frame.

- **Settings:** seven `SettingsVariables...` files, one per platform.
- **Input:** the input contexts, the hold times of gamepad buttons, and two alternative keyboard layouts.
- **Saves and loading:** four small files of limits and timings.
- **Engine lists:** camera overlays, water materials, the asset library, hidden levels and the animation budget.

Game-wide gameplay numbers are not here. They are in `CoreVariables.cfg`, on [Core variables and difficulty](/config/core-variables).

## Default settings per platform

```config file SettingsVariables*
The settings a fresh install starts with. One file per platform, all with the same layout.
```

Every entry of the options menu has a line in these files, and so do a number of things the menu never shows. The values are the defaults. Read from what is shipped (`UserDoneFirstSetup = false`, `UserAcceptedEULA = false`), a file describes a game that has never been started, not what a player chose.

The format is unusual. Most of a file is loose `Key = Value` lines that stand in no block at all, followed by a handful of blocks for the things that have parts.

```cfg
bAimAssistEnabled = true
MouseSensitivityCoef = 0.2525
FieldOfView = 90.0
UpscalingMethod = EPerformanceBoostUpscalingMethod::TSR

DeadZoneSettings : struct.begin
   LeftThumbstick : struct.begin
      LowerThreshold = 0.2
      UpperThreshold = 1.0
      Type = EDeadZoneType::Radial
   struct.end
struct.end
```

Which file a build reads is decided by the platform it was built for. Read from the names: `Win64` is the Windows game, `WinGDK` the Microsoft Store build, `PS5Base` and `PS5Pro` the two PlayStation 5 models, and `XSS` and `XSX` the Xbox Series S and X. `Win64` and `WinGDK` are the same file, byte for byte. `PC` lacks about twenty keys those two have, so it reads as an older file kept alongside them.

The tables below list each key once for all seven files. A note says so when a key is missing from some of them. The last part of this section sets the files side by side.

### Controls

```config keys SettingsVariables*
@only bAimAssistEnabled, AimAssistPresetType, bAimAssistPresetTypeHasUserChanged, MotionAimAssist, MotionSensorAimAssistParity, MotionSensitivityCoef, MotionSensitivityCoefXAxis, MotionSensitivityCoefYAxis, InvertMotionXAxis, InvertMotionYAxis, bMotionGesturesEnabled, MotionAccelerationCurve, MouseSensitivityCoef, GamepadSensitivityCoef, AimMouseSensitivityCoef, AimGamepadSensitivityCoef, MoveSensitivityCurve, LookSensitivityCurve, GamepadInvertXAxis, GamepadInvertYAxis, InvertMouseXAxis, InvertMouseYAxis, CrouchInputType, SprintInputType, WalkInputType, HoldBreathInputType, AimInputType, ItemSelectorInputType, AttachSelectorInputType, LeanInputType, LadderSprintInputType, UseAutoLean, UserSettingsAdvanceVibration, AdaptiveTriggersIntensity, AdaptiveTriggers, AllowedInputDevices
AimAssistPresetType: Which of the aim assist presets below is in use.
MotionAimAssist: Aiming by moving the gamepad itself.
MoveSensitivityCurve: Which stick curve is used for moving. The curves behind the names are listed in `CoreVariables.cfg`.
LookSensitivityCurve: Which stick curve is used for looking.
MotionAccelerationCurve: Which acceleration curve motion aiming uses.
CrouchInputType: The nine `...InputType` keys say, for one action each, whether the button is held, toggled, or both.
```

### Aim assist presets

Four named presets, each a set of four strengths and a block of snapping options. `AimAssistPresetType` above picks one.

This table is drawn from the Windows file alone, where the four presets are written out one by one.

```config keys SettingsVariablesWin64
@only DefaultAimAssistPreset, FocusingAimAssistPreset, FullAimAssistPreset, CustomAimAssistPreset
DefaultAimAssistPreset.AimAssistStickinessModifier: The four `...Modifier` keys are the strength of four parts of aim assist. Read from the names: slowing the view on a target, pulling toward it, snapping to it, and following it. The presets differ in which of them are `0.0`.
DefaultAimAssistPreset.AimAssistSettings.SnappingTime: The shipped number is the largest a decimal can hold, which amounts to no limit.
```

### Stick curves, dead zones and the other blocks

```config keys SettingsVariables*
@only MoveSensitivityCurveKeys, LookSensitivityCurveKeys, DeadZoneSettings, DeadZoneSettings_Dualsense, AimAssistSettings, AvailableMainMenuVideoIndexes
MoveSensitivityCurveKeys: Read from the names: the points of the player's own stick curve for moving, for when the curve setting is `Custom`. As shipped it is a straight line through three points.
LookSensitivityCurveKeys: The same for looking.
DeadZoneSettings: For each stick and trigger, the part of its travel that is ignored. `LowerThreshold` is where input starts to count and `UpperThreshold` where it counts as full.
DeadZoneSettings_Dualsense: Read from its name: the same for a PlayStation controller. Only the three Windows files have it.
AimAssistSettings: A block of snapping options that stands by itself, with the same keys as the one inside each preset.
AvailableMainMenuVideoIndexes: An empty block in every file.
```

### Interface and gameplay

```config keys SettingsVariables*
@only bAutoSave, ShowTutorials, Subtitles, SubtitlesSize, ShowNameInSubtitles, BackgroundOpacitySubtitles, BackgroundOpacityHUD, ShowHUD, ShowThreatIndicator, ShowHitIndicator, ShowHPBar, ShowCrosshair, ShowQuestNotification, ShowCompass, ShowAmmoCounter, ShowSystemNotification, ShowQuickSlots, CrosshairColor, ShowInteractDots, ShowWhatsNew, VitalsVisibility, CrosshairVisibility, QuestNotificationVisibility, CompassVisibility, AmmoCounterVisibility, QuickSlotsVisibility, CrosshairType, TwelveHourFormat, ColorBlindness, InteractPaint, ALifeGuides, SelectedAudioLanguage, SelectedTextLanguage, MainMenuThemeMode
VitalsVisibility: The six `...Visibility` keys offer three states where the `Show...` switches above them offer two. The older `PC` file and the PlayStation files do not have them.
MainMenuThemeMode: Which background the main menu plays.
```

### Sound

```config keys SettingsVariables*
@only MuteAllVolume, MainVolume, DialogueVolume, EffectsVolume, MusicVolume, TurnOnCombatMusic, EnableStreamerMode, VoiceModulatorsAffectPlayer, PanningRule, XboxPanningRule, ForceMono, AudioOutputDeviceId, AudioOutputDeviceEffect, XboxAudioOutputDeviceEffect, UseControllerSpeaker, HazardsSoundGroup, RadioSoundGroup, DiegeticSoundGroup, InterfaceSoundGroup, InteractiveObjectsSoundGroup, EnableCriticalHitSound, EnableAnomalyDetectorSound
MainVolume: All four volumes ship at `100.0`.
EnableStreamerMode: Read from its name and from `DisableCopyrightedMusicRTPCParameter` in the asset library below: leaves out licensed music.
UseControllerSpeaker: What the speaker in a gamepad plays. The five `...SoundGroup` keys set one group of sounds each to `Off`, `Mix` or `Solo`.
```

### Picture

```config keys SettingsVariables*
@only WindowMode, ResolutionX, ResolutionY, SelectedGPUIndex, SelectedMonitorIndex, AspectRatio, bUseLetterbox, SafeZoneOffset, SafeZoneOffsetX, SafeZoneOffsetY, UseVSync, FrameRateLimit, FieldOfView, ScreenshotFieldOfView, OverallQuality, RenderingResolution, UpscalingMethod, UpscalingQuality, TemporalScaling, DLSSFGMode, FFXFIMode, RayReconstruction, ReflexMode, AsyncCompute, Sharpness, DLSSSharpness, FSRSharpness, MotionBlurScale, AmbientOcclusion, LightShaftsQuality, Gamma, Contrast, Brightness, SaturationFactor, LuminanceFactorR, LuminanceFactorG, LuminanceFactorB
FieldOfView: In degrees.
OverallQuality: The quality preset, by number. Windows ships `3`; the consoles use their own numbers.
RenderingResolution: A percentage. The 3D view is drawn at this share of the output resolution and then upscaled. Every file ships `66.67`.
UpscalingMethod: The upscaler that brings the picture back to full size.
FrameRateLimit: Ships as `0`. Read from the value: no limit.
LuminanceFactorR: The three `LuminanceFactor...` keys are the standard weights for turning a colour into its brightness.
```

### HDR, and the picture on consoles

Each console family has a second set of picture values under its own prefix. A file carries the set of its own family: the PlayStation files have `PS5...`, the Xbox files `XBOX...`, and the Windows files also have `XBOX...`.

```config keys SettingsVariables*
@only bUseHDR, HDRBrightness, HDRContrast, HDRMaxLuminance, HDRMinLuminance, HDRUI, HDRScheme, HDRSaturationFactor, HDRLuminanceFactorR, HDRLuminanceFactorG, HDRLuminanceFactorB, XBOXContrast, XBOXHDRContrast, XBOXHDRScheme, XBOXHDRSchemeHDR, XBOXHDRGamma, XBOXHDRBrightness, XBOXHDRNormalBrightness, XBOXHDRUI, PS5Contrast, PS5HDRContrast, PS5HDRScheme, PS5HDRSchemeHDR, PS5HDRGamma, PS5HDRBrightness, PS5HDRNormalBrightness, PS5HDRUI
HDRMaxLuminance: Ships as `1000`. Read from the value: nits.
```

### A-Life streaming distance

How far from the player the simulated world becomes real, per platform. This is the setting GSC's comments in `CoreVariables.cfg` call "A-Life NPC streaming distance = distance from the player at which A-Life NPCs switch between online and offline". The same comments say `CoreVariables.cfg` can replace these per-platform values on every platform at once; see [A-Life and the size of the live world](/config/core-variables#a-life-and-the-size-of-the-live-world).

```config keys SettingsVariables*
@only ALifeStreamingDistancePreset, ALifeStreamingDistanceAvailablePresetMask, ALifeStreamingDistanceDynamicRangeMax, ALifeStreamingDistanceDynamicRangeSubsteps, ALifeStreamingDistanceDynamicRangeShrinkThresholdMB, ALifeStreamingDistanceDynamicRangeGrowthThresholdMB
ALifeStreamingDistancePreset: The preset in use. Every file ships `Recommended`.
ALifeStreamingDistanceAvailablePresetMask: Which presets the platform offers. Read from the values: one bit per preset. Windows ships `31`, which is all five; PS5 Pro and Xbox Series X ship `15`; PS5 and Xbox Series S ship `3`.
ALifeStreamingDistanceDynamicRangeMax: The farthest the `Dynamic` preset may reach, in metres: `200` on Windows, `150` on PS5 Pro and Xbox Series X, `125` on PS5 and Xbox Series S.
```

### First run, versions and developer switches

Things the game remembers about the install, and a few switches for GSC's own tools.

```config keys SettingsVariables*
@only UserAcceptedEULA, LastEULAVersionUserAccepted, LastSeenEulaVersion, LastSeenEulaVersionPS5, UserDoneFirstSetup, UserSeenModMixingWarning, SeenDLCs, WasDLCShown, SeenVersion, BrightnessNewSeen, ContrastNewSeen, SaturationNewSeen, GammaNewSeen, HDRMinLuminanceNewSeen, HDRMaxLuminanceNewSeen, HDRBrightnessNewSeen, HDRUINewSeen, SettingsResetWarningShown, SendAnalyticsAllowed, DisplayBrokenGameDataPopups, TriggerBrokenGameDataEnsures, HideBrokenGameDataPopupsOnStart, IgnoreBrokenGameDataDefaultPrototypes, UnkillablePlayer, ESettingCategoryType::Input, ESettingCategoryType::Display, ESettingCategoryType::UI, ESettingCategoryType::Graphics
UserSeenModMixingWarning: Read from its name: whether the warning about combining mods has been shown.
BrightnessNewSeen: The eight `...NewSeen` keys mark menu entries the player has already been shown as new.
DisplayBrokenGameDataPopups: The four `...BrokenGameData...` keys are about errors in config files. Read from the names: whether the game shows a window for one, and whether errors in default entries are passed over. They matter to a mod author, because a broken patch is exactly such an error; we have not tried changing them.
UnkillablePlayer: `true` in every file. It stands among the developer switches. We have not tested whether the shipped game reads it.
```

The last four lines of that table have a key that is written like an enum value, each with a number. What the numbers count is not confirmed.

### Where the platforms differ

The three Windows files first. `Win64` and `WinGDK` are identical, so every row here is a difference of `PC`.

```config compare SettingsVariablesPC, SettingsVariablesWin64, SettingsVariablesWinGDK
```

Then the four consoles.

```config compare SettingsVariablesPS5Base, SettingsVariablesPS5Pro, SettingsVariablesXSS, SettingsVariablesXSX
```

## Input

Three files, at three levels. A **context** says which set of bindings is live. The **constants** say how long a button must be held. A **layout preset** moves keys for a keyboard that is not QWERTY.

### Input contexts

```config file InputMappingContextPrototypes
Every input context: the screen or state it belongs to, the Unreal asset that holds its bindings, and its priority.
```

The bindings themselves are not in a config file. They are in Unreal assets called input mapping contexts, one per screen or state: exploring, the inventory, a dialog, a ladder. Each entry here ties one of the game's contexts to its asset and says how it behaves when it takes over from another.

```config keys InputMappingContextPrototypes
MappingId: The screen or state this context belongs to.
AssetPath: The Unreal asset with the bindings.
Priority: Which context wins when several are live. `Exclusive` is used by most screens.
IgnorePreviousPressedKeysOnCapture: Read from its name: keys already held when the context takes over are ignored.
IgnorePreviousPressedKeysOnRemove: Read from its name: the same for the moment the context is removed.
```

### Hold times

```config file InputManagerConstants
For each kind of controller, how long a button must be held before it counts as a hold.
```

```config keys InputManagerConstants
Keyboard: The block for keyboard and mouse. It holds one empty entry: no key has a hold time.
Dualshock4: The block for a gamepad.
Dualshock4.ControllerType: The kind of controller the block is for.
Dualshock4.Actions: One entry per button.
Dualshock4.Actions[].ActionName: The button.
Dualshock4.Actions[].TimeThresholdHold: Seconds. `0.5` for most buttons and `0.1` for a click of the left stick.
```

### Keyboard layouts

```config file KeyboardLayoutPresets/*
The keys that move on an AZERTY and on a QWERTZ keyboard.
```

The default bindings assume a QWERTY keyboard. On a French or German keyboard some of those letters sit somewhere else, so these two files list, per input context, each action whose key has to change.

```cfg
PlayerMappings : struct.begin
   Exploration : struct.begin
      [0] : struct.begin
         PlayerMappableOption = LeanLeft
         InputActionSID = IA_LeanLeft
         Key = Y
         OldKey = Z
      struct.end
   struct.end
struct.end
```

On a German keyboard Y and Z have swapped places, so leaning left moves from Z to Y and stays under the same finger.

Both files have one block, `PlayerMappings`, with one list per context. A context nothing changes in is left blank.

```config keys KeyboardLayoutPresets/*
@depth 2
```

Every list holds entries of the same shape. The table shows it for the `Exploration` list.

```config keys KeyboardLayoutPresets/*
@under PlayerMappings.Exploration
bIsPlayerMappable: Whether the player can rebind the action in the menu.
PlayerMappableOption: The name of the action in the controls menu.
InputActionSID: The input action.
Key: The key on this layout.
OldKey: The key of the default layout that it replaces.
Triggers: When the action fires: on press, while held, on release, and so on.
Modifiers: Changes made to the input before it is used.
```

## Camera overlays

```config file CameraManagerConstants
Which material is drawn over the picture for each full-screen effect: blood, radiation, rain, burning and the rest.
```

One block, `FlagToMaterial`, with one entry per effect: a flag and the material that goes with it. Read from the key names, something that wants an overlay asks for the flag and this table supplies the material. The effects are on [Effects and damage](/config/effects).

```config keys CameraManagerConstants
FlagToMaterial[].FlagValue: The effect.
FlagToMaterial[].MaterialObjectPath: The post-process material drawn for it.
```

## Saves

Four files. All of them are a single block named `DefaultConfig`, and GSC commented most of their keys.

### Save limits and folders

```config file SaveLoadVariables
Where saves are written, how many of each kind are kept, and which kinds count as manual, automatic or quick.
```

```config keys SaveLoadVariables
DefaultConfig.SaveGamesPath: GSC's comment in the file: "Path to game saves (parent folder for all saves - meta data, game data and save screenshots)".
DefaultConfig.SaveDataPath: GSC's comment in the file: "Path to game data".
DefaultConfig.ThumbnailsPath: GSC's comment in the file: "Path to thumbnails".
DefaultConfig.CampaignsSaveName: GSC's comment in the file: "Name of the meta data save file".
DefaultConfig.CampaignsLimit: GSC's comment in the file: "Maximum amount of campaigns. 0 is infinity".
DefaultConfig.SavesLimit: GSC's comment in the file: "Maximum amount of saves per type per campaign. 0 is infinity". One line per kind of save.
DefaultConfig.ThumbnailWidth: GSC's comment in the file: "Width of a saved thumbnail".
DefaultConfig.ThumbnailHeight: GSC's comment in the file: "Height of a saved thumbnail".
DefaultConfig.LoadingStepsProgress: GSC's comment in the file: "Loading progress values (from 0.f to 1.f) for loading steps". How far the loading bar has moved at each step.
DefaultConfig.SaveThreatBlockRadius: Read from its name: a threat within this distance blocks saving. `3000` is 30 metres.
DefaultConfig.SaveTypeCategories: Which kinds of save belong to each of three groups: manual, automatic and quick.
```

A difficulty can narrow all of this: it lists the kinds of save it allows, and may cap each group. See [DifficultyPrototypes.cfg](/config/core-variables#saves-title-and-the-rest).

### Automatic and quick saves

```config file AutoSaveVariables
How often the game saves by itself.
```

```config keys AutoSaveVariables
DefaultConfig.AutoSaveIntervalTime: GSC's comment in the file: "Time interval between auto saves (in seconds). Has to be > 0 for timed autosaves to work."
DefaultConfig.AutoSaveOnFailRetryIntervalTime: Read from its name: seconds until a failed automatic save is tried again.
```

```config file QuickSaveVariables
How long a quick save keeps overwriting the same slot.
```

```config keys QuickSaveVariables
DefaultConfig.QuickSaveOverwriteTime: GSC's comment in the file: "Amount of seconds, during which we will continue to rewrite the same quick save slot instead of creating a new one".
```

### The loading bar

```config file GameLoadingVariables
How far the loading bar has moved at each step of loading a game.
```

The same eight steps as `LoadingStepsProgress` in `SaveLoadVariables.cfg`, with the same numbers.

```config keys GameLoadingVariables
DefaultConfig.LoadingStepsProgress: GSC's comment in the file: "Loading progress values (from 0.f to 1.f) for loading steps".
```

## Water in the rain

```config file WaterVariables
Pairs of water materials: the normal one, and the one that replaces it while it rains.
```

```config keys WaterVariables
RainyWaterMaterials[].RegularWater: Read from the names: the material a body of water has in dry weather.
RainyWaterMaterials[].RainyWater: The material it is given while it rains.
```

## The asset library

```config file AssetLibrary
Assets the code refers to by a short name: blueprints, widgets, meshes, curves and sound parameters.
```

Two blocks. Read from their names, `SyncLoadAtStart` is loaded in full before the game starts and `LoadOnDemand` when something first asks for it. Inside each block the assets are grouped by type, and every line gives an asset a name the code can ask for.

Many of the same assets are also named in `CoreVariables.cfg`. We do not know which of the two the code reads for any given asset.

```config keys AssetLibrary
@depth 2
```

The full list of the first block:

```config keys AssetLibrary
@under SyncLoadAtStart
```

And of the second:

```config keys AssetLibrary
@under LoadOnDemand
AKRtpc: Wwise parameters. The first five are the four volumes and the mute switch.
AkAudioEvent: Three events that switch the sound mastering between the `Full`, `Medium` and `Narrow` output settings.
```

## Hidden levels

```config file LevelStreamingPrototypes
For a world, the sub-levels that start out hidden.
```

```config keys LevelStreamingPrototypes
SID: The world. The one real entry is `WorldMap`.
HiddenLevels: Read from its name: sub-levels that start out hidden. The two shipped names read as belonging to a quest.
```

## The animation budget

```config file AnimationBudgetPrototypes
How much time per frame may be spent animating characters, and how the game cuts corners when that is not enough.
```

Animating every character every frame costs more than a frame has. These presets set a budget in milliseconds and the order in which quality is given up: characters far away or off screen are updated less often and filled in between updates.

The first block is the default and carries every key. The other four are the cutscene preset and three quality levels, and each writes only what it changes. They inherit the first block by position, `{refkey=[0]}`, not by name.

GSC wrote the allowed range above almost every key, which makes this one of the few files where the limits are stated.

```config keys AnimationBudgetPrototypes
SID: The preset's name: `Default`, `Cutscene`, `LowBudget`, `MidBudget` or `HighBudget`.
BudgetInMs: The time per frame, in milliseconds. GSC's comment in the file: "Values > 0.1".
MinQuality: GSC's comment in the file: "Values [0.0, 1.0]".
MaxTickRate: GSC's comment in the file: "Values >= 1".
WorkUnitSmoothingSpeed: GSC's comment in the file: "Values > 0.1".
AlwaysTickFalloffAggression: GSC's comment in the file: "Values [0.1, 0.9]".
InterpolationFalloffAggression: GSC's comment in the file: "Values [0.1, 0.9]".
InterpolationMaxRate: GSC's comment in the file: "Values > 1".
MaxInterpolatedComponents: GSC's comment in the file: "Values >= 0".
InterpolationTickMultiplier: GSC's comment in the file: "Values [0.1, 0.9]".
InitialEstimatedWorkUnitTimeMs: GSC's comment in the file: "Values > 0.0".
MaxTickedOffsreenComponents: Read from its name: how many characters out of view are still animated. GSC's comment in the file: "Values >= 1". The key really is spelled this way.
StateChangeThrottleInFrames: GSC's comment in the file: "Values [1, 128]".
BudgetFactorBeforeReducedWork: GSC's comment in the file: "Values > 1".
BudgetFactorBeforeReducedWorkEpsilon: GSC's comment in the file: "Values > 0.0".
BudgetPressureSmoothingSpeed: GSC's comment in the file: "Values > 0.0".
ReducedWorkThrottleMinInFrames: GSC's comment in the file: "Values [1, 255]".
ReducedWorkThrottleMaxInFrames: GSC's comment in the file: "Values [1, 255]".
BudgetFactorBeforeAggressiveReducedWork: GSC's comment in the file: "Values > 1".
ReducedWorkThrottleMaxPerFrame: GSC's comment in the file: "Values [1, 255]".
BudgetPressureBeforeEmergencyReducedWork: GSC's comment in the file: "Values > 0.0".
AutoCalculatedSignificanceMaxDistance: GSC's comment in the file: "Values > 1".
CalculateSignificanceMethod: GSC's comment in the file: "based on distance - ECalculateSignificance::Default or based on screen size and fov - ECalculateSignificance::ScreenSize".
```

The key names are those of Unreal Engine's Animation Budget Allocator, so Epic's documentation of that plugin describes what each one does.

## Where this page comes from

The keys, their types and the values are counted from the 2.1.0 config files, and the enum values are those the 2.1.0 game accepts. What a key does is taken from GSC's comments in the files where there is one (marked as such), from the shipped values, and from the key's name. Where a note only describes the shipped values, or says it is read from the name, it is because we have not confirmed what the key does in the game.

Nothing on this page was tested by changing it. The one figure that matches our own measurements is `RenderingResolution`: we have seen the editor draw the 3D view at about two thirds of the window and upscale it.
