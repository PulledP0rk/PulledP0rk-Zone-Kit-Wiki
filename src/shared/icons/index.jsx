/**
 * The icon registry. Every glyph on the site is its own `.svg` file in this
 * directory, registered here, and used through `icons`:
 *
 *     import { icons } from '../shared/icons'
 *     {icons.menu()}            default size
 *     {icons.menu('w-5 h-5')}   custom size via a class
 *
 * It is a function call, not a component. Feature files must NOT contain a
 * literal <svg>.
 *
 * Adding one:
 *   1. Drop a kebab-case `.svg` here. House style: `viewBox="0 0 24 24"
 *      fill="none" stroke="currentColor" stroke-width="1.5"
 *      stroke-linecap="square" stroke-linejoin="miter"` (hairline and
 *      square-cut, to sit with Chakra Petch).
 *   2. No `width`, `height` or `class` on the root <svg>: sizing is injected
 *      below. `currentColor` only: colour comes from the call-site.
 *   3. Add a `?raw` import and a camelCase key with a default size class.
 *
 * Two call-site notes. `makeIcon` injects a CLASS, so a dynamic transform must
 * be a class too (`icons.chevronRight(open() ? 'w-4 h-4 rotate-90' : 'w-4 h-4')`).
 * And the wrapper is `display: contents`, so a colour goes on the parent.
 */
import arrowLeftRaw from './arrow-left.svg?raw'
import arrowRightRaw from './arrow-right.svg?raw'
import chevronRightRaw from './chevron-right.svg?raw'
import menuRaw from './menu.svg?raw'
import searchRaw from './search.svg?raw'
import xCloseRaw from './x-close.svg?raw'

const makeIcon = (raw, defaultCls) => (cls) => {
  const c = cls || defaultCls
  // A plain-string replace of the first `<svg ` only. No regex (project rule).
  const html = raw.replace('<svg ', `<svg class="${c}" aria-hidden="true" `)
  return <span style="display:contents" innerHTML={html} />
}

export const icons = {
  arrowLeft: makeIcon(arrowLeftRaw, 'w-4 h-4'),
  arrowRight: makeIcon(arrowRightRaw, 'w-4 h-4'),
  chevronRight: makeIcon(chevronRightRaw, 'w-4 h-4'),
  menu: makeIcon(menuRaw, 'w-4 h-4'),
  search: makeIcon(searchRaw, 'w-4 h-4'),
  xClose: makeIcon(xCloseRaw, 'w-4 h-4'),
}
