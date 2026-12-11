// Render one config block and print it as plain text, to see what a block will
// show before putting it in a page.
//
//   node tools/config-data/preview.mjs keys "AbilityPrototypes/BoarAbilities, AbilityPrototypes/FleshAbilities"
//   node tools/config-data/preview.mjs kinds "SpawnActorPrototypes/*"
//   node tools/config-data/preview.mjs compare "WeatherPrototypes/*" --rows 20
//   node tools/config-data/preview.mjs keys WeaponData/WeaponGeneralSetupPrototypes "@depth 1"
//
// Arguments after the unit that start with @ are options, as in a page.
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import MarkdownIt from 'markdown-it'
import { createConfigTables } from '../../plugins/config-tables.js'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const tables = createConfigTables({ root, contentDir: path.join(root, 'content'), contentName: 'content' })
const md = new MarkdownIt({ html: false })

const args = process.argv.slice(2)
const rowsAt = args.indexOf('--rows')
const limit = rowsAt === -1 ? 400 : Number(args[rowsAt + 1])
const [kind, spec] = args
const body = args.slice(2).filter((arg) => arg.startsWith('@')).join('\n')

const html = tables.render(md, `config ${kind} ${spec || ''}`, body, { label: 'preview' })

// Tags out, cells separated, one table row per line.
let text = ''
let inTag = false
let tag = ''
for (const ch of html) {
  if (ch === '<') {
    inTag = true
    tag = ''
  } else if (ch === '>') {
    inTag = false
    if (tag === '/tr' || tag === '/p' || tag === '/div' || tag === '/dd') text += '\n'
    else if (tag === '/td' || tag === '/th' || tag === '/dt') text += '  |  '
    else if (tag.startsWith('span class="cfg-type"')) text += '  :'
  } else if (inTag) tag += ch
  else text += ch
}
const decoded = text.split('&lt;').join('<').split('&gt;').join('>').split('&amp;').join('&').split('&quot;').join('"').split('&#39;').join("'")
const lines = decoded.split('\n').filter((line) => line.trim() !== '')
console.log(lines.slice(0, limit).join('\n'))
if (lines.length > limit) console.log(`... ${lines.length - limit} more rows`)
