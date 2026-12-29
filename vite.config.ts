import { build, defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

// Real files with real text for /, /pricing/, /support/ and /macro-calculator/: the client build's index.html,
// each page's head tags (src/pages.ts) and the page rendered to HTML by a second build of src/entry-server.tsx.
// /delete-account/ is a verbatim static page in public/ (a copy here would overwrite it).
//
// Unknown paths keep answering 200 with the home page. 404.html (GitHub Pages deep-link fallback) is written only
// under a sub-path base: on Cloudflare Pages a top-level 404.html would switch off the single-page fallback that
// /saved and /app/claim rely on today.
const prerender = (): Plugin => {
  let base = '/'
  let out = 'dist'
  let root = '.'
  return {
    name: 'prerender',
    apply: 'build',
    configResolved: (c) => { base = c.base; out = c.build.outDir; root = c.root },
    async closeBundle() {
      const tmp = join(root, 'node_modules/.prerender')
      await build({
        configFile: false, root, base, logLevel: 'warn', plugins: [react()],
        build: { ssr: 'src/entry-server.tsx', outDir: tmp, emptyOutDir: true },
      })
      const file = join(root, 'node_modules/.prerender/entry-server.js')
      const server = await import(`${pathToFileURL(file).href}?t=${Date.now()}`)
      const dist = resolve(root, out) // --outDir may be absolute
      const shell = readFileSync(join(dist, 'index.html'), 'utf8')
      const html = (page: string) => shell
        .replace('<html lang="en">', () => `<html lang="en" data-page="${page}">`)
        .replace(/<title>[^<]*<\/title>/, () => `${server.headTags(page)}\n    <script src="${base}boot.js"></script>`)
        .replace('<div id="root"></div>', () => `<div id="root" data-page="${page}">${server.render(page)}</div>`)
      for (const page of server.PRERENDERED as string[]) {
        const dir = join(dist, server.PAGE_META[page].path)
        mkdirSync(dir, { recursive: true })
        writeFileSync(join(dir, 'index.html'), html(page))
      }
      if (base !== '/') writeFileSync(join(dist, '404.html'), html('home'))
    },
  }
}

// Root base: lyfex.ai (Cloudflare Pages) serves the site at /. The GitHub Pages workflow passes --base=/lyfexsite/.
// Absolute asset paths keep deep links such as /support/ and /app/claim loading the same files.
// Static host (GitHub Pages) cannot set headers, so the production build carries its CSP as a meta tag.
// Dev keeps none: Vite's HMR preamble is an inline script.
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://challenges.cloudflare.com",
  "frame-src https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://xllngtlxdyzkobowvmjr.supabase.co",
  "base-uri 'self'",
  "form-action 'none'",
  "object-src 'none'",
].join('; ')

export default defineConfig({
  base: '/',
  plugins: [
    react(),
    {
      name: 'csp-meta',
      apply: 'build',
      transformIndexHtml: (html: string) =>
        html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`),
    },
    prerender(),
  ],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
