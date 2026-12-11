import { createEffect, on, onCleanup, onMount } from 'solid-js'
import { useLocation } from '@solidjs/router'
import { Brand, icons } from '../shared/primitives'
import NavTree from './NavTree'
import { navOpen, closeNav, NAV_DRAWER_ID, RAIL_QUERY } from './shellState'

/**
 * NavDrawer: the navigation tree on screens too narrow for the rail. A
 * floating surface, so it is one of the few things here with an edge.
 *
 * It stays MOUNTED and toggles `data-open`: the slide back out is a CSS
 * transition, and an unmounted node has nothing to play it on. While closed it
 * is `inert`, which takes it out of the tab order and the accessibility tree.
 *
 * It closes on: the close button, the scrim, Escape, any navigation, and the
 * window growing wide enough for the rail to return.
 */
export default function NavDrawer() {
  const location = useLocation()
  /** @type {HTMLButtonElement | undefined} */
  let closeButton

  createEffect(on(() => location.pathname, closeNav, { defer: true }))

  createEffect(() => {
    document.documentElement.classList.toggle('is-locked', navOpen())
  })

  // Focus follows the drawer in, and goes back to the control that opened it.
  createEffect(
    on(
      navOpen,
      (open) => {
        if (open) closeButton?.focus()
        else document.querySelector(`[aria-controls="${NAV_DRAWER_ID}"]`)?.focus()
      },
      { defer: true },
    ),
  )

  onMount(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && navOpen()) closeNav()
    }
    const wide = window.matchMedia(RAIL_QUERY)
    const onWide = () => {
      if (wide.matches) closeNav()
    }
    document.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    onCleanup(() => {
      document.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
      document.documentElement.classList.remove('is-locked')
    })
  })

  const openAttr = () => (navOpen() ? '' : undefined)

  return (
    <>
      <div class="drawer-scrim" data-open={openAttr()} onClick={closeNav} aria-hidden="true" />
      <div
        id={NAV_DRAWER_ID}
        class="drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        data-open={openAttr()}
        attr:inert={navOpen() ? undefined : ''}
      >
        <div class="drawer__head">
          <Brand />
          <button
            ref={closeButton}
            type="button"
            class="icon-btn"
            aria-label="Close navigation"
            data-tip="Close"
            onClick={closeNav}
          >
            {icons.xClose()}
          </button>
        </div>
        <div class="drawer__body">
          <NavTree label="Wiki (drawer)" />
        </div>
      </div>
    </>
  )
}
