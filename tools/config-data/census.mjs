// Census of the game's config files: what files exist, which keys they hold,
// what kind of value each key takes and which values the game ships.
//
//   node tools/config-data/census.mjs <GameData folder> --game 2.1.0
//
// <GameData folder> is a copy of the kit's Stalker2/Content/GameLite/GameData.
// The result is written to data/config-data/ and read by the wiki build
// (plugins/wiki-content.js) to draw the key tables of the Config Data pages.
// Nothing here ships to the browser.
//
// A "unit" is what one table on a page describes: one .cfg file, or one FAMILY
// of files that share a shape (130,000 spawn records are one unit, not 130,000).
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const outDir = join(here, '..', '..', 'data', 'config-data')

const args = process.argv.slice(2)
const root = args[0]
if (!root || !existsSync(root)) {
  console.error('usage: node tools/config-data/census.mjs <GameData folder> --game <version>')
  process.exit(1)
}
const gameAt = args.indexOf('--game')
const game = gameAt === -1 ? 'unknown' : args[gameAt + 1]

/* ── Families ────────────────────────────────────────────────────────────────
   Folders whose files are records of one kind. `deep` takes sub-folders too.
   `by` names a key of the record that says which KIND of record it is; the
   census then also lists the keys each kind uses. `raw` is not struct syntax. */
const FAMILIES = [
  { id: 'SpawnActorPrototypes/*', dir: 'SpawnActorPrototypes', deep: true, by: 'SpawnType' },
  { id: 'DialogPrototypes/*', dir: 'DialogPrototypes', deep: true },
  { id: 'DialogChainPrototypes/*', dir: 'DialogChainPrototypes', deep: true },
  { id: 'QuestNodePrototypes/*', dir: 'QuestNodePrototypes', by: 'NodeType' },
  { id: 'QuestPrototypes/*', dir: 'QuestPrototypes', deep: true },
  { id: 'JournalQuestPrototypes/*', dir: 'JournalQuestPrototypes' },
  { id: 'ContextualActionBlueprintPrototypes/*', dir: 'ContextualActionBlueprintPrototypes' },
  { id: 'ContextualActionNodePrototypes/*', dir: 'ContextualActionNodePrototypes', by: 'NodeType' },
  { id: 'Scripts/OnGameLaunch/*', dir: 'Scripts/OnGameLaunch' },
  { id: 'ItemGeneratorPrototypes/QuestRewardsPrototypes/*', dir: 'ItemGeneratorPrototypes/QuestRewardsPrototypes' },
  { id: 'ItemGeneratorPrototypes/QuestStashBodyItemGeneratorPrototypes/*', dir: 'ItemGeneratorPrototypes/QuestStashBodyItemGeneratorPrototypes' },
  { id: 'ItemGeneratorPrototypes/QuestNPCGeneratorPrototypes/*', dir: 'ItemGeneratorPrototypes/QuestNPCGeneratorPrototypes' },
  { id: 'ItemGeneratorPrototypes/GDItemGeneratorPrototype/*', dir: 'ItemGeneratorPrototypes/GDItemGeneratorPrototype' },
  { id: 'Texts/*', dir: 'Texts', deep: true, raw: true },
]

/** Keys that say what kind of record a top-level entry is, for one-file units. */
const BY_KEY = {
  EffectPrototypes: 'Type',
  'ItemPrototypes/AttachPrototypes': 'AttachType',
  'ItemPrototypes/ConsumablePrototypes': 'ConsumableType',
}

// What the census remembers. The pages show everything it remembers (long
// lists behind a disclosure), so these are set to hold every distinct value a
// key has in the shipped files; a key past its limit says so on its page.
const LIMIT = {
  values: 20000, // distinct values remembered per key
  numbers: 20000, // distinct numbers remembered per key (the range is kept regardless)
  assets: 20000, // distinct asset paths remembered per key
  dynamic: 150, // distinct child names under one repeated struct before they count as free names
  named: 12, // top-level entries a one-file unit may have and still be listed by name
}

/* ── Characters ──────────────────────────────────────────────────────────────
   No regular expressions (the repo's rule): these are plain character tests. */
