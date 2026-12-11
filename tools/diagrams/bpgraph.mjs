// Blueprint snippets as diagrams: a graph described in JSON, drawn as an SVG
// in the wiki's diagram kit (the dg-* classes; no colours, no fonts).
//
//   node tools/diagrams/bpgraph.mjs <spec.json | folder> [...]
//   npm run diagrams:bp -- diagrams/console
//
// Each spec writes the SVG named by its "out" (a path under public/media/).
// The script prints each figure's size and refuses a spec whose nodes
// overlap, whose wires name a missing pin, or that is wider than 800.
//
// A spec:
// {
//   "out": "public/media/console/bp-execute-console-command.svg",
//   "nodes": [
//     { "id": "begin", "kind": "event", "title": "Event BeginPlay", "x": 0, "y": 0,
//       "out": [{ "id": "then", "exec": true }] },
//     { "id": "pc", "kind": "pure", "title": "Get Player Controller", "x": 0, "y": 120,
//       "in": [{ "id": "i", "name": "Player Index", "type": "int", "value": "0" }],
//       "out": [{ "id": "rv", "name": "Return Value", "type": "Player Controller" }] },
//     { "id": "run", "kind": "call", "title": "Execute Console Command", "subtitle": "Kismet System Library",
//       "x": 260, "y": 0,
//       "in": [{ "id": "in", "exec": true },
//              { "id": "cmd", "name": "Command", "type": "string", "value": "XSpawnItemNearPlayerBySID GunAK74_ST" },
//              { "id": "pl", "name": "Specific Player", "type": "Player Controller" }],
//       "out": [{ "id": "then", "exec": true }] }
//   ],
//   "links": [["begin.then", "run.in"], ["pc.rv", "run.pl"]],
//   "comments": [{ "text": "Runs once", "nodes": ["begin", "run"] }],
//   "badges": [{ "n": 1, "at": "run.cmd" }, { "n": 2, "at": "pc" }],
//   "labels": [{ "x": 10, "y": 300, "text": "A note", "cls": "small" }]
// }
//
// Node kinds and the word above their title: event EVENT, custom CUSTOM EVENT,
// override OVERRIDE, call (none), pure PURE, macro MACRO, get / set (variable:
// GET / SET), return RETURN, input FUNCTION INPUT, latent LATENT. "eyebrow"
// sets the word yourself; "subtitle" adds a fine line under the title (the
// class it belongs to, for example). Pins: "exec": true for an execution pin;
// otherwise "name" and "type" (words, since a diagram has no colours), an
// optional literal "value", and "array": true for a list.
// Coordinates are the top-left of each node, in the 800-wide figure; the
// script adds the margin. "width" on a node forces its width.
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..', '..')
const MAX_WIDTH = 800
const MARGIN = 12

// Letter widths of the site's fonts, measured in the browser (px per letter).
const FONTS = {
  title: { avg: 8.13, wide: 13.11 },
  body: { avg: 6.82, wide: 11.22 },
  small: { avg: 5.78, wide: 9.49 },
  mono: { avg: 6.73, wide: 6.73 },
  eyebrow: { avg: 8.86, wide: 11.81 },
}
const textWidth = (s, font) => {
  const f = FONTS[font]
  let w = 0
  for (const ch of String(s)) {
    const upper = ch >= 'A' && ch <= 'Z'
    w += upper ? f.avg + (f.wide - f.avg) * 0.55 : ch === ' ' ? f.avg * 0.55 : ch === 'i' || ch === 'l' || ch === '.' || ch === ',' ? f.avg * 0.55 : f.avg
  }
  return Math.ceil(w * 1.06)
}
const esc = (s) => String(s).split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;').split('"').join('&quot;')

const EYEBROW = { event: 'Event', custom: 'Custom event', override: 'Override', pure: 'Pure', macro: 'Macro', get: 'Get', set: 'Set', return: 'Return', input: 'Function input', latent: 'Latent', call: '' }

