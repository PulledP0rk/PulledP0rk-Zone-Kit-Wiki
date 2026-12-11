import { Brand, icons, plural } from '../shared/primitives'
import { PAGE_COUNT } from '../content'
import { navOpen, openNav, NAV_DRAWER_ID } from './shellState'
import Search from './Search'

/**
 * TopBar: the brand, the search field, a readout of what the build holds, and
 * (on narrow screens) the control that opens the navigation drawer.
 */
export default function TopBar() {
  return (
    <header class="shell-bar">
      <div class="shell-bar__inner">
        <Brand />
        <div class="flow-row-group shell-bar__tools">
          <Search />
          <div class="shell-bar__readout meta-list">
            <span>{plural(PAGE_COUNT, 'page')}</span>
            <span>Build {__BUILD_DATE__}</span>
          </div>
          <button
            type="button"
            class="icon-btn shell-bar__menu"
            aria-label="Open navigation"
            aria-expanded={navOpen()}
            aria-controls={NAV_DRAWER_ID}
            data-tip="Navigation"
            onClick={openNav}
          >
            {icons.menu()}
          </button>
        </div>
      </div>
    </header>
  )
}
