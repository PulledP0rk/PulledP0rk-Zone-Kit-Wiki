import { splitProps } from 'solid-js'
import { Dynamic } from 'solid-js/web'

/**
 * The site's button primitive: renders the `.btn` treatment from index.css.
 * Never hand-roll a button; use this and tune the look via the `.btn*` classes
 * and their tokens. One `primary` per view; everything else is quiet.
 *
 * Props:
 *   variant  'default' | 'primary' | 'ghost'   (default 'default')
 *   href     when set, renders an <a>; otherwise a <button>. An in-site href
 *            is picked up by the router like any other anchor; an http(s) one
 *            opens in a new tab with a safe `rel`.
 *   class    extra classes; all other props (onClick, aria-label, ...) pass through
 */
export default function Button(props) {
  const [local, rest] = splitProps(props, ['variant', 'href', 'class', 'children'])
  const cls = () => {
    const v = local.variant || 'default'
    const mod = v === 'primary' ? ' btn--primary' : v === 'ghost' ? ' btn--ghost' : ''
    return `btn${mod}${local.class ? ` ${local.class}` : ''}`
  }
  const isLink = () => typeof local.href === 'string'
  const isExternal = () => isLink() && local.href.startsWith('http')

  return (
    <Dynamic
      component={isLink() ? 'a' : 'button'}
      type={isLink() ? undefined : 'button'}
      class={cls()}
      href={isLink() ? local.href : undefined}
      target={isExternal() ? '_blank' : undefined}
      rel={isExternal() ? 'noopener noreferrer' : undefined}
      {...rest}
    >
      {local.children}
    </Dynamic>
  )
}
