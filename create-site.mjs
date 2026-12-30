// SPDX-License-Identifier: LicenseRef-PerryLink-GPLNC-1.0
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))
const target = process.argv[2] && resolve(process.argv[2])
if (!target) throw Error('用法：npm run create -- ../my-site')
const components = [
  'Blog.jsx', 'Games.jsx', 'Home.jsx', 'Missing.jsx', 'Music.jsx', 'Photos.jsx',
  'Profile.jsx', 'Rail.jsx', 'Turntable.jsx', 'Volume.jsx', 'main.jsx', 'shared.jsx',
  'blog.css', 'collections.css', 'music.css', 'profile.css', 'style.css', 'volume.css',
  'navigation.js', 'solutionPlatforms.js', 'useRecordSounds.js', 'audio/.gitkeep',
]
// Only these files are part of the starter. Never copy a user's public/, posts/ or .env.
const common = [
  'LICENSE', 'NOTICE', '.gitignore', 'index.html', 'package-lock.json', 'public/_headers',
  'epic.mjs', 'wallpaper.mjs', 'routes.mjs', 'vite.config.js', 'read-post.mjs',
  'tests/links.test.mjs', 'tests/browser.mjs', ...components.map(name => 'src/' + name),
]
const sample = [
  'README.md', 'site.config.js', 'public/dawn.svg', 'public/moon.svg',
  'content/gallery.js', 'content/music.json', 'content/games.json', 'content/epic.json',
  'posts/hello.md', 'posts/solutions/luogu/P1001.md',
]
const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
delete pkg.scripts.create
delete pkg.scripts.prepare
await mkdir(target) // refuse an existing directory, including this checkout
for (const file of [...common, ...sample]) {
  const dest = join(target, file)
  await mkdir(dirname(dest), { recursive: true })
  await copyFile(join(root, sample.includes(file) ? 'starter' : '', file), dest)
}
await writeFile(join(target, 'package.json'), JSON.stringify(pkg, null, 2) + '\n')
console.log('新站：' + target + '\n进入该目录，执行 npm ci && npm run dev')
