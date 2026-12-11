import { For, Show, createEffect, createMemo, createResource, createSignal, onMount } from 'solid-js'
import { A, useSearchParams } from '@solidjs/router'
import { Loading, Section, icons, plural } from '../shared/primitives'
import { MIN_QUERY, loadSearchIndex, searchByPage } from '../shell/searchIndex'
import { pageTitle } from '../site'

/** How many places stand under a page before the rest go behind a disclosure. */
const PLACES_SHOWN = 4

/** The words around a match, with the matched terms lit. Text nodes and <mark>s, never HTML. */
function Snippet(props) {
  return (
    <span class="search__snippet">
      <For each={props.runs}>{(run) => (run.hit ? <mark>{run.text}</mark> : run.text)}</For>
    </span>
  )
}

/** One heading inside a page that the query found. */
function Place(props) {
  return (
    <li>
      <a class="find-place" href={props.hit.href}>
        <span class="search__title">{props.hit.heading}</span>
        <Snippet runs={props.hit.snippet} />
      </a>
    </li>
  )
}

/**
 * The places of one page past the first few. They are mounted the first time
 * the disclosure opens, so a query that finds thousands of places does not
 * build them all up front; nothing is cut, every one is a click away.
 */
function MorePlaces(props) {
  const [opened, setOpened] = createSignal(false)
  const count = () => plural(props.places.length, 'more place')
  return (
    <details class="more find-more" onToggle={(e) => e.currentTarget.open && setOpened(true)}>
      <summary>
        <span class="more__closed">{count()} on this page</span>
        <span class="more__open">The other {plural(props.places.length, 'place')}</span>
      </summary>
      <Show when={opened()}>
        <ul class="find-places more__rest">
          <For each={props.places}>{(hit) => <Place hit={hit} />}</For>
        </ul>
      </Show>
    </details>
  )
}

/**
 * SearchPage: every result of a query, on one page. The panel in the top bar
 * shows the best few; this shows them all, gathered by page so a reader who
 * searched one word can see every page it is on and every heading inside it.
 *
 * The query lives in the URL (`/search?q=recoil`), so a results page can be
 * linked, reloaded and gone back to. Typing in the field here rewrites it in
 * place.
 */
export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const [index] = createResource(loadSearchIndex)
  /** @type {HTMLInputElement | undefined} */
  let input

  const query = () => (typeof params.q === 'string' ? params.q : '')
  const ready = () => query().trim().length >= MIN_QUERY
  const found = createMemo(() => (ready() && index.state === 'ready' ? searchByPage(index(), query()) : null))

  createEffect(() => {
    document.title = pageTitle(ready() ? `Search: ${query().trim()}` : 'Search')
  })
  onMount(() => {
    if (!ready()) input?.focus()
  })

  const setQuery = (value) => setParams({ q: value === '' ? undefined : value }, { replace: true, scroll: false })

  return (
    <div class="page flow-chapter">
      <header class="flow-group">
        <p class="eyebrow">Search</p>
        <h1 class="display">{ready() ? `“${query().trim()}”` : 'Search the wiki'}</h1>
        <form class="find-field" role="search" onSubmit={(e) => e.preventDefault()}>
          <span class="search__glyph">{icons.search()}</span>
          <input
            ref={input}
            class="search__input"
            type="text"
            inputmode="search"
            enterkeyhint="search"
            aria-label="Search the wiki"
            autocomplete="off"
            autocapitalize="off"
            spellcheck={false}
            placeholder="Search"
            value={query()}
            onInput={(e) => setQuery(e.currentTarget.value)}
          />
          <Show when={query() !== ''}>
            <button
              type="button"
              class="search__clear"
              aria-label="Clear search"
              onClick={() => {
                setQuery('')
                input?.focus()
              }}
            >
              {icons.xClose()}
            </button>
          </Show>
        </form>
        <Show when={found()}>
          {(result) => (
            <div class="meta-list mono text-meta" aria-live="polite">
              <span>{plural(result().places, 'place')}</span>
              <span>{plural(result().pages.length, 'page')}</span>
            </div>
          )}
        </Show>
      </header>

      <Show when={!ready()}>
        <p class="line-meta">Type at least {MIN_QUERY} letters to search every page of the wiki.</p>
      </Show>
      <Show when={ready() && index.loading}>
        <Loading label="Loading search" />
      </Show>
      <Show when={index.error}>
        <p class="line-meta">Search could not be loaded. Reload the page and try again.</p>
      </Show>

      <Show when={found()}>
        {(result) => (
          <Show
            when={result().pages.length > 0}
            fallback={<p class="line-meta">Nothing found for "{query().trim()}". Try a shorter word or part of a name.</p>}
          >
            <div class="flow-region">
              <Section label="Pages" count={result().pages.length}>
                <ol class="find-list flow-divide">
                  <For each={result().pages}>
                    {(group) => (
                      <li class="find-page">
                        <A href={group.path} end class="find-page__head">
                          <span class="search__where">{group.section}</span>
                          <span class="find-page__title">{group.title}</span>
                          <Show when={group.page}>{(hit) => <Snippet runs={hit().snippet} />}</Show>
                        </A>
                        <Show when={group.places.length > 0}>
                          <ul class="find-places">
                            <For each={group.places.slice(0, PLACES_SHOWN)}>{(hit) => <Place hit={hit} />}</For>
                          </ul>
                        </Show>
                        <Show when={group.places.length > PLACES_SHOWN}>
                          <MorePlaces places={group.places.slice(PLACES_SHOWN)} />
                        </Show>
                      </li>
                    )}
                  </For>
                </ol>
              </Section>
            </div>
          </Show>
        )}
      </Show>
    </div>
  )
}
