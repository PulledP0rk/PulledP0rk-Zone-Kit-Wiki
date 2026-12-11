// Every weapon and item rig of the game with its bones, sockets and clips.
//
//   node tools/animation-data/build.mjs --library <library_index.json>
//        --character <SK_stalker_Skeleton.json> --kit 2.0.5 --dumped 2026-10-19
//        [--collection <exported collection.t3d> --collection-kit 2.1.0] ...
//
// Unlike the config data, none of this can be read from loose files: rigs and
// clips are assets inside the kit's paks. The inputs are dumps made IN the
// editor, by scripts that are not part of this repository:
//
//   library_index.json   every weapon and item skeleton: bones, sockets, the
//                        clips on it (length, rate, key count), the stock
//                        parts bound to its bones, and which player clip
//                        goes with which weapon clip
//   SK_stalker_Skeleton  the player's skeleton, bone by bone
//   *.t3d                an animation collection exported as text: which
//                        montage plays for which action
//
// The result is written to data/animation-data/animations.json and read by
// the wiki build (plugins/animation-tables.js). It also reads
// data/weapon-data/weapons.json, to say which weapons hold each rig.
// No regular expressions, as everywhere else in this repo.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join, dirname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repo = join(here, '..', '..')
const outDir = join(repo, 'data', 'animation-data')

/* ── Arguments ───────────────────────────────────────────────────────────── */
const args = process.argv.slice(2)
const one = (flag) => {
  const at = args.indexOf(flag)
  return at === -1 ? '' : args[at + 1] || ''
}
const many = (flag) => {
  const out = []
  for (let i = 0; i < args.length; i++) if (args[i] === flag && args[i + 1]) out.push(args[i + 1])
  return out
}
const libraryPath = one('--library')
const characterPath = one('--character')
if (!libraryPath || !existsSync(libraryPath) || !characterPath || !existsSync(characterPath)) {
  console.error('usage: node tools/animation-data/build.mjs --library <library_index.json> --character <SK_stalker_Skeleton.json> --kit <version> --dumped <date> [--collection <file.t3d> --collection-kit <version>]')
  process.exit(1)
}
const readJson = (path) => {
  let text = readFileSync(path, 'utf8')
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1)
  return JSON.parse(text)
}
const library = readJson(libraryPath)
const characterDump = readJson(characterPath)
const weaponsPath = join(repo, 'data', 'weapon-data', 'weapons.json')
const weaponData = existsSync(weaponsPath) ? readJson(weaponsPath) : { weapons: {}, order: [] }

/* ── Small helpers ───────────────────────────────────────────────────────── */
const isDigit = (c) => c >= '0' && c <= '9'
const allDigits = (text) => text !== '' && [...text].every(isDigit)
/** Six decimals at most: the dumps carry float noise (0.9999999403953552). */
const round = (n) => Math.round(n * 1e6) / 1e6
const triple = (v) => (Array.isArray(v) ? v.map(round) : [0, 0, 0])
const isUnit = (v) => v.every((n) => Math.abs(n - 1) < 1e-4)
const isZero = (v) => v.every((n) => Math.abs(n) < 1e-4)

/** `/Game/a/b/AnimSequences/fp/Reload/AS_x` -> `fp/Reload`, GSC's own folder
    for the clip; a clip outside a weapon's AnimSequences keeps its place. */
function folderOf(pkg) {
  const marker = '/AnimSequences/'
  const at = pkg.indexOf(marker)
  const slash = pkg.lastIndexOf('/')
  if (at !== -1) return at + marker.length > slash ? '' : pkg.slice(at + marker.length, slash)
  const parts = pkg.slice(0, slash).split('/').filter((p) => p !== '' && p !== 'Game')
  return `(${parts.slice(1).join('/')})`
}

/**
 * What a clip is FOR, read from its name. The shipped clips follow two
 * conventions, and many rigs hold clips of both:
 *
 *   old   AS_<weapon>_fp_<action>            AS_ak74_fp_reload_tactical
 *   new   AS_FP_<Weapon>_<Action>_<NN>       AS_FP_Fora230_Reload-MagDefault_01
 *
 * Returns { style, view, weapon, action } or null when the name fits neither.
 */
function readName(name) {
  const parts = name.split('_')
  if (parts.length < 4 || parts[0].toLowerCase() !== 'as') return null
  const second = parts[1].toLowerCase()
  const third = parts[2].toLowerCase()
  if (third === 'fp' || third === 'tp') {
    return { style: 'old', view: third, weapon: second, action: parts.slice(3).join('_').toLowerCase() }
  }
  if (second === 'fp' || second === 'tp') {
    let rest = parts.slice(3)
    if (rest.length > 1 && allDigits(rest[rest.length - 1])) rest = rest.slice(0, -1)
    if (rest.length === 0) return null
    return { style: 'new', view: second, weapon: third, action: rest.join('_') }
  }
  return null
}

