import { A } from '@solidjs/router'
import { PATHS } from '../routes'
import { SITE } from '../site'

/**
 * Brand: the status LED, the owner wordmark and the site name. Links home.
 * Used by the top bar and by the navigation drawer's header.
 */
export default function Brand() {
  return (
    <A href={PATHS.home} end class="brand" aria-label={`${SITE.name} home`}>
      <span class="statusdot" aria-hidden="true" />
      <span class="brand__name">{SITE.owner}</span>
      <span class="brand__sub">/ {SITE.name}</span>
    </A>
  )
}
