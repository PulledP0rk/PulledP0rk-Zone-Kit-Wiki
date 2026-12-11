// Check the `config` blocks of one page (or of every Config Data page) without
// a full site build: the unit exists, every note names a real key, the options
// leave something to show.
//
//   node tools/config-data/check-page.mjs content/config/items.md
//   node tools/config-data/check-page.mjs            every page under content/
//
// It renders each block exactly as the build does and prints what fails.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import MarkdownIt from 'markdown-it'
import { createConfigTables } from '../../plugins/config-tables.js'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const contentDir = path.join(root, 'content')
const tables = createConfigTables({ root, contentDir, contentName: 'content' })
const md = new MarkdownIt({ html: false })

function pagesUnder(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) pagesUnder(full, out)
    else if (entry.name.endsWith('.md')) out.push(full)
  }
  return out
}

const wanted = process.argv.slice(2).filter((arg) => !arg.startsWith('--')).map((file) => path.resolve(file))
const pages = wanted.length > 0 ? wanted : pagesUnder(contentDir, [])

let blocks = 0
let failed = 0
for (const file of pages) {
  const label = path.relative(root, file).split('\\').join('/')
  const lines = fs.readFileSync(file, 'utf8').split('\n')
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line.startsWith('```config')) continue
    const info = line.slice(3)
    const at = i + 1
    const body = []
    for (i++; i < lines.length && !lines[i].trim().startsWith('```'); i++) body.push(lines[i])
    blocks++
    try {
      tables.render(md, info, body.join('\n'), { label })
    } catch (error) {
      failed++
      console.log(`FAIL  ${label}:${at}  ${error.message}`)
    }
  }
}

console.log(`${blocks} config block${blocks === 1 ? '' : 's'} in ${pages.length} page${pages.length === 1 ? '' : 's'}, ${failed} failed`)
if (wanted.length === 0) {
  const owed = tables.undocumented()
  console.log(`${owed.length} config unit${owed.length === 1 ? '' : 's'} with no "config file" block yet`)
  if (process.argv.includes('--owed')) for (const id of owed) console.log(`  ${id}`)
}
process.exit(failed > 0 ? 1 : 0)
