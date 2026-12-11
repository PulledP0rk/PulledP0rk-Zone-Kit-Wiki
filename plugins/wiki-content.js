/**
 * wiki-content: the wiki's whole content pipeline, as one Vite plugin.
 *
 *   content/sections.json          the ordered list of sections
 *   content/<section>/index.md     the section's overview page  ->  /<section>
 *   content/<section>/<slug>.md    a page in that section       ->  /<section>/<slug>
 *
 * Two things come out of it:
 *
 *   1. Every `.md` file under content/ becomes a JS module whose default export
 *      is `{ meta, html, headings }`. The app loads these lazily through
 *      `import.meta.glob`, so each page body is its own chunk.
 *   2. `virtual:wiki-index` exports `{ sections, pages }`: frontmatter only, no
 *      bodies. This is what the navigation, the ledgers and prev/next read.
 *
 * Markdown is rendered at BUILD time. markdown-it never reaches the browser.
 *
 * Pictures live in public/media/ and are linked as /media/<file>. An image on
 * a line of its own becomes a figure:
 *
 *   .svg            a diagram: read here and inlined, so it takes the page's
 *                   fonts and tokens (it is drawn with the `dg-*` classes)
 *   .png and others a picture: an <img>
 *   file missing    a "graphic pending" placeholder, and a line in the build
 *                   log. Dropping the file in later needs no page edit.
 *
 * A fenced block whose language is `config` is not code: it is a table drawn
 * from the census of the game's config files (see plugins/config-tables.js).
 * A `weapons` block is the same idea for the Weapons pages: a table drawn
 * from the resolved weapon data (see plugins/weapon-tables.js). An
 * `animation` block draws rigs and clips (see plugins/animation-tables.js),
 * and an `art` block models, materials and textures (plugins/art-tables.js).
 *
 * Project rule: no regular expressions in code we write. All parsing below is
 * explicit string logic.
 */
import fs from 'node:fs'
import path from 'node:path'
import MarkdownIt from 'markdown-it'
import { STATUS, DEFAULT_STATUS } from '../src/shared/statusModel.js'
import { createConfigTables, TABLE_OPEN, TABLE_CLOSE } from './config-tables.js'
import { createWeaponTables } from './weapon-tables.js'
import { createAnimationTables } from './animation-tables.js'
import { createArtTables } from './art-tables.js'
import { createKitTables } from './kit-tables.js'
import { createConsoleTables } from './console-tables.js'
import { unmasked, userFolders } from '../tools/privacy.mjs'

/* GSC staff names never reach a page. The data is masked (tools/privacy.mjs);
   where the list of name hashes is present, a page or search index that still
   holds a listed name stops the build, and a Windows user folder always does. */
function refuseStaffNames(text, where) {
  const found = unmasked(text) + userFolders(text)
  if (found) {
    throw new Error(`${where}: ${found} staff name(s) or Windows user folder(s) are not masked; mask the data (tools/privacy.mjs) and build again`)
  }
  return text
}

/** Every id on a page must be unique, or a link to the second one lands on the
    first. The table plugins build ids from names, so two names that slug alike
    (a file and its folder, say) would collide without this check. */
function refuseDuplicateIds(html, where) {
  const seen = new Set()
  const twice = new Set()
  const marker = ' id="'
  let at = html.indexOf(marker)
  while (at !== -1) {
    const start = at + marker.length
    const end = html.indexOf('"', start)
    if (end === -1) break
    const id = html.slice(start, end)
    if (seen.has(id)) twice.add(id)
    else seen.add(id)
    at = html.indexOf(marker, end)
  }
  if (twice.size) {
    throw new Error(`${where}: these ids appear more than once on the page: ${[...twice].join(', ')}`)
  }
  return html
}

const VIRTUAL_ID = 'virtual:wiki-index'
const RESOLVED_ID = '\0' + VIRTUAL_ID
/** The search index: every page cut at its headings, as plain text. */
const SEARCH_ID = 'virtual:wiki-search'
const RESOLVED_SEARCH_ID = '\0' + SEARCH_ID
/** The most text one section contributes to the search index. Sized so that
    the longest catalogue under one heading (the 177 weapon effects) is in the
    index whole; what is cut after it cannot be found by searching. */