const isDigit = (c) => c >= '0' && c <= '9'
const isWordChar = (c) => (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || isDigit(c) || c === '_'

function isWord(text) {
  if (text === '') return false
  for (const c of text) if (!isWordChar(c)) return false
  return true
}
/** A bare name as the configs write them: letters, digits, `_`, `.`, `-`. */
function isName(text) {
  if (text === '') return false
  for (const c of text) if (!isWordChar(c) && c !== '.' && c !== '-') return false
  return true
}
function isInt(text) {
  let i = text[0] === '-' || text[0] === '+' ? 1 : 0
  if (i === text.length) return false
  for (; i < text.length; i++) if (!isDigit(text[i])) return false
  return true
}
/** 1.5, .5, 1., 0.f, 1.0f, 1e-05 */
function isFloat(text) {
  let s = text
  if (s.endsWith('f') || s.endsWith('F')) s = s.slice(0, -1)
  if (s === '' || s === '-' || s === '.') return false
  let i = s[0] === '-' || s[0] === '+' ? 1 : 0
  let digits = 0
  let dot = false
  let exp = false
  for (; i < s.length; i++) {
    const c = s[i]
    if (isDigit(c)) digits++
    else if (c === '.' && !dot && !exp) dot = true
    else if ((c === 'e' || c === 'E') && digits > 0 && !exp) {
      exp = true
      if (s[i + 1] === '-' || s[i + 1] === '+') i++
    } else return false
  }
  return digits > 0 && (dot || exp)
}
function toNumber(text) {
  let s = text
  if (s.endsWith('f') || s.endsWith('F')) s = s.slice(0, -1)
  if (s.endsWith('%')) s = s.slice(0, -1)
  if (s.endsWith('.')) s += '0'
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}

/** What kind of value a config line carries. */
function classify(value) {
  if (value === '') return { kind: 'blank' }
  if (value === 'empty' || value === 'Empty') return { kind: 'none' }
  if (value === 'true' || value === 'false' || value === 'True' || value === 'False') return { kind: 'bool' }
  if (isInt(value)) return { kind: 'int', number: toNumber(value) }
  if (isFloat(value)) return { kind: 'float', number: toNumber(value) }
  if (value.endsWith('%') && (isInt(value.slice(0, -1)) || isFloat(value.slice(0, -1)))) {
    return { kind: 'percent', number: toNumber(value) }
  }
  const quote = value.indexOf("'")
  if (quote !== -1 && value.endsWith("'")) {
    let cls = value.slice(0, quote)
    const dot = cls.lastIndexOf('.')
    if (dot !== -1) cls = cls.slice(dot + 1)
    return { kind: 'asset', asset: cls || 'Object', blank: quote === value.length - 2 }
  }
  const sep = value.indexOf('::')
  if (sep > 1 && value[0] === 'E' && isWord(value.slice(0, sep))) {
    const type = value.slice(0, sep)
    if (isWord(value.slice(sep + 2))) return { kind: 'enum', type, member: value.slice(sep + 2) }
    // `ERank::Newbie, ERank::Veteran`: several members of one enum on a line.
    if (value.includes(',')) {
      const parts = value.split(',').map((part) => part.trim())
      const members = parts.map((part) => (part.startsWith(type + '::') ? part.slice(type.length + 2) : part))
      if (members.every(isWord)) return { kind: 'enumlist', type, members }
    }
  }
  if (value.startsWith('/')) return { kind: 'path' }
  if ((value.startsWith('X=') || value.startsWith('R=') || value.startsWith('(')) && value.includes('=')) return { kind: 'vector' }
  if (value.startsWith('"') && value.endsWith('"') && value.length > 1) return { kind: 'text' }
  if (isName(value)) return { kind: 'name' }
  return { kind: 'text' }
}

/* ── Parsing one file ────────────────────────────────────────────────────────
   The format is line based: `Name : struct.begin {directives}` opens a block,
   `struct.end` closes it, `Key = Value` sets a value. `//` starts a comment,
   and so does `;` as the first character of a line. */
function stripComment(line) {
  let at = line.indexOf('//')
  while (at !== -1) {
    // `://` belongs to an address, not a comment.
    if (at === 0 || line[at - 1] !== ':') return { code: line.slice(0, at), comment: line.slice(at + 2).trim() }
    at = line.indexOf('//', at + 2)
  }
  return { code: line, comment: '' }
}

/** `{refurl=../X.cfg;refkey=Y}{bskipref}` -> { refurl, refkey, bskipref, ... } */
function readDirectives(text) {
  const out = {}
  let rest = text
  for (;;) {
    const open = rest.indexOf('{')
    const close = rest.indexOf('}', open + 1)
    if (open === -1 || close === -1) break
    for (const part of rest.slice(open + 1, close).split(';')) {
      const piece = part.trim()
      if (piece === '') continue
      const eq = piece.indexOf('=')
      if (eq === -1) out[piece] = true
      else out[piece.slice(0, eq).trim()] = piece.slice(eq + 1).trim()
    }
    rest = rest.slice(close + 1)
  }
  return out
}
function withoutDirectives(text) {
  let out = text
  for (;;) {
    const open = out.indexOf('{')
    const close = out.indexOf('}', open + 1)
    if (open === -1 || close === -1) return out.trim()
    out = out.slice(0, open) + out.slice(close + 1)
  }
}

/** A comment worth keeping as documentation: prose, not a switched-off line. */
function isRemark(comment) {
  if (comment.length < 4 || comment.length > 220) return false
  if (comment.includes('struct.') || comment.includes('::') || comment.includes("'")) return false
  const eq = comment.indexOf('=')
  if (eq !== -1) {
    // `Key = value` or `[1] = value` behind a comment marker is a line that
    // was switched off, not a remark about the line it sits next to.
    const left = comment.slice(0, eq).trim()
    if (isName(left.split(' ').join('')) || (left.startsWith('[') && left.endsWith(']'))) return false
  }
  return comment.includes(' ')
}

function parse(text) {
  const top = { name: '', dir: {}, items: [] }
  const stack = [top]
  const problems = { odd: 0, unbalanced: 0 }
  let remark = ''

  for (let raw of text.split('\n')) {
    let line = raw.trim()
    if (line === '') continue
    // A comment on a line of its own is skipped. Only a comment that shares a
    // line with a key is kept as a remark on that key: a comment above a line
    // may be about that line, about the block, or a leftover, and a remark
    // pinned to the wrong key is worse than none.
    // A few shipped lines are switched off with `#`; they are not keys.
    if (line.startsWith('//') || line.startsWith(';') || line.startsWith('#')) continue
    const split = stripComment(line)
    line = split.code.trim()
    const tail = isRemark(split.comment) ? split.comment : ''
    if (line === '') continue

    // One shipped file fuses a `struct.end` onto the next line.
    while (line.startsWith('struct.end')) {
      if (stack.length > 1) stack.pop()
      else problems.unbalanced++
      line = line.slice('struct.end'.length).trim()
    }
    if (line === '') {
      remark = ''
      continue
    }

    const begin = line.indexOf('struct.begin')
    if (begin !== -1) {
      const colon = line.lastIndexOf(':', begin)
      const name = withoutDirectives(colon === -1 ? line.slice(0, begin) : line.slice(0, colon))
      const node = { name, dir: readDirectives(line.slice(begin)), items: [], remark: remark || tail }
      stack[stack.length - 1].items.push(node)
      stack.push(node)
      remark = ''
      continue
    }
    const eq = line.indexOf('=')
    if (eq > 0 && stack.length > 1) {
      const key = withoutDirectives(line.slice(0, eq))
      const rest = line.slice(eq + 1).trim()
      stack[stack.length - 1].items.push({ key, value: withoutDirectives(rest), dir: readDirectives(rest), remark: remark || tail })
      remark = ''
      continue
    }
    if (eq > 0 && stack.length === 1) {
      // A value outside any block: keep it, some files are flat.
      const key = withoutDirectives(line.slice(0, eq))
      top.items.push({ key, value: withoutDirectives(line.slice(eq + 1).trim()), dir: {}, remark: '' })
      continue
    }
    if (line.startsWith('{') && line.endsWith('}')) continue // a directive on a line of its own
    problems.odd++
    remark = ''
  }
  problems.unbalanced += stack.length - 1
  return { top, problems }
}

/* ── The schema of a unit ────────────────────────────────────────────────────
   A tree of key paths. Array indices fold into `[]`, and free names (entries,
   map keys) fold into `<name>`, so one row stands for every place a key is set. */
function makeStat(name) {
  return {
    name, n: 0, structs: 0, files: 0, lastFile: -1, order: -1,
    kinds: {}, enums: {}, assets: {}, values: new Map(), full: false,
    min: null, max: null, skip: 0, remarks: [], children: new Map(), folded: false,
    names: new Map(), // for a `<name>` row: the names it stands for
  }
}

function noteName(stat, name, count) {
  const seen = stat.names.get(name)
  if (seen !== undefined) stat.names.set(name, seen + count)
  else if (stat.names.size < 50000) stat.names.set(name, count)
}

function addValue(stat, value, info) {
  stat.kinds[info.kind] = (stat.kinds[info.kind] || 0) + 1
  if (info.kind === 'enum' || info.kind === 'enumlist') stat.enums[info.type] = (stat.enums[info.type] || 0) + 1
  if (info.kind === 'asset') stat.assets[info.asset] = (stat.assets[info.asset] || 0) + 1
  if (info.number !== undefined && info.number !== null) {
    if (stat.min === null || info.number < stat.min) stat.min = info.number
    if (stat.max === null || info.number > stat.max) stat.max = info.number
  }
  const numeric = info.kind === 'int' || info.kind === 'float' || info.kind === 'percent'
  const cap = numeric ? LIMIT.numbers : info.kind === 'asset' || info.kind === 'path' || info.kind === 'vector' ? LIMIT.assets : LIMIT.values
  const seen = stat.values.get(value)
  if (seen !== undefined) stat.values.set(value, seen + 1)
  else if (stat.values.size < cap) stat.values.set(value, 1)
  else stat.full = true
}

function mergeStat(into, from) {
  into.n += from.n
  into.structs += from.structs
  into.files += from.files
  into.skip += from.skip
  if (into.order === -1 || (from.order !== -1 && from.order < into.order)) into.order = from.order
  for (const [k, v] of Object.entries(from.kinds)) into.kinds[k] = (into.kinds[k] || 0) + v
  for (const [k, v] of Object.entries(from.enums)) into.enums[k] = (into.enums[k] || 0) + v
  for (const [k, v] of Object.entries(from.assets)) into.assets[k] = (into.assets[k] || 0) + v
  if (from.min !== null && (into.min === null || from.min < into.min)) into.min = from.min
  if (from.max !== null && (into.max === null || from.max > into.max)) into.max = from.max
  for (const [value, count] of from.values) {
    const seen = into.values.get(value)
    if (seen !== undefined) into.values.set(value, seen + count)
    else if (into.values.size < LIMIT.values) into.values.set(value, count)
    else into.full = true
  }
  into.full = into.full || from.full
  for (const remark of from.remarks) if (into.remarks.length < 40 && !into.remarks.includes(remark)) into.remarks.push(remark)
  for (const [name, count] of from.names) noteName(into, name, count)
  for (const [name, child] of from.children) {
    const mine = into.children.get(name)
    if (mine) mergeStat(mine, child)
    else into.children.set(name, child)
  }
}

const isIndex = (key) => key.startsWith('[') && key.endsWith(']')

class Unit {
  constructor(id, family) {
    this.id = id
    this.family = family || null
    this.files = []
    this.bytes = 0
    this.entries = 0
    this.entryNames = []
    this.root = makeStat('')
    this.seq = 0
    this.fileNo = -1
    this.parents = new Map() // entry name -> how many entries inherit from it
    this.refurls = new Map() // file -> count
    this.sids = new Set()
    this.kinds = new Map() // `by` value -> { entries, keys: Map(key -> count) }
    this.kindOf = new Map() // entry name -> the `by` value it writes itself
    this.waiting = [] // entries that inherit their kind
    this.subdirs = new Map()
    this.problems = { odd: 0, unbalanced: 0 }
    this.named = false
    this.defaults = null
  }

  child(stat, name) {
    let key = name
    if (isIndex(name)) key = '[]'
    else if (stat.folded) key = '<name>'
    let next = stat.children.get(key)
    if (next && key === '<name>') noteName(next, name, 1)
    if (!next) {
      next = makeStat(key)
      next.order = this.seq++
      stat.children.set(key, next)
      // Too many different names under a struct that itself repeats: the names
      // are data (a map), not the struct's fields. Fold them into one row.
      // Never the unit's root: its children are the record's own fields, and
      // a family of many kinds of record has many. Stray names at the root
      // are folded afterwards, by how rare they are (foldRareRootKeys).
      if (stat !== this.root && !stat.folded && stat.children.size > LIMIT.dynamic && stat.structs >= 10) {
        const all = makeStat('<name>')
        const keep = new Map()
        for (const [k, v] of stat.children) {
          if (k === '[]') keep.set(k, v)
          else {
            noteName(all, k, v.n)
            mergeStat(all, v)
          }
        }
        all.name = '<name>'
        keep.set('<name>', all)
        stat.children = keep
        stat.folded = true
        return all
      }
    }
    return next
  }

  touch(stat) {
    if (stat.lastFile !== this.fileNo) {
      stat.lastFile = this.fileNo
      stat.files++
    }
  }

  walk(stat, node, keys) {
    for (const item of node.items) {
      if (item.items) {
        const next = this.child(stat, item.name)
        next.n++
        next.structs++
        if (item.dir.bskipref) next.skip++
        if (item.remark && next.remarks.length < 40 && !next.remarks.includes(item.remark)) next.remarks.push(item.remark)
        this.touch(next)
        if (keys) keys.add(item.name)
        this.walk(next, item, null)
      } else {
        const next = this.child(stat, item.key)
        next.n++
        if (item.dir.bskipref) next.skip++
        if (item.remark && next.remarks.length < 40 && !next.remarks.includes(item.remark)) next.remarks.push(item.remark)
        this.touch(next)
        addValue(next, item.value, classify(item.value))
        if (keys) keys.add(item.key)
      }
    }
  }

  add(rel, bytes, parsed) {
    this.fileNo++
    this.files.push(rel)
    this.bytes += bytes
    this.problems.odd += parsed.problems.odd
    this.problems.unbalanced += parsed.problems.unbalanced
    const entries = parsed.top.items.filter((item) => item.items)
    const loose = parsed.top.items.filter((item) => !item.items)

    // One file, few entries, none inheriting: the entries are named sections
    // (CoreVariables' DefaultConfig), not records, so they keep their names.
    if (!this.family && this.fileNo === 0) {
      const inherits = entries.some((entry) => entry.dir.refkey || entry.dir.refurl)
      const indexed = entries.length > 0 && entries.every((entry) => isIndex(entry.name))
      this.named = entries.length <= LIMIT.named && !inherits && !indexed && !sameShape(entries)
    }

    for (const entry of entries) {
      this.entries++
      if (this.entryNames.length < 100000) this.entryNames.push(entry.name)
      if (!isIndex(entry.name) && entry.name.toLowerCase() !== 'empty') this.sids.add(entry.name)
      if (entry.dir.refkey && !entry.dir.refurl) this.parents.set(entry.dir.refkey, (this.parents.get(entry.dir.refkey) || 0) + 1)
      if (entry.dir.refurl) {
        const label = `${entry.dir.refurl}${entry.dir.refkey ? ' ' + entry.dir.refkey : ''}`
        this.refurls.set(label, (this.refurls.get(label) || 0) + 1)
      }
      const stat = this.named ? this.child(this.root, entry.name) : this.root
      const by = this.by()
      const keys = by ? new Set() : null
      stat.n++
      stat.structs++
      this.touch(stat)
      this.walk(stat, entry, keys)
      if (by) {
        // An entry that does not write its kind has its parent's. Those wait
        // until the whole unit is read (resolveKinds), since a parent may come
        // later in the file or in another file of the family.
        const own = entry.items.find((item) => item.key === by)
        if (own) {
          this.kindOf.set(entry.name, own.value)
          this.countKind(own.value, keys)
        } else {
          this.waiting.push({ name: entry.name, parent: entry.dir.refurl ? null : entry.dir.refkey || null, keys })
        }
      }
      // Nested refurls count too (a list inherited from a shared file).
      collectRefurls(entry, this.refurls)
    }
    if (loose.length > 0) this.walk(this.root, { items: loose }, null)
  }

  by() {
    if (this.family) return this.family.by || null
    return BY_KEY[this.id] || null
  }

  countKind(label, keys) {
    let kind = this.kinds.get(label)
    if (!kind) this.kinds.set(label, (kind = { entries: 0, keys: new Map() }))
    kind.entries++
    for (const key of keys) kind.keys.set(key, (kind.keys.get(key) || 0) + 1)
  }

  /** Give every entry that inherits its kind the kind of its nearest parent. */
  resolveKinds() {
    const parentOf = new Map(this.waiting.map((entry) => [entry.name, entry.parent]))
    const find = (name) => {
      for (let hops = 0; name && hops < 32; hops++) {
        if (this.kindOf.has(name)) return this.kindOf.get(name)
        name = parentOf.get(name)
      }
      return null
    }
    // A parent in another file (refurl) is not followed: such entries stay
    // under "(inherited)".
    for (const entry of this.waiting) this.countKind(find(entry.parent) || '(inherited)', entry.keys)
    this.waiting = []
  }
}

function collectRefurls(node, into) {
  for (const item of node.items) {
    if (!item.items) continue
    if (item.dir.refurl) {
      const label = `${item.dir.refurl}${item.dir.refkey ? ' ' + item.dir.refkey : ''}`
      into.set(label, (into.get(label) || 0) + 1)
    }
    collectRefurls(item, into)
  }
}

/** Do the entries of a file look like records of one shape? */
function sameShape(entries) {
  if (entries.length < 3) return false
  const sets = entries.map((entry) => new Set(entry.items.map((item) => item.key || item.name)))
  let alike = 0
  for (let i = 1; i < sets.length; i++) {
    let shared = 0
    for (const key of sets[i]) if (sets[0].has(key)) shared++
    const union = sets[0].size + sets[i].size - shared
    if (union > 0 && shared / union >= 0.5) alike++
  }
  return alike >= (sets.length - 1) / 2
}

/* ── Walking the folder ──────────────────────────────────────────────────── */
function listFiles(dir, base, out) {
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name)
    const rel = base === '' ? name : `${base}/${name}`
    const info = statSync(full)
    if (info.isDirectory()) listFiles(full, rel, out)
    else if (name.toLowerCase().endsWith('.cfg')) out.push({ rel, full, bytes: info.size })
  }
  return out
}

