// Blog pages as plain HTML strings: no React on the visitor's side. Posts run no script; the listing runs search.js only. The build (blog/emit.mjs) and
// the preview call this through src/entry-server.tsx.
import { renderToStaticMarkup } from 'react-dom/server'
import { Footer } from '../components/Chrome'
import { LAUNCH_PHASE, PLAY_URL, type LaunchPhase } from '../content'
import { SITE } from '../pages'
import { adFor, END, SHOTS, type Cta } from './ads'
import { esc, inline, parse, plain, wordCount, type Block, type InlineCtx } from './markdown'

export interface Source { id: string; title: string; by: string; year: string; url: string; checked: string }
export interface Post {
  slug: string; title: string; description: string; query: string; status: string
  published: string; updated: string; reviewed: string; cta: string; ad: string; video: string
  sources: Source[]; body: string
}
export interface Ctx {
  base: string
  /** Slugs this build has a page for. A link to any other post keeps its words and drops the link. */
  live: string[]
  /** Address of a file the page shows: 'crest.svg' or a screen from src/assets/blog/. */
  asset: (name: string) => string
}

const isDraft = (p: Post) => p.status !== 'published'
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const day = (d: string) => { const [y, m, n] = d.split('-').map(Number); return `${MONTHS[m - 1]} ${n}, ${y}` }
const time = (d: string) => `<time datetime="${esc(d)}">${esc(day(d))}</time>`
const anchor = (text: string, used: Set<string>) => {
  const base = plain(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'
  let id = `s-${base}`
  for (let n = 2; used.has(id); n++) id = `s-${base}-${n}`
  used.add(id)
  return id
}

// ── Links ──
const href = (to: string, ctx: Ctx): string | null => {
  let path = to.startsWith(`${SITE}/`) ? to.slice(SITE.length) : to
  if (path.startsWith('#')) return path
  if (path.startsWith('/') && !path.startsWith('//')) {
    const post = /^\/blog\/([^/?#]+)/.exec(path)
    if (post && post[1] !== 'rss.xml' && !ctx.live.includes(post[1])) return null
    path = ctx.base + path.slice(1)
    return path
  }
  return /^(https?:|mailto:)/i.test(path) ? path : null
}

const STORE_OPEN = (LAUNCH_PHASE as LaunchPhase) !== 'waitlist'

/** A button's address, tagged so visits and installs can be told apart. Play follows the site's store switch. */
export function ctaUrl(to: 'play' | 'calculator' | 'quiz', medium: 'in_post' | 'end_card', slug: string, base: string): string {
  const utm = `utm_source=blog&utm_medium=${medium}&utm_campaign=${encodeURIComponent(slug)}`
  if (to === 'play' && STORE_OPEN) return `${PLAY_URL}&referrer=${encodeURIComponent(utm)}`
  if (to === 'calculator') return `${base}macro-calculator/?${utm}`
  return `${base}?${utm}#quiz`
}

const button = (to: 'play' | 'calculator' | 'quiz', text: string | null, medium: 'in_post' | 'end_card', slug: string, ctx: Ctx) => {
  const label = to === 'play' && !STORE_OPEN ? 'Take the quiz' : text ?? (to === 'play' ? 'Get LyfeX on Google Play' : to === 'calculator' ? 'Open the calculator' : 'Take the quiz')
  return `<a class="lx-gel btn" href="${esc(ctaUrl(to, medium, slug, ctx.base))}">${esc(label)}</a>`
}

const wordmark = (ctx: Ctx) => `<span class="lockup"><img alt="" src="${esc(ctx.asset('crest.svg'))}" width="24" height="24" /><span>LYFE<span class="x">X</span></span></span>`

function adCard(p: Post, ctx: Ctx): string {
  const ad = adFor(p)
  const s = SHOTS[ad.shot]
  return `<aside class="lx-card ad" aria-label="From LyfeX" data-nosnippet>
<p class="eyebrow">From LyfeX</p>
<div class="ad-in"><div class="ad-copy">${wordmark(ctx)}<p class="ad-h">${esc(ad.headline)}</p><p class="ad-l">${esc(ad.line)}</p>${button(ad.to, null, 'in_post', p.slug, ctx)}</div>
<img class="ad-shot" src="${esc(ctx.asset(s.file))}" width="${s.w}" height="${s.h}" alt="${esc(s.alt)}" loading="lazy" decoding="async" /></div>
</aside>`
}

function endCard(p: Post, ctx: Ctx): string {
  const cta = (p.cta in END ? p.cta : 'app') as Cta
  const e = END[cta]
  return `<aside class="lx-card end" aria-label="From LyfeX" data-nosnippet><p class="eyebrow">From LyfeX</p><h2>${esc(e.headline)}</h2><p>${esc(e.line)}</p>${button(cta === 'app' ? 'play' : cta, e.button, 'end_card', p.slug, ctx)}</aside>`
}

/** The section boundary the ad goes before: the `##` closest to 40% of the words, never ahead of the first one. */
export function adIndex(blocks: Block[]): number {
  const total = wordCount(blocks) || 1
  const heads = blocks.flatMap((b, i) => (b.t === 'h' && b.level === 2 ? [i] : [])).slice(1)
  let best = -1
  let gap = 2
  for (const i of heads) {
    const d = Math.abs(wordCount(blocks.slice(0, i)) / total - 0.4)
    if (d < gap) { gap = d; best = i }
  }
  return best
}

// ── Pieces every blog page shares ──
const header = (ctx: Ctx) => `<header class="nav"><div class="wrap"><div class="nav-in">
<a class="lockup" href="${ctx.base}" aria-label="LyfeX home"><img alt="" src="${esc(ctx.asset('crest.svg'))}" /><span>LYFE<span class="x">X</span></span></a>
<nav class="links" aria-label="Sections"><a href="${ctx.base}#how">Method</a><a href="${ctx.base}macro-calculator/">Calculator</a><a href="${ctx.base}pricing/">Pricing</a><a href="${ctx.base}blog/">Blog</a><a href="${ctx.base}#about">About</a></nav>
<a class="lx-outline gel-sm quiz-link" href="${ctx.base}#quiz">Take the quiz</a>
<details class="blog-menu"><summary class="menu-btn" aria-label="Menu"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg></summary>
<nav class="menu-panel" aria-label="Menu"><a href="${ctx.base}macro-calculator/">Macro calculator</a><a href="${ctx.base}#how">Method</a><a href="${ctx.base}pricing/">Pricing</a><a href="${ctx.base}blog/">Blog</a><a href="${ctx.base}#about">About</a><a href="${ctx.base}support/">Support</a></nav></details>
</div></div></header>`

// The footer is the site's own. Its hash link needs the app, so it points at the home page.
const footer = (ctx: Ctx) => renderToStaticMarkup(<Footer />)
  .replace(/href="#\//g, `href="${ctx.base}#/`)
  .replace(/src="[^"]*crest\.svg"/g, `src="${ctx.asset('crest.svg')}"`)

const frame = (inner: string, ctx: Ctx) => `<div class="lx-backdrop page blog">${header(ctx)}<div class="wrap">${inner}${footer(ctx)}</div></div>`

const crumbs = (ctx: Ctx, last?: string) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="${ctx.base}">Home</a> <span>/</span> ${last ? `<a href="${ctx.base}blog/">Blog</a> <span>/</span> <span aria-current="page">${esc(last)}</span>` : '<span aria-current="page">Blog</span>'}</nav>`

const newest = (a: Post, b: Post) => (b.published || '9999').localeCompare(a.published || '9999') || a.slug.localeCompare(b.slug)

/** What the search box looks through: title, description, the question the post answers and its section titles. */
const findable = (p: Post) => [p.title, p.description, p.query, ...parse(p.body).flatMap((b) => (b.t === 'h' ? [plain(b.text)] : []))].join(' ').toLowerCase()

const card = (p: Post, ctx: Ctx, find = false) => `<li class="lx-card"${find ? ` data-find="${esc(findable(p))}"` : ''}><h2><a href="${ctx.base}blog/${p.slug}/">${esc(p.title)}</a></h2><p>${esc(p.description)}</p><p class="meta">${p.published ? time(p.published) : 'Draft'}</p></li>`

// ── The post ──
export function postBody(p: Post, all: Post[], ctx: Ctx): string {
  const blocks = parse(p.body)
  const order: string[] = []
  const uses: Record<string, number> = {}
  const ic: InlineCtx = {
    link: (to) => href(to, ctx),
    cite: (id) => {
      if (!p.sources.some((s) => s.id === id)) return ''
      if (!order.includes(id)) order.push(id)
      const n = order.indexOf(id) + 1
      uses[id] = (uses[id] ?? 0) + 1
      return `<sup><a id="cite-${esc(id)}-${uses[id]}" href="#src-${esc(id)}" aria-label="Source ${n}">${n}</a></sup>`
    },
  }
  const used = new Set<string>()
  const toc: [string, string][] = []
  const html = blocks.map((b, i) => {
    if (b.t === 'h') {
      const id = anchor(b.text, used)
      if (b.level === 2) toc.push([id, plain(b.text)])
      return `<h${b.level} id="${id}">${inline(b.text, ic)}</h${b.level}>`
    }
    // The opening paragraph is the answer, so it gets a card. A paragraph that is all bold is a takeaway.
    if (b.t === 'p' && i === 0) return `<div class="lx-card answer"><p class="eyebrow">Short answer</p><p>${inline(b.text, ic)}</p></div>`
    if (b.t === 'p') return `<p${/^\*\*[^*]+\*\*$/.test(b.text) ? ' class="take"' : ''}>${inline(b.text, ic)}</p>`
    // A list where every item opens with a bold number is drawn as big numbers side by side.
    if (b.t === 'list' && !b.ordered && b.items.every((t) => /^\*\*\d[^*]*\*\*/.test(t))) return `<ul class="stats">${b.items.map((t) => `<li>${inline(t, ic)}</li>`).join('')}</ul>`
    if (b.t === 'list') { const t = b.ordered ? 'ol' : 'ul'; return `<${t}>${b.items.map((i) => `<li>${inline(i, ic)}</li>`).join('')}</${t}>` }
    const label = esc(`Table: ${plain(b.head.join(', '))}`)
    return `<div class="tbl" role="region" aria-label="${label}" tabindex="0"><table><thead><tr>${b.head.map((c) => `<th scope="col">${inline(c, ic)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c, ic)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
  })
  const at = adIndex(blocks)
  if (at >= 0) html.splice(at, 0, adCard(p, ctx))

  const sources = order.map((id) => p.sources.find((s) => s.id === id)!).map((s) =>
    `<li id="src-${esc(s.id)}"><a href="${esc(href(s.url, ctx) ?? '')}" rel="noopener">${esc(s.title)}</a>. ${esc(s.by)}, ${esc(s.year)}. <span class="meta">Checked on ${time(s.checked)}.</span> <a class="back" href="#cite-${esc(s.id)}-1">Back to text</a></li>`)
  const contents = toc.length >= 4 ? `<nav class="toc" aria-label="Contents"><details><summary>In this post</summary><ol>${toc.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('')}</ol></details></nav>` : ''
  const meta = [
    'By LyfeX',
    p.published ? `Published ${time(p.published)}` : 'Not published',
    p.updated && p.updated !== p.published ? `Updated ${time(p.updated)}` : '',
  ].filter(Boolean).join('. ')
  const video = /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(p.video) ? `<p><a class="lx-outline gel-sm watch" href="${esc(p.video)}" rel="noopener">Watch the video on YouTube</a></p>` : ''
  const more = all.filter((o) => o.slug !== p.slug && ctx.live.includes(o.slug)).sort(newest).slice(0, 3)

  return frame(`<main class="post">${crumbs(ctx, p.title)}<article>
<h1>${esc(p.title)}</h1><p class="meta">${meta}.</p>${contents}${video}
<div class="body">${html.join('\n')}</div>
${sources.length ? `<section class="sources" aria-labelledby="sources"><h2 id="sources">Sources</h2><ol>${sources.join('')}</ol></section>` : ''}
</article>${endCard(p, ctx)}${more.length ? `<section class="more"><p class="eyebrow">More from the blog</p><ul class="cards">${more.map((o) => card(o, ctx)).join('')}</ul></section>` : ''}</main>`, ctx)
}

export const LIST_META = { title: 'LyfeX Blog: training and food, with sources', description: 'Plain answers on calories, macros, training and recovery, with the sources behind each claim.' }

export function listBody(posts: Post[], ctx: Ctx): string {
  return frame(`<main class="post">${crumbs(ctx)}<h1>LyfeX Blog</h1><p>${esc(LIST_META.description)}</p>
<div class="find" role="search" hidden><label class="eyebrow" for="blog-search">Search the blog</label><input id="blog-search" type="search" placeholder="Try protein or sleep" autocomplete="off" /></div>
<p class="eyebrow" id="blog-list-head" role="status">Recent articles</p>
<ul class="cards">${[...posts].sort(newest).map((p) => card(p, ctx, true)).join('')}</ul>
<p id="blog-none" hidden>No articles match that. Try a shorter word.</p></main>`, ctx)
}

// ── Head, feed, sitemap ──
const json = (o: unknown) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`
const breadcrumb = (items: [string, string][]) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) })

/** `p` null is the listing. Dates appear only when the post has them. */
export function head(p: Post | null): string {
  const url = p ? `${SITE}/blog/${p.slug}/` : `${SITE}/blog/`
  const title = p ? (p.title.length <= 52 ? `${p.title} | LyfeX` : p.title) : LIST_META.title
  const description = p ? p.description : LIST_META.description
  const trail: [string, string][] = [['Home', `${SITE}/`], ['Blog', `${SITE}/blog/`], ...(p ? [[p.title, url] as [string, string]] : [])]
  const org = { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'LyfeX', url: `${SITE}/`, logo: `${SITE}/icon.png` }
  const graph: unknown[] = [breadcrumb(trail)]
  if (p) {
    graph.unshift(org, {
      '@type': 'BlogPosting', headline: p.title, description, url, mainEntityOfPage: url, image: `${SITE}/icon.png`,
      ...(p.published ? { datePublished: p.published, dateModified: p.updated || p.published } : {}),
      author: { '@id': `${SITE}/#org` }, publisher: { '@id': `${SITE}/#org` }, citation: p.sources.map((s) => s.url),
    })
  }
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:type" content="${p ? 'article' : 'website'}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${SITE}/icon.png" />`,
    ...(p?.published ? [`<meta property="article:published_time" content="${esc(p.published)}" />`, `<meta property="article:modified_time" content="${esc(p.updated || p.published)}" />`] : []),
    '<meta name="twitter:card" content="summary" />',
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${SITE}/icon.png" />`,
    `<link rel="alternate" type="application/rss+xml" title="LyfeX Blog" href="${SITE}/blog/rss.xml" />`,
    json({ '@context': 'https://schema.org', '@graph': graph }),
  ].join('\n    ')
}

export function rss(posts: Post[]): string {
  const items = [...posts].filter((p) => !isDraft(p)).sort(newest).map((p) => {
    const url = `${SITE}/blog/${p.slug}/`
    return `<item><title>${esc(p.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(`${p.published}T00:00:00Z`).toUTCString()}</pubDate><description>${esc(p.description)}</description></item>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>LyfeX Blog</title><link>${SITE}/blog/</link><description>${esc(LIST_META.description)}</description><language>en-us</language>${items.join('')}</channel></rss>\n`
}

export function sitemapEntries(posts: Post[]): string {
  const rows = [...posts].filter((p) => !isDraft(p)).sort(newest).map((p) => [`${SITE}/blog/${p.slug}/`, p.updated || p.published])
  if (!rows.length) return ''
  const last = rows.map((r) => r[1]).sort().pop()!
  return [[`${SITE}/blog/`, last], ...rows].map(([loc, mod]) => `  <url><loc>${loc}</loc><lastmod>${mod}</lastmod></url>\n`).join('')
}
