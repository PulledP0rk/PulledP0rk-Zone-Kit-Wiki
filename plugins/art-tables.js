/**
 * art-tables: the tables of the Art and Materials pages.
 *
 * A page does not type a triangle count or a texture's size. It names a
 * weapon, and the build draws its sheet from data/art-data/art.json (made by
 * the config files, for WHICH assets a weapon uses, and the Zone Kit, for what
 * each asset is; the repository carries it).
 *
 * A fenced block whose language is `art` is a directive:
 *
 *   ```art sheet <SID>            one weapon: its models, their materials,
 *   One line about it (optional). the textures, its pictures, and the
 *   ```                           variants that look different
 *   ```art roster <classes>       the weapons of those classes side by side
 *   ```art attachments <types>    the models and pictures of those parts
 *   ```art masters                the materials at the top of every chain
 *   ```art parameters             every value a weapon material sets
 *   ```art slots                  how the texture of each slot is set up
 *   ```art sizes                  texture sizes, by slot
 *   ```art pictures weapons | items | upgrades
 *   ```art census classes | textures | groups | parents
 *                                 every asset in the kit, counted
 *   ```art missing                assets that are named but not in the kit
 *   ```art source                 where the data comes from, as one line
 *
 * Project rule: no regular expressions. Everything here is plain string logic.
 */
import fs from 'node:fs'
import path from 'node:path'
import { TABLE_OPEN, TABLE_CLOSE } from './config-tables.js'
import { slugify, plural, moreList } from './table-kit.js'

const DATA_FILE = ['data', 'art-data', 'art.json']

const CLASSES = ['pistol', 'smg', 'rifle', 'mg', 'shotgun', 'dmr', 'sniper', 'special', 'melee']
const ROLE_TITLE = { hands: 'In the hands', world: 'In the world', part: 'Part', model: 'Model', full: 'Loaded', empty: 'Empty', sight: 'Sight' }
/** The three maps a weapon material carries, in the order they are shown. */
const MAIN_SLOTS = ['Diffuse_VT', 'Normal_VT', 'RMAE_VT']
/** How many names a cell lists before it says "and N more". */
const SHOW = 8

export const artAnchor = (sid) => `art-${slugify(sid)}`

const count = (n) => n.toLocaleString('en-US')
const nameOf = (pkg) => pkg.slice(pkg.lastIndexOf('/') + 1)
const folderOf = (pkg) => pkg.slice(0, pkg.lastIndexOf('/'))
const megabytes = (bytes) => (bytes >= 1073741824 ? `${(bytes / 1073741824).toFixed(1)} GB` : `${(bytes / 1048576).toFixed(bytes >= 104857600 ? 0 : 1)} MB`)

