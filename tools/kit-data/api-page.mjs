// Writes content/blueprints/native-functions.md: every function of the
// game's own code that a Blueprint can call, grouped by subject, from
// data/kit-data/api.json. Run again after the data changes;
// the page is overwritten, so change its words here.
import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..', '..')
const api = JSON.parse(readFileSync(join(root, 'data', 'kit-data', 'api.json'), 'utf8'))
const UPDATED = new Date().toISOString().slice(0, 10)
const counts = new Map()
const modules = new Map()
for (const f of api.game_functions) {
  counts.set(f.owner, (counts.get(f.owner) || 0) + 1)
  modules.set(f.owner, f.module)
}
const owners = [...counts.keys()].sort()

// Sections, first match wins. A class named alone gets its own section.
const SECTIONS = [
  { title: 'The mediator (`UCppMediator`)', about: 'A library of static functions the game\'s Blueprints use to reach its code: items in the player\'s hands, AI events, saves, interface and much more.', test: (o) => o === 'UCppMediator' },
  { title: 'Every game object (`AObj`)', about: 'The class behind every object the game simulates: characters, the player, items in the world.', test: (o) => o === 'AObj' },
  { title: 'The player (`APC`)', about: 'The player character.', test: (o) => o === 'APC' },
  { title: 'Characters (`AAgent`)', about: 'NPCs and creatures.', test: (o) => o === 'AAgent' },
  { title: 'Editor only', about: 'Functions of the editor\'s own modules: usable in editor tools, not in the game.', test: (o) => ['GameDataEditor', 'Stalker2Editor', 'GSCCommandlets'].includes(modules.get(o)) },
  { title: 'Upscalers and frame generation', about: 'The settings objects of the game\'s upscaling, frame generation and latency options.', test: (o) => o.startsWith('UGSCReX') },
  { title: 'Anomalies and world effects', about: 'Anomalies, emissions, gas, scanners and the other things that act on the world.', test: (o) => ['Anomal', 'EMP', 'Gas', 'Fog', 'Teleport', 'Topaz', 'Stasis', 'Centrifuge', 'Telekinetic', 'Strand', 'VolumeForEffects', 'Weather', 'Water', 'Phantom', 'Poltergeist', 'RatSwarm'].some((w) => o.includes(w)) },
  { title: 'Interactive objects', about: 'Things the player uses: doors, code locks, ladders, beds, stashes, containers, lamps, valves.', test: (o) => ['Interact', 'Door', 'Codelock', 'CodeComponent', 'Ladder', 'Bed', 'Stash', 'Container', 'LightBulb', 'Projector', 'Destructible', 'HoldComponent', 'SingleClick', 'Valve', 'Monitor', 'ItemGive', 'ItemUsage', 'Lamp'].some((w) => o.includes(w)) },
  { title: 'Interface', about: 'Widgets and screens.', test: (o) => ['View', 'Widget', 'Popup', 'Setting', 'Modio', 'Dialogue', 'Text', 'Image', 'Menu', 'Credits', 'Video', 'StatPanel', 'Upgrade', 'Selector', 'ProgressBar', 'Spline', 'Switcher', 'CheckBox', 'Platform'].some((w) => o.includes(w)) },
  { title: 'Quests, dialogs and factions', about: 'Quest data, dialogs, faction wars and signals.', test: (o) => ['Quest', 'Dialog', 'Faction', 'Signal', 'Presentation'].some((w) => o.includes(w)) },
  { title: 'Components, libraries and the rest', about: 'Everything else: components that characters and objects carry, function libraries, subsystems and events.', test: () => true },
]
const placed = new Map()
for (const o of owners) placed.set(o, SECTIONS.findIndex((s) => s.test(o)))

const total = api.game_functions.length
let md = `---
title: The game's Blueprint functions
description: Every function of the game's own code that a Blueprint can call or implement, by class, with its parameters, what it returns, and GSC's description where there is one.
order: 300
status: draft
updated: ${UPDATED}
game: ${api.game}
---

These are the functions GSC's code offers to Blueprints: ${total.toLocaleString('en-US')} of them on ${owners.length} classes. In the Blueprint editor they appear in the node menu under the name shown here (a function's name split into words, unless GSC gave it another), and the pins are its parameters. The engine's own functions are not listed here; the editor's node menu shows them.

How to read a row:

- **Call** is an ordinary function node with execution pins. **Pure** has no execution pins and runs when its result is needed. **Event a Blueprint implements** is a function your Blueprint can override, which the game calls.
- **Static** functions belong to the class itself; call them from any Blueprint without an object. The others need an object of that class as their target.
- A function that **takes a world context** has a hidden pin the Blueprint fills in for you. Called from Python in the editor, that pin is empty: calling such a function from Python crashed the editor for us (\`UCppMediator\`'s function for the item in the player's hands, during play). Call them from a Blueprint.
- The description is GSC's. Most functions have none; then the name and the parameters are all there is.

`
SECTIONS.forEach((s, i) => {
  const list = owners.filter((o) => placed.get(o) === i)
  if (!list.length) return
  md += `## ${s.title}\n\n${s.about}\n\n`
  // A section holds up to about 300 functions (the search index reads a heading at a time).
  let chunk = []
  let n = 0
  const flush = () => {
    if (!chunk.length) return
    md += `\`\`\`kit api ${chunk.join(',')}\n\`\`\`\n\n`
    chunk = []
    n = 0
  }
  for (const o of list) {
    if (n + counts.get(o) > 300) flush()
    chunk.push(o)
    n += counts.get(o)
  }
  flush()
})
md += `## Where this page comes from

Every function a Blueprint can see in the Zone Kit at game version 2.1.0. The console commands among them are on [Console Commands](/console). The note about Python and the world context is our own testing.
`
writeFileSync(join(root, 'content', 'blueprints', 'native-functions.md'), md)
console.log(`wrote content/blueprints/native-functions.md (${total} functions, ${owners.length} classes)`)
