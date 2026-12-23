// Doodles in the margins of the graph paper, moving.
//
// A fixed layer behind the level: clouds and a paper plane drifting across, a
// gear turning, stars twinkling. Each sits at its own depth and scrolls slower
// than the page, so the paper has some distance in it. Decorative only: never
// measured, never a platform, and nothing in the level's layout knows it is
// there.
//
// Positions wrap. A doodle that scrolls off the top comes back in at the
// bottom, so the same handful covers a page of any length.

const SVG = (body) => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`

const SHAPES = {
  plane: SVG('<path d="M4 23 44 7 31 41l-9-14z"/><path d="M22 27 44 7"/><path d="M22 27v10l5-5"/>'),
  cloud: SVG('<path d="M12 35c-6 0-9-4-8-9 1-4 5-6 9-5 1-6 7-9 13-7 4 1 7 5 7 9 5 0 9 3 8 8-1 3-4 4-8 4z"/>'),
  star: SVG('<path d="m24 6 5 12 13 1-10 9 3 13-11-7-11 7 3-13L6 19l13-1z"/>'),
  spark: SVG('<path d="M24 9v30M9 24h30M14 14l20 20M34 14 14 34"/>'),
  gear: SVG('<circle cx="24" cy="24" r="11"/><circle cx="24" cy="24" r="4"/><path d="M24 5v8M24 35v8M5 24h8M35 24h8M11 11l5 5M32 32l5 5M37 11l-5 5M16 32l-5 5"/>'),
  planet: SVG('<circle cx="24" cy="24" r="10"/><path d="M15 28C8 31 4 33 5 35c2 3 13 0 24-6s17-12 15-15c-1-2-5-1-10 1"/>'),
  cube: SVG('<path d="m9 17 15-8 15 8v15l-15 8-15-8z"/><path d="m9 17 15 8 15-8M24 25v15"/>'),
  birds: SVG('<path d="M4 20q5-7 10 0 5-7 10 0M28 32q4-6 8 0 4-6 8 0"/>'),
  squiggle: SVG('<path d="M4 24q5-14 10 0t10 0 10 0 10 0"/>'),
}

// kind, x and y as fractions of the wrap box, size in px, depth (how much of
// the page's scroll it follows), and what it does: `vx` drifts across in px/s,
// `spin` turns in deg/s, `bob` rises and falls in px, `twinkle` pulses.
const DOODLES = [
  { kind: 'cloud', x: 0.06, y: 0.05, size: 92, depth: 0.12, vx: 9, bob: 4 },
  { kind: 'plane', x: 0.30, y: 0.16, size: 44, depth: 0.30, vx: 52, bob: 16, accent: true },
  { kind: 'star', x: 0.93, y: 0.10, size: 30, depth: 0.22, twinkle: 1, spin: 8 },
  { kind: 'gear', x: 0.035, y: 0.34, size: 58, depth: 0.26, spin: 14 },
  { kind: 'gear', x: 0.068, y: 0.375, size: 34, depth: 0.26, spin: -24 },
  { kind: 'spark', x: 0.80, y: 0.27, size: 18, depth: 0.38, twinkle: 1.6, accent: true },
  { kind: 'cloud', x: 0.62, y: 0.42, size: 120, depth: 0.10, vx: -6, bob: 5 },
  { kind: 'birds', x: 0.5, y: 0.30, size: 40, depth: 0.2, vx: -24, bob: 8 },
  { kind: 'planet', x: 0.95, y: 0.52, size: 62, depth: 0.18, bob: 9, sway: 6 },
  { kind: 'cube', x: 0.05, y: 0.66, size: 44, depth: 0.32, bob: 7, sway: 10 },
  { kind: 'spark', x: 0.12, y: 0.52, size: 14, depth: 0.42, twinkle: 2.1 },
  { kind: 'squiggle', x: 0.9, y: 0.74, size: 54, depth: 0.28, sway: 8, bob: 3, accent: true },
  { kind: 'star', x: 0.08, y: 0.86, size: 22, depth: 0.36, twinkle: 1.3, spin: -10 },
  { kind: 'cloud', x: 0.35, y: 0.80, size: 76, depth: 0.14, vx: 13, bob: 3 },
  { kind: 'spark', x: 0.955, y: 0.9, size: 16, depth: 0.4, twinkle: 1.8 },
  { kind: 'plane', x: 0.7, y: 0.64, size: 30, depth: 0.2, vx: -34, bob: 12, flip: true },
]

// Room past each edge of the screen for a doodle to be fully out of sight
// before it wraps.
const PAD = 130

const mod = (n, m) => ((n % m) + m) % m

export default class Backdrop {
  constructor() {
    this.el = document.createElement('div')
    this.el.className = 'backdrop'
    this.el.setAttribute('aria-hidden', 'true')

    // A phone has no margins to draw in: fewer, smaller, and fainter (see the
    // stylesheet) so they stay behind the text.
    const small = window.innerWidth < 700
    this.items = DOODLES.filter((_, i) => !small || i % 2 === 0).map((d, i) => {
      const el = document.createElement('span')
      el.className = `backdrop__doodle${d.accent ? ' is-accent' : ''}`
      const size = d.size * (small ? 0.8 : 1.25)
      el.style.width = el.style.height = `${size}px`
      el.innerHTML = SHAPES[d.kind]
      this.el.append(el)
      return { ...d, el, size, phase: i * 1.7 }
    })

    document.body.prepend(this.el)
    this.reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    this.t = 0
    this.update(0)
  }

  update(delta) {
    // Held still for anyone who asked for less motion; the doodles are still
    // there, and still slide past as the page scrolls.
    if (!this.reduced) this.t += delta
    const t = this.t
    const w = window.innerWidth + PAD * 2
    // Taller than the screen, so the doodles are not the same distance apart
    // on every monitor and never crowd a short one.
    const h = Math.max(window.innerHeight, 900) * 1.5
    const scroll = window.scrollY

    for (const d of this.items) {
      const wave = Math.sin(t * 0.9 + d.phase)
      // Drifters cross the whole wrap box; the rest keep their place on screen,
      // by their centre, so one at 0.04 is in the left margin at any width.
      const x = d.vx ? mod(d.x * w + d.vx * t, w) - PAD : d.x * window.innerWidth - d.size / 2
      const y = mod(d.y * h - scroll * d.depth, h) - PAD + (d.bob ?? 0) * wave

      let rotate = (d.spin ?? 0) * t + (d.sway ?? 0) * Math.sin(t * 0.6 + d.phase)
      // A plane noses up and down along its own path.
      if (d.kind === 'plane') rotate += Math.cos(t * 0.9 + d.phase) * (d.flip ? -10 : 10)
      const scale = d.twinkle ? 0.75 + 0.25 * Math.sin(t * d.twinkle * 2 + d.phase) : 1

      d.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rotate.toFixed(1)}deg) scale(${d.flip ? -scale.toFixed(2) : scale.toFixed(2)}, ${scale.toFixed(2)})`
    }
  }
}
