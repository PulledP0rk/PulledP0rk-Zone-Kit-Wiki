---
title: Engine commands
description: The engine's console commands in the Zone Kit: the commands on engine classes, every registered command with its help text, and the typed-in commands of the autocomplete list.
order: 3
status: draft
updated: 2026-12-11
game: 2.1.0
---

The engine has three kinds of command. **Functions on engine classes** are typed like the game's X commands, but most of them need an object the game does not create, such as a cheat manager. **Registered commands** are known to the console by name and carry a help text. **Typed-in commands** (`stat`, `show`, `open` and the like) are text the engine reads for itself; the console only knows them through its autocomplete list.

## Commands on engine classes

Grouped by the class they belong to. A command runs only when an object of its class receives console commands: the player controller and its HUD and input do, a cheat manager only once one exists (the game makes none, see the [overview](/console#what-we-have-tested)).

```console functions engine
```

## Registered: names with no prefix

```console registered -
```

## Registered: `r.`

```console registered r
```

## Registered: `a.` to `redirectcollector.`

```console registered a,actorpacksubsystem,ai,animrecorder,assetmanager,assetregistry,assettools,au,audiothread,bink,bp,c,collectionmanager,commonui,concert,contentbrowser,contentpacks,controlrig,cputime,credits,customtimestep,dataregistry,ddc,demo,dp,editor,editordomain,enhancedinput,fab,fname,foliage,fx,gameplaymediaencoder,gameplaytags,gc,gdt,geomcache,geometry,geometrycollection,grass,gsc,highlightrecorder,houdini,imgui,input,ism,landscape,lazyload,leveleditor,livelink,loadtimes,ls,mainframe,mallocleak,mediaio,messagebus,metadata,movierenderpipeline,net,odsc,p,packagetools,pathview,redirectcollector
```

## Registered: `Slate.` to `wp.`

```console registered slate,sm,statetree,stats,taskgraph,teds,tether,tick,timecodeprovider,toolmenus,typedelements,va,vi,visualgraphutils,voice,vred,widget,widgetreflector,windowsapplication,wp
```

## The autocomplete list

The engine's own list of commands to suggest in the console, from `Engine/Config/BaseInput.ini`. Many of them are typed-in commands that exist nowhere else in these lists. The list is the engine's; some entries may not work in the kit.

```console autocomplete
```

## Values the commands take

The parameters of these types take one of these words, or the number beside it.

```console enums engine
```

## Test functions

Functions of the engine's import tests. They are marked as console functions, but no object of theirs receives console commands; they are listed so that nothing is left out.

```console functions tests
```

## Where this page comes from

The Zone Kit at game version 2.1.0. What the lists can miss is on the [overview](/console#what-the-lists-can-miss).

```console source
```
