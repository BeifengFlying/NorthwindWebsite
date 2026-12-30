// SPDX-License-Identifier: LicenseRef-PerryLink-GPLNC-1.0
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import starter from './starter/site.config.js'

const root = fileURLToPath(new URL('.', import.meta.url))
const [folder, option, ...extra] = process.argv.slice(2)
if (!folder || folder.startsWith('-') || (option && !option.startsWith('--only=')) || extra.length)
  throw Error('用法：npm run create -- ../my-site [--only=home,card,photos,music,games,blog,solutions]')
const target = resolve(folder)
const modules = ['home', 'card', 'photos', 'music', 'games', 'blog', 'solutions']
const selected = new Set(option ? option.slice(7).split(',') : modules)
for (const key of selected) if (!modules.includes(key)) throw Error('未知模块：' + key)
const has = key => selected.has(key)
const config = {
  ...starter,
  card: has('card') ? {} : false,
  articles: has('blog'),
  solutions: has('solutions'),
  sections: starter.sections.filter(key => has(key) || (key === 'blog' && has('solutions'))),
  projects: has('card') ? starter.projects.filter(([, url]) =>
    has(url === '/blog/solutions/' ? 'solutions' : url.split('/')[1])) : [],
}

// Copy only named files. The personal site's pages, assets and credentials stay here.
const components = [
  'Home.jsx', 'Missing.jsx', 'Volume.jsx', 'main.jsx', 'shared.jsx', 'i18n.jsx',
  'style.css', 'volume.css', 'navigation.js', 'solutionPlatforms.js',
]
const common = [
  'LICENSE', 'NOTICE', '.gitignore', 'index.html', 'package-lock.json', 'wallpaper.mjs',
  'routes.mjs', 'vite.config.js', 'read-post.mjs', 'tests/links.test.mjs', 'tests/browser.mjs',
]
const sample = ['README.md', 'public/_headers', 'public/dawn.svg', 'public/moon.svg']
const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
delete pkg.scripts.create
delete pkg.scripts.prepare
if (has('card')) components.push('Profile.jsx', 'profile.css')
if (has('photos')) {
  components.push('Photos.jsx')
  sample.push('content/gallery.js')
}
if (has('games')) {
  components.push('Games.jsx')
  common.push('epic.mjs')
  sample.push('content/games.json', 'content/epic.json')
} else delete pkg.scripts.epic
if (has('music')) {
  components.push('Music.jsx', 'Rail.jsx', 'Turntable.jsx', 'music.css', 'useRecordSounds.js', 'audio/.gitkeep')
  sample.push('content/music.json')
}
if (has('blog') || has('solutions')) components.push('Blog.jsx', 'blog.css')
if (has('blog')) sample.push('posts/hello.md')
if (has('solutions')) sample.push('posts/solutions/luogu/P1001.md')
if (config.sections.some(key => key !== 'music')) components.push('collections.css')
common.push(...components.map(name => 'src/' + name))
await mkdir(target) // refuse an existing directory, including this checkout
for (const file of [...common, ...sample]) {
  const dest = join(target, file)
  await mkdir(dirname(dest), { recursive: true })
  await copyFile(join(root, sample.includes(file) ? 'starter' : '', file), dest)
}
await writeFile(join(target, 'site.config.js'), 'export default ' + JSON.stringify(config, null, 2) + '\n')
await writeFile(join(target, 'package.json'), JSON.stringify(pkg, null, 2) + '\n')
console.log('新站：' + target + '\n进入该目录，执行 npm ci && npm run dev')
