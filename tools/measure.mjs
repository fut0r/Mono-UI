// Start npm run preview in another terminal. These measurements are local samples,
// affected by hardware, browser version and concurrent workloads.
import { chromium, firefox, webkit, devices } from 'playwright'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const url = 'http://127.0.0.1:4173'
const report = { version: JSON.parse(readFileSync('dist/package.json')).version }
function size(dir) {
  return readdirSync(dir, { recursive: true }).reduce((sum, file) => {
    const stat = statSync(join(dir, file))
    return sum + (stat.isFile() ? stat.size : 0)
  }, 0)
}
report.fileBytes = {
  distribution: size('dist'),
  fonts: size('dist/fonts'),
  icons: size('dist/icons'),
  site: size('site'),
}
for (const engine of [chromium, firefox, webkit]) {
  const browser = await engine.launch()
  try {
    const page = await browser.newPage()
    await page.goto(url + '/examples/components/table.html')
    const metrics = await page.evaluate(async () => {
      await document.fonts.ready
      const host = document.createElement('main')
      document.body.replaceChildren(host)
      const timings = { init500: [], toggle100: [], render1000: [], sort1000: [] }
      const measure = (key, act) => {
        const start = performance.now()
        const result = act()
        timings[key].push(performance.now() - start)
        return result
      }
      const table =
        '<table class="mono-table" data-mono-table><thead><tr><th data-mono-sort="number"><button>Number</button></th></tr></thead><tbody>' +
        Array.from({ length: 1000 }, (_, i) => '<tr><td>' + (1000 - i) + '</td></tr>').join('') +
        '</tbody></table>'
      for (let n = 0; n < 7; n++) {
        host.innerHTML =
          '<button class="mono-btn" data-mono-press aria-pressed="false">Watch</button>'.repeat(500)
        const cleanup = measure('init500', () => MonoUI.init(host))
        const btn = host.firstChild
        measure('toggle100', () => {
          for (let i = 0; i < 100; i++) btn.click()
        })
        if (btn.getAttribute('aria-pressed') !== 'false') throw Error('Toggle state')
        cleanup()
        measure('render1000', () => {
          host.innerHTML = table
          void host.offsetHeight
        })
        const unmount = MonoUI.init(host)
        measure('sort1000', () => {
          host.querySelector('button').click()
          void host.offsetHeight
        })
        if (host.querySelector('td').textContent !== '1') throw Error('Sort failed')
        unmount()
      }
      return Object.fromEntries(
        Object.entries(timings).map(([key, values]) => [
          key,
          +values.sort((a, b) => a - b)[3].toFixed(2),
        ]),
      )
    })
    report[engine.name()] = { version: browser.version(), medianMs: metrics }
    if (engine !== firefox) {
      const device = engine === chromium ? 'Pixel 7' : 'iPhone 13'
      const phone = await browser.newPage(devices[device])
      if (engine === chromium) {
        const session = await phone.context().newCDPSession(phone)
        await session.send('Network.enable')
        await session.send('Network.emulateNetworkConditions', {
          offline: false,
          latency: 150,
          downloadThroughput: 200000,
          uploadThroughput: 90000,
        })
        await session.send('Emulation.setCPUThrottlingRate', { rate: 4 })
      }
      await phone.goto(url + '/', { timeout: 90000 })
      await phone.locator('a[href="#demo"]').tap()
      await phone.locator('#task-items input').last().tap()
      assert.equal(await phone.locator('#home-example output').textContent(), '3 / 4')
      report[device] = await phone.evaluate(() => ({
        width: innerWidth,
        overflow: document.documentElement.scrollWidth - innerWidth,
        domContentLoadedMs: Math.round(
          performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd,
        ),
        loadMs: Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd),
        firstContentfulPaintMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      }))
      assert.equal(report[device].overflow, 0)
    }
  } finally {
    await browser.close()
  }
}
console.log(JSON.stringify(report, null, 2))
