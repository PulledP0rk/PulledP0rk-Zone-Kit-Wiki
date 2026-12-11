# Graphics to capture

Pictures the pages link but that do not exist yet. Until a file is added, its
page shows a dashed "graphic pending" placeholder, and `npm run build` lists it.

To finish one: save the picture under the exact path given, and delete its entry
here. The page needs no edit.

## How to capture

- **Use a throwaway mod named `MyFirstMod`.** The pages use that name in every
  example. Create it for the session with **Create Mod** (that is shot 1), and
  delete `Stalker2\Mods\MyFirstMod` and `Stalker2\SavedMods\*\MyFirstMod`
  afterwards.
- **PNG, at the screen's own size.** Do not scale a capture down: the page caps
  the display width itself, and the extra pixels keep it sharp.
- **Crop to the subject.** A menu, a window or a strip of toolbar, with a little
  of its surroundings. A whole-screen capture makes the subject unreadable.
- **Do not draw on them.** No arrows, boxes or text. If a shot needs a callout,
  it gets one in the site's own style afterwards.
- **Check each one before saving for things that should not be public:** the
  Windows user name in a path, a Steam account name, the email address in the
  mod.io window, the names of unreleased mods in a list.

## Getting Started

All seven go in `public/media/getting-started/`. They can be taken in one
sitting, in this order, because each one leaves the editor ready for the next.

### 1. `create-mod-window.png`

The **Create Mod** window, filled in and not yet confirmed:

- **Default** template selected
- **Mod Name** reads `MyFirstMod`
- **Descriptor Data** expanded, with **Author** and **Description** filled in
- **Show Content Directory** ticked

The whole window, including its **Create Mod** button.

### 2. `content-browser-mod-folder.png`

The Content Browser straight after the mod is created. The path bar must read
**All > Plugins > MyFirstMod Content**, and the folder tree on the left should
be visible with the mod's folder highlighted.

### 3. `select-mod-menu.png`

The toolbar with the mod drop-down **open**, showing **None** and `MyFirstMod`.
Other mods will be in the list too: crop them out, or leave them if you are
happy for them to be seen.

### 4. `checkout-menu.png`

The Content Browser with the right-click menu of a game asset open and the
pointer on **Checkout**. Any small asset will do. GSC's own guide uses
`CameraPatternBlendCurve_Pistols`, which is easy to find by searching the
`Content` folder. Do not click: the menu is the picture.

### 5. `package-notification.png`

Just after pressing **Package Mod** with `MyFirstMod` active: the notice in the
bottom-right corner with its **Show Output Log** link, and the Output Log panel
open above or beside it. The bottom-right quarter of the editor window.

### 6. `steam-workshop-upload.png`

The **Steam Workshop Upload** window with **New Mod** chosen and the fields
filled in: a name, a description, the language `english`, the visibility set to
**Private**, and **Package mod before upload** ticked. It does not need to be
uploaded. Check that no account name is visible.

### 7. `modio-upload-tool.png`

The mod.io **Content Creation & Upload Tool**, on the step that asks for the
folder of the packaged mod, the **Version String** and the **Changelog**.

Reaching that step creates a real entry on mod.io. If you would rather not, take
the tool's first screen instead (the one with **Create Mod** and **Edit Mod**),
and say so: the caption and the description on the page will be changed to
match. Either way, make sure the account's email address is not in the picture.

## While you are there: check the page

Taking these shots is the same walk the Getting Started page describes, so it is
the moment to check the page against the editor. The page stays `draft` until
this has been done once. Things written from GSC's guides or from our notes that
nobody has yet confirmed by following the page:

- **The first-change example.** A file named
  `Content\GameLite\GameData\CoreVariables.cfg_patch_MyFirstMod` holding a
  `DefaultConfig : struct.begin {bpatch}` block that sets
  `RealToGameTimeCoef = 12`. Does the game clock run at half speed in Play, and
  does the patch file's name appear in the Output Log?
- **The Play steps.** The page says: open `WorldMap_WP` with **File > Open
  Level**, press Play, click into the view, `Shift` + `F1` then **Stop** to
  leave. Is that what a beginner should do, where does the player start, and
  does a region have to be loaded first?
- **Packaging time.** The page says "expect a few minutes" for a config-only
  mod. What is it really?
- **Private on mod.io.** The page says to keep the mod private while testing
  but not where that setting is.
- **The Epic install.** The page describes the launcher steps in general terms.
  Does the launcher offer the kit in separate parts (GSC's Mini SDK is described
  as a smaller download), and what are the parts called?
