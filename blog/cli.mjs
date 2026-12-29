// npm run blog:new | blog:check | blog:links | blog:preview | blog:publish. None of these push or deploy.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { checkPosts, today } from './check.mjs'
import { blogDir, loadPosts, parsePost, ROOT } from './load.mjs'

const [cmd, ...args] = process.argv.slice(2)
const dir = blogDir(process.env.BLOG_DIR)
const die = (msg) => { console.error(msg); process.exit(1) }

const report = (results) => {
  for (const r of results) {
    for (const e of r.errors) console.log(`ERROR ${r.slug}: ${e}`)
    for (const w of r.warnings) console.log(`warn  ${r.slug}: ${w}`)
  }
}

const template = (title) => `---
title: ${JSON.stringify(title)}
description:             # one sentence for the search result, 155 characters or fewer
query:                   # the search this post answers
status: draft
published:
updated:
reviewed:
cta: calculator          # calculator, quiz or app
ad:                      # optional: a name from src/blog/ads.ts
video:                   # optional YouTube link
sources:
---
Answer the search here in two or three sentences.

## First section

Cite a claim with [^id] and add that id under sources: (id, title, by, year, url, checked, supports).
Link to a LyfeX page, for example [the calculator](/macro-calculator/).

## Second section
`

if (cmd === 'new') {
  const title = args.join(' ').trim()
  const slug = title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  if (!slug) die('usage: npm run blog:new -- "Title"')
  const file = join(dir, `${slug}.md`)
  if (existsSync(file)) die(`already there: ${file}`)
  mkdirSync(dir, { recursive: true })
  writeFileSync(file, template(title))
  console.log(`new draft: ${relative(ROOT, file)} (lyfex.ai/blog/${slug}/ once published)`)
} else if (cmd === 'check') {
  const results = checkPosts(loadPosts(dir))
  report(results)
  const n = results.reduce((a, r) => a + r.errors.length, 0)
  console.log(`blog: ${results.length} posts, ${n ? `${n} errors` : 'all passed'}`)
  process.exit(n ? 1 : 0)
} else if (cmd === 'publish') {
  const slug = args[0]
  const posts = loadPosts(dir)
  const post = posts.find((p) => p.slug === slug)
  if (!post) die(`usage: npm run blog:publish -- <slug>. Posts: ${posts.map((p) => p.slug).join(', ') || 'none'}`)
  const before = readFileSync(post.file, 'utf8')
  const now = today()
  const [, head, rest] = /^(---\r?\n[\s\S]*?\r?\n)(---[\s\S]*)$/.exec(before) ?? die('no front matter')
  const set = (text, key, val) => {
    const re = new RegExp(`^${key}:[^\\n]*$`, 'm')
    return re.test(text) ? text.replace(re, `${key}: ${val}`) : `${text}${key}: ${val}\n`
  }
  // Keys go above sources:, which must stay last.
  const cut = head.search(/^sources:/m)
  let top = cut < 0 ? head : head.slice(0, cut)
  top = set(top, 'status', 'published')
  if (!post.published) top = set(top, 'published', now)
  else if (post.status === 'published') top = set(top, 'updated', now)
  // A first publish keeps a review date the owner already wrote; publishing again is a new read.
  if (!post.reviewed || post.status === 'published') top = set(top, 'reviewed', now)
  const after = top + (cut < 0 ? '' : head.slice(cut)) + rest
  const next = { ...parsePost(slug, after), file: post.file }
  const results = checkPosts(posts.map((p) => (p.slug === slug ? next : p)))
  report(results.filter((r) => r.slug === slug))
  if (results.find((r) => r.slug === slug).errors.length) die(`not published: fix the errors above. ${relative(ROOT, post.file)} is unchanged.`)
  writeFileSync(post.file, after)
  console.log(`published ${slug}. Publishing records that the owner has read it.
Next: npm run blog:links, npm test, npm run build, then commit. Nothing was pushed; it goes live only when main is deployed.`)
} else if (cmd === 'links') {
  const posts = loadPosts(dir)
  const urls = new Map()
  for (const p of posts) for (const s of p.sources) if (s.url) urls.set(s.url, [...(urls.get(s.url) ?? []), `${p.slug}:${s.id}`])
  let bad = 0
  for (const [url, where] of urls) {
    let note
    try {
      const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'Mozilla/5.0 (link check)', Accept: 'text/html,application/pdf,*/*' } })
      await res.body?.cancel()
      if (res.ok) note = 'ok'
      else if ([401, 403, 418, 429, 503].includes(res.status)) note = `check by hand (${res.status}, the site refuses scripts)`
      else { note = `BROKEN (${res.status})`; bad++ }
    } catch (e) {
      note = `BROKEN (${e.cause?.code ?? e.name})`
      bad++
    }
    console.log(`${note}  ${url}  [${where.join(' ')}]`)
  }
  console.log(`links: ${urls.size} checked, ${bad} broken`)
  process.exit(bad ? 1 : 0)
} else if (cmd === 'preview') {
  const out = join(ROOT, 'blog-preview')
  rmSync(out, { recursive: true, force: true })
  const run = spawnSync(process.execPath, [join(ROOT, 'node_modules/vite/bin/vite.js'), 'build', '--mode', 'blog-preview', '--outDir', out, '--logLevel', 'warn'], { cwd: ROOT, stdio: 'inherit' })
  if (run.status) process.exit(run.status)
  const drafts = loadPosts(dir).filter((p) => p.status !== 'published')
  console.log(`preview: ${relative(ROOT, out)}/blog/ (serve with: npx vite preview --outDir blog-preview)`)
  for (const p of drafts) console.log(`phone file: ${join(out, `${p.slug}.html`)}`)
} else die('commands: new, check, links, preview, publish')
