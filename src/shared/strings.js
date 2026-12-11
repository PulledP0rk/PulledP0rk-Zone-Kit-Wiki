/**
 * Small string helpers shared across pages. Explicit string logic only: no
 * regular expressions anywhere in this project (see CLAUDE.md).
 */

/** `plural(1, 'page')` -> "1 page"; `plural(3, 'page')` -> "3 pages". */
export function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

/** `ordinal(3)` -> "03". A two-digit position for ledger rows. */
export function ordinal(position) {
  return String(position).padStart(2, '0')
}
