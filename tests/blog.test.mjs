// The blog: the Markdown reader escapes, the rules fail what they should, drafts stay out of the public build,
// and the pages carry what search needs. Builds the site twice into a temp folder (public and preview).
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { checkPosts, L, sentences } from '../blog/check.mjs'
import { loadPosts, parsePost, ROOT } from '../blog/load.mjs'

const bad = []
const ok = (name, cond, detail = '') => { if (!cond) bad.push(`${name} ${detail}`) }
const fixtures = path.join(ROOT, 'tests/fixtures/blog')

// ── Escaping ──
const ctx = { cite: () => '', link: (h) => h }
ok('raw HTML is text', L.inline('<script>alert(1)</script> & "x"', ctx) === '&lt;script&gt;alert(1)&lt;/script&gt; &amp; &quot;x&quot;')
ok('a link address cannot leave its attribute', !L.inline('[a](https://x.test/"onmouseover="y)', ctx).includes('"onmouseover="'))
ok('tables, lists and headings are read', L.parse('## H\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n- x\n- y\n\n1. z').map((b) => b.t).join() === 'h,table,list,list')
ok('a citation stays with its sentence', sentences('It is 5 g. [^a] Next one.').length === 2)

// ── Which ad ──
const pick = (slug, cta, ad) => L.adFor({ slug, query: '', cta, ad }).headline
ok('ad by topic, then cta, and ad: wins', pick('when-to-take-a-deload-week', 'app') === 'Deloads planned in' && pick('progressive-overload', 'app') === 'It tells you when to add weight' && pick('my-tdee', 'calculator') === 'Your burn, measured' && pick('other', 'calculator') === 'Your numbers to start' && pick('my-tdee', 'app', 'food') === 'Food logging, your way')

// ── Rules ──
const good = loadPosts(fixtures)
ok('fixtures pass', checkPosts(good).every((r) => !r.errors.length), JSON.stringify(checkPosts(good).map((r) => r.errors)))
const base = readFileSync(path.join(fixtures, 'fixture-published.md'), 'utf8')
const fails = (name, change, want) => {
  const p = parsePost('a-post', change(base).replaceAll('/blog/fixture-hidden-draft/', '/pricing/'))
  const errors = checkPosts([p])[0].errors
  ok(name, errors.some((e) => want.test(e)), JSON.stringify(errors))
}
const add = (text) => (s) => `${s}\n${text}\n`
fails('missing title', (s) => s.replace(/^title:.*$/m, 'title:'), /title is missing/)
fails('long title', (s) => s.replace(/^title:.*$/m, `title: ${'a'.repeat(61)}`), /60 at most/)
fails('long description', (s) => s.replace(/^description:.*$/m, `description: ${'a'.repeat(156)}`), /155 at most/)
fails('citation without a source', add('More.[^nobody]'), /has no source/)
fails('source never cited', (s) => s.replaceAll('[^second2002]', ''), /never cited/)
fails('number without a citation', add('Muscle grows 40% faster this way.'), /no citation/)
fails('source without url', (s) => s.replace(/^ {4}url:.*$/m, '    url:'), /has no url/)
fails('source without checked date', (s) => s.replace(/^ {4}checked:.*$/m, '    checked:'), /has no checked date/)
fails('long dash', add('Lift \u2014 then rest.'), /long dash/)
fails('exclamation', add('Lift now!'), /exclamation/)
fails('emoji', add('Lift \u{1F4AA} now.'), /emoji/)
fails('the word target', add('Hit your target.'), /target/)
fails('no internal link', (s) => s.replace(/\]\(\/[^)]*\)/g, '](https://example.org)'), /no link to another LyfeX page/)
fails('published without reviewed', (s) => s.replace(/^reviewed:.*$/m, 'reviewed:'), /no reviewed date/)
fails('unknown ad', (s) => s.replace(/^cta:.*$/m, 'cta: app\nad: nothing'), /is not in src\/blog\/ads/)
ok('duplicate query and slug', checkPosts([good[0], { ...good[0] }])[0].errors.filter((e) => /duplicate (slug|query)/.test(e)).length === 2)

// ── Builds ──
const tmp = mkdtempSync(path.join(tmpdir(), 'lyfex-blog-test-'))
const vite = (out, dir, mode = 'production') => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'node_modules/vite/bin/vite.js'), 'build', '--mode', mode, '--outDir', path.join(tmp, out), '--logLevel', 'error'], { cwd: ROOT, env: { ...process.env, BLOG_DIR: dir }, encoding: 'utf8' })
  if (r.status) throw new Error(`vite build failed: ${r.stderr}${r.stdout}`)
  return path.join(tmp, out)
}
const files = (dir) => readdirSync(dir).flatMap((f) => (statSync(path.join(dir, f)).isDirectory() ? files(path.join(dir, f)) : [path.join(dir, f)]))
const read = (dir, f) => readFileSync(path.join(dir, f), 'utf8')
const all = (dir) => files(dir).map((f) => f + '\n' + readFileSync(f, 'latin1')).join('\n')

