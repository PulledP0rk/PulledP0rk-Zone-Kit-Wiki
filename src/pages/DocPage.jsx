import { createEffect, createMemo, createResource, For, onCleanup, Show } from 'solid-js'
import { A, useLocation } from '@solidjs/router'
import {
  DURATION,
  LedgerRow,
  Section,
  SectionRule,
  StatusLamp,
  icons,
  plural,
} from '../shared/primitives'
import { findPage, findSection, loadDoc, neighbours } from '../content'
import { pageTitle } from '../site'
import PageToc from '../shell/PageToc'
import { createScrollSpy } from '../shell/scrollSpy'
import { wireTableBars } from '../shared/tableBars'
import NotFound from './NotFound'

/**
 * DocPage: the route for every content URL (`/section` and `/section/slug`).
 * It resolves the URL against the content index; a path that matches the route
 * shape but no page is a 404.
 */
export default function DocPage() {
  const location = useLocation()
  const page = createMemo(() => findPage(location.pathname))

  createEffect(() => {
    const current = page()
    if (current) document.title = pageTitle(current.title)
  })

  return (
    <Show when={page()} fallback={<NotFound />}>
      {(current) => <DocView page={current} />}
    </Show>
  )
}

/** Shows a short word on a copy button, then puts its label back. */
function flash(button, word) {
  button.textContent = word
  button.setAttribute('data-done', '')
  window.setTimeout(() => {
    button.textContent = 'Copy'
    button.removeAttribute('data-done')
  }, DURATION.confirm)
}

/**
 * DocView: one page. Header (where it sits, what it is, how far to trust it),
 * the rendered body, the section's pages when this is the overview of a section
 * that has any, and the way on to the next page. No part of it is a card.
 *
 * `props.page` is an ACCESSOR (the guarded value from <Show>), so the view
 * follows navigation between pages without being torn down.
 */
function DocView(props) {
  const location = useLocation()
  const page = props.page

  const [doc] = createResource(page, loadDoc)

  const section = createMemo(() => findSection(page().section))
  const isOverview = () => page().slug === ''
  // The list of a section's pages is for an overview that HAS pages under it.
  // A section that is one page long (its overview is the whole of it) gets no
  // empty list telling the reader there is nothing more.
  const hasPages = () => isOverview() && section().pages.length > 0
  // A section overview with no description of its own takes the section's blurb.
  const summary = () => page().description || (isOverview() ? section().blurb : '')
  const around = createMemo(() => neighbours(page()))
  const headings = createMemo(() => doc()?.headings || [])
  const activeHeading = createScrollSpy(() => headings().map((heading) => heading.id))

  // The body is HTML made at build time, so what in it needs behaviour is wired
  // once the HTML is in: each table's own sideways scrollbar.
  /** @type {HTMLDivElement | undefined} */
  let prose
  createEffect(() => {
    if (!doc()?.html || !prose) return
    onCleanup(wireTableBars(prose))
  })

  // A direct visit to `/page#heading` arrives before the body exists, so the
  // router's own jump finds nothing. Jump again once the body is in. This
  // effect stands AFTER the one above on purpose: a table that gets a bar
  // grows by the bar's height, and a jump made before that lands short by one
  // bar for every wide table above the target.
  createEffect(() => {
    if (!doc()) return
    const hash = location.hash
    if (hash.length > 1) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
  })

  // One delegated handler for every copy button the Markdown renderer emits.
  const onProseClick = (e) => {
    const button = e.target instanceof Element ? e.target.closest('[data-copy]') : null
    if (!button) return
    const code = button.closest('.code')?.querySelector('code')
    if (!code) return
    if (!navigator.clipboard) {
      flash(button, 'Unavailable')
      return
    }
    navigator.clipboard.writeText(code.textContent || '').then(
      () => flash(button, 'Copied'),
      () => flash(button, 'Failed'),
    )
  }

  return (
    <div class="doc">
      <article class="doc__article flow-region">
        <header class="flow-group">
          <Show when={!isOverview()} fallback={<p class="eyebrow">Section</p>}>
            <A href={section().path} end class="eyebrow">
              {section().title}
            </A>
          </Show>
          <h1 class="display">{page().title}</h1>
          <Show when={summary()}>
            <p class="lede measure">{summary()}</p>
          </Show>
          <div class="meta-list mono text-meta">
            <StatusLamp status={page().status} />
            <Show when={page().updated}>
              <span>Updated {page().updated}</span>
            </Show>
            <Show when={page().game}>
              <span>Game {page().game}</span>
            </Show>
          </div>
        </header>

        <Show
          when={doc()?.html}
          fallback={
            <Show when={doc()}>
              <p class="line-meta">Nothing is written here yet.</p>
            </Show>
          }
        >
          <div ref={prose} class="prose" innerHTML={doc()?.html} onClick={onProseClick} />
        </Show>

        <Show when={hasPages()}>
          <Section label="In this section" count={plural(section().pages.length, 'page')}>
            <div class="flow-divide">
              <For each={section().pages}>
                {(entry) => (
                  <LedgerRow
                    href={entry.path}
                    title={entry.title}
                    meta={entry.description}
                    trailing={<StatusLamp status={entry.status} />}
                  />
                )}
              </For>
            </div>
          </Section>
        </Show>

        <nav class="flow-group" aria-label="Previous and next page">
          <SectionRule label="Continue" />
          <div class="flow-split">
            <Show when={around().prev} fallback={<span />}>
              {(prev) => (
                <A href={prev().path} end class="pager">
                  {icons.arrowLeft()}
                  <span class="flow-pair">
                    <span class="eyebrow">Previous</span>
                    <span class="line-primary text-body">{prev().title}</span>
                  </span>
                </A>
              )}
            </Show>
            <Show when={around().next}>
              {(next) => (
                <A href={next().path} end class="pager">
                  <span class="flow-pair">
                    <span class="eyebrow">Next</span>
                    <span class="line-primary text-body">{next().title}</span>
                  </span>
                  {icons.arrowRight()}
                </A>
              )}
            </Show>
          </div>
        </nav>
      </article>

      <Show when={headings().length > 1}>
        <aside class="doc__toc">
          <PageToc headings={headings()} active={activeHeading()} />
        </aside>
      </Show>
    </div>
  )
}