function familyOf(rel) {
  for (const family of FAMILIES) {
    if (!rel.startsWith(family.dir + '/')) continue
    const rest = rel.slice(family.dir.length + 1)
    if (family.deep || !rest.includes('/')) return family
  }
  return null
}

function decode(buffer) {
  const text = buffer.toString('utf8')
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text
}

console.log(`reading ${root}`)
const started = Date.now()
const files = listFiles(root, '', [])
console.log(`${files.length.toLocaleString('en-US')} .cfg files`)

const units = new Map()
let done = 0
for (const file of files) {
  const family = familyOf(file.rel)
  const id = family ? family.id : file.rel.slice(0, -4)
  let unit = units.get(id)
  if (!unit) units.set(id, (unit = new Unit(id, family)))
  if (family && family.raw) {
    unit.fileNo++
    unit.files.push(file.rel)
    unit.bytes += file.bytes
  } else {
    unit.add(file.rel, file.bytes, parse(decode(readFileSync(file.full))))
  }
  if (family) {
    const rest = file.rel.slice(family.dir.length + 1)
    const slash = rest.indexOf('/')
    const sub = slash === -1 ? '.' : rest.slice(0, slash)
    unit.subdirs.set(sub, (unit.subdirs.get(sub) || 0) + 1)
  }
  if (++done % 20000 === 0) console.log(`  ${done.toLocaleString('en-US')} parsed`)
}

