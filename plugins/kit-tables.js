/**
 * kit-tables: the tables of the Interface, Audio, Blueprints and Editor,
 * World and Levels and Reference pages.
 *
 * A page names a Blueprint, a widget, a data table or a folder; the build
 * draws the tables from data/kit-data/*.json (generated from the Zone Kit; the
 * repository carries it).
 *
 * A fenced block whose language is `kit` is a directive:
 *
 *   ```kit blueprint <name or /Game path>   one Blueprint or widget: parent,
 *   One line about it (optional).            variables, functions, events,
 *   ```                                      components, defaults, widget tree
 *   ```kit blueprints <folders>|here  the Blueprints under those folders (or with a sheet on this page), side by side
 *   ```kit natives <cls,...>        native classes the kit's Blueprints build on
 *   ```kit table <name>             one data table, every row
 *   ```kit tables <folders>         the data tables under those folders
 *   ```kit enums <folders>          Blueprint enums, every member
 *   ```kit structs <folders>        Blueprint structs, every field
 *   ```kit input actions | contexts every input action / every key binding
 *   ```kit assets <classes>         every asset of those classes, every value
 *   ```kit curves <folders>         curves, every key
 *   ```kit audio folders <folders> | named <class> | units | summary
 *   ```kit world maps | levels <folders> | classes | sequences | counted <class> | graphs
 *   ```kit prefixes                 asset name prefixes and the kinds they mark
 *   ```kit api <classes>            the game's functions a Blueprint can call, by class
 *   ```kit source                   where the data comes from, as one line
 *
 * <folders> is a comma list of folder prefixes under /Game, or `all`.
 *
 * Project rule: no regular expressions. Everything here is plain string logic.
 */
import fs from 'node:fs'
import path from 'node:path'
import { TABLE_OPEN, TABLE_CLOSE } from './config-tables.js'
import { slugify, plural, moreList, count } from './table-kit.js'

const DATA_DIR = ['data', 'kit-data']
/** A table longer than this opens behind a line. */
const FOLD = 40
/** A value longer than this shows its start and its length. */
const LONG = 600

export const bpAnchor = (name) => `bp-${slugify(name)}`
const nameOf = (pkg) => pkg.slice(pkg.lastIndexOf('/') + 1)

