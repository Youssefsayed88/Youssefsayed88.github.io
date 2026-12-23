// Which projects this visitor has opened.
//
// A project is "found" once its panel has been open, however it got there: E,
// the bubble, a click, standing still, a deep link or the chatbot. On the page
// that is the tape coming off its photo and a pin going in, and one more stroke
// on the tally in the corner.
//
// Kept in localStorage, so someone who comes back finds their pins where they
// left them. Storage that is missing or refuses (private mode, a sandboxed
// frame) costs the memory between visits and nothing else.

const KEY = 'found-projects'

// The stored list, cut down to ids that still exist: a project renamed or
// removed since the last visit must not count towards the tally. Pure.
export function restore(stored, known) {
  let list = []
  try { list = JSON.parse(stored ?? '[]') } catch { /* not ours, or damaged */ }
  if (!Array.isArray(list)) return new Set()
  return new Set(list.filter((id) => known.has(id)))
}

// A tally: strokes in bundles of five. Pure, so the smoke test can count it.
export function tallyGroups(count) {
  const groups = Array(Math.floor(count / 5)).fill(5)
  if (count % 5) groups.push(count % 5)
  return groups
}

export default class Found {
  // `key` is where the list is kept: the same bookkeeping also remembers which
  // ledges have been stood on (see progress.js).
  constructor(ids, key = KEY) {
    this.known = new Set(ids)
    this.key = key
    let stored = null
    try { stored = window.localStorage.getItem(key) } catch { /* no storage */ }
    this.ids = restore(stored, this.known)
  }

  get count() { return this.ids.size }
  get total() { return this.known.size }
  has(id) { return this.ids.has(id) }

  // True the first time a project is added.
  add(id) {
    if (!this.known.has(id) || this.ids.has(id)) return false
    this.ids.add(id)
    try { window.localStorage.setItem(this.key, JSON.stringify([...this.ids])) } catch { /* no storage */ }
    return true
  }

  // Start over: nothing found.
  clear() {
    this.ids = new Set()
    try { window.localStorage.removeItem(this.key) } catch { /* no storage */ }
  }
}
