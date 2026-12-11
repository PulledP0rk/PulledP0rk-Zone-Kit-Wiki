/**
 * animation-tables: the tables of the Animation pages.
 *
 * A page does not type a bone list or a clip's length. It names a skeleton,
 * and the build draws its tables from data/animation-data/animations.json
 * (generated from the Zone Kit; the repository carries it).
 *
 * A fenced block whose language is `animation` is a directive:
 *
 *   ```animation rig <Skeleton>        a rig's sheet: what it is, then its
 *   One line about it (optional).      bones, sockets, virtual bones, slot
 *   @tables bones, sockets             groups, meshes, physics assets,
 *   ```                                animation blueprints, blend spaces,
 *                                      clips, montages and other assets.
 *                                      @tables keeps only the ones named.
 *   ```animation clips <Skeleton> <folder>     the clips of a rig kept under
 *   ```animation montages <Skeleton> <folder>  a folder (a path below /Game/)
 *   ```animation rigs <categories>     the rigs of those categories side by side
 *   ```animation actions <old|new> <fp|tp>   every action name of that naming
 *   ```animation facial                the facial rig, by folder and curve
 *   ```animation collection <Name>     one animation collection in full
 *   ```animation collections <Class>   every collection of that class
 *   ```animation source                where the data comes from, as one line
 *
 * Project rule: no regular expressions. Everything here is plain string logic.
 */
import fs from 'node:fs'
import path from 'node:path'
import { TABLE_OPEN, TABLE_CLOSE } from './config-tables.js'
import { slugify, plural, moreList, count } from './table-kit.js'

const DATA_FILE = ['data', 'animation-data', 'animations.json']

/** The kit's folder name for a kind of rig, and what to call it. */
const CATEGORY_TITLE = {
  player: 'Human',
  pt: 'Pistol',
  smg: 'Submachine gun',
  ar: 'Assault rifle',
  shg: 'Shotgun',
  mg: 'Machine gun',
  gl: 'Launcher',
  dmr: 'Marksman rifle',
  sr: 'Sniper rifle',
  attaches: 'Attachment',
  grenades: 'Grenade',
  knifes: 'Knife',
  bolt: 'Bolt',
  items: 'Held item',
  item: 'Consumable or container',
  creatures: 'Creature',
  characters: 'Character',
  interactables: 'Interactable',
  props: 'Prop',
  developers: 'Developer test',
  other: 'Other',
}
const FIREARMS = ['pt', 'smg', 'ar', 'shg', 'mg', 'gl', 'dmr', 'sr']
const VIEW_TITLE = { fp: 'first person', tp: 'third person', other: 'other' }
const TABLES = ['bones', 'sockets', 'virtual', 'slots', 'meshes', 'physics', 'blueprints', 'blendspaces', 'clips', 'montages', 'other']
/** Above this many rows a table opens behind a line, not in the page. */
const FOLD = 60
const SHOW_RIGS = 10

export const rigAnchor = (name) => `rig-${slugify(name)}`
const nameOf = (pkg) => (pkg ? pkg.slice(pkg.lastIndexOf('/') + 1) : '')

/** Seconds, to the millisecond. */
function seconds(n) {
  const fixed = Number(n || 0).toFixed(3)
  let out = fixed
  while (out.endsWith('0')) out = out.slice(0, -1)
  return out.endsWith('.') ? out.slice(0, -1) : out
}
const number = (n) => String(n)

