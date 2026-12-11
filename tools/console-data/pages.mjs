// Writes the reference pages of the Console Commands section from
// data/console-data/console.json: the game's X commands, the engine's
// commands, and the console variables split over pages by prefix.
//
//   node tools/console-data/pages.mjs
//
// The overview (content/console/index.md) and the quality-levels page are
// written by hand; everything this script writes is overwritten when it runs
// again, so change intros and notes here, not in the pages.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..', '..')
const outDir = join(root, 'content', 'console')
const d = JSON.parse(readFileSync(join(root, 'data', 'console-data', 'console.json'), 'utf8'))
const UPDATED = new Date().toISOString().slice(0, 10)
const variables = d.objects.filter((o) => o.kind === 'variable')
const registered = d.objects.filter((o) => o.kind === 'command')
const prefixOf = (name) => (name.includes('.') ? name.slice(0, name.indexOf('.')).toLowerCase() : '-')
const lower = (s) => s.toLowerCase()
const byName = (a, b) => (lower(a.name) < lower(b.name) ? -1 : lower(a.name) > lower(b.name) ? 1 : 0)
/** A heading never holds more names than this (the search index reads a heading at a time). */
const CHUNK = 300

function front(title, description, order) {
  return `---\ntitle: ${title}\ndescription: ${description}\norder: ${order}\nstatus: draft\nupdated: ${UPDATED}\ngame: ${d.game}\n---\n\n`
}
const sourceSection = '## Where this page comes from\n\nThe Zone Kit at game version 2.1.0. What the lists can miss is on the [overview](/console#what-the-lists-can-miss).\n\n```console source\n```\n'

// ── The game's X commands ───────────────────────────────────────────────────
// Notes from our own testing. A note must name a command of its group.
const NOTES = {
  items: {
    XSpawnItemNearPlayerBySID: 'Tested in play mode, and in the packaged game run from a Blueprint with `ExecuteConsoleCommand`: drops the item next to the player. The first item spawned after a level loads can come out broken (at the world origin, with a fallback model); spawn again once the level has settled.',
    XSpawnItemInCoordinatesBySID: 'Tested in play mode: drops the item at that position, in centimetres in world space.',
    XApplyUpgradeBySID: 'Tested: applies to the first item with that prototype ID the player carries, the backpack first and then the 17 equipment slots, and to that one item only. Items on the ground are never touched.',
    XRevertUpgradeBySID: 'Tested: takes the upgrade off again; finds the item the same way as `XApplyUpgradeBySID`.',
    XApplyMainHandWeaponUpgradeBySID: 'Tested: applies to the weapon in hand and swaps its parts at once. Does nothing for an upgrade the player has not earned; `XApplyUpgradeBySID` works on the weapon in hand too.',
    XCreateItemInInventoryByID: 'Takes an object ID (`ObjUID`) as well as the prototype ID. Never guess an ID argument.',
    XPrintInventory: 'Tested: a wrong ID crashed the editor. Never guess an ID argument.',
  },
  npcs: {
    XSpawnObjBySID: 'Tested in play mode: spawns a character by prototype ID and rank. On a test map with no navigation mesh nothing appeared.',
  },
  saves: {
    XReloadGameData: 'Tested in play mode: it did nothing, and reloading data around play crashed the editor twice. After a config change stop play and press Play again; every Play applies the config patches anew.',
    XRunEngineCommand: 'Read from its name: runs an engine console command given as text.',
  },
}
const GROUP_ABOUT = {
  interface: 'Popups, the HUD, the inventory screens, language, achievements and statistics, DLC and mod.io.',
  saves: 'Saving and loading, files, game data, profiling and other system commands.',
  quests: 'Quests and quest nodes, global variables, dialogs, notes, map markers, doors and code locks.',
  world: 'The clock, the weather, emissions and anomalies.',
  items: 'Spawning items, upgrades and attachments, durability, money and stashes.',
  npcs: 'Spawning, killing and moving characters, A-Life, factions, relations, lairs and AI features.',
  player: 'God mode, flying, teleporting, the camera and the player\'s state.',
  debug: 'Debug drawing and the commands that fit no other group.',
}
{
  let md = front('The game\'s X commands', 'Every console command GSC built into the game (the X commands): how to type each one, its parameters and their types, whether the retail game has it, and what we have tested.', 2)
  md += 'GSC\'s own console commands all start with `X`. They are typed like any console command: the name, then the parameters separated by spaces, in the order shown. A parameter named `...SID` takes the ID of a config entry (a prototype ID such as `GunAK74_ST`); one named `...UID` takes the ID of an object in the running game, which these lists cannot give you.\n\n'
  md += 'The kit gives each command\'s name and its parameters with their types and default values, and nothing about what it does: there is no help text for these commands in the kit. The notes are our own testing; a command with no note is described by its name only. The groups are made from the words in the names, to make the list easier to read; they say nothing more than that.\n\n'
  md += 'Before using them, read [how to run them](/console#running-the-game-s-x-commands): in the editor they belong to the game\'s console managers, and typed into the editor\'s console they can reach the wrong world.\n\n'
  for (const g of d.groups) {
    md += `## ${g.title}\n\n${GROUP_ABOUT[g.id]}\n\n\`\`\`console commands ${g.id}\n`
    for (const [name, note] of Object.entries(NOTES[g.id] || {})) md += `${name}: ${note}\n`
    md += '```\n\n'
  }
  md += '## Values the commands take\n\nThe parameters of these types take one of these words, or the number beside it.\n\n```console enums game\n```\n\n'
  md += sourceSection
  writeFileSync(join(outDir, 'game-commands.md'), md)
}