const SEARCH_SECTION_LIMIT = 12000

/** GitHub alert names, so a page reads correctly on GitHub too. */
const CALLOUTS = ['NOTE', 'TIP', 'IMPORTANT', 'WARNING', 'CAUTION']
/** The ones whose mark is filled: something to act on, not something to know. */
const LOUD_CALLOUTS = ['IMPORTANT', 'WARNING', 'CAUTION']

/** Order a page takes when its frontmatter has no `order`. */
const DEFAULT_ORDER = 1000

/** Where a page's pictures live, as the page links them. */
const MEDIA_URL = '/media/'
const RASTER_TYPES = ['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif']

const toPosix = (p) => p.split('\\').join('/')

/**
 * Width and height of a PNG, read from its header, so the <img> can reserve
 * its space before it loads. Returns null for anything that is not a PNG.
 */
function pngSize(file) {
  const head = Buffer.alloc(24)
  const fd = fs.openSync(file, 'r')
  try {
    if (fs.readSync(fd, head, 0, 24, 0) < 24) return null
  } finally {
    fs.closeSync(fd)
  }
  if (head.toString('latin1', 12, 16) !== 'IHDR') return null
  return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) }
}

/**
 * One image that stands on a line of its own -> a <figure>.
 *
 * `env` carries the page label (for errors), the public directory, and two
 * lists this fills in: `pending` (pictures that do not exist yet) and `watch`
 * (files the page now depends on).
 */
function renderFigure(md, image, env) {
  const escape = md.utils.escapeHtml
  const src = image.attrGet('src') || ''
  const alt = (image.content || '').trim()
  const title = image.attrGet('title') || ''
  const where = `${env.label}: image "${src}"`

  if (!src.startsWith(MEDIA_URL) || src.includes('..')) {
    throw new Error(`${where} must be a file under public/media/, linked as ${MEDIA_URL}<file>`)
  }
  if (!alt) throw new Error(`${where} needs alt text: one sentence that says what it shows`)

  const type = path.extname(src).toLowerCase()
  if (type !== '.svg' && !RASTER_TYPES.includes(type)) {
    throw new Error(`${where} is not a picture type the wiki serves (.svg, ${RASTER_TYPES.join(', ')})`)
  }

  // Always present, even with no caption text: it carries the figure number.
  const caption = `<figcaption class="figure__caption">${title ? md.renderInline(title) : ''}</figcaption>`
  const file = path.join(env.publicDir, src)

  if (!fs.existsSync(file)) {
    env.pending.push(src)
    return (
      '<figure class="figure figure--pending">' +
      '<div class="figure__pending">' +
      '<p class="figure__pending-label"><span class="lamp-mark" aria-hidden="true"></span>Graphic pending</p>' +
      `<p class="figure__pending-text">${escape(alt)}</p>` +
      `<p class="figure__pending-file">${escape(src)}</p>` +
      '</div>' +
      caption +
      '</figure>\n'
    )
  }
  env.watch.push(file)

  if (type === '.svg') {
    const svg = fs.readFileSync(file, 'utf8').trim()
    const rootEnd = svg.indexOf('>')
    if (!svg.startsWith('<svg') || rootEnd === -1) {
      throw new Error(`${where} must begin with its <svg> element: no XML declaration and no comment before it`)
    }
    const root = svg.slice(0, rootEnd)
    if (!root.includes('viewBox=')) throw new Error(`${where} needs a viewBox on its <svg> element`)
    if (root.includes(' class=') || root.includes(' role=') || root.includes(' width=') || root.includes(' height=')) {
      throw new Error(`${where}: leave class, role, width and height off the <svg> element; the build sets them`)
    }
    if (svg.includes('<script') || svg.includes('<style') || svg.includes(' style=')) {
      throw new Error(`${where} carries its own script or styling; a diagram is drawn with the dg-* classes only`)
    }
    return (
      '<figure class="figure figure--diagram">' +
      '<div class="figure__scroll" tabindex="0">' +
      `<svg class="diagram" role="img" aria-label="${escape(alt)}"${svg.slice(4)}` +
      '</div>' +
      caption +
      '</figure>\n'
    )
  }

  const size = type === '.png' ? pngSize(file) : null
  const dimensions = size ? ` width="${size.width}" height="${size.height}"` : ''
  return (
    '<figure class="figure">' +
    `<img src="${escape(src)}" alt="${escape(alt)}"${dimensions} loading="lazy" decoding="async">` +
    caption +
    '</figure>\n'
  )
}

