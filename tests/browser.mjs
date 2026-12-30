import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'
import MarkdownIt from 'markdown-it'
import { readPost } from '../read-post.mjs'
import site from '../site.config.js'

const browser = await chromium.launch()
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
try {
  const baseURL = server.resolvedUrls.local[0]
  const page = await browser.newPage({ baseURL, hasTouch: true, isMobile: true, reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'] })
  const errors = []
  page.on('pageerror', err => errors.push(err.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()) })
  page.setDefaultTimeout(6000)
  const widths = [[320,568], [375,740], [390,844], [430,932], [667,320], [844,390], [1024,768], [1440,900]]
  async function check() {
    const collision = await page.evaluate(() => {
      const controls = [...document.querySelectorAll('.tools button, .language-picker select, .volume > button, .social a, .social button, .player button, .brand, .site-credit a, nav a, .problem-link, .solution-read')]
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
  const paths = ['', ...site.sections, ...Object.keys(site.extraPages || {})]
  if (site.sections.includes('blog') && site.solutions !== false) paths.push('blog/solutions')
  for (const [width, height] of widths) {
    await page.setViewportSize({ width, height })
    for (const path of paths) {
      await page.goto('/' + path + (path ? '/' : ''))
      await page.waitForSelector('main')
      await page.evaluate(() => document.fonts.ready)
      assert.ok((await page.locator('.site-credit').innerText()).includes(site.copyright || site.name))
      const footer = page.locator('.site-credit')
      assert.ok((await footer.boundingBox()).y >= height - 1, path + ' footer in first viewport')
      if (!path) {
        await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
        const box = await footer.boundingBox()
        assert.ok(box.y + box.height <= height + 1 && box.y >= 0)
        await check()
        await page.evaluate(() => scrollTo(0, 0))
      }
      if (path === 'blog/solutions') await page.locator('.solution-group button').first().click()
      await check()
    }
    console.log(width + '×' + height + ' · ' + paths.length + ' routes OK')
  }
  await page.setViewportSize({ width: 375, height: 740 })
  await page.goto('/')
  const picker = page.locator('.language-picker select')
  await picker.focus()
  await picker.selectOption('en')
  await page.waitForFunction(() => document.documentElement.lang === 'en')
  assert.equal(await page.locator('.language-picker').evaluate(el => getComputedStyle(el).outlineStyle), 'none')
  await picker.selectOption('zh-Hans')
  if (site.card !== false) {
    await page.locator('.portrait').tap()
    await page.locator('.id-turn').tap()
    await page.waitForSelector('.id-back:not([inert])')
    if (site.card?.sticker) {
      const sticker = page.locator('.peel.attached')
      const box = await sticker.boundingBox()
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await page.mouse.down()
      await page.mouse.move(160, 120, { steps: 6 })
      await page.mouse.up()
      await page.waitForSelector('.profile .peel.loose')
      assert.equal(await sticker.count(), 0)
      assert.equal(await page.locator('.id-back:not([inert])').count(), 1)
    }
    await page.locator('.profile .close').tap()
    if (site.card?.sticker) {
      await page.locator('.home .peel.loose').tap()
      await page.locator('.portrait').tap()
      await page.locator('.id-turn').tap()
      await page.waitForSelector('.peel.attached')
      await page.locator('.profile .close').tap()
    }
  }
  await page.locator('[aria-label="欣赏壁纸"]').tap()
  assert.equal(await page.locator('.site-credit').count(), 0)
  await page.locator('[aria-label="返回首页"]').tap()
  await page.locator('.hamburger').tap()
  await page.waitForSelector('nav.open')
  assert.ok((await page.locator('nav.open').boundingBox()).width <= 160)
  assert.equal(await page.locator('nav a').count(), site.sections.length + 1)
  if (site.sections.includes('blog') && site.solutions !== false) {
    await page.locator('nav a[href="/blog/"]').tap()
    if (site.articles !== false) await page.locator('.blog-tabs a:last-child').tap()
    await page.waitForSelector('.solution-tools')
    const links = await page.locator('.solution-row').evaluateAll(rows => rows.map(row =>
      [row.querySelector('.solution-read').href, row.querySelector('.problem-link').href]))
    const md = new MarkdownIt()
    let copied = 0
    for (const [path, url] of links) {
      await page.goto(path)
      const link = page.locator('article .problem-link')
      assert.equal(await link.getAttribute('href'), url)
      assert.equal(await link.getAttribute('target'), '_blank')
      assert.equal(await link.count(), 1)
      assert.ok(await link.evaluate(a => a.closest('.article-meta').nextElementSibling !== null))
      await check()
      const slug = decodeURIComponent(new URL(path).pathname.slice('/blog/'.length, -1))
      const post = readPost('posts/' + slug + '.md')
      const fences = md.parse(post.body, {}).filter(token => token.type === 'fence')
      const boxes = page.locator('.code-box')
      assert.equal(await boxes.count(), fences.length)
      for (const [i, fence] of fences.entries()) {
        const box = boxes.nth(i)
        assert.equal(await box.locator('pre.dark-plus code').textContent(), fence.content)
        if (fence.content && await box.isVisible()) {
          await box.locator('button').tap()
          await page.waitForFunction(btn => btn.textContent === '已复制', await box.locator('button').elementHandle())
          assert.equal(await page.evaluate(() => navigator.clipboard.readText()), fence.content)
          copied++
        }
      }
    }
    if (links.length) {
      const original = await page.locator('article h1').textContent()
      const code = await page.locator('article pre').allTextContents()
      for (const lang of ['zh-Hant', 'en', 'ja', 'ko', 'ru', 'fr', 'de', 'zh-Hans']) {
        await page.locator('.language-picker select').selectOption(lang)
        await page.waitForFunction(lang => document.documentElement.lang === lang, lang)
        assert.equal(await page.locator('article h1').textContent(), original)
        assert.deepEqual(await page.locator('article pre').allTextContents(), code)
        await check()
      }
    }
    console.log(links.length + ' solution links, ' + copied + ' clipboard comparisons OK')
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
  if (site.soundtrack?.src && site.soundtrack.src.startsWith('/')) {
    await page.goto('/')
    const track = page.locator('.volume audio')
    const supports = await track.evaluate((audio, src) =>
      !src.endsWith('.m4a') || !!audio.canPlayType('audio/mp4; codecs="mp4a.40.2"'), site.soundtrack.src)
    if (supports) {
      await page.locator('.volume button').tap()
      await page.waitForFunction(() => document.querySelector('.volume audio').currentTime > 0)
      const position = await track.evaluate(a => a.currentTime = Math.min(12, a.duration / 2))
      await page.waitForFunction(() => !document.querySelector('.volume audio').seeking)
      await page.route('https://away.invalid/', r => r.fulfill({ contentType: 'text/html', body: 'away' }))
      await page.goto('https://away.invalid/')
      await page.goBack()
      await page.waitForSelector('.volume button')
      await page.locator('.identity h1').tap()
      await page.waitForFunction(pos => {
        const a = document.querySelector('.volume audio')
        return !a.paused && a.currentTime > pos
      }, position)
      await page.locator('.volume button').tap()
      await page.reload()
      assert.equal(await track.evaluate(a => a.paused), true)
      assert.equal(await page.locator('.volume button').getAttribute('aria-label'), '开启背景音乐')
      console.log('External navigation and manual pause OK')
    }
  }
  assert.deepEqual(errors, [])
  console.log('Mobile interactions OK')
} finally {
  await browser.close()
  await new Promise(resolve => server.httpServer.close(resolve))
}
