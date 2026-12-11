---
title: The game's Blueprint functions
description: Every function of the game's own code that a Blueprint can call or implement, by class, with its parameters, what it returns, and GSC's description where there is one.
order: 300
status: draft
updated: 2026-12-11
game: 2.1.0
---

These are the functions GSC's code offers to Blueprints: 1,193 of them on 184 classes. In the Blueprint editor they appear in the node menu under the name shown here (a function's name split into words, unless GSC gave it another), and the pins are its parameters. The engine's own functions are not listed here; the editor's node menu shows them.

How to read a row:

- **Call** is an ordinary function node with execution pins. **Pure** has no execution pins and runs when its result is needed. **Event a Blueprint implements** is a function your Blueprint can override, which the game calls.
- **Static** functions belong to the class itself; call them from any Blueprint without an object. The others need an object of that class as their target.
- A function that **takes a world context** has a hidden pin the Blueprint fills in for you. Called from Python in the editor, that pin is empty: calling such a function from Python crashed the editor for us (`UCppMediator`'s function for the item in the player's hands, during play). Call them from a Blueprint.
- The description is GSC's. Most functions have none; then the name and the parameters are all there is.

## The mediator (`UCppMediator`)

A library of static functions the game's Blueprints use to reach its code: items in the player's hands, AI events, saves, interface and much more.

```kit api UCppMediator
```

## Every game object (`AObj`)

The class behind every object the game simulates: characters, the player, items in the world.

```kit api AObj
```

## The player (`APC`)

The player character.

```kit api APC
```

## Characters (`AAgent`)

NPCs and creatures.

```kit api AAgent
```

## Editor only

Functions of the editor's own modules: usable in editor tools, not in the game.

```kit api AAnomalyPlaceholder,AAnomalySpawnerPlaceholder,UBPEditorFunctionLibrary,UEditorUtilityWorldPartitionBuilder,UEditorUtilsBlueprintLibrary,UElectroAnomalyPlaceholderComponent,UFootstepGenerationSubsystem,UTAToolsFunctionLibrary,UTextToolFunctionLibrary,UUITextureValidationFunctionLibrary
```

## Upscalers and frame generation

The settings objects of the game's upscaling, frame generation and latency options.

```kit api UGSCReXFrameGenerationSubsystem,UGSCReXFrameGenerationUserSettings,UGSCReXLowLatencySubsystem,UGSCReXLowLatencyUserSettings,UGSCReXSuperResolutionSubsystem,UGSCReXSuperResolutionUserSettings
```

## Anomalies and world effects

Anomalies, emissions, gas, scanners and the other things that act on the world.

```kit api AAnomaly,AAnomalyBlastInstance,AAnomalyBlastVolume,ACNPPArchAnomalyBase,AChemicalAnomaly,AClassicFireAnomaly,AEMPArea,AElectroAnomaly,AExpulsionAnomaly,AFaradayAnomaly,AFireBreathArchiAnomaly,AFogActor,AGameplayGas,ALavaLampAnomaly,AMistAnomaly,APhantomObject,APoltergeist,AQuicksilverAnomaly,ARatSwarm,ASIRCAAAnomaly,ASpatialBubbleLampFog,AStrandGenerator,ATelekineticShield,ATeleport,ATopazScanner,AVolumeForEffects,AWeatherController,UCentrifugeComponent,UStasisTarget,UTopazScannerComponent,UWaterContactController
```

## Interactive objects

Things the player uses: doors, code locks, ladders, beds, stashes, containers, lamps, valves.

```kit api ABedView,ACodelock,ADestructibleObject,ADestructibleWindow,ADoorView,AHoldCodelock,AInteractableItemContainer,AInteractableMonitorSection,AInteractableObject,AInteractableStunVolume,APlayerStash,AProjector,AVerticalLadder,UAimAssistInteractableComponent,UAnimInstanceValve,UBaseInteractableAction,UCodeComponent,UHoldComponent,UInteractPaintInterface,UInteractableComponent,UInteractableObjectTimerComponent,UInteractableVersionComponent,UInteractionComponent,UItemGiveComponent,UItemUsageComponent,ULadderComponent,ULightBulbComponent,USingleClickComponent
```

