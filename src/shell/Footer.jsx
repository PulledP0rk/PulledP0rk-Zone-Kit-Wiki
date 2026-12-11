import { AI_DISCLOSURE } from '../site'

/** The heading's id. Prefixed so a page heading named the same cannot collide. */
const HEADING_ID = 'site-ai-disclosure'

/**
 * Footer: the last line of every page, and the top bar's counterpart. It holds
 * one region, the site's AI disclosure.
 *
 * It follows the body's columns: the label stands under the navigation rail
 * and the words under the article, so the footer reads as the page's own last
 * row and not as a strip laid across it. Below the rail's breakpoint the two
 * stack.
 */
export default function Footer() {
  return (
    <footer class="shell-foot">
      <section class="shell-foot__inner" aria-labelledby={HEADING_ID}>
        <h2 id={HEADING_ID} class="eyebrow">
          AI disclosure
        </h2>
        <p class="shell-foot__text measure">{AI_DISCLOSURE}</p>
      </section>
    </footer>
  )
}
