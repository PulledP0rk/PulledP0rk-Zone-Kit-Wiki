import { resolveStatus } from './statusModel'

/**
 * StatusLamp: says what state a page is in. A small mark and a word, with no
 * border, no fill and no padding: a status is a readout, and an enclosed word
 * is drawn like a button.
 *
 * What each status means, and how loud it is, resolves in `statusModel.js`,
 * never at a call-site.
 *
 * Props: `status` ('stub' | 'draft' | 'verified'), `class`.
 */
export default function StatusLamp(props) {
  const state = () => resolveStatus(props.status)
  return (
    <span class={`status-lamp ${props.class || ''}`} data-rank={state().rank}>
      <span class="lamp-mark" classList={{ 'lamp-mark--live': state().live }} aria-hidden="true" />
      {state().label}
    </span>
  )
}