// ── Chunked sections ────────────────────────────────────────────────────────
/** Headings for a list of names under one prefix: one, or one per CHUNK. */
function chunks(list) {
  const out = []
  for (let i = 0; i < list.length; i += CHUNK) out.push(list.slice(i, i + CHUNK))
  return out
}
/** Two letters after the prefix, for a heading such as `r.` Ab to Cl. */
const tail = (name) => {
  const dot = name.indexOf('.')
  return name.slice(dot + 1, dot + 3)
}
/** Sections of `kind` blocks for the given prefixes: big prefixes alone and
 *  cut into chunks, small ones gathered. */
function sections(list, prefixes, kind) {
  const by = new Map()
  for (const o of list) {
    const p = prefixOf(o.name)
    if (!prefixes.includes(p)) continue
    if (!by.has(p)) by.set(p, [])
    by.get(p).push(o)
  }
  let md = ''
  const order = [...by.keys()].sort((a, b) => by.get(b).length - by.get(a).length || (a < b ? -1 : 1))
  const big = order.filter((p) => by.get(p).length >= 40)
  const small = order.filter((p) => by.get(p).length < 40).sort()
  const label = (p) => (p === '-' ? 'names with no prefix' : `\`${by.get(p)[0].name.slice(0, by.get(p)[0].name.indexOf('.') + 1)}\``)
  for (const p of big) {
    const parts = chunks(by.get(p).sort(byName))
    for (const part of parts) {
      const head = parts.length === 1 ? label(p) : `${label(p)} ${tail(part[0].name)} to ${tail(part[part.length - 1].name)}`
      const range = parts.length === 1 ? '' : ` from ${part[0].name} to ${part[part.length - 1].name}`
      md += `## ${head}\n\n\`\`\`console ${kind} ${p}${range}\n\`\`\`\n\n`
    }
  }
  // Small prefixes: gathered into sections of up to CHUNK names.
  let group = []
  let size = 0
  const flush = () => {
    if (!group.length) return
    const names = group.map(label)
    const head = names.length <= 6 ? names.join(', ') : `${names[0]} to ${names[names.length - 1]}`
    md += `## ${head}\n\n\`\`\`console ${kind} ${group.join(',')}\n\`\`\`\n\n`
    group = []
    size = 0
  }
  for (const p of small) {
    if (size + by.get(p).length > CHUNK) flush()
    group.push(p)
    size += by.get(p).length
  }
  flush()
  return md
}

