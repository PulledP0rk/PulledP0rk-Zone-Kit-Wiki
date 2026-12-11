---
title: Styles, fonts and UI data
description: The data the interface reads: every UI data table (fonts and text styles, colours, input icons, marker icons), fonts and font faces, brushes, widget styles, sprites, and the settings assets of the map, markers, menus, ammo counter and upgrade screen.
order: 100
status: draft
updated: 2026-12-09
game: 2.1.0
---

Widgets do not hard-code most of their look. Text styles, colours, the icons of keys and buttons, the map's marker pictures and many settings live in data tables and data assets that the widgets read. Change one of these and every widget that reads it changes with it. This page holds every one of them in full.

## The UI data tables

Most are in `/Game/GameLite/FPS_Game/UIRemaster/StyleManager`. Three kinds of row recur:

- **`RichTextStyleRow`** is a text style of a rich text block: the font, its size and typeface, colour and shadow. A rich text block names a table of these, and the text picks a style by row name with `<RowName>text</>`.
- **`RichImageRow`** is a picture a rich text block can put in a line of text, as `<img id="RowName"/>`.
- **`HintsInputDataTable`** rows give the picture of each key or button in the hints, one table for each input scheme.

```kit tables GameLite/FPS_Game
```

### DT_MarkerIcons

```kit table DT_MarkerIcons
```

### DT_ContextualLegendRichWidgets

```kit table DT_ContextualLegendRichWidgets
```

### BinocularsFontsDT

```kit table BinocularsFontsDT
```

### ColourStailDataTable

```kit table ColourStailDataTable
```

### DT_InventoryFonts

```kit table DT_InventoryFonts
```

### DT_PDAStatsFonts

```kit table DT_PDAStatsFonts
```

### DT_QuestColorPresets

```kit table DT_QuestColorPresets
```

### DT_SettingsSafeZone

```kit table DT_SettingsSafeZone
```

### DT_SkipFontStyles

```kit table DT_SkipFontStyles
```

### DT_TutorialsFonts

```kit table DT_TutorialsFonts
```

### DT_UpgradesFontStyle

```kit table DT_UpgradesFontStyle
```

### DefaultFontDT

```kit table DefaultFontDT
```

### EULAFontDataTable

```kit table EULAFontDataTable
```

### FactionIconsDataTable

```kit table FactionIconsDataTable
```

### FontDataTable

```kit table FontDataTable
```

### HUDContextualLegendStyle

```kit table HUDContextualLegendStyle
```

### InputIconTable

```kit table InputIconTable
```

### PCAlternativeDisabledInputIconsDataTable

```kit table PCAlternativeDisabledInputIconsDataTable
```

### PCAlternativeInputIconsDataTable

```kit table PCAlternativeInputIconsDataTable
```

### PCDefaultInputIconsDataTable

```kit table PCDefaultInputIconsDataTable
```

### PCDisabledInputIconsDataTable

```kit table PCDisabledInputIconsDataTable
```

### PlatformIconsDataTable

```kit table PlatformIconsDataTable
```

### ProgressStyleDataTable

```kit table ProgressStyleDataTable
```

### RelationColorsDataTable

```kit table RelationColorsDataTable
```

### RelationColorsDataTableMarker

```kit table RelationColorsDataTableMarker
```

### SaveLoadMenuFontsDT

```kit table SaveLoadMenuFontsDT
```

### UIIconsDataTable

```kit table UIIconsDataTable
```

### ControlSettingsPopupStyle

```kit table ControlSettingsPopupStyle
```

### DT_ControlSettingsPopupRichWidgets

```kit table DT_ControlSettingsPopupRichWidgets
```

### DT_TutorialRichImages

```kit table DT_TutorialRichImages
```

### DT_TutorialRichWidgets

```kit table DT_TutorialRichWidgets
```

## Fonts and font faces

```kit assets Font, FontFace
```

## Brushes, widget styles and sprites

```kit assets SlateBrushAsset, SlateWidgetStyleAsset, PaperSpriteSheet
```

```kit assets PaperSprite
```

## Menu buttons and legends

```kit assets MenuButtonModel, ModioLegendModel, InputMappingSettingsModel
```

## Settings of screens

The settings of the map, its markers, the ammo counter, the stat panel, quest notifications and the upgrade screen. Every value each one sets:

```kit assets MapSettingsAsset, DLCMapSettings, MarkerSettings, AmmoWidgetSettingsAsset, StatPanelDataAsset, ItemStatScaleStyleDataAsset, UpgradesSettings, PDAQuestSlotStyleDataAsset, PDAQuestTaskSlotStyleDataAsset, PDAQuestRewardSlotStyleDataAsset, QuestNotificationDataAsset, QuestNotificationStyleDataAsset, QuestTaskNotificationStyleDataAsset, CampaignEntryPointsAsset, UISoundDataAsset
```

## Video in the interface

```kit assets BinkMediaPlayer, BinkMediaTexture
```

## Where this page comes from

```kit source
```