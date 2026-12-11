/**
 * config-tables: the tables of the Config Data pages.
 *
 * A page does not type the keys of a config file. It names the file, and the
 * build draws the table from the census in data/config-data/ (made by
 * tools/config-data/census.mjs from the game's config files). The
 * page adds what the files cannot say: what a key is FOR.
 *
 * A fenced block whose language is `config` is a directive:
 *
 *   ```config file <unit>          what the file is: path, size, entries,
 *   One line saying what it is.    what it inherits from, who refers to it
 *   ```
 *
 *   ```config keys <unit>          the key table. Body lines are notes,
 *   Caliber: Which cartridge.      `Key.Path: text`, and options:
 *   @depth 2                         @depth N   no deeper than N levels
 *   @under SectionSettings[]         @under P   only the keys inside P
 *   @only A, B                       @only ...  only these top-level keys
 *   @skip C                          @skip ...  all but these
 *   ```
 *
 *   ```config kinds <unit>         for a unit whose records come in kinds
 *   ```                            (a spawn type, a node type): each kind,
 *                                  how many, and the keys it sets
 *   ```config compare <units>      sibling files side by side: the keys
 *   ```                            whose values differ
 *   ```config values <EType>       the members of one enum
 *   ```
 *   ```config enums                every enum the configs use
 *   ```
 *   ```config catalogue            every unit, and the page that covers it
 *   ```
 *
 * <unit> is a census unit id (`ItemPrototypes/AmmoPrototypes`), several
 * separated by commas, or a prefix ending in `*` (`AbilityPrototypes/*`) for
 * files that share a shape: their keys are then listed once, with a note on
 * the keys only some of the files have.
 *
 * Project rule: no regular expressions. Everything here is plain string logic.
 */
import fs from 'node:fs'
import path from 'node:path'
import { moreList, OPEN_SET } from './table-kit.js'

const DATA_DIR = ['data', 'config-data']
const VALUES_PAGE = '/config/values'

/** How many of something a cell shows before the rest go behind a disclosure
    (moreList in table-kit.js). Every item is still in the page. */
const SHOW = { members: 28, values: 10, examples: 5, names: 14, numbers: 8, files: 6, lines: 12 }

/**
 * What goes round every table, Markdown or config. `table-scroll` is the box
 * the table scrolls sideways in; `table-bar` is the scrollbar the reader sees,
 * which stays on the bottom edge of the window for as long as the table is on
 * screen (src/shared/tableBars.js wires it; `.table-bar` in index.css).
 */
export const TABLE_OPEN = '<div class="table-wrap"><div class="table-scroll" tabindex="0">'
export const TABLE_CLOSE = '</div><div class="table-bar" aria-hidden="true" hidden><div class="table-bar__thumb"></div></div></div>'
const toPosix = (p) => p.split('\\').join('/')

function isLowerAlnum(ch) {
  return (ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9')
}
function slugify(text) {
  let out = ''
  let gap = false
  for (const ch of text.toLowerCase()) {
    if (isLowerAlnum(ch)) {
      if (gap && out) out += '-'
      out += ch
      gap = false
    } else gap = true
  }
  return out || 'x'
}

const count = (n) => n.toLocaleString('en-US')
const plural = (n, word) => `${count(n)} ${word}${n === 1 ? '' : 's'}`

function fileSize(bytes) {
  if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(1)} MB`
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${bytes} bytes`
}

/** The anchor a unit's `config file` block carries, so other pages can link it.
    A folder (`X/*`) slugs the same as the file beside it (`X`), so it is told
    apart with `-folder`; a page often documents both. */
export const unitAnchor = (id) => `cfg-${slugify(id)}${id.trim().endsWith('/*') ? '-folder' : ''}`
const enumAnchor = (type) => `enum-${type.toLowerCase()}`

