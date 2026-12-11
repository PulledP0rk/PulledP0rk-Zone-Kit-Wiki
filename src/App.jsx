import { Suspense } from 'solid-js'
import { Loading, TooltipLayer } from './shared/primitives'
import TopBar from './shell/TopBar'
import NavTree from './shell/NavTree'
import NavDrawer from './shell/NavDrawer'
import Footer from './shell/Footer'

/**
 * Root shell, rendered once via `<Router root={App}>`: top bar, navigation
 * rail, the content column the routed page renders into, and the footer. The
 * shell persists across route changes; only `props.children` swaps.
 *
 * The rail is two elements on purpose: the column itself, which runs the full
 * height of the body and draws the hairline, and the part inside it that
 * stays in view while the page scrolls (see `.shell-rail` in index.css).
 *
 * The skip link carries `target="_self"` so the router leaves it alone and the
 * browser does the native thing: jump to the content AND move focus there.
 */
export default function App(props) {
  return (
    <div class="shell">
      <a class="btn skip-link" href="#content" target="_self">
        Skip to content
      </a>
      <TopBar />
      <div class="shell-body">
        <aside class="shell-rail">
          <div class="shell-rail__stick">
            <NavTree label="Wiki" />
          </div>
        </aside>
        <main id="content" class="shell-main" tabindex="-1">
          <Suspense fallback={<Loading class="loading--page" label="Loading" />}>
            {props.children}
          </Suspense>
        </main>
      </div>
      <Footer />
      <NavDrawer />
      <TooltipLayer />
    </div>
  )
}
