import { For, Show, createEffect } from 'solid-js'
import { A, useLocation } from '@solidjs/router'
import { SECTIONS } from '../content'
import { PATHS } from '../routes'
import { navOpen } from './shellState'

/**
 * NavTree: every section, with its pages hanging from a guide line. The same
 * tree is rendered in the rail and in the drawer; pass a distinct `label` to
 * each so assistive tech can tell the two landmarks apart.
 *
 * The router's <A> marks state for us: `active` on a section label while any
 * page in that section is open, and `aria-current="page"` on the exact page.
 *
 * A section can hold more pages than fit, so the tree keeps the current page
 * in view inside whatever scrolls it (the rail's sticky part, or the drawer's
 * body: in both, this component's parent). It moves that box only, never the
 * document: `scrollIntoView` would also scroll the page behind it.
 */
export default function NavTree(props) {
  const location = useLocation()
  /** @type {HTMLElement | undefined} */
  let nav

  const reveal = () => {
    const box = nav?.parentElement
    // A section label is current for its whole section; the page is the last match.
    const marked = nav ? nav.querySelectorAll('[aria-current="page"]') : []
    const link = marked[marked.length - 1]
    if (!box || !link) return
    const row = link.getBoundingClientRect()
    const view = box.getBoundingClientRect()
    // One row of slack, so the current page is never flush against an edge.
    if (row.top < view.top) box.scrollTop -= view.top - row.top + row.height
    else if (row.bottom > view.bottom) box.scrollTop += row.bottom - view.bottom + row.height
  }

  // On every navigation, and when the drawer opens (its copy of the tree was
  // not laid out while it was closed). After a frame, so the router has
  // already moved `aria-current`.
  createEffect(() => {
    location.pathname
    navOpen()
    requestAnimationFrame(reveal)
  })

  return (
    <nav ref={nav} class="nav-tree" aria-label={props.label || 'Wiki'}>
      <A href={PATHS.home} end class="nav-tree__label">
        Index
      </A>
      <For each={SECTIONS}>
        {(section) => (
          <div class="nav-tree__section">
            <A href={section.path} class="nav-tree__label">
              {section.title}
            </A>
            <Show when={section.pages.length > 0}>
              <ul class="guide-list">
                <For each={section.pages}>
                  {(page) => (
                    <li>
                      <A href={page.path} end class="guide-link">
                        {page.title}
                      </A>
                    </li>
                  )}
                </For>
              </ul>
            </Show>
          </div>
        )}
      </For>
    </nav>
  )
}