// Node geometry.
const PAD = 10
const ROW = 24
const PIN = 12 // room for the pin glyph at the edge
const GAP = 24 // between the input and output columns
const VALUE_PAD = 6

function measure(node) {
  const kind = node.kind || 'call'
  if (!(kind in EYEBROW)) throw new Error(`node ${node.id}: unknown kind "${kind}"`)
  const eyebrow = node.eyebrow !== undefined ? node.eyebrow : EYEBROW[kind]
  const ins = node.in || []
  const outs = node.out || []
  const compact = (kind === 'get' && ins.length === 0) || node.compact
  // header
  let headH = PAD
  if (eyebrow && !compact) headH += 13
  headH += 15
  if (node.subtitle) headH += 14
  headH += 8
  const compactType = compact && outs[0] && outs[0].type ? (outs[0].array ? `${outs[0].type} array` : outs[0].type) : ''
  let headW = Math.max(textWidth(node.title, 'title') + (compactType ? 10 + textWidth(compactType, 'mono') : 0), eyebrow && !compact ? textWidth(eyebrow.toUpperCase(), 'eyebrow') : 0, node.subtitle ? textWidth(node.subtitle, 'small') : 0)
  // rows: exec pins first, in the order given
  const label = (p) => (p.exec ? (p.name ? textWidth(p.name, 'small') : 0) : textWidth(p.name || '', 'small') + (p.type ? 9 + textWidth(p.array ? `${p.type} array` : p.type, 'mono') : 0))
  const valueW = (p) => (p.value !== undefined ? textWidth(p.value, 'mono') + VALUE_PAD * 2 : 0)
  const rows = Math.max(ins.length, outs.length)
  // a long value goes on its own line under its pin
  const ownLine = (p) => p.value !== undefined && valueW(p) + label(p) > 300
  let bodyW = 0
  const extra = ins.filter(ownLine).length
  for (let i = 0; i < rows; i++) {
    const a = ins[i]
    const b = outs[i]
    const left = a ? PIN + label(a) + (a.value !== undefined && !ownLine(a) ? 8 + valueW(a) : 0) : 0
    const right = b ? PIN + label(b) : 0
    bodyW = Math.max(bodyW, left + (left && right ? GAP : 0) + right)
    if (a && ownLine(a)) bodyW = Math.max(bodyW, PIN + valueW(a))
  }
  const width = node.width || Math.max(140, Math.ceil(Math.max(headW, bodyW) + PAD * 2))
  const height = compact ? headH + Math.max(0, rows - 1) * ROW + 4 : headH + rows * ROW + extra * ROW + 6
  return { kind, eyebrow, compact, compactType, headH, width, height, ins, outs, ownLine, valueW, label }
}

