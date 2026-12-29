// The rules a post must pass. `errors` stop npm test and publishing; `warnings` are for a person to judge.
// The Markdown reader and the ad table are the site's own, bundled here so there is one of each.
import { build } from 'esbuild'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ROOT } from './load.mjs'

const out = join(mkdtempSync(join(tmpdir(), 'lyfex-blog-')), 'lib.mjs')
await build({ stdin: { contents: "export * from './src/blog/markdown'; export * from './src/blog/ads'", resolveDir: ROOT, loader: 'ts' }, bundle: true, format: 'esm', outfile: out, logLevel: 'error' })
export const L = await import(pathToFileURL(out).href)

export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s)

// Banned in our own words. Paper titles and author names are quoted as they are.
const BANNED = [
  [/[\u2014\u2013]/, 'long dash'],
  [/!/, 'exclamation mark'],
  [/(?![\u00a9\u00ae\u2122])\p{Extended_Pictographic}/u, 'emoji'],
  [/[\u2190-\u21ff\u2200-\u22ff\u2500-\u27bf\u0370-\u03ff\u2070-\u209f]/, 'a glyph Michroma does not have (arrow, symbol, Greek, subscript)'],
  [/\btarget(s|ed|ing)?\b/i, 'the word "target" (say "goal")'],
]

const RULE = /our rule of thumb/i
const UNIT = /(\d[\d,.]*\s*(%|percent\b|(to\s+\d[\d,.]*\s*)?(g|kg|mg|lb|lbs|pounds?|grams?|kcal|calories|hours?|sets?|reps?|ms|bpm)\b))|(\d\s*(x|times)\b)/i
const EXAMPLE = /^(say|suppose|for example|for instance|picture|imagine|take)\b/i