/* ── Rigs ────────────────────────────────────────────────────────────────── */
const rigs = {}
for (const [name, s] of Object.entries(library.skeletons)) {
  // The weapon word the rig's own clips carry: the commonest one.
  const words = new Map()
  for (const anim of s.anims) {
    const read = readName(anim.name)
    if (read) words.set(read.weapon, (words.get(read.weapon) || 0) + 1)
  }
  let word = ''
  for (const [w, n] of words) if (word === '' || n > words.get(word)) word = w

  const pairs = s.char_pairs || {}
  const clips = s.anims.map((anim) => {
    const read = readName(anim.name)
    const pair = pairs[anim.name]
    return {
      name: anim.name,
      package: anim.package,
      folder: folderOf(anim.package),
      view: anim.view,
      keys: anim.keys,
      rate: anim.rate[1] === 1 ? anim.rate[0] : round(anim.rate[0] / anim.rate[1]),
      length: round(anim.length),
      curves: anim.curves || [],
      player: pair ? { clip: pair.char, anchor: pair.anchor, found: pair.method } : null,
      // Only a clip named for this rig's own weapon word counts as its action.
      style: read && read.weapon === word ? read.style : '',
      action: read && read.weapon === word ? read.action : '',
    }
  })
  clips.sort((a, b) => a.folder.localeCompare(b.folder) || a.name.localeCompare(b.name))

  const stock = s.stock && typeof s.stock === 'object' && !Array.isArray(s.stock) ? s.stock : null
  const variants = stock && stock.variants ? Object.keys(stock.variants) : []
  const first = stock ? stock.variants[stock.default] || stock.variants[variants[0]] : null
  const parts = first && Array.isArray(first.parts) ? first.parts.map((p) => ({ mesh: p.mesh, name: p.mesh_name, on: p.attach, role: p.role })) : []

  const sockets = Object.entries(s.sockets || {}).map(([socket, v]) => {
    const out = { name: socket, bone: v.bone, t: triple(v.t), rot: triple(v.rot) }
    const scale = triple(v.s)
    if (!isUnit(scale)) out.s = scale
    return out
  })

  rigs[name] = {
    name,
    package: s.package,
    root: s.root,
    category: s.category,
    word,
    bones: s.bones.map(([bone, parent]) => ({ name: bone, parent })),
    sockets,
    clips,
    // The weapon entries of the config files that are built on this rig.
    weapons: variants.filter((sid) => weaponData.weapons[sid]),
    stockOf: stock && weaponData.weapons[stock.default] ? stock.default : '',
    parts,
    playerClips: Object.keys(pairs).length,
  }
}

/* ── The player ──────────────────────────────────────────────────────────── */
const ch = library.character
const character = {
  name: ch.skeleton,
  package: ch.package,
  root: ch.root,
  body: ch.body,
  cameraBone: ch.camera_bone,
  weaponBone: ch.weapon_bone,
  fov: ch.fov_default,
  bones: characterDump.bones.map((bone) => ({ name: bone.name, parent: bone.parent })),
  virtualBones: characterDump.virtual_bones_excluded || [],
  sockets: Object.entries(ch.sockets || {}).map(([socket, v]) => {
    const out = { name: socket, bone: v.bone, t: triple(v.t), rot: triple(v.rot) }
    const scale = triple(v.s)
    if (!isUnit(scale)) out.s = scale
    return out
  }),
}

/* ── Collections: Unreal's text form of a struct ─────────────────────────────
   `Name=(A=(X="..",Y=".."),B=((Key, (X="..")),(Key2, (..))))`. A group in
   parentheses holds named fields, bare items, or both; a map is a group of
   two-item groups. Parsed into { fields: [[name, value]], items: [value] }. */
function parseValue(text, at) {
  if (text[at] === '"') {
    let end = at + 1
    while (end < text.length && text[end] !== '"') end += text[end] === '\\' ? 2 : 1
    return { value: text.slice(at + 1, end), next: end + 1 }
  }
  if (text[at] === '(') {
    const group = { fields: [], items: [] }
    let i = at + 1
    for (;;) {
      while (text[i] === ' ' || text[i] === ',') i++
      if (i >= text.length || text[i] === ')') return { value: group, next: i + 1 }
      // A field is `Name=`: a run of name characters followed by `=`.
      let j = i
      while (j < text.length && text[j] !== '=' && text[j] !== ',' && text[j] !== '(' && text[j] !== ')' && text[j] !== '"') j++
      if (text[j] === '=' && j > i) {
        const read = parseValue(text, j + 1)
        group.fields.push([text.slice(i, j).trim(), read.value])
        i = read.next
      } else {
        const read = parseValue(text, i)
        group.items.push(read.value)
        i = read.next
      }
    }
  }
  let end = at
  while (end < text.length && text[end] !== ',' && text[end] !== ')') end++
  return { value: text.slice(at, end).trim(), next: end }
}

