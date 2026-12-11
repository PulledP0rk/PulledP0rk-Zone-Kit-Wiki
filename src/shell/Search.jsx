import { For, Show, createEffect, createMemo, createResource, createSignal, on, onCleanup, onMount } from 'solid-js'
import { useLocation, useNavigate } from '@solidjs/router'
import { Loading, icons, plural } from '../shared/primitives'
import { MIN_QUERY, loadSearchIndex, resultsHref, search } from './searchIndex'

const LIST_ID = 'search-results'
const optionId = (i) => `search-result-${i}`

/** Elements a keystroke belongs to, so `/` typed into one is not a shortcut. */
const TYPING_TAGS = ['INPUT', 'TEXTAREA', 'SELECT']

/**
 * Search: the field in the top bar and the panel of results under it.
 *
 * The field is a combobox: typing filters, the arrow keys move through the
 * results while focus stays in the field, Enter opens the marked one, Escape
 * leaves. `/` or Ctrl+K reaches the field from anywhere on the page.
 *
 * The panel holds the best few results. Its last option, "See all", opens the
 * results page (src/pages/SearchPage.jsx), which lists every one by page.
 *
 * The panel is a floating surface, anchored to the bar. It stays MOUNTED and
 * toggles `data-open`, so it can slide back out (see `.search__panel`).
 *
 * On a narrow screen there is no room for a field beside the brand. The bar
 * shows a glyph button, and pressing it lays the field over the whole bar
 * (`data-expanded`).
 *
 * The index is fetched the first time the reader goes to the field, not with
 * the page: most visits never search.
 */