function render(spec, file) {
  const problems = []
  const nodes = new Map()
  for (const n of spec.nodes) {
    if (nodes.has(n.id)) problems.push(`two nodes are named ${n.id}`)
    const m = measure(n)
    nodes.set(n.id, { ...n, ...m, x: n.x + MARGIN, y: n.y + MARGIN })
  }
  // Pin positions.
  const pins = new Map() // "node.pin" -> { x, y, side, exec }
  for (const n of nodes.values()) {
    let row = 0
    const yOf = (i, extraBefore) => n.y + n.headH + (n.compact ? -n.headH / 2 - 2 : ROW / 2 + 2) + (i + extraBefore) * ROW
    let extraBefore = 0
    n.inRows = []
    for (let i = 0; i < n.ins.length; i++) {
      const p = n.ins[i]
      const y = n.compact ? n.y + n.height / 2 : yOf(i, extraBefore)
      pins.set(`${n.id}.${p.id}`, { x: n.x, y, side: 'in', exec: !!p.exec, p })
      n.inRows.push(y)
      if (n.ownLine(p)) extraBefore++
    }
    n.outRows = []
    for (let i = 0; i < n.outs.length; i++) {
      const p = n.outs[i]
      const y = n.compact ? n.y + n.height / 2 : yOf(i, 0)
      pins.set(`${n.id}.${p.id}`, { x: n.x + n.width, y, side: 'out', exec: !!p.exec, p })
      n.outRows.push(y)
    }
    if (n.compact && n.outs.length) n.height = Math.max(n.height, 34)
  }
  const linked = new Set()
  const links = []
  for (const [a, b] of spec.links || []) {
    const pa = pins.get(a)
    const pb = pins.get(b)
    if (!pa) { problems.push(`a wire starts at ${a}, which is not a pin`); continue }
    if (!pb) { problems.push(`a wire ends at ${b}, which is not a pin`); continue }
    if (pa.side !== 'out') problems.push(`a wire starts at ${a}, an input`)
    if (pb.side !== 'in') problems.push(`a wire ends at ${b}, an output`)
    if (pa.exec !== pb.exec) problems.push(`a wire joins an execution pin and a data pin: ${a} to ${b}`)
    linked.add(a)
    linked.add(b)
    links.push([pa, pb])
  }
  // Overlaps and size.
  const list = [...nodes.values()]
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i]
      const b = list[j]
      if (a.x < b.x + b.width + 8 && b.x < a.x + a.width + 8 && a.y < b.y + b.height + 8 && b.y < a.y + a.height + 8) problems.push(`nodes ${a.id} and ${b.id} overlap or touch: ${box(a)} and ${box(b)} (keep 8 apart)`)
    }
  }
  const comments = (spec.comments || []).map((c) => {
    const ns = c.nodes.map((id) => nodes.get(id)).filter(Boolean)
    if (ns.length !== c.nodes.length) problems.push(`a comment names a node that does not exist: ${c.nodes.join(', ')}`)
    const x = Math.min(...ns.map((n) => n.x)) - 10
    const y = Math.min(...ns.map((n) => n.y)) - 26
    const x2 = Math.max(...ns.map((n) => n.x + n.width)) + 10
    const y2 = Math.max(...ns.map((n) => n.y + n.height)) + 10
    return { x, y, w: x2 - x, h: y2 - y, text: c.text }
  })
  let maxX = 0
  let maxY = 0
  let minX = Infinity
  let minY = Infinity
  for (const n of list) { maxX = Math.max(maxX, n.x + n.width); maxY = Math.max(maxY, n.y + n.height); minX = Math.min(minX, n.x); minY = Math.min(minY, n.y) }
  for (const c of comments) { maxX = Math.max(maxX, c.x + c.w); maxY = Math.max(maxY, c.y + c.h); minX = Math.min(minX, c.x); minY = Math.min(minY, c.y) }
  for (const l of spec.labels || []) { maxX = Math.max(maxX, l.x + MARGIN + textWidth(l.text, l.cls === 'body' ? 'body' : 'small')); maxY = Math.max(maxY, l.y + MARGIN + 6) }
  if (minX < 0 || minY < 0) problems.push(`something starts outside the figure (left ${Math.round(minX)}, top ${Math.round(minY)}): move it right or down`)
  const width = Math.ceil(maxX + MARGIN)
  const height = Math.ceil(maxY + MARGIN + 4)
  if (width > MAX_WIDTH) problems.push(`the figure is ${width} wide; the most is ${MAX_WIDTH}. Move nodes down, or shorten values`)

  // Drawing.
  const out = []
  out.push(`<svg viewBox="0 0 ${MAX_WIDTH} ${height}" xmlns="http://www.w3.org/2000/svg">`)
  for (const c of comments) {
    out.push(`  <rect class="dg-line dg-line--dash" x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="4"/>`)
    out.push(`  <text class="dg-eyebrow" x="${c.x + 10}" y="${c.y + 15}">${esc(c.text)}</text>`)
  }
  for (const [a, b] of links) {
    const dx = Math.max(40, Math.abs(b.x - a.x) / 2)
    const cls = a.exec ? 'dg-line dg-line--bright' : 'dg-line'
    out.push(`  <path class="${cls}" d="M${r(a.x + 1)} ${r(a.y)} C${r(a.x + dx)} ${r(a.y)} ${r(b.x - dx)} ${r(b.y)} ${r(b.x - 1)} ${r(b.y)}"/>`)
  }
  for (const n of list) {
    out.push(`  <rect class="dg-plate" x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" rx="4"/>`)
    out.push(`  <rect class="dg-line" x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" rx="4"/>`)
    let ty = n.y + PAD
    if (n.eyebrow && !n.compact) { ty += 10; out.push(`  <text class="dg-eyebrow" x="${n.x + PAD}" y="${ty}">${esc(n.eyebrow)}</text>`); ty += 3 }
    ty += 13
    const titleX = n.compact ? n.x + (n.ins.length ? PIN + 4 : PAD) : n.x + PAD
    if (n.compact) ty = n.y + n.height / 2 + 5
    out.push(`  <text class="dg-title" x="${titleX}" y="${r(ty)}">${esc(n.title)}</text>`)
    if (n.compactType) out.push(`  <text class="dg-mono" x="${r(titleX + textWidth(n.title, 'title') + 10)}" y="${r(ty)}">${esc(n.compactType)}</text>`)
    if (n.subtitle) { ty += 14; out.push(`  <text class="dg-small" x="${n.x + PAD}" y="${r(ty)}">${esc(n.subtitle)}</text>`) }
    if (!n.compact && (n.ins.length || n.outs.length)) out.push(`  <path class="dg-line dg-line--faint" d="M${n.x} ${r(n.y + n.headH)} H${n.x + n.width}"/>`)
    n.ins.forEach((p, i) => {
      const key = `${n.id}.${p.id}`
      const y = n.inRows[i]
      out.push(pinGlyph(n.x + 6, y, p.exec, linked.has(key), 'in'))
      if (n.compact) return
      let x = n.x + PIN + 4
      if (p.name) { out.push(`  <text class="dg-small dg-small--bright" x="${x}" y="${r(y + 4)}">${esc(p.name)}</text>`); x += textWidth(p.name, 'small') + 9 }
      if (!p.exec && p.type) { const tp = p.array ? `${p.type} array` : p.type; out.push(`  <text class="dg-mono" x="${x}" y="${r(y + 4)}">${esc(tp)}</text>`); x += textWidth(tp, 'mono') }
      if (p.value !== undefined) {
        const w = n.valueW(p)
        const own = n.ownLine(p)
        const vx = own ? n.x + PIN + 4 : x + 8
        const vy = own ? y + ROW : y
        out.push(`  <rect class="dg-line dg-line--faint" x="${r(vx)}" y="${r(vy - 9)}" width="${r(w)}" height="18" rx="2"/>`)
        out.push(`  <text class="dg-mono" x="${r(vx + VALUE_PAD)}" y="${r(vy + 4)}">${esc(p.value)}</text>`)
      }
    })
    n.outs.forEach((p, i) => {
      const key = `${n.id}.${p.id}`
      const y = n.outRows[i]
      out.push(pinGlyph(n.x + n.width - 6, y, p.exec, linked.has(key), 'out'))
      if (n.compact) return
      let x = n.x + n.width - PIN - 4
      if (p.name) { out.push(`  <text class="dg-small dg-small--bright" x="${x}" y="${r(y + 4)}" text-anchor="end">${esc(p.name)}</text>`); x -= textWidth(p.name, 'small') + 9 }
      if (!p.exec && p.type) { const tp = p.array ? `${p.type} array` : p.type; out.push(`  <text class="dg-mono" x="${x}" y="${r(y + 4)}" text-anchor="end">${esc(tp)}</text>`) }
    })
  }
  for (const b of spec.badges || []) {
    let x
    let y
    const pin = pins.get(b.at)
    const node = nodes.get(b.at)
    if (pin) { x = pin.side === 'in' ? pin.x - 18 : pin.x + 18; y = pin.y }
    else if (node) { x = node.x + node.width - 4; y = node.y - 2 }
    else { problems.push(`badge ${b.n} points at ${b.at}, which is neither a node nor a pin`); continue }
    if (b.dx) x += b.dx
    if (b.dy) y += b.dy
    out.push(`  <circle class="dg-badge" cx="${r(x)}" cy="${r(y)}" r="9"/>`)
    out.push(`  <text class="dg-badge-text" x="${r(x)}" y="${r(y + 4)}" text-anchor="middle">${esc(b.n)}</text>`)
  }
  for (const l of spec.labels || []) {
    const cls = l.cls === 'body' ? 'dg-body' : l.cls === 'eyebrow' ? 'dg-eyebrow' : l.cls === 'mono' ? 'dg-mono' : 'dg-small'
    out.push(`  <text class="${cls}" x="${l.x + MARGIN}" y="${l.y + MARGIN}">${esc(l.text)}</text>`)
  }
  out.push('</svg>')
  return { svg: `${out.join('\n')}\n`, width, height, problems }
}