/* ── Who refers to whom ──────────────────────────────────────────────────────
   A key whose values are, for the most part, the names of another unit's
   entries is a reference to that unit. Names that many units share say nothing. */
const owner = new Map() // entry name -> [unit ids]
for (const unit of units.values()) {
  for (const sid of unit.sids) {
    const list = owner.get(sid)
    if (list) list.push(unit.id)
    else owner.set(sid, [unit.id])
  }
}

function findRefs(stat) {
  const names = []
  for (const [value] of stat.values) if (classify(value).kind === 'name') names.push(value)
  if (names.length < 2) return []
  const hits = new Map()
  for (const name of names) {
    const owners = owner.get(name)
    if (!owners || owners.length > 3) continue
    for (const id of owners) hits.set(id, (hits.get(id) || 0) + 1)
  }
  return [...hits]
    .map(([id, count]) => ({ unit: id, share: count / names.length, count }))
    .filter((ref) => ref.count >= 2 && ref.share >= 0.4)
    .sort((a, b) => b.share - a.share)
    .slice(0, 3)
}

/* ── Maps ────────────────────────────────────────────────────────────────────
   Some structs are maps: their children are named by DATA (a faction, a rank,
   a scenario) and all have one shape. Listing each name as a key would bury
   the real keys, so such children fold into one `<name>` row that remembers
   the names. Two cases:

     records  four or more named child structs that share most of their keys
     values   eight or more plain values whose names are other entries' names
              or `A->B` pairs (a relation table) */
