/**
 * Site identity: the one place the wiki's name is spelled. The same words are
 * in index.html (which the browser shows before the app boots); keep them in step.
 */
export const SITE = {
  owner: 'PulledP0rk',
  name: 'Zone-Kit Wiki',
  game: 'S.T.A.L.K.E.R. 2',
  summary:
    'A working reference for building mods with the S.T.A.L.K.E.R. 2 Zone Kit: what the editor and the game actually do, written down once it has been checked.',
}

/**
 * The AI disclosure in the footer of every page. These are the owner's own
 * words, punctuation included: do not reword, tidy or soften them.
 */
export const AI_DISCLOSURE =
  'I use Claude to help me make this and other things. I do this shit for free as a hobby. If you have a problem with a dev using a tool with their hobby then Ctrl+W now'

/** The browser-tab title for a page. Pass nothing for the home page. */
export function pageTitle(title) {
  return title ? `${title} / ${SITE.name}` : SITE.name
}
