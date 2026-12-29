// The Markdown subset blog posts use (content/blog/FORMAT.md): headings, paragraphs, lists, tables, links, bold,
// emphasis and [^id] citations. Everything that reaches the page is escaped here; raw HTML stays visible text.

export type Block =
  | { t: 'h'; level: 2 | 3; text: string }
  | { t: 'p'; text: string }
  | { t: 'list'; ordered: boolean; items: string[] }
  | { t: 'table'; head: string[]; rows: string[][] }

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

const LIST = /^\s*([-*]|\d+\.)\s+/
const HEAD = /^(#{2,3})\s+(.*?)\s*$/
const cells = (line: string) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'))
const isRule = (line: string) => /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(line)

export function parse(md: string): Block[] {
  const lines = md.replace(/\r\n?/g, '\n').split('\n')
  const out: Block[] = []
  const startsBlock = (i: number) => HEAD.test(lines[i]) || LIST.test(lines[i]) || (lines[i].includes('|') && isRule(lines[i + 1] ?? ''))
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) { i++; continue }
    const h = HEAD.exec(line)
    if (h) { out.push({ t: 'h', level: h[1].length as 2 | 3, text: h[2] }); i++; continue }
    if (line.includes('|') && isRule(lines[i + 1] ?? '')) {
      const head = cells(line)
      const rows: string[][] = []
      for (i += 2; i < lines.length && lines[i].trim() && lines[i].includes('|'); i++) rows.push(cells(lines[i]))
      out.push({ t: 'table', head, rows })
      continue
    }
    const l = LIST.exec(line)
    if (l) {
      const items: string[] = []
      const numbered = /\d/.test(l[1])
      while (i < lines.length) {
        if (LIST.test(lines[i])) items.push(lines[i].replace(LIST, '').trim())
        else if (/^\s+\S/.test(lines[i])) items[items.length - 1] += ` ${lines[i].trim()}`
        // A blank line between two items keeps one list.
        else if (!lines[i].trim() && LIST.test(lines[i + 1] ?? '') && /^\s*\d/.test(lines[i + 1]) === numbered) { i++; continue }
        else break
        i++
      }
      out.push({ t: 'list', ordered: numbered, items })
      continue
    }
    const para = [line.trim()]
    for (i++; i < lines.length && lines[i].trim() && !startsBlock(i); i++) para.push(lines[i].trim())
    out.push({ t: 'p', text: para.join(' ') })
  }
  return out
}

export const TOKEN = /\[\^([\w-]+)\]|\[([^\]]*)\]\(((?:[^()\s]|\([^()\s]*\))+)\)|\*\*(.+?)\*\*|\*(?![\s*])([^*]+?)\*/g

export interface InlineCtx {
  /** The superscript for a source id. */
  cite: (id: string) => string
  /** The href to write, or null to keep the words without a link. */
  link: (href: string) => string | null
}

export function inline(text: string, ctx: InlineCtx): string {
  let out = ''
  let at = 0
  for (const m of text.matchAll(TOKEN)) {
    out += esc(text.slice(at, m.index))
    at = m.index + m[0].length
    if (m[1] !== undefined) out += ctx.cite(m[1])
    else if (m[3] !== undefined) {
      const href = ctx.link(m[3])
      out += href === null ? inline(m[2], ctx) : `<a href="${esc(href)}">${inline(m[2], ctx)}</a>`
    } else if (m[4] !== undefined) out += `<strong>${inline(m[4], ctx)}</strong>`
    else out += `<em>${inline(m[5], ctx)}</em>`
  }
  return out + esc(text.slice(at))
}

/** Words as a reader sees them: no link addresses, no citation marks. */
export const plain = (text: string): string => text.replace(TOKEN, (_m, cite, label, _href, bold, em) => (cite !== undefined ? '' : plain(label ?? bold ?? em ?? '')))

export const blockText = (b: Block) => (b.t === 'list' ? b.items.join(' ') : b.t === 'table' ? [b.head, ...b.rows].flat().join(' ') : b.text)

export const wordCount = (blocks: Block[]) => blocks.reduce((n, b) => n + plain(blockText(b)).split(/\s+/).filter(Boolean).length, 0)

export const links = (md: string) => [...md.matchAll(/\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g)].map((m) => m[1])
export const citations = (md: string) => [...md.matchAll(/\[\^([\w-]+)\]/g)].map((m) => m[1])