/* ── Data ────────────────────────────────────────────────────────────────── */
export function createConfigTables({ root, contentDir, contentName }) {
  const dataDir = path.join(root, ...DATA_DIR)
  let index = null
  let enums = null
  const units = new Map()
  let docs = null // unit id -> { page, anchor, blurb, label }

  function load() {
    if (index) return
    const indexFile = path.join(dataDir, 'index.json')
    if (!fs.existsSync(indexFile)) {
      throw new Error('data/config-data/index.json is missing: run "npm run config:census" (see tools/config-data/)')
    }
    index = JSON.parse(fs.readFileSync(indexFile, 'utf8'))
    const enumsFile = path.join(dataDir, 'enums.json')
    enums = fs.existsSync(enumsFile) ? JSON.parse(fs.readFileSync(enumsFile, 'utf8')).types : {}
  }

  function unit(id) {
    load()
    if (units.has(id)) return units.get(id)
    const entry = index.units.find((u) => u.id === id)
    if (!entry) return null
    const data = JSON.parse(fs.readFileSync(path.join(dataDir, 'units', entry.file), 'utf8'))
    units.set(id, data)
    return data
  }

  /** `A, B` or `Prefix*` -> unit ids. An exact id always wins over a prefix. */
  function resolve(spec, label) {
    load()
    const ids = []
    for (const part of spec.split(',')) {
      const want = part.trim()
      if (want === '') continue
      if (index.units.some((u) => u.id === want)) {
        ids.push(want)
        continue
      }
      if (want.endsWith('*')) {
        const prefix = want.slice(0, -1)
        const hits = index.units.filter((u) => u.id.startsWith(prefix) && !u.id.slice(prefix.length).includes('/')).map((u) => u.id)
        if (hits.length > 0) {
          ids.push(...hits)
          continue
        }
      }
      throw new Error(`${label}: there is no config unit "${want}". List them with "node tools/config-data/show.mjs"`)
    }
    if (ids.length === 0) throw new Error(`${label}: a config block needs a unit`)
    return ids
  }

  /* Which page documents which unit: read from every `config file` block. */
  function scanDocs() {
    if (docs) return docs
    docs = new Map()
    const walk = (dir, rel) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) walk(full, rel === '' ? entry.name : `${rel}/${entry.name}`)
        else if (entry.name.endsWith('.md')) readPage(full, rel, entry.name)
      }
    }
    const readPage = (file, rel, name) => {
      const base = name.slice(0, -3)
      const page = base === 'index' ? `/${rel}` : `/${rel}/${base}`
      const label = `${contentName}/${rel}/${name}`
      const lines = fs.readFileSync(file, 'utf8').split('\n')
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim()
        if (!line.startsWith('```config file ')) continue
        const spec = line.slice('```config file '.length).trim()
        const body = []
        for (i++; i < lines.length && !lines[i].trim().startsWith('```'); i++) {
          const text = lines[i].trim()
          if (text !== '' && !text.startsWith('@')) body.push(text)
        }
        for (const id of resolve(spec, label)) {
          if (docs.has(id)) throw new Error(`${label}: config unit "${id}" is already documented on ${docs.get(id).page}`)
          docs.set(id, { page, anchor: unitAnchor(spec), blurb: body.join(' '), label })
        }
      }
    }
    walk(contentDir, '')
    return docs
  }

  const reset = () => {
    index = null
    enums = null
    units.clear()
    docs = null
  }
  const resetDocs = () => {
    docs = null
  }

  /* ── Small renderers ───────────────────────────────────────────────────── */
  function unitLink(md, id, text) {
    const esc = md.utils.escapeHtml
    const doc = scanDocs().get(id)
    const shown = esc(text || unitName(id))
    return doc ? `<a href="${esc(doc.page)}#${esc(doc.anchor)}">${shown}</a>` : shown
  }

  function enumLink(md, type) {
    const esc = md.utils.escapeHtml
    return `<a class="cfg-enum" href="${VALUES_PAGE}#${enumAnchor(type)}">${esc(type)}</a>`
  }

  /** `ItemPrototypes/AmmoPrototypes` -> `AmmoPrototypes.cfg`; a family keeps its folder. */
  function unitName(id) {
    if (id.endsWith('/*')) return `${id.slice(0, -2)}/`
    const slash = id.lastIndexOf('/')
    return `${slash === -1 ? id : id.slice(slash + 1)}.cfg`
  }
  function unitPath(id) {
    return id.endsWith('/*') ? `GameData/${id.slice(0, -2)}/` : `GameData/${id}.cfg`
  }

  /* ── Merging sibling units into one key list ───────────────────────────── */
  function mergedRows(ids) {
    if (ids.length === 1) return unit(ids[0]).keys.map((row) => ({ ...row, units: 1 }))
    const byPath = new Map()
    const order = []
    ids.forEach((id, at) => {
      let last = -1
      for (const row of unit(id).keys) {
        let mine = byPath.get(row.path)
        if (!mine) {
          mine = { path: row.path, n: 0, files: 0, units: 0, in: [], kinds: {}, enums: {}, assets: {}, valueMap: new Map(), distinct: 0, remarks: [], names: [], nameCount: 0 }
          byPath.set(row.path, mine)
          // Keep each file's own order: a key new to the list goes after the
          // key that preceded it in the file that brought it.
          order.splice(last + 1, 0, mine)
        }
        last = order.indexOf(mine)
        mine.n += row.n
        mine.files += row.files
        mine.units++
        mine.in.push(at)
        if (row.structs) mine.structs = (mine.structs || 0) + row.structs
        if (row.skip) mine.skip = (mine.skip || 0) + row.skip
        if (row.more) mine.more = true
        for (const [k, v] of Object.entries(row.kinds || {})) mine.kinds[k] = (mine.kinds[k] || 0) + v
        for (const [k, v] of Object.entries(row.enums || {})) mine.enums[k] = (mine.enums[k] || 0) + v
        for (const [k, v] of Object.entries(row.assets || {})) mine.assets[k] = (mine.assets[k] || 0) + v
        if (row.min !== undefined) {
          mine.min = mine.min === undefined ? row.min : Math.min(mine.min, row.min)
          mine.max = mine.max === undefined ? row.max : Math.max(mine.max, row.max)
        }
        for (const [value, n] of row.values || []) mine.valueMap.set(value, (mine.valueMap.get(value) || 0) + n)
        if ((row.distinct || 0) > (row.values || []).length) mine.more = true
        for (const remark of row.remarks || []) if (mine.remarks.length < 3 && !mine.remarks.includes(remark)) mine.remarks.push(remark)
        for (const name of row.names || []) if (!mine.names.includes(name)) mine.names.push(name)
        mine.nameCount = Math.max(mine.nameCount, row.nameCount || 0, mine.names.length)
        // Where the names point is only said when every file agrees on it.
        const target = row.refs && row.refs.length > 0 ? row.refs[0].unit : ''
        if (mine.target === undefined) {
          mine.target = target
          mine.refs = row.refs
        } else if (mine.target !== target) mine.refs = undefined
      }
    })
    for (const row of order) {
      row.values = [...row.valueMap].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
      row.distinct = row.values.length
      if (Object.keys(row.kinds).length === 0) delete row.kinds
      if (Object.keys(row.enums).length === 0) delete row.enums
      if (Object.keys(row.assets).length === 0) delete row.assets
      if (row.remarks.length === 0) delete row.remarks
      if (row.names.length === 0) delete row.names
    }
    return order
  }

  /* ── One key's type and values, in words ───────────────────────────────── */
  const NUMERIC = ['int', 'float', 'percent']

  function typeOf(row, item) {
    const source = item || row
    const counts = source.kinds || {}
    const kinds = Object.keys(counts)
    const has = (kind) => kinds.includes(kind)
    // What most of the values are. One odd value among hundreds (a name with a
    // space in it, read as text) must not rename the whole key.
    const of = (...names) => names.reduce((sum, name) => sum + (counts[name] || 0), 0)
    const numbers = of('int', 'float', 'percent')
    const words = of('name', 'text')
    const paths = of('asset', 'path')
    let word = ''
    if (source.enums) word = has('enumlist') && !has('enum') ? 'enum list' : 'enum'
    else if (paths > 0 && paths >= words && paths >= numbers) word = has('asset') ? 'asset' : 'path'
    else if (has('vector') && of('vector') >= words && of('vector') >= numbers) word = 'vector'
    else if (words > 0 && words >= numbers) {
      if (numbers > 0 && numbers * 4 >= words) word = 'name or number'
      else word = of('text') > of('name') ? 'text' : 'name'
    } else if (numbers > 0 && numbers > of('bool')) {
      if (has('percent')) word = has('int') || has('float') ? 'number or percent' : 'percent'
      else word = has('float') ? 'decimal' : 'integer'
    } else if (has('bool')) word = 'true / false'
    else if (has('none')) word = 'name'
    else if (has('blank')) word = 'blank'
    else word = source.path.endsWith('<name>') ? 'map' : 'struct'
    return item ? `list of ${word}${word.endsWith('s') ? '' : 's'}` : word
  }

  function numbersIn(values) {
    const out = []
    for (const [value] of values) {
      let text = value.endsWith('f') || value.endsWith('F') ? value.slice(0, -1) : value
      if (text.endsWith('%')) text = text.slice(0, -1)
      const n = Number(text)
      if (text !== '' && Number.isFinite(n)) out.push([n, value])
    }
    return out.sort((a, b) => a[0] - b[0])
  }

  function valuesOf(md, row) {
    const esc = md.utils.escapeHtml
    const kinds = row.kinds || {}
    const values = row.values || []
    const parts = []
    const code = (text) => `<code>${esc(text)}</code>`

    if (row.names) {
      if (row.names.length <= OPEN_SET) parts.push(`One per name, ${count(row.nameCount)} in all: ${moreList(row.names.map(code), SHOW.names)}`)
      else parts.push(`One per name, ${count(row.nameCount)} in all: a name of its own for nearly every entry, such as ${row.names.slice(0, SHOW.names).map(code).join(', ')}`)
    }

    if (row.enums) {
      for (const type of Object.keys(row.enums)) {
        const known = enums[type]
        const members = known ? known.members : []
        const usedHere = new Map()
        for (const [value, n] of values) {
          for (const piece of value.split(',')) {
            const part = piece.trim()
            if (!part.startsWith(type + '::')) continue
            const member = part.slice(type.length + 2)
            const declared = members.find((m) => m.toLowerCase() === member.toLowerCase()) || member
            usedHere.set(declared, (usedHere.get(declared) || 0) + n)
          }
        }
        const all = members.length > 0 ? members : [...usedHere.keys()].sort()
        const extra = [...usedHere.keys()].filter((m) => !all.includes(m))
        // Every member the game accepts: the ones this key uses first, then
        // the rest, dimmed. A long list goes behind a disclosure.
        const list = [...all, ...extra]
        const ordered = list.length > SHOW.members ? [...list.filter((m) => usedHere.has(m)), ...list.filter((m) => !usedHere.has(m))] : list
        const cells = ordered.map((m) => (usedHere.has(m) || row.more ? code(m) : `<code class="cfg-unused">${esc(m)}</code>`))
        parts.push(`${enumLink(md, type)}: ${moreList(cells, SHOW.members)}`)
      }
    } else if (kinds.bool && !kinds.name && !kinds.text && kinds.bool >= (kinds.int || 0) + (kinds.float || 0)) {
      const seen = new Set(values.map(([value]) => value.toLowerCase()).filter((v) => v === 'true' || v === 'false'))
      // "In every entry" only means something when more than one entry sets it.
      if (seen.size === 2) parts.push(`${code('true')}, ${code('false')}`)
      else parts.push(`${code([...seen][0] || 'true')}${row.n > 1 ? ' wherever it is set' : ''}`)
    } else if (NUMERIC.some((k) => kinds[k]) && !kinds.name && !kinds.text && !kinds.asset) {
      const numbers = numbersIn(values)
      if (!row.more && numbers.length > 0 && numbers.length <= SHOW.numbers) parts.push(numbers.map(([, text]) => code(text)).join(', '))
      else if (row.min !== undefined) {
        const range = `${code(String(row.min))} to ${code(String(row.max))}`
        if (row.more || numbers.length > OPEN_SET) parts.push(`${range}, a value of its own in nearly every entry (${row.more ? 'over ' : ''}${count(row.distinct || numbers.length)} different)`)
        else parts.push(`${range}, ${count(numbers.length)} different: ${moreList(numbers.map(([, text]) => code(text)), SHOW.numbers)}`)
      }
    } else if (kinds.asset || kinds.path) {
      const classes = Object.keys(row.assets || {})
      if (classes.length > 0) parts.push(classes.map(code).join(', '))
      else parts.push('a <code>/Game/...</code> path')
      const real = values.filter(([value]) => value !== '' && value !== 'empty' && value !== 'Empty')
      if (real.length > 0 && real.length <= OPEN_SET && !row.more) parts.push(`${count(real.length)} used: ${moreList(real.map(([value]) => code(value)), 3)}`)
      else if (real.length > 0) parts.push(`${row.more ? 'over ' : ''}${count(row.distinct || real.length)} different, one of its own for nearly every entry`)
    } else if (kinds.name || kinds.text || kinds.vector) {
      const real = values.filter(([value]) => value !== '' && value !== 'empty' && value !== 'Empty')
      const ref = pickRef(row)
      const few = !row.more && real.length > 0 && real.length <= SHOW.values
      // Every value the shipped files use, unless there are so many that each
      // entry has its own (then the count and a few of them).
      const open = row.more || real.length > OPEN_SET
      const total = `${row.more ? 'over ' : ''}${count(Math.max(row.distinct || 0, real.length))}`
      const all = open ? `${total} different, one of its own for nearly every entry, such as ${real.slice(0, SHOW.examples).map(([value]) => code(value)).join(', ')}` : few ? real.map(([value]) => code(value)).join(', ') : `${total} different: ${moreList(real.map(([value]) => code(value)), SHOW.values)}`
      if (ref) parts.push(`An entry of ${unitLink(md, ref)}${real.length ? `. Used: ${all}` : ''}`)
      else if (real.length > 0) parts.push(all)
    }

    if (kinds.none && !row.names) parts.push(`${code('empty')} for none`)
    if (kinds.blank && Object.keys(kinds).length > 1) parts.push('may be left blank')
    if (kinds.blank && Object.keys(kinds).length === 1 && !row.structs) parts.push('blank in every shipped entry')
    return parts.join('. ')
  }

  /**
   * A key that names another file's entries. The census finds these by
   * matching values against entry names, which also catches coincidences, so a
   * link is only drawn when the match is near total AND the key is named the
   * way the game names its references (`...SID`, `...Prototype...`).
   */
  function pickRef(row) {
    if (!row.refs || row.refs.length === 0) return null
    const last = row.path.split('.').pop().split('[]').join('')
    // An entry's own `SID` is its name, not a reference to somewhere else.
    if (last === 'SID') return null
    const named = last.endsWith('SID') || last.endsWith('SIDs') || last.includes('Prototype')
    const best = row.refs[0]
    if (!named || best.share < 0.85) return null
    // Two files name their entries after factions and creatures, so any key
    // that holds faction or creature names matches them by coincidence.
    const lower = last.toLowerCase()
    if (best.unit === 'LairPrototypes/GenericLairPrototypes' && !lower.includes('lair')) return null
    if (best.unit === 'MusicManagerPrototypes' && !lower.includes('music')) return null
    return best.unit
  }

  /* ── Rows for display: lists fold into their parent, depth from the path ─ */
  function displayRows(rows, options, label, spec) {
    const byPath = new Map(rows.map((row) => [row.path, row]))
    let base = ''
    if (options.under) {
      base = options.under
      if (!byPath.has(base) && !byPath.has(`${base}[]`)) throw new Error(`${label}: "${spec}" has no key "${base}" to show the inside of`)
    }
    const inside = (p) => base === '' || p.startsWith(`${base}.`) || p.startsWith(`${base}[]`)
    const top = (p) => {
      const rel = base === '' ? p : p.slice(base.length)
      const clean = rel.startsWith('[]') ? rel.slice(2) : rel
      const trimmed = clean.startsWith('.') ? clean.slice(1) : clean
      const dot = trimmed.indexOf('.')
      const first = dot === -1 ? trimmed : trimmed.slice(0, dot)
      return first.endsWith('[]') ? first.slice(0, -2) : first
    }

    const out = []
    for (const row of rows) {
      if (row.path === base || row.path === `${base}[]`) continue
      if (!inside(row.path)) continue
      if (options.only && !options.only.includes(top(row.path))) continue
      if (options.skip && options.skip.includes(top(row.path))) continue
      // `Key[]` is how the census names a list's items. A list of plain values
      // is one row (the key, typed "list of ..."); a list of structs shows its
      // fields under the key.
      if (row.path.endsWith('[]')) continue
      const item = byPath.get(`${row.path}[]`)
      const rel = base === '' ? row.path : row.path.slice(base.length)
      const segments = rel.split('.').filter((s) => s !== '' && s !== '[]')
      const depth = segments.length - 1
      if (options.depth !== undefined && depth >= options.depth) continue
      let name = segments[segments.length - 1] || rel
      if (name.endsWith('[]')) name = name.slice(0, -2)
      out.push({ row, item, depth, name })
    }
    return out
  }

  function readBody(content) {
    const notes = new Map()
    const options = {}
    for (const raw of content.split('\n')) {
      const line = raw.trim()
      if (line === '') continue
      if (line.startsWith('@')) {
        const space = line.indexOf(' ')
        const name = space === -1 ? line.slice(1) : line.slice(1, space)
        const value = space === -1 ? '' : line.slice(space + 1).trim()
        if (name === 'depth') options.depth = Number(value)
        else if (name === 'under') options.under = value
        else if (name === 'only' || name === 'skip') options[name] = value.split(',').map((s) => s.trim()).filter((s) => s !== '')
        else options[name] = value || true
        continue
      }
      // The colon that ends the key. Not one of a `::` pair: some keys are
      // enum values themselves (`ESettingCategoryType::Input: note`).
      let colon = -1
      for (let i = 0; i < line.length; i++) {
        if (line[i] !== ':') continue
        if (line[i + 1] === ':') {
          i++
          continue
        }
        colon = i
        break
      }
      if (colon === -1) {
        notes.set('', `${notes.get('') ? notes.get('') + ' ' : ''}${line}`)
        continue
      }
      notes.set(line.slice(0, colon).trim(), line.slice(colon + 1).trim())
    }
    return { notes, options }
  }

  /**
   * The notes of a `config keys` block, as a function from a key's path to its
   * note. A note may name its key with or without the `[]` of the lists on the
   * way (`Rules[].Type` or `Rules.Type`), and, under `@under P`, with or
   * without P in front: paths are compared with every `[]` taken out. A note
   * for a key the file does not have stops the build.
   */
  function noteLookup(notes, rows, options, label, spec) {
    const plain = (p) => {
      let out = p.split('[]').join('')
      while (out.startsWith('.')) out = out.slice(1)
      return out
    }
    const plainBase = plain(options.under ? options.under : '')
    const known = new Set(rows.map((row) => plain(row.path)))
    const written = new Map()
    for (const [key, text] of notes) {
      if (key === '') continue
      const own = plain(key)
      const full = plainBase === '' || own === plainBase || own.startsWith(`${plainBase}.`) ? own : `${plainBase}.${own}`
      if (!known.has(full)) {
        throw new Error(`${label}: "config keys ${spec}" has a note for "${key}", which is not a key of that file`)
      }
      written.set(full, text)
    }
    return (p) => written.get(plain(p)) || ''
  }

  /** Pieces of index text, each closed with one full stop. */
  const sentences = (parts) => parts.map((part) => (part.endsWith('.') ? part : `${part}.`)).join(' ')

  /** Markdown's inline marks out of a note, for the search index. */
  const unmarked = (text) => text.split('`').join('').split('**').join('')

  /**
   * What a `config` block puts in the search index: the words a reader would
   * type to find it. Key names and their notes, file paths, enum members. Not
   * the value columns: every table that lists an enum's members would then
   * match every member.
   */
  function searchText(info, content, env) {
    const words = info.trim().slice('config'.length).trim()
    const space = words.indexOf(' ')
    const kind = space === -1 ? words : words.slice(0, space)
    const spec = space === -1 ? '' : words.slice(space + 1).trim()

    if (kind === 'file') {
      const ids = resolve(spec, env.label)
      const blurb = content.split('\n').map((line) => line.trim()).filter((line) => line !== '' && !line.startsWith('@')).join(' ')
      return `${ids.map(unitPath).join(' ')} ${unmarked(blurb)}`
    }
    if (kind === 'keys') {
      const ids = resolve(spec, env.label)
      const { notes, options } = readBody(content)
      const rows = mergedRows(ids)
      const noteFor = noteLookup(notes, rows, options, env.label, spec)
      const seen = new Set()
      const out = []
      for (const { row, name } of displayRows(rows, options, env.label, spec)) {
        if (name === '<name>') continue
        const note = noteFor(row.path)
        if (seen.has(name) && !note) continue
        seen.add(name)
        out.push(note ? `${name}: ${unmarked(note)}` : name)
      }
      return sentences(out)
    }
    if (kind === 'kinds') {
      const u = unit(resolve(spec, env.label)[0])
      const { notes } = readBody(content)
      const strip = (value) => (value.includes('::') ? value.slice(value.indexOf('::') + 2) : value)
      return sentences((u.kinds || []).map((k) => (notes.get(strip(k.value)) ? `${strip(k.value)}: ${unmarked(notes.get(strip(k.value)))}` : strip(k.value))))
    }
    if (kind === 'values') {
      load()
      const known = enums[spec.trim()]
      return known ? `${spec.trim()}: ${known.members.join(', ')}` : ''
    }
    if (kind === 'enums') {
      load()
      return sentences(Object.keys(enums).sort().map((type) => `${type}: ${enums[type].members.join(', ')}`))
    }
    return ''
  }

  /* ── The blocks ────────────────────────────────────────────────────────── */
  function renderFile(md, spec, content, env) {
    const esc = md.utils.escapeHtml
    const ids = resolve(spec, env.label)
    // The body of a file block is one sentence of prose, not `Key: note` lines.
    const blurb = content
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line !== '' && !line.startsWith('@'))
      .join(' ')
    const all = ids.map(unit)
    const files = all.reduce((sum, u) => sum + u.files, 0)
    const bytes = all.reduce((sum, u) => sum + u.bytes, 0)
    const entries = all.reduce((sum, u) => sum + u.entries, 0)

    const facts = []
    if (files > 1) facts.push(plural(files, 'file'))
    facts.push(entries === 1 ? '1 entry' : `${count(entries)} entries`)
    facts.push(fileSize(bytes))

    // Several files: the folder they share, not the list that named them (the
    // files themselves are listed on the "Files" line below).
    let shownPath = unitPath(ids[0])
    if (ids.length > 1) {
      let folder = ids[0].includes('/') ? ids[0].slice(0, ids[0].lastIndexOf('/') + 1) : ''
      while (folder !== '' && !ids.every((id) => id.startsWith(folder))) {
        const cut = folder.slice(0, -1).lastIndexOf('/')
        folder = cut === -1 ? '' : folder.slice(0, cut + 1)
      }
      shownPath = `GameData/${folder}`
    }
    let html = `<div class="cfg-file" id="${esc(unitAnchor(spec))}">`
    html += `<p class="cfg-file__path">${esc(shownPath)}</p>`
    html += `<p class="cfg-file__facts">${facts.map((fact) => `<span>${esc(fact)}</span>`).join('')}</p>`
    if (blurb) html += `<p class="cfg-file__blurb">${md.renderInline(blurb)}</p>`

    const lines = []
    if (ids.length === 1) {
      const u = all[0]
      if (u.refurls.length > 0) {
        lines.push(['Inherits from', moreList(u.refurls.map((r) => `<code>${esc(r.target)}</code> <span class="cfg-unused">${count(r.count)}</span>`), SHOW.lines)])
      }
      if (u.parents.length > 0) {
        lines.push(['Templates', moreList(u.parents.map((p) => `<code>${esc(p.name)}</code> <span class="cfg-unused">${count(p.count)}</span>`), SHOW.lines)])
      }
      if (u.subdirs) {
        lines.push(['Folders', moreList(u.subdirs.map((s) => `<code>${esc(s.name === '.' ? '(top)' : s.name)}</code> ${count(s.count)}`), SHOW.lines)])
      }
      if (u.family && u.paths && u.paths.length > 1) {
        lines.push(['Files', moreList(u.paths.map((p) => `<code>${esc(p)}</code>`), SHOW.lines)])
      }
      if (!u.family && u.entryNames && u.entryNames.length > 0) {
        lines.push([`Entries`, moreList(u.entryNames.map((name) => `<code>${esc(name)}</code>`), SHOW.lines)])
      }
    } else {
      lines.push(['Files', moreList(ids.map((id) => `<code>${esc(unitName(id))}</code>`), 40)])
    }
    const users = new Map()
    for (const u of all) {
      for (const ref of u.usedBy || []) {
        if (ids.includes(ref.unit)) continue
        if (!users.has(ref.unit)) users.set(ref.unit, [])
        const key = ref.key.split('[]').join('')
        if (!users.get(ref.unit).includes(key)) users.get(ref.unit).push(key)
      }
    }
    if (users.size > 0) {
      const shown = [...users.entries()].map(([id, keys]) => `${unitLink(md, id)} <span class="cfg-unused">by</span> ${keys.map((key) => `<code>${esc(key)}</code>`).join(', ')}`)
      lines.push(['Referred to by', moreList(shown, 10, '<br>')])
    }
    if (lines.length > 0) {
      html += '<dl class="cfg-file__links">'
      for (const [term, text] of lines) html += `<div><dt>${esc(term)}</dt><dd>${text}</dd></div>`
      html += '</dl>'
    }
    return `${html}</div>\n`
  }

  function renderKeys(md, spec, content, env) {
    const esc = md.utils.escapeHtml
    const ids = resolve(spec, env.label)
    const { notes, options } = readBody(content)
    const rows = mergedRows(ids)
    const shown = displayRows(rows, options, env.label, spec)
    if (shown.length === 0) throw new Error(`${env.label}: "config keys ${spec}" shows no keys with those options`)

    const noteFor = noteLookup(notes, rows, options, env.label, spec)

    const withNotes = shown.some(({ row }) => noteFor(row.path) !== '' || row.remarks) || ids.length > 1
    const names = ids.map(unitName)

    // The type sits under the key, not in a column of its own: a key table has
    // to fit an 800px column, and the words that need the room are the values
    // and the notes.
    let html = TABLE_OPEN + '<table class="cfg-keys"><thead><tr>'
    html += '<th>Key and type</th><th>Values</th><th class="cfg-num">Uses</th>'
    if (withNotes) html += '<th>Notes</th>'
    html += '</tr></thead><tbody>\n'

    for (const { row, item, depth, name } of shown) {
      const source = item && !item.structs ? item : row
      const level = Math.min(depth, 5)
      const label = name === '<name>' ? '<em>name</em>' : esc(name)
      const type = item ? typeOf(row, item) : typeOf(row)
      const values = item && !item.structs ? valuesOf(md, { ...item, names: row.names, nameCount: row.nameCount }) : valuesOf(md, row)
      html += `<tr class="cfg-d${level}">`
      html += `<td class="cfg-key"><code>${label}</code><span class="cfg-type">${esc(type)}</span></td>`
      html += `<td class="cfg-values">${values}</td>`
      html += `<td class="cfg-num">${count(source.n)}</td>`
      if (withNotes) {
        const cell = []
        const note = noteFor(row.path)
        if (note) cell.push(md.renderInline(note))
        if (ids.length > 1 && row.units < ids.length && depth === 0) {
          const bare = (name) => (name.endsWith('.cfg') ? name.slice(0, -4) : name)
          const where = row.in.map((at) => `<code>${esc(bare(names[at]))}</code>`)
          cell.push(`<span class="cfg-where">Only in ${moreList(where, SHOW.files)}</span>`)
        }
        const remarks = [...(row.remarks || []), ...((item && item.remarks) || [])].map((remark) => `<span class="cfg-remark">In the file: ${esc(remark)}</span>`)
        if (remarks.length) cell.push(moreList(remarks, 2, ''))
        html += `<td class="cfg-note">${cell.join(' ')}</td>`
      }
      html += '</tr>\n'
    }
    return `${html}</tbody></table>${TABLE_CLOSE}\n`
  }

  function renderKinds(md, spec, content, env) {
    const esc = md.utils.escapeHtml
    const ids = resolve(spec, env.label)
    if (ids.length !== 1) throw new Error(`${env.label}: "config kinds" takes one unit`)
    const u = unit(ids[0])
    if (!u.kinds) throw new Error(`${env.label}: "${spec}" is not split into kinds by the census (see BY_KEY and FAMILIES in tools/config-data/census.mjs)`)
    const { notes } = readBody(content)
    const strip = (value) => (value.includes('::') ? value.slice(value.indexOf('::') + 2) : value)
    for (const key of notes.keys()) {
      if (key !== '' && !u.kinds.some((kind) => strip(kind.value) === key || kind.value === key)) {
        throw new Error(`${env.label}: "config kinds ${spec}" has a note for "${key}", which is not a ${u.by} of that unit`)
      }
    }
    // Keys every kind sets say nothing about a kind: leave them out of the lists.
    const common = new Set()
    const total = u.kinds.reduce((sum, kind) => sum + kind.entries, 0)
    const tally = new Map()
    for (const kind of u.kinds) for (const [key, n] of kind.keys) tally.set(key, (tally.get(key) || 0) + n)
    for (const [key, n] of tally) if (n >= total * 0.95) common.add(key)
    // Also a key that most KINDS set, however many entries inherit it unseen
    // (with templates, a key every kind has is written by few entries).
    if (u.kinds.length >= 5) {
      const inKinds = new Map()
      for (const kind of u.kinds) {
        for (const [key, n] of kind.keys) if (n >= kind.entries * 0.05) inKinds.set(key, (inKinds.get(key) || 0) + 1)
      }
      for (const [key, n] of inKinds) if (n >= u.kinds.length * 0.6) common.add(key)
    }

    let html = TABLE_OPEN + '<table class="cfg-keys"><thead><tr>'
    html += `<th>${esc(u.by)}</th><th class="cfg-num">Entries</th><th>Keys of its own</th><th>Notes</th></tr></thead><tbody>\n`
    for (const kind of u.kinds) {
      const own = kind.keys.filter(([key, n]) => !common.has(key) && n >= kind.entries * 0.05).map(([key]) => key)
      const shown = moreList(own.map((key) => `<code>${esc(key)}</code>`), 24)
      const note = notes.get(strip(kind.value)) || notes.get(kind.value) || ''
      html += `<tr><td class="cfg-key"><code>${esc(strip(kind.value))}</code></td><td class="cfg-num">${count(kind.entries)}</td>`
      html += `<td class="cfg-values">${shown}</td><td class="cfg-note">${note ? md.renderInline(note) : ''}</td></tr>\n`
    }
    html += `</tbody></table>${TABLE_CLOSE}\n`
    if (common.size > 0) {
      const list = [...common].map((key) => `<code>${esc(key)}</code>`).join(', ')
      html += `<p class="cfg-aside">Set by nearly every entry whatever its kind, and so left out above: ${list}.</p>\n`
    }
    return html
  }

  function renderCompare(md, spec, content, env) {
    const esc = md.utils.escapeHtml
    const ids = resolve(spec, env.label)
    if (ids.length < 2) throw new Error(`${env.label}: "config compare" needs two or more units`)
    const { options } = readBody(content)
    const all = ids.map(unit)
    const paths = []
    const seen = new Set()
    for (const u of all) for (const row of u.keys) if (!seen.has(row.path)) (seen.add(row.path), paths.push(row.path))
    const single = (row) => (row && row.values && row.distinct === 1 && !row.more ? row.values[0][0] : null)
    const maps = all.map((u) => new Map(u.keys.map((row) => [row.path, row])))

    let html = TABLE_OPEN + '<table class="cfg-keys cfg-compare"><thead><tr><th>Key</th>'
    for (const id of ids) html += `<th>${esc(unitName(id).slice(0, -4))}</th>`
    html += '</tr></thead><tbody>\n'
    let rows = 0
    const topOf = (p) => {
      const dot = p.indexOf('.')
      const first = dot === -1 ? p : p.slice(0, dot)
      return first.endsWith('[]') ? first.slice(0, -2) : first
    }
    for (const p of paths) {
      if (options.under && !p.startsWith(options.under)) continue
      if (options.only && !options.only.includes(topOf(p))) continue
      if (options.skip && options.skip.includes(topOf(p))) continue
      const cells = maps.map((m) => m.get(p))
      // A struct has no value of its own to compare; its fields follow.
      if (cells.filter(Boolean).every((row) => row.structs && !row.values)) continue
      const values = cells.map((row) => (row ? single(row) : undefined))
      const first = values[0]
      if (values.every((v) => v === first && v !== null && v !== undefined)) continue
      if (values.every((v) => v === null)) continue
      rows++
      html += `<tr><td class="cfg-key"><code>${esc(p)}</code></td>`
      for (const v of values) {
        html += `<td class="cfg-values">${v === undefined ? '<span class="cfg-unused">not set</span>' : v === null ? '<span class="cfg-unused">several</span>' : `<code>${esc(v === '' ? '(blank)' : v)}</code>`}</td>`
      }
      html += '</tr>\n'
    }
    if (rows === 0) return '<p class="cfg-aside">These files set the same values for every key they share.</p>\n'
    return `${html}</tbody></table>${TABLE_CLOSE}\n`
  }

  /** Every place an enum type is used: unit -> keys. */
  let enumUse = null
  function enumUses() {
    if (enumUse) return enumUse
    load()
    enumUse = new Map()
    for (const entry of index.units) {
      for (const row of unit(entry.id).keys) {
        for (const type of Object.keys(row.enums || {})) {
          let uses = enumUse.get(type)
          if (!uses) enumUse.set(type, (uses = new Map()))
          if (!uses.has(entry.id)) uses.set(entry.id, [])
          const key = row.path.split('.').pop().split('[]').join('')
          if (!uses.get(entry.id).includes(key)) uses.get(entry.id).push(key)
        }
      }
    }
    return enumUse
  }

  function membersHtml(md, type) {
    const esc = md.utils.escapeHtml
    const known = enums[type]
    if (!known) return ''
    return known.members
      .map((member) => (known.used[member] ? `<code>${esc(member)}</code>` : `<code class="cfg-unused">${esc(member)}</code>`))
      .join(', ')
  }

  function renderValues(md, spec, _content, env) {
    load()
    const type = spec.trim()
    if (!enums[type]) throw new Error(`${env.label}: there is no enum "${type}" in data/config-data/enums.json`)
    return `<p class="cfg-members">${enumLink(md, type)}: ${membersHtml(md, type)}</p>\n`
  }

  function renderEnums(md, spec) {
    load()
    const esc = md.utils.escapeHtml
    const uses = enumUses()
    // `config enums A-F` limits the table to a range of first letters (after the E).
    let from = 'A'
    let to = 'Z'
    const range = spec.trim().toUpperCase()
    if (range.length === 3 && range[1] === '-') {
      from = range[0]
      to = range[2]
    }
    let html = TABLE_OPEN + '<table class="cfg-keys"><thead><tr><th>Enum</th><th>Members</th><th>Used by</th></tr></thead><tbody>\n'
    for (const type of Object.keys(enums).sort()) {
      const letter = type[1].toUpperCase()
      if (letter < from || letter > to) continue
      const known = enums[type]
      const where = [...(uses.get(type) || new Map())]
      // "Key, Key in File, File and N more": the keys once, then the files.
      const keys = []
      for (const [, names] of where) for (const name of names) if (!keys.includes(name)) keys.push(name)
      const keyList = moreList(keys.map((name) => `<code>${esc(name)}</code>`), 3)
      const fileList = moreList(where.map(([id]) => unitLink(md, id)), 3)
      html += `<tr id="${enumAnchor(type)}"><td class="cfg-key"><code>${esc(type)}</code>${known.source === 'configs' ? '<span class="cfg-type">members seen in the files only</span>' : ''}</td>`
      html += `<td class="cfg-values">${membersHtml(md, type)}</td>`
      html += `<td class="cfg-note">${where.length > 0 ? `${keyList} in ${fileList}` : ''}</td></tr>\n`
    }
    return `${html}</tbody></table>${TABLE_CLOSE}\n`
  }

  function renderCatalogue(md) {
    load()
    const esc = md.utils.escapeHtml
    const documented = scanDocs()
    let html = TABLE_OPEN + '<table class="cfg-keys"><thead><tr><th>File</th><th class="cfg-num">Entries</th><th>What it holds</th></tr></thead><tbody>\n'
    for (const entry of index.units) {
      const doc = documented.get(entry.id)
      const name = entry.id.endsWith('/*') ? `${entry.id.slice(0, -2)}/ (${count(entry.files)} files)` : `${entry.id}.cfg`
      const link = doc ? `<a href="${esc(doc.page)}#${esc(doc.anchor)}"><code>${esc(name)}</code></a>` : `<code>${esc(name)}</code>`
      html += `<tr><td class="cfg-key">${link}</td><td class="cfg-num">${count(entry.entries)}</td>`
      html += `<td class="cfg-note">${doc && doc.blurb ? md.renderInline(doc.blurb) : '<span class="cfg-unused">Not written up yet.</span>'}</td></tr>\n`
    }
    return `${html}</tbody></table>${TABLE_CLOSE}\n`
  }

  const BLOCKS = {
    file: renderFile,
    keys: renderKeys,
    kinds: renderKinds,
    compare: renderCompare,
    values: renderValues,
    enums: renderEnums,
    catalogue: renderCatalogue,
  }

  return {
    dataDir,
    reset,
    resetDocs,
    /** Is this fence one of ours? */
    handles: (info) => info.trim() === 'config' || info.trim().startsWith('config '),
    render(md, info, content, env) {
      const words = info.trim().slice('config'.length).trim()
      const space = words.indexOf(' ')
      const kind = space === -1 ? words : words.slice(0, space)
      const spec = space === -1 ? '' : words.slice(space + 1).trim()
      const block = BLOCKS[kind]
      if (!block) throw new Error(`${env.label}: "config ${kind}" is not a config block (${Object.keys(BLOCKS).join(', ')})`)
      return block(md, spec, content, env)
    },
    searchText,
    /** Where a unit's `config file` block is, for links from other tables. */
    where(id) {
      load()
      const doc = scanDocs().get(id)
      return doc ? { page: doc.page, anchor: doc.anchor } : null
    },
    /** Units no page documents with a `config file` block. */
    undocumented() {
      load()
      const documented = scanDocs()
      return index.units.filter((entry) => !documented.has(entry.id)).map((entry) => entry.id)
    },
    game: () => (load(), index.game),
  }
}
