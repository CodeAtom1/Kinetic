// Regenerates the app icons: node scripts/make-icons.mjs (needs Playwright's Chromium).
import { chromium } from 'playwright'

const browser = await chromium.launch()
const page = await browser.newPage()
const icons = [
  ['apple-touch-icon', 180, 1],
  ['icon-192', 192, 1],
  ['icon-512', 512, 1],
  ['icon-maskable-512', 512, 0.72],
]
for (const [name, size, scale] of icons) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<style>body{margin:0}</style>
    <svg width="${size}" height="${size}" viewBox="0 0 100 100">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#8B83FF"/><stop offset="1" stop-color="#4F46E5"/>
      </linearGradient></defs>
      <rect width="100" height="100" fill="url(#g)"/>
      <g transform="translate(50 50) scale(${scale}) translate(-50 -50)" fill="none" stroke="#fff"
         stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M16 54h16l10-26 16 46 10-20h16"/>
      </g>
    </svg>`)
  await page.screenshot({ path: `public/icons/${name}.png` })
}
await browser.close()
