/**
 * Search, without a server: the index is a module built from every page
 * (plugins/wiki-content.js, `virtual:wiki-search`), fetched the first time the
 * reader goes to the search field. Matching is plain substring search over a
 * few thousand short texts, which a browser does in a millisecond or two.
 *
 * Project rule: no regular expressions. Words are found with `indexOf`.
 */

/** A query shorter than this would match almost everything. */
export const MIN_QUERY = 2
/** How many results the panel shows. The results page shows them all. */
export const RESULT_LIMIT = 24
/** The page that lists every result of a query. */
export const resultsHref = (query) => `/search?q=${encodeURIComponent(query.trim())}`
/** Characters of surrounding text shown with a result. */
const SNIPPET = { before: 36, length: 132 }
const MAX_TERMS = 6

let pending = null

/** The prepared index. Resolves once; later calls reuse it. */
export function loadSearchIndex() {
  if (!pending) pending = import('virtual:wiki-search').then((mod) => prepare(mod.default))
  return pending
}

function prepare(index) {
  return index.entries.map(([number, id, heading, text]) => {
    const page = index.pages[number]
    return {
      href: id ? `${page.path}#${id}` : page.path,
      path: page.path,
      title: page.title,
      section: page.section,
      heading,
      text,
      // The page's own entry stands for the whole page.
      isPage: id === '',
      lowTitle: page.title.toLowerCase(),
      lowHeading: heading.toLowerCase(),
      lowText: text.toLowerCase(),
    }
  })
}

function isWordChar(ch) {
  return (ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9') || ch === '_'
}

/** Does the match at `at` begin a word? And does it end one? */
function startsWord(text, at) {
  return at === 0 || !isWordChar(text[at - 1])
}
function wholeWord(text, at, length) {
  return startsWord(text, at) && (at + length >= text.length || !isWordChar(text[at + length]))
}

function termsOf(query) {
  const terms = []
  for (const piece of query.toLowerCase().split(' ')) {
    const term = piece.trim()
    if (term !== '' && !terms.includes(term) && terms.length < MAX_TERMS) terms.push(term)
  }
  return terms
}

/**
 * How well an entry answers the terms, or 0 when a term is missing from it.
 * Every term must be found somewhere. A heading beats body text, a page's own
 * title beats a heading inside it, and a whole word beats a part of one, so a
 * config key typed in full ranks the table that documents it first.
 */
function score(entry, terms) {
  let total = 0
  for (const term of terms) {
    const inHeading = entry.lowHeading.indexOf(term)
    const inTitle = entry.lowTitle.indexOf(term)
    const inText = entry.lowText.indexOf(term)
    if (inHeading === -1 && inTitle === -1 && inText === -1) return 0
    if (inHeading !== -1) {
      total += 40
      if (startsWord(entry.lowHeading, inHeading)) total += 10
      if (entry.lowHeading === term) total += 30
    }
    if (inTitle !== -1) {
      total += entry.isPage ? 50 : 12
      if (entry.isPage && entry.lowTitle === term) total += 40
    }
    if (inText !== -1) {
      total += 6
      if (wholeWord(entry.lowText, inText, term.length)) total += 14
      // `Key: what it does` is how a config table's note reads in the index.
      // The place that explains a key outranks a place that only uses it.
      if (entry.lowText.includes(`${term}:`)) total += 10
    }
  }
  return total
}

/**
 * The stretch of an entry's text around the first term found in it, cut into
 * runs: `{ text, hit }`, where `hit` marks a matched term. Rendered as text
 * nodes and <mark>s, never as HTML.
 */
function snippetOf(entry, terms) {
  let first = -1
  for (const term of terms) {
    const at = entry.lowText.indexOf(term)
    if (at !== -1 && (first === -1 || at < first)) first = at
  }
  let start = first === -1 ? 0 : Math.max(0, first - SNIPPET.before)
  // Begin on a word, not in the middle of one.
  if (start > 0) {
    const space = entry.text.indexOf(' ', start)
    if (space !== -1 && space < (first === -1 ? start + 24 : first)) start = space + 1
  }
  let end = Math.min(entry.text.length, start + SNIPPET.length)
  if (end < entry.text.length) {
    const space = entry.text.lastIndexOf(' ', end)
    if (space > start + SNIPPET.length / 2) end = space
  }
  const shown = entry.text.slice(start, end)
  const low = shown.toLowerCase()

  // Mark every place a term occurs. Longer terms first, so "armor" does not
  // claim the start of "armorpiercing" when both were typed.
  const marks = new Array(shown.length).fill(false)
  for (const term of [...terms].sort((a, b) => b.length - a.length)) {
    for (let at = low.indexOf(term); at !== -1; at = low.indexOf(term, at + term.length)) {
      for (let i = at; i < at + term.length; i++) marks[i] = true
    }
  }
  const runs = []
  if (start > 0) runs.push({ text: '… ', hit: false })
  for (let i = 0; i < shown.length; ) {
    let j = i
    while (j < shown.length && marks[j] === marks[i]) j++
    runs.push({ text: shown.slice(i, j), hit: marks[i] })
    i = j
  }
  if (end < entry.text.length) runs.push({ text: ' …', hit: false })
  return runs
}

/**
 * Search the prepared index.
 * Returns `{ total, results }`: how many entries matched, and the best of them.
 */
export function search(entries, query) {
  const terms = termsOf(query)
  if (terms.length === 0) return { total: 0, results: [] }
  const hits = []
  for (let i = 0; i < entries.length; i++) {
    const points = score(entries[i], terms)
    if (points > 0) hits.push({ entry: entries[i], points, order: i })
  }
  hits.sort((a, b) => b.points - a.points || a.order - b.order)
  return {
    total: hits.length,
    results: hits.slice(0, RESULT_LIMIT).map(({ entry }) => ({
      href: entry.href,
      section: entry.section,
      title: entry.title,
      heading: entry.heading,
      snippet: snippetOf(entry, terms),
    })),
  }
}

/**
 * Every entry the query finds, gathered by page: what the results page shows.
 * Returns `{ places, pages }`. `places` is how many entries matched; each page
 * is `{ path, title, section, page, places }`, where `page` is the hit on the
 * page as a whole (its title and summary) or null, and `places` are the
 * headings inside it that matched, best first. Pages are ordered by their best
 * hit, so the page that answers the query comes first, as in the panel.
 */
export function searchByPage(entries, query) {
  const terms = termsOf(query)
  if (terms.length === 0) return { places: 0, pages: [] }
  const byPath = new Map()
  let places = 0
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i]
    const points = score(entry, terms)
    if (points === 0) continue
    places++
    let group = byPath.get(entry.path)
    if (!group) {
      group = { path: entry.path, title: entry.title, section: entry.section, best: 0, order: i, page: null, places: [] }
      byPath.set(entry.path, group)
    }
    if (points > group.best) group.best = points
    const hit = { href: entry.href, heading: entry.heading, snippet: snippetOf(entry, terms), points, order: i }
    if (entry.isPage) group.page = hit
    else group.places.push(hit)
  }
  const pages = [...byPath.values()].sort((a, b) => b.best - a.best || a.order - b.order)
  for (const group of pages) group.places.sort((a, b) => b.points - a.points || a.order - b.order)
  return { places, pages }
}