function isLowerAlnum(ch) {
  return (ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9')
}

/** `Reload & Fire (FP)` -> `reload-fire-fp`. */
function slugify(text) {
  let out = ''
  let gap = false
  for (const ch of text.toLowerCase()) {
    if (isLowerAlnum(ch)) {
      if (gap && out) out += '-'
      out += ch
      gap = false
    } else {
      gap = true
    }
  }
  return out || 'section'
}

/** File and folder names become URLs, so they must already be kebab-case. */
function isKebab(name) {
  if (!name || name.startsWith('-') || name.endsWith('-')) return false
  for (const ch of name) {
    if (!isLowerAlnum(ch) && ch !== '-') return false
  }
  return true
}

function titleCase(word) {
  return word.charAt(0) + word.slice(1).toLowerCase()
}

function unquote(value) {
  if (value.length < 2) return value
  const first = value.charAt(0)
  const last = value.charAt(value.length - 1)
  if ((first === '"' && last === '"') || (first === "'" && last === "'")) return value.slice(1, -1)
  return value
}

/**
 * Split a file into its frontmatter and its body.
 *
 * Frontmatter is flat `key: value` lines between two `---` lines. Deliberately
 * not YAML: the pages need six scalar fields, and a real YAML parser would be a
 * dependency whose whole job is to accept syntax nobody should write here.
 */
function parseFrontmatter(source, label) {
  const text = source.charCodeAt(0) === 0xfeff ? source.slice(1) : source
  const lines = text.split('\n').map((line) => (line.endsWith('\r') ? line.slice(0, -1) : line))
  if (lines[0].trim() !== '---') return { data: {}, body: text }

  let end = -1
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---') {
      end = i
      break
    }
  }
  if (end === -1) throw new Error(`${label}: frontmatter opens with --- but never closes`)

  const data = {}
  for (let i = 1; i < end; i++) {
    const line = lines[i].trim()
    if (!line || line.startsWith('#')) continue
    const colon = line.indexOf(':')
    if (colon === -1) throw new Error(`${label}: frontmatter line ${i + 1} is not "key: value"`)
    data[line.slice(0, colon).trim()] = unquote(line.slice(colon + 1).trim())
  }
  return { data, body: lines.slice(end + 1).join('\n') }
}

function readMeta(data, label) {
  if (!data.title) throw new Error(`${label}: frontmatter needs a title`)

  const status = data.status || DEFAULT_STATUS
  if (!STATUS[status]) {
    throw new Error(`${label}: status "${status}" is not one of ${Object.keys(STATUS).join(', ')}`)
  }

  const order = data.order === undefined ? DEFAULT_ORDER : Number(data.order)
  if (!Number.isFinite(order)) throw new Error(`${label}: order "${data.order}" is not a number`)

  return {
    title: data.title,
    description: data.description || '',
    order,
    status,
    updated: data.updated || '',
    game: data.game || '',
  }
}

/** Runs of spaces, tabs and line breaks become one space. */
function squeeze(text) {
  let out = ''
  let gap = false
  for (const ch of text) {
    if (ch === ' ' || ch === '\n' || ch === '\t' || ch === '\r') gap = true
    else {
      if (gap && out) out += ' '
      out += ch
      gap = false
    }
  }
  return out
}

