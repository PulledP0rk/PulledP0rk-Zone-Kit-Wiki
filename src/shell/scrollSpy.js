import { createEffect, createSignal, onCleanup, onMount } from 'solid-js'

/**
 * createScrollSpy: which heading is the reader in?
 *
 * Returns an accessor for the id of the last heading that has scrolled up to
 * the reading line (just under the sticky bar). Measured on scroll, at most
 * once per frame. A plain measurement rather than an IntersectionObserver: the
 * answer wanted is "the last heading above a line", and an observer reports
 * crossings, which then need the same bookkeeping to turn back into that.
 *
 *   ids  accessor returning the heading ids, in document order
 */
export function createScrollSpy(ids) {
  const [active, setActive] = createSignal('')
  let frame = 0

  const readingLine = () => {
    const root = getComputedStyle(document.documentElement)
    const bar = parseFloat(root.getPropertyValue('--shell-bar')) || 0
    const slack = parseFloat(root.getPropertyValue('--flow-region')) || 0
    return bar + slack
  }

  const measure = () => {
    frame = 0
    const list = ids()
    const line = readingLine()
    let current = list[0] || ''
    for (const id of list) {
      const el = document.getElementById(id)
      if (!el) continue
      if (el.getBoundingClientRect().top <= line) current = id
      else break
    }
    // The last headings of a page can never reach the line: the page runs out
    // of scroll first. At the very bottom the reader is in the last one.
    const root = document.documentElement
    const atBottom = window.innerHeight + window.scrollY >= root.scrollHeight - 1
    if (atBottom && root.scrollHeight > window.innerHeight && list.length) current = list[list.length - 1]
    setActive(current)
  }

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(measure)
  }

  onMount(() => {
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    onCleanup(() => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) cancelAnimationFrame(frame)
    })
  })

  // A new page brings new headings: measure again once they are in the DOM.
  createEffect(() => {
    ids()
    schedule()
  })

  return active
}
