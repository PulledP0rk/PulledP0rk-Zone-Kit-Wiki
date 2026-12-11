/**
 * weapon-tables: the tables of the Weapons pages.
 *
 * A page does not type a weapon's numbers. It names the weapon, and the build
 * draws its sheet from data/weapon-data/weapons.json (made by
 * the tools that make the wiki's data, from the game's config files, with every
 * `refkey` and `refurl` followed). So a value on a Weapons page is what the
 * weapon ENDS UP with, wherever in its chain of templates it was written.
 *
 * A fenced block whose language is `weapons` is a directive:
 *
 *   ```weapons sheet <SID>          everything about one weapon: its entries,
 *   One line about it (optional).   item, behaviour, hit numbers for the player
 *   ```                             and NPCs, ammunition, parts, upgrades,
 *                                   variants, assets
 *   ```weapons roster <classes>     the weapons of those classes side by side
 *   ```weapons variants <kinds>     every variant of those kinds, and of what
 *   ```weapons attachments <types>  every part of those attach types
 *   ```weapons effects              every effect a weapon, part, upgrade or
 *                                   round names
 *   ```weapons ammo                 every round, by caliber
 *   ```weapons projectiles          what leaves the barrel
 *   ```weapons grenades | explosions | melee
 *
 * <classes>, <kinds> and <types> are comma lists, or `all`.
 *
 * Project rule: no regular expressions. Everything here is plain string logic.
 */
import fs from 'node:fs'
import path from 'node:path'
import { TABLE_OPEN, TABLE_CLOSE } from './config-tables.js'
import { slugify, plural, moreList, count } from './table-kit.js'

const DATA_FILE = ['data', 'weapon-data', 'weapons.json']

const CLASS_TITLE = {
  pistol: 'Pistol',
  smg: 'Submachine gun',
  rifle: 'Assault rifle',
  mg: 'Machine gun',
  shotgun: 'Shotgun',
  dmr: 'Marksman rifle',
  sniper: 'Sniper rifle',
  special: 'Special weapon',
  melee: 'Melee',
  other: 'Other',
}
const KIND_TITLE = {
  base: 'Weapon',
  guard: 'Guard copy',
  unique: 'Unique',
  named: 'Named variant',
  quest: 'Quest',
  cut: 'Cut',
  tutorial: 'Tutorial',
}
const VARIANT_KINDS = Object.keys(KIND_TITLE).filter((kind) => kind !== 'base')
const PART_ORDER = ['Barrel', 'Handguard', 'Body', 'PistolGrip', 'Stock', 'None']
const ROW_ORDER = { Top: 0, None: 1, Down: 2 }

/** Keys the game measures in centimetres: the table adds metres beside them. */
const CENTIMETRES = new Set([
  'EffectiveFireDistanceMin', 'EffectiveFireDistanceMax', 'FireDistanceDropOff', 'DistanceDropOffLength', 'BulletDropLength',
  'BulletDropHeight', 'FireDistanceRecoilMin', 'FireDistanceRecoilMax', 'FireDistanceDispersion', 'ProjectileSpawnOffset',
  'MaxFlyDistance', 'MinExplodeDistance', 'MaxSuppressionDistance', 'PenetrationTraceLenght', 'Radius', 'ImpulseRadius',
  'ConcussionRadius', 'ForceFeedbackRadius', 'OuterWoundingRadius', 'HitDetectionDistance', 'HitDetectionRadius',
])


/** `1.5`, `0.f`, `12`, `10%` -> a number, or null. */
function num(text) {
  if (text === undefined || text === null || text === '') return null
  let s = String(text).trim()
  if (s.endsWith('f') || s.endsWith('F')) s = s.slice(0, -1)
  if (s.endsWith('%')) s = s.slice(0, -1)
  if (s.endsWith('.')) s += '0'
  if (s === '') return null
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}
/** 30, 1.7, 0.25: at most two decimals, no trailing zeros. */
function tidy(n) {
  const fixed = n.toFixed(2)
  if (!fixed.includes('.')) return fixed
  let out = fixed
  while (out.endsWith('0')) out = out.slice(0, -1)
  return out.endsWith('.') ? out.slice(0, -1) : out
}
const member = (text) => (text.includes('::') ? text.slice(text.lastIndexOf('::') + 2) : text)
const fileName = (file) => file.slice(file.lastIndexOf('/') + 1)
const unitOf = (file) => (file.endsWith('.cfg') ? file.slice(0, -4) : file)

export const weaponAnchor = (sid) => `wpn-${slugify(sid)}`
const attachAnchor = (sid) => `att-${slugify(sid)}`
const effectAnchor = (sid) => `fx-${slugify(sid)}`