export function createKitTables({ root, contentDir, contentName }) {
  const dataDir = path.join(root, ...DATA_DIR)
  const cache = {}
  let docs = null

  function part(name) {
    if (cache[name]) return cache[name]
    const file = path.join(dataDir, `${name}.json`)
    if (!fs.existsSync(file)) throw new Error(`data/kit-data/${name}.json is missing: it is generated from the Zone Kit, and the repository carries it`)
    cache[name] = JSON.parse(fs.readFileSync(file, 'utf8'))
    if (name === 'blueprints') {
      const d = cache[name]
      d.byPackage = new Map(d.blueprints.map((b) => [b.package, b]))
      d.byName = new Map()
      for (const b of d.blueprints) {
        if (!d.byName.has(b.name)) d.byName.set(b.name, [])
        d.byName.get(b.name).push(b)
      }
    }
    return cache[name]
  }

  function split(info) {
    const words = info.trim().slice('kit'.length).trim()
    const space = words.indexOf(' ')
    return { kind: space === -1 ? words : words.slice(0, space), spec: space === -1 ? '' : words.slice(space + 1).trim() }
  }

  /** Every Blueprint sheet the pages hold: package -> page and anchor. */
  function scanDocs() {
    if (docs) return docs
    docs = { sheets: new Map(), byLabel: new Map() }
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
      for (const raw of fs.readFileSync(file, 'utf8').split('\n')) {
        const line = raw.trim()
        if (!line.startsWith('```kit blueprint ')) continue
        const spec = line.slice('```kit blueprint '.length).trim()
        const b = findBlueprint(spec, label)
        if (docs.sheets.has(b.package)) throw new Error(`${label}: ${b.package} already has a sheet on ${docs.sheets.get(b.package).page}`)
        docs.sheets.set(b.package, { page, anchor: anchorOf(b) })
        if (!docs.byLabel.has(label)) docs.byLabel.set(label, [])
        docs.byLabel.get(label).push(b)
      }
    }
    walk(contentDir, '')
    return docs
  }
  const reset = () => {
    for (const key of Object.keys(cache)) delete cache[key]
    docs = null
  }
  const resetDocs = () => {
    docs = null
  }

  function findBlueprint(spec, label) {
    const d = part('blueprints')
    if (spec.startsWith('/Game/')) {
      const found = d.byPackage.get(spec)
      if (!found) throw new Error(`${label}: there is no Blueprint ${spec} in the kit data`)
      return found
    }
    const list = d.byName.get(spec) || []
    if (list.length === 1) return list[0]
    if (list.length === 0) throw new Error(`${label}: there is no Blueprint named ${spec} in the kit data`)
    throw new Error(`${label}: ${list.length} Blueprints are named ${spec}; name it by its /Game path (${list.map((b) => b.package).join(', ')})`)
  }
  /** A sheet's anchor: the name, or the path when two Blueprints share the name. */
  function anchorOf(b) {
    const d = part('blueprints')
    return (d.byName.get(b.name) || []).length > 1 ? bpAnchor(b.package) : bpAnchor(b.name)
  }
  /** Where a Blueprint's sheet is, by package, or ''. */
  function hrefOf(pkg) {
    const found = scanDocs().sheets.get(pkg)
    return found ? `${found.page}#${found.anchor}` : ''
  }
  /** A class path `/Game/x/BP_Y.BP_Y_C` or a package: the package. */
  const packageOfClass = (text) => {
    const dot = text.lastIndexOf('.')
    return text.startsWith('/Game/') && dot > text.lastIndexOf('/') ? text.slice(0, dot) : text
  }

  /** Prefix lists: `a, b` or `all`. */
  function folders(spec, label, what) {
    const list = spec.split(',').map((x) => x.trim()).filter((x) => x !== '')
    if (list.length === 0) throw new Error(`${label}: a "kit ${what}" block needs folders, or "all"`)
    if (list.length === 1 && list[0] === 'all') return () => true
    return (folder) => list.some((prefix) => folder === prefix || folder.startsWith(`${prefix}/`))
  }

  function tools(md) {
    const esc = md.utils.escapeHtml
    const code = (text, cls) => `<code${cls ? ` class="${cls}"` : ''}>${esc(text)}</code>`
    const dim = (text) => `<span class="cfg-unused">${esc(text)}</span>`
    const pathCode = (text, cls) => `<code class="wpn-path${cls ? ` ${cls}` : ''}">${text.split('/').map(esc).join('/<wbr>')}</code>`
    const folderLine = (folder) => `<span class="art-folder">${pathCode(`/Game/${folder}`, 'cfg-unused')}</span>`
    /** A value as code; a long one shows its start and how long it is. */
    const value = (text) => {
      const s = String(text)
      if (s.length <= LONG) return s.startsWith('/Game/') ? pathCode(s) : code(s)
      return `${code(`${s.slice(0, LONG)}…`)} ${dim(`(${count(s.length)} characters in all; open the asset for the rest)`)}`
    }
    const pairs = (list) => list.map(([k, v]) => `${code(k)} ${value(v)}`).join('<br>')
    /** A class, linked to its sheet when it is a Blueprint the wiki documents. */
    const classRef = (text, withFolder = true) => {
      if (!text) return dim('none')
      const pkg = packageOfClass(text)
      if (pkg.startsWith('/Game/')) {
        const href = hrefOf(pkg)
        const inner = code(nameOf(pkg))
        const linked = href ? `<a href="${esc(href)}">${inner}</a>` : inner
        return withFolder ? `${linked}<span class="art-folder">${pathCode(pkg.slice(0, pkg.lastIndexOf('/')), 'cfg-unused')}</span>` : linked
      }
      const open = text.indexOf(' (')
      return open === -1 ? code(text) : `${code(text.slice(0, open))} ${dim(text.slice(open + 2, -1))}`
    }
    const lines = (parts) => parts.filter((p) => p !== '').join('<br>')
    const more = (list, show, each) => moreList(list.map(each), show)
    const table = (caption, head, rows, cls) => {
      let html = `${TABLE_OPEN}<table class="cfg-keys wpn-table${cls ? ` ${cls}` : ''}">`
      if (caption) html += `<caption>${caption}</caption>`
      html += `<thead><tr>${head.map((h) => (typeof h === 'string' ? `<th>${esc(h)}</th>` : `<th class="cfg-num">${esc(h.num)}</th>`)).join('')}</tr></thead><tbody>\n`
      return `${html}${rows.join('\n')}</tbody></table>${TABLE_CLOSE}\n`
    }
    const every = (label, rows, head) => `<details class="wpn-every"><summary>${esc(label)} <span class="cfg-unused">${esc(plural(rows.length, 'row'))}</span> <span class="more__closed cfg-unused">show</span><span class="more__open cfg-unused">hide</span></summary>${table('', head, rows)}</details>\n`
    /** A table, or behind a line when it is long. */
    const tableOrFold = (label, head, rows) => (rows.length > FOLD ? every(label, rows, head) : `<p class="cfg-aside">${esc(label)}</p>\n${table('', head, rows)}`)
    const numCell = (v) => `<td class="cfg-num">${v === null || v === undefined || v === '' ? dim('-') : esc(typeof v === 'number' ? count(v) : String(v))}</td>`
    const groupRow = (html, span) => `<tr class="wpn-group"><th colspan="${span}" scope="colgroup">${html}</th></tr>`
    return { esc, code, dim, pathCode, folderLine, value, pairs, classRef, lines, more, table, every, tableOrFold, numCell, groupRow }
  }

  /* ── One Blueprint ─────────────────────────────────────────────────────── */
  const KIND_TITLE = { Blueprint: 'Blueprint', WidgetBlueprint: 'Widget Blueprint', EditorUtilityWidgetBlueprint: 'Editor utility widget', AnimBlueprint: 'Animation Blueprint', ControlRigBlueprint: 'Control Rig' }

  function renderBlueprint(md, spec, content, env) {
    const t = tools(md)
    const { esc, code, dim } = t
    const b = findBlueprint(spec, env.label)
    const blurb = content.trim() ? `<p>${md.renderInline(content.trim())}</p>\n` : ''
    const facts = [
      `${KIND_TITLE[b.cls] || b.cls}${b.type !== 'Normal' ? `, ${b.type === 'FunctionLibrary' ? 'a function library' : b.type === 'MacroLibrary' ? 'a macro library' : b.type === 'Interface' ? 'an interface' : b.type}` : ''}`,
      b.widgets ? plural(b.widgetCount || b.widgets.length, 'widget') : '',
      b.variables.length ? plural(b.variables.length, 'variable') : '',
      b.functions.length ? plural(b.functions.length, 'function') : '',
      b.events.length ? plural(b.events.length, 'event') : '',
      b.components.length ? plural(b.components.length, 'component') : '',
    ].filter(Boolean)
    const links = [`<div><dt>Parent class</dt><dd>${t.classRef(b.parent)}</dd></div>`]
    if (b.interfaces.length) links.push(`<div><dt>Interfaces</dt><dd>${b.interfaces.map((i) => t.classRef(i)).join(', ')}</dd></div>`)
    let html = `<div class="cfg-file wpn-head" id="${esc(anchorOf(b))}"><p class="cfg-file__path">${esc(b.package)}</p><p class="cfg-file__facts">${facts.map((f) => `<span>${esc(f)}</span>`).join('')}</p><dl class="cfg-file__links">${links.join('')}</dl></div>\n${blurb}`
    // What it is and what it builds on.
    const about = []
    if (b.description) about.push(`<tr><th scope="row">Description</th><td>${esc(b.description)}</td></tr>`)
    if (b.category) about.push(`<tr><th scope="row">Category</th><td>${esc(b.category)}</td></tr>`)
    const listRow = (title, list, note) => (list && list.length ? `<tr><th scope="row">${esc(title)}</th><td class="cfg-note">${t.more(list, 30, (x) => code(x))}${note ? ` ${dim(note)}` : ''}</td></tr>` : '')
    about.push(listRow('Functions', b.functions.filter((f) => f !== 'UserConstructionScript'), ''))
    if (b.functions.includes('UserConstructionScript')) about.push(`<tr><th scope="row">Construction script</th><td>${esc('yes')}</td></tr>`)
    about.push(listRow('Events it handles', b.events, ''))
    about.push(listRow('Event dispatchers', b.dispatchers, ''))
    about.push(listRow('Macros', b.macros, ''))
    about.push(listRow('Event graphs', b.graphs, ''))
    if (b.animations && b.animations.length) about.push(listRow('Widget animations', b.animations, ''))
    if (b.bindings && b.bindings.length) about.push(listRow('Property bindings', b.bindings, ''))
    if (about.filter(Boolean).length) html += `${TABLE_OPEN}<table class="cfg-keys wpn-table wpn-about"><tbody>${about.filter(Boolean).join('')}</tbody></table>${TABLE_CLOSE}\n`

    if (b.variables.length) {
      const rows = b.variables.map((v) => `<tr><td class="cfg-key">${code(v.name)}</td><td>${code(v.type || '?')}</td><td>${v.category && v.category !== 'Default' ? esc(v.category) : dim('Default')}</td><td>${v.flags.length ? esc(v.flags.join(', ')) : dim('-')}</td><td class="cfg-note">${v.tooltip ? esc(v.tooltip) : ''}${v.repNotify ? ` ${dim(`on change: ${v.repNotify}`)}` : ''}</td></tr>`)
      html += t.tableOrFold(`Variables (${b.variables.length})`, ['Variable', 'Type', 'Category', 'Settings', 'Tooltip'], rows)
    }
    if (b.components.length) {
      const rows = b.components.map((c) => `<tr><td class="cfg-key">${'&#8194;'.repeat(c.depth * 2)}${code(c.name)}${c.parent && c.depth === 0 ? `<span class="art-folder">${dim(`attached to ${c.parent}`)}</span>` : ''}</td><td>${code(c.cls)}</td><td class="cfg-note">${c.values.length ? t.pairs(c.values) : dim('class defaults')}</td></tr>`)
      html += t.tableOrFold(`Components added here (${b.components.length})`, ['Component', 'Class', 'Values it sets'], rows)
    }
    if (b.overrides.length) {
      const rows = b.overrides.map((c) => `<tr><td class="cfg-key">${code(c.name)}</td><td>${t.classRef(c.from)}</td><td class="cfg-note">${c.values.length ? t.pairs(c.values) : dim('none')}</td></tr>`)
      html += t.tableOrFold(`Inherited components it changes (${b.overrides.length})`, ['Component', 'Added in', 'Values it sets'], rows)
    }
    if (b.defaults.length) {
      const rows = b.defaults.map(([k, v]) => `<tr><td class="cfg-key">${code(k)}</td><td class="cfg-values">${t.value(v)}</td></tr>`)
      html += t.tableOrFold(`Class defaults it sets (${b.defaults.length})`, ['Property', 'Value'], rows)
    }
    if (b.widgets && b.widgets.length) {
      const rows = b.widgets.map((w) => {
        const kind = w.from ? t.classRef(w.from, false) : code(w.cls)
        const shows = [w.text ? `${dim('text')} ${esc(JSON.stringify(w.text))}` : '', w.image ? `${dim('picture')} ${t.pathCode(w.image)}${w.imageSize ? ` ${dim(w.imageSize)}` : ''}` : '', w.font ? `${dim('font')} ${code(w.font)}` : '', w.visibility ? `${dim('visibility')} ${code(w.visibility)}` : '', w.variable === true ? dim('is a variable') : w.variable === false ? dim('not a variable') : ''].filter(Boolean)
        return `<tr><td class="cfg-key">${'&#8194;'.repeat(w.depth * 2)}${code(w.name)}${w.label && w.label !== w.name ? `<span class="art-folder">${dim(`shown as ${w.label}`)}</span>` : ''}</td><td>${kind}</td><td class="cfg-note">${shows.join('<br>')}</td><td class="cfg-note">${w.layout ? `${w.slot ? `${dim(w.slot)} ` : ''}${esc(w.layout)}` : ''}</td><td class="cfg-note">${w.values.length ? t.pairs(w.values) : ''}</td></tr>`
      })
      html += t.tableOrFold(`Widget tree (${b.widgets.length})`, ['Widget', 'Kind', 'Shows', 'Place in its panel', 'Other values it sets'], rows)
    }
    return html
  }

  /* ── Blueprints side by side ───────────────────────────────────────────── */
  function renderBlueprints(md, spec, _content, env) {
    const t = tools(md)
    const { code, dim } = t
    // `here`: the Blueprints whose sheets are on this page, in page order.
    const want = spec === 'here' ? null : folders(spec, env.label, 'blueprints')
    const list = spec === 'here' ? scanDocs().byLabel.get(env.label) || [] : part('blueprints').blueprints.filter((b) => want(b.folder))
    if (!list.length) throw new Error(`${env.label}: no Blueprints under ${spec}`)
    const rows = []
    let group = null
    for (const b of list) {
      if (b.folder !== group) {
        group = b.folder
        rows.push(t.groupRow(t.pathCode(`/Game/${group}`), 7))
      }
      const href = hrefOf(b.package)
      const name = href ? `<a href="${t.esc(href)}">${code(b.name)}</a>` : code(b.name)
      rows.push(`<tr><td class="cfg-key">${name}</td><td>${t.classRef(b.parent)}</td>${t.numCell(b.variables.length || null)}${t.numCell(b.functions.filter((f) => f !== 'UserConstructionScript').length || null)}${t.numCell(b.events.length || null)}${t.numCell(b.components.length || null)}${t.numCell(b.widgets ? b.widgetCount || b.widgets.length : null)}</tr>`)
    }
    void dim
    return t.table('', ['Blueprint', 'Parent class', { num: 'Variables' }, { num: 'Functions' }, { num: 'Events' }, { num: 'Components' }, { num: 'Widgets' }], rows)
  }

  /** Native classes the kit's Blueprints and widgets build on directly. */
  function renderNatives(md, spec, _content, env) {
    const t = tools(md)
    const { code, dim } = t
    const d = part('blueprints')
    const kinds = spec ? spec.split(',').map((x) => x.trim()) : null
    const by = new Map()
    for (const b of d.blueprints) {
      if (kinds && !kinds.includes(b.cls)) continue
      if (!b.parent || b.parent.startsWith('/Game/')) continue
      if (!by.has(b.parent)) by.set(b.parent, [])
      by.get(b.parent).push(b)
    }
    if (!by.size) throw new Error(`${env.label}: no Blueprints of ${spec} build on a native class`)
    const rows = [...by.entries()].sort((a, b) => b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1)).map(([cls, list]) => `<tr><td class="cfg-key">${t.classRef(cls)}</td>${t.numCell(list.length)}<td class="cfg-note">${t.more(list, 12, (b) => {
      const href = hrefOf(b.package)
      return href ? `<a href="${t.esc(href)}">${code(b.name)}</a>` : code(b.name)
    })}</td></tr>`)
    void dim
    return t.tableOrFold(`${count(by.size)} native classes`, ['Native class', { num: 'Blueprints' }, 'Blueprints built on it'], rows)
  }

  /* ── Data tables, enums, structs ───────────────────────────────────────── */
  function renderTable(md, spec, _content, env) {
    const t = tools(md)
    const { code, dim, esc } = t
    const found = part('data').tables.filter((x) => x.name === spec || x.package === spec)
    if (found.length !== 1) throw new Error(`${env.label}: "kit table ${spec}" names ${found.length} data tables`)
    const x = found[0]
    let html = `<p class="cfg-aside">${esc(`${plural(x.rowCount || x.rows.length, 'row')} of`)} ${t.classRef(x.rowStruct)} ${dim('in')} ${t.pathCode(x.package)}</p>\n`
    if (x.csv) html += `<p class="cfg-aside">${esc(`The first ${x.rows.length} rows are below.`)} <a href="${esc(x.csv)}" download>${esc(`Download all ${count(x.rowCount)} rows (CSV)`)}</a></p>\n`
    if (x.error) html += `<p class="cfg-aside">${esc(x.error)}</p>\n`
    const keys = []
    for (const r of x.rows) for (const [k] of r.values) if (!keys.includes(k)) keys.push(k)
    if (keys.length && keys.length <= 6) {
      const rows = x.rows.map((r) => {
        const m = new Map(r.values)
        return `<tr><td class="cfg-key">${code(r.name)}</td>${keys.map((k) => `<td class="cfg-values">${m.has(k) ? t.value(m.get(k)) : dim('-')}</td>`).join('')}</tr>`
      })
      return html + t.tableOrFold(`Rows (${x.rows.length})`, ['Row', ...keys], rows)
    }
    const rows = x.rows.map((r) => `<tr><td class="cfg-key">${code(r.name)}</td><td class="cfg-note">${t.pairs(r.values)}</td></tr>`)
    return html + t.tableOrFold(`Rows (${x.rows.length})`, ['Row', 'Values'], rows)
  }

  function renderTables(md, spec, _content, env) {
    const t = tools(md)
    const want = folders(spec, env.label, 'tables')
    const list = part('data').tables.filter((x) => want(x.folder))
    const rows = list.map((x) => `<tr><td class="cfg-key">${t.code(x.name)}${t.folderLine(x.folder)}</td><td>${t.classRef(x.rowStruct)}</td>${t.numCell(x.rows.length)}<td class="cfg-note">${t.more(x.rows.map((r) => r.name), 12, (n) => t.code(n))}</td></tr>`)
    return t.table('', ['Data table', 'Row struct', { num: 'Rows' }, 'Row names'], rows)
  }

  function renderEnums(md, spec, _content, env) {
    const t = tools(md)
    const { code, dim, esc } = t
    const want = folders(spec, env.label, 'enums')
    const rows = []
    for (const e of part('data').enums.filter((x) => want(x.folder))) {
      rows.push(t.groupRow(`${code(e.name)} <span class="wpn-group__note">${esc(`/Game/${e.folder}`)}${e.description ? `: ${esc(e.description)}` : ''}</span>`, 3))
      for (const m of e.members) rows.push(`<tr><td class="cfg-num">${esc(String(m.value))}</td><td class="cfg-key">${code(m.name)}</td><td>${m.display ? esc(m.display) : dim('-')}</td></tr>`)
    }
    return t.table('', [{ num: 'Value' }, 'Member', 'Shown in the editor as'], rows)
  }

  function renderStructs(md, spec, _content, env) {
    const t = tools(md)
    const { code, dim, esc } = t
    const want = folders(spec, env.label, 'structs')
    const rows = []
    for (const s of part('data').structs.filter((x) => want(x.folder))) {
      rows.push(t.groupRow(`${code(s.name)} <span class="wpn-group__note">${esc(`/Game/${s.folder}`)}${s.tooltip ? `: ${esc(s.tooltip)}` : ''}</span>`, 4))
      for (const f of s.fields) rows.push(`<tr><td class="cfg-key">${code(f.name)}</td><td>${code(f.type || '?')}</td><td class="cfg-values">${f.default ? t.value(f.default) : dim('-')}</td><td class="cfg-note">${f.tooltip ? esc(f.tooltip) : ''}</td></tr>`)
    }
    return t.table('', ['Field', 'Type', 'Default', 'Tooltip'], rows)
  }

  /* ── Input ─────────────────────────────────────────────────────────────── */
  function renderInput(md, spec, _content, env) {
    const t = tools(md)
    const { code, dim, esc } = t
    const d = part('data')
    if (spec === 'actions') {
      const keysOf = new Map()
      for (const c of d.contexts) for (const m of c.mappings) {
        if (!keysOf.has(m.action)) keysOf.set(m.action, new Set())
        keysOf.get(m.action).add(`${m.key} (${c.name})`)
      }
      const rows = []
      let group = null
      for (const a of d.actions) {
        if (a.folder !== group) {
          group = a.folder
          rows.push(t.groupRow(t.pathCode(`/Game/${group}`), 5))
        }
        const keys = [...(keysOf.get(a.name) || [])]
        rows.push(`<tr><td class="cfg-key">${code(a.name)}</td><td>${code(a.valueType.replace('EInputActionValueType::', ''))}</td><td class="cfg-note">${t.lines([...a.triggers.map((x) => `${dim('trigger')} ${code(x)}`), ...a.modifiers.map((x) => `${dim('modifier')} ${code(x)}`), ...a.values.map(([k, v]) => `${code(k)} ${t.value(v)}`)])}</td><td class="cfg-note">${a.description && a.description !== a.name ? esc(a.description) : ''}</td><td class="cfg-note">${keys.length ? t.more(keys, 6, (k) => code(k)) : dim('no default key')}</td></tr>`)
      }
      return t.table('', ['Input action', 'Value', 'Triggers, modifiers and settings', 'Description', 'Default keys (mapping context)'], rows)
    }
    if (spec === 'contexts') {
      const rows = []
      for (const c of d.contexts) {
        rows.push(t.groupRow(`${code(c.name)} <span class="wpn-group__note">${esc(plural(c.mappings.length, 'binding'))}${c.description ? `: ${esc(c.description)}` : ''}</span>`, 4))
        for (const m of c.mappings) rows.push(`<tr><td class="cfg-key">${code(m.key)}</td><td>${code(m.action)}</td><td class="cfg-note">${m.triggers.length ? m.triggers.map((x) => code(x)).join('<br>') : dim('the action\'s own')}</td><td class="cfg-note">${m.modifiers.map((x) => code(x)).join('<br>')}</td></tr>`)
      }
      return t.table('', ['Key', 'Action', 'Triggers', 'Modifiers'], rows)
    }
    throw new Error(`${env.label}: "kit input" takes actions or contexts`)
  }

  /* ── Other data assets and curves ──────────────────────────────────────── */
  function renderAssets(md, spec, _content, env) {
    const t = tools(md)
    const { code, dim } = t
    const classes = spec.split(',').map((x) => x.trim()).filter(Boolean)
    const list = part('data').assets.filter((a) => classes.includes(a.cls))
    if (!list.length) throw new Error(`${env.label}: no assets of ${spec} in the kit data`)
    const rows = []
    let group = null
    for (const a of list) {
      if (a.cls !== group && classes.length > 1) {
        group = a.cls
        rows.push(t.groupRow(code(group), 2))
      }
      rows.push(`<tr><td class="cfg-key">${code(a.name)}${t.folderLine(a.folder)}</td><td class="cfg-note">${a.values && a.values.length ? t.pairs(a.values) : dim('class defaults only')}</td></tr>`)
    }
    return t.tableOrFold(`${plural(list.length, 'asset')}`, ['Asset', 'Every value it sets'], rows)
  }

  function renderCurves(md, spec, _content, env) {
    const t = tools(md)
    const { code, dim, esc } = t
    const want = folders(spec, env.label, 'curves')
    const list = part('data').curves.filter((c) => want(c.folder))
    const num = (v) => (v === null || v === undefined ? '' : String(Math.round(v * 10000) / 10000))
    const rows = list.map((c) => {
      let keys
      if (c.points) {
        if (Array.isArray(c.points)) keys = c.points.map(([time, v, interp]) => `${num(time)} → ${num(v)}${interp && interp !== 'Cubic' ? ` ${interp.toLowerCase()}` : ''}`)
        else keys = Object.entries(c.points).map(([channel, pts]) => `${channel}: ${pts.map(([time, v]) => `${num(time)} → ${num(v)}`).join(', ')}`)
      } else keys = c.channels || []
      return `<tr><td class="cfg-key">${code(c.name)}${t.folderLine(c.folder)}</td><td>${code(c.cls)}</td>${t.numCell(c.keys ?? null)}<td>${c.keys ? esc(`${num(c.from)} to ${num(c.to)}`) : dim('-')}</td><td>${c.keys ? esc(`${num(c.min)} to ${num(c.max)}`) : dim('-')}</td><td class="cfg-note">${t.more(keys, 8, (k) => code(k))}</td></tr>`
    })
    return t.tableOrFold(`${plural(list.length, 'curve')}`, ['Curve', 'Kind', { num: 'Keys' }, 'Time', 'Value', 'Keys, time → value'], rows)
  }

  /* ── Audio ─────────────────────────────────────────────────────────────── */
  function renderAudio(md, spec, _content, env) {
    const t = tools(md)
    const { code, dim, esc } = t
    const a = part('audio')
    const space = spec.indexOf(' ')
    const what = space === -1 ? spec : spec.slice(0, space)
    const rest = space === -1 ? '' : spec.slice(space + 1).trim()
    if (what === 'summary') {
      const langs = a.languages.map(([l, n]) => `${l} ${count(n)}`).join(', ')
      return `<p class="cfg-aside">${esc(`${count(a.events)} event assets; ${count(a.described)} of them have a generated bank that describes them, and ${count(a.bankOnly)} banks have no event asset. Media by language, in events: ${langs}.`)} <a href="${esc(a.csv)}" download>${esc('Download every event as a table (CSV)')}</a></p>\n`
    }
    if (what === 'folders') {
      const want = folders(rest, env.label, 'audio folders')
      const list = a.eventFolders.filter((f) => want(f.folder))
      // Every event folder is under the same root; the rows show the rest of the path.
      const ROOT = '_STALKER2/Audio/WwiseAudio/Events/'
      const rows = list.map((f) => `<tr><td class="cfg-key">${t.pathCode(f.folder.startsWith(ROOT) ? f.folder.slice(ROOT.length) : `/Game/${f.folder}`)}</td>${t.numCell(f.events)}${t.numCell(f.oneShot || null)}${t.numCell(f.infinite || null)}${t.numCell(f.voice || null)}${t.numCell(f.longest ? `${Math.round(f.longest * 100) / 100} s` : null)}${t.numCell(f.farthest ? `${count(f.farthest)}` : null)}<td class="cfg-note">${t.more(f.names, 6, (n) => code(n))}</td></tr>`)
      return t.tableOrFold(`${plural(list.length, 'folder')}, ${count(list.reduce((s, f) => s + f.events, 0))} events`, ['Folder under Events', { num: 'Events' }, { num: 'One-shot' }, { num: 'Looping' }, { num: 'With voice' }, { num: 'Longest one-shot' }, { num: 'Farthest heard' }, 'Events'], rows)
    }
    if (what === 'named') {
      const list = a.named[rest]
      if (!list) throw new Error(`${env.label}: "kit audio named" takes one of ${Object.keys(a.named).join(', ')}`)
      const rows = list.map((x) => `<tr><td class="cfg-key">${code(x.name)}${t.folderLine(x.folder)}</td><td class="cfg-note">${x.values.length ? t.pairs(x.values) : ''}</td></tr>`)
      return t.tableOrFold(`${plural(list.length, 'asset')} of ${rest}`, ['Asset', 'What it holds'], rows)
    }
    if (what === 'units') {
      const rows = a.units.map((u) => `<tr><td class="cfg-key">${code(u.folder)}</td>${t.numCell(u.units)}<td class="cfg-note">${t.more(u.names, 10, (n) => code(n))}</td></tr>`)
      return t.table('', ['Folder of the Wwise project', { num: 'Work units' }, 'Work units'], rows)
    }
    if (what === 'files') {
      const rows = a.wwise.map((w) => `<tr><td class="cfg-key">${t.pathCode(w.folder)}</td><td>${code(w.ext)}</td>${t.numCell(w.files)}${t.numCell(`${Math.round(w.bytes / 1048576)} MB`)}</tr>`)
      return t.table('', ['Folder', 'Kind of file', { num: 'Files' }, { num: 'Size' }], rows)
    }
    void dim
    throw new Error(`${env.label}: "kit audio" takes summary, folders, named, units or files`)
  }

  /* ── World ─────────────────────────────────────────────────────────────── */
  function renderWorld(md, spec, _content, env) {
    const t = tools(md)
    const { code, dim, esc } = t
    const w = part('world')
    const space = spec.indexOf(' ')
    const what = space === -1 ? spec : spec.slice(0, space)
    const rest = space === -1 ? '' : spec.slice(space + 1).trim()
    const actorClass = (cls) => {
      const from = w.classFrom[cls]
      if (from && from.startsWith('/Game/')) {
        const href = hrefOf(from)
        return href ? `<a href="${esc(href)}">${code(cls)}</a>` : code(cls)
      }
      return code(cls)
    }
    if (what === 'maps') {
      const want = rest ? folders(rest, env.label, 'world maps') : () => true
      const list = w.maps.filter((m) => want(m.package.slice('/Game/'.length)))
      const actors = new Map(w.levels.map((l) => [l.level, l.actors]))
      const rows = list.map((m) => `<tr><td class="cfg-key">${code(nameOf(m.package))}${t.folderLine(m.package.slice('/Game/'.length, m.package.lastIndexOf('/')))}</td>${t.numCell(`${Math.max(1, Math.round(m.size / 1024))} KB`)}${t.numCell(actors.get(m.package.slice('/Game/'.length)) || null)}<td>${code(m.pak)}</td></tr>`)
      return t.tableOrFold(`${plural(list.length, 'map')}`, ['Map', { num: 'Map file' }, { num: 'Actors in files of their own' }, 'Package file'], rows)
    }
    if (what === 'levels') {
      const want = rest ? folders(rest, env.label, 'world levels') : () => true
      const list = w.levels.filter((l) => want(l.level))
      const rows = list.map((l) => `<tr><td class="cfg-key">${code(nameOf(`/${l.level}`))}${t.folderLine(l.level.slice(0, l.level.lastIndexOf('/')))}</td>${t.numCell(l.actors)}<td class="cfg-note">${t.more(l.classes, 12, ([cls, n]) => `${actorClass(cls)} ${dim(count(n))}`)}</td></tr>`)
      return t.tableOrFold(`${plural(list.length, 'level')}, ${count(list.reduce((s, l) => s + l.actors, 0))} actors`, ['Level', { num: 'Actors' }, 'Actors by class'], rows)
    }
    if (what === 'classes') {
      const all = new Map()
      for (const l of w.levels) for (const [cls, n] of l.classes) {
        if (!all.has(cls)) all.set(cls, { n: 0, levels: 0 })
        all.get(cls).n += n
        all.get(cls).levels++
      }
      const rows = [...all.entries()].sort((a, b) => b[1].n - a[1].n).map(([cls, x]) => {
        const from = w.classFrom[cls] || ''
        return `<tr><td class="cfg-key">${actorClass(cls)}</td>${t.numCell(x.n)}${t.numCell(x.levels)}<td>${from ? (from.startsWith('/Game/') ? t.pathCode(from) : code(from)) : dim('-')}</td></tr>`
      })
      return t.tableOrFold(`${count(all.size)} actor classes`, ['Actor class', { num: 'Actors' }, { num: 'Levels' }, 'Defined in'], rows)
    }
    if (what === 'sequences') {
      const by = new Map()
      for (const s of w.sequences) {
        if (!by.has(s.folder)) by.set(s.folder, [])
        by.get(s.folder).push(s.name)
      }
      const rows = [...by.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([folder, names]) => `<tr><td class="cfg-key">${t.pathCode(`/Game/${folder}`)}</td>${t.numCell(names.length)}<td class="cfg-note">${t.more(names, 8, (n) => code(n))}</td></tr>`)
      return t.tableOrFold(`${plural(w.sequences.length, 'level sequence')} in ${plural(by.size, 'folder')}`, ['Folder', { num: 'Sequences' }, 'Sequences'], rows)
    }
    if (what === 'counted') {
      const list = w.counted[rest]
      if (!list) throw new Error(`${env.label}: "kit world counted" takes one of ${Object.keys(w.counted).join(', ')}`)
      const rows = list.map(([folder, n]) => `<tr><td class="cfg-key">${t.pathCode(`/Game/${folder}`)}</td>${t.numCell(n)}</tr>`)
      return t.tableOrFold(`${count(list.reduce((s, [, n]) => s + n, 0))} assets of ${rest} in ${plural(list.length, 'folder')}`, ['Folder', { num: 'Assets' }], rows)
    }
    if (what === 'graphs') {
      const g = part('blueprints').graphs
      const rows = []
      for (const [cls, list] of Object.entries(g)) {
        rows.push(t.groupRow(`${code(cls)} <span class="wpn-group__note">${esc(`${count(list.reduce((s, [, n]) => s + n, 0))} assets`)}</span>`, 2))
        for (const [folder, n] of list) rows.push(`<tr><td class="cfg-key">${t.pathCode(`/Game/${folder}`)}</td>${t.numCell(n)}</tr>`)
      }
      return t.tableOrFold('Quest and dialog assets, by folder', ['Folder', { num: 'Assets' }], rows)
    }
    throw new Error(`${env.label}: "kit world" takes maps, levels, classes, sequences, counted or graphs`)
  }

  /* ── Reference ─────────────────────────────────────────────────────────── */
  function renderPrefixes(md) {
    const t = tools(md)
    const { code, dim } = t
    const r = part('reference')
    const rows = r.prefixes.map((p) => `<tr><td class="cfg-key">${code(p.prefix)}</td>${t.numCell(p.count)}<td class="cfg-note">${t.more(p.classes, 6, ([cls, n]) => `${code(cls)} ${dim(count(n))}`)}</td><td class="cfg-note">${t.more(p.examples, 3, (n) => code(n))}</td></tr>`)
    return t.tableOrFold(`${count(r.prefixes.length)} prefixes`, ['Prefix', { num: 'Assets' }, 'Kinds of asset with it', 'Examples'], rows)
  }

  /* ── The game's functions a Blueprint can call ─────────────────────────── */

  /** A name as the editor shows it on a node: split before capitals. */
  const nodeName = (name) => {
    let out = ''
    for (let i = 0; i < name.length; i++) {
      const ch = name[i]
      const prev = name[i - 1] || ''
      const next = name[i + 1] || ''
      const upper = ch >= 'A' && ch <= 'Z'
      const lowerPrev = (prev >= 'a' && prev <= 'z') || (prev >= '0' && prev <= '9')
      const upperRun = prev >= 'A' && prev <= 'Z' && next >= 'a' && next <= 'z'
      if (i > 0 && upper && (lowerPrev || upperRun)) out += ' '
      out += ch === '_' ? ' ' : ch
    }
    return out
  }
  const API_KIND = { callable: 'call', pure: 'pure (no execution pins)', event: 'event a Blueprint implements' }
  const typeWords = (p) => (p.of ? `array of ${p.of}` : p.enum || p.struct || p.cls || p.type)

  function renderApi(md, spec, content, env) {
    const t = tools(md)
    const { code, dim, esc } = t
    const api = part('api')
    const owners = spec.split(',').map((s) => s.trim()).filter((s) => s !== '')
    const rows = []
    let n = 0
    for (const owner of owners) {
      const list = api.game_functions.filter((f) => f.owner === owner)
      if (!list.length) throw new Error(`${env.label}: "kit api": no Blueprint functions on ${owner}`)
      n += list.length
      rows.push(t.groupRow(`${code(owner)} ${dim(`${list[0].module}, ${plural(list.length, 'function')}`)}`, 2))
      for (const f of list) {
        const shown = f.displayName || nodeName(f.name)
        const facts = []
        if (shown !== f.name) facts.push(`shown as ${esc(shown)}`)
        facts.push(esc([API_KIND[f.kind], f.static ? 'static' : '', f.const ? 'const' : ''].filter(Boolean).join(', ')))
        for (const p of f.params) facts.push(`${code(p.name)} ${esc(typeWords(p))}${p.default !== undefined ? ` = ${code(p.default === '' ? '""' : p.default)}` : ''}${p.out ? ' (out)' : ''}`)
        if (f.returns) facts.push(`returns ${esc(typeWords(f.returns))}`)
        if (f.worldContext) facts.push('takes a world context (a hidden pin a Blueprint fills in)')
        if (f.internal) facts.push('internal: hidden from the editor’s menus')
        const about = [
          f.tooltip ? esc(f.tooltip).split('\r\n').join('\n').split('\n').join('<br>') : dim('no description'),
          f.category ? dim(`Category: ${f.category}`) : '',
          f.deprecated ? dim(`Deprecated${typeof f.deprecated === 'string' ? `: ${f.deprecated}` : ''}`) : '',
        ].filter(Boolean).join('<br>')
        rows.push(`<tr><td>${code(f.name)}${facts.map((x) => `<br><span class="con-fact">${x}</span>`).join('')}</td><td>${about}</td></tr>`)
      }
    }
    return `<p class="cfg-aside">${esc(plural(n, 'function'))}</p>\n${t.table('', ['Function', 'Description'], rows, 'con-table')}`
  }

  function renderSource(md) {
    const esc = md.utils.escapeHtml
    const d = part('blueprints')
    return `<p class="cfg-aside">${esc(`The tables on this page are from the Zone Kit at game version ${d.source.kit}.`)}</p>\n`
  }

  const BLOCKS = {
    blueprint: renderBlueprint,
    blueprints: renderBlueprints,
    natives: renderNatives,
    table: renderTable,
    tables: renderTables,
    enums: renderEnums,
    structs: renderStructs,
    input: renderInput,
    assets: renderAssets,
    curves: renderCurves,
    audio: renderAudio,
    world: renderWorld,
    prefixes: renderPrefixes,
    api: renderApi,
    source: renderSource,
  }

  /** What a block gives the search index: names, never numbers. */
  function searchText(info, content, env) {
    const { kind, spec } = split(info)
    if (kind === 'blueprint') {
      const b = findBlueprint(spec, env.label)
      const parts = [`${b.name}: ${KIND_TITLE[b.cls] || b.cls} on ${b.parent}.`]
      if (b.variables.length) parts.push(`Variables ${b.variables.map((v) => v.name).join(', ')}.`)
      if (b.functions.length) parts.push(`Functions ${b.functions.join(', ')}.`)
      if (b.events.length) parts.push(`Events ${b.events.join(', ')}.`)
      if (b.components.length) parts.push(`Components ${b.components.map((c) => `${c.name} ${c.cls}`).join(', ')}.`)
      if (b.widgets && b.widgets.length) parts.push(`Widgets ${b.widgets.map((w) => w.name).join(', ')}.`)
      return `${parts.join(' ')} ${content.trim()}`
    }
    if (kind === 'table') {
      const x = part('data').tables.find((y) => y.name === spec || y.package === spec)
      return x ? `${x.name}: ${x.rows.map((r) => r.name).join(', ')}` : ''
    }
    if (kind === 'enums') return part('data').enums.map((e) => `${e.name}: ${e.members.map((m) => m.display || m.name).join(', ')}`).join('. ')
    if (kind === 'structs') return part('data').structs.map((s) => `${s.name}: ${s.fields.map((f) => f.name).join(', ')}`).join('. ')
    if (kind === 'input' && spec === 'actions') return part('data').actions.map((a) => a.name).join(', ')
    if (kind === 'input' && spec === 'contexts') return part('data').contexts.map((c) => c.name).join(', ')
    if (kind === 'assets') {
      const classes = spec.split(',').map((x) => x.trim())
      return part('data').assets.filter((a) => classes.includes(a.cls)).map((a) => a.name).join(', ')
    }
    if (kind === 'world' && spec === 'classes') return Object.keys(part('world').classFrom).join(', ')
    if (kind === 'api') {
      const owners = spec.split(',').map((s) => s.trim())
      return part('api').game_functions.filter((f) => owners.includes(f.owner)).map((f) => `${f.owner}.${f.name}`).join(', ')
    }
    if (kind === 'audio' && spec.startsWith('named ')) return (part('audio').named[spec.slice(6).trim()] || []).map((x) => x.name).join(', ')
    return ''
  }

  return {
    dataDir,
    reset,
    resetDocs,
    handles: (info) => info.trim() === 'kit' || info.trim().startsWith('kit '),
    render(md, info, content, env) {
      const { kind, spec } = split(info)
      const block = BLOCKS[kind]
      if (!block) throw new Error(`${env.label}: "kit ${kind}" is not a kit block (${Object.keys(BLOCKS).join(', ')})`)
      return block(md, spec, content, env)
    },
    searchText,
    hrefOf,
    /** Blueprints and widgets no page gives a sheet. */
    undocumented() {
      const sheets = scanDocs().sheets
      return part('blueprints').blueprints.filter((b) => !sheets.has(b.package)).map((b) => b.package)
    },
  }
}
