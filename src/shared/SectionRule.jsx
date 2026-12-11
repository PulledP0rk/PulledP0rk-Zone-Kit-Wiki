import { Dynamic } from 'solid-js/web'
import { Show } from 'solid-js'

/**
 * SectionRule: a region boundary made of a heading and a hairline, not a box.
 *
 * A card costs a border, a background, a shadow and padding on four sides to
 * say one thing ("these belong together") that a heading and a line say for
 * free. The label names the region, the rule carries the eye across to the
 * count, and the region below sits directly on the page ground.
 *
 * The count sits at the far end on purpose: it answers "how much of this is
 * there", which is the second question, and a column of regions then gives a
 * column of right-aligned numbers to scan.
 *
 * Props:
 *   label     the region's name
 *   count     optional trailing value (a node, so it can carry its own emphasis)
 *   trailing  optional control after the count, kept distinct so the number
 *             stays on the rule's axis
 *   as        heading element (default 'h2'). Pass 'h3' under a heading that
 *             already owns the h2, so the document outline stays in order.
 *   id        id for the heading, so the region can be aria-labelledby it
 *   class     extra classes on the wrapper
 */
export default function SectionRule(props) {
  return (
    <div class={`section-rule ${props.class || ''}`}>
      <Dynamic component={props.as || 'h2'} id={props.id} class="eyebrow">
        {props.label}
      </Dynamic>

      <span class="section-rule__line" aria-hidden="true" />

      <Show when={props.count != null}>
        <span class="section-rule__count">{props.count}</span>
      </Show>

      <Show when={props.trailing}>{props.trailing}</Show>
    </div>
  )
}
