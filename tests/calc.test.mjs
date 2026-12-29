// The calculator page: same numbers as the quiz over a grid, the same refusals, what is remembered, and what the
// email button sends and reports.
import { build } from 'esbuild'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(mkdtempSync(path.join(tmpdir(), 'lyfex-calc-')), 'c.mjs')
await build({
  stdin: { contents: "export * from './src/calc/model'; export * from './src/calc/mail'; export * from './src/quiz/logic'; export * from './src/quiz/data'; export { rangeLine } from './src/quiz/format'; export { firstNumber } from './src/engine'", resolveDir: root, loader: 'ts' },
  bundle: true, format: 'esm', outfile: out, logLevel: 'error', define: { 'import.meta.env': '{}' },
})
const C = await import(pathToFileURL(out).href)

const bad = []
let n = 0
const ok = (name, cond, detail = '') => { n++; if (!cond && bad.length < 40) bad.push(`${name} ${detail}`) }

// ── Parity: walk the quiz's own path (card, goal, numbers, goal weight "not yet", pace, checks) for every row. ──
const QUIZ_GOAL = { lose: 'fat', hold: 'feel', build: 'mus' }
let numbers = 0, refused = 0
for (const sex of ['Female', 'Male'])
  for (const age of [17, 18, 30, 51, 66, 100])
    for (const heightIn of [48, 60, 66, 72, 90, 170 / 2.54])
      for (const weightLb of [80, 99, 130, 160, 199.5, 200, 260, 500, 75 / C.KG_PER_LB])
        for (const act of ['sedentary', 'light', 'moderate', 'very'])
          for (const goal of ['lose', 'hold', 'build']) {
            const base = { units: 'imperial', sex, age, heightIn, weightLb, act, goal, pace: null, pg: false, ed: false }
            const quiz = { ...C.initial('D'), step: 'result', goal: QUIZ_GOAL[goal], sex, age, heightIn, weightLb, act, goalWeightLb: goal === 'lose' ? 'notyet' : null }
            for (const pace of goal === 'lose' ? [null, ...C.paceStops(quiz)] : [null]) {
              const q = { ...quiz, pace }
              const got = C.compute({ ...base, pace })
              const code = C.refusal(q, false) ?? C.refusal(q, true)
              const id = JSON.stringify({ ...base, pace })
              if (code) { refused++; ok('same refusal', got.kind === 'refused' && got.code === code, id); continue }
              const want = C.result(q)
              numbers++
              ok('same numbers as the quiz', got.kind === 'ok' && ['calories', 'protein', 'carbs', 'fat', 'tdee', 'bmr', 'rate'].every((k) => got.r[k] === want[k]), id)
            }
          }
ok('the grid covers both numbers and refusals', numbers > 5000 && refused > 500, `${numbers} ${refused}`)

// ── Gates. ──
const ex = C.EXAMPLE
ok('example has numbers', C.compute(ex).kind === 'ok')
ok('under 18 refused', C.compute({ ...ex, age: 17 }).code === 'under_18')
for (const goal of ['lose', 'hold', 'build']) {
  ok(`pregnancy refused (${goal})`, C.compute({ ...ex, goal, pg: true }).code === 'pregnancy_or_breastfeeding')
  ok(`eating disorder refused (${goal})`, C.compute({ ...ex, goal, ed: true }).code === 'eating_disorder_history')
}
ok('low weight refuses a deficit only', C.compute({ ...ex, weightLb: 100, heightIn: 70 }).code === 'bmi_floor' && C.compute({ ...ex, weightLb: 100, heightIn: 70, goal: 'hold' }).kind === 'ok')
for (const p of [{ age: null }, { age: 9 }, { age: 101 }, { heightIn: null }, { heightIn: 47 }, { heightIn: 91 }, { weightLb: null }, { weightLb: 79 }, { weightLb: 501 }, { weightLb: NaN }])
  ok('out of range shows no number', C.compute({ ...ex, ...p }).kind === 'invalid', JSON.stringify(p))
ok('the calorie floor holds', C.compute({ ...ex, age: 90, heightIn: 58, weightLb: 110, act: 'sedentary' }).r.calories >= 1200)
ok('a stale pace falls back to the recommended one', C.compute({ ...ex, pace: 9 }).pace === C.defaultStop({ ...C.initial(), weightLb: ex.weightLb }))

// ── Every value the metric sliders and the message offer is accepted, and the real limits are unchanged. ──
const withMetric = (cm, kg) => ({ ...ex, goal: 'hold', heightIn: cm / 2.54, weightLb: kg / C.KG_PER_LB })
for (const cm of C.METRIC_LIMITS.cm) for (const kg of C.METRIC_LIMITS.kg) ok('metric ends accepted', C.compute(withMetric(cm, kg)).kind === 'ok', `${cm} ${kg}`)
ok('message names the slider ends', C.rangeLine('metric') === 'age 10 to 100, height 122 to 228 cm and weight 36.5 to 226.5 kg', C.rangeLine('metric'))
for (const p of [{ heightIn: 47.9 }, { heightIn: 90.1 }, { weightLb: 79.9 }, { weightLb: 500.1 }]) ok('real limits not loosened', C.compute({ ...ex, ...p }).kind === 'invalid', JSON.stringify(p))

