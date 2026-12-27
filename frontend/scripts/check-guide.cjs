// Start Vite locally with the API base /api/v1 and Supabase disabled.
const { chromium, webkit } = require('playwright')
const assert = require('node:assert/strict')
const base = process.env.GUIDE_URL || 'http://127.0.0.1:5173'
assert.equal(new URL(base).hostname, '127.0.0.1')

async function run(engine, width, height, language, empty) {
  const browser = await engine.launch()
  try {
    const p = await browser.newPage({ viewport: {width,height}, reducedMotion: empty ? 'reduce' : 'no-preference' })
    const name = engine.name() + width
    const writes = [], errors = []
    p.on('pageerror', e => errors.push(e.message))
    p.setDefaultTimeout(6500)
    const createdAt = new Date().toISOString()
    const profile = { id: 'demo', displayName: 'Ana Silva', username: 'ana', language, tradition: empty ? 'EVANGELICAL' : 'CATHOLIC' }
    const prayerRequest = { id: 'p', authorId: '2', authorUsername: 'maria', authorDisplayName: 'Maria Oliveira',
      title: 'Pela recuperação da minha mãe', body: 'Peço que nos acompanhem em oração.', category: 'HEALTH',
      visibility: 'PUBLIC', createdAt, prayedCount: 1, prayerTypeCounts: {HAIL_MARY: 1} }
    const data = {
      '/profile': profile,
      '/feed/home': { items: empty ? [] : [{kind: 'PRAYER_REQUEST', prayerRequest}], pagination: {page: 1, totalPages: 1, total: empty ? 0 : 1} },
      '/verses/today': empty ? {} : {verse: {id: 'v', text: 'O Senhor é meu pastor e nada me faltará.', reference: 'Salmo 23,1'}},
      '/profile/stats': {requestsCreated: 0, prayerActionsTotal: 0, prayerActionsReceived: 0, streakDays: 0},
      '/notifications': {items: [], unreadCount: 0, friendRequests: 0}
    }
    await p.route('**/*', r => {
      const url = new URL(r.request().url())
      if (url.origin !== base) return r.abort()
      if (r.request().method() !== 'GET') writes.push(url.pathname)
      if (!url.pathname.startsWith('/api/v1/')) return r.continue()
      return r.fulfill({json: data[url.pathname.slice(7)] || {items: []}})
    })
    await p.addInitScript(() => localStorage.setItem('accessToken', 'fixture'))
    const click = selector => p.locator(selector).first().click()
    async function shot(key) {
      await p.waitForTimeout(410)
      if (process.env.GUIDE_SHOTS) await p.screenshot({path: '/tmp/guide-' + name + key + '.jpg', quality: 86})
    }
    await p.goto(base + '/feed')
    await p.waitForSelector('.guide-invite')
    await shot('intro')
    await click('.guide-invite .guide-link')
    await p.reload()
    await click('.guide-title button')
    await p.waitForSelector('.guide-panel')
    await p.keyboard.press('Escape')
    await click('.guide-invite .btn')
    const ids = ['feed','pray','write','verse','search','friends','groups','alerts','profile','finish']
    for (const [i,id] of ids.entries()) {
      await p.waitForURL('**?guia=' + id)
      await p.waitForSelector('.guide-panel')
      await shot(id)
      const dims = await p.evaluate(() => {
        const box = document.querySelector('.guide-panel').getBoundingClientRect()
        const hole = document.querySelector('.guide-hole').getBoundingClientRect()
        if (hole.width && box.x < hole.right && box.right > hole.x && box.y < hole.bottom && box.bottom > hole.y) {
          throw Error('Guide obscures highlighted element')
        }
        return [Math.round(box.x),Math.round(box.y),Math.round(box.right),Math.round(box.bottom),hole.width,Math.round(hole.bottom),document.documentElement.scrollWidth]
      })
      console.log(name, id, dims.join(','))
      assert(dims[0] >= 0 && dims[1] >= 0 && dims[2] <= width && dims[3] <= height && dims[6] === width)
      if (id !== 'finish' && !(empty && ['pray','verse'].includes(id))) assert(dims[4] > 0, id)
      if (id === 'pray') {
        await click('.guide-practice .rx')
        assert.equal(await p.locator('.guide-practice .rx__count').textContent(), '1')
      }
      if (id === 'write') {
        await click('.guide-panel .audience button')
        assert.equal(await p.locator('.guide-panel .audience button').first().getAttribute('aria-pressed'), 'true')
      }
      if (id === 'groups') {
        await p.keyboard.press('Escape')
        await p.waitForSelector('.guide-invite')
        await p.reload()
        await click('.guide-invite .btn')
        await p.waitForURL('**?guia=groups')
        await click('.guide-panel footer .guide-link')
        await p.waitForURL('**?guia=friends')
        await click('.guide-panel footer .btn')
        await p.waitForURL('**?guia=groups')
      }
      if (i < ids.length-1) await click('.guide-panel footer .btn')
    }
    if (empty) {
      await click('.guide-actions button')
      await p.waitForSelector('.publish[open]')
      await p.keyboard.press('Escape')
    } else if (width === 1366) {
      await click('.guide-actions button:last-child')
      await p.waitForURL('**?scope=public')
    } else await click('.guide-panel footer .btn')
    await p.waitForSelector('.guide-title button')
    await p.reload()
    await p.waitForSelector('.guide-title button')
    assert.equal(await p.locator('.guide-invite').count(), 0)
    assert.deepEqual(writes, [])
    assert.deepEqual(errors, [])
    console.log(name, 'PASS')
  } finally { await browser.close() }
}
const scenarios = [[chromium,375,812,'PT_BR',false],[chromium,1366,860,'PT_BR',false],
  [webkit,320,568,'ES',true],[webkit,1024,768,'EN',false]]
Promise.allSettled(scenarios.map(test => run(...test))).then(results => {
  for (const result of results) if (result.reason) { console.error(result.reason); process.exitCode = 1 }
})