export default function Search() {
  const navigate = useNavigate()
  const location = useLocation()
  /** @type {HTMLDivElement | undefined} */
  let root
  /** @type {HTMLInputElement | undefined} */
  let input
  /** @type {HTMLDivElement | undefined} */
  let panel

  const [query, setQuery] = createSignal('')
  const [engaged, setEngaged] = createSignal(false) // the reader is in the field or its results
  const [expanded, setExpanded] = createSignal(false) // narrow screens: the field is laid over the bar
  const [active, setActive] = createSignal(0)
  const [wanted, setWanted] = createSignal(false)
  const [index] = createResource(wanted, loadSearchIndex)

  const ready = () => query().trim().length >= MIN_QUERY
  const found = createMemo(() => (ready() && index.state === 'ready' ? search(index(), query()) : null))
  const open = () => engaged() && ready()
  /** The options the arrow keys step through: every result shown, then "See all". */
  const optionCount = () => {
    const f = found()
    return f && f.total > 0 ? f.results.length + 1 : 0
  }
  const isSeeAll = (i) => i === (found()?.results.length ?? -1)

  // A new query starts again at the first result.
  createEffect(on(query, () => setActive(0), { defer: true }))

  const leave = () => {
    setEngaged(false)
    setExpanded(false)
  }
  const reset = () => {
    setQuery('')
    leave()
    input?.blur()
  }
  const reach = () => {
    // Only where the field is not already in the bar (a narrow screen).
    if (input && input.offsetParent === null) setExpanded(true)
    setWanted(true)
    // After the frame in which a hidden field becomes visible; it cannot take focus before.
    requestAnimationFrame(() => input?.focus())
  }

  // Any navigation closes the panel, whichever way it was started.
  createEffect(on(() => location.pathname + location.search + location.hash, leave, { defer: true }))

  onMount(() => {
    const onKey = (e) => {
      const target = e.target
      const typing = target instanceof HTMLElement && (target.isContentEditable || TYPING_TAGS.includes(target.tagName))
      const slash = e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey
      const chord = (e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k'
      if (!slash && !chord) return
      e.preventDefault()
      reach()
    }
    const onPointer = (e) => {
      if (root && e.target instanceof Node && !root.contains(e.target)) leave()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    onCleanup(() => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    })
  })

  /** Keep the marked result in view. Moves the panel only, never the page. */
  const reveal = (i) => {
    const row = document.getElementById(optionId(i))
    if (!row || !panel) return
    const a = row.getBoundingClientRect()
    const b = panel.getBoundingClientRect()
    if (a.top < b.top) panel.scrollTop -= b.top - a.top
    else if (a.bottom > b.bottom) panel.scrollTop += a.bottom - b.bottom
  }
  const move = (step) => {
    const count = optionCount()
    if (count === 0) return
    const next = (active() + step + count) % count
    setActive(next)
    reveal(next)
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      move(1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      move(-1)
    } else if (e.key === 'Enter') {
      if (optionCount() > 0 && isSeeAll(active())) {
        e.preventDefault()
        const href = resultsHref(query())
        reset()
        navigate(href)
        return
      }
      const result = found()?.results[active()]
      if (!result) return
      e.preventDefault()
      reset()
      navigate(result.href)
    } else if (e.key === 'Escape') {
      e.preventDefault()
      reset()
    }
  }

  // Focus leaving the whole control (Tab past the last result) closes it.
  const onFocusOut = (e) => {
    if (e.relatedTarget instanceof Node && root && !root.contains(e.relatedTarget)) leave()
  }

  const openAttr = () => (open() ? '' : undefined)
  const activeId = () => (open() && optionCount() > 0 ? optionId(active()) : undefined)

  return (
    <div ref={root} class="search" data-expanded={expanded() ? '' : undefined} onFocusOut={onFocusOut}>
      <button type="button" class="icon-btn search__reach" aria-label="Search" data-tip="Search" onClick={reach}>
        {icons.search()}
      </button>

      <form class="search__field" role="search" onSubmit={(e) => e.preventDefault()}>
        <span class="search__glyph">{icons.search()}</span>
        <input
          ref={input}
          class="search__input"
          type="text"
          inputmode="search"
          enterkeyhint="search"
          role="combobox"
          aria-label="Search the wiki"
          aria-autocomplete="list"
          aria-expanded={open()}
          aria-controls={LIST_ID}
          aria-activedescendant={activeId()}
          autocomplete="off"
          autocapitalize="off"
          spellcheck={false}
          placeholder="Search"
          value={query()}
          onInput={(e) => setQuery(e.currentTarget.value)}
          onFocus={() => {
            setWanted(true)
            setEngaged(true)
          }}
          onKeyDown={onKeyDown}
        />
        <Show
          when={query() !== '' || expanded()}
          fallback={
            <kbd class="search__key" aria-hidden="true">
              /
            </kbd>
          }
        >
          <button
            type="button"
            class="search__clear"
            aria-label={query() !== '' ? 'Clear search' : 'Close search'}
            onClick={() => {
              if (query() === '') return reset()
              setQuery('')
              input?.focus()
            }}
          >
            {icons.xClose()}
          </button>
        </Show>
      </form>

      <div ref={panel} class="search__panel" data-open={openAttr()} attr:inert={open() ? undefined : ''}>
        <Show when={index.loading}>
          <Loading class="search__state" label="Loading search" />
        </Show>
        <Show when={index.error}>
          <p class="search__state line-meta">Search could not be loaded. Reload the page and try again.</p>
        </Show>
        <Show when={found()}>
          {(result) => (
            <>
              <p class="search__count" aria-live="polite">
                <Show when={result().total > 0} fallback={<>Nothing found for "{query().trim()}".</>}>
                  <Show when={result().total > result().results.length} fallback={plural(result().total, 'result')}>
                    The best {result().results.length} of {plural(result().total, 'result')}
                  </Show>
                </Show>
              </p>
              <ul id={LIST_ID} class="search__list flow-divide" role="listbox" aria-label="Search results">
                <For each={result().results}>
                  {(entry, i) => (
                    <li
                      id={optionId(i())}
                      role="option"
                      aria-selected={i() === active()}
                      data-active={i() === active() ? '' : undefined}
                      onPointerMove={() => setActive(i())}
                    >
                      <a class="search__result" href={entry.href} tabindex="-1" onClick={() => setQuery('')}>
                        <span class="search__where">
                          {entry.section}
                          <Show when={entry.heading}> / {entry.title}</Show>
                        </span>
                        <span class="search__title">{entry.heading || entry.title}</span>
                        <span class="search__snippet">
                          <For each={entry.snippet}>{(run) => (run.hit ? <mark>{run.text}</mark> : run.text)}</For>
                        </span>
                      </a>
                    </li>
                  )}
                </For>
                <Show when={result().total > 0}>
                  <li
                    id={optionId(result().results.length)}
                    role="option"
                    aria-selected={isSeeAll(active())}
                    data-active={isSeeAll(active()) ? '' : undefined}
                    onPointerMove={() => setActive(result().results.length)}
                  >
                    <a class="search__all" href={resultsHref(query())} tabindex="-1" onClick={() => setQuery('')}>
                      <span>See all {plural(result().total, 'result')}, page by page</span>
                      {icons.chevronRight()}
                    </a>
                  </li>
                </Show>
              </ul>
            </>
          )}
        </Show>
      </div>
    </div>
  )
}
