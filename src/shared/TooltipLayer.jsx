import { createSignal, onCleanup, onMount } from 'solid-js'
import { DURATION } from './easing'

/**
 * TooltipLayer: the one element that draws every hint on the site. Mount it
 * once, at the root. Anything carrying `data-tip="..."` (directly, or through
 * the <Tooltip> wrapper) gets a hint on pointer rest and on keyboard focus.
 *
 * It replaces the native `title` attribute, which renders the OS tooltip: off
 * brand, unstyled, and not ours to position or time.
 *
 * Positioning is measured, not assumed: centred under the trigger, clamped to
 * the window, flipped above when there is no room below.
 */

/** Distance from the trigger, and the minimum distance from the window edge. */
const GAP = 8

function tipHost(node) {
  return node instanceof Element ? node.closest('[data-tip]') : null
}

export default function TooltipLayer() {
  const [text, setText] = createSignal('')
  const [open, setOpen] = createSignal(false)
  const [pos, setPos] = createSignal({ x: 0, y: 0 })

  /** @type {HTMLDivElement | undefined} */
  let el
  /** @type {Element | null} */
  let host = null
  let timer = 0

  const place = () => {
    if (!host || !el) return
    const r = host.getBoundingClientRect()
    const w = el.offsetWidth
    const h = el.offsetHeight
    const x = Math.max(GAP, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - GAP))
    const below = r.bottom + GAP
    const y = below + h > window.innerHeight - GAP ? r.top - h - GAP : below
    setPos({ x: Math.round(x), y: Math.round(y) })
  }

  const hide = () => {
    clearTimeout(timer)
    host = null
    setOpen(false)
  }

  const show = (target, delay) => {
    clearTimeout(timer)
    host = target
    timer = window.setTimeout(() => {
      if (!host || !host.isConnected) return
      // Solid writes the text synchronously, so the size read in place() is current.
      setText(host.getAttribute('data-tip') || '')
      place()
      setOpen(true)
    }, delay)
  }

  onMount(() => {
    const onOver = (e) => {
      if (e.pointerType === 'touch') return
      const target = tipHost(e.target)
      if (!target) hide()
      else if (target !== host) show(target, DURATION.hintDelay)
    }
    const onFocusIn = (e) => {
      const target = tipHost(e.target)
      // Keyboard arrival only: a click also focuses, and has no use for a hint.
      if (target && e.target instanceof Element && e.target.matches(':focus-visible')) show(target, 0)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') hide()
    }

    document.addEventListener('pointerover', onOver)
    document.addEventListener('pointerdown', hide)
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', hide)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', hide, { capture: true, passive: true })

    onCleanup(() => {
      clearTimeout(timer)
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerdown', hide)
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', hide)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', hide, { capture: true })
    })
  })

  return (
    <div
      ref={el}
      class="tooltip"
      classList={{ 'is-open': open() }}
      aria-hidden="true"
      style={{ transform: `translate(${pos().x}px, ${pos().y}px)` }}
    >
      {text()}
    </div>
  )
}
