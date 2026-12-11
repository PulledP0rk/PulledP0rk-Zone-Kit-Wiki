// Prints one config entry with everything it inherits, as JSON.
//
//   node tools/weapon-data/peek.mjs <GameData folder> <file> <entry> [--raw]
//   node tools/weapon-data/peek.mjs <GameData> ItemPrototypes/WeaponPrototypes.cfg GunAK74_ST
//
// `--raw` prints the entry as written, without its parents.
import { createReader, plain } from './cfg.mjs'

const args = process.argv.slice(2).filter((arg) => !arg.startsWith('--'))
const raw = process.argv.includes('--raw')
const [root, file, name] = args
if (!root || !file) {
  console.error('usage: node tools/weapon-data/peek.mjs <GameData folder> <file> [entry] [--raw]')
  process.exit(1)
}
const reader = createReader(root)
if (!name) {
  console.log(reader.names(file).join('\n'))
} else {
  const node = raw ? reader.raw(file, name) : reader.entry(file, name)
  if (!node) {
    console.error(`no entry ${name} in ${file}`)
    process.exit(1)
  }
  console.log(JSON.stringify(plain(node), null, 1))
}
