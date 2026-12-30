// Convert an offline library export. Never ship raw manifests or sign-in data.
import { readFile, writeFile, stat, readdir } from 'node:fs/promises'
import { join } from 'node:path'

const path = process.argv[2]
if (!path) throw Error('用法：npm run epic -- <清单.json 或 Manifests 目录>')
async function read(file) {
  return JSON.parse((await readFile(file, 'utf8')).replace(/^\uFEFF/, ''))
}
let entries
if ((await stat(path)).isDirectory()) {
  const files = (await readdir(path)).filter((f) => f.endsWith('.item'))
  entries = await Promise.all(files.map((f) => read(join(path, f))))
} else {
  const data = await read(path)
  entries = Array.isArray(data) ? data : data.games || data.InstallationList || [data]
}
const games = new Map()
for (const item of entries) {
  if (item.bIsIncompleteInstall || item.is_dlc || item.metadata?.mainGameItem) continue
  const name = item.app_title || item.title || item.DisplayName || item.metadata?.title || item.name
  if (typeof name !== 'string' || !name.trim()) continue
  const id = String(item.app_name || item.AppName || item.id || name)
  const art = item.metadata?.keyImages || item.keyImages || []
  const cover =
    item.cover || art.find((a) => /tall|portrait|vertical/i.test(a.type))?.url || art[0]?.url || ''
  const url = item.url || ''
  games.set(id, {
    id,
    name: name.trim(),
    cover: /^(https:\/\/|\/(?!\/))/.test(cover) ? cover : '',
    url: /^https:\/\/store\.epicgames\.com\//.test(url)
      ? url
      : 'https://store.epicgames.com/zh-CN/browse?q=' + encodeURIComponent(name),
    minutes: Number.isFinite(item.minutes) && item.minutes >= 0 ? item.minutes : null,
    last: typeof item.last === 'string' ? Math.floor(Date.parse(item.last) / 86400000) : null,
  })
}
if (!games.size) throw Error('没有识别到游戏，已保留现有游戏墙。')
await writeFile('content/epic.json', JSON.stringify([...games.values()], null, 2) + '\n')
console.log('已导入 Epic 游戏：' + games.size)
