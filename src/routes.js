/**
 * URL scheme for the site: the single source of truth for route patterns.
 * Plain string constants (no regex: project rule).
 *
 * A page's own URL is not built here. It comes from where its file sits:
 *
 *   content/<section>/index.md    ->  /<section>
 *   content/<section>/<slug>.md   ->  /<section>/<slug>
 *
 * and is carried as `page.path` in the content index (src/content/index.js).
 */
export const PATHS = {
  home: '/',
  /** Every result of a query: `/search?q=<words>` (see `resultsHref` in src/shell/searchIndex.js). */
  search: '/search',
  /** A section overview (`/weapons`) or a page inside one (`/weapons/attachments`). */
  doc: '/:section/:slug?',
}