const pub = vite('public', fixtures)
ok('no draft anywhere in the public build', !/ZQXDRAFTMARKER|fixture-hidden-draft|Secret draft title|fixture secret query/.test(all(pub)))
const html = read(pub, 'blog/fixture-published/index.html')
ok('full text is in the page', html.includes('The short answer comes first') && html.includes('<table>') && html.includes('A smaller heading'))
ok('no script runs on a post', !/<script(?! type="application\/ld\+json")/.test(html))
ok('a link to a draft keeps its words only', html.includes('the other post') && !html.includes('href="/blog/fixture-hidden'))
ok('head', html.includes('<link rel="canonical" href="https://lyfex.ai/blog/fixture-published/" />') && /<meta name="description" content="[^"]+"/.test(html) && /og:title/.test(html) && /twitter:title/.test(html) && !html.includes('noindex'))
const ld = JSON.parse(html.match(/ld\+json">(.*?)<\/script>/)[1])['@graph']
const article = ld.find((x) => x['@type'] === 'BlogPosting')
ok('structured data', !!article && ld.some((x) => x['@type'] === 'BreadcrumbList') && article.datePublished === '2026-12-01' && article.dateModified === '2026-12-01' && article.author['@id'] === 'https://lyfex.ai/#org' && !/Person|reviewedBy/.test(JSON.stringify(ld)))
ok('numbered sources with a checked date', /<sup><a id="cite-first2001-1" href="#src-first2001"[^>]*>1<\/a>/.test(html) && html.includes('<li id="src-second2002">') && html.includes('Checked on <time datetime="2026-12-01">'))
ok('contents list', html.includes('aria-label="Contents"'))
ok('two LyfeX cards, no more', (html.match(/aria-label="From LyfeX"/g) ?? []).length === 2)
const adAt = html.indexOf('class="lx-card ad"')
ok('the card sits between sections', adAt > 0 && /^<h2 id=/.test(html.slice(html.indexOf('</aside>', adAt) + 8).trim()))
ok('campaign tags', html.includes('/macro-calculator/?utm_source=blog&amp;utm_medium=in_post&amp;utm_campaign=fixture-published') && html.includes('utm_medium=end_card'))
ok('card picture has a size and loads late', /<img class="ad-shot" src="\/assets\/blog\/food-[0-9a-f]+\.webp" width="\d+" height="\d+" alt="[^"]+" loading="lazy"/.test(html))
ok('listing, feed, sitemap', read(pub, 'blog/index.html').includes('/blog/fixture-published/') && read(pub, 'blog/rss.xml').includes('<link>https://lyfex.ai/blog/fixture-published/</link>') && read(pub, 'sitemap.xml').includes('<loc>https://lyfex.ai/blog/fixture-published/</loc><lastmod>2026-12-01</lastmod>'))
ok('footer link', read(pub, 'index.html').includes('href="/blog/"'))
const listing = read(pub, 'blog/index.html')
ok('listing has a search box and one script', listing.includes('id="blog-search"') && listing.includes('Recent articles') && /data-find="[^"]*[a-z]/.test(listing) && (listing.match(/<script(?! type="application\/ld\+json")/g) ?? []).length === 1 && /src="\/assets\/blog-search-[0-9a-f]+\.js"/.test(listing))
ok('blog is in the top bar and the phone menu', (read(pub, 'index.html').match(/href="\/blog\/"/g) ?? []).length === 3 && (html.match(/<nav class="menu-panel"[\s\S]*?<\/nav>/)?.[0] ?? '').includes('href="/blog/"'))

const pre = vite('preview', fixtures, 'blog-preview')
const draft = read(pre, 'blog/fixture-hidden-draft/index.html')
ok('preview draws the draft, banded and unindexed', draft.includes('ZQXDRAFTMARKER') && draft.includes('class="draft-band"') && draft.includes('noindex'))
const one = read(pre, 'fixture-hidden-draft.html')
ok('phone file asks for nothing outside itself', one.includes('ZQXDRAFTMARKER') && one.includes('noindex') && !/<(script(?! type="application)|link)\b|\ssrc="(?!data:)|url\((?!["']?data:)/.test(one))
ok('preview refuses robots', read(pre, 'robots.txt').includes('Disallow: /'))

// Play buttons carry a referrer so installs can be told apart.
const appDir = path.join(tmp, 'app-posts')
mkdirSync(appDir)
writeFileSync(path.join(appDir, 'fixture-published.md'), base.replace(/^cta:.*$/m, 'cta: app'))
const play = read(vite('play', appDir), 'blog/fixture-published/index.html')
ok('Play referrer', play.includes('play.google.com/store/apps/details?id=com.lyfex.lyfex&amp;referrer=utm_source%3Dblog%26utm_medium%3Din_post%26utm_campaign%3Dfixture-published') && play.includes('utm_medium%3Dend_card'))

// Nothing published: no /blog/, no footer link, sitemap as written.
const none = path.join(tmp, 'drafts-only')
mkdirSync(none)
copyFileSync(path.join(fixtures, 'fixture-hidden-draft.md'), path.join(none, 'fixture-hidden-draft.md'))
const empty = vite('empty', none)
ok('no blog before the first post', !existsSync(path.join(empty, 'blog')) && !read(empty, 'index.html').includes('href="/blog/"') && !read(empty, 'sitemap.xml').includes('/blog/') && !/ZQXDRAFTMARKER|fixture-hidden-draft/.test(all(empty)))

// The real posts: none of the drafts may show in a public build of this folder.
const real = vite('real', path.join(ROOT, 'content/blog'))
const everything = all(real)
for (const p of loadPosts(path.join(ROOT, 'content/blog')).filter((x) => x.status !== 'published')) {
  ok('real draft left out', !existsSync(path.join(real, 'blog', p.slug)) && !everything.includes(`/blog/${p.slug}/`), p.slug)
}

rmSync(tmp, { recursive: true, force: true })
console.log(`blog: ${bad.length ? bad.length + ' failed' : 'all passed'}`)
bad.forEach((b) => console.log('FAIL', b))
process.exit(bad.length ? 1 : 0)
