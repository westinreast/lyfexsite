// Reads content/blog/*.md. A very small front matter reader for the fields in FORMAT.md, nothing more.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
export const blogDir = (dir) => resolve(dir || join(ROOT, 'content/blog'))
const NOT_POSTS = ['FORMAT.md', 'README.md']
export const FIELDS = ['title', 'description', 'query', 'status', 'published', 'updated', 'reviewed', 'cta', 'ad', 'video']

/** `value  # note` keeps the value. A quoted value keeps everything inside the quotes. */
function value(raw) {
  const v = raw.trim()
  const q = /^(["'])(.*)\1(\s+#.*)?$/.exec(v)
  if (q) return q[1] === '"' ? q[2].replace(/\\"/g, '"') : q[2].replace(/''/g, "'")
  return v.startsWith('#') ? '' : v.replace(/\s+#\s.*$/, '')
}

export function parsePost(slug, text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(\r?\n|$)/.exec(text.replace(/^\uFEFF/, ''))
  const post = { slug, ...Object.fromEntries(FIELDS.map((f) => [f, ''])), sources: [], body: '', problems: [] }
  if (!m) { post.problems.push('no front matter between --- lines'); post.body = text; return post }
  post.body = text.replace(/^\uFEFF/, '').slice(m[0].length)
  let inSources = false
  let source = null
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue
    const top = /^([a-z]+):(.*)$/.exec(line)
    if (top) {
      inSources = top[1] === 'sources'
      if (inSources) continue
      if (FIELDS.includes(top[1])) post[top[1]] = value(top[2])
      else post.problems.push(`unknown field "${top[1]}"`)
      continue
    }
    const item = /^\s*(-\s+)?([a-z]+):(.*)$/.exec(line)
    if (inSources && item) {
      if (item[1]) post.sources.push((source = {}))
      if (source) { source[item[2]] = value(item[3]); continue }
    }
    post.problems.push(`cannot read the front matter line "${line.trim()}"`)
  }
  return post
}

export function loadPosts(dir) {
  const at = blogDir(dir)
  if (!existsSync(at)) return []
  return readdirSync(at).filter((f) => f.endsWith('.md') && !NOT_POSTS.includes(f)).sort()
    .map((f) => ({ ...parsePost(f.slice(0, -3), readFileSync(join(at, f), 'utf8')), file: join(at, f) }))
}
