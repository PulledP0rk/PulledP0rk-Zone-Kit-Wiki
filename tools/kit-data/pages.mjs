// Writes the sheet pages of the Interface and Blueprints and Editor sections:
// one sheet for every Blueprint and widget in data/kit-data/blueprints.json,
// on the page its folder and kind give it. Each page is written whole from
// the definitions below (title, intro, which Blueprints): edit them here, not
// in the page, then run
//
//   node tools/kit-data/pages.mjs
//
// The hand-written pages of the two sections (each index.md and the guide
// pages) are not touched.

import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const repo = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const data = JSON.parse(readFileSync(join(repo, 'data', 'kit-data', 'blueprints.json'), 'utf8'))
const FENCE = '```'
const UI = 'GameLite/FPS_Game/UIRemaster'
const under = (folder, ...prefixes) => prefixes.some((p) => folder === p || folder.startsWith(`${p}/`))
const widget = (b) => b.cls === 'WidgetBlueprint'
const plain = (b) => b.cls === 'Blueprint'

/* Pages, in the order a Blueprint is matched: the first page whose rule
   takes it gets its sheet. The last page of each section takes the rest. */
const PAGES = [
  // ── Interface ──
  {
    dir: 'interface', slug: 'hud', title: 'HUD widgets', order: 10,
    description: 'Every widget of the in-game HUD: crosshairs, ammo counter, compass, quick slots, stat panel, threat indicator, hints, interaction prompts, notifications and the screens laid over play.',
    intro: 'The widgets drawn over play: what the player sees without opening a menu. Each sheet below is one Widget Blueprint: the native class it extends, the variables and functions it adds, and its widget tree with every widget, what it shows and where it sits in its panel.\n\nMost of these build on a native class of the game (`/Script/Stalker2`): the C++ class decides when the widget shows and what data it gets; the Blueprint lays it out and animates it.',
    take: (b) => widget(b) && (under(b.folder, `${UI}/HUD`, `${UI}/View/Interact`, `${UI}/View/Binoculars`, `${UI}/View/Notification`, `${UI}/Fade`, `${UI}/Sleep`, `${UI}/WaterElement`)),
  },
  {
    dir: 'interface', slug: 'inventory', title: 'Inventory widgets', order: 20,
    description: 'Every widget of the inventory, trade and stash screens, the item tooltip and stat panels, the in-hand attachment selector, item selector and inspect view.',
    intro: 'The inventory and everything that shows items: the grid, the item slots and their pictures, tooltips and stat bars, trade and stash, the quick item selector, the in-hand attachment selector and the inspect view.\n\nHow an item\'s picture is built (its size per number of cells, and the layers a weapon\'s picture is made of) is on [Pictures and icons](/art/pictures).',
    take: (b) => widget(b) && under(b.folder, `${UI}/Inventory`, `${UI}/View/AttachSelector`, `${UI}/View/ItemSelector`, `${UI}/Inspect`),
  },
  {
    dir: 'interface', slug: 'upgrade-screen', title: 'Upgrade screen widgets', order: 30,
    description: 'Every widget of the technician\'s upgrade screen: the weapon and armor picture with its layers, the upgrade sections, the upgrade dots and their tooltips.',
    intro: 'The upgrade screen, where a technician installs upgrades. It is part of the PDA folder in the kit. The screen shows the item\'s picture with its upgrade layers, and the upgrades in sections of dots.\n\nWhat we learned of how it works, from the game\'s code and from building on it, is on [The upgrade screen](/interface/upgrade-screen-guide).',
    take: (b) => widget(b) && under(b.folder, `${UI}/PDA/Upgrade`),
  },
  {
    dir: 'interface', slug: 'pda', title: 'PDA widgets', order: 40,
    description: 'Every widget of the PDA: the world map and its markers, the journal of quests, notes, statistics, tutorials and the marker selector.',
    intro: 'The PDA: the world map with its markers and legend, the quest journal, notes, the player\'s statistics, the tutorial archive and the selector for the player\'s own markers. The upgrade screen, which the kit keeps in the same folder, has [a page of its own](/interface/upgrade-screen).',
    take: (b) => widget(b) && under(b.folder, `${UI}/PDA`),
  },
  {
    dir: 'interface', slug: 'dialogue', title: 'Dialogue and tutorial widgets', order: 50,
    description: 'Every widget of conversations (the dialogue window and quick answers), the task list, tutorials, the navigation panel and the guitar.',
    intro: 'The widgets of talking to characters, and the other panels that sit over play while the player chooses something: the dialogue window and its answers, the quick-answer dialogue, the task list, tutorial pop-ups, the navigation panel and the guitar.',
    take: (b) => widget(b) && under(b.folder, `${UI}/Dialogue`, `${UI}/MenuWidget`, `${UI}/View/Tutorials`, `${UI}/NavigationPanel`, `${UI}/View/Guitar`),
  },
  {
    dir: 'interface', slug: 'settings-menu', title: 'Settings menu widgets', order: 60,
    description: 'Every widget of the settings menu: its pages, every kind of setting row, and the controls and key binding screens.',
    intro: 'The settings menu: the page for each group of settings, the rows a setting can be (a list, a slider, a check box, a percentage) and the controls and key binding screens. Which keys the game binds by default is on [Input](/interface/input).',
    take: (b) => widget(b) && under(b.folder, `${UI}/View/Settings`),
  },
  {
    dir: 'interface', slug: 'menus', title: 'Menu widgets', order: 70,
    description: 'Every widget of the main and pause menus, saving and loading, pop-ups, the start-up and loading screens, credits, the licence screen and the benchmark.',
    intro: 'The screens outside play: the start-up screens, the main menu and its sub-pages, the pause menu, saving and loading, every pop-up, loading screens, credits, the licence agreement, the idle screen, video and the benchmark menu.',
    take: (b) => widget(b) && (under(b.folder, `${UI}/View/MenuMainView`, `${UI}/View/MenuSubView`, `${UI}/View/PauseMenu`, `${UI}/View/SaveLoad`, `${UI}/View/Popup`, `${UI}/InitScreens`, `${UI}/Credits`, `${UI}/View/EULA`, `${UI}/View/IdleScreen`, `${UI}/BenchmarkMenu`, 'GameLite/FPS_Game/UI') || b.folder === `${UI}/View`),
  },
  {
    dir: 'interface', slug: 'modio', title: 'Mod browser widgets', order: 80,
    description: 'Every widget of the in-game mod browser built on mod.io: browsing, a mod\'s page, collections, filters, notifications and the mod.io style assets.',
    intro: 'The game\'s in-game mod browser, built on the mod.io plugin. These widgets extend mod.io\'s own UI classes (`/Script/ModioUI`) as much as the game\'s. The style Blueprints that colour and size them are on [UI Blueprints](/blueprints/ui).',
    take: (b) => widget(b) && under(b.folder, `${UI}/View/Modio`),
  },
  {
    dir: 'interface', slug: 'common-widgets', title: 'Common widgets', order: 90,
    description: 'The widgets the game\'s screens are built from: buttons, menu buttons, hints, progress bars, rich text and every other shared widget.',
    intro: 'The small widgets every screen reuses: buttons and menu buttons, the key and button hints, progress bars, rich text that a setting can change, the language picker, and the remaining widgets of the game\'s UI folder.',
    take: (b) => widget(b) && under(b.folder, 'GameLite/FPS_Game'),
  },
  // ── Blueprints and Editor ──
  {
    dir: 'blueprints', slug: 'interactive-objects', title: 'Interactive objects', order: 10,
    description: 'Every Blueprint of the objects a player uses in the world: doors, buttons, levers, valves, locks, containers, beds, generators, lights that switch, traps, stashes and packs of items.',
    intro: 'The objects in the world that the player can use. They build on the game\'s native `InteractableObject` and its relatives; a family shares a base Blueprint (`BP_OpeningContainer`, `BP_Light_Param`, `BP_Valve_Base`), and each variant sets its mesh, sound and values. The pack-of-items placeholders are the boxes and piles that spawn loot.',
    take: (b) => plain(b) && under(b.folder, '_STALKER2/GameDesign/InteractiveObjects', '_STALKER2/GameDesign/InteractiveObjectsVersionComponents', '_STALKER2/GameDesign/DestructibleStash', '_STALKER2/GameDesign/Stash', '_STALKER2/GameDesign/PackOfItems', 'GameLite/Blueprints/Interactable', 'GameLite/Blueprints/Ladder', '_STALKER2/GameDesign/BoosFightInteractables'),
  },
  {
    dir: 'blueprints', slug: 'quest-objects', title: 'Quest objects', order: 20,
    description: 'Every Blueprint of the objects quests use: radios, elevators, locators, emitters, notes, laptops and the one-off machines of the main story.',
    intro: 'Interactive objects made for quests: the radios that play broadcasts, elevators, the scanners and locators of the main story, notes the player reads, and machines that appear in one quest. Most build on the same native classes as the [interactive objects](/blueprints/interactive-objects).',
    take: (b) => plain(b) && under(b.folder, '_STALKER2/GameDesign/QuestInteractiveObjects'),
  },
  {
    dir: 'blueprints', slug: 'characters-and-ai', title: 'Characters and AI', order: 30,
    description: 'Every Blueprint of the player, human NPCs and mutants, and of the navigation areas the AI uses.',
    intro: 'The characters: the player, human NPCs and every mutant, each a Blueprint on the game\'s native character classes, and the navigation areas (`NavArea_Scripted`) that tell the AI where it may walk. A character\'s numbers (health, damage, senses) are in the config files, on [NPCs](/config/npcs) and [Mutants](/config/mutants); the Blueprint gives it a body, components and effects.',
    take: (b) => plain(b) && under(b.folder, 'GameLite/Blueprints/Characters', 'GameLite/Blueprints/AI'),
  },
  {
    dir: 'blueprints', slug: 'anomalies-and-artifacts', title: 'Anomalies and artifacts', order: 40,
    description: 'Every Blueprint of the anomalies, the artifacts in the world, telekinetic shields, teleports and the psy effects.',
    intro: 'Anomalies, the artifacts they make, and the other powers of the Zone: telekinetic shields and teleports. An anomaly\'s damage and timings are in the config files ([Anomalies and emissions](/config/anomalies-and-emissions)); its Blueprint holds the effects, sounds and traces.',
    take: (b) => plain(b) && under(b.folder, 'GameLite/Blueprints/Anomalies', 'GameLite/Blueprints/Artifact', 'GameLite/Blueprints/TelekineticShields', 'GameLite/Blueprints/Teleport', 'GameLite/Blueprints/CameraModifiers', '_Stalker_2/VFX/Anomalies'),
  },
  {
    dir: 'blueprints', slug: 'weapons-and-projectiles', title: 'Projectiles, grenades and camera shakes', order: 50,
    description: 'Every Blueprint of projectiles by ammunition, grenades, bolts and the Gauss gun, and every camera shake, weapon recoil shake included.',
    intro: 'What leaves a weapon and what it does to the camera: a projectile Blueprint for each ammunition that flies as an object, grenades and bolts, and the camera shakes of firing, explosions and the binoculars. Which shake a weapon plays is set in its config entry ([Weapons](/config/weapons)).',
    take: (b) => plain(b) && under(b.folder, 'GameLite/Blueprints/Projectiles', 'GameLite/Blueprints/Grenades', 'GameLite/Blueprints/Bolts', 'GameLite/Blueprints/Weapons', 'GameLite/Resources/CameraShake', 'GameLite/Resources/AdaptiveTriggers', '_Stalker_2/Blueprints/Attachment_LaserAim'),
  },
  {
    dir: 'blueprints', slug: 'lights', title: 'Lights', order: 60,
    description: 'Every light Blueprint the levels place: lamps by kind, fake lights, garlands, spatial bubbles, global illumination and post-process helpers.',
    intro: 'The lights of the levels. A lamp Blueprint pairs a light with its model and its behaviour (flicker, switching, damage); most build on `BP_Light_Param`. The `Lights_Ready` folder holds the set the levels use.',
    take: (b) => plain(b) && under(b.folder, '_Stalker_2/Blueprints/Lights', '_Stalker_2/Blueprints/Lights_Ready', 'light', '_Stalker_2/light'),
  },
  {
    dir: 'blueprints', slug: 'world-and-effects', title: 'World, environment and effects', order: 70,
    description: 'Every Blueprint of the level\'s furniture: water, weather and sky helpers, environment effects, destructible objects, roads and wires, level design tools and the Blueprints of the world map and cutscenes.',
    intro: 'The Blueprints levels are built with, beyond lights: water bodies, environment effects, destructible objects, roads, railways and wires, level design helpers, and the Blueprints kept with the world map and the cutscenes.',
    take: (b) => plain(b) && under(b.folder, '_Stalker_2/VFX', '_Stalker_2/nature', '_Stalker_2/Materials', '_Stalker_2/Blueprints/DestructibleObjects', '_Stalker_2/Blueprints/LevelDesign', '_Stalker_2/maps', '_Stalker_2/Cutscenes', '_Stalker_2/props', '_Stalker_2/vehicle', '_Stalker_2/architecture', '_Stalker_2/Blueprints/ElectricNet', '_Stalker_2/Blueprints/RailwayRoads', '_Stalker_2/Blueprints/Road', '_Stalker_2/Blueprints/Roads_Beauty', '_Stalker_2/Blueprints/Wires', '_Stalker_2/Blueprints/BlackBoxes', '_STALKER2/GameDesign/FogVolume', '_STALKER2/GameDesign/Time', 'VolumetricClouds', 'GameLite/Blueprints/EngineSky', '_Stalker_2/Destructible'),
  },
  {
    dir: 'blueprints', slug: 'ui', title: 'UI Blueprints', order: 80,
    description: 'The Blueprints of the UI folder that are not widgets: mod.io style assets, the style manager and the other UI helpers.',
    intro: 'Blueprints kept with the game\'s UI that are not widgets: mostly the style assets of the mod browser (text, image, button and progress bar styles of mod.io\'s UI), and the style manager. The widgets themselves are in the [Interface](/interface) section.',
    take: (b) => plain(b) && under(b.folder, 'GameLite/FPS_Game'),
  },
  {
    dir: 'blueprints', slug: 'animation-blueprints-weapons', title: 'Animation Blueprints: player, weapons and items', order: 85,
    description: 'Every Animation Blueprint of the player and of what the player holds: the player\'s arms and their layers, each weapon, attachment, grenade, knife and consumable.',
    intro: 'The Animation Blueprints of first person: the player\'s own (with its animation layers and linked graphs), one for each weapon and attachment that moves, and those of grenades, the knife, the bolt and the consumables. A weapon\'s collection names the Animation Blueprint and the layers the player uses with it ([Player animation collections](/animation/player-collections)); the rig each one is for is on its sheet in [Animation](/animation).',
    take: (b) => (b.cls === 'AnimBlueprint' || b.cls === 'ControlRigBlueprint') && under(b.folder, '_STALKER2/Animations/Player', '_STALKER2/Animations/Weapons', '_STALKER2/Animations/Attaches', '_STALKER2/Animations/item'),
  },
  {
    dir: 'blueprints', slug: 'animation-blueprints', title: 'Animation Blueprints: characters, creatures and objects', order: 90,
    description: 'Every Animation Blueprint and Control Rig not of first person: human characters and faces, every mutant, interactive objects, and the templates.',
    intro: 'The Animation Blueprints that pose everything the player does not hold: human characters and their faces, every mutant and animal, the doors, levers and quest machines that move, and the templates the others start from. The skeleton each one is for is on its rig\'s sheet in [Animation](/animation).',
    take: (b) => b.cls === 'AnimBlueprint' || b.cls === 'ControlRigBlueprint',
  },
  {
    dir: 'blueprints', slug: 'editor-tools', title: 'Editor tools', order: 100,
    description: 'Every editor utility widget and tool Blueprint GSC shipped in the kit: content validators, prefab and window tools, costume generator, asset tagging, performance capture and more.',
    intro: 'Tools GSC built for the editor and left in the kit: editor utility widgets (run them from the content browser with right click, **Run Editor Utility Widget**), and Blueprints that help build or check content. Some need data or folders that only GSC has; the sheets show what each one is made of.',
    take: (b) => b.cls === 'EditorUtilityWidgetBlueprint' || b.cls === 'WidgetBlueprint' || under(b.folder, '_Stalker_2/TechArt', '_Stalker_2/Blueprints', 'GameLite/Blueprints/Editor', 'GameLite/JiraBookmarks', 'BarbedWireSplineTool', 'Noted_Pro', '_STALKER2/Audio'),
  },
  {
    dir: 'blueprints', slug: 'other-blueprints', title: 'Other Blueprints', order: 110,
    description: 'Every Blueprint not on another page of this section: test assets, the game design root, animation helpers and the remaining one-offs.',
    intro: 'The Blueprints that belong to no larger group: test assets, helpers kept with animations, the error reference stand-ins, and one-offs.',
    take: () => true,
  },
]

