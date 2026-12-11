import { Show } from 'solid-js'
import { A } from '@solidjs/router'
import { icons } from './icons'

/**
 * LedgerRow: one pressable entry in a list of pages or sections. A title over
 * its description, an optional ordinal in front, an optional fact at the end.
 *
 * A collection on this site is a ledger, never a grid of tiles: put rows as the
 * direct children of a `.flow-divide` and the hairlines between them are the
 * only structure there is.
 *
 *     <div class="flow-divide">
 *       <For each={pages}>{(p) => <LedgerRow href={p.path} title={p.title} meta={p.description} />}</For>
 *     </div>
 *
 * Props:
 *   href      where the row goes
 *   title     the row's subject
 *   meta      optional supporting line under the title
 *   lead      optional ordinal before the title (a string such as '03')
 *   trailing  optional node at the end, before the chevron (a count, a lamp).
 *             Secondary by definition: it is dropped when the content column
 *             is too narrow to show it without squeezing the title.
 */
export default function LedgerRow(props) {
  return (
    <A
      href={props.href}
      end
      class="ledger-row lift-row"
      classList={{ 'ledger-row--led': props.lead != null }}
    >
      <Show when={props.lead != null}>
        <span class="ledger-row__lead" aria-hidden="true">
          {props.lead}
        </span>
      </Show>
      <span class="flow-pair">
        <span class="line-primary text-body">{props.title}</span>
        <Show when={props.meta}>
          <span class="line-meta text-ui">{props.meta}</span>
        </Show>
      </span>
      <span class="ledger-row__end">
        <Show when={props.trailing}>
          <span class="ledger-row__fact">{props.trailing}</span>
        </Show>
        {icons.chevronRight()}
      </span>
    </A>
  )
}
