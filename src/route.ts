// Which page a URL shows. Hash routes first (#/pricing, #/plan), then real paths.
// public/boot.js repeats this rule before the app loads; tests/site.test.mjs holds the two together.
export type Page = 'home' | 'pricing' | 'support' | 'macro-calculator' | 'plan' | 'claim' | 'delete-account' | 'unsubscribe'

const HASH_PAGES: Page[] = ['pricing', 'plan', 'support', 'delete-account', 'unsubscribe', 'macro-calculator']
const PATH_PAGES: Page[] = ['pricing', 'support', 'delete-account', 'macro-calculator']

export function routeOf(pathname: string, hash: string): Page {
  if (hash.startsWith('#/')) return HASH_PAGES.find((p) => hash.startsWith(`#/${p}`)) ?? 'home'
  if (/\/app\/claim\/?$/.test(pathname)) return 'claim'
  const last = pathname.replace(/\/+$/, '').split('/').pop() ?? ''
  return PATH_PAGES.find((p) => p === last) ?? 'home'
}

/** Old hash links whose page now has a real path: #/pricing, #/support. Null when the address stays as it is. */
export function realPathFor(hash: string, base: string): string | null {
  const m = /^#\/(pricing|support|macro-calculator)\/?$/.exec(hash)
  return m ? `${base}${m[1]}/` : null
}