export function createArtTables({ root, contentDir, contentName, weapons, animation }) {
  const dataFile = path.join(root, ...DATA_FILE)
  let data = null
  let docs = null

  function load() {
    if (data) return data
    if (!fs.existsSync(dataFile)) {
      throw new Error('data/art-data/art.json is missing: it is generated from the Zone Kit, and the repository carries it')
    }
    data = JSON.parse(fs.readFileSync(dataFile, 'utf8'))
    return data
  }

  function split(info) {
    const words = info.trim().slice('art'.length).trim()
    const space = words.indexOf(' ')
    return { kind: space === -1 ? words : words.slice(0, space), spec: space === -1 ? '' : words.slice(space + 1).trim() }
  }

  function scanDocs() {
    if (docs) return docs
    docs = { sheets: new Map() }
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
        if (!line.startsWith('```art ')) continue
        const { kind, spec } = split(line.slice(3))
        if (kind !== 'sheet') continue
        if (docs.sheets.has(spec)) throw new Error(`${label}: the weapon "${spec}" already has an art sheet on ${docs.sheets.get(spec)}`)
        docs.sheets.set(spec, page)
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

  function listOf(spec, known, what, label) {
    const wanted = spec.split(',').map((part) => part.trim()).filter((part) => part !== '')
    if (wanted.length === 0) throw new Error(`${label}: an "art ${what}" block needs a list, or "all"`)
    if (wanted.length === 1 && wanted[0] === 'all') return known
    for (const want of wanted) if (!known.includes(want)) throw new Error(`${label}: "${want}" is not one of ${known.join(', ')}`)
    return wanted
  }
  function weaponArt(sid, label) {
    const found = load().weapons[sid]
    if (!found) throw new Error(`${label}: there is no weapon "${sid}" in the art data`)
    return found
  }

  /** Where a weapon's art sheet is, or '' when no page has it. */
  function hrefOf(sid) {
    const pages = scanDocs().sheets
    if (pages.has(sid)) return `${pages.get(sid)}#${artAnchor(sid)}`
    const record = weapons ? weapons.record(sid) : null
    if (record && pages.has(record.base)) return `${pages.get(record.base)}#${artAnchor(record.base)}`
    return ''
  }

  /* ── What a weapon's models lead to ────────────────────────────────────── */

  /** The materials a model shows: its own, unless the config replaces them. */
  function shownMaterials(d, m) {
    const mesh = d.meshes[m.mesh]
    const own = mesh ? mesh.materials.map((slot) => slot.material).filter(Boolean) : []
    // A mesh prototype's material (slot '') replaces every slot; a part's
    // override replaces the slot it numbers.
    const whole = m.overrides.find((o) => o.slot === '')
    if (whole) return [whole.material]
    const out = [...own]
    for (const o of m.overrides) {
      const at = Number(o.slot)
      if (Number.isInteger(at) && at >= 0 && at < out.length) out[at] = o.material
      else out.push(o.material)
    }
    return out
  }
  function materialsOf(d, models) {
    const out = []
    for (const m of models) for (const material of shownMaterials(d, m)) if (!out.includes(material)) out.push(material)
    return out
  }
  function texturesOf(d, materialList) {
    const out = []
    for (const material of materialList) {
      const record = d.materials[material]
      if (!record) continue
      for (const [, texture] of record.textures) if (texture && !out.includes(texture)) out.push(texture)
    }
    return out
  }
  const sizeText = (texture) => (texture && texture.size ? `${texture.size[0]} x ${texture.size[1]}` : '')
  function largest(d, textureList) {
    let best = null
    for (const pkg of textureList) {
      const t = d.textures[pkg]
      if (t && t.size && (!best || t.size[0] * t.size[1] > best[0] * best[1])) best = t.size
    }
    return best ? `${best[0]} x ${best[1]}` : ''
  }

  function tools(md) {
    const esc = md.utils.escapeHtml
    const d = load()
    const code = (text, cls) => `<code${cls ? ` class="${cls}"` : ''}>${esc(text)}</code>`
    const dim = (text) => `<span class="cfg-unused">${esc(text)}</span>`
    const pathCode = (text, cls) => `<code class="wpn-path${cls ? ` ${cls}` : ''}">${text.split('/').map(esc).join('/<wbr>')}</code>`
    /** An asset: its name, and the folder it is in on the line under it. */
    const asset = (pkg) => (pkg ? `${code(nameOf(pkg))}<span class="art-folder">${pathCode(folderOf(pkg), 'cfg-unused')}</span>` : dim('none'))
    const named = (name, html) => `${name ? `<span class="wpn-name">${esc(name)}</span>` : ''}${html}`
    const weaponLink = (sid) => {
      const href = weapons ? weapons.hrefOf(sid) : ''
      return href ? `<a href="${esc(href)}">${code(sid)}</a>` : code(sid)
    }
    const artLink = (sid) => {
      const href = hrefOf(sid)
      const record = weapons ? weapons.record(sid) : null
      const inner = href ? `<a href="${esc(href)}">${code(sid)}</a>` : code(sid)
      return named(record ? record.name : '', inner)
    }
    const lines = (parts) => parts.filter((part) => part !== '').join('<br>')
    const more = (list, show, each) => moreList(list.map(each), show)
    const table = (caption, head, rows, cls) => {
      let html = `${TABLE_OPEN}<table class="cfg-keys wpn-table${cls ? ` ${cls}` : ''}">`
      if (caption) html += `<caption>${caption}</caption>`
      html += `<thead><tr>${head.map((h) => (typeof h === 'string' ? `<th>${esc(h)}</th>` : `<th class="cfg-num${h.key ? ' wpn-sid' : ''}">${esc(h.num)}</th>`)).join('')}</tr></thead><tbody>\n`
      return `${html}${rows.join('\n')}</tbody></table>${TABLE_CLOSE}\n`
    }
    const numCell = (value) => `<td class="cfg-num">${value === null || value === undefined || value === '' ? dim('-') : esc(typeof value === 'number' ? count(value) : value)}</td>`
    const groupRow = (html, span) => `<tr class="wpn-group"><th colspan="${span}" scope="colgroup">${html}</th></tr>`
    /** A table behind a disclosure: the rest of a listing, under its first rows. */
    const every = (label, rows, head) => `<details class="wpn-every"><summary>${esc(label)} <span class="cfg-unused">${esc(plural(rows.length, 'row'))}</span> <span class="more__closed cfg-unused">show</span><span class="more__open cfg-unused">hide</span></summary>${table('', head, rows)}</details>\n`
    return { esc, d, code, dim, pathCode, asset, named, weaponLink, artLink, lines, more, table, numCell, groupRow, every }
  }

  /* ── Tables shared by a weapon's sheet and the attachment lists ────────── */

  function modelRows(t, models, withRole) {
    const { d, code, dim } = t
    return models.map((m) => {
      const mesh = d.meshes[m.mesh]
      let html = '<tr>'
      if (withRole) html += `<td>${t.esc(ROLE_TITLE[m.role] || m.role)}${m.on ? `<span class="art-folder">${code(m.on)}</span>` : ''}</td>`
      const rigged = mesh && mesh.cls === 'SkeletalMesh' ? `<span class="art-folder">${dim(`a skeletal mesh${mesh.bones ? `, ${mesh.bones} bones` : ''}`)}</span>` : ''
      html += `<td class="cfg-key">${m.mesh ? t.asset(m.mesh) : dim('none')}${m.proto ? `<span class="art-folder">${dim('mesh prototype')} ${code(m.proto)}</span>` : ''}${rigged}</td>`
      if (!mesh) return `${html}<td colspan="5" class="cfg-note">${dim(m.mesh ? 'Not in the kit.' : '')}</td></tr>`
      if (mesh.cls === 'SkeletalMesh') {
        // A skeletal mesh has no Nanite count, size or collision of its own here.
        html += t.numCell(null) + t.numCell(mesh.triangles) + t.numCell(null) + t.numCell(null)
      } else {
        html += t.numCell(mesh.nanite ? mesh.naniteTriangles : null) + t.numCell(mesh.triangles) + t.numCell(mesh.size ? mesh.size.split('x').join(' x ') : '') + t.numCell(mesh.collisionPrims)
      }
      const shown = shownMaterials(d, m)
      const replaced = m.overrides.length > 0
      html += `<td class="cfg-note">${shown.length ? shown.map((material) => code(nameOf(material))).join(', ') : dim('none')}${replaced ? ` ${dim('set by the config')}` : ''}</td>`
      return `${html}</tr>`
    })
  }
  const MODEL_HEAD = ['Model', { num: 'Nanite triangles' }, { num: 'Fallback triangles' }, { num: 'Size, cm' }, { num: 'Collision shapes' }, 'Materials']

  function materialRows(t, materialList) {
    const { d, code, dim } = t
    return materialList.map((pkg) => {
      const m = d.materials[pkg]
      if (!m) return `<tr><td class="cfg-key">${t.asset(pkg)}</td><td colspan="3" class="cfg-note">${dim('Not in the kit.')}</td></tr>`
      const chain = m.chain && m.chain.length ? m.chain.map((parent) => code(nameOf(parent))).join(` ${dim('under')} `) : dim(m.cls === 'Material' ? 'a material of its own' : 'none')
      const maps = m.textures.map(([slot, texture]) => `${code(slot)} ${texture ? code(nameOf(texture), 'cfg-unused') : dim('none')}`)
      const values = [
        ...m.scalars.filter(([name]) => name !== 'RefractionDepthBias').map(([name, value]) => `${code(name)} ${code(String(value), 'cfg-unused')}`),
        ...m.vectors.map(([name, value]) => `${code(name)} ${code(value.join(', '), 'cfg-unused')}`),
        ...m.overrides.map(([name, value]) => `${code(name)} ${code(String(value), 'cfg-unused')}`),
      ]
      return `<tr><td class="cfg-key">${t.asset(pkg)}</td><td>${chain}</td><td>${t.lines(maps)}</td><td class="cfg-note">${t.lines(values)}</td></tr>`
    })
  }
  const MATERIAL_HEAD = ['Material', 'Under', 'Textures, by slot', 'Other values it sets']

  function textureRows(t, textureList) {
    const { d, code, dim } = t
    return textureList.map((pkg) => {
      const x = d.textures[pkg]
      if (!x) return `<tr><td class="cfg-key">${t.asset(pkg)}</td><td colspan="6" class="cfg-note">${dim('Not in the kit.')}</td></tr>`
      return `<tr><td class="cfg-key">${t.asset(pkg)}</td>${t.numCell(sizeText(x))}<td>${x.format ? code(x.format) : dim('-')}</td><td>${code(x.compression)}</td><td>${x.srgb ? 'yes' : 'no'}</td><td>${code(x.group)}</td><td>${x.virtual ? 'yes' : 'no'}</td></tr>`
    })
  }
  const TEXTURE_HEAD = ['Texture', { num: 'Size' }, 'Format in game', 'Compression setting', 'sRGB', 'Texture group', 'Virtual texture']

  /* ── One weapon ────────────────────────────────────────────────────────── */
  function renderSheet(md, spec, content, env) {
    const t = tools(md)
    const { esc, d, code, dim } = t
    const w = weaponArt(spec, env.label)
    const record = weapons ? weapons.record(spec) : null
    const blurb = content.split('\n').map((line) => line.trim()).filter((line) => line !== '').join(' ')
    const materialList = materialsOf(d, w.models)
    const textureList = texturesOf(d, materialList)
    const parts = w.models.filter((m) => m.role === 'part')
    const triangles = parts.reduce((sum, m) => sum + ((d.meshes[m.mesh] && d.meshes[m.mesh].naniteTriangles) || 0), 0)

    const facts = [plural(w.models.length, 'model'), plural(materialList.length, 'material'), plural(textureList.length, 'texture')]
    if (triangles) facts.push(`${count(triangles)} triangles in its parts`)
    let html = `<div class="cfg-file wpn-head" id="${esc(artAnchor(w.sid))}">`
    html += `<p class="cfg-file__path">${esc(w.sid)}</p>`
    html += `<p class="cfg-file__facts">${facts.map((fact) => `<span>${esc(fact)}</span>`).join('')}</p>`
    if (blurb) html += `<p class="cfg-file__blurb">${md.renderInline(blurb)}</p>`
    const links = []
    if (record && record.name) links.push(['Name in game', esc(record.name)])
    links.push(['Its numbers', t.weaponLink(w.sid)])
    const rig = animation ? animation.rigOf(w.sid) : null
    if (rig) links.push(['Rig and clips', rig.href ? `<a href="${esc(rig.href)}">${code(rig.name)}</a>` : code(rig.name)])
    html += '<dl class="cfg-file__links">'
    for (const [term, text] of links) html += `<div><dt>${esc(term)}</dt><dd>${text}</dd></div>`
    html += '</dl></div>\n'

    html += t.table(`Models (${w.models.length})`, ['Where', ...MODEL_HEAD], modelRows(t, w.models, true))
    if (materialList.length) html += t.table(`Materials (${materialList.length})`, MATERIAL_HEAD, materialRows(t, materialList))
    if (textureList.length) html += t.table(`Textures (${textureList.length})`, TEXTURE_HEAD, textureRows(t, textureList))

    /* Its pictures. */
    const pictures = []
    const picture = (what, pkg, note) => {
      if (!pkg) return
      const x = d.textures[pkg]
      pictures.push(`<tr><td>${what}</td><td class="cfg-key">${t.asset(pkg)}</td>${t.numCell(x ? sizeText(x) : '')}<td class="cfg-note">${note || ''}${x ? '' : dim('Not in the kit.')}</td></tr>`)
    }
    picture(esc('Inventory'), w.icon, esc(`The weapon alone, for a place of ${w.grid[0]} by ${w.grid[1]} cells.`))
    picture(esc('Upgrade screen'), w.upgradeView, esc('Found by its name: the inventory picture with _upgrade on the end.'))
    picture(esc('PDA statistics'), w.stat, '')
    for (const layer of w.layers) picture(`${esc('Layer for')} ${code(layer.part)}`, layer.icon, '')
    if (pictures.length) html += t.table(`Pictures (${pictures.length})`, ['What', 'Texture', { num: 'Size' }, 'Notes'], pictures)

    /* The variants that do not look like it. */
    const variants = record ? record.variants.map((sid) => d.weapons[sid]).filter(Boolean) : []
    const different = variants.filter((v) => (v.changed && v.changed.length) || (v.dropped && v.dropped.length) || v.sameIcon === false)
    if (variants.length) {
      const rows = different.map((v) => {
        const vr = weapons.record(v.sid)
        const what = []
        for (const m of v.changed || []) {
          const where = `${ROLE_TITLE[m.role] || m.role}${m.on ? ` ${m.on}` : ''}`
          const shown = shownMaterials(d, m)
          what.push(`<li>${dim(where)} ${m.mesh ? code(nameOf(m.mesh)) : dim('no model')}${m.overrides.length ? ` ${dim('with')} ${shown.map((material) => code(nameOf(material))).join(', ')}` : ''}</li>`)
        }
        for (const gone of v.dropped || []) what.push(`<li>${dim(`${ROLE_TITLE[gone.role] || gone.role}${gone.on ? ` ${gone.on}` : ''}`)} ${dim('has no model')}</li>`)
        if (v.sameIcon === false) what.push(`<li>${dim('Inventory picture')} ${v.icon ? code(nameOf(v.icon)) : dim('none')}</li>`)
        return `<tr><td class="cfg-key">${t.named(vr ? vr.name : '', t.weaponLink(v.sid))}</td><td class="cfg-note"><ul class="wpn-changes">${what.join('')}</ul></td></tr>`
      })
      const same = variants.length - different.length
      const caption = `Variants that look different (${different.length} of ${variants.length})`
      if (rows.length) html += t.table(esc(caption), ['Variant', 'What it shows instead'], rows)
      else html += `<p class="cfg-aside">${esc(`Its ${plural(variants.length, 'variant')} ${variants.length === 1 ? 'uses' : 'use'} the same models, materials and inventory picture.`)}</p>\n`
      if (rows.length && same > 0) html += `<p class="cfg-aside">${esc(`The other ${plural(same, 'variant')} ${same === 1 ? 'uses' : 'use'} the same models, materials and inventory picture.`)}</p>\n`
    }
    return html
  }

  /* ── Weapons side by side ──────────────────────────────────────────────── */
  function renderRoster(md, spec, _content, env) {
    const t = tools(md)
    const { d, dim } = t
    const classes = listOf(spec, CLASSES, 'roster', env.label)
    const list = Object.keys(d.weapons).filter((sid) => {
      const record = weapons ? weapons.record(sid) : null
      return record && record.kind === 'base' && classes.includes(record.class)
    })
    if (list.length === 0) throw new Error(`${env.label}: "art roster ${spec}" lists no weapon`)
    const rows = list.map((sid) => {
      const w = d.weapons[sid]
      const materialList = materialsOf(d, w.models)
      const textureList = texturesOf(d, materialList)
      const parts = w.models.filter((m) => m.role === 'part')
      const triangles = parts.reduce((sum, m) => sum + ((d.meshes[m.mesh] && d.meshes[m.mesh].naniteTriangles) || 0), 0)
      const world = w.models.find((m) => m.role === 'world')
      const worldMesh = world ? d.meshes[world.mesh] : null
      const icon = d.textures[w.icon]
      return `<tr><td class="cfg-key">${t.artLink(sid)}</td>${t.numCell(parts.length)}${t.numCell(triangles || null)}${t.numCell(worldMesh && worldMesh.size ? worldMesh.size.split('x').join(' x ') : '')}${t.numCell(materialList.length)}${t.numCell(textureList.length)}${t.numCell(largest(d, textureList))}${t.numCell(`${w.grid[0]} x ${w.grid[1]}`)}${t.numCell(icon ? sizeText(icon) : '')}<td class="cfg-num">${w.layers.length || dim('-')}</td></tr>`
    })
    return t.table('', ['Weapon', { num: 'Parts' }, { num: 'Triangles in its parts' }, { num: 'Size in the world, cm' }, { num: 'Materials' }, { num: 'Textures' }, { num: 'Largest texture' }, { num: 'Inventory cells' }, { num: 'Inventory picture' }, { num: 'Picture layers' }], rows, 'cfg-compare')
  }

  /* ── Parts ─────────────────────────────────────────────────────────────── */
  function attachTypes(spec, label) {
    const known = []
    if (weapons) for (const sid of Object.keys(load().attachments)) {
      const type = weapons.attachment(sid) ? weapons.attachment(sid).type : ''
      if (type && !known.includes(type)) known.push(type)
    }
    return listOf(spec, known, 'attachments', label)
  }

  function renderAttachments(md, spec, _content, env) {
    const t = tools(md)
    const { esc, d, code, dim } = t
    const types = attachTypes(spec, env.label)
    const list = Object.values(d.attachments).filter((a) => {
      const record = weapons.attachment(a.sid)
      return record && types.includes(record.type)
    })
    const rows = []
    for (const a of list) {
      const record = weapons.attachment(a.sid)
      const materialList = materialsOf(d, a.models)
      const textureList = texturesOf(d, materialList)
      const icon = d.textures[a.icon]
      const models = a.models.map((m) => {
        const mesh = d.meshes[m.mesh]
        const role = a.models.length > 1 ? `${dim(ROLE_TITLE[m.role] || m.role)} ` : ''
        if (!mesh) return `${role}${m.mesh ? code(nameOf(m.mesh)) : dim('none')} ${dim('not in the kit')}`
        const tri = mesh.cls === 'SkeletalMesh' ? `${dim('rig,')} ${esc(`${mesh.bones} bones`)}` : esc(`${count(mesh.nanite ? mesh.naniteTriangles || 0 : mesh.triangles || 0)} triangles`)
        const collision = mesh.cls === 'SkeletalMesh' ? '' : `, ${mesh.collisionPrims ? esc(plural(mesh.collisionPrims, 'collision shape')) : dim('no collision')}`
        return `${role}${code(nameOf(m.mesh))} <span class="wpn-gloss">${tri}${collision}</span>`
      })
      rows.push(`<tr><td class="cfg-key">${t.named(record.name, code(a.sid))}</td><td>${models.length ? t.lines(models) : dim('no model of its own')}</td><td class="cfg-note">${materialList.length ? t.more(materialList, 4, (material) => code(nameOf(material))) : ''}</td>${t.numCell(textureList.length || null)}${t.numCell(largest(d, textureList))}<td>${a.icon ? `${code(nameOf(a.icon))}${icon ? ` <span class="wpn-gloss cfg-unused">${esc(sizeText(icon))}</span>` : ''}` : dim('none')}</td></tr>`)
    }
    return t.table('', ['Part', 'Models', 'Materials', { num: 'Textures' }, { num: 'Largest' }, 'Inventory picture'], rows)
  }

  /* ── Materials across every weapon and part ────────────────────────────── */
  function renderMasters(md) {
    const t = tools(md)
    const { d, code, dim } = t
    const tops = new Map()
    for (const [pkg, m] of Object.entries(d.materials)) {
      if (m.cls !== 'MaterialInstanceConstant') continue
      const top = m.chain[m.chain.length - 1] || pkg
      if (!tops.has(top)) tops.set(top, { instances: 0, through: new Map(), slots: new Map() })
      const entry = tops.get(top)
      entry.instances++
      if (m.chain.length > 1) entry.through.set(m.chain[0], (entry.through.get(m.chain[0]) || 0) + 1)
      for (const [slot] of m.textures) entry.slots.set(slot, (entry.slots.get(slot) || 0) + 1)
    }
    const rows = [...tops.entries()].sort((a, b) => b[1].instances - a[1].instances).map(([pkg, entry]) => {
      const through = [...entry.through.entries()].sort((a, b) => b[1] - a[1]).map(([parent, n]) => `${code(nameOf(parent))} ${dim(String(n))}`)
      const slots = [...entry.slots.entries()].sort((a, b) => b[1] - a[1]).map(([slot, n]) => `${code(slot)} ${dim(String(n))}`)
      const top = d.materials[pkg] || {}
      const kind = [top.blend, top.shading].filter(Boolean).map((value) => code(value))
      const inside = top.object ? `<span class="art-folder">${dim('the object in the file is named')} ${code(top.object)}</span>` : ''
      return `<tr><td class="cfg-key">${t.asset(pkg)}${inside}</td>${t.numCell(entry.instances)}<td>${t.lines(kind)}</td><td>${t.lines(through)}</td><td class="cfg-note">${slots.join(', ')}</td></tr>`
    })
    return t.table('', ['Material at the top', { num: 'Instances under it' }, 'Blend and shading', 'Reached through', 'Texture slots its instances fill'], rows)
  }

  function renderParameters(md) {
    const t = tools(md)
    const { d, code, dim } = t
    const params = new Map()
    const note = (kind, name, value, top) => {
      const key = `${kind}|${name}`
      if (!params.has(key)) params.set(key, { kind, name, uses: 0, values: new Map(), tops: new Set() })
      const entry = params.get(key)
      entry.uses++
      entry.values.set(value, (entry.values.get(value) || 0) + 1)
      entry.tops.add(top)
    }
    for (const m of Object.values(d.materials)) {
      if (m.cls !== 'MaterialInstanceConstant') continue
      const top = nameOf(m.chain[m.chain.length - 1] || '')
      for (const [name] of m.textures) note('Texture', name, '', top)
      for (const [name, value] of m.scalars) note('Number', name, String(value), top)
      for (const [name, value] of m.vectors) note('Colour or vector', name, value.join(', '), top)
      for (const [name, value] of m.overrides) note('Material setting', name, String(value), top)
    }
    const order = ['Texture', 'Number', 'Colour or vector', 'Material setting']
    const list = [...params.values()].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || b.uses - a.uses || a.name.localeCompare(b.name))
    const rows = []
    let kind = ''
    for (const entry of list) {
      if (entry.kind !== kind) {
        kind = entry.kind
        rows.push(t.groupRow(t.esc(kind), 4))
      }
      let values = ''
      if (entry.kind !== 'Texture') {
        const numbers = [...entry.values.keys()].map(Number)
        if (entry.kind === 'Number' && numbers.every(Number.isFinite) && entry.values.size > 4) values = `${code(String(Math.min(...numbers)))} ${dim('to')} ${code(String(Math.max(...numbers)))} ${dim(`${entry.values.size} different`)}`
        else values = t.more([...entry.values.entries()].sort((a, b) => b[1] - a[1]).map(([value]) => value), 4, (value) => code(value))
      }
      rows.push(`<tr><td class="cfg-key">${code(entry.name)}</td>${t.numCell(entry.uses)}<td>${values}</td><td class="cfg-note">${[...entry.tops].filter(Boolean).map((top) => code(top)).join(', ')}</td></tr>`)
    }
    return t.table('', ['Value', { num: 'Materials that set it' }, 'Values seen', 'Under'], rows)
  }

  /** Every texture a weapon or part material names, with the slot it fills. */
  function slotTextures(d) {
    const bySlot = new Map()
    for (const m of Object.values(d.materials)) {
      for (const [slot, pkg] of m.textures) {
        if (!pkg || !d.textures[pkg]) continue
        if (!bySlot.has(slot)) bySlot.set(slot, new Set())
        bySlot.get(slot).add(pkg)
      }
    }
    return [...bySlot.entries()].sort((a, b) => b[1].size - a[1].size)
  }

  function renderSlots(md) {
    const t = tools(md)
    const { d, code, dim } = t
    const tally = (set, read) => {
      const seen = new Map()
      for (const pkg of set) {
        const key = read(d.textures[pkg])
        seen.set(key, (seen.get(key) || 0) + 1)
      }
      return [...seen.entries()].sort((a, b) => b[1] - a[1])
    }
    const cell = (entries, total, mono) => entries.map(([value, n]) => `${mono ? code(value) : t.esc(value)}${n === total ? '' : ` ${dim(String(n))}`}`).join('<br>')
    const rows = slotTextures(d).map(([slot, set]) => {
      const total = set.size
      return `<tr><td class="cfg-key">${code(slot)}</td>${t.numCell(total)}<td>${cell(tally(set, (x) => x.format || '-'), total, true)}</td><td>${cell(tally(set, (x) => x.compression), total, true)}</td><td>${cell(tally(set, (x) => (x.srgb ? 'yes' : 'no')), total, false)}</td><td>${cell(tally(set, (x) => x.group), total, true)}</td><td>${cell(tally(set, (x) => (x.virtual ? 'yes' : 'no')), total, false)}</td></tr>`
    })
    return t.table('', ['Slot', { num: 'Textures' }, 'Format in game', 'Compression setting', 'sRGB', 'Texture group', 'Virtual texture'], rows)
  }

  function renderSizes(md) {
    const t = tools(md)
    const { d, code } = t
    const slots = slotTextures(d)
    const shown = slots.filter(([slot]) => MAIN_SLOTS.includes(slot)).map(([slot]) => slot)
    const sizes = new Map()
    for (const [slot, set] of slots) {
      const column = shown.includes(slot) ? slot : 'other'
      for (const pkg of set) {
        const x = d.textures[pkg]
        const key = x.size ? `${x.size[0]} x ${x.size[1]}` : 'unknown'
        if (!sizes.has(key)) sizes.set(key, { area: x.size ? x.size[0] * x.size[1] : 0, total: 0 })
        const entry = sizes.get(key)
        entry[column] = (entry[column] || 0) + 1
        entry.total++
      }
    }
    const rows = [...sizes.entries()].sort((a, b) => b[1].area - a[1].area).map(([size, entry]) => `<tr><td class="cfg-key">${code(size)}</td>${shown.map((slot) => t.numCell(entry[slot] || null)).join('')}${t.numCell(entry.other || null)}${t.numCell(entry.total)}</tr>`)
    return t.table('', ['Size', ...shown.map((slot) => ({ num: slot, key: true })), { num: 'Other slots' }, { num: 'All' }], rows)
  }

  /* ── Pictures ──────────────────────────────────────────────────────────── */
  function renderPictures(md, spec, _content, env) {
    const t = tools(md)
    const { esc, d, code, dim } = t
    if (spec === 'weapons') {
      const list = Object.keys(d.weapons).filter((sid) => weapons.record(sid) && weapons.record(sid).kind === 'base' && weapons.record(sid).class !== 'melee')
      const rows = list.map((sid) => {
        const w = d.weapons[sid]
        const size = (pkg) => (pkg && d.textures[pkg] ? sizeText(d.textures[pkg]) : '')
        return `<tr><td class="cfg-key">${t.artLink(sid)}</td>${t.numCell(`${w.grid[0]} x ${w.grid[1]}`)}<td>${w.icon ? code(nameOf(w.icon)) : dim('none')}</td>${t.numCell(size(w.icon))}${t.numCell(size(w.upgradeView))}${t.numCell(size(w.stat))}${t.numCell(w.layers.length || null)}</tr>`
      })
      return t.table('', ['Weapon', { num: 'Cells' }, 'Inventory picture', { num: 'Its size' }, { num: 'Upgrade screen' }, { num: 'PDA statistics' }, { num: 'Layers' }], rows)
    }
    if (spec === 'items') {
      const groups = new Map()
      for (const item of d.itemIcons) {
        const x = d.textures[item.icon]
        const key = `${item.file}|${item.grid[0]} x ${item.grid[1]}|${x && x.size ? sizeText(x) : ''}`
        if (!groups.has(key)) groups.set(key, { file: item.file, grid: `${item.grid[0]} x ${item.grid[1]}`, size: x && x.size ? sizeText(x) : '', items: [], icons: new Set() })
        groups.get(key).items.push(item.sid)
        groups.get(key).icons.add(item.icon)
      }
      const rows = []
      let file = ''
      for (const group of groups.values()) {
        if (group.file !== file) {
          file = group.file
          rows.push(t.groupRow(code(`${file}.cfg`), 5))
        }
        rows.push(`<tr><td class="cfg-key">${code(group.grid)}</td><td class="cfg-num">${group.size ? esc(group.size) : dim('not in the kit')}</td>${t.numCell(group.items.length)}${t.numCell(group.icons.size)}<td class="cfg-note">${t.more(group.items, 3, (sid) => code(sid))}</td></tr>`)
      }
      return t.table('', ['Inventory cells', { num: 'Picture size' }, { num: 'Items' }, { num: 'Different pictures' }, 'Such as'], rows)
    }
    if (spec === 'upgrades') {
      const sizes = new Map()
      const add = (what, pkg) => {
        if (!pkg) return
        const x = d.textures[pkg]
        const key = `${what}|${x && x.size ? sizeText(x) : ''}`
        if (!sizes.has(key)) sizes.set(key, { what, size: x && x.size ? sizeText(x) : '', upgrades: 0, textures: new Set() })
        sizes.get(key).upgrades++
        sizes.get(key).textures.add(pkg)
      }
      for (const u of Object.values(d.upgradeImages)) {
        add('The card picture, Image', u.image)
        add('The symbol, Icon', u.icon)
      }
      const rows = [...sizes.values()].sort((a, b) => a.what.localeCompare(b.what) || b.upgrades - a.upgrades).map((entry) => `<tr><td>${esc(entry.what)}</td><td class="cfg-num">${entry.size ? esc(entry.size) : dim('not in the kit')}</td>${t.numCell(entry.upgrades)}${t.numCell(entry.textures.size)}<td class="cfg-note">${t.more([...entry.textures], 2, (pkg) => code(nameOf(pkg)))}</td></tr>`)
      return t.table('', ['Key of the upgrade', { num: 'Picture size' }, { num: 'Upgrades' }, { num: 'Different pictures' }, 'Such as'], rows)
    }
    if (spec === 'kinds') {
      const unique = (list) => [...new Set(list.filter(Boolean))]
      const kinds = [
        ['Inventory picture of a weapon', unique(Object.values(d.weapons).map((w) => w.icon))],
        ['Layer for a part fitted to a weapon', unique(Object.values(d.weapons).flatMap((w) => w.layers.map((layer) => layer.icon)))],
        ['Upgrade screen picture of a weapon', unique(Object.values(d.weapons).map((w) => w.upgradeView))],
        ['PDA statistics picture of a weapon', unique(Object.values(d.weapons).map((w) => w.stat))],
        ['Card picture of an upgrade', unique(Object.values(d.upgradeImages).map((u) => u.image))],
        ['Symbol of an upgrade', unique(Object.values(d.upgradeImages).map((u) => u.icon))],
      ]
      const tally = (list, read) => {
        const seen = new Map()
        for (const pkg of list) {
          const x = d.textures[pkg]
          if (!x) continue
          const key = read(x)
          seen.set(key, (seen.get(key) || 0) + 1)
        }
        return [...seen.entries()].sort((a, b) => b[1] - a[1])
      }
      const cell = (entries, total, mono) => entries.map(([value, n]) => `${mono ? code(value) : esc(value)}${n === total ? '' : ` ${dim(String(n))}`}`).join('<br>')
      const rows = kinds.map(([what, list]) => {
        const found = list.filter((pkg) => d.textures[pkg]).length
        return `<tr><td>${esc(what)}</td>${t.numCell(found)}<td>${cell(tally(list, (x) => (x.size ? sizeText(x) : 'unknown')), found, false)}</td><td>${cell(tally(list, (x) => x.format || '-'), found, true)}</td><td>${cell(tally(list, (x) => x.compression), found, true)}</td><td>${cell(tally(list, (x) => x.group), found, true)}</td></tr>`
      })
      return t.table('', ['Kind of picture', { num: 'Textures' }, 'Size', 'Format in game', 'Compression setting', 'Texture group'], rows)
    }
    throw new Error(`${env.label}: "art pictures" takes kinds, weapons, items or upgrades`)
  }

  /* ── Every asset in the kit ────────────────────────────────────────────── */
  function renderCensus(md, spec, _content, env) {
    const t = tools(md)
    const { esc, d, code, dim } = t
    const c = d.census
    if (!c) throw new Error(`${env.label}: the art data holds no census (it was made with --no-census)`)
    if (spec === 'classes') {
      // The kinds with 50 assets or more stand in the table; every other kind
      // is in the listing under it. Every folder of each kind is in its cell.
      const row = (entry) => `<tr><td class="cfg-key">${code(entry.cls)}</td>${t.numCell(entry.count)}${t.numCell(megabytes(entry.bytes))}<td class="cfg-note">${moreList(entry.folders.map(([folder, n]) => `${code(folder)} ${dim(count(n))}`), 4)}</td></tr>`
      const head = ['Kind of asset', { num: 'Assets' }, { num: 'Size in the kit' }, 'Folders they are in']
      let html = t.table('', head, c.classes.filter((entry) => entry.count >= 50).map(row))
      const rest = c.classes.filter((entry) => entry.count < 50)
      if (rest.length) html += t.every(`The other ${count(rest.length)} kinds, with fewer than 50 assets each`, rest.map(row), head)
      html += `<p class="cfg-aside">${esc(`Of the ${count(c.nanite.on + c.nanite.off)} static meshes, ${count(c.nanite.on)} have Nanite on.`)}</p>\n`
      return html
    }
    if (spec === 'textures') {
      const total = c.textureCount
      const row = ([size, n]) => `<tr><td class="cfg-key">${code(size.split('x').join(' x '))}</td>${t.numCell(n)}${t.numCell(`${((n / total) * 100).toFixed(2)}%`)}</tr>`
      const head = ['Size', { num: 'Textures' }, { num: 'Share' }]
      let html = t.table('', head, c.textureSizes.slice(0, 20).map(row))
      if (c.textureSizes.length > 20) html += t.every(`The other ${count(c.textureSizes.length - 20)} sizes`, c.textureSizes.slice(20).map(row), head)
      html += `<p class="cfg-aside">${esc(`${count(total)} textures in ${count(c.textureSizeKinds)} different sizes.`)}</p>\n`
      return html
    }
    if (spec === 'groups') {
      const rows = c.textureGroups.map((entry) => `<tr><td class="cfg-key">${entry.group === 'TEXTUREGROUP_World' ? `${code(entry.group)} ${dim('the default')}` : code(entry.group)}</td>${t.numCell(entry.count)}${t.numCell(entry.virtual || null)}</tr>`)
      return t.table('', ['Texture group', { num: 'Textures' }, { num: 'Of them virtual textures' }], rows)
    }
    if (spec === 'parents') {
      const total = c.instanceCount
      const row = ([pkg, n]) => `<tr><td class="cfg-key">${pkg ? t.asset(pkg) : dim('none')}</td>${t.numCell(n)}${t.numCell(`${((n / total) * 100).toFixed(2)}%`)}</tr>`
      const head = ['Parent', { num: 'Instances directly under it' }, { num: 'Share' }]
      let html = t.table('', head, c.parents.slice(0, 30).map(row))
      if (c.parents.length > 30) html += t.every(`The other ${count(c.parents.length - 30)} parents`, c.parents.slice(30).map(row), head)
      html += `<p class="cfg-aside">${esc(`${count(total)} material instances under ${count(c.parentKinds)} different parents.`)}</p>\n`
      return html
    }
    throw new Error(`${env.label}: "art census" takes classes, textures, groups or parents`)
  }

  /* ── Every parameter of one parent material ────────────────────────────── */
  function renderMaster(md, spec, _content, env) {
    const t = tools(md)
    const { esc, d, code, dim } = t
    const pkg = Object.keys(d.masterParameters || {}).find((p) => nameOf(p) === spec)
    if (!pkg) throw new Error(`${env.label}: "art master ${spec}": no material at the top of a chain is named that (${Object.keys(d.masterParameters || {}).map(nameOf).join(', ')})`)
    const list = d.masterParameters[pkg]
    const set = new Map()
    for (const m of Object.values(d.materials)) {
      if (m.cls !== 'MaterialInstanceConstant' || m.chain[m.chain.length - 1] !== pkg) continue
      for (const [name] of [...m.textures, ...m.scalars, ...m.vectors]) set.set(name, (set.get(name) || 0) + 1)
    }
    const rows = []
    let group = null
    for (const p of list) {
      if (p.group !== group) {
        group = p.group
        rows.push(t.groupRow(group === 'None' ? esc('No group') : code(group), 6))
      }
      const range = p.min !== undefined || p.max !== undefined ? `${code(String(p.min ?? 0))} ${dim('to')} ${code(String(p.max ?? 1))}` : ''
      const fallback = p.default === '' ? dim('none') : p.default.startsWith('/') ? t.asset(p.default) : code(p.default)
      const from = p.from ? `<span class="art-folder">${dim('in the function')} ${code(nameOf(p.from))}</span>` : ''
      rows.push(`<tr><td class="cfg-key">${code(p.name)}${from}</td><td>${esc(p.kind)}</td><td class="cfg-values">${fallback}</td><td>${range}</td><td class="cfg-num">${set.get(p.name) ? esc(String(set.get(p.name))) : dim('-')}</td><td class="cfg-note">${p.description ? esc(p.description) : ''}</td></tr>`)
    }
    return t.table('', ['Parameter', 'Kind', 'Default', 'Slider', { num: 'Weapon and item instances that set it' }, "GSC's description"], rows)
  }

  /* ── Every item's models ───────────────────────────────────────────────── */
  function renderItems(md, spec, _content, env) {
    const t = tools(md)
    const { esc, d, code, dim } = t
    const list = (d.itemModels || []).filter((item) => item.file === spec)
    if (list.length === 0) throw new Error(`${env.label}: "art items ${spec}": no items of that file in the art data`)
    const rows = list.map((item) => {
      const materialList = materialsOf(d, item.models)
      const textureList = texturesOf(d, materialList)
      const models = item.models.map((m) => {
        const mesh = d.meshes[m.mesh]
        const role = `${dim(m.role)} `
        if (!mesh) return `${role}${m.mesh ? code(nameOf(m.mesh)) : code(m.proto)} ${dim(m.mesh ? 'not in the kit' : 'not a mesh prototype')}`
        const tri = mesh.cls === 'SkeletalMesh' ? `${dim('skeletal,')} ${esc(`${count(mesh.triangles || 0)} triangles`)}` : esc(`${count(mesh.nanite ? mesh.naniteTriangles || 0 : mesh.triangles || 0)} triangles`)
        const collision = mesh.cls === 'SkeletalMesh' ? '' : `, ${mesh.collisionPrims ? esc(plural(mesh.collisionPrims, 'collision shape')) : dim('no collision')}`
        return `${role}${code(nameOf(m.mesh))} <span class="wpn-gloss">${tri}${collision}</span>`
      })
      const icon = d.textures[item.icon]
      return `<tr><td class="cfg-key">${t.named(item.name, code(item.sid))}</td><td>${models.length ? t.lines(models) : dim('no model')}</td><td class="cfg-note">${materialList.length ? t.more(materialList, 4, (material) => code(nameOf(material))) : ''}</td>${t.numCell(textureList.length || null)}${t.numCell(largest(d, textureList))}<td>${item.icon ? `${code(nameOf(item.icon))}${icon ? ` <span class="wpn-gloss cfg-unused">${esc(sizeText(icon))}</span>` : ''}` : dim('none')}</td></tr>`
    })
    return t.table('', ['Item', 'Models', 'Materials', { num: 'Textures' }, { num: 'Largest' }, 'Inventory picture'], rows)
  }

  /* ── Where everything is in the kit ────────────────────────────────────── */
  function renderFolders(md) {
    const t = tools(md)
    const { esc, d, code, dim } = t
    const c = d.census
    if (!c || !c.folders) throw new Error('the art data holds no folder map (it was made with --no-census)')
    const rows = []
    let top = null
    for (const f of c.folders) {
      const head = f.folder.split('/')[0]
      if (head !== top) {
        top = head
        const inTop = c.folders.filter((x) => x.folder.split('/')[0] === head)
        rows.push(t.groupRow(`${code(`/Game/${head}`)} <span class="wpn-group__note">${esc(`${count(inTop.reduce((sum, x) => sum + x.count, 0))} assets`)}</span>`, 4))
      }
      rows.push(`<tr><td class="cfg-key">${code(`/Game/${f.folder}`)}</td>${t.numCell(f.count)}${t.numCell(megabytes(f.bytes))}<td class="cfg-note">${t.more(f.classes, 5, ([cls, n]) => `${code(cls)} ${dim(count(n))}`)}</td></tr>`)
    }
    return t.table('', ['Folder', { num: 'Assets' }, { num: 'Size' }, 'Kinds of asset in it'], rows)
  }

  function renderMissing(md) {
    const t = tools(md)
    const rows = t.d.missing.map((pkg) => `<tr><td class="cfg-key">${t.asset(pkg)}</td></tr>`)
    return t.table('', ['Named, but not in the kit'], rows)
  }

  function renderSource(md) {
    const esc = md.utils.escapeHtml
    const d = load()
    return `<p class="cfg-aside">${esc(`The tables on this page are from the config files and the Zone Kit at game version ${d.game}.`)}</p>\n`
  }

  const BLOCKS = {
    sheet: renderSheet,
    roster: renderRoster,
    attachments: renderAttachments,
    masters: renderMasters,
    parameters: renderParameters,
    slots: renderSlots,
    sizes: renderSizes,
    pictures: renderPictures,
    census: renderCensus,
    master: renderMaster,
    items: renderItems,
    folders: renderFolders,
    missing: renderMissing,
    source: renderSource,
  }

  /** What a block gives the search index: asset names, never numbers. */
  function searchText(info, content, env) {
    const { kind, spec } = split(info)
    const d = load()
    if (kind === 'sheet') {
      const w = weaponArt(spec, env.label)
      const record = weapons ? weapons.record(spec) : null
      const materialList = materialsOf(d, w.models)
      const textureList = texturesOf(d, materialList)
      const blurb = content.split('\n').map((line) => line.trim()).filter(Boolean).join(' ')
      const parts = [`${w.sid}: ${record && record.name ? `${record.name}, ` : ''}models, materials and textures.`]
      parts.push(`Models ${w.models.map((m) => nameOf(m.mesh)).filter(Boolean).join(', ')}.`)
      if (materialList.length) parts.push(`Materials ${materialList.map(nameOf).join(', ')}.`)
      if (textureList.length) parts.push(`Textures ${textureList.map(nameOf).join(', ')}.`)
      const pictures = [w.icon, w.upgradeView, w.stat, ...w.layers.map((layer) => layer.icon)].filter(Boolean)
      if (pictures.length) parts.push(`Pictures ${pictures.map(nameOf).join(', ')}.`)
      return `${parts.join(' ')}${blurb ? ` ${blurb}` : ''}`
    }
    if (kind === 'attachments') {
      const types = attachTypes(spec, env.label)
      return Object.values(d.attachments).filter((a) => weapons.attachment(a.sid) && types.includes(weapons.attachment(a.sid).type)).map((a) => `${a.sid}: ${a.models.map((m) => nameOf(m.mesh)).filter(Boolean).join(', ')}.`).join(' ')
    }
    if (kind === 'masters') return Object.entries(d.materials).filter(([, m]) => m.cls === 'Material').map(([pkg]) => nameOf(pkg)).join(', ')
    if (kind === 'parameters') {
      const names = new Set()
      for (const m of Object.values(d.materials)) for (const [name] of [...m.textures, ...m.scalars, ...m.vectors, ...m.overrides]) names.add(name)
      return [...names].join(', ')
    }
    if (kind === 'census' && spec === 'classes' && d.census) return d.census.classes.map((entry) => entry.cls).join(', ')
    if (kind === 'census' && spec === 'groups' && d.census) return d.census.textureGroups.map((entry) => entry.group).join(', ')
    if (kind === 'census' && spec === 'parents' && d.census) return d.census.parents.map(([pkg]) => nameOf(pkg)).join(', ')
    if (kind === 'missing') return d.missing.map(nameOf).join(', ')
    if (kind === 'master') { const pkg = Object.keys(d.masterParameters || {}).find((x) => nameOf(x) === spec); return pkg ? d.masterParameters[pkg].map((x) => (x.description ? `${x.name}: ${x.description}.` : x.name)).join(' ') : '' }
    if (kind === 'items') return (d.itemModels || []).filter((item) => item.file === spec).map((item) => `${item.sid}: ${item.name || item.sid}.`).join(' ')
    if (kind === 'folders' && d.census && d.census.folders) return d.census.folders.map((f) => `/Game/${f.folder}`).join(', ')
    return ''
  }

  return {
    dataDir: path.dirname(dataFile),
    reset,
    resetDocs,
    handles: (info) => info.trim() === 'art' || info.trim().startsWith('art '),
    render(md, info, content, env) {
      const { kind, spec } = split(info)
      const block = BLOCKS[kind]
      if (!block) throw new Error(`${env.label}: "art ${kind}" is not an art block (${Object.keys(BLOCKS).join(', ')})`)
      return block(md, spec, content, env)
    },
    searchText,
    /** Where a weapon's art sheet is, for links from other sheets. */
    hrefOf,
    /** Weapons with a model of their own that no page gives an art sheet. */
    undocumented() {
      const d = load()
      const sheets = scanDocs().sheets
      return Object.keys(d.weapons).filter((sid) => weapons && weapons.record(sid) && weapons.record(sid).kind === 'base' && !sheets.has(sid))
    },
  }
}
