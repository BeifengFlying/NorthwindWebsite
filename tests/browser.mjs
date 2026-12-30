import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'
import site from '../site.config.js'

const browser = await chromium.launch()
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
try {
  const baseURL = server.resolvedUrls.local[0]
  const page = await browser.newPage({ baseURL, hasTouch: true, isMobile: true, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', err => errors.push(err.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()) })
  page.setDefaultTimeout(6000)
  const widths = [[320,568], [375,740], [390,844], [430,932], [667,320], [844,390], [1024,768], [1440,900]]
  async function check() {
    const collision = await page.evaluate(() => {
      const controls = [...document.querySelectorAll('.tools button, .volume > button, .social a, .social button, .player button, .brand, .site-credit a, nav a, .problem-link, .solution-read')]
      for (const el of controls) {
        const { x, y, width: w, height: h } = el.getBoundingClientRect()
        if (!w || !h || getComputedStyle(el).visibility !== 'visible' || el.closest('[inert]')) continue
        if (x < -1 || x + w > innerWidth + 1) return el.outerHTML
        if (y < 0 || y + h > innerHeight) continue
        if (!el.contains(document.elementFromPoint(x + w/2, y + h/2))) return el.outerHTML
      }
      return document.documentElement.scrollWidth > innerWidth ? 'overflow' : ''
    })
    assert.equal(collision, '', page.url() + ' ' + page.viewportSize().width + ' ' + collision)
  }
  const paths = ['', ...site.sections, ...(site.wiki ? ['dluwiki'] : [])]
  if (site.sections.includes('blog')) paths.push('blog/solutions')
  for (const [width, height] of widths) {
    await page.setViewportSize({ width, height })
    for (const path of paths) {
      await page.goto('/' + path + (path ? '/' : ''))
      await page.waitForSelector('main')
      await page.evaluate(() => document.fonts.ready)
      assert.ok((await page.locator('.site-credit').innerText()).includes(site.copyright || site.name))
      if (path === 'blog/solutions') await page.locator('.solution-group button').first().click()
      await check()
    }
    console.log(width + '×' + height + ' · ' + paths.length + ' routes OK')
  }
  await page.setViewportSize({ width: 375, height: 740 })
  await page.goto('/')
  await page.locator('.portrait').tap()
  await page.locator('.id-turn').tap()
  await page.waitForSelector('.id-back:not([inert])')
  await page.locator('.profile .close').tap()
  await page.locator('[aria-label="欣赏壁纸"]').tap()
  assert.equal(await page.locator('.site-credit').count(), 0)
  await page.locator('[aria-label="返回首页"]').tap()
  await page.locator('.hamburger').tap()
  await page.waitForSelector('nav.open')
  assert.equal(await page.locator('nav a').count(), site.sections.length + 1)
  if (site.sections.includes('blog')) {
    await page.locator('nav a[href="/blog/"]').tap()
    await page.locator('.blog-tabs a:last-child').tap()
    await page.waitForSelector('.solution-tools')
    const links = await page.locator('.solution-row').evaluateAll(rows => rows.map(row =>
      [row.querySelector('.solution-read').href, row.querySelector('.problem-link').href]))
    for (const [path, url] of links) {
      await page.goto(path)
      const link = page.locator('article .problem-link')
      assert.equal(await link.getAttribute('href'), url)
      assert.equal(await link.getAttribute('target'), '_blank')
      assert.equal(await link.count(), 1)
      assert.ok(await link.evaluate(a => a.closest('.article-meta').nextElementSibling !== null))
      await check()
    }
    console.log(links.length + ' solution links OK')
  }
  if (site.sections.includes('music')) {
    await page.goto('/music/')
    await page.waitForSelector('main')
    if (await page.locator('.tracklist').count()) {
      await page.locator('.tracklist').tap()
      await page.locator('.song-list button').last().tap()
      await page.locator('.sleeve[aria-pressed="true"]').tap()
      await page.waitForSelector('.listening')
    }
  }
  if (site.sections.includes('photos')) {
    await page.goto('/photos/')
    await page.waitForSelector('main')
    if (await page.locator('.photos button').count()) {
      await page.locator('.photos button').first().tap()
      await page.locator('.viewer [aria-label="下一张"]').tap()
      await page.locator('.viewer .close').tap()
      await page.waitForURL('**/photos/')
    }
  }
  assert.deepEqual(errors, [])
  console.log('Mobile interactions OK')
} finally {
  await browser.close()
  await new Promise(resolve => server.httpServer.close(resolve))
}
