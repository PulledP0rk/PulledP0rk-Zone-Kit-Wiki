// Lists what data/weapon-data/weapons.json holds, one line per weapon.
//
//   node tools/weapon-data/show.mjs            every weapon
//   node tools/weapon-data/show.mjs GunAK74_ST one weapon's record as JSON
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const data = JSON.parse(readFileSync(join(here, '..', '..', 'data', 'weapon-data', 'weapons.json'), 'utf8'))

const one = process.argv[2]
if (one) {
  const record = data.weapons[one] || data.attachments[one] || data.upgrades[one] || data.effects[one] || data.ammo[one]
  console.log(record ? JSON.stringify(record, null, 1) : `nothing named ${one}`)
  process.exit(record ? 0 : 1)
}

const get = (rows, key) => {
  const row = rows.find((r) => r[0] === key)
  return row ? row[1] : ''
}
const fromSetup = (weapon, key) => {
  for (const group of weapon.setup) {
    const value = get(group.rows, key)
    if (value !== '') return value
  }
  return ''
}
const pad = (text, width) => String(text).padEnd(width)
console.log(`game ${data.game}: ${data.order.length} weapons, ${data.attachOrder.length} attachments, ${Object.keys(data.upgrades).length} upgrades, ${Object.keys(data.effects).length} effects`)
for (const sid of data.order) {
  const w = data.weapons[sid]
  console.log(
    pad(sid, 28) + pad(w.kind, 9) + pad(w.class, 8) + pad(w.name || '-', 22) + pad(fromSetup(w, 'AmmoCaliber').split('::').pop(), 12) +
    pad(`mag ${fromSetup(w, 'MaxAmmo')}`, 9) + pad(`int ${fromSetup(w, 'FireInterval')}`, 11) + pad(`dmg ${get(w.player, 'BaseDamage')}/${get(w.npc, 'BaseDamage')}`, 16) +
    pad(`att ${w.attachments.length}`, 8) + pad(`upg ${w.upgrades.length}`, 8) + (w.base !== sid ? `of ${w.base} (${(w.changes || []).length} changes)` : `${w.variants.length} variants`),
  )
}
