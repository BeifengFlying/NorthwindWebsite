import { readFileSync } from 'node:fs'
import { relative } from 'node:path'
import { platforms, problemLink } from './src/solutionPlatforms.js'

// Keep build-time previews and the in-page reader on the same metadata.
export function readPost(file) {
  const slug = relative('posts', file).replaceAll('\\', '/').replace(/(\/index)?\.md$/, '')
  const lines = readFileSync(file, 'utf8').trim().split(/\r?\n/)
  const date = slug.match(/^\d{4}-\d{2}-\d{2}/)?.[0].replaceAll('-', '.') || ''
  const title = /^#\s+/.test(lines[0])
    ? lines.shift().replace(/^#\s+/, '')
    : slug.split('/').pop().slice(date.length).replace(/^[-_ ]/, '') || slug
  const tag = lines[0]?.startsWith('分类：') ? lines.shift().slice(3).trim() : ''
  const problem = slug.startsWith('solutions/') ? title.split(/\s+/)[0] : ''
  // The original flat directory contains DLUOJ posts with published URLs.
  const [, directory, filename] = slug.split('/')
  const platform = problem ? (filename ? directory : 'dluoj') : ''
  const site = platforms.find((p) => p.id === platform)
  if (problem && !site) throw Error('未知题解平台：' + file)
  const explicit = problem && lines[0]?.startsWith('原题：') ? lines.shift().slice(3).trim() : ''
  const problemUrl = problem ? problemLink(platform, problem, explicit) : ''
  const description = problem ? [site.name, title, tag].filter(Boolean).join(' · ') :
    lines.find((s) => s.trim() && !s.startsWith('#') && !s.startsWith('!['))?.slice(0, 120) || title
  return { slug, date, title, tag, problem, platform, problemUrl, description, body: lines.join('\n') }
}
