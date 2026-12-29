// Writes the blog into a finished build: /blog/, one page per post, the feed, the sitemap lines and, in a
// preview, a single self-contained file per draft. With no posts it writes nothing.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, extname, join } from 'node:path'

const hash = (data) => createHash('sha256').update(data).digest('hex').slice(0, 8)
const source = (root, name) => join(root, name === 'crest.svg' ? 'public/crest.svg' : `src/assets/blog/${name}`)
const MIME = { '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' }
const dataUri = (file) => `data:${MIME[extname(file)]};base64,${readFileSync(file).toString('base64')}`
const BAND = '<div class="draft-band" role="note">DRAFT. Not published.</div>'
const NOINDEX = '<meta name="robots" content="noindex, nofollow" />'

export function emitBlog({ server, shell, root, dist, base, posts, preview }) {
  if (preview) writeFileSync(join(dist, 'robots.txt'), 'User-agent: *\nDisallow: /\n')
  if (!posts.length) return
  const bad = posts.filter((p) => !preview && !(p.published && p.title && p.description))
  if (bad.length) throw new Error(`blog: published post without a title, description or date: ${bad.map((p) => p.slug).join(', ')}`)

  const put = (path, text) => { mkdirSync(join(dist, path, '..'), { recursive: true }); writeFileSync(join(dist, path), text) }
  const emitted = new Map()
  const asset = (name) => {
    if (name === 'crest.svg') return `${base}crest.svg`
    if (!emitted.has(name)) {
      const data = readFileSync(source(root, name))
      const path = `assets/blog/${basename(name, extname(name))}-${hash(data)}${extname(name)}`
      put(path, data)
      emitted.set(name, base + path)
    }
    return emitted.get(name)
  }
  const css = readFileSync(join(root, 'src/styles/blog.css'), 'utf8')
  const cssPath = `assets/blog-${hash(css)}.css`
  put(cssPath, css)
  const search = readFileSync(join(root, 'src/blog/search.js'), 'utf8')
  const searchPath = `assets/blog-search-${hash(search)}.js`
  put(searchPath, search)

  const ctx = { base, live: posts.map((p) => p.slug), asset }
  // The site's built head (charset, policy, fonts, styles) without the app's script. Only the listing runs one, its search box.
  const plainShell = shell
    .replace(/\s*<script type="module"[^>]*><\/script>/g, '')
    .replace(/\s*<link rel="modulepreload"[^>]*>/g, '')
    .replace('</head>', () => `  <link rel="stylesheet" href="${base}${cssPath}">\n  </head>`)
  const page = (head, body, band) => plainShell
    .replace(/<title>[^<]*<\/title>/, () => (preview ? `${NOINDEX}\n    ${head}` : head))
    .replace('<div id="root"></div>', () => `${preview && band ? BAND : ''}<div id="root">${body}</div>`)

  const drafts = posts.some((p) => p.status !== 'published')
  put('blog/index.html', page(`${server.blogHead(null)}\n    <script defer src="${base}${searchPath}"></script>`, server.listBody(posts, ctx), drafts))
  for (const p of posts) put(`blog/${p.slug}/index.html`, page(server.blogHead(p), server.postBody(p, posts, ctx), p.status !== 'published'))
  put('blog/rss.xml', server.rss(posts))
  const map = join(dist, 'sitemap.xml')
  if (!preview && existsSync(map)) writeFileSync(map, readFileSync(map, 'utf8').replace('</urlset>', () => `${server.sitemapEntries(posts)}</urlset>`))

  if (!preview) return
  // One file per draft, to open on a phone: styles, fonts and pictures inside, nothing fetched.
  const style = ['fonts', 'tokens', 'kit', 'site'].map((n) => readFileSync(join(root, `src/styles/${n}.css`), 'utf8')).join('\n')
    .replace(/url\("\/fonts\/([\w-]+\.woff2)"\)/g, (_m, f) => `url("${dataUri(join(root, 'public/fonts', f))}")`)
  const body = 'body{margin:0;background:var(--lx-background);color:var(--lx-text-primary);font:400 var(--lx-type-body)/1.35 var(--lx-font-text)}*{font-weight:400}a{color:inherit}'
  const one = { base: 'https://lyfex.ai/', live: ctx.live, asset: (name) => dataUri(source(root, name)) }
  for (const p of posts.filter((d) => d.status !== 'published')) {
    put(`${p.slug}.html`, `<!doctype html>
<html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
${NOINDEX}<meta name="referrer" content="no-referrer" />
<title>DRAFT: ${p.title.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</title>
<style>${style}\n${body}\n${css}</style></head>
<body>${BAND}${server.postBody(p, posts, one)}</body></html>
`)
  }
}
