/**
 * Tooltip: wrap a trigger to give it an on-brand hint without the native
 * `title=` attribute. It only tags the subtree with `data-tip`; the single
 * site-wide <TooltipLayer> (mounted in App) does the rendering.
 *
 * The wrapper is `display: contents`, so it adds no box and never disturbs
 * layout. For an element you already control, set `data-tip="..."` on it
 * directly instead of adding this wrapper.
 *
 * A hint is visual only. Whatever it labels must carry its own accessible
 * name (`aria-label` or visible text); the layer is hidden from assistive tech
 * so the name is not announced twice.
 *
 * Props: `label` (the hint text), `children` (the trigger).
 */
export default function Tooltip(props) {
  return (
    <span style={{ display: 'contents' }} data-tip={props.label || undefined}>
      {props.children}
    </span>
  )
}
