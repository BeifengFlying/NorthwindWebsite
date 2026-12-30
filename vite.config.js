import { readFileSync, existsSync } from 'node:fs'
import { readPost } from './read-post.mjs'
import MarkdownIt from 'markdown-it'
import { katex } from '@mdit/plugin-katex'
import { createHighlighter } from 'shiki'
import { transformerColorizedBrackets } from '@shikijs/colorized-brackets'
import site from './site.config.js'

const pages = Object.fromEntries(site.sections.map(key => [key, key[0].toUpperCase() + key.slice(1)]))
for (const [key, page] of Object.entries(site.extraPages || {})) {
  if (!/^[\w-]+$/.test(key) || !/^\w+$/.test(page.component)) throw Error('无效页面：' + key)
  pages[key] = page.component
}
const patterns = [
  ...(site.articles === false ? [] : ['/posts/*.md', '/posts/*/index.md']),
  ...(site.solutions === false ? [] : ['/posts/solutions/*.md', '/posts/solutions/*/*.md']),
]

// Compile the read-only posts in Node; the browser doesn't need a Markdown parser.
const md = new MarkdownIt().use(katex, { throwOnError: false, trust: false })
const theme = 'dark-plus'
const syntax = await createHighlighter({
  themes: [theme],
  langs: ['cpp', 'c', 'python', 'javascript', 'typescript', 'java', 'rust', 'go', 'bash', 'json', 'html', 'css'],
})
const languages = new Set(syntax.getLoadedLanguages())
md.renderer.rules.fence = (tokens, i) => {
  const { info, content } = tokens[i]
  const name = info.trim().split(/\s+/)[0].toLowerCase().replace(/^c\+\+$/, 'cpp')
  const lang = languages.has(name) ? name : 'text'
  const label = lang === 'cpp' ? 'C++' : lang.toUpperCase()
  const html = syntax.codeToHtml(content, {
    theme, lang,
    transformers: lang === 'text' ? [] : [transformerColorizedBrackets()],
  })
  return '<div class="code-box"><div class="code-tools"><span>' + label +
    '</span><button type="button">复制代码</button></div>' + html + '</div>'
}
const image = md.renderer.rules.image
md.renderer.rules.image = (tokens, i, options, env, renderer) => {
  const src = tokens[i].attrGet('src')
  if (src && !/^(?:[a-z]+:|\/)/i.test(src)) {
    const name = decodeURIComponent(src).replace(/^\.\//, '')
    if (/^[^/\\]+\.(jpe?g|webp|png|avif|gif)$/i.test(name)) {
      const fileName = 'posts/' + env.slug + '/' + name
      env.assets.add(fileName)
      tokens[i].attrSet('src', '/' + fileName.split('/').map(encodeURIComponent).join('/'))
    }
  }
  return image(tokens, i, options, env, renderer)
}

export default ({ command }) => ({
  plugins: [{
    name: 'northwind-posts',
    enforce: 'pre',
    resolveId(id) {
      if (id === 'virtual:pages' || id === 'virtual:posts') return id
    },
    transformIndexHtml() {
      return [{ tag: 'link', attrs: { rel: 'icon', href: site.avatar }, injectTo: 'head' }]
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const folder = /^\/(?:[\w-]+)\/(?=\?|$)/.exec(req.url)?.[0]
        if (folder && existsSync('public' + folder + 'index.html'))
          req.url = req.url.replace(folder, folder + 'index.html')
        const name = /^\/(LICENSE|NOTICE)\.txt$/.exec(req.url)?.[1]
        if (!name) return next()
        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
        res.end(readFileSync(name))
      })
    },
    configurePreviewServer(server) {
      // Vite's SPA fallback normally returns the homepage with status 200.
      server.middlewares.use((req, res, next) => {
        let path
        try { path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname) }
        catch { path = '/404.html' }
        if (path !== '/404.html' && !path.split('/').includes('..') && existsSync('dist' + path)) {
          if (!path.endsWith('/') && existsSync('dist' + path + '/index.html'))
            req.url = req.url.replace(/^[^?]+/, (base) => base + '/')
          return next()
        }
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(readFileSync('dist/404.html'))
      })
    },
    load(id) {
      if (id === 'virtual:pages') {
        const imports = Object.entries(pages).map(([key, name]) =>
          JSON.stringify(key) + ': () => import(' + JSON.stringify('/src/' + name + '.jsx') + ')')
        return 'export default {' + imports.join(',') + '}'
      }
      if (id === 'virtual:posts') {
        const files = JSON.stringify(patterns)
        return `
          export const summaries = import.meta.glob(${files}, { eager: true, query: '?summary', import: 'default' })
          export const bodies = import.meta.glob(${files}, { query: '?post', import: 'default' })
        `
      }
      if (!/\.md\?(post|summary)$/.test(id)) return
      const file = id.split('?')[0]
      const { body, ...info } = readPost(file)
      if (id.endsWith('?summary')) return 'export default ' + JSON.stringify(info)
      const assets = new Set()
      let html = md.render(body, { slug: info.slug, assets })
      if (info.problem) {
        html = html.replace(/<h3>1\.碎碎念<\/h3>([\s\S]*?)(?=<h[23]>)/,
          '<details><summary>碎碎念</summary>$1</details>')
      }
      if (command === 'build') {
        for (const fileName of assets)
          this.emitFile({ type: 'asset', fileName, source: readFileSync(fileName) })
      }
      return 'export default ' + JSON.stringify({ ...info, html })
    },
  }],
})