export function createAnimationTables({ root, contentDir, contentName, weapons }) {
  const dataFile = path.join(root, ...DATA_FILE)
  let data = null
  let docs = null

  function load() {
    if (data) return data
    if (!fs.existsSync(dataFile)) {
      throw new Error('data/animation-data/animations.json is missing: it is generated from the Zone Kit, and the repository carries it')
    }
    data = JSON.parse(fs.readFileSync(dataFile, 'utf8'))
    return data
  }

  function split(info) {
    const words = info.trim().slice('animation'.length).trim()
    const space = words.indexOf(' ')
    return { kind: space === -1 ? words : words.slice(0, space), spec: space === -1 ? '' : words.slice(space + 1).trim() }
  }

  /* Which page holds which rig's sheet, read from every page. */
  function scanDocs() {
    if (docs) return docs
    docs = { rigs: new Map(), collections: new Map() }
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
        if (!line.startsWith('```animation ')) continue
        const { kind, spec } = split(line.slice(3))
        if (kind === 'rig') {
          if (docs.rigs.has(spec)) throw new Error(`${label}: the rig "${spec}" already has a sheet on ${docs.rigs.get(spec)}`)
          docs.rigs.set(spec, page)
        } else if (kind === 'collection' && !docs.collections.has(spec)) docs.collections.set(spec, page)
        else if (kind === 'collections') for (const c of load().collections.filter((x) => x.cls === spec)) if (!docs.collections.has(c.name)) docs.collections.set(c.name, page)
      }
    }
    walk(contentDir, '')
    return docs
  }

  const reset = () => {
    data = null
    docs = null
  }
  const resetDocs = () => {
    docs = null
  }

  function categories(spec, label) {
    const d = load()
    const known = Object.keys(CATEGORY_TITLE).filter((category) => d.order.some((name) => d.rigs[name].category === category))
    const wanted = spec.split(',').map((part) => part.trim()).filter((part) => part !== '')
    if (wanted.length === 0) throw new Error(`${label}: an "animation rigs" block needs a list of categories, or "all"`)
    if (wanted.length === 1 && wanted[0] === 'all') return known
    for (const want of wanted) if (!known.includes(want)) throw new Error(`${label}: "${want}" is not one of ${known.join(', ')}`)
    return wanted
  }
  function rig(name, label) {
    const found = load().rigs[name]
    if (!found) throw new Error(`${label}: there is no rig "${name}". List them with "node tools/animation-data/show.mjs"`)
    return found
  }
  function hrefOf(name) {
    const page = scanDocs().rigs.get(name)
    return page ? `${page}#${rigAnchor(name)}` : ''
  }

  function tools(md) {
    const esc = md.utils.escapeHtml
    const d = load()
    const code = (text, cls) => `<code${cls ? ` class="${cls}"` : ''}>${esc(text)}</code>`
    const dim = (text) => `<span class="cfg-unused">${esc(text)}</span>`
    const pathCode = (text) => `<code class="wpn-path">${text.split('/').map(esc).join('/<wbr>')}</code>`
    const asset = (pkg) => (pkg ? `${code(nameOf(pkg))}<span class="art-folder">${pathCode(pkg.slice(0, pkg.lastIndexOf('/')))}</span>` : dim('none'))
    const rigLink = (name, shown) => {
      const href = hrefOf(name)
      const inner = code(shown || name)
      return href ? `<a href="${esc(href)}">${inner}</a>` : inner
    }
    const weaponLink = (sid) => {
      const href = weapons ? weapons.hrefOf(sid) : ''
      return href ? `<a href="${esc(href)}">${code(sid)}</a>` : code(sid)
    }
    const lines = (parts) => parts.filter((part) => part !== '').join('<br>')
    const table = (caption, head, rows, cls) => {
      let html = `${TABLE_OPEN}<table class="cfg-keys wpn-table${cls ? ` ${cls}` : ''}">`
      if (caption) html += `<caption>${caption}</caption>`
      html += `<thead><tr>${head.map((h) => (typeof h === 'string' ? `<th>${esc(h)}</th>` : `<th class="cfg-num">${esc(h.num)}</th>`)).join('')}</tr></thead><tbody>\n`
      return `${html}${rows.join('\n')}</tbody></table>${TABLE_CLOSE}\n`
    }
    /** A table that opens behind a line when it is long. */
    const tableOrFold = (caption, head, rows, cls, words) => {
      if (rows.length <= FOLD) return table(caption, head, rows, cls)
      return `<details class="wpn-every"><summary>${esc(words || 'Table')} <span class="cfg-unused">${esc(plural(rows.length, 'row'))}</span> <span class="more__closed cfg-unused">show</span><span class="more__open cfg-unused">hide</span></summary>${table('', head, rows, cls)}</details>\n`
    }
    const groupRow = (html, span) => `<tr class="wpn-group"><th colspan="${span}" scope="colgroup">${html}</th></tr>`
    const triple = (v) => code(v.map(number).join(', '))
    return { esc, d, code, dim, pathCode, asset, rigLink, weaponLink, lines, table, tableOrFold, groupRow, triple }
  }

  /** How deep each bone sits under the root, from its parents. */
  function depths(bones) {
    const parent = new Map(bones.map((bone) => [bone.name, bone.parent]))
    const out = new Map()
    for (const bone of bones) {
      let depth = 0
      let at = bone.parent
      while (at && depth < 64) {
        depth++
        at = parent.get(at)
      }
      out.set(bone.name, depth)
    }
    return out
  }

  /* ── The tables of a rig ───────────────────────────────────────────────── */
  function bonesTable(t, r) {
    const { code, dim } = t
    const depth = depths(r.bones)
    const parts = r.parts || []
    const withParts = parts.length > 0
    const rows = r.bones.map((bone) => {
      const level = Math.min(depth.get(bone.name), 5)
      const on = r.sockets.filter((socket) => socket.bone === bone.name).map((socket) => code(socket.name))
      let html = `<tr${level ? ` class="cfg-d${level}"` : ''}><td class="cfg-key">${code(bone.name)}</td>`
      html += `<td>${bone.parent ? code(bone.parent) : dim('the root')}</td>`
      html += `<td class="cfg-note">${moreList(on, 8)}</td>`
      if (withParts) html += `<td class="cfg-note">${t.lines(parts.filter((part) => part.on === bone.name).map((part) => code(part.name)))}</td>`
      return `${html}</tr>`
    })
    const head = ['Bone', 'Parent', 'Sockets on it']
    if (withParts) head.push('Stock model bound to it')
    return t.tableOrFold(`Bones (${r.bones.length})`, head, rows, '', `Bones (${r.bones.length})`)
  }

  function socketsTable(t, r) {
    const { code } = t
    const scaled = r.sockets.some((socket) => socket.s)
    const parts = r.parts || []
    const withParts = parts.some((part) => r.sockets.some((socket) => socket.name === part.on))
    const rows = r.sockets.map((socket) => {
      let html = `<tr><td class="cfg-key">${code(socket.name)}</td><td>${code(socket.bone)}</td><td>${t.triple(socket.t)}</td><td>${t.triple(socket.rot)}</td>`
      if (scaled) html += `<td>${socket.s ? t.triple(socket.s) : ''}</td>`
      if (withParts) html += `<td class="cfg-note">${t.lines(parts.filter((part) => part.on === socket.name).map((part) => code(part.name)))}</td>`
      return `${html}</tr>`
    })
    const head = ['Socket', 'On bone', 'Offset X, Y, Z', 'Rotation pitch, yaw, roll']
    if (scaled) head.push('Scale')
    if (withParts) head.push('Stock model placed on it')
    return t.tableOrFold(`Sockets (${r.sockets.length})`, head, rows, '', `Sockets (${r.sockets.length})`)
  }

  const notifyCell = (t, notifies) => moreList(notifies.map((n) => `${t.code(n.name || n.cls || '?')} ${t.dim(`at ${seconds(n.time)} s${n.duration ? `, for ${seconds(n.duration)} s` : ''}${n.cls && n.cls !== n.name ? `, ${n.cls}` : ''}`)}`), 3, '<br>')

  function clipRows(t, r, clips) {
    const { esc, code, dim } = t
    const rows = []
    let folder = null
    const span = 10
    const ordered = [...clips.filter((clip) => !clip.folder.startsWith('(')), ...clips.filter((clip) => clip.folder.startsWith('('))]
    for (const clip of ordered) {
      if (clip.folder !== folder) {
        folder = clip.folder
        rows.push(t.groupRow(folder === '' ? esc('In the AnimSequences folder itself') : code(folder), span))
      }
      let additive = dim('no')
      if (clip.additive && clip.additive !== 'AAT_None') {
        const base = clip.refPoseSeq ? ` ${dim('on')} ${code(nameOf(clip.refPoseSeq))}${clip.refFrame !== null && clip.refFrame !== undefined ? ` ${dim(`frame ${clip.refFrame}`)}` : ''}` : ''
        additive = `${code(clip.additive)}${clip.refPose ? `<br>${code(clip.refPose)}` : ''}${base}`
      }
      const flags = [clip.rootMotion ? 'root motion' : '', clip.loop ? 'loops' : '', clip.rateScale !== 1 ? `rate ${clip.rateScale}` : ''].filter(Boolean)
      const player = clip.player ? `<span class="art-folder">${dim('player')} ${code(clip.player)}</span>` : ''
      let row = `<tr><td class="cfg-key">${code(clip.name)}${player}</td><td>${esc(VIEW_TITLE[clip.view] || clip.view)}</td>`
      row += `<td class="cfg-num">${seconds(clip.length)}</td><td class="cfg-num">${clip.frames}</td><td class="cfg-num">${clip.keys}</td><td class="cfg-num">${number(clip.rate)}</td>`
      row += `<td>${additive}</td><td>${flags.length ? esc(flags.join(', ')) : ''}</td>`
      row += `<td class="cfg-note">${clip.notifies.length ? notifyCell(t, clip.notifies) : (clip.notifyNames || []).length ? moreList(clip.notifyNames.map((n) => code(n)), 3) : ''}</td>`
      row += `<td class="cfg-note">${moreList([...clip.curves.map((c) => code(c)), ...clip.syncMarkers.map((m) => `${dim('sync')} ${code(m)}`)], 3)}</td>`
      rows.push(`${row}</tr>`)
    }
    return rows
  }
  const CLIP_HEAD = ['Clip', 'View', { num: 'Seconds' }, { num: 'Frames' }, { num: 'Keys' }, { num: 'Frames a second' }, 'Additive', 'Plays', 'Notifies', 'Curves and sync markers']

  function montageRows(t, montages) {
    const { esc, code, dim } = t
    const rows = []
    let folder = null
    for (const m of montages) {
      const here = m.package.slice(0, m.package.lastIndexOf('/'))
      if (here !== folder) {
        folder = here
        rows.push(t.groupRow(code(here), 6))
      }
      const slots = m.slots.map((s) => `${dim(s.slot)} ${s.segments.map((g) => `${code(nameOf(g.anim))} ${dim(`${seconds(g.from)} to ${seconds(g.to)} s${g.rate !== 1 ? `, rate ${g.rate}` : ''}${g.loops !== 1 ? `, ${g.loops} loops` : ''}, at ${seconds(g.start)} s`)}`).join('<br>')}`)
      const sections = m.sections.map((s) => `${code(s.name)} ${dim(`at ${seconds(s.start)} s`)}${s.next ? ` ${dim('then')} ${code(s.next)}` : ''}`)
      const blend = `${dim('in')} ${esc(seconds(m.blendIn))} ${dim('out')} ${esc(seconds(m.blendOut))}${m.blendOutTrigger >= 0 ? ` ${dim(`at ${seconds(m.blendOutTrigger)} s before the end`)}` : ''}${m.autoBlendOut ? '' : ` ${dim('no auto blend out')}`}`
      rows.push(`<tr><td class="cfg-key">${code(m.name)}</td><td class="cfg-num">${seconds(m.length)}</td><td class="cfg-note">${t.lines(slots)}</td><td class="cfg-note">${t.lines(sections)}</td><td>${blend}</td><td class="cfg-note">${m.notifies.length ? notifyCell(t, m.notifies) : ''}</td></tr>`)
    }
    return rows
  }
  const MONTAGE_HEAD = ['Montage', { num: 'Seconds' }, 'Slots and the clips they play', 'Sections', 'Blend, seconds', 'Notifies']

  /* ── One rig ───────────────────────────────────────────────────────────── */
  function renderRig(md, spec, content, env) {
    const t = tools(md)
    const { esc, code, dim } = t
    const r = rig(spec, env.label)
    let wanted = TABLES
    const blurb = []
    for (const raw of content.split('\n')) {
      const line = raw.trim()
      if (line.startsWith('@tables')) wanted = line.slice('@tables'.length).split(',').map((s) => s.trim()).filter(Boolean)
      else if (line !== '') blurb.push(line)
    }
    for (const name of wanted) if (!TABLES.includes(name)) throw new Error(`${env.label}: "${name}" is not a table of a rig (${TABLES.join(', ')})`)
    const views = { fp: 0, tp: 0, other: 0 }
    for (const clip of r.clips) views[clip.view] = (views[clip.view] || 0) + 1
    const clipTotal = r.facial ? r.facial.clips : r.clips.length

    const facts = [`${CATEGORY_TITLE[r.category] || r.category} rig`, plural(r.bones.length, 'bone'), plural(r.sockets.length, 'socket'), plural(clipTotal, 'clip'), plural(r.montages.length, 'montage')]
    let html = `<div class="cfg-file wpn-head" id="${esc(rigAnchor(r.name))}">`
    html += `<p class="cfg-file__path">${esc(r.name)}</p>`
    html += `<p class="cfg-file__facts">${facts.map((fact) => `<span>${esc(fact)}</span>`).join('')}</p>`
    if (blurb.length) html += `<p class="cfg-file__blurb">${md.renderInline(blurb.join(' '))}</p>`
    const lines = [['Asset', t.pathCode(r.package)], ['Root bone', code(r.root)]]
    if (r.preview) lines.push(['Preview mesh', code(nameOf(r.preview))])
    if (r.weapons.length) lines.push(['Weapons built on it', moreList(r.weapons.map((sid) => t.weaponLink(sid)), 10)])
    if (r.word) {
      const styles = new Set(r.clips.map((clip) => clip.style).filter((style) => style !== ''))
      const how = styles.size === 2 ? 'both naming conventions' : styles.has('new') ? 'the newer naming convention' : 'the older naming convention'
      lines.push(['Clip names', `${code(r.word)} ${dim(`in ${how}`)}`])
    }
    const viewWords = []
    if (views.fp) viewWords.push(`${views.fp} first person${r.playerClips ? ` (${r.playerClips} with a player clip of the same name)` : ''}`)
    if (views.tp) viewWords.push(`${views.tp} third person`)
    if (views.other) viewWords.push(`${views.other} other`)
    if (viewWords.length) lines.push(['Clips', esc(viewWords.join(', '))])
    const stock = weapons && r.stockOf ? weapons.record(r.stockOf) : null
    if (stock) for (const [what, key, , found] of stock.assets) if (key === 'AnimBlueprint' && found) lines.push([`${what}, from the configs`, t.pathCode(found)])
    html += '<dl class="cfg-file__links">'
    for (const [term, text] of lines) html += `<div><dt>${esc(term)}</dt><dd>${text}</dd></div>`
    html += '</dl></div>\n'

    const want = (name) => wanted.includes(name)
    if (want('bones') && r.bones.length) html += bonesTable(t, r)
    if (want('sockets') && r.sockets.length) html += socketsTable(t, r)
    if (want('virtual') && r.virtualBones.length) {
      html += t.table(`Virtual bones (${r.virtualBones.length})`, ['Virtual bone', 'From', 'Toward'], r.virtualBones.map((v) => `<tr><td class="cfg-key">${code(v.name)}</td><td>${code(v.source)}</td><td>${code(v.target)}</td></tr>`))
    }
    if (want('slots') && r.slotGroups.length) {
      html += t.table(`Slot groups (${r.slotGroups.length})`, ['Group', 'Slots a montage can play in'], r.slotGroups.map((g) => `<tr><td class="cfg-key">${code(g.group)}</td><td class="cfg-note">${g.slots.map((s) => code(s)).join(', ')}</td></tr>`))
    }
    if (want('meshes') && r.meshes.length) {
      const rows = r.meshes.map((m) => `<tr><td class="cfg-key">${t.asset(m.package)}</td><td class="cfg-num">${m.bones}</td><td class="cfg-num">${count(m.triangles)}</td><td class="cfg-num">${m.lods}</td><td class="cfg-num">${m.morphTargets || dim('-')}</td><td>${m.physicsAsset ? code(nameOf(m.physicsAsset)) : dim('none')}</td></tr>`)
      html += t.tableOrFold(`Skeletal meshes (${r.meshes.length})`, ['Mesh', { num: 'Bones' }, { num: 'Triangles' }, { num: 'LODs' }, { num: 'Morph targets' }, 'Physics asset'], rows, '', `Skeletal meshes on this skeleton (${count(r.meshes.length)})`)
    }
    if (want('physics') && r.physicsAssets.length) {
      const rows = r.physicsAssets.map((p) => `<tr><td class="cfg-key">${t.asset(p.package)}</td><td class="cfg-num">${p.bodies.length}</td><td class="cfg-num">${p.constraints}</td><td class="cfg-note">${moreList(p.bodies.map((b) => code(b)), 8)}</td></tr>`)
      html += t.tableOrFold(`Physics assets (${r.physicsAssets.length})`, ['Physics asset', { num: 'Bodies' }, { num: 'Constraints' }, 'Bones with a body'], rows, '', `Physics assets (${r.physicsAssets.length})`)
    }
    if (want('blueprints') && r.animBlueprints.length) {
      const rows = r.animBlueprints.map((b) => `<tr><td class="cfg-key">${t.asset(b.package)}</td><td>${b.parent ? code(nameOf(b.parent)) : dim('-')}</td><td>${b.template ? esc('template') : ''}</td></tr>`)
      html += t.tableOrFold(`Animation blueprints (${r.animBlueprints.length})`, ['Animation blueprint', 'Parent class', ''], rows, '', `Animation blueprints (${r.animBlueprints.length})`)
    }
    if (want('blendspaces') && r.blendSpaces.length) {
      const rows = r.blendSpaces.map((b) => `<tr><td class="cfg-key">${t.asset(b.package)}</td><td>${code(b.cls)}</td><td class="cfg-note">${t.lines(b.axes.map((a) => `${code(a.name || 'axis')} ${dim(`${a.min} to ${a.max}, ${a.grid} divisions`)}`))}</td><td class="cfg-note">${moreList(b.samples.map((s) => `${code(nameOf(s.anim))} ${dim(`at ${s.at.join(', ')}${s.rate !== 1 ? `, rate ${s.rate}` : ''}`)}`), 4, '<br>')}</td></tr>`)
      html += t.tableOrFold(`Blend spaces (${r.blendSpaces.length})`, ['Blend space', 'Kind', 'Axes', 'Samples'], rows, '', `Blend spaces (${r.blendSpaces.length})`)
    }
    if (want('clips') && r.clips.length) html += t.tableOrFold(`Clips (${r.clips.length})`, CLIP_HEAD, clipRows(t, r, r.clips), '', `Clips (${count(r.clips.length)})`)
    if (want('montages') && r.montages.length) html += t.tableOrFold(`Montages (${r.montages.length})`, MONTAGE_HEAD, montageRows(t, r.montages), '', `Montages (${count(r.montages.length)})`)
    if (want('other') && r.otherAssets.length) {
      html += t.table(`Other animation assets (${r.otherAssets.length})`, ['Asset', 'Kind'], r.otherAssets.map((o) => `<tr><td class="cfg-key">${t.asset(o.package)}</td><td>${code(o.cls)}</td></tr>`))
    }
    return html
  }

  /* ── Clips and montages of one folder ──────────────────────────────────── */
  function filtered(spec, label, key) {
    const space = spec.indexOf(' ')
    const name = space === -1 ? spec : spec.slice(0, space)
    const prefix = space === -1 ? '' : spec.slice(space + 1).trim()
    const r = rig(name, label)
    const list = r[key].filter((item) => prefix === '' || item.package.startsWith(`/Game/${prefix}`))
    if (list.length === 0) throw new Error(`${label}: "${name}" has no ${key} under /Game/${prefix}`)
    return { r, list, prefix }
  }
  function renderClips(md, spec, _content, env) {
    const t = tools(md)
    const { r, list } = filtered(spec, env.label, 'clips')
    return t.table('', CLIP_HEAD, clipRows(t, r, list))
  }
  function renderMontages(md, spec, _content, env) {
    const t = tools(md)
    const { list } = filtered(spec, env.label, 'montages')
    return t.table('', MONTAGE_HEAD, montageRows(t, list))
  }

  /* ── Rigs side by side ─────────────────────────────────────────────────── */
  function renderRigs(md, spec, _content, env) {
    const t = tools(md)
    const { esc, d, code, dim } = t
    const wanted = categories(spec, env.label)
    const list = d.order.map((name) => d.rigs[name]).filter((r) => wanted.includes(r.category))
    const many = wanted.length > 1
    const rows = list.map((r) => {
      const views = { fp: 0, tp: 0, other: 0 }
      for (const clip of r.clips) views[clip.view] = (views[clip.view] || 0) + 1
      const clips = r.facial ? r.facial.clips : r.clips.length
      const built = r.weapons.filter((sid) => weapons && weapons.record(sid) && weapons.record(sid).kind === 'base')
      const more = r.weapons.length - built.length
      let html = `<tr><td class="cfg-key">${t.rigLink(r.name)}</td>`
      if (many) html += `<td>${esc(CATEGORY_TITLE[r.category] || r.category)}</td>`
      html += `<td>${code(r.root)}</td>`
      html += `<td class="cfg-num">${r.bones.length}</td><td class="cfg-num">${r.sockets.length}</td>`
      html += `<td class="cfg-num">${count(clips)}</td><td class="cfg-num">${views.fp}</td><td class="cfg-num">${views.tp}</td><td class="cfg-num">${r.montages.length}</td><td class="cfg-num">${r.meshes.length}</td>`
      html += `<td class="cfg-note">${built.length ? moreList(built.map((sid) => t.weaponLink(sid)), 4) : r.weapons.length ? '' : dim('none')}${more > 0 ? ` ${dim(`${built.length ? 'and ' : ''}${plural(more, 'variant')}`)}` : ''}</td>`
      return `${html}</tr>`
    })
    const head = ['Rig']
    if (many) head.push('Kind')
    head.push('Root bone', { num: 'Bones' }, { num: 'Sockets' }, { num: 'Clips' }, { num: 'First person' }, { num: 'Third person' }, { num: 'Montages' }, { num: 'Meshes' }, 'Weapons built on it')
    return t.table('', head, rows)
  }

  /* ── Action names across rigs ──────────────────────────────────────────── */
  function actionsOf(style, view) {
    const d = load()
    const using = d.order.map((name) => d.rigs[name]).filter((r) => FIREARMS.includes(r.category) && r.clips.some((clip) => clip.style === style && clip.view === view))
    const byAction = new Map()
    for (const r of using) {
      for (const clip of r.clips) {
        if (clip.style !== style || clip.view !== view || clip.action === '') continue
        if (!byAction.has(clip.action)) byAction.set(clip.action, new Set())
        byAction.get(clip.action).add(r.name)
      }
    }
    const actions = [...byAction.entries()].map(([action, rigs]) => ({ action, rigs: [...rigs] }))
    actions.sort((a, b) => b.rigs.length - a.rigs.length || a.action.localeCompare(b.action))
    return { using, actions }
  }
  function actionSpec(spec, label) {
    const words = spec.split(' ').filter((word) => word !== '')
    const style = words[0]
    const view = words[1] || 'fp'
    if (style !== 'old' && style !== 'new') throw new Error(`${label}: "animation actions" takes "old" or "new", then "fp" or "tp"`)
    if (view !== 'fp' && view !== 'tp') throw new Error(`${label}: "animation actions ${style}" takes "fp" or "tp"`)
    return { style, view }
  }
  function renderActions(md, spec, _content, env) {
    const t = tools(md)
    const { d, code, dim } = t
    const { style, view } = actionSpec(spec, env.label)
    const { using, actions } = actionsOf(style, view)
    if (using.length === 0) throw new Error(`${env.label}: no firearm rig has ${view} clips in the ${style} naming`)
    const short = (name) => t.rigLink(name, d.rigs[name].word || name)
    const rows = actions.map((entry) => {
      const missing = using.filter((r) => !entry.rigs.includes(r.name)).map((r) => r.name)
      let which = ''
      if (missing.length === 0) which = dim('every one')
      else if (missing.length <= 5) which = `${dim('all but')} ${missing.map(short).join(', ')}`
      else which = moreList(entry.rigs.map(short), SHOW_RIGS)
      return `<tr><td class="cfg-key">${code(entry.action)}</td><td class="cfg-num">${entry.rigs.length}</td><td class="cfg-note">${which}</td></tr>`
    })
    return t.table('', ['Action', { num: `Rigs, of ${using.length}` }, 'Which'], rows)
  }

  /* ── The facial rig ────────────────────────────────────────────────────── */
  function renderFacial(md) {
    const t = tools(md)
    const { esc, d, code } = t
    const fac = Object.values(d.rigs).find((r) => r.facial)
    if (!fac) throw new Error('the animation data holds no facial rig')
    const f = fac.facial
    let html = `<p class="cfg-aside">${esc(`${count(f.clips)} clips, ${count(f.seconds)} seconds of facial animation in all, at ${f.rates.join(' or ')} frames a second.`)} <a href="${esc(f.file)}" download>${esc('Every clip, as a table (CSV)')}</a></p>\n`
    const rows = []
    let top = null
    for (const folder of f.folders) {
      const head = folder.folder.split('/').slice(0, 3).join('/')
      if (head !== top) {
        top = head
        rows.push(t.groupRow(code(`/Game/${head}`), 3))
      }
      rows.push(`<tr><td class="cfg-key">${code(`/Game/${folder.folder}`)}</td><td class="cfg-num">${count(folder.clips)}</td><td class="cfg-num">${count(folder.seconds)}</td></tr>`)
    }
    html += t.table('Clips by folder', ['Folder', { num: 'Clips' }, { num: 'Seconds' }], rows)
    const curveRows = f.curves.map(([curve, n]) => `<tr><td class="cfg-key">${code(curve)}</td><td class="cfg-num">${count(n)}</td></tr>`)
    html += t.tableOrFold(`Curves (${f.curves.length})`, ['Curve', { num: 'Clips that drive it' }], curveRows, '', `Every curve the facial clips drive (${count(f.curves.length)})`)
    return html
  }

  /* ── Collections ───────────────────────────────────────────────────────── */
  function collection(name, label) {
    const found = load().collections.find((c) => c.name === name)
    if (!found) throw new Error(`${label}: there is no collection "${name}" in the animation data`)
    return found
  }
  function collectionHtml(t, c, folded) {
    const { esc, code, dim } = t
    const asset = (a) => (a ? `${code(a.name || nameOf(a.path))}${a.cls && a.cls !== 'AnimMontage' ? ` ${dim(a.cls)}` : ''}` : dim('none'))
    const pairs = []
    const rest = []
    for (const property of c.properties) {
      for (const row of property.rows) {
        const key = row.key === '' ? property.name : row.key.startsWith('[') ? `${property.name}${row.key}` : `${property.name}.${row.key}`
        if (row.character || row.weapon) pairs.push(`<tr><td class="cfg-key">${code(key)}</td><td>${asset(row.character)}${row.leftHand ? `<br>${dim('left hand')} ${asset(row.leftHand)}` : ''}</td><td>${asset(row.weapon)}</td><td class="cfg-num">${row.rate !== undefined ? esc(String(row.rate)) : ''}</td></tr>`)
        else rest.push(`<tr><td class="cfg-key">${code(key)}</td><td class="cfg-values">${row.asset ? asset(row.asset) : row.text === '' ? dim('empty') : code(row.text)}</td></tr>`)
      }
    }
    let inner = ''
    if (pairs.length) inner += t.table(`Montage pairs (${pairs.length})`, ['Action', "The player's or character's montage", "The weapon's montage", { num: 'Play rate' }], pairs)
    if (rest.length) inner += t.table(`Other values (${rest.length})`, ['Key', 'Value'], rest)
    const head = `<div class="cfg-file wpn-head" id="${esc(`col-${slugify(c.name)}`)}"><p class="cfg-file__path">${esc(c.name)}</p><p class="cfg-file__facts"><span>${esc(c.cls)}</span><span>${esc(`kit ${c.kit}`)}</span></p><dl class="cfg-file__links"><div><dt>Asset</dt><dd>${t.pathCode(c.package)}</dd></div></dl></div>\n`
    if (!folded) return head + inner
    return `${head}<details class="wpn-every"><summary>${esc('Its tables')} <span class="cfg-unused">${esc(plural(pairs.length + rest.length, 'row'))}</span> <span class="more__closed cfg-unused">show</span><span class="more__open cfg-unused">hide</span></summary>${inner}</details>\n`
  }
  function renderCollection(md, spec, _content, env) {
    return collectionHtml(tools(md), collection(spec, env.label), false)
  }
  function renderCollections(md, spec, _content, env) {
    const t = tools(md)
    const list = load().collections.filter((c) => c.cls === spec).sort((a, b) => a.name.localeCompare(b.name))
    if (list.length === 0) throw new Error(`${env.label}: no collection of the class "${spec}"`)
    return list.map((c) => collectionHtml(t, c, true)).join('')
  }

  function renderSource(md) {
    const esc = md.utils.escapeHtml
    const s = load().source
    if (s.pak) return `<p class="cfg-aside">${esc(`The rigs, bones, sockets, clips and montages on this page are from the Zone Kit at game version ${s.kit}.`)}</p>\n`
    return `<p class="cfg-aside">${esc(`The rigs, bones, sockets and clips on this page come from a dump of the Zone Kit editor dated ${s.dumped}, when the kit was at game version ${s.kit}.`)}</p>\n`
  }

  const BLOCKS = {
    rig: renderRig,
    clips: renderClips,
    montages: renderMontages,
    rigs: renderRigs,
    actions: renderActions,
    facial: renderFacial,
    collection: renderCollection,
    collections: renderCollections,
    source: renderSource,
  }

  /** What a block gives the search index: names, never columns of numbers. */
  function searchText(info, content, env) {
    const { kind, spec } = split(info)
    const d = load()
    if (kind === 'rig') {
      const r = rig(spec, env.label)
      const parts = [`${r.name}: ${CATEGORY_TITLE[r.category] || r.category} rig, root ${r.root}.`]
      if (r.weapons.length) parts.push(`Weapons ${r.weapons.join(', ')}.`)
      parts.push(`Bones ${r.bones.map((bone) => bone.name).join(', ')}.`)
      if (r.sockets.length) parts.push(`Sockets ${r.sockets.map((socket) => socket.name).join(', ')}.`)
      if (r.clips.length <= 600) parts.push(`Clips ${r.clips.map((clip) => clip.name).join(', ')}.`)
      if (r.montages.length <= 600) parts.push(`Montages ${r.montages.map((m) => m.name).join(', ')}.`)
      if (r.animBlueprints.length) parts.push(`Animation blueprints ${r.animBlueprints.map((b) => b.name).join(', ')}.`)
      const blurb = content.split('\n').map((line) => line.trim()).filter((line) => line && !line.startsWith('@')).join(' ')
      return `${parts.join(' ')}${blurb ? ` ${blurb}` : ''}`
    }
    if (kind === 'clips') return filtered(spec, env.label, 'clips').list.map((clip) => clip.name).join(', ')
    if (kind === 'montages') return filtered(spec, env.label, 'montages').list.map((m) => m.name).join(', ')
    if (kind === 'rigs') return d.order.filter((name) => categories(spec, env.label).includes(d.rigs[name].category)).join(', ')
    if (kind === 'actions') {
      const { style, view } = actionSpec(spec, env.label)
      return actionsOf(style, view).actions.map((entry) => entry.action).join(', ')
    }
    if (kind === 'facial') {
      const fac = Object.values(d.rigs).find((r) => r.facial)
      return fac ? `${fac.name}: facial animation. Curves ${fac.facial.curves.map(([c]) => c).join(', ')}.` : ''
    }
    if (kind === 'collection') {
      const c = collection(spec, env.label)
      return `${c.name}: ${c.cls}.`
    }
    if (kind === 'collections') return d.collections.filter((c) => c.cls === spec).map((c) => `${c.name}: ${c.cls}.`).join(' ')
    return ''
  }

  return {
    dataDir: path.dirname(dataFile),
    reset,
    resetDocs,
    handles: (info) => info.trim() === 'animation' || info.trim().startsWith('animation '),
    render(md, info, content, env) {
      const { kind, spec } = split(info)
      const block = BLOCKS[kind]
      if (!block) throw new Error(`${env.label}: "animation ${kind}" is not an animation block (${Object.keys(BLOCKS).join(', ')})`)
      return block(md, spec, content, env)
    },
    searchText,
    /** The rig a weapon entry is built on, for a link from its weapon sheet. */
    rigOf(sid) {
      const d = load()
      const name = d.order.find((rigName) => d.rigs[rigName].weapons.includes(sid))
      return name ? { name, href: hrefOf(name) } : null
    },
    /** Rigs no page gives a sheet. */
    undocumented() {
      const d = load()
      const sheets = scanDocs().rigs
      return d.order.filter((name) => !sheets.has(name))
    },
  }
}
