// Search basics: page heads, structured data, robots, sitemap, and the two copies of the routing rule.
import { build } from 'esbuild'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFileSync(path.join(root, p), 'utf8')
const out = path.join(mkdtempSync(path.join(tmpdir(), 'lyfex-site-')), 's.mjs')
await build({ stdin: { contents: "export * from './src/route'; export * from './src/pages'", resolveDir: root, loader: 'ts' }, bundle: true, format: 'esm', outfile: out, logLevel: 'error' })
const S = await import(pathToFileURL(out).href)

const bad = []
const ok = (name, cond, detail = '') => { if (!cond) bad.push(`${name} ${detail}`) }

const paths = ['/', '/index.html', '/pricing', '/pricing/', '/support/', '/macro-calculator/', '/saved', '/app/claim', '/app/claim/', '/delete-account', '/oauth', '/nope/deep', '/lyfexsite/', '/lyfexsite/pricing/']
const hashes = ['', '#how', '#quiz', '#/', '#/pricing', '#/plan/delete/0123456789abcdef0123456789abcdef', '#/plan/kept', '#/support', '#/delete-account', '#/unsubscribe/ab', '#/macro-calculator', '#/other']
const boot = read('public/boot.js')
for (const p of paths) for (const h of hashes) for (const page of [...S.PRERENDERED]) {
  const added = []
  vm.runInNewContext(boot, {
    document: { documentElement: { getAttribute: () => page, classList: { add: (c) => added.push(c) } } },
    location: { pathname: p, hash: h }, localStorage: { getItem: () => null },
  })
  ok('boot.js and route.ts agree', added.includes('boot-other') === (S.routeOf(p, h) !== page), `${p} ${h} ${page}`)
}
ok('old links', S.routeOf('/', '#/pricing') === 'pricing' && S.routeOf('/', '#/plan/kept') === 'plan' && S.routeOf('/app/claim', '') === 'claim' && S.routeOf('/saved', '') === 'home' && S.routeOf('/delete-account', '') === 'delete-account')
ok('hash links move to real paths', S.realPathFor('#/pricing', '/') === '/pricing/' && S.realPathFor('#/support', '/x/') === '/x/support/' && S.realPathFor('#/plan/kept', '/') === null && S.realPathFor('#/delete-account', '/') === null)

ok('every page has a title and canonical after hash navigation', ['plan', 'claim', 'unsubscribe', 'home'].every((p) => S.headFor(p).title === S.PAGE_META.home.title && S.headFor(p).canonical === 'https://lyfex.ai/')
  && S.headFor('pricing').canonical === 'https://lyfex.ai/pricing/' && S.headFor('delete-account').title === 'Delete your account | LyfeX')
const metas = S.PRERENDERED.map((p) => S.PAGE_META[p])
ok('titles and descriptions are all different', new Set(metas.map((m) => m.title)).size === 4 && new Set(metas.map((m) => m.description)).size === 4)
for (const p of S.PRERENDERED) {
  const h = S.headTags(p), url = 'https://lyfex.ai' + S.PAGE_META[p].path
  ok('canonical and og', h.includes(`<link rel="canonical" href="${url}" />`) && h.includes('property="og:image" content="https://lyfex.ai/lyfex-share.jpg"'), p)
  ok('copy rules', !/[\u2014\u2013!]|\btargets?\b/i.test(S.PAGE_META[p].title + S.PAGE_META[p].description), p)
}
const ld = JSON.parse(S.headTags('home').match(/ld\+json">(.*)<\/script>/)[1])
ok('structured data', ld['@graph'].map((x) => x['@type']).join() === 'Organization,WebSite,MobileApplication')
ok('free, Android, no ratings', ld['@graph'][2].offers.price === 0 && ld['@graph'][2].operatingSystem === 'ANDROID' && !/aggregateRating|ratingValue|"review/i.test(JSON.stringify(ld)))

ok('robots', /^User-agent: \*\nAllow: \/\n/.test(read('public/robots.txt')) && read('public/robots.txt').includes('Sitemap: https://lyfex.ai/sitemap.xml'))
const locs = [...read('public/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
ok('sitemap', JSON.stringify(locs) === JSON.stringify(['/', '/pricing/', '/support/', '/macro-calculator/', '/privacy/', '/terms'].map((p) => 'https://lyfex.ai' + p)))

const privacy = read('public/privacy/index.html')
ok('privacy covers the calculator email and news list', /macro calculator/i.test(privacy) && /tips and news/.test(privacy) && /unsubscribe/i.test(privacy))
ok('privacy says the plan code confirms the email', /entering the code (there )?confirms your email/.test(privacy))
for (const f of ['src/calc/copy.ts', 'src/calc/Calculator.tsx', 'src/calc/EmailCard.tsx', 'src/Unsubscribe.tsx']) ok('no dashes or missing glyphs', !/[\u2014\u2013\u2192\u2191\u00d7\u2713\u2605]/.test(read(f)), f)

console.log(`site: ${bad.length ? bad.length + ' failed' : 'all passed'}`)
bad.slice(0, 20).forEach((b) => console.log('FAIL', b))
process.exit(bad.length ? 1 : 0)