/** The words of an inline token: its text and code, and an image's alt text. */
function plainText(inline) {
  let text = ''
  for (const child of (inline && inline.children) || []) {
    if (child.type === 'text' || child.type === 'code_inline' || child.type === 'image') text += child.content
    else if (child.type === 'softbreak' || child.type === 'hardbreak') text += ' '
  }
  return text
}

/** The table plugin that owns a fence, or null: `config`, `weapons`, `animation` or `art`. */
const blockFor = (tables, info) => tables.blocks.find((block) => block.handles(info)) || null

/** `tables.blocks` is filled once Vite's config is known; see wikiContent(). */
function createMarkdown(tables) {
  // html:false on purpose. A page is plain Markdown rendered through the one
  // `.prose` stylesheet; raw HTML in a page is how inline styles and one-off
  // layouts get in, and then the design system no longer describes the site.
  const md = new MarkdownIt({ html: false, linkify: true, typographer: false })
  // Only a full address (https://...) becomes a link by itself. Left on, the
  // guesser turns names such as "mod.io" and file names such as "Mod.IO" into
  // links wherever a page mentions them.
  md.linkify.set({ fuzzyLink: false, fuzzyEmail: false })

  /* Callouts. `> [!NOTE]` on the first line of a blockquote, as on GitHub.
     Runs before inline parsing so the marker can simply be cut off the text. */
  md.core.ruler.after('block', 'wiki_callouts', (state) => {
    const tokens = state.tokens
    for (let i = 0; i < tokens.length - 2; i++) {
      if (tokens[i].type !== 'blockquote_open') continue
      const inline = tokens[i + 2]
      if (tokens[i + 1].type !== 'paragraph_open' || inline.type !== 'inline') continue

      const kind = CALLOUTS.find((name) => inline.content.startsWith(`[!${name}]`))
      if (!kind) continue

      tokens[i].attrJoin('class', 'callout')
      tokens[i].attrSet('data-kind', kind.toLowerCase())

      const mark = LOUD_CALLOUTS.includes(kind) ? 'lamp-mark lamp-mark--live' : 'lamp-mark'
      const label = new state.Token('html_block', '', 0)
      label.content = `<p class="callout__label"><span class="${mark}" aria-hidden="true"></span>${titleCase(kind)}</p>\n`

      const rest = inline.content.slice(kind.length + 3).trimStart()
      if (rest) {
        inline.content = rest
        tokens.splice(i + 1, 0, label)
      } else {
        // The marker stood alone in its paragraph: drop the empty paragraph.
        tokens.splice(i + 1, 3, label)
      }
    }
  })

  /* Figures. A paragraph that holds one image and nothing else is replaced by
     a <figure>. An image inside a sentence is left as an inline image. */
  md.core.ruler.after('inline', 'wiki_figures', (state) => {
    const tokens = state.tokens
    for (let i = 0; i < tokens.length - 2; i++) {
      if (tokens[i].type !== 'paragraph_open' || tokens[i + 2].type !== 'paragraph_close') continue
      const inline = tokens[i + 1]
      if (inline.type !== 'inline') continue

      const parts = (inline.children || []).filter(
        (child) => child.type !== 'softbreak' && !(child.type === 'text' && child.content.trim() === ''),
      )
      if (parts.length !== 1 || parts[0].type !== 'image') continue

      const figure = new state.Token('html_block', '', 0)
      figure.content = renderFigure(md, parts[0], state.env)
      tokens.splice(i, 3, figure)
    }
  })

  /* Heading ids, the "on this page" list, and the anchor link. Runs last so
     the inline children it reads are final. */
  md.core.ruler.push('wiki_headings', (state) => {
    const used = new Map()
    const headings = []
    state.env.headings = headings

    const tokens = state.tokens
    for (let i = 0; i < tokens.length - 1; i++) {
      const open = tokens[i]
      if (open.type !== 'heading_open') continue

      const depth = Number(open.tag.slice(1))
      if (depth === 1) {
        throw new Error(
          `${state.env.label}: a page body must not contain a level-1 heading. ` +
            'The title comes from frontmatter; start the body at "##".',
        )
      }
      if (depth > 4) continue

      const inline = tokens[i + 1]
      const children = inline.children || []
      let text = ''
      for (const child of children) {
        if (child.type === 'text' || child.type === 'code_inline') text += child.content
      }

      const base = slugify(text)
      const seen = (used.get(base) || 0) + 1
      used.set(base, seen)
      const id = seen === 1 ? base : `${base}-${seen}`

      open.attrSet('id', id)
      if (depth <= 3) headings.push({ depth, id, text })

      // The text is wrapped so a heading can lay out as  text | rule | anchor.
      const wrapOpen = new state.Token('html_inline', '', 0)
      wrapOpen.content = '<span class="heading-text">'
      const wrapClose = new state.Token('html_inline', '', 0)
      wrapClose.content = '</span>'
      const anchor = new state.Token('html_inline', '', 0)
      anchor.content = `<a class="heading-anchor" href="#${id}" aria-label="Link to this section">#</a>`
      inline.children = [wrapOpen, ...children, wrapClose, anchor]
    }
  })

  /* The search index. A page is cut at its headings (down to level 3), and
     each piece keeps the plain words under that heading, so a search result
     can land on the heading and not only on the page. Reads the tokens, never
     the rendered HTML: a config table contributes its key names and notes
     (config-tables.js decides), not its columns of values. */
  md.core.ruler.push('wiki_search', (state) => {
    const pieces = [{ id: '', heading: '', parts: [] }]
    let current = pieces[0]
    const tokens = state.tokens
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i]
      if (token.type === 'heading_open') {
        const text = plainText(tokens[i + 1])
        if (Number(token.tag.slice(1)) <= 3) {
          current = { id: token.attrGet('id') || '', heading: text, parts: [] }
          pieces.push(current)
        } else current.parts.push(text)
        i++ // the next token is the heading's own text
      } else if (token.type === 'inline') current.parts.push(plainText(token))
      else if (token.type === 'fence') {
        const ours = blockFor(tables, token.info)
        current.parts.push(ours ? ours.searchText(token.info, token.content, state.env) : token.content)
      }
    }
    state.env.search = pieces.map((piece) => ({ id: piece.id, heading: piece.heading, text: squeeze(piece.parts.join(' ')) }))
  })

  const renderToken = (tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options)

  /* External links leave the site in a new tab. Internal links are plain
     anchors: the router picks up every same-origin click on its own. */
  const linkOpen = md.renderer.rules.link_open || renderToken
  md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
    const token = tokens[idx]
    const href = token.attrGet('href') || ''
    if (href.startsWith('http://') || href.startsWith('https://')) {
      token.attrSet('target', '_blank')
      token.attrSet('rel', 'noopener noreferrer')
      token.attrJoin('class', 'link-external')
    }
    return linkOpen(tokens, idx, options, env, self)
  }

  /* A table scrolls sideways inside its own wrapper instead of widening the
     page, and carries its own scrollbar (see TABLE_OPEN). */
  md.renderer.rules.table_open = () => `${TABLE_OPEN}<table>\n`
  md.renderer.rules.table_close = () => `</table>${TABLE_CLOSE}\n`

  /* Fenced code: a well with its language named and a copy control. The
     button is wired by one delegated click handler in DocPage. A `config`
     block is the exception: it is a directive, and renders as a table. */
  md.renderer.rules.fence = (tokens, idx, _options, env) => {
    const token = tokens[idx]
    const ours = blockFor(tables, token.info)
    if (ours) {
      env.usesConfig = true
      return ours.render(md, token.info, token.content, env)
    }
    const lang = token.info.trim().split(' ')[0] || 'text'
    return (
      '<figure class="code">' +
      '<figcaption class="code__bar">' +
      `<span class="code__lang">${md.utils.escapeHtml(lang)}</span>` +
      '<button type="button" class="code__copy" data-copy>Copy</button>' +
      '</figcaption>' +
      `<pre tabindex="0"><code>${md.utils.escapeHtml(token.content)}</code></pre>` +
      '</figure>\n'
    )
  }

  return md
}

