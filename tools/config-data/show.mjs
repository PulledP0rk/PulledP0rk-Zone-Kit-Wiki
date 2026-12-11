// Print what the census knows, as text. For whoever writes a Config Data page.
//
//   node tools/config-data/show.mjs                 every unit, one line each
//   node tools/config-data/show.mjs <unit id>       one unit's keys
//   node tools/config-data/show.mjs <unit id> --depth 2 --values 12
//   node tools/config-data/show.mjs --enum EItemType
import { readFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const dataDir = join(here, '..', '..', 'data', 'config-data')
const index = JSON.parse(readFileSync(join(dataDir, 'index.json'), 'utf8'))

const args = process.argv.slice(2)
const option = (name, fallback) => {
  const at = args.indexOf(name)
  return at === -1 ? fallback : args[at + 1]
}

if (args[0] === '--enum') {
  const enums = JSON.parse(readFileSync(join(dataDir, 'enums.json'), 'utf8'))
  const found = enums.types[args[1]]
  if (!found) console.log(`no enum ${args[1]}`)
  else console.log(`${args[1]} (${found.members.length}): ${found.members.join(', ')}`)
  process.exit(0)
}

if (args.length === 0 || args[0].startsWith('--')) {
  console.log(`game ${index.game}: ${index.files.toLocaleString('en-US')} files, ${index.units.length} units`)
  console.log(`${'files'.padStart(7)} ${'KB'.padStart(8)} ${'entries'.padStart(8)} ${'keys'.padStart(6)}  unit`)
  for (const unit of index.units) {
    console.log(`${String(unit.files).padStart(7)} ${(unit.bytes / 1024).toFixed(1).padStart(8)} ${String(unit.entries).padStart(8)} ${String(unit.keys).padStart(6)}  ${unit.id}`)
  }
  process.exit(0)
}

const entry = index.units.find((unit) => unit.id === args[0])
if (!entry) {
  console.error(`no unit "${args[0]}". Run with no arguments to list them.`)
  process.exit(1)
}
const unit = JSON.parse(readFileSync(join(dataDir, 'units', entry.file), 'utf8'))
const depth = Number(option('--depth', '99'))
const shown = Number(option('--values', '8'))
const enumsFile = join(dataDir, 'enums.json')
const enums = existsSync(enumsFile) ? JSON.parse(readFileSync(enumsFile, 'utf8')).types : {}

console.log(`# ${unit.id}`)
console.log(`files ${unit.files}, ${(unit.bytes / 1024).toFixed(1)} KB, entries ${unit.entries}${unit.named ? ' (named sections)' : ''}`)
if (unit.paths.length <= 12) console.log(`paths: ${unit.paths.join(', ')}`)
if (unit.subdirs) console.log(`subfolders: ${unit.subdirs.slice(0, 14).map((s) => `${s.name} ${s.count}`).join(', ')}${unit.subdirs.length > 14 ? ` ... (${unit.subdirs.length})` : ''}`)
console.log(`entries: ${unit.entryNames.slice(0, 14).join(', ')}${unit.entries > 14 ? ' ...' : ''}`)
if (unit.parents.length > 0) console.log(`inherited from (same file): ${unit.parents.slice(0, 14).map((p) => `${p.name} x${p.count}`).join(', ')}`)
if (unit.refurls.length > 0) console.log(`inherits across files: ${unit.refurls.slice(0, 8).map((p) => `${p.target} x${p.count}`).join(' | ')}`)
if (unit.usedBy) {
  const by = new Map()
  for (const ref of unit.usedBy) by.set(ref.unit, [...(by.get(ref.unit) || []), ref.key])
  console.log('referred to by:')
  for (const [id, keys] of by) console.log(`  ${id}: ${keys.slice(0, 6).join(', ')}${keys.length > 6 ? ' ...' : ''}`)
}
if (unit.problems) console.log(`problems: ${JSON.stringify(unit.problems)}`)
if (unit.kinds) {
  console.log(`kinds by ${unit.by}:`)
  for (const kind of unit.kinds.slice(0, 60)) console.log(`  ${String(kind.entries).padStart(7)}  ${kind.value}`)
}
console.log('')

function describe(row) {
  const parts = []
  const kinds = row.kinds ? Object.entries(row.kinds).sort((a, b) => b[1] - a[1]) : []
  if (row.structs && kinds.length === 0) parts.push('struct')
  else parts.push(kinds.map(([kind, count]) => (kinds.length > 1 ? `${kind}:${count}` : kind)).join(' '))
  if (row.enums) {
    for (const type of Object.keys(row.enums)) {
      const known = enums[type]
      parts.push(known ? `${type}{${known.members.join(' ')}}` : type)
    }
  }
  if (row.assets) parts.push(Object.keys(row.assets).join('/'))
  if (row.min !== undefined) parts.push(`${row.min}..${row.max}`)
  if (row.refs) parts.push(`-> ${row.refs.map((ref) => `${ref.unit} ${Math.round(ref.share * 100)}%`).join(', ')}`)
  if (row.values && !(row.enums && Object.keys(row.enums).length === 1 && !row.kinds.name)) {
    const list = row.values.slice(0, shown).map(([value, count]) => `${value === '' ? '(blank)' : value}(${count})`)
    parts.push(`[${list.join(' ')}${row.distinct > shown ? ` +${row.distinct - shown}${row.more ? '+' : ''}` : ''}]`)
  } else if (row.values) {
    const member = (value) => (value.includes('::') ? value.slice(value.indexOf('::') + 2) : value)
    parts.push(`used: ${row.values.slice(0, 30).map(([value, count]) => `${member(value)}(${count})`).join(' ')}`)
  }
  if (row.names) parts.push(`names(${row.nameCount}): ${row.names.slice(0, 10).join(' ')}`)
  if (row.skip) parts.push('{bskipref}')
  if (row.remarks) parts.push(`// ${row.remarks.join(' | ')}`)
  return parts.join('  ')
}

for (const row of unit.keys) {
  const level = row.path.split('.').length + row.path.split('[]').length - 2
  if (level >= depth) continue
  console.log(`${row.path}  x${row.n}  ${describe(row)}`)
}