export function createWeaponTables({ root, contentDir, contentName, config }) {
  const dataFile = path.join(root, ...DATA_FILE)
  let data = null
  let docs = null
  /** The animation tables, set once both exist: a sheet links to its rig. */
  let animation = null
  /** The art tables, set the same way: a sheet links to the weapon's art. */
  let art = null

  function load() {
    if (data) return data
    if (!fs.existsSync(dataFile)) {
      throw new Error('data/weapon-data/weapons.json is missing: it is generated from the game files, and the repository carries it')
    }
    data = JSON.parse(fs.readFileSync(dataFile, 'utf8'))
    return data
  }

  /* Which page holds which sheet and which catalogue: read from every page,
     so a table on one page can link to a row on another. */
  function scanDocs() {
    if (docs) return docs
    docs = { sheets: new Map(), attachTypes: new Map(), effects: '', ammo: '', projectiles: '', explosions: '' }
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
        if (!line.startsWith('```weapons ')) continue
        const words = line.slice('```weapons '.length).trim()
        const space = words.indexOf(' ')
        const kind = space === -1 ? words : words.slice(0, space)
        const spec = space === -1 ? '' : words.slice(space + 1).trim()
        if (kind === 'sheet') {
          if (docs.sheets.has(spec)) throw new Error(`${label}: the weapon "${spec}" already has a sheet on ${docs.sheets.get(spec)}`)
          docs.sheets.set(spec, page)
        } else if (kind === 'attachments') {
          for (const type of attachTypes(spec, label)) {
            if (docs.attachTypes.has(type)) throw new Error(`${label}: attachments of type "${type}" are already listed on ${docs.attachTypes.get(type)}`)
            docs.attachTypes.set(type, page)
          }
        } else if ((kind === 'effects' || kind === 'ammo' || kind === 'projectiles' || kind === 'explosions') && docs[kind] === '') docs[kind] = page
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

  /* ── Specs ─────────────────────────────────────────────────────────────── */
  function listOf(spec, known, what, label) {
    const wanted = spec.split(',').map((part) => part.trim()).filter((part) => part !== '')
    if (wanted.length === 0) throw new Error(`${label}: a "weapons ${what}" block needs a list, or "all"`)
    if (wanted.length === 1 && wanted[0] === 'all') return known
    for (const want of wanted) {
      if (!known.includes(want)) throw new Error(`${label}: "${want}" is not one of ${known.join(', ')}`)
    }
    return wanted
  }
  function attachTypes(spec, label) {
    const d = load()
    const known = []
    for (const sid of d.attachOrder) if (!known.includes(d.attachments[sid].type)) known.push(d.attachments[sid].type)
    return listOf(spec, known, 'attachments', label)
  }
  function weapon(sid, label) {
    const found = load().weapons[sid]
    if (!found) throw new Error(`${label}: there is no weapon "${sid}". List them with "node tools/weapon-data/show.mjs"`)
    return found
  }

  /* ── Small renderers ───────────────────────────────────────────────────── */
  const get = (rows, key) => {
    const row = rows.find((r) => r[0] === key)
    return row ? row[1] : ''
  }
  function fromSetup(w, key) {
    for (const group of w.setup) {
      const value = get(group.rows, key)
      if (value !== '') return value
    }
    return ''
  }
  /** The capacity of the magazine a new weapon comes with, else `MaxAmmo`. */
  function capacity(w) {
    const d = load()
    for (const part of w.preinstalled) {
      const a = d.attachments[part.sid]
      if (a && a.magazine && num(a.magazine.maxAmmo)) return a.magazine.maxAmmo
    }
    return fromSetup(w, 'MaxAmmo')
  }
  const rpm = (interval) => {
    const n = num(interval)
    return n && n > 0 ? Math.round(60 / n) : null
  }

  /** The words beside a raw value that say what it comes to. */
  function gloss(key, value) {
    const n = num(value)
    if (n === null) return ''
    const last = key.slice(key.lastIndexOf('.') + 1)
    if (last === 'FireInterval' || last === 'RecoilInterval') return n > 0 ? `${Math.round(60 / n)} a minute` : ''
    if (last === 'Speed') return `${tidy(n / 100)} m/s`
    if (CENTIMETRES.has(last) && n !== 0) return `${tidy(n / 100)} m`
    return ''
  }

  function tools(md) {
    const esc = md.utils.escapeHtml
    const d = load()
    const code = (text, cls) => `<code${cls ? ` class="${cls}"` : ''}>${esc(text)}</code>`
    const dim = (text) => `<span class="cfg-unused">${esc(text)}</span>`
    /** Words worked out from a value, kept on one line beside it. */
    const worked = (text) => `<span class="cfg-unused wpn-gloss">${esc(text)}</span>`
    /** An English name on a line of its own, above the game's name for the thing. */
    const named = (name, html) => `${name ? `<span class="wpn-name">${esc(name)}</span>` : ''}${html}`
    /** An asset path, which may break after a slash and nowhere else. */
    const pathCode = (text) => `<code class="wpn-path">${text.split('/').map(esc).join('/<wbr>')}</code>`
    const value = (key, text) => {
      if (text === '' || text === undefined) return dim('not set')
      const words = gloss(key, text)
      return `${code(text)}${words ? ` ${worked(words)}` : ''}`
    }
    /** A weapon by SID, linked to its sheet (or to its row on its base's sheet). */
    const weaponLink = (sid, withName) => {
      const w = d.weapons[sid]
      const pages = scanDocs().sheets
      let href = ''
      if (pages.has(sid)) href = `${pages.get(sid)}#${weaponAnchor(sid)}`
      else if (w && pages.has(w.base)) href = `${pages.get(w.base)}#${weaponAnchor(sid)}`
      const shown = code(sid)
      const linked = href ? `<a href="${esc(href)}">${shown}</a>` : shown
      return withName && w ? named(w.name, linked) : linked
    }
    const attachLink = (sid) => {
      const a = d.attachments[sid]
      const page = a ? scanDocs().attachTypes.get(a.type) : undefined
      const shown = code(sid)
      return page ? `<a href="${esc(page)}#${attachAnchor(sid)}">${shown}</a>` : shown
    }
    const effectText = (sid) => {
      const e = d.effects[sid]
      if (!e || e.missing) return ''
      const range = e.min === e.max || e.max === '' ? e.min : `${e.min} to ${e.max}`
      return `${e.type}${range ? ` ${range}` : ''}`
    }
    const effectLink = (sid) => {
      const page = scanDocs().effects
      const shown = code(sid)
      const linked = page ? `<a href="${esc(page)}#${effectAnchor(sid)}">${shown}</a>` : shown
      const words = effectText(sid)
      return `${linked}${words ? ` ${worked(words)}` : ''}`
    }
    const fileLink = (file) => {
      const where = config ? config.where(unitOf(file)) : null
      const shown = code(fileName(file))
      return where ? `<a href="${esc(where.page)}#${esc(where.anchor)}">${shown}</a>` : shown
    }
    const lines = (parts) => parts.filter((part) => part !== '').join('<br>')
    const table = (caption, head, rows, cls) => {
      let html = `${TABLE_OPEN}<table class="cfg-keys wpn-table${cls ? ` ${cls}` : ''}">`
      if (caption) html += `<caption>${caption}</caption>`
      // A heading is a word (`'Weight'`), a number column (`{ num }`), or a
      // number column headed by a key of the file (`{ num, key }`), which keeps
      // the key's own spelling instead of the small capitals.
      html += `<thead><tr>${head.map((h) => (typeof h === 'string' ? `<th>${esc(h)}</th>` : `<th class="cfg-num${h.key ? ' wpn-sid' : ''}">${esc(h.num)}</th>`)).join('')}</tr></thead><tbody>\n`
      return `${html}${rows.join('\n')}</tbody></table>${TABLE_CLOSE}\n`
    }
    const groupRow = (title, span) => `<tr class="wpn-group"><th colspan="${span}" scope="colgroup">${esc(title)}</th></tr>`
    const keyRow = (key, cells, depth) => `<tr${depth ? ` class="cfg-d${depth}"` : ''}><td class="cfg-key">${code(key)}</td>${cells.map((cell) => `<td class="cfg-values">${cell}</td>`).join('')}</tr>`
    /** A value exactly as the file writes it; a long asset reference may break at a slash. */
    const raw = (text) => (text === '' ? dim('blank') : text.includes('/') ? pathCode(text) : code(text))
    /** A config file, linked to the page that documents it. */
    const configLink = (file) => {
      const exact = file.endsWith('.cfg') ? file.slice(0, -4) : file
      const family = `${file.split('/')[0]}/*`
      const where = config ? config.where(exact) || config.where(family) : null
      const shown = code(file)
      return where ? `<a href="${esc(where.page)}#${esc(where.anchor)}">${shown}</a>` : shown
    }
    /**
     * Every place the other config files name an item, one row per file:
     * the entry, the key inside it, and the plain values beside the name in
     * the same block (a loot line's chance and count, a stash's state).
     */
    const mentionRows = (sid) => {
      const list = d.mentions && d.mentions[sid] ? d.mentions[sid] : []
      const byFile = new Map()
      for (const m of list) {
        if (!byFile.has(m.file)) byFile.set(m.file, [])
        byFile.get(m.file).push(m)
      }
      return [...byFile.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])).map(([file, found]) => {
        const where = found.map((m) => `${code(m.entry)} ${dim('at')} ${code(m.key)}${m.beside.length ? ` ${dim('beside')} ${m.beside.map(([key, value]) => `${code(key)} ${code(value, 'cfg-unused')}`).join(', ')}` : ''}`)
        return `<tr><td class="cfg-key">${configLink(file)}</td><td class="cfg-num">${count(found.length)}</td><td class="cfg-note">${moreList(where, 4, '<br>')}</td></tr>`
      })
    }
    /** An item's mentions in one cell: how many, then each one on a line. */
    const mentionCell = (sid) => {
      const list = d.mentions && d.mentions[sid] ? d.mentions[sid] : []
      if (!list.length) return dim('none')
      const files = new Set(list.map((m) => m.file))
      const lines = list.map((m) => `${configLink(m.file)} ${code(m.entry)}${m.beside.length ? ` ${dim('beside')} ${m.beside.map(([key, value]) => `${code(key)} ${code(value, 'cfg-unused')}`).join(', ')}` : ''}`)
      return `${esc(`${plural(list.length, 'time')} in ${plural(files.size, 'file')}`)}<details class="more"><summary><span class="more__closed">list them</span><span class="more__open">hide the list</span></summary><span class="more__rest">${lines.join('<br>')}</span></details>`
    }
    /** A table behind a disclosure: the complete listing under a curated one. */
    const every = (label, rows, head) => `<details class="wpn-every"><summary>${esc(label)} <span class="cfg-unused">${esc(plural(rows.length, 'row'))}</span> <span class="more__closed cfg-unused">show</span><span class="more__open cfg-unused">hide</span></summary>${table('', head, rows)}</details>\n`
    return { esc, d, code, dim, worked, named, pathCode, value, weaponLink, attachLink, effectLink, effectText, fileLink, lines, table, groupRow, keyRow, raw, configLink, mentionRows, mentionCell, every }
  }

  /* ── One weapon ────────────────────────────────────────────────────────── */
  function renderSheet(md, spec, content, env) {
    const t = tools(md)
    const { esc, d, code, dim, value } = t
    const w = weapon(spec, env.label)
    const blurb = content.split('\n').map((line) => line.trim()).filter((line) => line !== '').join(' ')

    /* What it is, and where its five entries live. */
    const facts = [CLASS_TITLE[w.class] || w.class, KIND_TITLE[w.kind] || w.kind]
    const caliber = member(fromSetup(w, 'AmmoCaliber'))
    if (caliber) facts.push(caliber)
    if (w.variants.length) facts.push(plural(w.variants.length, 'variant'))
    let html = `<div class="cfg-file wpn-head" id="${esc(weaponAnchor(w.sid))}">`
    html += `<p class="cfg-file__path">${esc(w.sid)}</p>`
    html += `<p class="cfg-file__facts">${facts.map((fact) => `<span>${esc(fact)}</span>`).join('')}</p>`
    if (blurb) html += `<p class="cfg-file__blurb">${md.renderInline(blurb)}</p>`
    const layers = [
      ['Name in game', w.name ? esc(w.name) : dim('none in the base game text')],
      ['Item', w.entries.item],
      ['Behaviour', w.entries.setup],
      ['Player attributes', w.entries.playerAttributes],
      ['Player settings', w.entries.playerSettings],
      ['NPC attributes', w.entries.npcAttributes],
      ['NPC settings', w.entries.npcSettings],
    ]
    if (w.base !== w.sid) layers.splice(1, 0, ['Version of', t.weaponLink(w.base, true)])
    const rig = animation ? animation.rigOf(w.sid) : null
    if (rig) layers.push(['Rig and clips', rig.href ? `<a href="${esc(rig.href)}">${code(rig.name)}</a>` : code(rig.name)])
    const artHref = art ? art.hrefOf(w.sid) : ''
    if (artHref) layers.push(['Models and materials', `<a href="${esc(artHref)}">${esc('Its art sheet')}</a>`])
    html += '<dl class="cfg-file__links">'
    for (const [term, entry] of layers) {
      let text = ''
      if (typeof entry === 'string') text = entry
      else if (!entry) text = dim('none')
      else text = `${code(entry.sid)} in ${t.fileLink(entry.file)}${entry.inherits ? `, inherits ${code(entry.inherits)}` : ''}`
      html += `<div><dt>${esc(term)}</dt><dd>${text}</dd></div>`
    }
    html += '</dl></div>\n'

    /* Item. */
    const itemRows = w.item.map(([key, text]) => t.keyRow(key, [value(key, text)]))
    if (w.itemEffects.length) itemRows.push(t.keyRow('EffectPrototypeSIDs', [t.lines(w.itemEffects.map(t.effectLink))]))
    if (w.preinstalledUpgrades.length) itemRows.push(t.keyRow('PreinstalledUpgrades', [t.lines(w.preinstalledUpgrades.map((sid) => code(sid)))]))
    html += t.table('The item', ['Key', 'Value'], itemRows)

    /* Behaviour, in the groups of the Config Data page. */
    const setupRows = []
    for (const group of w.setup) {
      const rows = group.rows.map(([key, text]) => t.keyRow(key, [value(key, text)]))
      if (group.title === 'Firing') {
        if (w.fireTypes.length) rows.splice(1, 0, t.keyRow('FireTypes', [w.fireTypes.map((type) => code(type)).join(', ')]))
      }
      if (group.title === 'Jamming and heat' && w.jamParams.length) {
        rows.push(t.keyRow('WeaponJamParams', [t.lines(w.jamParams.map((jam, at) => `${dim(`[${at}]`)} ${code(`JamChanceCoef ${jam.coef}`)} ${code(`FullJamTime ${jam.time}`)}`))]))
      }
      if (group.title === 'Reloading and ammunition' && w.reloadTypes.length) {
        rows.push(t.keyRow('ReloadTypes', [w.reloadTypes.map((type) => code(type)).join(', ')]))
      }
      if (group.title === 'Aiming and handling') {
        const effects = [...w.aimingEffects.all.map((sid) => t.effectLink(sid)), ...w.aimingEffects.player.map((sid) => `${t.effectLink(sid)} ${dim('player only')}`)]
        if (effects.length) rows.push(t.keyRow('AimingEffects', [t.lines(effects)]))
      }
      for (const block of w.setupBlocks) {
        if (block.title !== group.title || block.rows.length === 0) continue
        rows.push(t.keyRow(block.path, ['']))
        for (const [key, text] of block.rows) rows.push(t.keyRow(key, [value(key, text)], 1))
      }
      if (rows.length === 0) continue
      setupRows.push(t.groupRow(group.title, 2), ...rows)
    }
    if (setupRows.length) html += t.table('Behaviour', ['Key', 'Value'], setupRows)

    /* What a hit does: the player's numbers beside an NPC's. */
    const keys = []
    for (const [key] of w.player) keys.push(key)
    for (const [key] of w.npc) if (!keys.includes(key)) keys.push(key)
    if (keys.length) {
      const hitRows = keys.map((key) => {
        const mine = get(w.player, key)
        const theirs = get(w.npc, key)
        const same = mine === theirs || (num(mine) !== null && num(mine) === num(theirs) && mine.endsWith('%') === theirs.endsWith('%'))
        const words = gloss(key, theirs)
        const npcCell = theirs === '' ? dim('not set') : same ? `${code(theirs, 'cfg-unused')}` : `${code(theirs)}${words ? ` ${t.worked(words)}` : ''}`
        return t.keyRow(key, [value(key, mine), npcCell])
      })
      html += t.table('A hit, for the player and for an NPC', ['Key', 'Player', 'NPC'], hitRows)
    }

    /* How each kind of NPC fires it. */
    if (w.ranks.length) {
      const burst = (range) => {
        if (!range) return dim('not set')
        const shots = `${range.shots[0]} to ${range.shots[1]} shots`
        const free = range.free[0] !== '' && (range.free[0] !== '0' || range.free[1] !== '0') ? `, ${range.free[0]} to ${range.free[1]} without spread` : ''
        const delay = range.delay[0] !== '' ? `, pause ${range.delay[0]} to ${range.delay[1]} s` : ''
        return esc(`${shots}${free}${delay}`)
      }
      const rankRows = w.ranks.map((rank) => {
        const from = num(rank.distance[0])
        const to = num(rank.distance[1])
        const distance = from !== null && to !== null ? `${code(`${rank.distance[0]} to ${rank.distance[1]}`)} ${t.worked(`${tidy(from / 100)} to ${tidy(to / 100)} m`)}` : dim('not set')
        return `<tr><td class="cfg-key">${code(rank.rank)}</td><td>${distance}</td><td>${burst(rank.long)}</td><td>${burst(rank.medium)}</td><td>${burst(rank.short)}</td><td>${rank.settings ? code(rank.settings) : dim('not set')}</td></tr>`
      })
      html += t.table('How each kind of NPC fires it', ['Kind of NPC', 'Fires from', 'Long range', 'Medium range', 'Short range', 'Settings entry'], rankRows)
    }

    /* The combat actions a holder of this weapon favours. */
    if (w.combat && w.combat.length) {
      const combatRows = w.combat.map((row) => `<tr><td class="cfg-key">${code(row.tag)}</td><td class="cfg-num">${row.player ? esc(row.player) : dim('-')}</td><td class="cfg-num">${row.npc ? esc(row.npc) : dim('-')}</td></tr>`)
      html += t.table(`${code('CombatSynchronizationScore')}: the combat actions it favours`, ['Action', { num: 'Player settings' }, { num: 'NPC settings' }], combatRows)
    }

    /* Ammunition. */
    if (w.ammo.length) {
      const ammoRows = w.ammo.map((slot) => {
        const rounds = Object.values(d.ammo).filter((a) => a.caliber === caliber && a.type === slot.type)
        const projectile = d.projectiles[slot.projectile]
        const speed = projectile ? get(projectile.values, 'Speed') : ''
        return `<tr><td class="cfg-key">${code(slot.type)}</td><td>${rounds.length ? rounds.map((a) => t.named(a.name, code(a.sid))).join('') : dim('no round of this type in this caliber')}</td><td>${code(slot.projectile)}</td><td>${speed ? value('Speed', speed) : dim('not set')}</td></tr>`
      })
      html += t.table(`Ammunition: caliber ${esc(caliber)}`, ['Round type', 'Rounds', 'Projectile', 'Speed'], ammoRows)
    }

    /* Reload time by magazine. */
    if (w.reloadPerMagazine && w.reloadPerMagazine.length) {
      const keys = []
      for (const row of w.reloadPerMagazine) for (const [key] of row.values) if (!keys.includes(key)) keys.push(key)
      const reloadRows = w.reloadPerMagazine.map((row) => `<tr><td class="cfg-key">${t.attachLink(row.sid)}</td>${keys.map((key) => {
        const found = row.values.find((v) => v[0] === key)
        return `<td class="cfg-num">${found ? esc(found[1]) : dim('-')}</td>`
      }).join('')}</tr>`)
      html += t.table(`${code('WeaponReloadTimePerAttachment')}: reload time by magazine`, ['Magazine', ...keys.map((key) => ({ num: key, key: true }))], reloadRows)
    }

    /* Parts. */
    if (w.attachments.length) {
      const partRows = w.attachments.map((part) => {
        const a = d.attachments[part.sid]
        const fitted = w.preinstalled.find((p) => p.sid === part.sid)
        const notes = []
        if (fitted) notes.push(esc(`Fitted on a new weapon${fitted.hidden === 'true' ? ', hidden in the inventory' : ''}.`))
        if (part.requires.length) notes.push(`Needs ${part.requires.map((sid) => code(sid)).join(', ')}.`)
        if (part.blocks.length) notes.push(`Blocked by ${part.blocks.map((sid) => code(sid)).join(', ')}.`)
        if (part.muzzle) notes.push(`Muzzle moves to ${code(part.muzzle)}.`)
        if (part.mesh) notes.push(`Own model ${code(part.mesh)}.`)
        if (part.additionalMeshes.length) notes.push(`Also shows ${part.additionalMeshes.map((m) => `${code(m.mesh)}${m.socket ? ` on ${code(m.socket)}` : ''}`).join(', ')}.`)
        return `<tr><td class="cfg-key">${t.named(a ? a.name : '', t.attachLink(part.sid))}</td><td>${a ? code(a.type) : dim('not in the file')}</td><td>${a && a.slot ? code(a.slot) : ''}</td><td>${part.socket ? code(part.socket) : ''}</td><td class="cfg-note">${notes.join(' ')}</td></tr>`
      })
      for (const fitted of w.preinstalled) {
        if (w.attachments.some((part) => part.sid === fitted.sid)) continue
        const a = d.attachments[fitted.sid]
        partRows.push(`<tr><td class="cfg-key">${t.named(a ? a.name : '', t.attachLink(fitted.sid))}</td><td>${a ? code(a.type) : dim('not in the file')}</td><td>${a && a.slot ? code(a.slot) : ''}</td><td></td><td class="cfg-note">${esc('Fitted on a new weapon, but not in its list of compatible parts.')}</td></tr>`)
      }
      html += t.table(`Parts it accepts (${w.attachments.length})`, ['Part', 'Type', 'Slot', 'Socket', 'On this weapon'], partRows)
    }

    /* Upgrades. */
    if (w.upgrades.length) {
      const nodes = w.upgrades.map((sid) => d.upgrades[sid]).filter((u) => u && !u.missing)
      nodes.sort((a, b) => {
        const part = PART_ORDER.indexOf(a.part) - PART_ORDER.indexOf(b.part)
        if (part !== 0) return part
        if (a.module !== b.module) return a.module ? 1 : -1
        const column = (num(a.column) || 0) - (num(b.column) || 0)
        if (column !== 0) return column
        return (ROW_ORDER[a.row] ?? 1) - (ROW_ORDER[b.row] ?? 1)
      })
      const upgradeRows = nodes.map((u) => {
        const gates = []
        if (u.requires.length) gates.push(`Requires ${u.requires.map((sid) => code(sid)).join(', ')}.`)
        if (u.blocks.length) gates.push(`Blocked by ${u.blocks.map((sid) => code(sid)).join(', ')}.`)
        if (u.swaps.length) gates.push(`Interchangeable with ${u.swaps.map((sid) => code(sid)).join(', ')}.`)
        if (u.requiredItems.length) gates.push(`Needs the item ${u.requiredItems.map((sid) => code(sid)).join(', ')}.`)
        if (u.hiddenWithoutItem) gates.push(esc('Hidden without the item.'))
        for (const g of u.requiredGlobals || []) gates.push(`Needs the global variable ${code(g.variable)} at ${code(g.value)}.`)
        for (const g of u.blockingGlobals || []) gates.push(`Blocked while the global variable ${code(g.variable)} is ${code(g.value)}.`)
        if (u.skills && u.skills.length) gates.push(`Skills ${u.skills.map((s) => code(s)).join(', ')}.`)
        const upgradeCell = `${t.named(u.name, code(u.sid))}${u.hint ? `<span class="art-folder cfg-unused">${esc(u.hint)}</span>` : ''}`
        const place = `${code(`${u.column} ${u.row}`)}${u.lines && u.lines.length ? `<span class="art-folder">${dim('lines')} ${u.lines.map((line) => code(line)).join(', ')}</span>` : ''}`
        const pictures = t.lines([u.image ? `${dim('card')} ${code(u.image.slice(u.image.lastIndexOf('/') + 1))}` : '', u.icon ? `${dim('symbol')} ${code(u.icon.slice(u.icon.lastIndexOf('/') + 1))}` : ''])
        const money = t.lines([code(u.cost), u.discount ? `${dim('discount')} ${code(u.discount)}` : '', u.repair ? `${dim('repair')} ${code(u.repair)}` : ''])
        return `<tr><td>${code(u.part)}</td><td>${esc(u.module ? 'Module' : 'Upgrade')}</td><td class="cfg-key">${upgradeCell}</td><td>${place}</td><td>${t.lines(u.effects.map(t.effectLink))}</td><td>${t.lines(u.grants.map(t.attachLink))}</td><td class="cfg-note">${gates.join(' ')}</td><td>${pictures}</td><td class="cfg-num">${money}</td></tr>`
      })
      const missing = w.upgrades.filter((sid) => !d.upgrades[sid] || d.upgrades[sid].missing)
      for (const sid of missing) upgradeRows.push(`<tr><td></td><td></td><td class="cfg-key">${code(sid)}</td><td colspan="6" class="cfg-note">${esc('Named by the weapon, but not in UpgradePrototypes.cfg.')}</td></tr>`)
      html += t.table(`Upgrades (${w.upgrades.length})`, ['Part', 'Kind', 'Upgrade and its description', 'Place', 'Effects', 'Gives the part', 'Conditions', 'Pictures', { num: 'Cost' }], upgradeRows)
    }

    /* Where its upgrade screen puts the dots. */
    if (w.sections && w.sections.length) {
      const sectionRows = w.sections.map((s) => `<tr><td class="cfg-key">${code(s.part)}</td><td>${esc(s.enabled)}</td><td class="cfg-num">${esc(s.left)}</td><td class="cfg-num">${esc(s.top)}</td><td class="cfg-num">${esc(s.right)}</td><td class="cfg-num">${esc(s.bottom)}</td><td>${code(s.modules)}</td><td>${code(s.upgrades)}</td></tr>`)
      html += t.table(`${code('SectionSettings')}: the upgrade screen layout`, ['Part', 'SectionIsEnabled', { num: 'LeftPosition', key: true }, { num: 'TopPosition', key: true }, { num: 'RightPoition', key: true }, { num: 'BottomPosition', key: true }, 'ModuleLineDirection', 'UpgradeLineDirection'], sectionRows)
    }

    /* What this weapon changes against its base, when it is a variant. */
    if (w.changes) html += changesTable(t, `What it changes against ${w.base}`, [w])

    /* Its own variants. */
    if (w.variants.length) html += changesTable(t, `Variants (${w.variants.length})`, w.variants.map((sid) => d.weapons[sid]), true)

    /* Models, animation, sound. */
    const assetRows = w.assets.map(([what, key, entry, asset]) => `<tr><td>${esc(what)}</td><td class="cfg-key">${code(key)}</td><td class="cfg-values">${entry ? `${code(entry)}${asset ? '<br>' : ''}` : ''}${asset ? t.pathCode(asset) : ''}</td></tr>`)
    for (const [key, text] of [...w.sockets, ...w.magazineSockets]) assetRows.push(`<tr><td>${esc('Socket')}</td><td class="cfg-key">${code(key)}</td><td class="cfg-values">${code(text)}</td></tr>`)
    for (const flash of w.muzzle) {
      const parts = []
      if (flash.flash) parts.push(`${dim('flash')} ${t.pathCode(flash.flash)}`)
      if (flash.smoke) parts.push(`${dim(`after firing, from heat ${flash.smokeHeat}`)} ${t.pathCode(flash.smoke)}`)
      if (parts.length === 0) parts.push(dim('no effect of its own'))
      assetRows.push(`<tr><td>${esc('Muzzle effects, player')}</td><td class="cfg-key">${code(flash.group || 'ParticlesBasedOnHeating')}</td><td class="cfg-values">${t.lines(parts)}</td></tr>`)
    }
    for (const flash of w.npcMuzzle || []) {
      const parts = []
      if (flash.flash) parts.push(`${dim(`flash on ${flash.socket || 'its socket'}`)} ${t.pathCode(flash.flash)}`)
      if (flash.smoke) parts.push(`${dim(`after firing, from heat ${flash.smokeHeat}`)} ${t.pathCode(flash.smoke)}`)
      if (parts.length === 0) parts.push(dim('no effect of its own'))
      assetRows.push(`<tr><td>${esc('Muzzle effects, NPC')}</td><td class="cfg-key">${code(flash.group || 'ParticlesBasedOnHeating')}</td><td class="cfg-values">${t.lines(parts)}</td></tr>`)
    }
    for (const part of w.parts) {
      assetRows.push(`<tr><td>${esc('Moving part')}</td><td class="cfg-key">${part.socket ? code(part.socket) : ''}</td><td class="cfg-values">${t.pathCode(part.mesh)}${part.materials ? ` ${dim(`${plural(part.materials, 'material')} replaced`)}` : ''}</td></tr>`)
    }
    if (assetRows.length) html += t.table('Models, animation and sound', ['What', 'Key or bone', 'Entry and asset'], assetRows)

    /* Where the other config files name it, and its variants. */
    const named = [w.sid, ...w.variants]
    const mentionRows = []
    for (const sid of named) {
      const rows = t.mentionRows(sid)
      if (rows.length === 0) continue
      if (named.length > 1) mentionRows.push(t.groupRow(`${sid}${d.weapons[sid] && d.weapons[sid].name ? ` (${d.weapons[sid].name})` : ''}`, 3))
      mentionRows.push(...rows)
    }
    if (mentionRows.length) {
      const total = named.reduce((sum, sid) => sum + ((d.mentions && d.mentions[sid]) || []).length, 0)
      html += t.table(`Where the other config files name it (${count(total)})`, ['File', { num: 'Times' }, 'Entry, key and the values beside it'], mentionRows)
    }

    /* Every key of each of its five entries, as the game ends up with it. */
    if (w.full) {
      for (const [layer, rows] of Object.entries(w.full)) {
        if (!rows.length) continue
        html += t.every(`Every key of its ${layer.toLowerCase()} entry`, rows.map(([key, text]) => `<tr><td class="cfg-key">${code(key)}</td><td class="cfg-values">${t.raw(text)}</td></tr>`), ['Key, as the file writes it', 'Value it ends up with'])
      }
    }
    return html
  }

  /** A table of variants and what each ends up with that its base does not. */
  function changesTable(t, caption, variants, withIds) {
    const { esc, code, dim } = t
    const pages = scanDocs().sheets
    const rows = variants.map((v) => {
      const changes = (v.changes || []).map((change) => {
        if (change.added || change.removed) {
          const parts = []
          if (change.added.length) parts.push(`adds ${change.added.map((sid) => code(sid)).join(', ')}`)
          if (change.removed.length) parts.push(`drops ${change.removed.map((sid) => code(sid)).join(', ')}`)
          return `<li>${dim(change.layer)} ${code(change.key)} ${parts.join('; ')}</li>`
        }
        const show = (text, cls) => (text.startsWith('/') ? `<code class="wpn-path${cls ? ` ${cls}` : ''}">${text.split('/').map(esc).join('/<wbr>')}</code>` : code(text, cls))
        const from = change.from === '' ? dim('not set') : show(change.from, 'cfg-unused')
        const to = change.to === '' ? dim('not set') : show(change.to, '')
        return `<li>${dim(change.layer)} ${code(change.key)} ${from} ${dim('becomes')} ${to}</li>`
      })
      const id = withIds && !pages.has(v.sid) ? ` id="${esc(weaponAnchor(v.sid))}"` : ''
      const what = changes.length ? `<ul class="wpn-changes">${changes.join('')}</ul>` : dim('Nothing: it ends up with the same values.')
      return `<tr${id}><td class="cfg-key">${t.named(v.name, withIds && pages.has(v.sid) ? t.weaponLink(v.sid) : code(v.sid))}</td><td>${esc(KIND_TITLE[v.kind] || v.kind)}</td><td class="cfg-note">${what}</td></tr>`
    })
    return t.table(esc(caption), ['Variant', 'Kind', 'What it ends up with that differs'], rows)
  }

  /* ── Weapons side by side ──────────────────────────────────────────────── */
  function renderRoster(md, spec, _content, env) {
    const t = tools(md)
    const { esc, d, code, dim } = t
    const classes = listOf(spec, Object.keys(CLASS_TITLE), 'roster', env.label)
    const list = d.order.map((sid) => d.weapons[sid]).filter((w) => w.kind === 'base' && classes.includes(w.class))
    if (list.length === 0) throw new Error(`${env.label}: "weapons roster ${spec}" lists no weapon`)
    const many = classes.length > 1
    const cell = (text) => (text === '' ? `<td class="cfg-num">${dim('-')}</td>` : `<td class="cfg-num">${esc(text)}</td>`)
    const rows = list.map((w) => {
      const interval = fromSetup(w, 'FireInterval')
      const rate = rpm(interval)
      const range = num(get(w.player, 'EffectiveFireDistanceMax'))
      let html = `<tr><td class="cfg-key">${t.weaponLink(w.sid, true)}</td>`
      if (many) html += `<td>${esc(CLASS_TITLE[w.class])}</td>`
      html += `<td>${code(member(fromSetup(w, 'AmmoCaliber')))}</td>`
      html += cell(capacity(w))
      html += `<td>${w.fireTypes.map((type) => esc(type)).join(', ')}</td>`
      html += cell(rate === null ? '' : String(rate))
      html += cell(get(w.player, 'BaseDamage')) + cell(get(w.npc, 'BaseDamage')) + cell(get(w.player, 'ArmorPiercing'))
      html += cell(range === null ? '' : `${tidy(range / 100)} m`)
      html += cell(get(w.item, 'Weight')) + cell(get(w.item, 'Cost')) + cell(get(w.item, 'BaseDurability'))
      html += cell(String(w.attachments.length)) + cell(String(w.upgrades.length)) + cell(String(w.variants.length))
      return `${html}</tr>`
    })
    const head = ['Weapon']
    if (many) head.push('Class')
    head.push('Caliber', { num: 'Magazine' }, 'Fire modes', { num: 'Shots a minute' }, { num: 'Damage' }, { num: 'NPC damage' }, { num: 'Piercing' }, { num: 'Range' }, { num: 'Weight' }, { num: 'Cost' }, { num: 'Durability' }, { num: 'Parts' }, { num: 'Upgrades' }, { num: 'Variants' })
    return t.table('', head, rows, 'cfg-compare')
  }

  function renderVariants(md, spec, _content, env) {
    const t = tools(md)
    const { esc, d, dim } = t
    const kinds = listOf(spec, VARIANT_KINDS, 'variants', env.label)
    const list = d.order.map((sid) => d.weapons[sid]).filter((w) => kinds.includes(w.kind))
    if (list.length === 0) throw new Error(`${env.label}: "weapons variants ${spec}" lists no weapon`)
    const rows = list.map((w) => {
      const count = (w.changes || []).length
      const dmg = (rows) => get(rows, 'BaseDamage')
      const base = d.weapons[w.base]
      const damage = dmg(w.player) === dmg(base.player) && dmg(w.npc) === dmg(base.npc) ? dim('as its base') : esc(`${dmg(w.player)} player, ${dmg(w.npc)} NPC`)
      return `<tr><td class="cfg-key">${t.weaponLink(w.sid, true)}</td>${kinds.length > 1 ? `<td>${esc(KIND_TITLE[w.kind])}</td>` : ''}<td>${t.weaponLink(w.base, true)}</td><td>${damage}</td><td class="cfg-num">${count}</td></tr>`
    })
    const head = ['Variant']
    if (kinds.length > 1) head.push('Kind')
    head.push('Version of', 'Damage', { num: 'Values changed' })
    return t.table('', head, rows)
  }

  /* ── Parts ─────────────────────────────────────────────────────────────── */
  function renderAttachments(md, spec, _content, env) {
    const t = tools(md)
    const { esc, d, code, dim } = t
    const types = attachTypes(spec, env.label)
    const list = d.attachOrder.map((sid) => d.attachments[sid]).filter((a) => types.includes(a.type))
    const many = types.length > 1
    const rows = list.map((a) => {
      const facts = []
      if (a.magazine) facts.push(`${code(`MaxAmmo ${a.magazine.maxAmmo}`)}${a.magazine.twin === 'true' ? ` ${dim('twin magazine')}` : ''}`)
      if (a.scope && a.scope.zoom.length) facts.push(`${dim('zoom')} ${a.scope.zoom.map((z) => code(z)).join(', ')}`)
      if (a.scope && a.scope.cutoutRadius) facts.push(`${dim('cutout radius')} ${code(a.scope.cutoutRadius)}`)
      if (a.canHoldBreath === 'true') facts.push(dim('can hold breath'))
      if (a.fires) facts.push(`${dim('fires as')} ${t.weaponLink(a.fires)}`)
      if (a.ironSight) facts.push(`${dim('sight models')} ${a.ironSight.map((m) => code(m.mesh)).join(', ')}`)
      if (a.restoreSlots) facts.push(`${dim('also frees')} ${code(a.restoreSlots)}`)
      if (a.permanent === 'true') facts.push(dim('permanent'))
      if (a.hideOn.length) facts.push(dim(`hidden while one of ${a.hideOn.length} parts is fitted`))
      if (a.inherits) facts.push(`${dim('inherits')} ${code(a.inherits)}`)
      const users = a.weapons.length ? moreList(a.weapons.map((sid) => t.weaponLink(sid)), 12) : dim('no weapon lists it')
      const fitting = a.fitting && a.fitting.length ? moreList(a.fitting.map((sid) => (d.weapons[sid] ? t.weaponLink(sid) : code(sid, 'cfg-unused'))), 6) : dim('empty')
      const own = (a.own || []).filter(([key]) => key !== 'SID').map(([key, value]) => `${code(key)} ${t.raw(value)}`)
      const setHere = `${a.template ? `${dim('template')} ${code(a.template)}<br>` : ''}${own.length ? moreList(own, 4, '<br>') : dim('nothing of its own')}`
      let html = `<tr id="${esc(attachAnchor(a.sid))}"><td class="cfg-key">${t.named(a.name, code(a.sid))}</td>`
      if (many) html += `<td>${code(a.type)}</td>`
      html += `<td>${a.slot ? code(a.slot) : ''}</td>`
      html += `<td>${a.effects.length ? t.lines(a.effects.map(t.effectLink)) : dim('none')}</td>`
      html += `<td>${t.lines(facts)}</td>`
      html += `<td class="cfg-num">${esc(a.weight)}</td><td class="cfg-num">${esc(a.cost)}</td>`
      html += `<td class="cfg-note wpn-users">${users}</td>`
      html += `<td class="cfg-note wpn-users">${fitting}</td>`
      html += `<td class="cfg-note">${setHere}</td>`
      html += `<td class="cfg-note">${t.mentionCell(a.sid)}</td></tr>`
      return html
    })
    const head = ['Part']
    if (many) head.push('Type')
    head.push('Slot', 'Effects', 'Of its type', { num: 'Weight' }, { num: 'Cost' }, 'Weapons whose list has it', 'Its own list, FittingWeaponsSIDs', 'What it sets apart from its template', 'Named in other files')
    let html = t.table('', head, rows)
    // The templates these parts inherit, every key: with the column above,
    // that is every value each part ends up with.
    const used = []
    for (const a of list) if (a.template && !used.includes(a.template)) used.push(a.template)
    for (const name of used) {
      const template = d.attachTemplates && d.attachTemplates[name]
      if (!template) continue
      html += t.every(`Every key of the template ${name}${template.inherits ? `, which inherits ${template.inherits}` : ''}`, template.full.map(([key, text]) => `<tr><td class="cfg-key">${code(key)}</td><td class="cfg-values">${t.raw(text)}</td></tr>`), ['Key, as the file writes it', 'Value it ends up with'])
    }
    return html
  }

  function renderEffects(md) {
    const t = tools(md)
    const { esc, d, code, dim } = t
    const list = Object.values(d.effects).sort((a, b) => (a.type || '').localeCompare(b.type || '') || a.sid.localeCompare(b.sid))
    const rows = list.map((e) => {
      if (e.missing) return `<tr id="${esc(effectAnchor(e.sid))}"><td class="cfg-key">${code(e.sid)}</td><td colspan="5" class="cfg-note">${esc('Named, but not in EffectPrototypes.cfg.')}</td></tr>`
      const range = e.min === e.max || e.max === '' ? e.min : `${e.min} to ${e.max}`
      const users = e.users || {}
      const uses = []
      const group = (list, word, link) => {
        if (!list || !list.length) return
        uses.push(`${dim(plural(list.length, word))} ${moreList(list.map(link), 6)}`)
      }
      group(users.upgrades, 'upgrade', (sid) => code(sid))
      group(users.attachments, 'part', (sid) => t.attachLink(sid))
      group(users.ammo, 'round', (sid) => code(sid))
      group(users.weapons, 'weapon', (sid) => t.weaponLink(sid))
      group(users.other, 'other', (sid) => code(sid))
      const values = (e.values || []).filter(([key]) => key !== 'SID').map(([key, value]) => `${code(key)} ${t.raw(value)}`)
      return `<tr id="${esc(effectAnchor(e.sid))}"><td class="cfg-key">${code(e.sid)}</td><td>${code(e.type)}</td><td>${range ? code(range) : dim('not set')}</td><td>${e.beneficial ? esc(e.beneficial) : ''}</td><td>${e.label ? esc(e.label) : dim(e.shown ? 'none' : 'not shown')}${e.localization ? `<span class="art-folder">${dim('LocalizationSID')} ${code(e.localization)}</span>` : ''}</td><td class="cfg-note">${uses.join('<br>')}</td><td class="cfg-note">${moreList(values, 3, '<br>')}</td></tr>`
    })
    return t.table('', ['Effect', 'Type', 'Value', 'Marked as', 'Name in the tooltip', 'Used by', 'Every value it holds'], rows)
  }

  /* ── Ammunition and the rest ───────────────────────────────────────────── */
  function renderAmmo(md) {
    const t = tools(md)
    const { esc, d, code, dim } = t
    const calibers = []
    for (const a of Object.values(d.ammo)) if (!calibers.includes(a.caliber)) calibers.push(a.caliber)
    const keys = []
    for (const a of Object.values(d.ammo)) for (const [key] of a.values) if (!keys.includes(key)) keys.push(key)
    // A column every round fills with the same number says nothing; it is
    // listed once under the table instead.
    const telling = keys.filter((key) => new Set(Object.values(d.ammo).map((a) => get(a.values, key))).size > 1)
    // Every other key, from the complete listing of each round.
    const rounds = Object.values(d.ammo)
    const allKeys = []
    for (const a of rounds) for (const [key] of a.full || []) if (!allKeys.includes(key)) allKeys.push(key)
    const valueOf = (a, key) => {
      const found = (a.full || []).find((row) => row[0] === key)
      return found ? found[1] : ''
    }
    const common = allKeys.filter((key) => key !== 'SID' && new Set(rounds.map((a) => valueOf(a, key))).size === 1)
    const other = allKeys.filter((key) => key !== 'SID' && !common.includes(key) && !telling.includes(key))
    const rows = []
    for (const caliber of calibers) {
      // The melee placeholders only carry the template's caliber: not users.
      const users = d.order.filter((sid) => d.weapons[sid].kind === 'base' && d.weapons[sid].class !== 'melee' && member(fromSetup(d.weapons[sid], 'AmmoCaliber')) === caliber)
      rows.push(`<tr class="wpn-group"><th colspan="${telling.length + 3}" scope="colgroup">${code(caliber)} <span class="wpn-group__note">${users.length ? users.map((sid) => t.weaponLink(sid)).join(', ') : esc('no weapon of its own')}</span></th></tr>`)
      for (const a of Object.values(d.ammo).filter((x) => x.caliber === caliber)) {
        const rest = other.map((key) => [key, valueOf(a, key)]).filter(([, value]) => value !== '').map(([key, value]) => `${code(key)} ${t.raw(value)}`)
        rows.push(`<tr><td class="cfg-key">${t.named(a.name, code(a.sid))}</td><td>${code(a.type)}</td>${telling.map((key) => `<td class="cfg-num">${get(a.values, key) === '' ? dim('-') : esc(get(a.values, key))}</td>`).join('')}<td>${a.effects.length ? t.lines(a.effects.map(t.effectLink)) : ''}</td><td class="cfg-note">${moreList(rest, 2, '<br>')}</td><td class="cfg-note">${t.mentionCell(a.sid)}</td></tr>`)
      }
    }
    let html = t.table('', ['Round', 'Type', ...telling.map((key) => ({ num: key, key: true })), 'Effects', 'Its other keys', 'Named in other files'], rows)
    if (common.length) html += t.every('Keys every round holds the same value for', common.map((key) => `<tr><td class="cfg-key">${code(key)}</td><td class="cfg-values">${t.raw(valueOf(rounds[0], key))}</td></tr>`), ['Key', 'Value'])
    return html
  }

  /** A catalogue whose records are `{ sid, values: [[key, value]] }`. */
  function renderSimple(md, records, first, extra) {
    const t = tools(md)
    const { esc, code, dim } = t
    const list = Object.values(records)
    // Every key any of them ends up with, in the order the first writes them.
    const keys = []
    for (const record of list) for (const [key] of record.full || record.values) if (!keys.includes(key) && key !== 'SID') keys.push(key)
    const rows = keys.map((key) => `<tr><td class="cfg-key">${code(key)}</td>${list.map((record) => {
      const text = get(record.full || record.values, key)
      const words = gloss(key, text)
      if (text === '') return `<td class="cfg-values">${dim('-')}</td>`
      return `<td class="cfg-values">${text.includes('/') ? t.raw(text) : `${code(text)}${words ? ` ${t.worked(words)}` : ''}`}</td>`
    }).join('')}</tr>`)
    rows.push(`<tr><td class="cfg-key">${esc('Named in other files')}</td>${list.map((record) => `<td class="cfg-values">${t.mentionCell(record.sid)}</td>`).join('')}</tr>`)
    if (extra) for (const [label, cellFor] of extra) rows.push(`<tr><td class="cfg-key">${code(label)}</td>${list.map((record) => `<td class="cfg-values">${cellFor(record, t) || dim('-')}</td>`).join('')}</tr>`)
    const head = [first, ...list.map((record) => (record.name ? `${record.name} (${record.sid})` : record.sid))]
    let html = `${TABLE_OPEN}<table class="cfg-keys wpn-table wpn-columns"><thead><tr>${head.map((h, at) => `<th${at ? ' class="wpn-sid"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>\n`
    html += `${rows.join('\n')}</tbody></table>${TABLE_CLOSE}\n`
    return html
  }
  const effectsCell = (key) => (record, t) => t.lines((record[key] || []).map((e) => (typeof e === 'string' ? t.effectLink(e) : `${t.effectLink(e.sid)}${e.chance ? ` ${t.dim(`chance ${e.chance}`)}` : ''}`)))

  const BLOCKS = {
    sheet: renderSheet,
    roster: renderRoster,
    variants: renderVariants,
    attachments: renderAttachments,
    effects: renderEffects,
    ammo: renderAmmo,
    projectiles: (md) => renderSimple(md, load().projectiles, 'Key'),
    grenades: (md) => renderSimple(md, load().grenades, 'Key'),
    explosions: (md) => renderSimple(md, load().explosions, 'Key', [['ConcussionEffects', effectsCell('concussion')], ['NPCConcussionEffects', effectsCell('npcConcussion')]]),
    melee: (md) => renderSimple(md, load().melee, 'Key', [['TargetEffects', effectsCell('targetEffects')], ['SourceEffects', effectsCell('sourceEffects')]]),
  }

  function split(info) {
    const words = info.trim().slice('weapons'.length).trim()
    const space = words.indexOf(' ')
    return { kind: space === -1 ? words : words.slice(0, space), spec: space === -1 ? '' : words.slice(space + 1).trim() }
  }

  /**
   * What a block gives the search index: names, not columns of numbers.
   * A table that IS the entry for a name writes it as `Name: what it is`, the
   * form the search ranks above a passing mention (src/shell/searchIndex.js).
   * A roster only mentions its weapons, so it lists them plainly.
   */
  function searchText(info, content, env) {
    const { kind, spec } = split(info)
    const d = load()
    const entry = (record, what) => `${record.sid}: ${[record.name, what].filter(Boolean).join(', ')}.`
    const mention = (record) => (record.name ? `${record.name} ${record.sid}` : record.sid)
    if (kind === 'sheet') {
      const w = weapon(spec, env.label)
      const entries = [...new Set(Object.values(w.entries).filter(Boolean).map((e) => e.sid))].filter((sid) => sid !== w.sid)
      const parts = [entry(w, `${CLASS_TITLE[w.class]}, caliber ${member(fromSetup(w, 'AmmoCaliber'))}`)]
      if (entries.length) parts.push(`Entries ${entries.join(', ')}.`)
      for (const sid of w.variants) parts.push(entry(d.weapons[sid], `${KIND_TITLE[d.weapons[sid].kind]} of ${w.sid}`))
      const blurb = content.split('\n').map((line) => line.trim()).filter(Boolean).join(' ')
      return `${parts.join(' ')}${blurb ? ` ${blurb}` : ''}`
    }
    if (kind === 'roster') return d.order.map((sid) => d.weapons[sid]).filter((w) => w.kind === 'base' && listOf(spec, Object.keys(CLASS_TITLE), 'roster', env.label).includes(w.class)).map(mention).join(', ')
    if (kind === 'variants') return d.order.map((sid) => d.weapons[sid]).filter((w) => listOf(spec, VARIANT_KINDS, 'variants', env.label).includes(w.kind)).map(mention).join(', ')
    if (kind === 'attachments') {
      const types = attachTypes(spec, env.label)
      return d.attachOrder.map((sid) => d.attachments[sid]).filter((a) => types.includes(a.type)).map((a) => entry(a, a.type)).join(' ')
    }
    if (kind === 'effects') return Object.values(d.effects).map((e) => `${e.sid}: ${[e.label, e.type].filter(Boolean).join(', ')}.`).join(' ')
    if (kind === 'ammo') return Object.values(d.ammo).map((a) => entry(a, `${a.caliber} ${a.type}`)).join(' ')
    if (kind === 'projectiles' || kind === 'grenades' || kind === 'explosions' || kind === 'melee') return Object.values(d[kind]).map((record) => entry(record, '')).join(' ')
    return ''
  }

  return {
    dataDir: path.dirname(dataFile),
    reset,
    resetDocs,
    handles: (info) => info.trim() === 'weapons' || info.trim().startsWith('weapons '),
    render(md, info, content, env) {
      const { kind, spec } = split(info)
      const block = BLOCKS[kind]
      if (!block) throw new Error(`${env.label}: "weapons ${kind}" is not a weapons block (${Object.keys(BLOCKS).join(', ')})`)
      return block(md, spec, content, env)
    },
    searchText,
    /** Lets a weapon sheet link to the rig the weapon is built on. */
    setAnimation(tables) {
      animation = tables
    },
    /** One weapon's record, or null. */
    record: (sid) => load().weapons[sid] || null,
    /** One attachment's record, or null. */
    attachment: (sid) => load().attachments[sid] || null,
    /** Lets a weapon sheet link to the weapon's art sheet. */
    setArt(tables) {
      art = tables
    },
    /** Where a weapon is written up: its own sheet, or its row on its base's. */
    hrefOf(sid) {
      const w = load().weapons[sid]
      const pages = scanDocs().sheets
      if (pages.has(sid)) return `${pages.get(sid)}#${weaponAnchor(sid)}`
      if (w && pages.has(w.base)) return `${pages.get(w.base)}#${weaponAnchor(sid)}`
      return ''
    },
    /** Weapons with a model of their own that no page gives a sheet. */
    undocumented() {
      const d = load()
      const sheets = scanDocs().sheets
      return d.order.filter((sid) => d.weapons[sid].kind === 'base' && !sheets.has(sid))
    },
    game: () => load().game,
  }
}