// ── The server accepts every calorie number the engine can reach (web_quiz_copy.ts CALORIE_RANGE). ──
let lo = Infinity, hi = 0
for (const sex of ['Female', 'Male']) for (const age of [18, 100]) for (const heightIn of [48, 90]) for (const weightLb of [80, 500]) for (const act of ['sedentary', 'very'])
  for (const goal of ['lose_fat', 'build_muscle', 'feel_better']) {
    const r = C.firstNumber({ sex, age, weightLb, heightCm: heightIn * 2.54, activity: act, goal, paceLbPerWeek: goal === 'build_muscle' ? 1 : undefined })
    if (r.ok) { lo = Math.min(lo, r.value.calories); hi = Math.max(hi, r.value.calories) }
  }
ok('engine calories stay inside 1200 to 7000', lo >= 1200 && hi <= 7000 && hi > 6000, `${lo} ${hi}`)

// ── What is still the example. ──
ok('all four named at first', C.stillExample(new Set()) === 'sex, age, height and weight')
ok('one input does not clear it', C.stillExample(new Set(['age'])) === 'sex, height and weight' && C.stillExample(new Set(['sex', 'age', 'goal', 'act'])) === 'height and weight')
ok('cleared only by all four', C.stillExample(new Set(['sex', 'age', 'heightIn'])) === 'weight' && C.stillExample(new Set(C.PERSONAL)) === '')

// ── Remembering. ──
const mem = () => { const m = new Map(); return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) } }
const s = mem()
C.save(s, { ...ex, age: 41, goal: 'build', units: 'metric' })
ok('inputs come back', C.load(s).age === 41 && C.load(s).goal === 'build' && C.load(s).units === 'metric')
ok('health checks are never written', !/pg|ed"/.test(s.m.get(C.STORE_KEY)))
C.save(s, { ...ex, ed: true })
ok('a ticked check forgets everything', C.load(s) === null)
s.setItem(C.STORE_KEY, '{not json')
ok('broken storage is ignored', C.load(s) === null)
s.setItem(C.STORE_KEY, JSON.stringify({ age: '30', act: 'x', goal: 'x', sex: 'x' }))
ok('bad values are not trusted', C.load(s).age === null && C.load(s).act === 'light' && C.load(s).goal === 'lose')

// ── The email button. ──
globalThis.window = { setTimeout, location: { search: '' }, sessionStorage: mem() }
globalThis.document = { createElement: () => ({ remove() {} }) }
const input = { email: ' a@b.co ', numbers: C.numbersOf(C.compute(ex).r), news: false, website: '' }
let sentBody
const reply = (status, body) => { globalThis.fetch = async (_u, o) => { sentBody = JSON.parse(o.body); return new Response(JSON.stringify(body), { status }) } }
const send = (i = input, ms) => C.sendMacros(i, null, 'https://fn.test/web-macro-mail', ms)
reply(200, { ok: true, mail: 'sent' }); ok('sent', (await send()) === 'sent')
ok('only the address and the numbers leave the browser', JSON.stringify(Object.keys(sentBody).sort()) === JSON.stringify(['consent', 'consent_text_version', 'email', 'news', 'numbers', 'source', 'turnstile_token', 'website'])
  && JSON.stringify(Object.keys(sentBody.numbers).sort()) === JSON.stringify(['calories', 'carbs_g', 'fat_g', 'protein_g', 'tdee_kcal']))
ok('no news unless ticked', sentBody.news === false && !('news_consent_text_version' in sentBody))
await send({ ...input, news: true }); ok('ticked news sends its wording id', sentBody.news === true && sentBody.news_consent_text_version === C.NEWS_CONSENT_VERSION)
reply(200, { ok: true, mail: 'deferred' }); ok('delayed', (await send()) === 'delayed')
reply(429, { error: 'rate_limited' }); ok('limited', (await send()) === 'limited')
reply(503, { error: 'unavailable' }); ok('failed on a server error', (await send()) === 'failed')
reply(200, {}); ok('an empty reply is not sent', (await send()) === 'failed')
globalThis.fetch = async () => { throw new Error('offline') }; ok('failed offline', (await send()) === 'failed')
globalThis.fetch = (_u, o) => new Promise((_r, no) => o.signal.addEventListener('abort', () => no(new Error('aborted'))))
ok('never hangs', (await send(input, 50)) === 'failed')

console.log(`calculator: ${n} checks, ${numbers} rows match the quiz, ${refused} rows refused like the quiz, ${bad.length ? bad.length + ' failed' : 'all passed'}`)
bad.forEach((b) => console.log('FAIL', b))
process.exit(bad.length ? 1 : 0)
