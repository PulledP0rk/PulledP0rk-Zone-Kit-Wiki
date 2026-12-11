// A reader for the game's .cfg files that RESOLVES inheritance.
//
// tools/config-data/census.mjs counts what is written in each file. The weapon
// pages need the opposite: what an entry ends up with once every `refkey` and
// `refurl` has been followed. This module does that and nothing else.
//
// The merge rules are the ones on the wiki's "config file format" page:
//   - a value in the child replaces the parent's;
//   - a block in the child is merged with the parent's block of that name;
//   - a block marked {bskipref} replaces the parent's block outright;
//   - a block the PARENT marks {bskipref} is not handed down at all;
//   - neither is a VALUE the parent marks {bskipref}. The fire modes show it:
//     TemplateWeapon lists three, each marked; TemplatePistol writes one; and
//     a pistol that writes none has that one, not the template's other two.
// No regular expressions, as everywhere else in this repo.
import { readFileSync, existsSync } from 'node:fs'
import { join, dirname, normalize } from 'node:path'

function stripComment(line) {
  let at = line.indexOf('//')
  while (at !== -1) {
    // `://` belongs to an address, not a comment.
    if (at === 0 || line[at - 1] !== ':') return line.slice(0, at)
    at = line.indexOf('//', at + 2)
  }
  return line
}

/** `{refurl=../X.cfg;refkey=Y}{bskipref}` -> { refurl, refkey, bskipref } */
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

/** A block: its name, its directives and its keys in the order written. */
function makeNode(name, dir) {
  return { name, dir, keys: new Map(), skip: new Set(), stars: 0 }
}

/** `[*]` is "the next place": number it by where it stands in its own block. */
function keyFor(node, key) {
  if (key !== '[*]') return key
  let at = node.stars
  while (node.keys.has(`[${at}]`)) at++
  node.stars = at + 1
  return `[${at}]`
}

export function parseText(text) {
  const top = makeNode('', {})
  const stack = [top]
  for (const raw of text.split('\n')) {
    let line = raw.trim()
    if (line === '' || line.startsWith('//') || line.startsWith(';') || line.startsWith('#')) continue
    line = stripComment(line).trim()
    while (line.startsWith('struct.end')) {
      if (stack.length > 1) stack.pop()
      line = line.slice('struct.end'.length).trim()
    }
    if (line === '') continue

    const begin = line.indexOf('struct.begin')
    if (begin !== -1) {
      const colon = line.lastIndexOf(':', begin)
      const parent = stack[stack.length - 1]
      const name = keyFor(parent, withoutDirectives(colon === -1 ? line.slice(0, begin) : line.slice(0, colon)))
      const node = makeNode(name, readDirectives(line.slice(begin)))
      // A name written twice at the top of a file: the first one stands.
      if (!(stack.length === 1 && parent.keys.has(name))) parent.keys.set(name, node)
      stack.push(node)
      continue
    }
    const eq = line.indexOf('=')
    if (eq > 0 && stack.length > 1) {
      const parent = stack[stack.length - 1]
      const key = keyFor(parent, withoutDirectives(line.slice(0, eq)))
      const rest = line.slice(eq + 1).trim()
      parent.keys.set(key, withoutDirectives(rest))
      if (readDirectives(rest).bskipref) parent.skip.add(key)
      else parent.skip.delete(key)
    }
  }
  return top
}

