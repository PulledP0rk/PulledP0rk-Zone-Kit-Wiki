/**
 * console-tables: the tables of the Console Commands pages.
 *
 * The data is data/console-data/console.json, made by
 * the tools that make the wiki's data, from the Zone Kit (compared with the
 * retail game, to say what the game you play has), the kit's config files and
 * the engine's autocomplete list.
 *
 * A fenced block whose language is `console` is a directive:
 *
 *   ```console summary                       how many of each kind, kit and retail
 *   ```console commands <group>              the game's X commands of one group;
 *   XName: a note (optional, one per line)   lines `Name: text` add notes
 *   ```console enums game | engine           the enums those commands take
 *   ```console functions engine | tests      console functions on engine classes
 *   ```console registered <prefixes> [from <name>] [to <name>]   registered commands
 *   ```console variables <prefixes>|game [from <name>] [to <name>]   variables;
 *   name: a note (optional)                  lines `name: text` add notes
 *   ```console autocomplete                  the engine's typed-in command list
 *   ```console keys                          the keys that open the console
 *   ```console kit                           every variable the kit's config files set
 *   ```console scalability settings | <Group>   the quality levels
 *   ```console retail                        names only the retail game has
 *   ```console source                        where the data comes from, as one line
 *
 * <prefixes> is a comma list of what comes before the first dot of a name,
 * in lower case (`r`, `p`, `gsc`); `-` stands for names with no dot.
 *
 * Project rule: no regular expressions. Everything here is plain string logic.
 */
import fs from 'node:fs'
import path from 'node:path'
import { TABLE_OPEN, TABLE_CLOSE } from './config-tables.js'
import { slugify, plural, count } from './table-kit.js'

const DATA_DIR = ['data', 'console-data']
const BLOCK = 'console'

export const prefixOf = (name) => {
  const dot = name.indexOf('.')
  return dot === -1 ? '-' : name.slice(0, dot).toLowerCase()
}
export const enumAnchor = (name) => `enum-${slugify(name)}`
const lower = (s) => s.toLowerCase()

