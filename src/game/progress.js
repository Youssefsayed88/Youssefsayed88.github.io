// How a run down the page is scored.
//
// Three things are counted: the projects opened (found.js), the ledges stood
// on, and the time from the first step to the ground. None of it gates
// anything; it is there so the page has a top, a bottom and a reason to go
// back up. The counts are shown on the to-do card by the name and on the level
// report in the ground (src/ui/Report.js).

const KEY = 'level-run'

// Under this, a clean run down earns the speedrun stamp.
export const FAST = 45

// "1:07". Pure.
export function clock(seconds) {
  const s = Math.max(0, Math.round(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

// The word stamped on the report, best claim first. `time` is null for a run
// that skipped part of the page by the rail or a link. Pure.
export function stampFor({ found, projects, time }) {
  const fast = time !== null && time < FAST
  if (projects > 0 && found >= projects) return fast ? '100%' : 'Found them all'
  if (fast) return 'Speedrun'
  if (found > 0) return 'Good eye'
  return 'Passing through'
}

// What is kept between visits: whether the bottom was ever reached, and the
// quickest clean run. Pure; anything unreadable is a fresh start.
export function restoreRun(stored) {
  let run = null
  try { run = JSON.parse(stored ?? 'null') } catch { /* damaged */ }
  const best = typeof run?.best === 'number' && run.best > 0 ? run.best : null
  return { finished: !!run?.finished, best }
}

// One trip from the top: timed from the first input, void for the clock once
// the robot has been carried anywhere.
export default class Run {
  constructor() {
    let stored = null
    try { stored = window.localStorage.getItem(KEY) } catch { /* no storage */ }
    Object.assign(this, restoreRun(stored))
    this.restart()
  }

  restart() {
    this.time = 0
    this.started = false
    this.carried = false
    this.done = false
  }

  tick(delta, moving) {
    if (this.done) return
    if (moving) this.started = true
    if (this.started) this.time += delta
  }

  // The ground. Returns this run's time, or null if it was not a clean one,
  // and whether that time is a new best.
  finish() {
    this.done = true
    this.finished = true
    const time = this.carried || !this.started ? null : this.time
    const record = time !== null && (this.best === null || time < this.best)
    if (record) this.best = time
    this.save()
    return { time, record }
  }

  forget() {
    this.finished = false
    this.best = null
    try { window.localStorage.removeItem(KEY) } catch { /* no storage */ }
    this.restart()
  }

  save() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ finished: this.finished, best: this.best }))
    } catch { /* no storage */ }
  }
}
