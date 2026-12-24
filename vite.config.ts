import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// Real file for the plain-URL page /support (answers 200 on any static host). /delete-account/ is a verbatim static page in public/ (a copy here would overwrite it).
// 404.html (GitHub Pages deep-link fallback) is written only under a sub-path base: on Cloudflare Pages a top-level
// 404.html would switch off the single-page fallback that /saved and /app/claim rely on today.
const PAGES = ['support']
const staticPages = (): Plugin => {
  let base = '/'
  let out = 'dist'
  return {
    name: 'static-pages',
    apply: 'build',
    configResolved: (c) => { base = c.base; out = c.build.outDir },
    closeBundle() {
      const html = readFileSync(join(out, 'index.html'), 'utf8')
      for (const p of PAGES) { mkdirSync(join(out, p), { recursive: true }); writeFileSync(join(out, p, 'index.html'), html) }
      if (base !== '/') writeFileSync(join(out, '404.html'), html)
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
    staticPages(),
    {
      name: 'csp-meta',
      apply: 'build',
      transformIndexHtml: (html: string) =>
        html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`),
    },
  ],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
