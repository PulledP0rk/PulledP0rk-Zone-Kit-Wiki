import { render } from 'solid-js/web'
import { Router, Route } from '@solidjs/router'
import './index.css'
import App from './App'
import HomePage from './pages/HomePage'
import DocPage from './pages/DocPage'
import NotFound from './pages/NotFound'
import SearchPage from './pages/SearchPage'
import { PATHS } from './routes'

// One app, no backend: every route is a client-side view over the content
// index. The three page components are tiny and load eagerly; what is split
// out is each page BODY (one lazy chunk per Markdown file, see src/content).
render(
  () => (
    <Router root={App}>
      <Route path={PATHS.home} component={HomePage} />
      <Route path={PATHS.search} component={SearchPage} />
      <Route path={PATHS.doc} component={DocPage} />
      <Route path="*" component={NotFound} />
    </Router>
  ),
  document.getElementById('root'),
)
