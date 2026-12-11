---
title: Scripting the editor
description: What Python can and cannot do in the Zone Kit editor, how to put Blueprint nodes in a graph without drawing them, editing skeletons and sockets from a script, and the calls that crash the editor.
order: 200
status: draft
updated: 2026-12-09
game: 2.1.0
---

The Zone Kit editor runs Python, like any Unreal editor: **Tools > Execute Python Script**, the Python console in the output log, or remote execution from outside the editor. It is the fastest way to make many assets alike, check a mod before packaging, or read what the editor knows. This page is what we learned scripting it for weapon and interface mods, with the traps that cost an editor crash each.

## Turning it on

Python and remote execution are editor settings: **Edit > Project Settings > Plugins > Python**. Tick **Enable Remote Execution** to drive the editor from a script outside it. A game update can reset the setting: tick it again after one.

## What Python cannot do in this editor

- **Place or delete Blueprint nodes.** The editor's Python has no call that adds a node to a graph or removes one (`BlueprintEditorLibrary` only removes whole graphs or unused nodes). See the next section for the way around it.
- **Make a widget's tree from nothing.** Python cannot set a Widget Blueprint's root widget, so an empty tree cannot get its first widget. Duplicate a widget that has the root you need.
- **Tick "Is Variable" on a widget.** `set_editor_property` refuses `bIsVariable`. Clearing it can be done through a hidden function: `unreal.get_default_object(unreal.SystemLibrary).call_method('SetBoolPropertyByName', args=(widget, 'bIsVariable', False))` on the widget inside the Blueprint's `WidgetTree`, then compile and save. The same route sets any bool the editor will not let Python write.
- **Activate a mod.** A mod is a game feature plugin, and only the editor's own mod selector activates it. There is no Python route: the subsystem is not exposed, and the load call is compiled out of the shipped editor.
- **Spawn an actor into a running play session.** The spawn calls are not exposed, and the editor's spawn call places in the editor world, not the play world. What works: make a cheat manager on the player controller and call its `Summon` (`cm = unreal.new_object(unreal.CheatManager, outer=pc)`, then `cm.call_method('Summon', args=('/Mod/Path/BP_X.BP_X_C',))`, after loading the class). The actor appears in front of the view and runs.

## Putting nodes in a graph without drawing them

The editor's clipboard holds nodes as text (Unreal's T3D format). A script can write that text, put it on the clipboard, and a person pastes it into the graph with Ctrl+V, then compiles and saves. We built many graphs this way. The rules we verified:

- **List only the pins that are linked or carry a value.** The node rebuilds the rest; links and default values survive.
- **Object and class defaults go in `DefaultObject=`**, not `DefaultValue=`.
- **A custom event's parameters** need `CustomProperties UserDefinedPin (...)` lines; a `UserDefinedPins=` property is ignored.
- **Purity comes from the function, not the paste.** A cast always pastes as an exec node; a non-const callable function is an exec node and is pruned if its exec pin is left unwired. Some functions that look like getters are exec nodes too: `FindCameraModifierByClass`, `Map_Keys`.
- **A call declared on the wrong class is dropped without a word.** `GetLocalBounds` belongs to `StaticMeshComponent`; declared on `PrimitiveComponent` it vanishes at paste. Count the nodes after every paste.
- **Some functions are not available to Blueprints in this build and are dropped at paste**: `UserWidget.GetRootWidget`, `GetDesiredFocusTarget`, and the pure `Conv_SoftObjectReferenceToObject` (use `LoadAsset_Blocking`, an exec node, instead; it works in the packaged game).
- **A whole function can be pasted** with its signature: the clipboard form is `BPGraph(GraphName="F",GraphType=GT_Function,...,NodesString="...")`, pasted into the Functions list of My Blueprint. One function per paste. Local variables need `PropertyFlags=5`.
- **Re-pasting adds a copy; it never replaces.** Clear the graph first (click the canvas, Ctrl+A, Delete).
- **Calls to custom events pasted together with the events come out orphaned**: the paste resolves them before the events exist. **File > Refresh All Nodes**, then compile.
- **A pasted graph that names a variable the Blueprint does not have crashes the editor at compile.** Add every variable before pasting, and compile before saving: a saved Blueprint that crashes the compiler crashes the editor when it loads.
- **A pure node runs again at every use.** A value that a later step changes (a widget's parent before it is moved) has to be kept in a local variable first.

To check a pasted graph, export the Blueprint as text (`AssetExportTask` with the T3D exporter) and look for `bOrphanedPin=True` and `ErrorMsg=` lines. An export can still show nodes a user deleted; trust the compile log and the play log.

## Skeletons, sockets and reference poses

- **Moving a bone in the skeleton editor does not save.** It only moves the preview. To change a skeletal mesh's reference pose from a script: `mod = unreal.new_object(unreal.SkeletonModifier)`, `mod.set_skeletal_mesh(mesh)`, `mod.set_bone_transform(bone, transform, False)`, `mod.commit_skeleton_to_skeletal_mesh()`, then save. A reimport from FBX puts back whatever pose the FBX holds.
- **Static mesh sockets are simple**: `s = unreal.new_object(unreal.StaticMeshSocket, outer=mesh)`, set `socket_name`, `mesh.add_socket(s)`.
- **Skeleton sockets can be added, the long way.** A skeletal socket's name and bone are read only, and a new socket can never be named, so a named socket has to be a copy of an existing one. `SkeletalMesh.add_socket(socket, True)` copies a socket into the skeleton, but only when the socket's outer is that mesh. `rename_socket` renames every socket of that name the mesh sees, the skeleton's included. Our recipe duplicates the skeleton and mesh into a temporary folder, copies and renames the socket there, and deletes the copies.
- **A rig posed from a Blueprint may still be in its reference pose a few frames later.** Seen in 22 of 55 tries; the cause was not found. Measure places in the editor and ship them as data rather than reading a live rig. A `PoseableMeshComponent` draws new bone transforms only at its next tick, unless `SetLeaderPoseComponent(None, true)` is called after setting them.

## Calls that crash the editor

Each of these closed the editor once:

- **Starting play in Simulate.** `editor_play_simulate` crashes the editor on every map in the kit; start play with `LevelEditorSubsystem.editor_request_begin_play()`.
- **Calling one of the game's static Blueprint functions from Python during play.** Python fills the hidden world context with nothing, and the game reads it. `CppMediator.get_player_item_in_hands_data()` crashed this way. Read a function's signature from its documentation in Python instead, and call it from a Blueprint.
- **Passing `None` to a native editor library.** `unreal.load_asset` with a wrong path returns `None` quietly; `MaterialEditingLibrary.get_used_textures(None)` then crashes. Check every loaded asset.
- **Changing `r.Nanite` during play** on the world map.
- **Editing a Blueprint's defaults or component templates, or a material in use, while play runs.** The live actor is rebuilt and loses its runtime state; a material whose dynamic instance is live crashed the editor on its next use. Stop play first.
- **Saving while play runs** does not crash, but every save returns `False` and the change stays only in memory.

## Where this page comes from

All of it comes from our own scripting of the Zone Kit editor at game versions 2.0.5 to 2.1.0, between October and December 2026. Each crash above was seen at least once.
