/**
 * The site's single loading indicator: an ORBITAL ring sweeping a comet arc.
 * Use it for Suspense fallbacks and any surface that is not ready yet. Do not
 * hand-roll a spinner or a "Loading..." line anywhere else.
 *
 * The SVG here is structural, not a glyph, which is why it is the one shared
 * file allowed to hold markup that the icon registry otherwise owns. Its
 * colours come from `.loading__*` in index.css.
 *
 * Props: `size` (px, default 44), `label`, `class` (extra classes on the wrapper).
 */
export default function Loading(props) {
  const size = () => props.size || 44
  return (
    <div class={`loading ${props.class || ''}`} role="status" aria-live="polite">
      <svg width={size()} height={size()} viewBox="0 0 48 48" aria-hidden="true">
        <circle class="loading__track" cx="24" cy="24" r="20" fill="none" stroke-width="2" />
        <circle
          class="loading__arc"
          cx="24"
          cy="24"
          r="20"
          fill="none"
          stroke-width="2"
          stroke-linecap="round"
          stroke-dasharray="30 96"
        >
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0 24 24"
            to="360 24 24"
            dur="1.1s"
            repeatCount="indefinite"
          />
        </circle>
      </svg>
      {props.label && <span class="eyebrow">{props.label}</span>}
    </div>
  )
}
