// The four prerendered pages: their head tags and structured data. scripts in vite.config.ts read this at build.
import { PLAY_URL, STORE_TITLE } from './content.ts'

export const SITE = 'https://lyfex.ai'
export type PrerenderPage = 'home' | 'pricing' | 'support' | 'macro-calculator'

export const PAGE_META: Record<PrerenderPage, { path: string; title: string; description: string }> = {
  home: {
    path: '/',
    title: 'LyfeX: Workout and Macro Tracker for Lifters',
    description: 'Workout tracker, macro tracker and adaptive TDEE in one Android app, with readiness from your watch or ring. Get your calories and macros in one minute.',
  },
  pricing: {
    path: '/pricing/',
    title: 'LyfeX pricing: Free, Pro and Elite',
    description: 'What LyfeX costs: Free forever with ads, Pro and Elite by the month or the year. Plans are bought in the Android app through Google Play.',
  },
  support: {
    path: '/support/',
    title: 'LyfeX support',
    description: 'Help with LyfeX: how to reach us, cancel a subscription, delete your account and find the legal pages.',
  },
  'macro-calculator': {
    path: '/macro-calculator/',
    title: 'TDEE and Macro Calculator | LyfeX',
    description: 'Free TDEE and macro calculator. Maintenance calories, goal calories, protein, carbs and fat from the Mifflin-St Jeor formula. No account or email needed.',
  },
}

export const PRERENDERED = Object.keys(PAGE_META) as PrerenderPage[]

/** Tab title and canonical for whatever the app shows. Pages with no head of their own take the home page's. */
export function headFor(page: string): { title: string; canonical: string } {
  if (page === 'delete-account') return { title: 'Delete your account | LyfeX', canonical: `${SITE}/delete-account/` }
  const m = PAGE_META[page as PrerenderPage] ?? PAGE_META.home
  return { title: m.title, canonical: SITE + m.path }
}

const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Organization, WebSite and the Android app. No ratings or reviews: there are none to state. */
export const jsonLd = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'LyfeX', legalName: 'Vitalshield Solutions LLC', url: `${SITE}/`, logo: `${SITE}/icon.png` },
    { '@type': 'WebSite', '@id': `${SITE}/#website`, name: 'LyfeX', alternateName: ['LyfeX app', 'lyfex.ai'], url: `${SITE}/`, publisher: { '@id': `${SITE}/#org` } },
    {
      '@type': 'MobileApplication', name: STORE_TITLE, operatingSystem: 'ANDROID', applicationCategory: 'HealthApplication',
      installUrl: PLAY_URL, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' }, publisher: { '@id': `${SITE}/#org` },
    },
  ],
})

export function headTags(page: PrerenderPage): string {
  const m = PAGE_META[page]
  const url = SITE + m.path
  const tags = [
    `<title>${attr(m.title)}</title>`,
    `<meta name="description" content="${attr(m.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:title" content="${attr(m.title)}" />`,
    `<meta property="og:description" content="${attr(m.description)}" />`,
    '<meta property="og:site_name" content="LyfeX" />',
    '<meta property="og:type" content="website" />',
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${SITE}/lyfex-share.jpg" />`,
    '<meta property="og:image:width" content="1024" />',
    '<meta property="og:image:height" content="500" />',
    '<meta name="twitter:card" content="summary_large_image" />',
  ]
  if (page === 'home') tags.push(`<script type="application/ld+json">${JSON.stringify(jsonLd()).replace(/</g, '\\u003c')}</script>`)
  return tags.join('\n    ')
}
