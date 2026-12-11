/**
 * tableBars: the sideways scrollbar of a table that is wider than its column.
 *
 * A browser puts a scrolling box's scrollbar at the box's bottom edge. For a
 * table three screens tall that edge is out of sight nearly all the time, and
 * the columns beyond the right edge are then out of reach. So every table is
 * followed by a bar of its own (the build writes the markup: TABLE_CLOSE in
 * plugins/config-tables.js) that CSS keeps on the bottom edge of the window
 * for as long as the table is on screen, and at the table's own bottom edge
 * once that has come into view. `position: sticky` does that, and also keeps
 * the bar inside its table: it can never ride over the next one.
 *
 * This file only makes the bar work: it sizes the thumb, moves it when the
 * table scrolls, and scrolls the table when the thumb is dragged or the track
 * is pressed. A table that fits has no bar.
 *
 * The thumb's size and place are handed to CSS as two custom properties, so
 * no styling lives here.
 */

/** Wire every table bar under `root`. Returns a function that undoes it. */
export function wireTableBars(root) {
  const undo = []
  for (const wrap of root.querySelectorAll('.table-wrap')) {
    const scroll = wrap.querySelector(':scope > .table-scroll')
    const bar = wrap.querySelector(':scope > .table-bar')
    const thumb = bar ? bar.firstElementChild : null
    if (scroll && bar && thumb) undo.push(wire(wrap, scroll, bar, thumb))
  }
  return () => {
    for (const fn of undo) fn()
  }
}

function wire(wrap, scroll, bar, thumb) {
  // The least a thumb may shrink to. A token, read once.
  const least = parseFloat(getComputedStyle(wrap).getPropertyValue('--table-thumb-min')) || 0
  let size = 0
  let drag = null

  const overflow = () => scroll.scrollWidth - scroll.clientWidth

  const place = () => {
    const beyond = overflow()
    bar.hidden = beyond <= 1
    if (bar.hidden) return
    const track = bar.clientWidth
    size = Math.max(least, (track * scroll.clientWidth) / scroll.scrollWidth)
    bar.style.setProperty('--thumb-size', `${size}px`)
    bar.style.setProperty('--thumb-at', `${(track - size) * (scroll.scrollLeft / beyond)}px`)
  }

  const onDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.preventDefault()
    const track = bar.clientWidth
    const travel = Math.max(1, track - size)
    const box = thumb.getBoundingClientRect()
    // A press on the track brings the middle of the thumb under the pointer.
    if (e.clientX < box.left || e.clientX > box.right) {
      const want = e.clientX - bar.getBoundingClientRect().left - size / 2
      scroll.scrollLeft = (want / travel) * overflow()
    }
    drag = { x: e.clientX, left: scroll.scrollLeft, ratio: overflow() / travel }
    bar.setPointerCapture(e.pointerId)
    bar.setAttribute('data-dragging', '')
  }
  const onMove = (e) => {
    if (drag) scroll.scrollLeft = drag.left + (e.clientX - drag.x) * drag.ratio
  }
  const onUp = (e) => {
    if (!drag) return
    drag = null
    bar.removeAttribute('data-dragging')
    if (bar.hasPointerCapture(e.pointerId)) bar.releasePointerCapture(e.pointerId)
  }

  scroll.addEventListener('scroll', place, { passive: true })
  bar.addEventListener('pointerdown', onDown)
  bar.addEventListener('pointermove', onMove)
  bar.addEventListener('pointerup', onUp)
  bar.addEventListener('pointercancel', onUp)

  // The column's width and the table's width both change what the thumb shows.
  const watch = new ResizeObserver(place)
  watch.observe(scroll)
  if (scroll.firstElementChild) watch.observe(scroll.firstElementChild)

  // From here the bar is the scrollbar: the box's own is put away (in CSS).
  wrap.setAttribute('data-wired', '')
  place()

  return () => {
    scroll.removeEventListener('scroll', place)
    bar.removeEventListener('pointerdown', onDown)
    bar.removeEventListener('pointermove', onMove)
    bar.removeEventListener('pointerup', onUp)
    bar.removeEventListener('pointercancel', onUp)
    watch.disconnect()
    wrap.removeAttribute('data-wired')
    bar.hidden = true
  }
}
