import { useT } from './i18n'
import React, { useState, useLayoutEffect, useRef } from 'react'
import { ArrowLeft, ArrowUpRight, ChevronDown, ChevronRight, Search, X } from 'lucide-react'
import { platforms } from './solutionPlatforms'
import { Section } from './shared'
import 'katex/dist/katex.min.css'
import './collections.css'
import './blog.css'

import site from '../site.config'
import { summaries, bodies } from 'virtual:posts'

const entries = Object.values(summaries)
const posts = entries.filter((p) => !p.problem).sort((a, b) => b.slug.localeCompare(a.slug))
const solutions = entries.filter((p) => p.problem).sort((a, b) =>
  a.slug.localeCompare(b.slug, 'zh-CN', { numeric: true }))
const shelf = { title: '题解 · 博客' }
const href = (p) => '/blog/' + p.slug.split('/').map(encodeURIComponent).join('/') + '/'

export async function detail(slug) {
  if (slug === 'solutions') return site.solutions === false ? null : shelf
  const load = bodies['/posts/' + slug + '.md'] || bodies['/posts/' + slug + '/index.md']
  return load?.()
}

async function copyCode(e, t) {
  const button = e.target.closest('.code-box button')
  if (!button) return
  const code = button.closest('.code-box').querySelector('code')
  const text = code.textContent
  try {
    await navigator.clipboard.writeText(text)
    button.textContent = t('已复制')
    setTimeout(() => { button.textContent = button.dataset.label }, 1600)
  } catch {
    const range = document.createRange()
    range.selectNodeContents(code)
    window.getSelection().removeAllRanges()
    window.getSelection().addRange(range)
    button.textContent = t('已选中代码')
  }
}

function ProblemLink({ post, compact = false }) {
  const t = useT()
  const name = platforms.find((p) => p.id === post.platform).name
  return (
    <a className="problem-link" href={post.problemUrl} target="_blank" rel="noopener noreferrer"
      aria-label={`${t("查看原题")} · ${name} ${post.problem} · ${t("新标签页")}`}>
      {compact ? post.problem : `${t("查看原题")} · ${name} ${post.problem}`}<ArrowUpRight />
    </a>
  )
}

function Reader({ article }) {
  const t = useT()
  const { problem, tag, title, date, html, platform } = article
  const body = useRef(null)
  useLayoutEffect(() => {
    for (const button of body.current.querySelectorAll('.code-tools button')) {
      button.dataset.label = t('复制代码')
      button.textContent = button.dataset.label
    }
  }, [html, t])
  const related = problem && solutions.filter((s) =>
    s.platform === platform && s.problem === problem && s.slug !== article.slug)
  return (
    <main className="page prose">
      <a href={problem ? '/blog/solutions/' : '/blog/'}><ArrowLeft />{t(problem ? '全部题解' : '全部文章')}</a>
      <article>
        <h1>{title}</h1>
        <div className="article-meta">
          {problem && <ProblemLink post={article} />}
          <small>{[problem ? '' : date, tag].filter(Boolean).join('　/　')}</small>
        </div>
        {related && related.map((p) => <p key={p.slug}>{t('同题解法')} · <a href={href(p)}>{p.tag}</a></p>)}
        <div ref={body} onClick={e => copyCode(e, t)} dangerouslySetInnerHTML={{ __html: html }} />
      </article>
    </main>
  )
}

const pad = (n) => String(n).padStart(2, '0')
function SolutionGroup({ site, index, entries, expanded, toggle }) {
  const t = useT()
  const { id, name, sub, color, back } = site
  return (
    <section className="solution-group" style={{ '--folder': color, '--folder-back': back }}>
      <h2>
        <button aria-expanded={expanded} aria-controls={id} onClick={toggle}>
          <span className="folder-index" aria-hidden="true">{pad(index + 1)} / {pad(platforms.length)}</span>
          <span className="folder" aria-hidden="true"><i /><i /><i /></span>
          <span className="folder-title">{name}<small>{sub === '题集' ? name + ' ' + t(sub) : t(sub)}</small></span>
          <small className="folder-count">{t('# 篇', entries.length)}</small>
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
          {!entries.length && <p>{name} · {t('暂无题解')}</p>}
        </div>
      </div>
    </section>
  )
}

function SolutionList() {
  const t = useT()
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
            placeholder={t('搜平台、题号、题名或算法')} aria-label={t('搜索题解')} value={query}
            onChange={(e) => search(e.target.value)} />
          {query && <button aria-label={t('清空搜索')} onClick={() => search('')}><X /></button>}
        </div>
        <small aria-live="polite">{t('# 道题', new Set(results.map((s) => s.platform + '/' + s.problem)).size)} · {t('# 篇题解', results.length)}</small>
      </div>
      {groups.map((group) => {
        const id = group.site.id
        const expanded = view[mode][id] ?? (mode === 'matches')
        return <SolutionGroup key={id} {...group} expanded={expanded}
          toggle={() => update({ [mode]: { ...view[mode], [id]: !expanded } })} />
      })}
      {!groups.length && <p className="empty-blog">{t('没有找到相关题解，换个关键词试试。')}</p>}
    </>
  )
}

export default function Blog({ item }) {
  const t = useT()
  if (item && item !== shelf) return <Reader key={item.slug} article={item} />
  const solving = item === shelf || site.articles === false
  const both = site.articles !== false && site.solutions !== false
  return (
    <Section title={t(site.articles === false ? '题解' : '博客')} sub={both ? t('文章与算法题解') : null}
      tools={both &&
        <div className="options blog-tabs" role="group" aria-label={t('博客分区')}>
          <a href="/blog/" aria-current={!solving ? 'page' : undefined}>{t('文章')}</a>
          <a href="/blog/solutions/" aria-current={solving ? 'page' : undefined}>{t('题解')}</a>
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
            {!posts.length && <p className="empty-blog">{t('暂无文章')}</p>}
          </div>
        }
      </div>
    </Section>
  )
}