/** Sentences, each keeping the citations written after its full stop. */
export const sentences = (text) => text
  .replace(/\b(e\.g|i\.e|vs|approx)\./gi, '$1')
  .replace(/([.?])\s+(?=\[\^)/g, '$1')
  .split(/(?<=[.?](?:\[\^[\w-]+\])*)\s+(?=[A-Z0-9"'(*[])/)
  .filter((s) => s.trim())

/** A digit that states something: not a year, a heading number or part of a link. */
const hasFigure = (s) => /\d|percent\b/.test(L.plain(s).replace(/\b(19|20)\d\d\b(?!\s*(kcal|calories|g\b))/g, '').replace(/\b(step|week|day|set|number)\s+\d+\b/gi, ''))

// Where a hard rule would be noisy it warns instead: a sentence whose own paragraph (or a list's lead-in) is cited
// or says rule of thumb; a section that says its numbers are made up; a section or sentence about LyfeX; an
// example ("Say ..."); and a plain count with no unit or percent sign.
function figures(blocks, errors, warnings) {
  const covered = (b) => !!b && b.t === 'p' && (RULE.test(b.text) || /\[\^[\w-]+\]/.test(b.text))
  let madeUp = false
  let ours = false
  const judge = (s, near) => {
    if (!hasFigure(s) || /\[\^[\w-]+\]/.test(s) || RULE.test(s)) return
    const said = L.plain(s)
    const short = said.length > 90 ? `${said.slice(0, 87)}...` : said
    if (ours || /LyfeX/.test(said)) return warnings.push(`number about LyfeX, check it is true in the live app: "${short}"`)
    if (madeUp) return warnings.push(`number in a made-up example: "${short}"`)
    if (near) return warnings.push(`number with no citation of its own, the text beside it has one: "${short}"`)
    if (EXAMPLE.test(said) || !UNIT.test(said)) return warnings.push(`number with no citation (example or plain count?): "${short}"`)
    errors.push(`number with no citation and no "our rule of thumb": "${short}"`)
  }
  blocks.forEach((b, i) => {
    if (b.t === 'h') { madeUp = false; ours = /LyfeX/.test(b.text); return }
    if (/\bmade[ -]up\b/i.test(L.blockText(b))) madeUp = true
    if (b.t === 'p') sentences(b.text).forEach((s) => judge(s, covered(b)))
    else if (b.t === 'list') b.items.forEach((item) => sentences(item).forEach((s) => judge(s, covered(blocks[i - 1]))))
    else {
      // A table is one statement: a citation or the rule-of-thumb wording in it, just before it or just after it.
      const text = L.blockText(b)
      if (!hasFigure(text) || /\[\^[\w-]+\]/.test(text) || RULE.test(text) || covered(blocks[i - 1]) || covered(blocks[i + 1])) return
      if (madeUp) return warnings.push(`table "${L.plain(b.head.join(', '))}" is a made-up example`)
      errors.push(`table "${L.plain(b.head.join(', '))}" has numbers and no citation in it or in the paragraph beside it`)
    }
  })
}

export function checkPost(p, { now = today() } = {}) {
  const errors = [...p.problems]
  const warnings = []
  const need = (cond, msg) => { if (!cond) errors.push(msg) }

  need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug) && p.slug !== 'rss', `file name "${p.slug}" must be lower case words joined by hyphens`)
  need(p.title, 'title is missing')
  need(p.title.length <= 60, `title is ${p.title.length} characters, 60 at most`)
  need(p.description, 'description is missing')
  need(p.description.length <= 155, `description is ${p.description.length} characters, 155 at most`)
  need(p.query, 'query is missing')
  need(p.status === 'draft' || p.status === 'published', 'status must be draft or published')
  need(L.CTAS.includes(p.cta), `cta must be one of ${L.CTAS.join(', ')}`)
  need(!p.ad || Object.hasOwn(L.ADS, p.ad), `ad "${p.ad}" is not in src/blog/ads.ts (${Object.keys(L.ADS).join(', ')})`)
  need(!p.video || /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(p.video), 'video must be a YouTube https link')
  for (const f of ['published', 'updated', 'reviewed']) need(!p[f] || (isDate(p[f]) && p[f] <= now), `${f} must be a real date, YYYY-MM-DD, not in the future`)
  if (p.status === 'published') {
    need(p.published, 'published post has no published date')
    need(p.reviewed, 'published post has no reviewed date')
  }

  const cited = L.citations(p.body)
  const ids = new Set()
  for (const s of p.sources) {
    const name = s.id || '(no id)'
    for (const f of ['id', 'title', 'by', 'year']) need(s[f], `source ${name} has no ${f}`)
    need(!s.id || /^[\w-]+$/.test(s.id), `source id "${s.id}" may use letters, numbers and hyphens only`)
    need(!ids.has(s.id), `source id ${name} is used twice`)
    ids.add(s.id)
    need(/^https?:\/\/\S+$/.test(s.url ?? ''), `source ${name} has no url`)
    need(isDate(s.checked ?? '') && s.checked <= now, `source ${name} has no checked date (YYYY-MM-DD, the day somebody opened it)`)
    need(!s.id || cited.includes(s.id), `source ${name} is never cited`)
    if (!s.supports) warnings.push(`source ${name} does not say which claim it supports`)
  }
  for (const id of new Set(cited)) need(ids.has(id), `citation [^${id}] has no source`)

  const blocks = L.parse(p.body)
  const own = [p.title, p.description, p.query, ...blocks.map((b) => L.plain(L.blockText(b)))].join('\n')
  for (const [re, what] of BANNED) {
    const m = re.exec(own)
    if (m) errors.push(`banned: ${what}, near "${own.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\n/g, ' ')}"`)
  }
  need(!/^#\s|^#{4,}\s/m.test(p.body), 'headings must be ## or ###')
  need(!/^\s*(```|>)|!\[|<[a-z/][^>\n]*>|^\[\^[\w-]+\]:/im.test(p.body), 'the body uses something the site cannot draw: code block, quote, picture, HTML or a footnote definition (sources go in the front matter)')
  need(blocks.filter((b) => b.t === 'h' && b.level === 2).length >= 2, 'needs at least two ## sections (the LyfeX card goes between them)')

  const hrefs = L.links(p.body)
  for (const h of hrefs) need(/^(https?:\/\/|mailto:|\/(?!\/)|#)/.test(h), `link "${h}" must start with https://, /, # or mailto:`)
  need(hrefs.some((h) => /^(\/(?!\/)|https:\/\/lyfex\.ai(\/|$))/.test(h)), 'no link to another LyfeX page (for example /macro-calculator/)')

  figures(blocks, errors, warnings)
  const words = L.wordCount(blocks)
  if (words < 700 || words > 1300) warnings.push(`${words} words, FORMAT.md asks for 700 to 1,300`)
  return { errors, warnings }
}

/** Every post, plus what only shows across posts. */
export function checkPosts(posts, opts) {
  const results = posts.map((p) => ({ slug: p.slug, ...checkPost(p, opts) }))
  const same = (field, value) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  for (const field of ['slug', 'query', 'title']) {
    posts.forEach((p, i) => {
      const other = posts.find((o, j) => j !== i && p[field] && same(field, o[field]) === same(field, p[field]))
      if (other) results[i].errors.push(`duplicate ${field}: also in ${other.slug}`)
    })
  }
  posts.forEach((p, i) => {
    for (const h of L.links(p.body)) {
      const to = /^(?:https:\/\/lyfex\.ai)?\/blog\/([^/?#]+)/.exec(h)?.[1]
      if (!to || to === 'rss.xml') continue
      const other = posts.find((o) => o.slug === to)
      if (!other) results[i].errors.push(`links to /blog/${to}/, which has no file`)
      else if (p.status === 'published' && other.status !== 'published') results[i].warnings.push(`links to the draft ${to}: the live page shows the words without a link`)
    }
  })
  return results
}