export function createConsoleTables({ root, contentDir }) {
  const dataDir = path.join(root, ...DATA_DIR)
  let data = null
  let docs = null

  function load() {
    if (data) return data
    const file = path.join(dataDir, 'console.json')
    if (!fs.existsSync(file)) throw new Error('data/console-data/console.json is missing: it is generated from the Zone Kit, and the repository carries it')
    data = JSON.parse(fs.readFileSync(file, 'utf8'))
    data.variables = data.objects.filter((o) => o.kind === 'variable')
    data.registered = data.objects.filter((o) => o.kind === 'command')
    return data
  }
  const reset = () => {
    data = null
    docs = null
  }
  const resetDocs = () => {
    docs = null
  }

  function split(info) {
    const words = info.trim().slice(BLOCK.length).trim()
    const space = words.indexOf(' ')
    return { kind: space === -1 ? words : words.slice(0, space), spec: space === -1 ? '' : words.slice(space + 1).trim() }
  }

  /** `<prefixes> [from <name>] [to <name>]` -> a filter over a sorted list. */
  function selection(spec, label, what) {
    const words = spec.split(' ').filter((w) => w !== '')
    if (words.length === 0) throw new Error(`${label}: a "console ${what}" block needs prefixes`)
    const list = words[0].split(',').map((x) => x.trim()).filter((x) => x !== '')
    let from = null
    let to = null
    for (let i = 1; i < words.length; i += 2) {
      if (words[i] === 'from') from = lower(words[i + 1] || '')
      else if (words[i] === 'to') to = lower(words[i + 1] || '')
      else throw new Error(`${label}: "console ${what} ${spec}": expected "from <name>" or "to <name>"`)
    }
    const game = list.length === 1 && list[0] === 'game'
    return (o) => {
      if (game ? !o.game : !list.includes(prefixOf(o.name))) return false
      const n = lower(o.name)
      if (from !== null && n < from) return false
      if (to !== null && n > to) return false
      return true
    }
  }

  /** Note lines in a block: `Name: text`. */
  function notesOf(content) {
    const notes = new Map()
    for (const raw of content.split('\n')) {
      const line = raw.trim()
      if (line === '') continue
      const colon = line.indexOf(': ')
      if (colon === -1) continue
      notes.set(lower(line.slice(0, colon)), line.slice(colon + 2))
    }
    return notes
  }

  /** Every name the pages list, to find what no page shows. */
  function scanDocs() {
    if (docs) return docs
    const d = load()
    docs = { variables: new Set(), registered: new Set(), groups: new Set() }
    const walk = (dir, rel) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) walk(full, rel === '' ? entry.name : `${rel}/${entry.name}`)
        else if (entry.name.endsWith('.md')) {
          const label = `${rel}/${entry.name}`
          for (const raw of fs.readFileSync(full, 'utf8').split('\n')) {
            const line = raw.trim()
            if (!line.startsWith('```console ')) continue
            const { kind, spec } = split(line.slice(3))
            if (kind === 'variables') for (const o of d.variables.filter(selection(spec, label, kind))) docs.variables.add(o.name)
            if (kind === 'registered') for (const o of d.registered.filter(selection(spec, label, kind))) docs.registered.add(o.name)
            if (kind === 'commands') docs.groups.add(spec)
          }
        }
      }
    }
    walk(contentDir, '')
    return docs
  }

  function tools(md) {
    const esc = md.utils.escapeHtml
    const code = (text) => `<code>${esc(String(text))}</code>`
    const dim = (text) => `<span class="cfg-unused">${esc(text)}</span>`
    const text = (s) => esc(s).split('\r\n').join('\n').split('\n').join('<br>')
    const table = (head, rows, cls) => {
      let html = `${TABLE_OPEN}<table class="cfg-keys wpn-table${cls ? ` ${cls}` : ''}">`
      html += `<thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>\n`
      return `${html}${rows.join('\n')}</tbody></table>${TABLE_CLOSE}\n`
    }
    const retail = (o) => (o.retail === undefined ? dim('not checked') : o.retail ? 'yes' : dim('no'))
    const groupRow = (html, span) => `<tr class="wpn-group"><th colspan="${span}" scope="colgroup">${html}</th></tr>`
    /** A name as code; names are never broken. */
    const name = (n) => `<code>${esc(n)}</code>`
    /** Facts under a name, each on its own line, dimmed. */
    const facts = (list) => list.filter(Boolean).map((x) => `<br><span class="con-fact">${x}</span>`).join('')
    const notRetail = (o) => (o.retail === false ? dim('not in the retail game') : '')
    return { esc, code, dim, text, table, retail, groupRow, name, facts, notRetail }
  }

  /** A parameter: name, type, default. Enum types link to their list. */
  function paramHtml(t, p, page) {
    let type = p.type
    if (p.enum) type = `<a href="/console/${page}#${enumAnchor(p.enum)}">${t.esc(p.enum)}</a>`
    else if (p.struct) type = `${t.esc(p.struct)} ${t.dim('struct')}`
    else if (p.cls) type = `${t.esc(p.cls)}`
    else if (p.of) type = `array of ${t.esc(p.of)}`
    else type = t.esc(type)
    const def = p.default !== undefined ? ` ${t.dim('=')} ${t.code(p.default === '' ? '""' : p.default)}` : ''
    const out = p.out ? ` ${t.dim('(out)')}` : ''
    return `${t.code(p.name)} ${type}${def}${out}`
  }
  /** The page that lists the enums a function takes. */
  const enumPage = (f) => (f.group ? 'game-commands' : 'engine-commands')
  const paramsHtml = (t, f) => (f.params.length ? f.params.map((p) => paramHtml(t, p, enumPage(f))).join('<br>') : t.dim('none'))
  /** A command: how it is typed, then each parameter, then whether retail has it. */
  const commandCell = (t, f) => `<code>${t.esc(usage(f))}</code>${t.facts([...f.params.map((p) => paramHtml(t, p, enumPage(f))), t.notRetail(f)])}`
  /** How a command is typed: name and parameters. */
  const usage = (f) => [f.name, ...f.params.filter((p) => !p.out).map((p) => `<${p.name}>`)].join(' ')

  /* ── Blocks ────────────────────────────────────────────────────────────── */

  function renderSummary(md) {
    const t = tools(md)
    const d = load()
    const inRetail = (list) => (d.retail ? count(list.filter((o) => o.retail).length) : '-')
    const game = d.functions.filter((f) => f.group)
    const engine = d.functions.filter((f) => !f.group && f.module !== 'InterchangeTests')
    const tests = d.functions.filter((f) => f.module === 'InterchangeTests')
    const rows = [
      ['The game\'s X commands (console functions of the game)', game],
      ['Console functions of engine classes', engine],
      ['Engine test functions (not console commands)', tests],
      ['Registered console commands', d.registered],
      ['Console variables', d.variables],
      ['… of them registered in the game\'s own code', d.variables.filter((o) => o.game)],
    ].map(([label, list]) => `<tr><td>${t.esc(label)}</td><td class="cfg-num">${count(list.length)}</td><td class="cfg-num">${inRetail(list)}</td></tr>`)
    rows.push(`<tr><td>${t.esc('Typed-in commands in the engine\'s autocomplete list')}</td><td class="cfg-num">${count(d.autocomplete.length)}</td><td class="cfg-num">${t.dim('-')}</td></tr>`)
    return t.table(['What', 'In the Zone Kit', 'Also in the retail game'], rows, 'wpn-about')
  }

  function renderCommands(md, spec, content, env) {
    const t = tools(md)
    const d = load()
    const group = d.groups.find((g) => g.id === spec)
    if (!group) throw new Error(`${env.label}: "console commands ${spec}": no such group (${d.groups.map((g) => g.id).join(', ')})`)
    const notes = notesOf(content)
    const list = d.functions.filter((f) => f.group === spec)
    const known = new Set(list.map((f) => lower(f.name)))
    for (const key of notes.keys()) if (!known.has(key)) throw new Error(`${env.label}: a note names ${key}, which is not in group ${spec}`)
    const rows = list.map((f) => {
      const note = notes.get(lower(f.name))
      const about = [f.tooltip ? t.text(f.tooltip) : '', note ? md.renderInline(note) : ''].filter(Boolean).join('<br>')
      return `<tr><td>${commandCell(t, f)}</td><td>${about || t.dim('-')}</td></tr>`
    })
    return `<p class="cfg-aside">${t.esc(plural(list.length, 'command'))}</p>\n${t.table(['Command and parameters', 'Notes'], rows, 'con-table')}`
  }

  function renderEnums(md, spec, content, env) {
    const t = tools(md)
    const d = load()
    if (spec !== 'game' && spec !== 'engine') throw new Error(`${env.label}: "console enums ${spec}": use game or engine`)
    const mine = (f) => (spec === 'game' ? !!f.group : !f.group)
    const names = Object.keys(d.enums).filter((n) => d.functions.some((f) => mine(f) && f.params.some((p) => p.enum === n))).sort()
    let html = ''
    for (const name of names) {
      const members = d.enums[name].filter(([m]) => !m.endsWith('_MAX'))
      const users = d.functions.filter((f) => mine(f) && f.params.some((p) => p.enum === name)).map((f) => f.name)
      html += `<h3 id="${enumAnchor(name)}">${t.esc(name)}</h3>\n`
      html += `<p class="cfg-aside">Taken by ${users.map((u) => t.code(u)).join(', ')}.</p>\n`
      html += t.table(['Member', 'Number'], members.map(([m, v]) => `<tr><td>${t.code(m)}</td><td class="cfg-num">${v}</td></tr>`))
    }
    return html
  }

  function renderFunctions(md, spec, content, env) {
    const t = tools(md)
    const d = load()
    let list
    if (spec === 'engine') list = d.functions.filter((f) => !f.group && f.module !== 'InterchangeTests')
    else if (spec === 'tests') list = d.functions.filter((f) => f.module === 'InterchangeTests')
    else throw new Error(`${env.label}: "console functions ${spec}": use engine or tests`)
    const owners = [...new Set(list.map((f) => f.owner))].sort()
    const rows = []
    for (const owner of owners) {
      rows.push(t.groupRow(t.code(owner), 2))
      for (const f of list.filter((x) => x.owner === owner)) {
        const about = [f.tooltip ? t.text(f.tooltip) : '', f.deprecated ? t.dim(`Deprecated${typeof f.deprecated === 'string' ? `: ${f.deprecated}` : ''}`) : ''].filter(Boolean).join('<br>')
        rows.push(`<tr><td>${commandCell(t, f)}</td><td>${about || t.dim('no description')}</td></tr>`)
      }
    }
    return `<p class="cfg-aside">${t.esc(plural(list.length, 'function'))} on ${owners.length === 1 ? 'one class' : `${owners.length} classes`}</p>\n${t.table(['Command and parameters', 'Description'], rows, 'con-table')}`
  }

  function renderRegistered(md, spec, content, env) {
    const t = tools(md)
    const d = load()
    const list = d.registered.filter(selection(spec, env.label, 'registered'))
    const notes = notesOf(content)
    const rows = list.map((o) => {
      const note = notes.get(lower(o.name))
      const help = [o.help ? t.text(o.help) : t.dim('no help text'), note ? md.renderInline(note) : ''].filter(Boolean).join('<br>')
      return `<tr><td>${t.name(o.name)}${o.game ? ` ${t.dim('game')}` : ''}${t.facts([t.notRetail(o)])}</td><td>${help}</td></tr>`
    })
    return `<p class="cfg-aside">${t.esc(plural(list.length, 'command'))}</p>\n${t.table(['Command', 'Help text'], rows, 'con-table')}`
  }

  const valueHtml = (t, o) => {
    if (o.defaultFromCode) return t.dim('set in code')
    if (o.default === undefined || o.default === null) return t.dim('not read')
    if (o.type === 'string') return o.default === '' ? t.dim('empty') : t.code(o.default)
    return t.code(String(o.default))
  }

  function renderVariables(md, spec, content, env) {
    const t = tools(md)
    const d = load()
    const list = d.variables.filter(selection(spec, env.label, 'variables'))
    const notes = notesOf(content)
    const known = new Set(list.map((o) => lower(o.name)))
    for (const key of notes.keys()) if (!known.has(key)) throw new Error(`${env.label}: a note names ${key}, which this block does not list`)
    const rows = list.map((o) => {
      const kit = (o.kit || []).map((k) => `${t.esc(k.file)} sets ${t.code(k.value)}`)
      const note = notes.get(lower(o.name))
      const help = [o.help ? t.text(o.help) : t.dim('no help text'), note ? md.renderInline(note) : ''].filter(Boolean).join('<br>')
      const flags = o.flags && o.flags.length ? t.esc(o.flags.join(', ')) : ''
      const facts = [`${t.esc(o.type)}, default ${valueHtml(t, o)}`, ...kit, flags, t.notRetail(o)]
      return `<tr><td>${t.name(o.name)}${o.game ? ` ${t.dim('game')}` : ''}${t.facts(facts)}</td><td>${help}</td></tr>`
    })
    return `<p class="cfg-aside">${t.esc(plural(list.length, 'variable'))}</p>\n${t.table(['Variable', 'Help text'], rows, 'con-table')}`
  }

  function renderAutocomplete(md) {
    const t = tools(md)
    const d = load()
    const rows = d.autocomplete.map((a) => `<tr><td>${t.code(a.command)}</td><td>${a.desc ? t.esc(a.desc) : t.dim('-')}</td></tr>`)
    return t.table(['What to type', 'Description in the list'], rows)
  }

  function renderKeys(md) {
    const t = tools(md)
    const d = load()
    const rows = d.consoleKeys.map((k) => `<tr><td>${t.code(`${k.op}ConsoleKeys=${k.key}`)}</td><td>${k.op === '-' ? 'removes the key from the list it inherits' : 'adds the key'}</td></tr>`)
    return t.table(['Line in DefaultInput.ini', 'What it does'], rows)
  }

  function renderKit(md) {
    const t = tools(md)
    const d = load()
    const list = d.variables.filter((o) => o.kit)
    const rows = []
    const files = [...new Set(list.flatMap((o) => o.kit.map((k) => k.file)))]
    for (const file of files) {
      rows.push(t.groupRow(t.code(file), 4))
      for (const o of list) {
        for (const k of o.kit.filter((x) => x.file === file)) {
          rows.push(`<tr><td>${t.code(o.name)}</td><td>${t.dim(`[${k.section}]`)}</td><td>${t.code(k.value)}</td><td>${valueHtml(t, o)}</td></tr>`)
        }
      }
    }
    return `<p class="cfg-aside">${t.esc(plural(list.length, 'variable'))}</p>\n${t.table(['Variable', 'Section', 'The kit sets', 'Default in code'], rows)}`
  }

  function renderScalability(md, spec, content, env) {
    const t = tools(md)
    const d = load()
    if (spec === 'settings') {
      return t.table(['Setting', 'Value'], d.scalability.settings.map(([k, v]) => `<tr><td>${t.code(k)}</td><td>${t.code(v)}</td></tr>`))
    }
    const g = d.scalability.groups.find((x) => x.name === spec)
    if (!g) throw new Error(`${env.label}: "console scalability ${spec}": no such group (${d.scalability.groups.map((x) => x.name).join(', ')})`)
    const rows = g.cvars.map((c) => `<tr><td>${t.code(c.name)}${c.known ? '' : ` ${t.dim('(not registered in the kit)')}`}</td>${g.levels.map((l) => `<td>${c.values[l] === undefined ? t.dim('-') : t.code(c.values[l])}</td>`).join('')}</tr>`)
    return t.table(['Variable', ...g.levels.map((l) => `@${l}`)], rows)
  }

  function renderRetail(md) {
    const t = tools(md)
    const d = load()
    if (!d.retail) return `<p>${t.dim('The retail game was not read for this data.')}</p>\n`
    const rows = d.retail.onlyRegistered.map((x) => `<tr><td>${t.code(x.name)}</td><td>${t.esc(x.kind === 'variable' ? x.type || 'variable' : 'command')}</td><td>${x.help ? t.text(x.help) : t.dim('no help text')}</td></tr>`)
    let html = `<p class="cfg-aside">${t.esc(plural(d.retail.onlyRegistered.length, 'name'))} registered only in the retail game</p>\n${t.table(['Name', 'Kind', 'Help text'], rows)}`
    if (d.retail.onlyFunctions.length) html += `<p>Console functions only in the retail game: ${d.retail.onlyFunctions.map((n) => t.code(n)).join(', ')}.</p>\n`
    return html
  }

  function renderSource(md) {
    const t = tools(md)
    const d = load()
    const parts = [`The Zone Kit at game version ${t.esc(d.game)} (Unreal Engine ${t.esc(d.engine)}, build of ${d.editor.date})`]
    if (d.retail) parts.push(`compared with the retail game (build of ${d.retail.date})`)
    return `<p class="cfg-aside">${parts.join('; ')}.</p>\n`
  }

  const BLOCKS = {
    summary: renderSummary,
    commands: renderCommands,
    enums: renderEnums,
    functions: renderFunctions,
    registered: renderRegistered,
    variables: renderVariables,
    autocomplete: renderAutocomplete,
    keys: renderKeys,
    kit: renderKit,
    scalability: renderScalability,
    retail: renderRetail,
    source: renderSource,
  }

  /** What a block gives the search index: names, never numbers. */
  function searchText(info, content, env) {
    const { kind, spec } = split(info)
    const d = load()
    if (kind === 'commands') return d.functions.filter((f) => f.group === spec).map((f) => f.name).join(', ')
    if (kind === 'functions') return d.functions.filter((f) => (spec === 'tests' ? f.module === 'InterchangeTests' : !f.group && f.module !== 'InterchangeTests')).map((f) => f.name).join(', ')
    if (kind === 'variables') return d.variables.filter(selection(spec, env.label, kind)).map((o) => o.name).join(', ')
    if (kind === 'registered') return d.registered.filter(selection(spec, env.label, kind)).map((o) => o.name).join(', ')
    if (kind === 'autocomplete') return d.autocomplete.map((a) => a.command).join(', ')
    if (kind === 'enums') return Object.keys(d.enums).join(', ')
    return ''
  }

  return {
    dataDir,
    reset,
    resetDocs,
    handles: (info) => info.trim() === BLOCK || info.trim().startsWith(`${BLOCK} `),
    render(md, info, content, env) {
      const { kind, spec } = split(info)
      const block = BLOCKS[kind]
      if (!block) throw new Error(`${env.label}: "console ${kind}" is not a console block (${Object.keys(BLOCKS).join(', ')})`)
      return block(md, spec, content, env)
    },
    searchText,
    /** Names no page lists: variables, registered commands, command groups. */
    undocumented() {
      const d = load()
      const seen = scanDocs()
      return [
        ...d.variables.filter((o) => !seen.variables.has(o.name)).map((o) => `variable ${o.name}`),
        ...d.registered.filter((o) => !seen.registered.has(o.name)).map((o) => `command ${o.name}`),
        ...d.groups.filter((g) => !seen.groups.has(g.id)).map((g) => `command group ${g.id}`),
      ]
    },
  }
}