const r = (v) => Math.round(v * 10) / 10
// Where a node is, in the spec's own coordinates.
const box = (n) => `x ${n.x - MARGIN} to ${n.x - MARGIN + n.width}, y ${n.y - MARGIN} to ${n.y - MARGIN + n.height}`

// Execution pin: an arrow pointing right. Data pin: a circle. Filled when wired.
function pinGlyph(x, y, exec, wired, side) {
  if (exec) {
    const d = `M${r(x - 5)} ${r(y - 5)} H${r(x + 1)} L${r(x + 6)} ${r(y)} L${r(x + 1)} ${r(y + 5)} H${r(x - 5)} Z`
    return wired ? `  <path class="dg-glyph" d="${d}"/>` : `  <path class="dg-line dg-line--bright" d="${d}"/>`
  }
  return wired ? `  <circle class="dg-glyph" cx="${r(x)}" cy="${r(y)}" r="4"/>` : `  <circle class="dg-ring" cx="${r(x)}" cy="${r(y)}" r="4"/>`
}

// ── Command line ─────────────────────────────────────────────────────────────
const files = []
for (const arg of process.argv.slice(2)) {
  const p = resolve(arg)
  if (statSync(p).isDirectory()) {
    for (const f of readdirSync(p)) if (f.endsWith('.json')) files.push(join(p, f))
  } else files.push(p)
}
if (!files.length) {
  console.error('usage: node tools/diagrams/bpgraph.mjs <spec.json | folder> [...]')
  process.exit(1)
}
let failed = 0
for (const file of files) {
  let spec
  try {
    spec = JSON.parse(readFileSync(file, 'utf8'))
  } catch (e) {
    console.log(`FAIL ${file}: not JSON (${e.message})`)
    failed++
    continue
  }
  if (!spec.out || !spec.out.startsWith('public/media/') || !spec.out.endsWith('.svg')) {
    console.log(`FAIL ${file}: "out" must be a path like public/media/<section>/bp-<name>.svg`)
    failed++
    continue
  }
  let res
  try {
    res = render(spec, file)
  } catch (e) {
    console.log(`FAIL ${file}: ${e.message}`)
    failed++
    continue
  }
  if (res.problems.length) {
    console.log(`FAIL ${file}`)
    for (const p of res.problems) console.log(`  ${p}`)
    failed++
    continue
  }
  const outFile = join(root, ...spec.out.split('/'))
  mkdirSync(dirname(outFile), { recursive: true })
  writeFileSync(outFile, res.svg)
  console.log(`ok   ${spec.out}  ${res.width} x ${res.height}`)
}
process.exit(failed ? 1 : 0)