// ── Variables, by family of prefixes ────────────────────────────────────────
const FAMILIES = [
  { slug: 'rendering-variables', title: 'Rendering variables', order: 20, split: 1100, about: 'The renderer: lighting, shadows, Nanite, Lumen, upscalers, post-processing, the graphics card interfaces.', prefixes: ['r', 'rhi', 'rhipoolallocator', 'd3d12', 'd3d11', 'opengl', 'sg', 'tex', 'shaderpipeline', 'gpusort', 'nnedenoiser', 'nne', 'renderdoc', 'xr', 'vr', 'mobile', 'g', 'wg', 'va', 'compat'] },
  { slug: 'world-variables', title: 'World, streaming and foliage variables', order: 30, about: 'World Partition, level streaming, landscape, grass and foliage, the game\'s weather controller and world systems.', prefixes: ['wp', 'landscape', 'grass', 'foliage', 'fg', 'levelstreaming', 'levelinstance', 's', 'actorpacksubsystem', 'weathercontroller', 'splines', 'ls', 'ism', 'lwi', 'emission', 'environmentmanager', 'soapbubble', 'lightningball', 'celllocksystem', 'lod', 'sm', 'obj', 'optim', 'fasttravel', 'alife', 'campaignmanager', 'saveloadmanager', 'credits', 'crashreport', 'dl'] },
  { slug: 'physics-variables', title: 'Physics, cloth and destruction variables', order: 40, about: 'Chaos physics, cloth, destruction and physics networking.', prefixes: ['p', 'np2', 'chaos', 'cloth', 'clusterunion', 'physicsinteraction', 'geometrycache', 'geomcache', 'groomcache'] },
  { slug: 'ai-variables', title: 'AI, gameplay and input variables', order: 50, about: 'AI and navigation (both the engine\'s and the game\'s), gameplay cameras, shooting, controllers and input.', prefixes: ['ai', 'gdt', 'behaviortree', 'mass', 'statetree', 'gameplaydebugger', 'aibeh', 'ailuminance', 'sc', 'ca', 'gameplaytags', 'shooting', 'visionscanner', 'gameplaycameras', 'gameplaycontrolrotation', 'controller', 'playercontroller', 'input', 'enhancedinput', 'commoninput', 'gameinput', 'xinput', 'xdialog', 'razer'] },
  { slug: 'animation-variables', title: 'Animation and sequence variables', order: 60, about: 'Animation, Control Rig, Sequencer and cinematics, recording and Live Link.', prefixes: ['a', 'anim', 'controlrig', 'rigvm', 'sequencer', 'moviescene', 'levelsequence', 'actorsequence', 'takerecorder', 'animrecorder', 'constraints', 'livelink', 'skinweightprofilemanager', 'skeletalmesh'] },
  { slug: 'effects-and-audio-variables', title: 'Effects and audio variables', order: 70, about: 'Niagara effects, sound, voice and video.', prefixes: ['fx', 'niagara', 'computekernel', 'au', 'audiothread', 'audiocommand', 'voice', 'bink', 'eosvoicechat', 'imgmedia', 'mediaio'] },
  { slug: 'editor-variables', title: 'Editor and tool variables', order: 80, about: 'The editor itself and its tools: VR editing, viewport interaction, importing, cooking, Blueprints, modeling, assets, Houdini and USD.', prefixes: ['vred', 'vi', 'teds', 'concert', 'editor', 'cook', 'interchange', 'bp', 'modeling', 'assetregistry', 'assettools', 'contentbrowser', 'sceneoutliner', 'toolmenus', 'detailspanel', 'propertyeditor', 'placementmode', 'typedelements', 'houdini', 'houdiniengine', 'usd', 'dataprep', 'ds', 'fab', 'assetview', 'pathview', 'objecttools', 'packagetools', 'collections', 'collectionmanager', 'widgetreflector', 'unrealed', 'transbuffer', 'editorpaths', 'editordomain', 'leveleditor', 'mainframe', 'assetmanagereditor', 'umgeditor', 'sourcecontrol', 'sourcecontrolassetdatacache', 'unrealrevisioncontrol', 'gizmos', 'contextmenu', 'rcontextmenu', 'curveeditor', 'settingseditor', 'outputlogmodule', 'messagelog', 'materialbaking', 'meshmergeutilities', 'materialutilities', 'assetheaderpatcher', 'assetdatasource', 'questtool', 'visualgraphutils', 'approximateactors', 'movierenderpipeline', 'moviepipeline', 'odsc', 'ddc', 'contentpacks', 'msp'] },
]
const claimed = new Set(FAMILIES.flatMap((f) => f.prefixes))
const rest = [...new Set(variables.map((o) => prefixOf(o.name)))].filter((p) => !claimed.has(p))
FAMILIES.push({ slug: 'engine-variables', title: 'Engine, network and interface variables', order: 90, about: 'Everything else: the engine core, memory and loading, networking, Slate and UMG, ticking and threads, and the smaller groups.', prefixes: rest })