/** `/Script/Engine.AnimMontage'/Game/a/b/MG_x.MG_x'` -> { cls, path, name } */
function assetOf(text) {
  if (typeof text !== 'string') return null
  const open = text.indexOf("'")
  if (open === -1 || !text.endsWith("'")) return null
  let cls = text.slice(0, open)
  cls = cls.slice(cls.lastIndexOf('.') + 1)
  let path = text.slice(open + 1, -1)
  const dot = path.indexOf('.', path.lastIndexOf('/'))
  if (dot !== -1) path = path.slice(0, dot)
  return { cls, path, name: path.slice(path.lastIndexOf('/') + 1) }
}

/** Every leaf of a parsed struct, as rows a table can show. */
function leaves(value, path, out) {
  if (typeof value === 'string') {
    const asset = assetOf(value)
    out.push({ key: path, asset, text: asset ? '' : value })
    return out
  }
  // An entry that pairs the player's montage with the weapon's is one row.
  const character = value.fields.find(([name]) => name === 'Character')
  const weapon = value.fields.find(([name]) => name === 'Weapon')
  if (character && weapon && value.fields.length === 2 && value.items.length === 0) {
    out.push({ key: path, character: assetOf(character[1]), weapon: assetOf(weapon[1]) })
    return out
  }
  for (const [name, child] of value.fields) leaves(child, path === '' ? name : `${path}.${name}`, out)
  value.items.forEach((item, at) => {
    // A map entry is `(Key, value)`: the key goes into the path.
    if (typeof item !== 'string' && item.fields.length === 0 && item.items.length === 2 && typeof item.items[0] === 'string') {
      leaves(item.items[1], `${path}[${item.items[0]}]`, out)
    } else leaves(item, `${path}[${at}]`, out)
  })
  return out
}

function readCollection(path, kit) {
  let text = readFileSync(path, 'utf8')
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1)
  const lines = text.split('\r').join('').split('\n')
  const head = lines.find((line) => line.trim().startsWith('Begin Object')) || ''
  const pick = (label) => {
    const at = head.indexOf(`${label}=`)
    if (at === -1) return ''
    let rest = head.slice(at + label.length + 1)
    if (rest.startsWith('"')) return rest.slice(1, rest.indexOf('"', 1))
    const space = rest.indexOf(' ')
    return space === -1 ? rest : rest.slice(0, space)
  }
  const cls = pick('Class')
  const exportPath = assetOf(pick('ExportPath'))
  const out = { name: pick('Name'), cls: cls.slice(cls.lastIndexOf('.') + 1), package: exportPath ? exportPath.path : '', kit, file: basename(path), properties: [] }
  for (const raw of lines) {
    const line = raw.trim()
    if (line === '' || line.startsWith('Begin Object') || line.startsWith('End Object')) continue
    const eq = line.indexOf('=')
    if (eq <= 0) continue
    const read = parseValue(line, eq + 1)
    out.properties.push({ name: line.slice(0, eq), rows: leaves(read.value, '', []) })
  }
  return out
}

const collectionKit = one('--collection-kit') || one('--kit')
const collections = many('--collection').filter((path) => existsSync(path)).map((path) => readCollection(path, collectionKit))

/* ── Write ───────────────────────────────────────────────────────────────── */
const CATEGORY_ORDER = ['pt', 'smg', 'ar', 'shg', 'mg', 'gl', 'dmr', 'sr', 'attaches', 'grenades', 'knifes', 'bolt', 'items', 'other']
const order = Object.keys(rigs).sort((a, b) => {
  const byCategory = CATEGORY_ORDER.indexOf(rigs[a].category) - CATEGORY_ORDER.indexOf(rigs[b].category)
  if (byCategory !== 0) return byCategory
  return rigs[a].name.toLowerCase().localeCompare(rigs[b].name.toLowerCase())
})

mkdirSync(outDir, { recursive: true })
const out = {
  made: 'tools/animation-data/build.mjs',
  source: { kit: one('--kit') || 'unknown', dumped: one('--dumped') || (library.generated || '').slice(0, 10), library: basename(libraryPath) },
  order,
  rigs,
  character,
  collections,
}
writeFileSync(join(outDir, 'animations.json'), JSON.stringify(out, null, 1) + '\n')

let clips = 0
let sockets = 0
let paired = 0
let named = 0
for (const name of order) {
  clips += rigs[name].clips.length
  sockets += rigs[name].sockets.length
  paired += rigs[name].clips.filter((c) => c.player).length
  named += rigs[name].clips.filter((c) => c.action !== '').length
}
console.log(`rigs: ${order.length}, clips: ${clips} (${named} named for an action of their rig, ${paired} with a player clip), sockets: ${sockets}`)
console.log(`player: ${character.bones.length} bones, ${character.sockets.length} sockets, ${character.virtualBones.length} virtual bones`)
for (const c of collections) console.log(`collection ${c.name} (${c.cls}, kit ${c.kit}): ${c.properties.map((p) => `${p.name} ${p.rows.length}`).join(', ')}`)
const unknown = order.filter((name) => rigs[name].weapons.length === 0 && ['pt', 'smg', 'ar', 'shg', 'mg', 'gl', 'dmr', 'sr'].includes(rigs[name].category))
if (unknown.length) console.log(`firearm rigs no weapon entry is built on: ${unknown.join(', ')}`)
