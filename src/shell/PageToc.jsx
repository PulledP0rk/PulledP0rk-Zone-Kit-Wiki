import { For } from 'solid-js'

/**
 * PageToc: the headings of the open page, with the one being read marked.
 * Drawn with the same guide list as the navigation tree, one size down.
 *
 * Props:
 *   headings  [{ depth, id, text }] from the page module (h2 and h3 only)
 *   active    id of the heading currently at the reading line
 */
export default function PageToc(props) {
  return (
    <nav class="flow-group" aria-label="On this page">
      <p class="eyebrow">On this page</p>
      <ul class="guide-list guide-list--toc">
        <For each={props.headings}>
          {(heading) => (
            <li>
              <a
                href={`#${heading.id}`}
                class="guide-link"
                classList={{ 'guide-link--sub': heading.depth === 3 }}
                aria-current={props.active === heading.id ? 'location' : undefined}
              >
                {heading.text}
              </a>
            </li>
          )}
        </For>
      </ul>
    </nav>
  )
}
