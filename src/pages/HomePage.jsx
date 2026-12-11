import { For, Show, onMount } from 'solid-js'
import { LedgerRow, Section, ordinal, plural } from '../shared/primitives'
import { SECTIONS, PAGE_COUNT, recentPages } from '../content'
import { SITE, pageTitle } from '../site'

/** How many rows the "Recently updated" ledger shows. */
const RECENT_LIMIT = 6

/**
 * HomePage: the index. What the wiki is, then every section as one ledger
 * (never a grid of tiles), then what changed most recently.
 */
export default function HomePage() {
  onMount(() => {
    document.title = pageTitle()
  })

  const recent = recentPages(RECENT_LIMIT)

  return (
    <div class="page flow-chapter">
      <header class="flow-group">
        <p class="eyebrow">
          {SITE.owner} / {SITE.game}
        </p>
        <h1 class="display">{SITE.name}</h1>
        <p class="lede measure">{SITE.summary}</p>
        <div class="meta-list mono text-meta">
          <span>{plural(SECTIONS.length, 'section')}</span>
          <span>{plural(PAGE_COUNT, 'page')}</span>
          <span>Build {__BUILD_DATE__}</span>
        </div>
      </header>

      <div class="flow-region">
        <Section label="Sections" count={SECTIONS.length}>
          <div class="flow-divide">
            <For each={SECTIONS}>
              {(section, i) => (
                <LedgerRow
                  href={section.path}
                  lead={ordinal(i() + 1)}
                  title={section.title}
                  meta={section.blurb}
                  trailing={<span class="mono text-meta">{plural(section.pages.length, 'page')}</span>}
                />
              )}
            </For>
          </div>
        </Section>

        <Show when={recent.length > 0}>
          <Section label="Recently updated" count={recent.length}>
            <div class="flow-divide">
              <For each={recent}>
                {(page) => (
                  <LedgerRow
                    href={page.path}
                    title={page.title}
                    meta={page.description}
                    trailing={<span class="mono text-meta">{page.updated}</span>}
                  />
                )}
              </For>
            </div>
          </Section>
        </Show>
      </div>
    </div>
  )
}