const assigned = new Map(PAGES.map((p) => [p, []]))
for (const b of data.blueprints) {
  const page = PAGES.find((p) => p.take(b))
  assigned.get(page).push(b)
}
const nameCount = new Map()
for (const b of data.blueprints) nameCount.set(b.name, (nameCount.get(b.name) || 0) + 1)

for (const page of PAGES) {
  const list = assigned.get(page).sort((a, b) => (a.folder === b.folder ? (a.name < b.name ? -1 : 1) : a.folder < b.folder ? -1 : 1))
  // The folder headings: the path below the part every Blueprint here shares.
  const shared = (() => {
    if (!list.length) return ''
    let parts = list[0].folder.split('/')
    for (const b of list) {
      const own = b.folder.split('/')
      let i = 0
      while (i < parts.length && i < own.length && parts[i] === own[i]) i++
      parts = parts.slice(0, i)
    }
    return parts.join('/')
  })()
  const out = ['---', `title: ${page.title}`, `description: ${page.description}`, `order: ${page.order}`, 'status: draft', 'updated: 2026-12-09', 'game: 2.1.0', '---', '', page.intro, '']
  out.push(`${list.length === 1 ? 'One Blueprint is' : `${list.length.toLocaleString('en-US')} Blueprints are`} on this page${shared ? `, all under \`/Game/${shared}\`` : ''}. How to read a sheet is on [Blueprints and Editor](/blueprints#how-to-read-a-sheet).`, '')
  out.push('## Side by side', '', `${FENCE}kit blueprints here`, FENCE, '')
  let folder = null
  const seen = new Set()
  for (const b of list) {
    if (b.folder !== folder) {
      folder = b.folder
      const label = shared && folder.startsWith(shared) ? folder.slice(shared.length).replace(/^\//, '') || folder.split('/').pop() : folder
      out.push(`## ${label}`, '')
    }
    let heading = b.name
    if (seen.has(heading)) heading = `${b.name} (${b.folder.split('/').pop()})`
    seen.add(heading)
    out.push(`### ${heading}`, '', `${FENCE}kit blueprint ${nameCount.get(b.name) > 1 ? b.package : b.name}`, FENCE, '')
  }
  out.push('## Where this page comes from', '', `${FENCE}kit source`, FENCE, '')
  writeFileSync(join(repo, 'content', page.dir, `${page.slug}.md`), out.join('\n'))
  console.log(`${page.dir}/${page.slug}: ${list.length}`)
}