/** A struct's own field names. A list's `[]` is not a field. */
const fieldsOf = (stat) => [...stat.children.keys()].filter((key) => key !== '[]')

function alike(a, b) {
  const mine = fieldsOf(a)
  const theirs = new Set(fieldsOf(b))
  let shared = 0
  for (const key of mine) if (theirs.has(key)) shared++
  const union = mine.length + theirs.size - shared
  return union === 0 ? 0 : shared / union
}

function foldInto(stat, members) {
  let all = stat.children.get('<name>')
  if (!all) {
    all = makeStat('<name>')
    all.order = Math.min(...members.map((member) => member.order))
  }
  for (const member of members) {
    stat.children.delete(member.name)
    noteName(all, member.name, member.n)
    mergeStat(all, member)
  }
  all.name = '<name>'
  stat.children.set('<name>', all)
}

/**
 * A family's records can carry keys named by data at their top level (a quest
 * node names a key after the object it signals). Those are told from real
 * fields by how seldom each occurs: a field of even a rare kind of record is
 * written by every record of that kind, a data name by one or two.
 */
function foldRareRootKeys(unit) {
  const root = unit.root
  if (unit.named || root.children.size <= LIMIT.dynamic) return
  const rare = [...root.children.values()].filter((child) => child.name !== '[]' && child.name !== '<name>' && child.n <= 3)
  // Only when there is a real crowd of them; a handful of one-off keys are
  // more likely real keys that one record happens to set.
  if (rare.length >= LIMIT.dynamic / 2) foldInto(root, rare)
}