/** Read every page's frontmatter and return the navigation index. */
function scanContent(contentDir, dirName) {
  const sectionsFile = path.join(contentDir, 'sections.json')
  const sections = JSON.parse(fs.readFileSync(sectionsFile, 'utf8'))
  const known = new Set()

  for (const section of sections) {
    if (!section.id || !section.title) {
      throw new Error(`${dirName}/sections.json: every section needs an id and a title`)
    }
    if (!isKebab(section.id)) {
      throw new Error(`${dirName}/sections.json: section id "${section.id}" must be kebab-case`)
    }
    if (known.has(section.id)) {
      throw new Error(`${dirName}/sections.json: section id "${section.id}" is listed twice`)
    }
    if (section.id === 'search') {
      throw new Error(`${dirName}/sections.json: "search" is the results page's address (/search), not free for a section`)
    }
    known.add(section.id)
  }

  for (const entry of fs.readdirSync(contentDir, { withFileTypes: true })) {
    if (entry.isDirectory() && !known.has(entry.name)) {
      throw new Error(`${dirName}/${entry.name}/ is not listed in ${dirName}/sections.json`)
    }
  }

  const pages = []
  sections.forEach((section, sectionIndex) => {
    const dir = path.join(contentDir, section.id)
    if (!fs.existsSync(path.join(dir, 'index.md'))) {
      throw new Error(`${dirName}/${section.id}/index.md is missing: every section needs an overview page`)
    }

    for (const name of fs.readdirSync(dir)) {
      if (!name.endsWith('.md')) continue
      const base = name.slice(0, -3)
      const label = `${dirName}/${section.id}/${name}`
      if (!isKebab(base)) throw new Error(`${label}: the file name becomes the URL, so it must be kebab-case`)

      const { data } = parseFrontmatter(fs.readFileSync(path.join(dir, name), 'utf8'), label)
      const slug = base === 'index' ? '' : base
      pages.push({
        file: `/${label}`,
        section: section.id,
        slug,
        path: slug ? `/${section.id}/${slug}` : `/${section.id}`,
        sectionIndex,
        ...readMeta(data, label),
      })
    }
  })

  // Reading order: section by section, the overview first, then by `order`.
  pages.sort((a, b) => {
    if (a.sectionIndex !== b.sectionIndex) return a.sectionIndex - b.sectionIndex
    if ((a.slug === '') !== (b.slug === '')) return a.slug === '' ? -1 : 1
    if (a.order !== b.order) return a.order - b.order
    return a.title.localeCompare(b.title)
  })

  return { sections, pages }
}

