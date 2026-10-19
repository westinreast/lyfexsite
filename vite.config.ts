import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base so the static bundle works at any Cloudflare Pages path.
// Static host (GitHub Pages) cannot set headers, so the production build carries its CSP as a meta tag.
// Dev keeps none: Vite's HMR preamble is an inline script.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://xllngtlxdyzkobowvmjr.supabase.co",
  "base-uri 'self'",
  "form-action 'none'",
  "object-src 'none'",
].join('; ')

export default defineConfig({
  base: './',
  plugins: [
    react(),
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
