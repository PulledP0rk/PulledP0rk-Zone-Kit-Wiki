import { onMount } from 'solid-js'
import { Button, icons } from '../shared/primitives'
import { PATHS } from '../routes'
import { pageTitle } from '../site'

/**
 * NotFound: an unknown URL. Rendered by the catch-all route, and by DocPage
 * when a `/section/slug` path matches the route shape but no page.
 */
export default function NotFound() {
  onMount(() => {
    document.title = pageTitle('Not found')
  })

  return (
    <div class="page flow-group">
      <p class="eyebrow">Error / 404</p>
      <h1 class="display">Signal lost.</h1>
      <p class="lede measure">
        That coordinate is not on the map. The page you are looking for does not exist, or it has
        moved.
      </p>
      <div class="flow-row-item">
        <Button variant="ghost" href={PATHS.home}>
          {icons.arrowLeft()}
          Back to index
        </Button>
      </div>
    </div>
  )
}
