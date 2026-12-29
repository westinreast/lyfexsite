// Build-time only: the text of each prerendered page as HTML.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'
import type { PrerenderPage } from './pages'

export { headTags, PRERENDERED, PAGE_META } from './pages'
export const render = (page: PrerenderPage): string => renderToString(<StrictMode><App initial={page} /></StrictMode>)
export { adIndex, ctaUrl, head as blogHead, listBody, postBody, rss, sitemapEntries } from './blog/render'
export { SHOTS } from './blog/ads'
