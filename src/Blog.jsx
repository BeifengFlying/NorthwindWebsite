import React, { useState } from 'react'
import { ArrowLeft, ArrowUpRight, ChevronDown, ChevronRight, Search, X } from 'lucide-react'
import { platforms } from './solutionPlatforms'
import { Section } from './shared'
import './collections.css'
import './blog.css'

const entries = Object.values(
  import.meta.glob(['../posts/*.md', '../posts/*/index.md', '../posts/solutions/*.md', '../posts/solutions/*/*.md'],
    { eager: true, query: '?summary', import: 'default' })
)
const bodies = import.meta.glob(['../posts/*.md', '../posts/*/index.md', '../posts/solutions/*.md', '../posts/solutions/*/*.md'],
  { query: '?post', import: 'default' })
const posts = entries.filter((p) => !p.problem).sort((a, b) => b.slug.localeCompare(a.slug))
const solutions = entries.filter((p) => p.problem).sort((a, b) =>
  a.slug.localeCompare(b.slug, 'zh-CN', { numeric: true }))
const shelf = { title: '题解 · 博客' }
const href = (p) => '/blog/' + p.slug.split('/').map(encodeURIComponent).join('/') + '/'

export async function detail(slug) {
  if (slug === 'solutions') return shelf
  const load = bodies['../posts/' + slug + '.md'] || bodies['../posts/' + slug + '/index.md']
  return load?.()
}

async function copyCode(e) {
  const button = e.target.closest('.code-box button')
  if (!button) return
  const text = button.nextElementSibling.textContent
  try {
    await navigator.clipboard.writeText(text)
    button.textContent = '已复制'
    setTimeout(() => { button.textContent = '复制代码' }, 1600)
  } catch {
    const range = document.createRange()
    range.selectNodeContents(button.nextElementSibling)
    window.getSelection().removeAllRanges()
    window.getSelection().addRange(range)
    button.textContent = '已选中代码'
  }
}

function ProblemLink({ post, compact = false }) {
  const name = platforms.find((p) => p.id === post.platform).name
  return (
    <a className="problem-link" href={post.problemUrl} target="_blank" rel="noopener noreferrer"
      aria-label={`查看 ${name} ${post.problem} 原题（新标签页）`}>
      {compact ? post.problem : `查看原题 · ${name} ${post.problem}`}<ArrowUpRight />
    </a>
  )
}

function Reader({ article }) {
  const { problem, tag, title, date, html, platform } = article
  const related = problem && solutions.filter((s) =>
    s.platform === platform && s.problem === problem && s.slug !== article.slug)
  return (
    <main className="page prose">
      <a href={problem ? '/blog/solutions/' : '/blog/'}><ArrowLeft />{problem ? '全部题解' : '全部文章'}</a>
      <article>
        <h1>{title}</h1>
        <div className="article-meta">
          {problem && <ProblemLink post={article} />}
          <small>{[problem ? '' : date, tag].filter(Boolean).join('　/　')}</small>
        </div>
        {related && related.map((p) => <p key={p.slug}>同题解法：<a href={href(p)}>{p.tag}</a></p>)}
        <div onClick={copyCode} dangerouslySetInnerHTML={{ __html: html }} />
      </article>
    </main>
  )
}

const pad = (n) => String(n).padStart(2, '0')
function SolutionGroup({ site, index, entries, expanded, toggle }) {
  const { id, name, sub, color, back } = site
  return (
    <section className="solution-group" style={{ '--folder': color, '--folder-back': back }}>
      <h2>
        <button aria-expanded={expanded} aria-controls={id} onClick={toggle}>
          <span className="folder-index" aria-hidden="true">{pad(index + 1)} / {pad(platforms.length)}</span>
          <span className="folder" aria-hidden="true"><i /><i /><i /></span>
          <span className="folder-title">{name}<small>{sub}</small></span>
          <small className="folder-count">{entries.length} 篇</small>
          <ChevronDown />
        </button>
      </h2>
      <div className="solution-drawer" id={id} inert={!expanded}>
        <div className="solution-list">
          {entries.map((p) => (
            <div className="solution-row" key={p.slug}>
              <ProblemLink post={p} compact />
              <a className="solution-read" href={href(p)}>
                <span>{p.title.slice(p.problem.length).trim() || p.problem}</span>
                <small>{p.tag}</small>
                <ChevronRight />
              </a>
            </div>
          ))}
          {!entries.length && <p>{name} 暂无题解。</p>}
        </div>
      </div>
    </section>
  )
}

function SolutionList() {
  const [view, setView] = useState(history.state?.solutions || { query: '', folders: {}, matches: {} })
  const { query } = view
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const mode = terms.length ? 'matches' : 'folders'
  const groups = platforms.map((site, index) => {
    const words = terms.filter((term) => !site.id.includes(term))
    const entries = solutions.filter((p) => p.platform === site.id &&
      words.every((word) => (p.title + ' ' + p.tag).toLowerCase().includes(word)))
    return { site, index, entries, visible: !words.length || entries.length > 0 }
  }).filter((group) => group.visible)
  const results = groups.flatMap((group) => group.entries)
  function update(changes) {
    const next = { ...view, ...changes }
    setView(next)
    history.replaceState({ ...history.state, solutions: next }, '')
  }
  const search = (query) => update({ query, matches: {} })
  return (
    <>
      <div className="solution-tools">
        <div className="search-field">
          <Search />
          <input enterKeyHint="search" autoCapitalize="off" autoCorrect="off" spellCheck={false}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.currentTarget.blur() }}
            placeholder="搜平台、题号、题名或算法" aria-label="搜索题解" value={query}
            onChange={(e) => search(e.target.value)} />
          {query && <button aria-label="清空搜索" onClick={() => search('')}><X /></button>}
        </div>
        <small aria-live="polite">{new Set(results.map((s) => s.platform + '/' + s.problem)).size} 道题 · {results.length} 篇题解</small>
      </div>
      {groups.map((group) => {
        const id = group.site.id
        const expanded = view[mode][id] ?? (mode === 'matches')
        return <SolutionGroup key={id} {...group} expanded={expanded}
          toggle={() => update({ [mode]: { ...view[mode], [id]: !expanded } })} />
      })}
      {!groups.length && <p className="empty-blog">没有找到相关题解，换个关键词试试。</p>}
    </>
  )
}

export default function Blog({ item }) {
  if (item && item !== shelf) return <Reader key={item.slug} article={item} />
  const solving = item === shelf
  return (
    <Section title="博客" sub="文章与算法题解"
      tools={
        <div className="options blog-tabs" role="group" aria-label="博客分区">
          <a href="/blog/" aria-current={!solving ? 'page' : undefined}>文章</a>
          <a href="/blog/solutions/" aria-current={solving ? 'page' : undefined}>题解</a>
        </div>
      }>
      <div key={solving ? 'solutions' : 'posts'} className="blog-panel">
        {solving ? <SolutionList /> :
          <div className="posts">
            {posts.map((p) => (
              <a key={p.slug} href={href(p)}>
                <time>{p.date}</time>
                <div>
                  <h2>{p.title}</h2>
                  <p>{p.description}</p>
                </div>
                <ArrowUpRight />
              </a>
            ))}
            {!posts.length && <p className="empty-blog">暂无文章</p>}
          </div>
        }
      </div>
    </Section>
  )
}