for (const fam of FAMILIES) {
  const list = variables.filter((o) => fam.prefixes.includes(prefixOf(o.name)))
  const intro = `${fam.about} ${list.length.toLocaleString('en-US')} variables. How to read the tables is on the [overview](/console#reading-the-variable-tables); the game's own variables are marked \`game\`.\n\n`
  // A very long family is cut into pages of about `split` names, at section boundaries.
  const body = sections(list, fam.prefixes, 'variables')
  if (!fam.split) {
    writeFileSync(join(outDir, `${fam.slug}.md`), front(fam.title, `Every ${fam.title.toLowerCase().replace(' variables', ' console variable')} of the Zone Kit: type, default, flags, retail, what the kit's config sets, and the help text.`, fam.order) + intro + body + sourceSection)
    continue
  }
  const parts = body.split('\n## ').map((s, i) => (i === 0 ? s : `## ${s}`)).filter((s) => s.trim() !== '')
  const pages = []
  let cur = []
  let n = 0
  for (const s of parts) {
    const spec = s.slice(s.indexOf('```console variables ') + 21, s.indexOf('\n', s.indexOf('```console variables ')))
    const words = spec.split(' ')
    const prefixes = words[0].split(',')
    let size = 0
    const names = []
    for (const o of list) {
      if (!prefixes.includes(prefixOf(o.name))) continue
      const from = words.indexOf('from') === -1 ? null : lower(words[words.indexOf('from') + 1])
      const to = words.indexOf('to') === -1 ? null : lower(words[words.indexOf('to') + 1])
      if (from !== null && lower(o.name) < from) continue
      if (to !== null && lower(o.name) > to) continue
      size++
      names.push(o.name)
    }
    names.sort((a, b) => (lower(a) < lower(b) ? -1 : 1))
    if (n + size > fam.split && cur.length) { pages.push(cur); cur = []; n = 0 }
    cur.push({ s, first: names[0], last: names[names.length - 1] })
    n += size
  }
  if (cur.length) pages.push(cur)
  pages.forEach((secs, i) => {
    const slug = i === 0 ? fam.slug : `${fam.slug}-${i + 1}`
    const title = pages.length === 1 ? fam.title : `${fam.title} (${i + 1} of ${pages.length})`
    const first = secs[0].first
    const last = secs[secs.length - 1].last
    const lead = pages.length === 1 ? intro : `${intro}This part: from \`${first}\` to \`${last}\`.\n\n`
    writeFileSync(join(outDir, `${slug}.md`), front(title, `Console variables of the Zone Kit from ${first} to ${last}: type, default, flags, retail, what the kit's config sets, and the help text.`, fam.order + i) + lead + secs.map((x) => x.s).join('\n') + '\n' + sourceSection)
  })
}

// ── The game's own variables ────────────────────────────────────────────────
{
  const list = variables.filter((o) => o.game).sort(byName)
  let md = front('The game\'s own variables', 'The console variables GSC added: every gsc. variable and every variable registered in the game\'s own code, with type, default, retail and help text.', 10)
  md += `These are the variables GSC added to the engine: every one whose name starts with \`gsc.\` (GSC put some of those inside the engine's own code), and every other one that belongs to the game's own systems. ${list.length.toLocaleString('en-US')} variables. Each also appears on the page of its prefix.\n\n`
  md += 'How a variable is marked as the game\'s is on the [overview](/console#what-the-lists-can-miss).\n\n'
  for (const part of chunks(list)) {
    md += `## ${part[0].name} to ${part[part.length - 1].name}\n\n\`\`\`console variables game from ${part[0].name} to ${part[part.length - 1].name}\n\`\`\`\n\n`
  }
  md += sourceSection
  writeFileSync(join(outDir, 'game-variables.md'), md)
}

// ── Engine commands ─────────────────────────────────────────────────────────
{
  let md = front('Engine commands', 'The engine\'s console commands in the Zone Kit: the commands on engine classes, every registered command with its help text, and the typed-in commands of the autocomplete list.', 3)
  md += 'The engine has three kinds of command. **Functions on engine classes** are typed like the game\'s X commands, but most of them need an object the game does not create, such as a cheat manager. **Registered commands** are known to the console by name and carry a help text. **Typed-in commands** (`stat`, `show`, `open` and the like) are text the engine reads for itself; the console only knows them through its autocomplete list.\n\n'
  md += '## Commands on engine classes\n\nGrouped by the class they belong to. A command runs only when an object of its class receives console commands: the player controller and its HUD and input do, a cheat manager only once one exists (the game makes none, see the [overview](/console#what-we-have-tested)).\n\n```console functions engine\n```\n\n'
  md += sections(registered, [...new Set(registered.map((o) => prefixOf(o.name)))], 'registered').split('## ').join('## Registered: ')
  md += '## The autocomplete list\n\nThe engine\'s own list of commands to suggest in the console, from `Engine/Config/BaseInput.ini`. Many of them are typed-in commands that exist nowhere else in these lists. The list is the engine\'s; some entries may not work in the kit.\n\n```console autocomplete\n```\n\n'
  md += '## Values the commands take\n\nThe parameters of these types take one of these words, or the number beside it.\n\n```console enums engine\n```\n\n'
  md += '## Test functions\n\nFunctions of the engine\'s import tests. They are marked as console functions, but no object of theirs receives console commands; they are listed so that nothing is left out.\n\n```console functions tests\n```\n\n'
  md += sourceSection
  writeFileSync(join(outDir, 'engine-commands.md'), md)
}
console.log('wrote the console pages')
