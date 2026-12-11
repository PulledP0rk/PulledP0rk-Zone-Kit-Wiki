/**
 * table-kit: the few helpers the data-table plugins share
 * (weapon-tables.js, animation-tables.js).
 *
 * Project rule: no regular expressions. Everything here is plain string logic.
 */

function isLowerAlnum(ch) {
  return (ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9')
}

/** `GunAK74_ST` -> `gunak74-st`: a name as the tail of an anchor. */
export function slugify(text) {
  let out = ''
  let gap = false
  for (const ch of text.toLowerCase()) {
    if (isLowerAlnum(ch)) {
      if (gap && out) out += '-'
      out += ch
      gap = false
    } else gap = true
  }
  return out || 'x'
}

/** `3 bones`, `1 bone`. */
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

/** Thousands separated, as the tables print counts. */
export const count = (n) => n.toLocaleString('en-US')

/**
 * The most items a list in a table cell gives before the rest go behind a
 * disclosure. Above OPEN_SET the values are not a set to choose from: they
 * are one per entry (positions, GUIDs, each entry's own name), and the cell
 * says so instead of printing twenty thousand of them.
 */
export const OPEN_SET = 2000

/**
 * A list that may be long. The first `show` items stand in the cell; the rest
 * are in the page too, behind a disclosure that opens in place (`.more` in
 * index.css). Nothing is cut. `items` are HTML strings.
 */
export function moreList(items, show, join = ', ') {
  if (items.length <= show) return items.join(join)
  const rest = items.length - show
  return `${items.slice(0, show).join(join)}<details class="more"><summary><span class="more__closed">and ${count(rest)} more</span><span class="more__open">the other ${count(rest)}</span></summary><span class="more__rest">${items.slice(show).join(join)}</span></details>`
}