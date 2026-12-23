// The to-do card by the name and the level report in the ground.
//
// The card says what there is to do on this page: get down it, find the
// projects, stand on everything. The report is what the ground hands back the
// first time the robot lands on it: the time, the two counts, a stamp, and the
// way to the contact details just under it. Both are built here rather than in
// the level's markup because they mean nothing to someone only reading.
import { clock, stampFor } from '../game/progress.js'

export default class Report {
  constructor(root, { onUp, onReset }) {
    this.card = document.createElement('aside')
    this.card.className = 'mission'
    this.card.setAttribute('aria-label', 'Things to do on this page')
    this.card.innerHTML = `
      <p class="mission__title">To do</p>
      <ul class="mission__list">
        <li data-m="bottom">Get to the bottom of the page</li>
        <li data-m="found">Find every project <b></b></li>
      </ul>
      <p class="mission__best" hidden></p>`
    root.querySelector('#about')?.append(this.card)

    this.el = document.createElement('section')
    this.el.className = 'report'
    this.el.hidden = true
    this.el.setAttribute('aria-live', 'polite')
    this.el.setAttribute('aria-label', 'Level report')
    this.el.innerHTML = `
      <p class="report__title">Level report</p>
      <p class="report__stamp" aria-label="Result"></p>
      <dl class="report__rows">
        <div><dt>time down</dt><dd data-r="time"></dd></div>
        <div><dt>projects found</dt><dd data-r="found"></dd></div>
      </dl>
      <p class="report__next"></p>
      <p class="report__actions">
        <button type="button" class="report__btn" data-act="up">Back up for the rest &uarr;</button>
        <button type="button" class="report__btn report__btn--quiet" data-act="reset">Rub it out and start over</button>
      </p>`
    const ground = root.querySelector('.lv-ground')
    ground?.insertBefore(this.el, ground.querySelector('.lv-ground__info'))

    this.el.addEventListener('click', (event) => {
      const act = event.target.closest('[data-act]')?.dataset.act
      if (act === 'up') onUp()
      if (act === 'reset') onReset()
    })
  }

  // The counts, wherever they are shown. `stats` is
  // { found, projects, finished, best }.
  update(stats) {
    this.stats = stats
    const { found, projects, finished, best } = stats
    this.item('bottom', finished)
    this.item('found', found >= projects, `${found} of ${projects}`)

    const bestEl = this.card.querySelector('.mission__best')
    bestEl.hidden = best === null
    if (best !== null) bestEl.textContent = `best time down: ${clock(best)}`

    this.set('found', `${found} of ${projects}`)
    // The stamp is earned once and only improves while the robot is down here.
    if (!this.el.hidden) this.write()
  }

  // The robot has reached the ground. `time` is null when the run was not a
  // clean one from the top.
  finish(stats, { time, record }) {
    this.last = { time, record }
    this.update(stats)
    this.set('time', time === null ? 'not timed' : clock(time) + (record ? ' (new best)' : ''))
    this.el.hidden = false
    this.write()
    // Stamped again on every arrival.
    this.el.classList.remove('is-stamped')
    void this.el.offsetWidth
    this.el.classList.add('is-stamped')
  }

  write() {
    const { found, projects } = this.stats
    this.el.querySelector('.report__stamp').textContent = stampFor({ ...this.stats, time: this.last?.time ?? null })
    const left = projects - found
    this.el.querySelector('.report__next').textContent = left > 0
      ? `${left} ${left === 1 ? 'project is' : 'projects are'} still taped down up there. Want to talk instead? The details are just below.`
      : 'Every project found. Thank you for playing all of it. Want to talk? The details are just below.'
    this.el.querySelector('[data-act="up"]').textContent = left > 0 ? 'Back up for the rest \u2191' : 'Back to the top \u2191'
  }

  hide() {
    this.el.hidden = true
    this.last = null
  }

  item(name, done, count) {
    const li = this.card.querySelector(`[data-m="${name}"]`)
    li.classList.toggle('is-done', done)
    if (count !== undefined) li.querySelector('b').textContent = count
  }

  set(name, text) {
    this.el.querySelector(`[data-r="${name}"]`).textContent = text
  }
}
