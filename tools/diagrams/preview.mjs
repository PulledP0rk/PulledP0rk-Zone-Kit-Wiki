// A picture of a diagram as the site draws it, for looking at before it goes
// on a page: the SVG with the site's dg-* styles and fonts, photographed by
// headless Chrome.
//
//   node tools/diagrams/preview.mjs <out folder> <file.svg> [...]
//
// Writes <out folder>/<name>.png for each SVG and prints the paths. Needs
// Google Chrome (the fonts load from Google Fonts, as on the site).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join, dirname, basename, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..', '..')
const [outDir, ...svgs] = process.argv.slice(2)
if (!outDir || !svgs.length) {
  console.error('usage: node tools/diagrams/preview.mjs <out folder> <file.svg> [...]')
  process.exit(1)
}
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(existsSync)
if (!chrome) {
  console.error('Google Chrome was not found')
  process.exit(1)
}
const css = readFileSync(join(root, 'src', 'index.css'), 'utf8')
// The colour and font variables, and the diagram kit itself.
const vars = css.split('\n').filter((l) => l.trim().startsWith('--')).join('\n')
const start = css.indexOf('.dg-line {')
const end = css.indexOf('@tailwind utilities;')
const kit = css.slice(start, end)
mkdirSync(resolve(outDir), { recursive: true })
for (const file of svgs) {
  const svg = readFileSync(file, 'utf8')
  const vb = svg.slice(svg.indexOf('viewBox="') + 9).split('"')[0].split(' ').map(Number)
  const height = Math.ceil(vb[3]) + 40
  const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@300;400;500;600;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<style>:root{${vars}} html,body{margin:0;background:#000} .wrap{padding:20px;width:800px} svg{display:block;width:800px;height:auto;font-family:var(--font-display);overflow:visible} ${kit}</style>
</head><body><div class="wrap">${svg}</div></body></html>`
  const name = basename(file, '.svg')
  const htmlFile = join(resolve(outDir), `${name}.html`)
  const png = join(resolve(outDir), `${name}.png`)
  writeFileSync(htmlFile, html)
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--window-size=840,${height}`, '--virtual-time-budget=4000', `--screenshot=${png}`, pathToFileURL(htmlFile).href], { stdio: 'ignore' })
  console.log(png)
}
