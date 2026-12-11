import { createSignal } from 'solid-js'

/**
 * Shell state shared by the top bar (which opens the drawer) and the drawer
 * (which closes itself). Module-level on purpose: there is one shell.
 */
const [navOpen, setNavOpen] = createSignal(false)

export { navOpen }
export const openNav = () => setNavOpen(true)
export const closeNav = () => setNavOpen(false)

/** The id the menu button points at with `aria-controls`. */
export const NAV_DRAWER_ID = 'nav-drawer'

/**
 * The width at which the navigation rail is on screen and the drawer is not.
 * Media queries cannot read a custom property, so this is the one number that
 * exists twice: keep it in step with the 1024px block in src/index.css.
 */
export const RAIL_QUERY = '(min-width: 1024px)'
