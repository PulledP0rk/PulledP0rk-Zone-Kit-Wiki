---
title: HUD widgets
description: Every widget of the in-game HUD: crosshairs, ammo counter, compass, quick slots, stat panel, threat indicator, hints, interaction prompts, notifications and the screens laid over play.
order: 10
status: draft
updated: 2026-12-09
game: 2.1.0
---

The widgets drawn over play: what the player sees without opening a menu. Each sheet below is one Widget Blueprint: the native class it extends, the variables and functions it adds, and its widget tree with every widget, what it shows and where it sits in its panel.

Most of these build on a native class of the game (`/Script/Stalker2`): the C++ class decides when the widget shows and what data it gets; the Blueprint lays it out and animates it.

48 Blueprints are on this page, all under `/Game/GameLite/FPS_Game/UIRemaster`. How to read a sheet is on [Blueprints and Editor](/blueprints#how-to-read-a-sheet).

## Side by side

```kit blueprints here
```

## Fade

### W_FadeoutScreen

```kit blueprint W_FadeoutScreen
```

## HUD

### W_Background

```kit blueprint W_Background
```

### W_FireType

```kit blueprint W_FireType
```

### W_GameHUD

```kit blueprint W_GameHUD
```

## HUD/AmmoCounter

### W_AmmoPanel

```kit blueprint W_AmmoPanel
```

### W_InventoryAmmoType

```kit blueprint W_InventoryAmmoType
```

### W_ItemSelectorAmmoType

```kit blueprint W_ItemSelectorAmmoType
```

### W_PanelAmmoType

```kit blueprint W_PanelAmmoType
```

## HUD/Compass

### W_Compass

```kit blueprint W_Compass
```

### W_CompassMarker

```kit blueprint W_CompassMarker
```

## HUD/Crosshair

### W_Crosshair

```kit blueprint W_Crosshair
```

### W_CrosshairArc

```kit blueprint W_CrosshairArc
```

### W_CrosshairCirle

```kit blueprint W_CrosshairCirle
```

### W_CrosshairCross

```kit blueprint W_CrosshairCross
```

### W_CrosshairPoint

```kit blueprint W_CrosshairPoint
```

## HUD/DeathScreen

### W_DeathCounter

```kit blueprint W_DeathCounter
```

### W_DeathScreen

```kit blueprint W_DeathScreen
```

## HUD/HUDContextualHints

### HUDContextualLegend

```kit blueprint HUDContextualLegend
```

## HUD/HUDContextualHints/ContextualWidgets

### DropBodyHint

```kit blueprint DropBodyHint
```

### GuitarPCAHint

```kit blueprint GuitarPCAHint
```

## HUD/HintPanel

### W_HUDHintPanel

```kit blueprint W_HUDHintPanel
```

## HUD/Photomode

### W_ScreenshotModeButton

```kit blueprint W_ScreenshotModeButton
```

## HUD/QuickPanel

### W_QuickPanelHUD

```kit blueprint W_QuickPanelHUD
```

### W_QuickPanel_Inventory

```kit blueprint W_QuickPanel_Inventory
```

### W_QuickSlotHUD

```kit blueprint W_QuickSlotHUD
```

### W_QuickSlotInvetory

```kit blueprint W_QuickSlotInvetory
```

## HUD/StatPanel

### W_StatBarSlot

```kit blueprint W_StatBarSlot
```

### W_StatPanel

```kit blueprint W_StatPanel
```

### W_StatSlot

```kit blueprint W_StatSlot
```

### W_StatSlotBleeding

```kit blueprint W_StatSlotBleeding
```

### W_UpdatedStatPanel

```kit blueprint W_UpdatedStatPanel
```

## HUD/SystemNotification

### W_SystemNotification

```kit blueprint W_SystemNotification
```

### W_SystemNotificationItem

```kit blueprint W_SystemNotificationItem
```

## HUD/ThreatIndicator

### W_ThreatIndicator

```kit blueprint W_ThreatIndicator
```

### W_ThreatPointer

```kit blueprint W_ThreatPointer
```

## Sleep

### W_SleepView

```kit blueprint W_SleepView
```

## View/Binoculars

### W_BinocularsBorderWidget

```kit blueprint W_BinocularsBorderWidget
```

### W_BinocularsView

```kit blueprint W_BinocularsView
```

## View/Interact

### W_InteractView

```kit blueprint W_InteractView
```

### W_InteractViewDots

```kit blueprint W_InteractViewDots
```

## View/Notification

### W_HUDNotification

```kit blueprint W_HUDNotification
```

### W_QuestNotificationHeader

```kit blueprint W_QuestNotificationHeader
```

### W_QuestTaskNotificationIcon

```kit blueprint W_QuestTaskNotificationIcon
```

### W_Slot_Notification

```kit blueprint W_Slot_Notification
```

### W_Task_Slot_Notification

```kit blueprint W_Task_Slot_Notification
```

## WaterElement

### W_UserWaterElement

```kit blueprint W_UserWaterElement
```

### W_UserWaterElementText

```kit blueprint W_UserWaterElementText
```

### W_WaterElement

```kit blueprint W_WaterElement
```

## Where this page comes from

```kit source
```
