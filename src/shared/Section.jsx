import SectionRule from './SectionRule'

/**
 * Section: a titled region of a page, made of a heading and whitespace rather
 * than a card. This is the unit a card with a header would otherwise be.
 *
 * What it owns is the RHYTHM. The region's own gap is `--flow-group`, so the
 * heading binds to the content beneath it, while the gap ABOVE the region
 * comes from the parent `.flow-region` at twice that size. That asymmetry is
 * the whole trick: equal margins leave a heading floating between two regions,
 * belonging to neither. Put Sections inside a `.flow-region` container and it
 * is automatic.
 *
 *     <div class="flow-region">
 *       <Section label="Sections" count="12">...</Section>
 *       <Section label="Recently updated">...</Section>
 *     </div>
 *
 * Deliberately absent: padding, background, border, radius. A Section is a
 * region OF the page, not a surface ON it.
 *
 * Props:
 *   label     the region's name
 *   count     optional trailing value on the rule
 *   trailing  optional control after the count
 *   as        heading element for the rule (default 'h2')
 *   id        heading id; generated when omitted, and always wired to the
 *             section's `aria-labelledby` so the region is announced by name
 *   class     extra classes on the <section>
 */

let autoId = 0

export default function Section(props) {
  // A component body runs once per instance, so this id is stable for its life.
  const headingId = props.id || `section-h${++autoId}`

  return (
    <section class={`flow-group ${props.class || ''}`} aria-labelledby={headingId}>
      <SectionRule
        id={headingId}
        label={props.label}
        count={props.count}
        trailing={props.trailing}
        as={props.as}
      />
      {props.children}
    </section>
  )
}