export default function wikiContent({ dir = 'content' } = {}) {
  const tables = { current: null, weapons: null, animation: null, art: null, kit: null, console: null, blocks: [] }
  const md = createMarkdown(tables)
  let contentDir = ''
  let contentPrefix = ''
  let publicDir = ''
  let mediaPrefix = ''
  let logger = null
  let isBuild = false
  /** page label -> the pictures it links that do not exist yet */
  const pendingByPage = new Map()

  const isContentFile = (file) => {
    const posix = toPosix(file)
    return posix.startsWith(contentPrefix) && (posix.endsWith('.md') || posix.endsWith('/sections.json'))
  }
  const isPageModule = (file) => {
    const posix = toPosix(file)
    return posix.startsWith(contentPrefix) && posix.endsWith('.md')
  }

  /**
   * The search index, as its own module so that it is its own chunk, fetched
   * the first time the reader uses the search field and not before.
   *
   *   pages    [{ path, title, section }]
   *   entries  [[page number, heading id, heading, text]]  one per heading,
   *            plus one per page (id and heading empty) holding its summary
   *            and whatever stands before its first heading
   *
   * Pages are parsed, not rendered: the index needs their words only.
   */
  const buildSearch = () => {
    const { sections, pages } = scanContent(contentDir, dir)
    const sectionTitle = new Map(sections.map((section) => [section.id, section.title]))
    const outPages = []
    const entries = []
    for (const page of pages) {
      const label = page.file.slice(1)
      const source = fs.readFileSync(path.join(contentDir, page.section, page.slug === '' ? 'index.md' : `${page.slug}.md`), 'utf8')
      const env = { label, publicDir, pending: [], watch: [] }
      md.parse(parseFrontmatter(source, label).body, env)
      const number = outPages.length
      outPages.push({ path: page.path, title: page.title, section: sectionTitle.get(page.section) || '' })
      ;(env.search || []).forEach((piece, at) => {
        const text = at === 0 ? squeeze(`${page.description} ${piece.text}`) : piece.text
        entries.push([number, piece.id, piece.heading, text.slice(0, SEARCH_SECTION_LIMIT)])
      })
    }
    return { pages: outPages, entries }
  }

  return {
    name: 'wiki-content',

    configResolved(config) {
      contentDir = path.resolve(config.root, dir)
      contentPrefix = `${toPosix(contentDir)}/`
      publicDir = config.publicDir
      mediaPrefix = `${toPosix(path.join(publicDir, 'media'))}/`
      logger = config.logger
      isBuild = config.command === 'build'
      tables.current = createConfigTables({ root: config.root, contentDir, contentName: dir })
      tables.weapons = createWeaponTables({ root: config.root, contentDir, contentName: dir, config: tables.current })
      tables.animation = createAnimationTables({ root: config.root, contentDir, contentName: dir, weapons: tables.weapons })
      tables.weapons.setAnimation(tables.animation)
      tables.art = createArtTables({ root: config.root, contentDir, contentName: dir, weapons: tables.weapons, animation: tables.animation })
      tables.weapons.setArt(tables.art)
      tables.kit = createKitTables({ root: config.root, contentDir, contentName: dir })
      tables.console = createConsoleTables({ root: config.root, contentDir })
      tables.blocks = [tables.current, tables.weapons, tables.animation, tables.art, tables.kit, tables.console]
    },

    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID
      if (id === SEARCH_ID) return RESOLVED_SEARCH_ID
      return null
    },

    load(id) {
      if (id === RESOLVED_SEARCH_ID) return refuseStaffNames(`export default ${JSON.stringify(buildSearch())}\n`, 'the search index')
      if (id !== RESOLVED_ID) return null
      const { sections, pages } = scanContent(contentDir, dir)
      return `export const sections = ${JSON.stringify(sections)}\nexport const pages = ${JSON.stringify(pages)}\n`
    },

    transform(source, id) {
      const file = toPosix(id.split('?')[0])
      if (!file.endsWith('.md') || !file.startsWith(contentPrefix)) return null

      const label = `${dir}/${file.slice(contentPrefix.length)}`
      const { data, body } = parseFrontmatter(source, label)
      const meta = readMeta(data, label)
      const env = { label, publicDir, pending: [], watch: [] }
      const html = refuseDuplicateIds(refuseStaffNames(md.render(body, env), label), label)

      for (const dependency of env.watch) this.addWatchFile(dependency)
      if (env.pending.length) pendingByPage.set(label, env.pending)
      else pendingByPage.delete(label)

      return {
        code: `export default ${JSON.stringify({ meta, html, headings: env.headings || [] })}`,
        map: null,
      }
    },

    /* A missing picture does not fail the build: the page shows a placeholder
       and the build says what is still owed, so nothing is forgotten. */
    closeBundle() {
      if (!isBuild) return
      // Config files the census knows that no page has written up.
      const owed = tables.current.undocumented()
      if (owed.length > 0) {
        const shown = owed.slice(0, 40).map((id) => `  ${id}`)
        if (owed.length > 40) shown.push(`  ... and ${owed.length - 40} more`)
        logger.warn(`\nwiki-content: ${owed.length} config file${owed.length === 1 ? '' : 's'} with no "config file" block on any page\n${shown.join('\n')}\n`)
      }
      // Weapons the data holds that no page gives a sheet.
      const unsheeted = tables.weapons.undocumented()
      if (unsheeted.length > 0) {
        logger.warn(`\nwiki-content: ${unsheeted.length} weapon${unsheeted.length === 1 ? '' : 's'} with no "weapons sheet" block on any page\n${unsheeted.map((sid) => `  ${sid}`).join('\n')}\n`)
      }
      // Rigs the data holds that no page gives a sheet.
      const unrigged = tables.animation.undocumented()
      if (unrigged.length > 0) {
        logger.warn(`\nwiki-content: ${unrigged.length} rig${unrigged.length === 1 ? '' : 's'} with no "animation rig" block on any page\n${unrigged.map((name) => `  ${name}`).join('\n')}\n`)
      }
      // Weapons the art data holds that no page gives an art sheet.
      const unpainted = tables.art.undocumented()
      if (unpainted.length > 0) {
        logger.warn(`\nwiki-content: ${unpainted.length} weapon${unpainted.length === 1 ? '' : 's'} with no "art sheet" block on any page\n${unpainted.map((sid) => `  ${sid}`).join('\n')}\n`)
      }
      // Blueprints and widgets the kit data holds that no page gives a sheet.
      const unsheetedBlueprints = tables.kit.undocumented()
      if (unsheetedBlueprints.length > 0) {
        logger.warn(`\nwiki-content: ${unsheetedBlueprints.length} Blueprint${unsheetedBlueprints.length === 1 ? '' : 's'} with no "kit blueprint" block on any page (first: ${unsheetedBlueprints.slice(0, 5).join(', ')})\n`)
      }
      // Console variables and commands the data holds that no page lists.
      const unlisted = tables.console.undocumented()
      if (unlisted.length > 0) {
        logger.warn(`\nwiki-content: ${unlisted.length} console name${unlisted.length === 1 ? '' : 's'} on no page (first: ${unlisted.slice(0, 5).join(', ')})\n`)
      }
      if (pendingByPage.size === 0) return
      const lines = []
      let count = 0
      for (const [label, files] of pendingByPage) {
        for (const file of files) {
          lines.push(`  ${file}  (${label})`)
          count++
        }
      }
      logger.warn(`\nwiki-content: ${count} graphic${count === 1 ? '' : 's'} pending in public${MEDIA_URL}\n${lines.join('\n')}\n`)
    },

    /* The index is built from every page's frontmatter, so any change under
       content/ (edit, new page, removed page, sections.json) rebuilds it. A
       picture arriving in or leaving public/media/ re-renders the pages, since
       a page decides between figure and placeholder when it is rendered. */
    configureServer(server) {
      const dataPrefixes = tables.blocks.map((block) => `${toPosix(block.dataDir)}/`)
      for (const block of tables.blocks) server.watcher.add(block.dataDir)
      const isData = (posix) => dataPrefixes.some((prefix) => posix.startsWith(prefix))
      const rerenderPages = () => {
        for (const mod of server.moduleGraph.idToModuleMap.values()) {
          if (mod.file && isPageModule(mod.file)) server.moduleGraph.invalidateModule(mod)
        }
        // The search index is made of the same pages.
        const search = server.moduleGraph.getModuleById(RESOLVED_SEARCH_ID)
        if (search) server.moduleGraph.invalidateModule(search)
      }
      const refresh = (file) => {
        const posix = toPosix(file)
        if (posix.startsWith(mediaPrefix) || isData(posix)) {
          if (isData(posix)) for (const block of tables.blocks) block.reset()
          rerenderPages()
          server.ws.send({ type: 'full-reload' })
          return
        }
        if (!isContentFile(file)) return
        // Which page documents which config file is read from every page, and
        // pages link to each other's blocks: a change to one re-renders all.
        for (const block of tables.blocks) block.resetDocs()
        rerenderPages()
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', refresh)
      server.watcher.on('unlink', refresh)
      server.watcher.on('change', refresh)
    },
  }
}
