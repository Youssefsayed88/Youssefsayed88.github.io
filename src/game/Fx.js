// What the page does back when the robot touches it.
//
// The ledge underfoot is traced in red pencil, a ledge gives a little under a
// landing, and feet kick up pencil dashes. All of it is drawn on
// pseudo-elements and on throwaway elements positioned absolutely in the
// level, never by moving a platform's own box: Level.js measures those boxes
// with getBoundingClientRect, which a transform would shift.

// A landing softer than this gives the ledge but raises no dust.
const DUSTY_LANDING = 320
const HARD_LANDING = 1000

// How long the ledge takes to settle; the stylesheet's `ledge-give` matches.
const GIVE_MS = 420

export default class Fx {
  constructor(root) {
    this.root = root
    this.stood = null
    this.giving = new Map()
    this.reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  }

  // The platform under the feet, or null in the air.
  stand(platform) {
    const el = platform?.el ?? null
    if (el === this.stood) return
    this.stood?.classList.remove('is-stood')
    el?.classList.add('is-stood')
    this.stood = el
  }

  land(body, platform, impact) {
    if (this.reduced) return
    const el = platform?.el
    if (el) {
      // Restart it if the last landing here has not finished.
      clearTimeout(this.giving.get(el))
      el.classList.remove('is-landed')
      void el.offsetWidth
      el.classList.add('is-landed')
      this.giving.set(el, setTimeout(() => {
        el.classList.remove('is-landed')
        this.giving.delete(el)
      }, GIVE_MS))
    }

    if (impact < DUSTY_LANDING) return
    const n = impact > HARD_LANDING ? 3 : 2
    for (let i = 0; i < n; i++) {
      const reach = 16 + i * 11 + Math.random() * 6
      const rise = -(5 + i * 5 + Math.random() * 5)
      this.puff(body.x, body.y, -reach, rise)
      this.puff(body.x, body.y, reach, rise)
    }
  }

  // Pushing off: three dashes left behind under the feet.
  jump(body) {
    if (this.reduced) return
    for (const dx of [-9, 0, 9]) this.puff(body.x + dx, body.y, dx * 0.6, 14, 'fx-puff--dash')
  }

  // A sprinting footfall: one dash kicked out behind.
  step(body, facing) {
    if (this.reduced) return
    this.puff(body.x - facing * 6, body.y, -facing * (14 + Math.random() * 8), -(4 + Math.random() * 6))
  }

  // A word or a mark in red pencil that rises from a point and fades: a tick
  // for a new ledge, a line for a project found.
  pop(x, y, text, kind = '') {
    if (this.reduced) return
    const el = document.createElement('i')
    el.className = `fx-pop ${kind}`
    el.textContent = text
    el.style.left = `${x.toFixed(1)}px`
    el.style.top = `${y.toFixed(1)}px`
    el.style.setProperty('--tilt', `${(Math.random() * 12 - 6).toFixed(0)}deg`)
    el.addEventListener('animationend', () => el.remove(), { once: true })
    this.root.append(el)
  }

  // Scraps of tape and pencil thrown up from a point, falling back down.
  confetti(x, y, count = 26) {
    if (this.reduced) return
    for (let i = 0; i < count; i++) {
      const el = document.createElement('i')
      el.className = `fx-scrap fx-scrap--${i % 4}`
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.4
      const reach = 70 + Math.random() * 130
      el.style.left = `${x.toFixed(1)}px`
      el.style.top = `${y.toFixed(1)}px`
      el.style.setProperty('--dx', `${(Math.cos(angle) * reach).toFixed(0)}px`)
      el.style.setProperty('--dy', `${(Math.sin(angle) * reach).toFixed(0)}px`)
      el.style.setProperty('--turn', `${(Math.random() * 720 - 360).toFixed(0)}deg`)
      el.style.animationDelay = `${(Math.random() * 0.12).toFixed(2)}s`
      el.addEventListener('animationend', () => el.remove(), { once: true })
      this.root.append(el)
    }
  }

  puff(x, y, dx, dy, kind = '') {
    const el = document.createElement('i')
    el.className = `fx-puff ${kind}`
    el.style.left = `${x.toFixed(1)}px`
    el.style.top = `${y.toFixed(1)}px`
    el.style.setProperty('--dx', `${dx.toFixed(1)}px`)
    el.style.setProperty('--dy', `${dy.toFixed(1)}px`)
    el.style.setProperty('--turn', `${(dx * 1.5).toFixed(0)}deg`)
    el.addEventListener('animationend', () => el.remove(), { once: true })
    this.root.append(el)
  }
}
