---
title: Showing a message to the player
description: Why Print String is only for your log, and how to show the player a message with a widget of your own instead, from writing the line to putting it on the screen. Includes the game's own text widget and an untested route to text in the player's language.
order: 510
status: draft
updated: 2026-12-09
game: 2.1.0
---

Unreal's **Print String** node writes a line of text, and in the editor's play mode that line appears in the corner of the screen. It is tempting to use it for messages to the player. Do not: in the packaged game the line never reaches the screen. This page shows what Print String is good for, then builds a small message widget of your own and the graph that puts it on the screen.

The graphs assume you have a host actor, `BP_MyMod_Host`, as built on [Where a mod's Blueprint starts](/blueprints/guide-mod-entry-point). Any Blueprint of yours that runs during play can do the same.

## Print String writes to your log

![A Blueprint graph. Event BeginPlay runs Print String. Its In String is the text MyMod in square brackets followed by host up, Print to Screen is true, Print to Log is true, and Duration is 2.0.](/media/interface/bp-print-string-log.svg "Print String with its hidden pins shown. Tested in play mode and in the packaged game.")

1. **In String** is the line. Start every line with a tag of your own in square brackets, such as `[MyMod]`. The log of a packaged game with the log unlocked runs to more than a hundred megabytes in a few minutes, and the tag is what you search for.
2. **Print to Screen** puts the line in the corner of the screen in play mode. In the packaged game nothing is drawn, whatever this is set to: we never saw a line of ours on the screen there.
3. **Print to Log** writes the line to the log file. In the packaged game this is the only place it goes, and only after the log has been unlocked ([Testing in the packaged game](/packaging/testing-in-the-game#the-game-s-log)). The line is written under the category `LogBlueprintUserMessages`.

**Print to Screen**, **Print to Log** and **Duration** are hidden until you open the node's small arrow at the bottom; both switches are on by default. Our mods log a line whenever something worth knowing happens: the host starting, a feature switching on or off, a lookup that failed. Those lines are how we read every test in the packaged game.

## A message widget of your own

A message for the player is a widget. Make one:

1. In your mod's folder, create a **Widget Blueprint** with the parent **User Widget**, named `W_MyMod_Message`.
2. In the **Designer**, add a **Canvas Panel**, and inside it a **Text Block** named `MessageText`. Place it where the message should appear: anchor it to a corner or to the middle of the top edge, not to a fixed spot, so it stays in place at every screen size.
3. Keep **Is Variable** ticked on `MessageText`, so the graph can reach it. This is your own widget, so variables are fine here; the rule about variables applies only to copies of the game's widgets.
4. Leave the Text Block's text empty, so nothing shows until the first message arrives.

Then give it this graph:

![A Blueprint graph in the message widget. A custom event ShowMessage with a Message text input runs SetText (Text) on the Message Text variable, with the Message as In Text. It then runs Set Render Opacity on self with 1.0, then Retriggerable Delay with a Duration of 4.0, and when that completes Set Render Opacity on self with 0.0.](/media/interface/bp-message-widget.svg "The message widget's graph. A suggestion: these nodes ran in our play mode tests, this exact graph has not been run.")

1. **A custom event `ShowMessage`** with one input, `Message`, of type **Text**. Add the input in the event's **Details** panel.
2. **SetText (Text)** on `MessageText` writes the message.
3. **Set Render Opacity** to `1` shows the widget.
4. **Retriggerable Delay** waits four seconds. A new message that arrives during the wait starts the four seconds again, so a second message is not hidden early by the first one's timer.
5. **Set Render Opacity** to `0` hides it again.

## Putting it on the screen

The host creates the widget once and keeps it in a variable. Anything that wants to tell the player something calls the host's `Notify` event:

![A Blueprint graph in the host. A custom event CreateMessageWidget runs Create Widget with the class W_MyMod_Message and an Owning Player from Get Player Controller with Player Index 0. The Return Value is stored in the variable Message Widget with a SET node, and that runs Add to Viewport on the stored widget with a ZOrder of 30. Below, a custom event Notify with a Message text input runs Show Message on the Message Widget variable, passing the Message on.](/media/interface/bp-host-message-widget.svg "Creating the widget once, and the event that shows a message. A suggestion: these nodes ran in our play mode tests, this exact graph has not been run.")

1. **Create Widget** makes an instance of `W_MyMod_Message`.
2. **Owning Player** is the first player controller. Our widgets were always created with it.
3. **SET Message Widget**: right-click the Return Value and choose **Promote to Variable**, so the host keeps the widget.
4. **Add to Viewport** draws the widget over the game. **ZOrder** decides which widget of yours is in front: a higher number is drawn over a lower one. Ours used 30, 40 and 50 for three widgets on the screen at once.
5. **Show Message** calls the widget's event. Call `CreateMessageWidget` once, at the end of the host's BeginPlay; after that, any Blueprint that can reach the host calls `Notify` with the text to show.

## What was tested

- **Print String** in play mode and in the packaged game: on the screen and in the log in play mode, in the log only in the packaged game (checked on 30 November 2026).
- **Create Widget, Add to Viewport with a ZOrder, and SetText on a Text Block** ran in our play mode tests (a workbench menu of our own, with three widgets on the screen, December 2026). We have not yet seen a widget added this way in the packaged game.
- **Text of ours on the screen in the packaged game**: shown by a widget of ours placed inside a copy of a vanilla widget (a button with a label on the upgrade screen, 16 November 2026). That is the same route the host uses ([Where a mod's Blueprint starts](/blueprints/guide-mod-entry-point)), so it is the proven fallback if Add to Viewport ever lets you down.
- **Pausing**: the pause menu pauses the game, and timers set on the world do not fire while it is open. Widgets keep ticking. Whether the Retriggerable Delay above runs on while the game is paused was not checked.

## The game's own text widget

The game draws most of its labels with its own text widget, `W_Text` (native class `TextWidget`), not with a plain Text Block. It gives you the game's fonts and text styles, and it behaves differently. Learned while building a labelled button for the upgrade screen, checked in play mode and in the packaged game:

- **The text typed in the designer is never drawn.** The game fills every label at run time, so the inner text stays empty. Call its **Set Text** with your text, on the pin named **In Text**, from the widget's Construct event or later.
- **The look comes from a style.** `W_Text` takes a font style name and a style manager switch (`Enable Style Manager`). Copy both from a vanilla label whose look you want; the styles are rows of the font tables on [Styles, fonts and UI data](/interface/styles-and-data). With the style manager off, the text settings are ignored and the text falls back to a large default font.
- **To change only the colour**, turn off the style's font colour (`Use Font Color` in its text settings) and set the widget's own **Color and Opacity**, which tints the white text.

## Text in the player's language

A message typed into a graph is English for everyone. The game looks every text up by key in its text table ([Text and localization](/interface/localization)), and a mod adds keys of its own through its mod text asset. A Blueprint can look a key up itself:

![A Blueprint graph. A custom event SayReady calls Notify on self. The Message comes from the Out Text of Find Text in Live Table (Advanced), whose Namespace is ST_S2BaseGameLocalization and whose Key is sid_misc_mymod_ready. Its Return Value is left unconnected.](/media/interface/bp-localized-message.svg "Looking up a text key from a Blueprint. Not tested: a suggestion.")

1. **Namespace**: every key of the game is in the namespace `ST_S2BaseGameLocalization`.
2. **Key**: a key from your mod text asset, here `sid_misc_mymod_ready`.
3. **Return Value** tells whether the key was found. Branch on it and fall back to English text when it was not.

We have not run this. What we know around it: in play mode, the game's own lookup found a key from our mod text asset only after **Tools > Refresh Mod TextTool** had been run, and before that the key was shown raw. In the packaged game the keys come from the database the editor generates when you run **Package Mod**. The node is listed as **Find Text in Live Table (Advanced)**; its function is `FindTextInLocalizationTable` (the name is the engine's). Whether it sees mod keys in either place is the open question. If you try it, test in the packaged game.

## Where this page comes from

Our own mods: the log lines of every packaged-game test between 17 November and 30 November 2026, the labelled button of our upgrade screen mod (play mode and packaged game, 16 November 2026), and the workbench widgets of our weapon work (play mode, December 2026). The graphs use example names (`W_MyMod_Message`, `BP_MyMod_Host`).
