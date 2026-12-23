// The section label, the movement hint and the tally of projects found — the
// only screen-fixed text left.
//
// What a project has to say is said by the project, in a speech bubble next to
// its thumbnail: see Bubble.js.
import { tallyGroups } from '../game/found.js'

export default class Hud {
  constructor() {
    this.roomEl = document.getElementById('room-label')
    this.hintEl = document.getElementById('hint')
    this.foundEl = document.getElementById('found')
    this.room = null
    this.hintHidden = false
  }

  setRoom(label) {
    if (label === this.room) return
    this.room = label
    if (this.roomEl) this.roomEl.textContent = label
  }

  // The tally in the corner: a stroke per project opened, bundled in fives
  // with the fifth struck through the other four, and the same thing in words
  // for anyone not reading strokes.
  setFound(count, total) {
    if (!this.foundEl) return
    this.foundEl.hidden = false
    // A new stroke is drawn in; the first count of a visit just appears.
    if (this.foundCount !== undefined && count > this.foundCount) {
      this.foundEl.classList.remove('is-bumped')
      void this.foundEl.offsetWidth
      this.foundEl.classList.add('is-bumped')
    }
    this.foundCount = count
    this.foundEl.querySelector('.found__tally').innerHTML = tallyGroups(count)
      .map((n) => `<span class="found__group${n === 5 ? ' is-full' : ''}">${'<i></i>'.repeat(Math.min(n, 4))}</span>`).join('')
    this.foundEl.querySelector('.found__count').textContent = `${count} of ${total}`
  }

  // Once they have moved, the hint has done its job.
  hideHint() {
    if (this.hintHidden || !this.hintEl) return
    this.hintHidden = true
    this.hintEl.classList.add('is-hidden')
  }
}
