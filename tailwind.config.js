/**
 * ORBITAL design tokens -> Tailwind utilities.
 *
 * The source of truth for every value is `src/index.css` (`:root`). This file
 * only MAPS those CSS vars onto utility classes. Never hardcode a literal in a
 * feature file: add a token in index.css and wire it here.
 *
 * `transitionTimingFunction` and `transitionDuration` override Tailwind's
 * built-ins so every `transition` / `ease-*` / `duration-*` utility resolves to
 * a central token (the motion policy in CLAUDE.md).
 */

// Windows-safe globs. `plugins/` is scanned too: the Markdown renderer there
// emits class names that exist in no .jsx file.
const content = ['./index.html', './src/**/*.{js,jsx}', './plugins/**/*.js'].map((p) =>
  p.split('\\').join('/'),
)

export default {
  content,
  theme: {
    extend: {
      colors: {
        void: 'var(--void)',
        panel: {
          0: 'var(--panel-0)',
          1: 'var(--panel-1)',
          2: 'var(--panel-2)',
        },
        line: {
          DEFAULT: 'var(--line)',
          strong: 'var(--line-strong)',
        },
        steel: {
          DEFAULT: 'var(--steel)',
          dim: 'var(--steel-dim)',
        },
        ghost: 'var(--ghost)',
        signal: 'var(--signal)',
      },
      fontFamily: {
        display: 'var(--font-display)',
        mono: 'var(--font-mono)',
      },
      // The type scale, named by role. `display` is a clamp and lives on the
      // `.display` class in index.css, not here.
      fontSize: {
        micro: ['var(--text-micro)', { lineHeight: '1.4' }],
        meta: ['var(--text-meta)', { lineHeight: '1.5' }],
        detail: ['var(--text-detail)', { lineHeight: '1.5' }],
        ui: ['var(--text-ui)', { lineHeight: '1.45' }],
        body: ['var(--text-body)', { lineHeight: '1.7' }],
        lede: ['var(--text-lede)', { lineHeight: '1.55' }],
        title: ['var(--text-title)', { lineHeight: '1.2' }],
      },
      spacing: {
        'flow-pair': 'var(--flow-pair)',
        'flow-item': 'var(--flow-item)',
        'flow-group': 'var(--flow-group)',
        'flow-region': 'var(--flow-region)',
        'flow-chapter': 'var(--flow-chapter)',
      },
      borderRadius: {
        DEFAULT: 'var(--radius)',
      },
      letterSpacing: {
        eyebrow: '0.34em',
        brand: '0.42em',
        wide: '0.2em',
      },
      transitionTimingFunction: {
        DEFAULT: 'var(--ease-standard)',
        standard: 'var(--ease-standard)',
        out: 'var(--ease-out)',
        in: 'var(--ease-in)',
        'in-out': 'var(--ease-in-out)',
        emphasized: 'var(--ease-emphasized)',
        linear: 'var(--ease-linear)',
      },
      transitionDuration: {
        DEFAULT: 'var(--dur-fast)',
        fast: 'var(--dur-fast)',
        base: 'var(--dur-base)',
        popup: 'var(--dur-popup)',
      },
      boxShadow: {
        bloom: 'var(--bloom)',
      },
    },
  },
  plugins: [],
}
