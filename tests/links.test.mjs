import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { problemLink } from '../src/solutionPlatforms.js'
import { readPost } from '../read-post.mjs'
import site from '../site.config.js'

test('platform links and explicit URLs', () => {
  assert.equal(problemLink('dluoj', 'P1007'), 'https://oj.mcsog.top/p/P1007')
  assert.equal(problemLink('luogu', 'P1001'), 'https://www.luogu.com.cn/problem/P1001')
  assert.equal(problemLink('codeforces', 'CF1234C2'), 'https://codeforces.com/problemset/problem/1234/C2')
  assert.equal(problemLink('leetcode', 'two-sum'), 'https://leetcode.cn/problems/two-sum/')
  assert.equal(problemLink('leetcode', '1', 'https://leetcode.cn/problems/two-sum/'), 'https://leetcode.cn/problems/two-sum/')
  assert.throws(() => problemLink('leetcode', '1'))
  assert.throws(() => problemLink('dluoj', 'P1', 'javascript:alert(1)'))
})

test('solution pages match their problem and produce a standalone entry', () => {
  if (site.solutions === false || !site.sections.includes('blog') || !existsSync('posts/solutions')) return
  for (const path of readdirSync('posts/solutions', { recursive: true })) {
    if (!path.endsWith('.md')) continue
    const post = readPost(join('posts/solutions', path))
    assert.match(post.problemUrl, /^https?:\/\//)
    assert.ok(existsSync(join('dist/blog', post.slug, 'index.html')), post.slug)
    const original = join('posts/problems', post.platform, post.problem + '.md')
    if (existsSync(original)) assert.ok(readFileSync(original, 'utf8').includes('(' + post.problemUrl + ')'), post.slug)
  }
})

test('identity, media, licenses and static entries', () => {
  for (const id of ['LICENSE', 'NOTICE'])
    assert.deepEqual(readFileSync(id), readFileSync('dist/' + id + '.txt'))
  for (const path of [site.avatar, site.wallpaper.poster, site.wallpaper.video, site.wallpaper.mobile,
    site.share, site.soundtrack?.src, ...Object.values(site.frame || {})].filter(Boolean)) {
    if (path.startsWith('/')) assert.ok(existsSync('dist' + path), path)
  }
  for (const section of ['', ...site.sections]) {
    const html = readFileSync(join('dist', section, 'index.html'), 'utf8')
    assert.ok(html.includes('rel="canonical"'))
    const image = html.match(/property="og:image" content="([^"]+)"/)[1]
    assert.ok(existsSync('dist' + decodeURIComponent(new URL(image, 'http://localhost').pathname)), image)
  }
})
