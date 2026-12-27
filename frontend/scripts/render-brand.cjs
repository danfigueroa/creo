// Run from frontend with a local Vite server and Playwright Chromium.
const { chromium } = require('playwright')
const { writeFileSync, copyFileSync } = require('node:fs')
const assert = require('node:assert/strict')
const base = process.env.BRAND_URL || 'http://127.0.0.1:5173'
assert.equal(new URL(base).hostname, '127.0.0.1')

async function render() {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
    await page.goto(base + '/scripts/og-image.html')
    await page.evaluate(async () => {
      await document.fonts.ready
      await document.images[0].decode()
      if (![...document.fonts].some(font => font.status === 'loaded')) throw Error('Missing DM Sans')
    })
    await page.screenshot({ path: 'public/creo-social-v2.png', animations: 'disabled' })
    copyFileSync('public/creo-social-v2.png', 'public/og.png')
    copyFileSync('public/creo-app-icon.svg', 'public/favicon.svg')
    async function png(size, solid = false) {
      const data = await page.evaluate(([size,solid]) => {
        const canvas = document.createElement('canvas')
        canvas.height = canvas.width = size
        const ctx = canvas.getContext('2d')
        if (solid) {
          ctx.fillStyle = '#2251da'
          ctx.fillRect(0,0,size,size)
        }
        ctx.drawImage(document.images[0], 0, 0, size, size)
        return canvas.toDataURL().split(',')[1]
      }, [size,solid])
      return Buffer.from(data, 'base64')
    }
    writeFileSync('public/apple-touch-icon.png', await png(180,true))
    const sizes = [16,32,48]
    const header = Buffer.alloc(6 + 16 * sizes.length)
    header.writeUInt16LE(1,2)
    header.writeUInt16LE(sizes.length,4)
    let offset = header.length
    const images = []
    for (const size of sizes) {
      const image = await png(size)
      if (size === 32) writeFileSync('public/favicon-32.png', image)
      const start = 6 + 16 * images.length
      header[start] = header[start+1] = size
      header.writeUInt16LE(1,start+4)
      header.writeUInt16LE(32,start+6)
      header.writeUInt32LE(image.length,start+8)
      header.writeUInt32LE(offset,start+12)
      images.push(image)
      offset += image.length
    }
    writeFileSync('public/favicon.ico', Buffer.concat([header, ...images]))
  } finally { await browser.close() }
}
render().catch(error => { console.error(error); process.exitCode = 1 })