function foldMaps(stat) {
  const named = [...stat.children.values()].filter((child) => child.name !== '[]' && child.name !== '<name>')

  // Two fields or more: a struct with one field, or a plain list, has too
  // little shape to be told from its neighbours.
  const records = named.filter((child) => fieldsOf(child).length >= 2)
  if (records.length >= 4) {
    let best = []
    for (const pivot of records.slice(0, 8)) {
      const cluster = records.filter((child) => alike(pivot, child) >= 0.6)
      if (cluster.length > best.length) best = cluster
    }
    if (best.length >= 4 && best.length >= records.length * 0.6) foldInto(stat, best)
  }

  // Plain values, and lists, keyed by a name that is another file's entry.
  const plain = named.filter((child) => fieldsOf(child).length === 0 && stat.children.has(child.name))
  if (plain.length >= 8) {
    const data = plain.filter((child) => child.name.includes('->') || owner.has(child.name))
    if (data.length >= plain.length * 0.6) foldInto(stat, data)
  }

  for (const child of stat.children.values()) foldMaps(child)
}

/* ── Writing ─────────────────────────────────────────────────────────────── */
const round = (n) => (n === null ? null : Math.round(n * 1e6) / 1e6)

function flatten(stat, path, rows, unitId, incoming) {
  const kids = [...stat.children.values()].sort((a, b) => a.order - b.order)
  for (const kid of kids) {
    const here = kid.name === '[]' ? `${path}[]` : path === '' ? kid.name : `${path}.${kid.name}`
    const row = { path: here, n: kid.n, files: kid.files }
    if (kid.structs > 0) row.structs = kid.structs
    if (kid.skip > 0) row.skip = kid.skip
    if (Object.keys(kid.kinds).length > 0) row.kinds = kid.kinds
    if (Object.keys(kid.enums).length > 0) row.enums = kid.enums
    if (Object.keys(kid.assets).length > 0) row.assets = kid.assets
    if (kid.min !== null) {
      row.min = round(kid.min)
      row.max = round(kid.max)
    }
    if (kid.values.size > 0) {
      const sorted = [...kid.values].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
      row.distinct = kid.values.size
      if (kid.full) row.more = true
      row.values = sorted.map(([value, count]) => [value, count])
      const refs = findRefs(kid)
      if (refs.length > 0) {
        row.refs = refs.map((ref) => ({ unit: ref.unit, share: Math.round(ref.share * 100) / 100 }))
        for (const ref of refs) {
          if (ref.unit === unitId) continue
          const list = incoming.get(ref.unit) || []
          list.push({ unit: unitId, key: here })
          incoming.set(ref.unit, list)
        }
      }
    }
    if (kid.remarks.length > 0) row.remarks = kid.remarks
    if (kid.name === '<name>' && kid.names.size > 0) {
      row.names = [...kid.names].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([name]) => name)
      row.nameCount = kid.names.size
    }
    rows.push(row)
    if (kid.children.size > 0) flatten(kid, here, rows, unitId, incoming)
  }
}

