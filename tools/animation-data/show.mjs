// Lists what data/animation-data/animations.json holds, one line per rig.
//
//   node tools/animation-data/show.mjs                    every rig
//   node tools/animation-data/show.mjs SK_AK74_Skeleton   one rig's record as JSON
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const data = JSON.parse(readFileSync(join(here, '..', '..', 'data', 'animation-data', 'animations.json'), 'utf8'))

const one = process.argv[2]
if (one) {
  const record = data.rigs[one] || data.collections.find((c) => c.name === one) || (one === data.character.name ? data.character : null)
  console.log(record ? JSON.stringify(record, null, 1) : `nothing named ${one}`)
  process.exit(record ? 0 : 1)
}

const pad = (text, width) => String(text).padEnd(width)
console.log(`dumped ${data.source.dumped} from kit ${data.source.kit}: ${data.order.length} rigs, player ${data.character.name} (${data.character.bones.length} bones), ${data.collections.length} collection(s)`)
for (const name of data.order) {
  const r = data.rigs[name]
  const fp = r.clips.filter((c) => c.view === 'fp').length
  const tp = r.clips.filter((c) => c.view === 'tp').length
  console.log(pad(name, 40) + pad(r.category, 10) + pad(r.word || '-', 12) + pad(`bones ${r.bones.length}`, 10) + pad(`sockets ${r.sockets.length}`, 12) + pad(`clips ${r.clips.length} (fp ${fp}, tp ${tp})`, 28) + pad(`player ${r.playerClips}`, 12) + r.weapons.slice(0, 3).join(' ') + (r.weapons.length > 3 ? ` +${r.weapons.length - 3}` : ''))
}
for (const c of data.collections) console.log(`collection ${c.name} (${c.cls}, kit ${c.kit})`)
