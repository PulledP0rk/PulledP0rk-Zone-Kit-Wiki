// Check tools/config-data/pages.json against the census: every unit belongs to
// exactly one page.
//
//   node tools/config-data/plan.mjs            the check
//   node tools/config-data/plan.mjs <slug>     the units of one page, resolved
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const index = JSON.parse(readFileSync(join(here, '..', '..', 'data', 'config-data', 'index.json'), 'utf8'))
const plan = JSON.parse(readFileSync(join(here, 'pages.json'), 'utf8'))
const ids = index.units.map((unit) => unit.id)

function resolve(spec) {
  if (ids.includes(spec)) return [spec]
  if (spec.endsWith('*')) {
    const prefix = spec.slice(0, -1)
    return ids.filter((id) => id.startsWith(prefix) && !id.slice(prefix.length).includes('/'))
  }
  return []
}

const owner = new Map()
let bad = 0
for (const page of plan.pages) {
  page.resolved = []
  for (const spec of page.units) {
    const hits = resolve(spec)
    if (hits.length === 0) {
      console.log(`NO MATCH  ${page.slug}: ${spec}`)
      bad++
    }
    for (const id of hits) {
      if (owner.has(id)) {
        // An exact entry on one page beats a pattern on another.
        if (owner.get(id).exact && !ids.includes(spec)) continue
        if (!owner.get(id).exact && ids.includes(spec)) {
          const loser = plan.pages.find((p) => p.slug === owner.get(id).slug)
          loser.resolved = loser.resolved.filter((other) => other !== id)
        } else {
          console.log(`TWICE     ${id}: ${owner.get(id).slug} and ${page.slug}`)
          bad++
          continue
        }
      }
      owner.set(id, { slug: page.slug, exact: ids.includes(spec) })
      page.resolved.push(id)
    }
  }
}
const loose = ids.filter((id) => !owner.has(id))
for (const id of loose) console.log(`UNPLACED  ${id}`)

const want = process.argv[2]
if (want) {
  const page = plan.pages.find((p) => p.slug === want)
  if (!page) console.log(`no page "${want}"`)
  else {
    const byId = new Map(index.units.map((unit) => [unit.id, unit]))
    console.log(`${page.slug} (${page.title}): ${page.resolved.length} units`)
    for (const id of page.resolved) {
      const unit = byId.get(id)
      console.log(`  ${String(unit.entries).padStart(7)} entries ${String(unit.keys).padStart(5)} keys  ${id}`)
    }
  }
} else {
  for (const page of plan.pages) console.log(`${String(page.resolved.length).padStart(4)} units  ${page.slug}`)
  console.log(`${ids.length} units, ${loose.length} unplaced, ${bad} problems`)
}
process.exit(bad > 0 || loose.length > 0 ? 1 : 0)