/** Reads and resolves the files under one GameData folder. */
export function createReader(root) {
  const files = new Map() // relative path -> parsed top node
  const resolved = new Map() // "file|entry" -> resolved node
  const busy = new Set()

  function load(rel) {
    const key = normalize(rel).split('\\').join('/')
    if (files.has(key)) return files.get(key)
    const path = join(root, key)
    let top = null
    if (existsSync(path)) {
      let text = readFileSync(path, 'utf8')
      if (text.charCodeAt(0) === 0xfeff) text = text.slice(1)
      top = parseText(text.split('\r').join(''))
      top.file = key
    }
    files.set(key, top)
    return top
  }

  /** The entry a `refkey` names: by name, or `[0]` for the first one. */
  function findEntry(top, refkey) {
    if (!top) return null
    if (top.keys.has(refkey)) return top.keys.get(refkey)
    if (refkey.startsWith('[') && refkey.endsWith(']')) {
      const at = Number(refkey.slice(1, -1))
      const names = [...top.keys.keys()]
      if (Number.isInteger(at) && at < names.length) return top.keys.get(names[at])
    }
    return null
  }

  /** The parent a block names in its directives, resolved, or null. */
  function parentOf(node, file) {
    const { refkey, refurl } = node.dir
    if (refkey === undefined) return null
    let from = file
    if (refurl !== undefined) from = join(dirname(file), refurl.split('\\').join('/')).split('\\').join('/')
    const top = load(from)
    const target = findEntry(top, refkey)
    if (!target || target === node) return null
    return resolveNode(target, top.file)
  }

  /** What a child receives of a parent's value: a copy without anything the
      parent marks {bskipref}, at any depth. */
  function handDown(value) {
    if (typeof value === 'string') return value
    const out = makeNode(value.name, value.dir)
    for (const [key, child] of value.keys) {
      if (value.skip.has(key)) continue
      if (typeof child !== 'string' && child.dir.bskipref) continue
      out.keys.set(key, handDown(child))
    }
    return out
  }

  function merge(parent, child, file) {
    const out = makeNode(child.name, child.dir)
    out.from = parent ? parent.name : null
    if (parent) {
      for (const [key, value] of parent.keys) {
        // A block or a value the parent marks {bskipref} is not handed down.
        if (typeof value !== 'string' && value.dir.bskipref) continue
        if (parent.skip.has(key)) continue
        out.keys.set(key, handDown(value))
      }
    }
    for (const [key, value] of child.keys) {
      if (typeof value === 'string') {
        out.keys.set(key, value)
        if (child.skip.has(key)) out.skip.add(key)
        else out.skip.delete(key)
        continue
      }
      const own = parentOf(value, file)
      const base = own || (value.dir.bskipref ? null : out.keys.get(key))
      const merged = merge(typeof base === 'string' ? null : base || null, value, file)
      out.keys.set(key, merged)
    }
    return out
  }

  function resolveNode(node, file) {
    const id = `${file}|${node.name}`
    if (resolved.has(id)) return resolved.get(id)
    if (busy.has(id)) return node // a loop in the shipped data: stop here
    busy.add(id)
    const out = merge(parentOf(node, file), node, file)
    busy.delete(id)
    resolved.set(id, out)
    return out
  }

  return {
    /** The names at the top of a file, in the order written. */
    names(rel) {
      const top = load(rel)
      return top ? [...top.keys.keys()] : []
    },
    /** One entry as written, or null. */
    raw(rel, name) {
      const top = load(rel)
      return top && top.keys.has(name) ? top.keys.get(name) : null
    },
    /** One entry with everything it inherits, or null. */
    entry(rel, name) {
      const top = load(rel)
      if (!top || !top.keys.has(name)) return null
      return resolveNode(top.keys.get(name), top.file)
    },
    /** The names an entry inherits, nearest first, within its own file. */
    chain(rel, name) {
      const top = load(rel)
      const out = []
      let at = top ? top.keys.get(name) : null
      const seen = new Set([name])
      while (at && at.dir.refkey !== undefined && at.dir.refurl === undefined) {
        const next = findEntry(top, at.dir.refkey)
        if (!next || seen.has(next.name)) break
        out.push(next.name)
        seen.add(next.name)
        at = next
      }
      return out
    },
  }
}

/* ── Reading a resolved node ───────────────────────────────────────────────── */

const isNone = (value) => value === '' || value === 'empty' || value === 'Empty' || value === 'None'

/** A plain value of a block, or '' when it is absent, blank or `empty`. */
export function val(node, key) {
  if (!node) return ''
  let at = node
  const parts = key.split('.')
  for (let i = 0; i < parts.length; i++) {
    if (!at || typeof at === 'string') return ''
    at = at.keys.get(parts[i])
  }
  return typeof at === 'string' && !isNone(at) ? at : ''
}

/** A nested block, or null. */
export function sub(node, key) {
  if (!node) return null
  let at = node
  for (const part of key.split('.')) {
    if (!at || typeof at === 'string') return null
    at = at.keys.get(part)
  }
  return at && typeof at !== 'string' ? at : null
}

/** The items of a list block: strings and blocks, empties left out. */
export function items(node, key) {
  const list = key === undefined ? node : sub(node, key)
  if (!list) return []
  const out = []
  for (const value of list.keys.values()) {
    if (typeof value === 'string') {
      if (!isNone(value)) out.push(value)
    } else out.push(value)
  }
  return out
}

/** `1.5`, `0.f`, `12`, `10%` -> a number, or null. */
export function num(text) {
  if (text === undefined || text === null || text === '') return null
  let s = String(text).trim()
  if (s.endsWith('f') || s.endsWith('F')) s = s.slice(0, -1)
  if (s.endsWith('%')) s = s.slice(0, -1)
  if (s.endsWith('.')) s += '0'
  if (s === '') return null
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}

/** `EAmmoCaliber::A545` -> `A545`. */
export function member(text) {
  const at = text.lastIndexOf('::')
  return at === -1 ? text : text.slice(at + 2)
}

/** `Texture2D'/Game/a/b.b'` -> `/Game/a/b`. */
export function assetPath(text) {
  if (!text) return ''
  const open = text.indexOf("'")
  let path = open === -1 ? text : text.slice(open + 1, text.endsWith("'") ? -1 : undefined)
  const slash = path.lastIndexOf('/')
  const dot = path.indexOf('.', slash)
  if (dot !== -1) path = path.slice(0, dot)
  return path
}

/** A resolved node as plain JSON, for looking at the data. */
export function plain(node) {
  if (typeof node === 'string') return node
  const out = {}
  for (const [key, value] of node.keys) out[key] = plain(value)
  return out
}
