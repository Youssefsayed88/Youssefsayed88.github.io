// Screenshots of the level, for looking at a design change without playing to it.
//
//   node scripts/shot.mjs <out-dir> [width] [height] [js-to-run-first]
//
// Serves the source with the dev server, stands the robot on a few platforms
// in turn and saves one PNG per stop. Not part of any test.

import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { setTimeout as sleep } from 'node:timers/promises'
import { launchChrome, waitFor, chromePath } from './lib/chrome.mjs'

const [out = 'shots', width = '1280', height = '800', setup = ''] = process.argv.slice(2)
const PORT = 5199
const ORIGIN = `http://127.0.0.1:${PORT}`

if (!chromePath()) {
  console.error('No Chrome found.')
  process.exit(1)
}
mkdirSync(out, { recursive: true })

const children = []
process.on('exit', () => children.forEach((c) => { try { c.kill() } catch {} }))
children.push(spawn(process.execPath, [
  'node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort',
], { stdio: 'ignore' }))

const { cdp, close } = await launchChrome({
  port: 9377,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
process.on('exit', close)

await waitFor(() => fetch(`${ORIGIN}/`).then((r) => r.ok), 'the dev server')
await cdp.send('Runtime.enable')
await cdp.send('Page.enable')
await cdp.send('Emulation.setDeviceMetricsOverride', {
  width: +width, height: +height, deviceScaleFactor: 1, mobile: +width < 600,
})
await cdp.send('Page.navigate', { url: `${ORIGIN}/?play` })
await cdp.send('Page.bringToFront')
await waitFor(() => cdp.eval('!!window.game'), 'the game to start')
await waitFor(() => cdp.eval('window.game.avatar.ready'), 'the robot to load', 160)
await sleep(1500)
if (setup) console.log('setup:', await cdp.eval(setup))

// Every stop: a platform to stand on, picked in the page.
const stops = await cdp.eval(`(() => {
  const g = window.game
  const ids = [...g.level.byId.keys()]
  const pick = (test) => ids.find(test)
  return [
    ['top', g.level.spawn.id],
    ['shelf', pick((id) => id.startsWith('project-'))],
    ['skills', pick((id) => /skill/.test(id))],
    ['ground', ids.find((id) => g.level.byId.get(id).solid)],
  ].filter((s) => s[1])
})()`)

for (const [name, id] of stops) {
  await cdp.eval(`(() => {
    const g = window.game
    const p = g.level.byId.get(${JSON.stringify(id)})
    const x = p.solid && g.level.portal ? g.level.portal.left - 120 : p.left + (p.right - p.left) * 0.4
    g.body = { ...g.body, x, y: p.top, vx: 0, verticalVelocity: 0, grounded: true, on: p.id }
    g.camera.snap(g.body)
  })()`)
  await sleep(1400)
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' })
  writeFileSync(`${out}/${name}-${width}.png`, Buffer.from(data, 'base64'))
  console.log(`${out}/${name}-${width}.png`)
}

close()
process.exit(0)
