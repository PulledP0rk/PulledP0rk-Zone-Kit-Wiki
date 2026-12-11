// Keeps GSC staff names out of the wiki.
//
// Some of the kit's assets record the people who made them: the user name and
// machine of whoever saved an asset, folders named after developers
// (/Game/Developers/<name>), and absolute file paths on their machines. None of
// that belongs on the wiki, so the data in this repository is masked:
// - a folder in a path is `staff-folder-<code>`, so a path keeps its shape and
//   two paths into the same folder still match;
// - any other occurrence is `staff-<code>`;
// - an absolute Windows path is "(a path on GSC's machines)", whole.
//
// The names themselves are never stored, only SHA-1 hashes of them, in
// tools/privacy-names.json, which is kept out of the public repository. Where
// that list is present, the build refuses a page or search index that still
// holds a listed name (unmasked(), used by plugins/wiki-content.js). A Windows
// user folder is refused everywhere (userFolders()).

import { readFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'

const LIST = join(dirname(fileURLToPath(import.meta.url)), 'privacy-names.json')

export const hashOf = (name) => createHash('sha1').update(name.toLowerCase()).digest('hex').slice(0, 16)
export const FOREIGN_PATH = '(a path on GSC\'s machines)'

// The path runs to the end of the value; an escaped character (\" in JSON) is part of it.
const DRIVE_PATH = /\b[A-Za-z]:(?:\\\\|\\|\/)(?:\\.|[^"\\\n,;|])*/g
// A network path starts a value: "\\host\share" (written \\\\host in JSON text).
const NETWORK_PATH = /(?<=^|["\s,])(?:\\\\\\\\|\\\\)(?=[A-Za-z0-9])[A-Za-z0-9_.$-]+(?:\\\\|\\|\/)(?:\\.|[^"\\\n,;|])*/g
export const redactPaths = (text) => text.replace(DRIVE_PATH, FOREIGN_PATH).replace(NETWORK_PATH, FOREIGN_PATH)
/** How many absolute Windows paths a text still holds. */
export const foreignPaths = (text) => (text.match(DRIVE_PATH) || []).length + (text.match(NETWORK_PATH) || []).length
/** A person's own folder in a Windows path: what the build refuses in a page. */
export const userFolders = (text) => (text.match(/[A-Za-z]:(?:\\\\|\\|\/)+Users(?:\\\\|\\|\/)+[^\\/"\s]+/gi) || []).length

/** The stored hash list, as a Set; empty where the list is not present. */
let stored = null
export function nameHashes() {
  if (!stored) stored = new Set(existsSync(LIST) ? JSON.parse(readFileSync(LIST, 'utf8')).hashes : [])
  return stored
}
/** Forget the cached list, after the list file was rewritten. */
export function forgetNameHashes() {
  stored = null
}

// A word: letters and digits, with the joiners names use. Its parts are the
// pieces between joiners, for a name inside a longer asset name.
const WORD = /[A-Za-z0-9](?:[A-Za-z0-9_.-]*[A-Za-z0-9])?/g
const PART = /[A-Za-z0-9]+/g
const JOINER = /[_.-]/
const isSep = (ch) => ch === '/' || ch === '\\'

/** Replaces every listed name in a text. */
export function redactNames(text, hashes = nameHashes()) {
  if (!hashes.size) return text
  return text.replace(WORD, (word, at) => {
    if (word.length >= 3 && hashes.has(hashOf(word))) {
      const code = hashOf(word).slice(0, 6)
      const folder = isSep(text[at - 1] || '') || isSep(text[at + word.length] || '')
      return folder ? `staff-folder-${code}` : `staff-${code}`
    }
    if (!JOINER.test(word)) return word
    return word.replace(PART, (part) => (part.length >= 4 && hashes.has(hashOf(part)) ? `staff-${hashOf(part).slice(0, 6)}` : part))
  })
}

/** How many listed names a text holds: what the build refuses. */
export function unmasked(text, hashes = nameHashes()) {
  if (!hashes.size) return 0
  const words = new Set(text.match(WORD) || [])
  let found = 0
  for (const word of words) {
    if (word.length >= 3 && hashes.has(hashOf(word))) found++
    else if (JOINER.test(word)) for (const part of word.match(PART) || []) if (part.length >= 4 && hashes.has(hashOf(part))) found++
  }
  return found
}

