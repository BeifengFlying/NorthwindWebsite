import { readFileSync, existsSync } from 'node:fs'
import { readPost } from './read-post.mjs'
import MarkdownIt from 'markdown-it'
import site from './site.config.js'

// Compile the read-only posts in Node; the browser doesn't need a Markdown parser.
const md = new MarkdownIt()
const fence = md.renderer.rules.fence
md.renderer.rules.fence = (...args) => '<div class="code-box"><button type="button">复制代码</button>' +
  fence(...args) + '</div>'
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
    transformIndexHtml() {
      return [{ tag: 'link', attrs: { rel: 'icon', href: site.avatar }, injectTo: 'head' }]
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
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
