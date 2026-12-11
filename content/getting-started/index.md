---
title: Getting Started
description: From an empty drive to a mod of your own running in the game. What the Zone Kit is, what you need, and every step in between.
status: draft
updated: 2026-12-08
game: 2.1.0
---

This page takes you from nothing installed to a mod of your own running in the game. It assumes you have never opened a game editor. Every term is explained the first time it appears, and there is a [word list](#words-you-will-meet) near the end.

It is long on purpose. You do not have to read it in one sitting: each part ends at a point where you can stop and come back.

## The path at a glance

Making a mod is a loop followed by a short walk. You change something, try it inside the editor, and repeat until it works. Then the kit packs your mod, you upload it, and the real game loads it like any other mod.

![The five steps of making a mod. Steps one to three happen inside the Zone Kit: edit the files in your mod's folder, test by pressing Play inside the editor, repeating those two until it works, then package the mod. Steps four and five happen outside it: upload to Steam Workshop or mod.io as a private mod, then subscribe and start the real game.](/media/getting-started/journey.svg "The whole journey. Most of your time is spent going round the loop on the left.")

The rest of this page follows that path:

1. [Check what you need](#before-you-start)
2. [Install the kit](#install-the-kit)
3. [Start the editor](#start-the-editor-for-the-first-time)
4. [Create a mod](#create-your-first-mod)
5. [Make a first change](#make-your-first-change)
6. [Test it in the editor](#test-in-the-editor)
7. [Package it](#package-the-mod)
8. [Play it in the real game](#play-it-in-the-real-game)

## What the Zone Kit is

The Zone Kit is the official modding tool for S.T.A.L.K.E.R. 2: Heart of Chornobyl. It is made by GSC Game World, the studio that made the game, and GSC also calls it the ModSDK.

It is a special build of the Unreal Editor, the program that games on Unreal Engine 5 are built with. GSC loaded the game's own content into it and added a few buttons for creating, packaging and publishing mods. The kit that matches game version 2.1.0 is built on Unreal Engine 5.5.4.

A **mod** is a folder of files that the game loads on top of its own. Nothing in the game's own files is ever edited. Your mod either adds something new or supplies a replacement for something that exists, and the game uses your version for as long as the mod is installed. Remove the mod and the game is as it was.

Those files come in two kinds, and almost everything on this wiki is about one or the other.

| Kind | What it is | Edited with | Examples |
| --- | --- | --- | --- |
| Config data | Plain text files ending in `.cfg` that hold the game's numbers and lists | Any text editor | Weapon damage, prices, what a trader sells, how fast time passes |
| Assets | Files ending in `.uasset` that hold everything you see and hear | The Zone Kit editor | Models, textures, animations, sounds, menu screens, Blueprints |

A mod can hold either kind or both. A mod that only changes config data is the easiest place to start, and it is the kind this page builds.

### What it can and cannot do

- **It can** change the game's config data, replace existing assets and add new ones: items, weapons, animations, interface screens, quests and Blueprint logic. (A Blueprint is Unreal's way of writing game logic by connecting boxes instead of typing code.)
- **It cannot** add compiled program code. The kit ships a finished editor and none of the game's source code, so a mod is content only: data, assets and Blueprints. The Create Mod window says the same thing: it makes "a new content only Mod package".
- **Editing the game's existing levels is limited.** GSC lists it as not possible yet, and warns that trying to copy a level into a mod can crash the editor. New things are placed in the world with dedicated tools instead.

> [!NOTE]
> GSC keeps its own guides in the [Zone Kit Help Center](https://zonekit-support.stalker2.com/en-US/kb). This page follows them and adds what we learned by using the kit ourselves. Where the two differ, this page says which is which. The full list of sources is at the [end of the page](#where-this-page-comes-from).

## Before you start

Check this list before you download anything. The download is very large, so it is worth getting these right first.

| You need | Why |
| --- | --- |
| A purchased copy of the game (If you like the game enough to mod it, buy it.)| GSC requires it. The copy does not have to be on the Epic Games Store. (*Ideally through steam*)|
| An Epic Games account and the Epic Games Launcher | The kit is distributed through it, as a free download. |
| A Windows PC (Linux via Proton probably will work but untested)| The kit runs on Windows by default. |
| About 900 GB of free disk space. Ideally double this as updates to the zone kit. need to download and *then* replace the data. | GSC's figure. The kit holds the game's content unpacked, which is why it is several times the size of the game. |
| A large Windows page file. (I have 14GB for a page file and could probably drop this further) | GSC's guide recommends 128 GB and gives 64 GB as the minimum. See below. |
| A short install path [Windows defaults limits path lengths](https://learn.microsoft.com/en-us/windows/win32/fileio/maximum-file-path-limitation?tabs=registry)| GSC: "the path to the project must be as short as possible". Use something like `C:\ZoneKit`. |
| A text editor (Just install an IDE. You'll be glad you did)| Notepad is enough. Notepad++ or Visual Studio Code are more comfortable: they show line numbers and can search a whole folder. |

Two more things are needed only when you publish, or when you test in the real game:

- **For Steam Workshop:** a Steam account that owns the game (*This is why buying through steam is ideal*), logged in on the same PC.
- **For mod.io:** a mod.io account, and access to the email address it is registered with.

On disk space, plan for more than the minimum. Our own install of kit 2.1.0, with several mods, their packaged builds and the editor's caches inside it, has grown to about 930 GB across some 750,000 files. A drive of 1 TB or more that holds nothing else is a comfortable home for it, and an SSD makes a large difference with that many files.

> [!NOTE]
> At the time of writing, GSC's support site says the Zone Kit is blocked in Brazil, Australia, Germany and South Korea, because the kit has no age rating there. If you cannot find it in the store, that may be why. See [GSC's own note](https://support.stalker2.com/en-US/kb/article/62/getting-started-first-steps-in-the-zones-code).

### Set the page file

A page file is disk space that Windows uses as overflow when the PC's memory fills up. The editor needs a great deal of memory, most of all while it packages a mod, and GSC asks for a much larger page file than Windows sets by default.

1. Press the Windows key, type `advanced system settings`, and open **View advanced system settings**.
2. On the **Advanced** tab, under **Performance**, select **Settings**.
3. In the window that opens, go to its **Advanced** tab. Under **Virtual memory**, select **Change**.
4. Clear **Automatically manage paging file size for all drives**.
5. Select the drive that should hold the page file. Pick one with room to spare, an SSD if you have one.
6. Select **Custom size**. Enter `65536` as the **Initial size** and `131072` as the **Maximum size**. Both are in megabytes: 64 GB and 128 GB.
7. Select **Set**, then **OK** in each window, and restart the PC.

The page file takes real space on the drive you chose, up to the maximum you entered. Count it in when you check free space.

## Install the kit

1. Install the Epic Games Launcher and sign in.
2. Find **S.T.A.L.K.E.R. 2 Zone Kit** in the store and add it to your library. Its store page is [here](https://store.epicgames.com/en-US/p/stalker-2-zone-kit).
3. Open your **Library**, select the kit and start the install.
4. When the launcher asks where to install, change the folder to a short one at the top of a drive, such as `C:\ZoneKit`. Do not accept a long default path.
5. Wait. The download is hundreds of gigabytes.

The rest of this page writes the kit's folder as `C:\ZoneKit`. Wherever you see that, read your own folder.

### Optional: tell Windows Defender to skip the folder

GSC suggests this to shorten the editor's start-up. It means Defender no longer scans that one folder, so only do it for the kit's folder and nothing else.

1. Open **Settings** from the Start menu.
2. Go to **Privacy & security**, then **Windows Security**. (On Windows 10 it is **Update & Security**, then **Windows Security**.)
3. Open **Virus & threat protection**.
4. Under **Virus & threat protection settings**, select **Manage settings**.
5. Scroll to **Exclusions** and select **Add or remove exclusions**.
6. Select **Add an exclusion**, then **Folder**, and choose the kit's folder.

## Start the editor for the first time

Start the kit from your Epic Games library, or run `Stalker2ModEditor.exe` in the kit's folder.

> [!IMPORTANT]
> The first start unpacks game content and takes a long time. GSC's words: "Do NOT interrupt this process." Leave the window alone until the editor has opened, and do not shut the PC down while it works.

Later starts are much quicker, but this is still a heavy program. On our machine a normal start takes between one and two minutes.

### A map of the editor

When the editor opens it looks like the cockpit of an aircraft. You need very little of it today. This is the layout, with the parts that matter numbered.

![A schematic of the editor window with seven numbered parts. One, the menu bar along the top. Two, the toolbar below it, holding the Play controls and the mod controls: Create Mod, Package Mod, Mod.IO Upload, Steam Workshop Upload and the Select Mod drop-down. Three, the viewport filling most of the window. Four, the Outliner at the top right. Five, the Details panel at the bottom right. Six, the bottom bar with Content Drawer, Output Log and Cmd. Seven, the bottom right corner, where messages appear.](/media/getting-started/editor-map.svg "The editor window, simplified. The order of the buttons on the toolbar can differ between kit versions.")

1. **Menu bar.** The usual menus. If a panel is ever missing, the **Window** menu brings it back.
2. **Toolbar.** The green triangle is **Play**. To its right are the mod controls, which this page uses constantly: **Create Mod**, **Package Mod**, **Mod.IO Upload**, **Steam Workshop Upload**, and a drop-down that reads **Select Mod** until a mod is chosen. Between the upload buttons and the drop-down, the real toolbar has one more entry: an **Audio Modding** menu for the kit's sound tools. The drawing leaves it out, and this page does not use it.
3. **Viewport.** A 3D view of whichever level is open. Hold the right mouse button and use `W` `A` `S` `D` to fly around.
4. **Outliner.** A list of everything placed in the open level.
5. **Details.** The settings of whatever you last clicked.
6. **Bottom bar.** **Content Drawer** opens the Content Browser, which is the file manager for assets. **Output Log** shows what the editor is doing, line by line. It is the first place to look when something fails.
7. **Messages.** Short notices appear in the bottom-right corner: "mod created", "packaging complete" and so on.

![A close crop of the real toolbar. From the left: the Play controls, then Create Mod, Package Mod, Mod.IO Upload, Steam Workshop Upload, the Audio Modding menu, and the mod drop-down, which reads Select Mod.](/media/getting-started/toolbar-mod-controls.png "The mod controls on the real toolbar, before a mod is chosen. Once you pick one, the drop-down at the right end shows its name.")

## Create your first mod

### Choose the name first

Decide the name before you click anything. It becomes the name of the mod's folder, it ends up inside file names and inside the packaged files, and changing it later means renaming all of those by hand.

- No spaces and no special characters. This is GSC's rule. Letters, digits and underscores are safe.
- Make it specific. `BetterGuns` will collide with somebody else's mod one day. A short tag of your own in front, such as `PP_`, keeps yours apart.

This page uses `MyFirstMod`.

### Create it

1. Select **Create Mod** on the toolbar.
2. A window opens with one template in it, **Default**. Select it. It is the only one.
3. Below the template are two boxes. Leave the left one alone: it is the folder the mod is created in, and it already points at the kit's `Stalker2\Mods\` folder. Type the mod's name in the right one, **Mod Name**.
4. Optionally fill in **Author** and **Description** under **Descriptor Data**. They can be changed later.
5. Leave **Show Content Directory** ticked.
6. Select **Create Mod** at the bottom of the window.

A message in the bottom-right corner confirms that the mod was created, and the Content Browser opens at the mod's folder.

![The Create Mod window, filled in. The Default template is selected, the folder box points at the kit's Stalker2\Mods folder, the Mod Name box reads MyFirstMod, Author and Description are filled in, and Show Content Directory is ticked.](/media/getting-started/create-mod-window.png "The Create Mod window, ready to create `MyFirstMod`.")

If you ever lose the folder, open the Content Browser and go to **All**, then **Plugins**, then **MyFirstMod Content**.

![The Content Browser showing the folder of the new mod. The path bar at the top reads All, Plugins, MyFirstMod Content.](/media/getting-started/content-browser-mod-folder.png "Where a mod lives in the Content Browser.")

### Select your mod

On the toolbar is a drop-down that reads **Select Mod**. Open it and choose your mod. The drop-down now shows the mod's name, and that mod is the **active mod**.

![The Select Mod drop-down on the toolbar, opened. The list holds None and MyFirstMod.](/media/getting-started/select-mod-menu.png "Choosing the active mod.")

Three things depend on it:

- The config files in your mod are applied on top of the game's, so your changes show up when you press Play.
- Assets you have copied into your mod are used instead of the originals, everywhere in the editor. GSC calls this redirection.
- **Package Mod** and the two upload buttons work on the active mod.

Choose **None** to switch all of that off and see the unmodified game again.

> [!IMPORTANT]
> Select your mod every time you start the editor. In our use the editor always starts with no mod selected, and with no mod selected your changes do nothing at all. When a change mysteriously has no effect, look at this drop-down first.

## What a mod looks like on disk

It helps to know where things are before you change any of them. These are the folders you will meet, with everything else left out.

```text
C:\ZoneKit\
    Stalker2ModEditor.exe            the editor
    Engine\                          Unreal Engine itself
    Stalker2\
        Content\
            GameLite\GameData\       the game's config files: read them, never edit them
            Paks\                    the game's assets, packed
        Mods\
            MyFirstMod\              your mod
                MyFirstMod.uplugin   a small text file that describes the mod
                Resources\           the mod's icon
                Content\             everything the mod adds or changes
        SavedMods\
            Staged\
                MyFirstMod\          the packaged mod, ready to upload
```

Your mod is the `MyFirstMod` folder and nothing else. Back that folder up and you have backed up your mod.

Inside its `Content` folder, where a file sits decides what it does.

| Place inside `Content\` | What goes there |
| --- | --- |
| `GameLite\GameData\` | Changes to config data that is already in the game. The folders inside mirror the game's own `GameData` folder. |
| `GameLite\ModGameData\` | Config data that is new and belongs to your mod alone, such as a brand new item. Not needed for a first mod. |
| Anywhere else | Assets. An asset at the same path as one of the game's replaces it. An asset at a path of its own is new. |

The editor also keeps one asset of its own in `Content`, named after the mod. It is what registers the mod with the game. Leave it alone: GSC's guide warns that changing it can stop the mod from working.

### The rule behind all of it

One idea explains every row of that table: **same path, same thing**. The game finds a file by its path below `Content`. When your mod holds something at the same path, the game takes it as belonging to the same file.

![Two file paths, one above the other. The game's file is Stalker2\Content\ followed by GameLite\GameData\CoreVariables.cfg. Your patch is Stalker2\Mods\MyFirstMod\Content\ followed by the very same GameLite\GameData\CoreVariables.cfg, and then an ending of your own, _patch_MyFirstMod. Everything after the Content folder matches.](/media/getting-started/mirrored-paths.svg "A patch for a config file sits at the same path as the file it changes, inside your mod.")

### The description file

`MyFirstMod.uplugin` is plain text, and the editor writes it for you. A new one looks like this:

```json
{
	"FileVersion": 3,
	"Version": 1,
	"VersionName": "1.0",
	"FriendlyName": "MyFirstMod",
	"Description": "",
	"Category": "Game Features",
	"CreatedBy": "",
	"CreatedByURL": "",
	"DocsURL": "",
	"MarketplaceURL": "",
	"SupportURL": "",
	"EnabledByDefault": true,
	"CanContainContent": true,
	"IsBetaVersion": false,
	"IsExperimentalVersion": false,
	"Installed": false,
	"ExplicitlyLoaded": true,
	"BuiltInInitialFeatureState": "Registered",
	"Mod": true
}
```

`FriendlyName`, `Description`, `CreatedBy` and `VersionName` are yours to edit. Leave the rest as it is, above all `"Mod": true`: without it neither the kit nor the game treats the folder as a mod.

## Make your first change

The first mod on this page makes the days longer. It changes a single number, which is the smallest change that still shows the whole method.

### Find the value

Open this file from the kit's folder in your text editor. Only read it: this is the game's own copy.

```text
C:\ZoneKit\Stalker2\Content\GameLite\GameData\CoreVariables.cfg
```

Near the top you will find this. The file is long, so most of it is left out here.

```cfg
DefaultConfig : struct.begin
	// TimeManager
	StartYear = 2021
	StartMonth = 8
	StartDay = 1
	StartHour = 9
	RealToGameTimeCoef = 24
	// ...and more than a thousand more lines
struct.end
```

Every config file in the game is written this way, and there are only three things to recognise:

- `Name : struct.begin` opens a block and `struct.end` closes it. GSC's guides call a block a **node**. Blocks can sit inside other blocks.
- `Key = Value` sets one value inside the block.
- `//` starts a note for human readers. The game ignores the rest of that line.

The value we want is `RealToGameTimeCoef`. Its name says what it does: it converts real time into game time. At `24`, game time runs 24 times as fast as real time, so a full day in the Zone passes in one real hour. Halve the number and the day takes two hours.

### Write the patch

You do not copy the file and you do not edit the game's copy. You write a small **patch**: a file that holds only what you want to be different.

Create this file. The `GameLite` and `GameData` folders will not exist in your mod yet, so create them too.

```text
C:\ZoneKit\Stalker2\Mods\MyFirstMod\Content\GameLite\GameData\CoreVariables.cfg_patch_MyFirstMod
```

The name is built from three parts, and all three matter:

- The same folders below `Content` as the game's file: `GameLite\GameData\`.
- The full name of the game's file: `CoreVariables.cfg`.
- `_patch_` and an ending of your own. Use the mod's name. The ending is what lets two different mods patch the same file without overwriting each other.

Put this in it and save:

```cfg
DefaultConfig : struct.begin {bpatch}
	RealToGameTimeCoef = 12
struct.end
```

The patch names the block it wants to change, then lists only the values that should differ. `{bpatch}` is the important word. It means: merge this into the block that already exists, change what I list, and keep everything else.

> [!WARNING]
> Without `{bpatch}`, your block replaces the game's block completely. `DefaultConfig` holds a great many values, and a patch without `{bpatch}` would leave it holding one. When you only mean to change a value or two, the block's first line must end in `{bpatch}`.

> [!TIP]
> Windows hides file endings by default, and Notepad likes to add `.txt` to what you save. A patch named `CoreVariables.cfg_patch_MyFirstMod.txt` is ignored without any error. In File Explorer, open **View**, then **Show**, and turn on **File name extensions**. In Notepad's save window, set **Save as type** to **All files**.

### Two kinds of config file

Config files come in two kinds, and each is patched in its own way. Get this wrong and the game never sees your patch.

| The game's file | Where your patch goes |
| --- | --- |
| A single file, such as `GameData\CoreVariables.cfg` | Beside it, under the same name plus `_patch_` and your ending: `GameData\CoreVariables.cfg_patch_MyFirstMod` |
| A prototype file, such as `GameData\AnomalyPrototypes.cfg` | In a folder named after it, as a `.cfg` file with any name nobody else will use: `GameData\AnomalyPrototypes\MyFirstMod.cfg` |

A **prototype** is the game's word for one definition: one weapon, one item, one anomaly. As a rule of thumb, a file with `Prototypes` in its name is a prototype file, and most of the game's data is in those. What goes inside the patch is written the same way for both kinds.

GSC's getting-started guide also describes a third way: copying a whole config file into your mod at the same path and editing the copy. It works, but your copy then replaces the entire file. Any other mod that touches that file conflicts with yours, and when a game update changes the file, your old copy quietly undoes the update. Use a patch.

The [Config Data](/config) section covers patches in full: adding entries, removing them, and changing lists.

### Changing an asset instead

Assets are never copied by hand in File Explorer. The editor copies them for you, and this is called a **checkout**.

1. Make sure your mod is the active mod.
2. Find the asset in the Content Browser.
3. Right-click it and select **Checkout**. The editor copies it into your mod, at the same path.
4. Open the copy and change it.

You can also do it the other way round: open the game's asset, change it, and select **Save**. A window named **Check Out Assets** lists what you changed. Select **Check Out Selected** and the changed asset is saved into your mod. The game's original is untouched either way.

![The right-click menu of an asset in the Content Browser, with the Checkout entry highlighted.](/media/getting-started/checkout-menu.png "Checkout copies a game asset into the active mod.")

While your mod is active, everything in the editor that used the original now uses your copy. Select **None** in the mod drop-down and the originals are back.

> [!WARNING]
> Do not check out levels, or the "external actors" and "external objects" that belong to them. GSC's guide says checkout does not work for these yet and may crash the editor. Materials, textures, meshes, animations, Blueprints and sound events are all fine.

## Test in the editor

You can try a change without leaving the editor. Unreal calls this Play In Editor, or **PIE**: the editor runs the game inside its own window, with your mod applied.

1. Check that your mod is the active mod.
2. Open a level to play in. The game's world is one very large level named `WorldMap_WP`, and GSC's own tutorials work in it. Use **File**, then **Open Level**, and search for the name.
3. Press **Play**, the green triangle on the toolbar.
4. Click inside the game view so that it has your keyboard and mouse.
5. To stop, press `Shift` + `F1` to get the mouse pointer back, then select **Stop** on the toolbar.

To see the change from this page, watch the game clock, which the PDA shows. With `RealToGameTimeCoef` at `12`, one game minute takes five real seconds. Unmodified, it takes two and a half.

Four things we learned the hard way:

- **Use Play, not Simulate.** Simulate is in the menu beside Play. In our tests it crashed the editor on every level.
- **Never press Play on the empty level.** The editor can start on a blank level named `Untitled`. Pressing Play there crashed the editor too. Open a real level first.
- **Keep the editor in front.** When the editor window is not the active window, the game pauses itself. A game that seems frozen is usually just paused.
- **Config changes are read when Play starts.** Edit a patch, stop the game, press Play again, and the new values are in. There is no need to restart the editor.

So the loop is short: change the patch, press Play, look, stop, and go round again.

> [!NOTE]
> A mod that works in the editor is not finished. The editor is forgiving: it will play a mod that then fails to package, and the packaged game does not always behave exactly as the editor did. Always finish with a test in the real game.

### Reading the log

The Output Log is where the editor says what it did with your files. Open it from the bottom bar, or from **Window**, then **Output Log**. Type the name of the file you patched, here `CoreVariables`, into its search box. Lines that name your patch file show that the editor found it.

The same text is saved to disk, which is useful after a crash. Paste this into the address bar of File Explorer:

```text
%LOCALAPPDATA%\Stalker2\Saved\Logs
```

`Stalker2.log` is the current session. The files with a date in their names are earlier ones.

## Package the mod

Packaging turns the loose files of your mod into the packed form the game loads. The first half of that job is called **cooking**: converting assets into the compact form a finished game uses. The kit does both with one button.

1. Check that your mod is the active mod.
2. Select **Package Mod** on the toolbar.
3. A notice appears in the bottom-right corner. Select **Show Output Log** in it to watch the progress.
4. Wait for the notice to say that packaging succeeded. Expect a few minutes, and more for a mod with many assets.

![The notice in the bottom-right corner of the editor while a mod is being packaged, with its Show Output Log link, above the Output Log panel.](/media/getting-started/package-notification.png "Packaging in progress. The link in the notice opens the log.")

The result is a folder:

```text
C:\ZoneKit\Stalker2\SavedMods\Staged\MyFirstMod\
```

Deep inside it are files ending in `.pak`, `.utoc` and `.ucas`. Those are your mod, packed. You never open them. You upload the folder.

### If packaging fails

Packaging is strict where the editor was forgiving. A single error stops it, including errors the editor let pass while you were playing. Open the Output Log, find the first line marked as an error, and fix that one first. Later errors are often only consequences of the first.

### Checking what went in

If a mod does nothing in the game, check that your files are really in the package. The kit includes a tool that lists the contents of a packed file. Open a Command Prompt and run it on a `.pak` file from the staged folder:

```bat
cd /d C:\ZoneKit\Engine\Binaries\Win64
UnrealPak.exe "C:\full\path\to\the\file.pak" -list
```

A config patch is listed under the path it will have in the game, ending in `GameLite/GameData/CoreVariables.cfg_patch_MyFirstMod`.

## Play it in the real game

GSC's recommended way to test in the real game is to upload the mod as **Private**, so that only you can see it, and then subscribe to it as any player would. The game downloads and loads it by itself.

There are two places to upload to. Use whichever matches how you play.

| Platform | Who it reaches | What you need |
| --- | --- | --- |
| Steam Workshop | Players on Steam | A Steam account that owns the game, logged in on this PC |
| mod.io | Players using the game's built-in Mod Browser | A mod.io account |

### Steam Workshop

1. Check that your mod is the active mod.
2. Select **Steam Workshop Upload** on the toolbar.
3. Select **New Mod**.
4. Fill in the name and the description. For the language, enter Steam's code for it, which for English is `english`. Set the visibility to **Private**.
5. Leave **Package mod before upload** ticked, unless you packaged the mod yourself after your last change.
6. Select **Upload** and wait for the window to say that the upload finished.

![The Steam Workshop Upload window with New Mod chosen: the name and description filled in, the language set to english, the visibility set to Private, and Package mod before upload ticked.](/media/getting-started/steam-workshop-upload.png "A first upload to Steam Workshop, kept private.")

Then open your mod's page in the Steam Workshop and select **Subscribe**. Steam downloads the mod. Start the game.

To send a newer version later, use the same button and choose **Update Mod** instead of **New Mod**. Pick the mod under **Select mod to update**, describe what changed in **Change Note**, and upload.

### mod.io

1. Check that your mod is the active mod, and that it is packaged.
2. Select **Mod.IO Upload** on the toolbar, then **Create & upload**.
3. The first time, the tool asks for the email address of your mod.io account and mails you a code. Enter it in **Authentication Code** and select **Authenticate**.
4. Select **Create Mod**. Choose a **Logo File**, type a title and a summary, and select **Submit**. The logo must be a PNG of at least 512 by 288 pixels and at most 8 MB. A 16:9 picture is recommended.
5. In the **Mod Created** window, select **Yes**, then **Create mod for PC**.
6. Give it the folder of the packaged mod, `C:\ZoneKit\Stalker2\SavedMods\Staged\MyFirstMod`. Fill in **Version String** and **Changelog**, and select **Submit**.

![The mod.io Content Creation and Upload Tool window, on the step where the folder of the packaged mod, the version string and the changelog are entered.](/media/getting-started/modio-upload-tool.png "Uploading the packaged mod to mod.io.")

Keep the mod private while you test. Then start the game, open the **Mod Browser**, find your mod and select **Subscribe**. A mod on mod.io has to be approved by moderators before the public can see it.

### When it works

Load a save and watch the clock. If the day really is twice as long, you have made a mod, and you have been through every step that a large mod goes through as well.

When you are ready for other people to use it, change the visibility from Private to Public.

## A lighter route for config-only mods

If you only ever want to change config data, you can skip the editor. The kit's folder holds two small scripts that create and package a config mod from the Command Prompt. GSC calls this the Mini SDK.

```bat
cd /d C:\ZoneKit
CreatePlainMod.bat MyFirstMod
```

That creates an empty mod in `Stalker2\Mods\MyFirstMod`. Add config patches to it exactly as described above, then package it:

```bat
PakPlainMod.bat MyFirstMod
```

The packaged mod lands in `Stalker2\SavedMods\Staged\MyFirstMod`, the same place as before. To publish it, upload that folder to mod.io on the mod.io website, or use the editor's **Steam Workshop Upload** button for Steam.

We have not used this route ourselves yet. The steps are from [GSC's Mini SDK article](https://zonekit-support.stalker2.com/en-US/kb/article/148/creating-mods-with-mini-sdk).

## When something goes wrong

| What you see | Likely cause | What to do |
| --- | --- | --- |
| A change has no effect in the editor | No mod is selected. The editor starts that way every time. | Choose your mod in the **Select Mod** drop-down and press Play again. |
| A config patch still has no effect | The file is in the wrong folder, has the wrong name, or has a hidden `.txt` on the end. | Turn on file name extensions in File Explorer. Compare the patch's path with the game's file, folder by folder. |
| A patch wiped out values you did not touch | The block's first line is missing `{bpatch}`. | Add `{bpatch}` after `struct.begin`. |
| The editor crashes when you press Play | Play was pressed on the empty `Untitled` level, or Simulate was used. | Open a real level first, and use Play. |
| The game inside the editor looks frozen | The editor is not the active window, so the game paused itself. | Click inside the game view. |
| **Package Mod** fails | Something in the mod has an error. One is enough. | Read the Output Log from the first error. |
| The editor crashed after a checkout | A level, or something belonging to a level, was checked out. | Do not check those out. Delete the copied files from your mod's folder. |
| The mod works in the editor but not in the game | The mod was not packaged after the last change, the subscription has not finished downloading, or a file did not make it into the package. | Package again, check the download, and [list the package's contents](#checking-what-went-in). |

If you believe the kit itself is at fault, GSC explains [how to report a bug](https://zonekit-support.stalker2.com/en-US/kb/article/151/how-to-report-a-bug). Attach the log file from the session in which it happened.

## Words you will meet

| Word | Meaning |
| --- | --- |
| Active mod | The mod chosen in the **Select Mod** drop-down. The one the editor applies, packages and uploads. |
| Asset | A `.uasset` file: a model, a texture, an animation, a sound, a Blueprint. Made and changed in the editor. |
| Blueprint | Unreal's visual scripting. Game logic built by connecting boxes instead of typing code. |
| `.cfg` | A plain text file of config data: the game's numbers, names and lists. |
| Checkout | Copying one of the game's assets into your mod so that you can change it. |
| Content Browser | The editor's file manager for assets. The Content Drawer is the same thing, opened from the bottom bar. |
| Cook | Converting assets into the compact form a finished game uses. The first half of packaging. |
| Mod | A folder of files that the game loads on top of its own. |
| Node | One block in a config file, from `struct.begin` to `struct.end`. |
| Output Log | The editor's running report of what it is doing. |
| Package | Turning a mod's loose files into the packed files the game loads. |
| `.pak` | A packed file. Together with a `.utoc` and a `.ucas` file it holds a packaged mod. |
| Patch | A small config file in your mod that changes part of one of the game's config files. |
| PIE | Play In Editor: running the game inside the editor. |
| Prototype | One definition in the game's config data: one weapon, one item, one anomaly. |
| SID | The unique name of a prototype. Other entries use it to refer to that prototype. |
| Staged | Packaged and ready. The `SavedMods\Staged` folder holds your packaged mods. |
| Vanilla | The game as GSC shipped it, with no mods. |

## Where to go next

The other sections of this wiki pick up where this page stops.

- [Config Data](/config): every config file of the game, the patch format in full, and every value a key accepts.
- [Weapons](/weapons): every weapon, part, upgrade and ammunition, with every number.
- [Animation](/animation): every rig, clip, montage and animation collection.
- [Art and Materials](/art): the models, materials, textures and inventory pictures.
- [Interface](/interface): every widget, the input, and how text reaches the screen.
- [Audio](/audio): every sound event, the Wwise project, and a guide to new weapon sounds.
- [Blueprints and Editor](/blueprints): every Blueprint, the kit's data assets, scripting the editor and testing in play mode.
- [World and Levels](/world): the world map, its levels and actors, cutscenes, quests and the game's look.
- [Packaging and Release](/packaging): checks before you publish, dependencies, and testing in the packaged game.
- [Engine Internals](/internals): rules of the game that the kit does not tell you.
- [Reference](/reference): where things are, asset names, every kind of asset and a glossary.

GSC's own guides are listed in the [Zone Kit Help Center](https://zonekit-support.stalker2.com/en-US/kb/category/14).
## Where this page comes from

The steps on this page were taken from GSC's guides and checked against our own install of kit 2.1.0. Statements that begin "in our use" or "in our tests" are from our own work with the kit and are not in GSC's guides.

- [Getting started with Zone Kit or Zone Kit Full Guide](https://zonekit-support.stalker2.com/en-US/kb/article/149/getting-started-with-zone-kit-or-zone-kit-full-guide): creating, checkout, packaging and both uploads.
- [Getting Started: First Steps in the Zone's Code](https://support.stalker2.com/en-US/kb/article/62/getting-started-first-steps-in-the-zones-code): where the kit is downloaded, the first start, and the Defender tip.
- [The same guide as a PDF](https://cdn.stalker2.com/Mod.io/S2_HoC-Zone_Kit_Full_Modding_Guide.pdf): the page file sizes.
- [How to apply modifications to vanilla .cfg files](https://zonekit-support.stalker2.com/en-US/kb/article/173/how-to-apply-modifications-to-vanilla-cfg-files): the two kinds of config file.
- [How to patch contents of a .cfg file](https://zonekit-support.stalker2.com/en-US/kb/article/172/how-to-patch-contents-of-a-cfg-file): what `{bpatch}` does.
- [Mod game features](https://zonekit-support.stalker2.com/en-US/kb/article/162/mod-game-features): the description file, and how a mod is packaged.
- [Zone Kit Guide: Adding new Weapon](https://zonekit-support.stalker2.com/en-US/kb/article/152/zone-kit-guide-adding-new-weapon): subscribing to your own mod to test it.
- [Debugging utilities](https://zonekit-support.stalker2.com/en-US/kb/article/168/debugging-utilities): the Output Log and where the log files are.
- [Creating mods with Mini SDK](https://zonekit-support.stalker2.com/en-US/kb/article/148/creating-mods-with-mini-sdk): the two scripts.
