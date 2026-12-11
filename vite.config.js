import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'
import { dirname } from 'path'
import { fileURLToPath } from 'url'
import wikiContent from './plugins/wiki-content.js'

const __dirname = dirname(fileURLToPath(import.meta.url))

// The build stamp shown in the top bar: the date on the machine that built it.
function buildDate() {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

// Same build as the Proximo marketing site: Solid + es2022, Solid in its own
// cacheable chunk. Tailwind/autoprefixer are wired once via postcss.config.js.
// The one addition is `wikiContent`, which turns `content/**/*.md` into page
// modules and the `virtual:wiki-index` navigation index (see plugins/).
export default defineConfig({
  root: __dirname,
  plugins: [wikiContent(), solid()],
  define: {
    __BUILD_DATE__: JSON.stringify(buildDate()),
  },
  server: {
    port: 5175,
    host: '0.0.0.0',
  },
  // `vite preview` serves the production build for the final verification pass.
  preview: {
    port: 4175,
    host: '0.0.0.0',
  },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        format: 'es',
        manualChunks(id) {
          const nid = id.split('\\').join('/')
          if (nid.includes('node_modules/')) {
            if (nid.includes('/solid-js/') || nid.includes('/@solidjs/')) return 'vendor-solid'
            return undefined
          }
          return undefined
        },
      },
    },
  },
})
