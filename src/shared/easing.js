/**
 * JS mirror of the `--ease-*` and `--dur-*` tokens in `src/index.css`. Keep the
 * two in sync.
 *
 * - `EASING.*`    cubic-bezier STRINGS for inline styles / Web Animations.
 * - `cssEase()`   returns `var(--ease-<name>)` for inline `style` transitions.
 * - `easeFns.*`   the actual `t => eased` functions for rAF tweens.
 * - `DURATION.*`  milliseconds, for timers that must agree with a CSS transition.
 *
 * Per the motion policy: feature files must NOT write a raw `cubic-bezier(...)`
 * or a bare millisecond count. Pull a value from here (or a Tailwind
 * `ease-*` / `duration-*` utility, or a CSS `var(--ease-*)`) instead.
 */

export const EASING = {
  standard: 'cubic-bezier(0.45, 0, 0.55, 1)', // easeInOutQuad: the site default
  out: 'cubic-bezier(0.16, 0.9, 0.3, 1)', // decelerate: things arriving
  in: 'cubic-bezier(0.5, 0, 0.75, 0)', // accelerate: things leaving
  inOut: 'cubic-bezier(0.45, 0, 0.55, 1)',
  emphasized: 'cubic-bezier(0.2, 0, 0, 1)',
  linear: 'linear',
}

export const DEFAULT_EASING = EASING.standard

export const DURATION = {
  fast: 150, // --dur-fast
  base: 250, // --dur-base
  popup: 280, // --dur-popup
  /** How long a pointer rests on a control before its hint appears. */
  hintDelay: 350,
  /** How long a "Copied" confirmation stays before the control resets. */
  confirm: 1600,
}

export function cssEase(name = 'standard') {
  return `var(--ease-${name === 'inOut' ? 'in-out' : name})`
}

export const easeFns = {
  standard: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2), // easeInOutQuad
  out: (t) => 1 - Math.pow(1 - t, 3), // easeOutCubic
  in: (t) => t * t * t, // easeInCubic
  inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  linear: (t) => t,
}

export const defaultEaseFn = easeFns.standard
