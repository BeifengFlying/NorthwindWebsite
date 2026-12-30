import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import Home from './Home'
import Missing from './Missing'
import site from '../site.config'

const loaders = {
  photos: () => import('./Photos'),
  music: () => import('./Music'),
  games: () => import('./Games'),
  blog: () => import('./Blog'),
  ...(site.wiki && { dluwiki: import.meta.glob('./DluWiki.jsx')['./DluWiki.jsx'] }),
}
const home = { route: '', Page: Home, title: site.name + ' · ' + site.brand }
const missing = { route: '404', Page: Missing, title: '页面不存在 · ' + site.name }
const blogIndex = (page) => page?.route === 'blog' && !page.item?.slug

async function resolve(path) {
  if (path === '/' || path === '/index.html') return home
  const [, route, slug] = /^\/([^/]+)(?:\/((?:solutions\/(?:[^/]+\/)?)?[^/]+))?\/?$/.exec(path) || []
  if (!Object.hasOwn(loaders, route) || (route !== 'dluwiki' && !site.sections.includes(route))) return missing
  const module = await loaders[route]()
  if (!slug) return { route, Page: module.default, title: module.pageTitle }
  if (!module.detail) return missing
  let decoded
  try { decoded = decodeURIComponent(slug) } catch { return missing }
  const item = await module.detail(decoded)
  return item ? { route, Page: module.default, item, title: item.title + ' · ' + site.name } : missing
}

// Resolve the new chunk before replacing the page. The audio node lives outside it.
let revision = 0
let transition
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export function useRoute() {
  const [page, setPage] = useState(null)
  async function visit(path, mode = 'push') {
    const request = ++revision
    transition?.skipTransition()
    let next
    try {
      next = await resolve(path)
    } catch {
      if (request === revision && mode !== 'pop') location.assign(path)
      else if (request === revision) setPage(missing)
      return
    }
    if (request !== revision) return
    const gallery = next.route === 'photos' && page?.route === 'photos'
    const switchTab = blogIndex(page) && blogIndex(next)
    function commit() {
      if (request !== revision) return
      if (mode === 'push') {
        history.replaceState({ ...history.state, y: scrollY }, '')
        // Keep the tab strip in place even when the next list is shorter than the viewport.
        const state = gallery ? { fromWall: true, y: scrollY }
          : switchTab ? { tabOffset: scrollY, y: scrollY } : {}
        history.pushState(state, '', path)
      } else if (mode === 'replace') history.replaceState(history.state, '', path)
      if (blogIndex(next)) next.tabOffset = history.state?.tabOffset
      flushSync(() => setPage(next))
      if (!gallery && (!switchTab || mode === 'pop')) {
        const anchor = next.route === 'dluwiki' && document.getElementById(location.hash.slice(1))
        if (anchor && !history.state?.y) anchor.scrollIntoView()
        else scrollTo(0, history.state?.y || 0)
        if (page && !document.querySelector('dialog[open]'))
          document.getElementById('content').focus({ preventScroll: true })
      }
    }
    if (!page || gallery || switchTab || !document.startViewTransition || reduced.matches) commit()
    else transition = document.startViewTransition(commit)
  }
  useEffect(() => {
    history.scrollRestoration = 'manual'
    visit(location.pathname, 'pop')
  }, [])
  useEffect(() => {
    const pop = () => visit(location.pathname, 'pop')
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [page])
  function follow(e) {
    const link = e.target.closest('a[href]')
    if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey ||
        link.target || link.hasAttribute('download') || link.origin !== location.origin ||
        link.hash || link.search || !(link.pathname === '/' || Object.hasOwn(loaders, link.pathname.split('/')[1]))) return
    e.preventDefault()
    if (link.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '')) {
      if (!link.closest('.blog-tabs')) scrollTo(0, 0)
      return
    }
    visit(link.pathname.replace(/\/?$/, '/'))
  }
  return { page, visit, follow }
}