## Interface

Widgets and screens.

```kit api UAbstractProgressBar,UAttachSelectorView,UChangeWidgetSwitcher,UCheckBoxWidget,UDialogueFastAnswer,UFastDialogueView,UFinalCreditsWithVideo,UGuitarChordView,UIdleScreenView,UImageWidget,UItemCompareWidget,UItemSelectorView,UItemSelectorWeaponSlot,ULocalizedImage,UMenuMainBackgroundVideo,UModifiableRichText,UModioEmailAuthPopup,UModioFilteredModListView,UModioSearchField,UPDAView,UPlatformSwitcherBase,UPlayVideoWidget,UQuestInfoSettings,USettingElement,USettingsElementPercent,USplineLineWidget,UStatPanel,UTextWidget,UUpdatePopupNavDots,UUpdatePopupTab,UUpdatePopupTabTag,UUpgradeMenuWidget,UUpgradeSection,UViewBase
```

## Quests, dialogs and factions

Quest data, dialogs, faction wars and signals.

```kit api AQuestVFXActor,UDialogAssetReferenceSubsystem,UDialogFunctionLibrary,UDialogRuntimeData,UFactionWarManagementSubsystem,UPresentationSubsystem,UQuestAssetLabel,UQuestBindingFunctionLibrary,UQuestInfoFunctionLibrary,UQuestLabelFunctionLibrary,USignalProcessingSubsystem,USignalSenderComponent
```

## Components, libraries and the rest

Everything else: components that characters and objects carry, function libraries, subsystems and events.

```kit api AEncounterNPCSpawner,AFaustBossfightController,AFaustInductor,AInitLevelGameMode,AModelCharacter,AScriptedNavModifierVolume,AStalker2GameMode,AStrelokBossfightController,AWorldMapScene,UAICooldownManipComponent,UAISwarmComponent,UAbilityEventData,UActionBlockerConditionBase,UAgentBehaviourEventData,UAnimInstancePlayer,UAnimNotify_RetargetedAkEvent,UAnimationUtilitiesBPFunctionLibrary,UApplyEffectComponent,UBloodsuckerInvisibilityComponent,UBossInterface,UCameraModifier_AbilityCamModifier,UDeadBody,UDealDamageComponent,UExplosionComponent,UFaustBossComponent,UFileObjPrototypesEditor,UForceFeedbackSphereComponent,UForceFeedbackSubsystem,UGSCAblityBlueprintFunctions,UGSCBPFunctionLibrary,UGSCExtendedGesturesUtils,UGSCGameplayEventData,UGSCNavModifierComponent,UGSCVFXBlueprintFunctionLibrary,UGameplayEventForwarder,UGameplayEventListener,UGeigerCounterComponent,UGlobal,UGuidActorComponent,UGuidInterface,UHittableComponent,UHumanDefaultAnimCollection,UImpulseComponent,UInputDamageModifierComponent,UModWorldSubsystem,UPhotomodeBlueprintFunctionLibrary,UPhysible,UPlayerDefaultAnimCollection,UPlayerEffectsSFXComponent,UPoseSearchLocomotionCharacterMovementComponent,UPossessedObjectEventData,USentinelHelper,UShootingWeaponComponent,UStalker2CheatManager,UStrelokBossComponent,USummonAbilityEventData,USummonStateComponent,UVictoryBPFunctionLibrary,UWildlifeBehaviourInterface
```

## Where this page comes from

Every function a Blueprint can see in the Zone Kit at game version 2.1.0. The console commands among them are on [Console Commands](/console). The note about Python and the world context is our own testing.
