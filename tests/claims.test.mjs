// Says-vs-does: every sentence the result page prints is built from the result object, and this test reads it back.
// Also a copy guard: no em-dashes, arrows or glyphs Michroma lacks, and the word "target" stays out of visitor copy.
import { build } from 'esbuild'
import { mkdtempSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(mkdtempSync(path.join(tmpdir(), 'lyfex-claims-')), 'q.mjs')
await build({ stdin: { contents: "export * from './src/quiz/logic'; export * from './src/quiz/format'; export * from './src/content'; export * from './src/quiz/data'", resolveDir: root, loader: 'ts' },
  bundle: true, format: 'esm', outfile: out, logLevel: 'error' })
const Q = await import(pathToFileURL(out).href)

const bad = []
const ok = (name, cond, detail = '') => { if (!cond) bad.push(`${name} ${detail}`) }
const num = (x) => Math.round(x).toLocaleString('en-US')

const base = { ...Q.initial('B'), step: 'result', goal: 'fat', sex: 'Female', age: 34, heightIn: 66, weightLb: 182, act: 'light', goalWeightLb: 170, pace: 0.5 }
const r = Q.result(base, new Date(2026, 11, 11))
ok('result exists', !!r)
ok('headline names the kcal', Q.headline(r, 'imperial').includes(`${num(r.calories)} kcal a day`))
ok('headline names half a pound', Q.headline(r, 'imperial').includes('half a pound'))
ok('usual line delta is tdee minus calories', Q.usualLine(r).includes(`About ${num(r.usual - r.calories)} less than your usual ${num(r.usual)}`), Q.usualLine(r))
const dl = Q.dateLine(r, 'imperial')
ok('date line says 8 lb by week 16', dl.includes(`about ${r.band.reachableLbByWeek16} lb by week 16`) && r.band.reachableLbByWeek16 === 8, dl)
ok('date line says give or take 4 weeks', dl.includes('give or take 4 weeks'), dl)
ok('date line names May', dl.includes('by about May'), dl)
ok('the four example numbers', [r.calories, r.protein, r.carbs, r.fat].join() === '1871,182,146,62', [r.calories, r.protein, r.carbs, r.fat].join())
// 12 lb at 1.5 lb a week is 8 weeks: a dated line, inside the horizon, plus or minus 2 weeks
const fast = Q.result({ ...base, pace: 1.5 }, new Date(2026, 11, 11))
ok('fast pace dated line', /^At 1\.5 lb a week, about [A-Z][a-z]{2} \d+, give or take 2 weeks\.$/.test(Q.dateLine(fast, 'imperial')), Q.dateLine(fast, 'imperial'))
ok('fast pace uses fewer calories', fast.calories < r.calories)
// "Answer six questions": the Lose fat path through a plain card asks exactly six.
ok('six questions on the Lose fat path', Q.flow({ ...Q.initial('B') }).filter((s) => s !== 'result').length === 6)
ok('four questions for Build muscle (card C asks lifted: five)', Q.flow({ ...Q.initial('D') }).filter((s) => s !== 'result').length === 4)
// Question one: five cards, Westin 2026-12-23, the app's words in the app's order.
ok('question one shows exactly the five cards, in order', JSON.stringify(Q.CARDS.map((c) => [c.id, c.t])) === JSON.stringify([
  ['A', "I want to feel better in my own body. I'm tired and I don't know why."],
  ['B', 'I want to lose weight and keep it off.'],
  ['C', 'I want to build muscle I can see.'],
  ['D', 'I want to get stronger.'],
  ['E', 'I want to lose fat and build muscle at the same time.'],
]), JSON.stringify(Q.CARDS.map((c) => c.id)))
ok('card goals', Q.CARDS.map((c) => Q.predicted({ ...Q.initial(c.id) })).join() === 'feel,fat,mus,str,')
ok('card C flips to get stronger at steady 3+ years', Q.predicted({ ...Q.initial('C'), bg: 'long' }) === 'str')
ok('only card C asks the lifting background', Q.CARDS.filter((c) => Q.asksLifted(Q.initial(c.id))).map((c) => c.id).join() === 'C')
ok('retired cards are gone', ['G', 'S', 'L'].every((id) => !Q.CARDS.some((c) => c.id === id)))
// A refused person gets no number.
ok('minor is refused', Q.refusal({ ...base, age: 17 }, false) === 'under_18')
ok('pregnancy flag is refused', Q.refusal({ ...base, pg: true }, true) === 'pregnancy_or_breastfeeding')
ok('no result for a minor', Q.result({ ...base, age: 17 }) === null)
// The slogan is exact, and it is the hero headline, the footer line, the closing line and the app ad card.
ok('slogan is exact', Q.TAGLINE === 'What makes you different?')
ok('hero headline is the slogan', Q.HERO.a + Q.HERO.b === Q.TAGLINE)
ok('no causal or medical claim in the hero', !/\b(causes?|treats?|diagnos\w*)\b/i.test(Object.values(Q.HERO).join(' ')))
const homeSrc = readFileSync(path.join(root, 'src/Home.tsx'), 'utf8')
// Westin 2026-12-29: the top is the slogan and then the quiz itself, no button. The calculator link and the small print sit under the quiz.
const heroTop = homeSrc.slice(homeSrc.indexOf('className="hero-top"'), homeSrc.indexOf('<QuizCard'))
ok('only the headline sits above the quiz', heroTop.includes('<h1') && !/<(button|p|Shot)[ >]/.test(heroTop))
ok('calculator link and small print come after the quiz', homeSrc.indexOf('<QuizCard') < homeSrc.indexOf('Just want the numbers?') && homeSrc.indexOf('<QuizCard') < homeSrc.indexOf('{HERO.small}'))
ok('closing line and patterns screenshot on the home page', homeSrc.includes('{TAGLINE} Find out free.') && homeSrc.includes('<Shot id="patterns" className="hero-shot" />'))
ok('app ad card headline is the slogan, plain line kept', readFileSync(path.join(root, 'src/blog/ads.ts'), 'utf8').includes(`app: { headline: '${Q.TAGLINE}', line: 'Training, food and readiness in one Android app. Free to start.'`))
// The waitlist strings flip with one switch and carry-over stays off.
ok('carry over on, and the page says so', Q.CARRY_OVER_READY === true && /come with you/.test(Q.PHASE.carryOver))
// Westin 2026-12-27: the site talks as if the app is out. One step: the code in the email, no second button.
ok('the site is in the live phase and no visitor line says soon, coming or list', Q.LAUNCH_PHASE === 'open_beta' && ![...Object.values(Q.PHASE).map((v) => typeof v === 'function' ? v('a@b.co') : v), Q.HERO.small].some((t) => /soon|coming to|the list|opens on/i.test(t)))
ok('the done panel says what the code does', /plan code/.test(Q.PHASE.doneLine('a@b.co')) && /confirms your email/.test(Q.PHASE.doneLine('a@b.co')))
ok('store title matches the Play listing', Q.STORE_TITLE === 'LyfeX: Workout & Macro Tracker')
// A live save needs both public settings; without them the page would promise saving and only join the waitlist.
const env = readFileSync(path.join(root, '.env.production'), 'utf8')
ok('save address is set', /^VITE_WEB_QUIZ_SAVE_URL=https:\/\/\S+\/web-quiz-save$/m.test(env))
const viteCfg = readFileSync(path.join(root, 'vite.config.ts'), 'utf8')
ok('the page rules let the bot check load', /script-src 'self' https:\/\/challenges\.cloudflare\.com/.test(viteCfg) && /frame-src https:\/\/challenges\.cloudflare\.com/.test(viteCfg))
// Exactly 24 characters: one extra letter shipped on 2026-12-27 and refused every sign-up.
ok('Turnstile site key is set and 24 characters long', /^VITE_TURNSTILE_SITE_KEY=0x\S{22}$/m.test(env))

// What the page says about saving follows the same readiness flags as what saveQuiz does. Build content twice:
// as shipped (both flags true) and with both off, and read every saving sentence from each.
const flipped = path.join(mkdtempSync(path.join(tmpdir(), 'lyfex-claims-off-')), 'c.mjs')
await build({ stdin: { contents: "export * from './src/content'", resolveDir: root, loader: 'ts' }, bundle: true, format: 'esm', outfile: flipped, logLevel: 'error',
  plugins: [{ name: 'flip', setup(b) { b.onLoad({ filter: /content\.ts$/ }, (a) => ({ loader: 'ts', contents: readFileSync(a.path, 'utf8').replace('CARRY_OVER_READY = true', 'CARRY_OVER_READY = false').replace('EMAIL_NUMBERS_READY = true', 'EMAIL_NUMBERS_READY = false') })) } }] })
const Off = await import(pathToFileURL(flipped).href)
const On = Q
const saysEmailOnly = (t) => /only my email is saved|answers stay in this browser|answers are only in this browser/i.test(t)
const lines = (C) => [C.HERO.small, C.STEPS[0].s, C.PHASE.consent, C.PHASE.browserNote]
ok('before the backend: every line says only the email is saved or the answers stay in the browser', Off.SAVES_ANSWERS === false && lines(Off).every(saysEmailOnly), lines(Off).join(' | '))
ok('before the backend: the consent says only the email is saved', /Only my email is saved/.test(Off.PHASE.consent))
ok('after the backend: no line claims only the email is saved or that answers never leave the browser', On.SAVES_ANSWERS === true && ![On.PHASE.consent, On.PHASE.browserNote].some((t) => /only my email|only in this browser/i.test(t)), [On.PHASE.consent, On.PHASE.browserNote].join(' | '))
ok('after the backend: the line under the quiz and step 1 say the answers stay until saved', /until you save/.test(On.HERO.small) && /until you save/.test(On.STEPS[0].s))
ok('after the backend: the consent names the answers, the numbers and deletion', /my answers and these numbers/.test(On.PHASE.consent) && /delete/.test(On.PHASE.consent))
ok('consent text id is v2 exactly when answers are saved', /wq-consent-2026-12-v2/.test(readFileSync(path.join(root, 'src/quiz/save.ts'), 'utf8')))
ok('plan page never says nothing is saved', !/Nothing is saved/.test(readFileSync(path.join(root, 'src/Plan.tsx'), 'utf8')))

function files(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f)
    return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx|css)$/.test(f) ? [p] : []
  })
}
for (const f of files(path.join(root, 'src'))) {
  const t = readFileSync(f, 'utf8')
  const rel = path.relative(root, f)
  if (/(content\.ts|pages\.ts|quiz\/|calc\/|Home\.tsx|Pricing\.tsx|Plan\.tsx|Info\.tsx|Unsubscribe\.tsx|components\/)/.test(rel) && /\.tsx?$/.test(rel)) ok(`no em dash, arrow or missing glyph in ${rel}`, !/[\u2014\u2013\u2192\u2191\u2193\u2713\u2605\u25cf\u03c3\u2082]/.test(t))
  if (/(content\.ts|pages\.ts|quiz\/|calc\/|Home\.tsx|Pricing\.tsx|Plan\.tsx|Info\.tsx|Unsubscribe\.tsx|components\/)/.test(rel) && /\.tsx?$/.test(rel)) {
    ok(`no "target" in visitor copy in ${rel}`, !/\btargets? (?!=)/i.test(t.replace(/e\.target\.value|target="_blank"/g, '')), (t.match(/.{20}\btargets? .{10}/i) || [''])[0])
    ok(`no exclamation mark in ${rel}`, !/['"`>][^'"`<{}]*\w!['"`<]/.test(t))
  }
}
ok('no bold above 400 in css', !/font-weight:\s*(5|6|7|8|9)\d\d|font-weight:\s*bold/.test(readFileSync(path.join(root, 'src/styles/site.css'), 'utf8')))

console.log(`claims: ${bad.length ? bad.length + ' failed' : 'all passed'}`)
bad.forEach((b) => console.log('FAIL', b))
process.exit(bad.length ? 1 : 0)