const safeName = (id) => id.split('/').join('__').split('*').join('all')

// Written in place, file by file: the folder is never missing, so a build or a
// check that runs while the census is being remade still finds its data, and
// enums.json is left alone. Unit files that no longer
// belong to any unit are removed at the end.
mkdirSync(join(outDir, 'units'), { recursive: true })

const incoming = new Map()
const built = []
for (const unit of [...units.values()].sort((a, b) => (a.id < b.id ? -1 : 1))) {
  const rows = []
  unit.resolveKinds()
  if (!unit.named && unit.root.children.size > LIMIT.dynamic) {
    const counts = [...unit.root.children.values()].map((child) => child.n)
    const upTo = (n) => counts.filter((c) => c <= n).length
    console.log(`  ${unit.id}: ${counts.length} top-level keys (${upTo(1)} used once, ${upTo(3)} up to 3 times, ${upTo(20)} up to 20 times)`)
  }
  foldRareRootKeys(unit)
  foldMaps(unit.root)
  flatten(unit.root, '', rows, unit.id, incoming)
  const parents = [...unit.parents].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }))
  const refurls = [...unit.refurls].sort((a, b) => b[1] - a[1]).map(([target, count]) => ({ target, count }))
  const data = {
    id: unit.id,
    family: unit.family ? { dir: unit.family.dir, deep: !!unit.family.deep, raw: !!unit.family.raw } : null,
    files: unit.files.length,
    // Every file of a family up to a few thousand; past that, its folders say it.
    paths: unit.files.length <= 5000 ? unit.files : [],
    bytes: unit.bytes,
    entries: unit.entries,
    named: unit.named,
    entryNames: unit.entryNames,
    parents,
    refurls,
    keys: rows,
  }
  if (unit.subdirs.size > 1) data.subdirs = [...unit.subdirs].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }))
  if (unit.kinds.size > 0) {
    data.by = unit.by()
    data.kinds = [...unit.kinds]
      .sort((a, b) => b[1].entries - a[1].entries)
      .map(([value, kind]) => ({ value, entries: kind.entries, keys: [...kind.keys].sort((a, b) => b[1] - a[1]).map(([key, count]) => [key, count]) }))
  }
  if (unit.problems.odd > 0 || unit.problems.unbalanced !== 0) data.problems = unit.problems
  built.push(data)
}
for (const data of built) {
  const from = incoming.get(data.id)
  if (from) data.usedBy = from
  writeFileSync(join(outDir, 'units', `${safeName(data.id)}.json`), JSON.stringify(data))
}

const index = {
  game,
  files: files.length,
  bytes: files.reduce((sum, file) => sum + file.bytes, 0),
  units: built.map((data) => ({
    id: data.id,
    file: `${safeName(data.id)}.json`,
    files: data.files,
    bytes: data.bytes,
    entries: data.entries,
    keys: data.keys.length,
  })),
}
writeFileSync(join(outDir, 'index.json'), JSON.stringify(index, null, 1))

const current = new Set(index.units.map((unit) => unit.file))
for (const name of readdirSync(join(outDir, 'units'))) {
  if (!current.has(name)) rmSync(join(outDir, 'units', name))
}

const seconds = ((Date.now() - started) / 1000).toFixed(1)
console.log(`${built.length} units written to ${outDir} in ${seconds}s`)
