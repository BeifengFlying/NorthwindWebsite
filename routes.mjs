import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import site from './site.config.js'
import { readPost } from './read-post.mjs'

const entry = await readFile('dist/index.html', 'utf8')
const host = process.env.SITE_URL || process.env.CF_PAGES_URL
const origin = host ? new URL(host).origin : ''
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const paths = new Set()
const poster = '<link rel="preload" as="image" href="' + escape(site.wallpaper.poster) + '" fetchpriority="high">'

async function publish(path, title, description, cover, type = 'website') {
  if (paths.has(path)) throw Error('静态路径重复：' + path)
  paths.add(path)
  const url = origin + '/' + (path ? path.split('/').map(encodeURIComponent).join('/') + '/' : '')
  const candidate = '/share/' + cover + '.jpg'
  const image = origin + (existsSync('public' + candidate) ? candidate : site.share || site.wallpaper.poster)
  const meta = {
    'og:site_name': site.brand, 'og:locale': 'zh_CN', 'og:type': type,
    'og:title': title, 'og:description': description, 'og:url': url,
    'og:image': image, 'og:image:alt': title,
    'twitter:card': 'summary_large_image', 'twitter:title': title,
    'twitter:description': description, 'twitter:image': image,
  }
  const tags = Object.entries(meta).map(([key, value]) =>
    '<meta ' + (key.startsWith('og:') ? 'property' : 'name') + '="' + key + '" content="' + escape(value) + '">')
  tags.push('<link rel="canonical" href="' + escape(url) + '">')
  if (!path) tags.push(poster)
  if (path === '404') tags.splice(0, tags.length, '<meta name="robots" content="noindex">')
  const html = entry.replace(/<title>.*?<\/title>/, () => '<title>' + escape(title) + '</title>')
    .replace(/<meta name="description".*?>/, () => '<meta name="description" content="' + escape(description) + '">')
    .replace('</head>', () => '  ' + tags.join('\n  ') + '\n</head>')
  const dir = join('dist', path === '404' ? '' : path)
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, path === '404' ? '404.html' : 'index.html'), html)
}

const title = (name) => name + ' · ' + site.name
const sections = {
  photos: ['摄影集', site.name + '的摄影作品。'],
  music: ['音乐', '从唱片架上抽出一张黑胶，翻翻我的歌单。'],
  games: ['游戏墙', '我的游戏收藏，按常玩或最近玩过排序。'],
  blog: site.articles === false ? ['题解', site.name + '的算法题解。']
    : ['博客', site.name + (site.solutions === false ? '的文章。' : '的文章与算法题解。')],
}
await publish('', site.name + ' · ' + site.brand, site.bio, 'home')
await publish('404', title('页面不存在'), '这页被风吹走了。')
for (const key of site.sections) {
  if (!Object.hasOwn(sections, key)) throw Error('未知栏目：' + key)
  const [label, description] = sections[key]
  await publish(key, title(label), description, key)
}
for (const [key, page] of Object.entries(site.extraPages || {}))
  await publish(key, page.title, page.description, key)
if (site.sections.includes('photos')) {
  const { images } = await import('./content/gallery.js')
  for (const photo of images) {
    if (!/^[\w-]+$/.test(photo.id)) throw Error('照片 id 仅支持字母、数字、下划线或短横线：' + photo.id)
    await publish('photos/' + photo.id, title(photo.title), site.name + '的摄影作品《' + photo.name + '》', photo.id)
  }
}
if (site.sections.includes('blog')) {
  if (site.solutions !== false) await publish('blog/solutions', title('题解 · 博客'), '按平台、题号、题名和算法查找题解。', 'solutions')
  const files = existsSync('posts') ? await readdir('posts', { recursive: true }) : []
  for (const file of files) {
    if (!/^(?:[^/]+|[^/]+\/index|solutions\/(?:[^/]+\/)?[^/]+)\.md$/.test(file.replaceAll('\\', '/'))) continue
    if (file.replaceAll('\\', '/').startsWith('solutions/') ? site.solutions === false : site.articles === false) continue
    const post = readPost(join('posts', file))
    await publish('blog/' + post.slug, title(post.title), post.description,
      post.problem ? 'solutions' : 'blog', 'article')
  }
}
for (const file of ['LICENSE', 'NOTICE']) await copyFile(file, join('dist', file + '.txt'))
console.log('静态入口：' + paths.size + ' · ' + (origin || '站点根路径，发布前设置 SITE_URL'))
