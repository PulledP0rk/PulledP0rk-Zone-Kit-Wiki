/**
 * Page status: the one place that says what each status word means and how
 * loud it is. Read by `StatusLamp` at runtime AND by the build plugin
 * (plugins/wiki-content.js) to validate frontmatter, so keep this file plain
 * JS with no JSX and no Vite-only imports.
 *
 *   label  the word shown beside the mark
 *   live   filled disc when true, ring when false. State is FILL, not hue:
 *          the site is monochrome, and a ring and a disc still differ in
 *          greyscale, on a projector, and to a colour-blind reader.
 *   rank   volume of the word: 'faint' | 'normal' | 'strong'
 */
export const STATUS = {
  stub: { label: 'Stub', live: false, rank: 'faint' },
  draft: { label: 'Draft', live: false, rank: 'normal' },
  verified: { label: 'Verified', live: true, rank: 'strong' },
}

/** Status a page takes when its frontmatter does not name one. */
export const DEFAULT_STATUS = 'draft'

export function resolveStatus(status) {
  return STATUS[status] || STATUS[DEFAULT_STATUS]
}
