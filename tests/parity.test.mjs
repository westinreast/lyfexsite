// Plain node test (no framework): holds the TypeScript engine to the Python golden vectors.
// Run: npm test. Bundles src/engine with esbuild (shipped with vite), then compares every vector row.
import { build } from 'esbuild'
import { readFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(mkdtempSync(path.join(tmpdir(), 'lyfex-engine-')), 'engine.mjs')
await build({ entryPoints: [path.join(root, 'src/engine/index.ts')], bundle: true, format: 'esm', outfile: out, logLevel: 'error' })
const E = await import(pathToFileURL(out).href)
const V = JSON.parse(readFileSync(path.join(root, 'tests/fixtures/vectors.json'), 'utf8'))

const bad = []
let n = 0
const eq = (id, field, ts, py) => {
  n++
  const same = ts === py || (typeof ts === 'number' && typeof py === 'number' && Math.abs(ts - py) <= 1e-9)
  if (!same) bad.push({ id, field, ts, py })
}

for (const r of V.rows) {
  const i = r.inputs, o = r.outputs
  const cm = i.height_cm_given ?? E.heightCmFromFtIn(i.height_ft, i.height_in)
  eq(r.id, 'height_cm', cm, o.height_cm)
  const res = E.firstNumber({
    sex: i.sex, age: i.age, weightLb: i.weight_lb, heightCm: cm, activity: i.activity, goal: i.goal,
    paceLbPerWeek: i.signed_pace_lb_per_week, goalWeightLb: i.goal_weight_lb ?? null,
  })
  eq(r.id, 'numbers_allowed', res.ok, o.numbers_allowed)
  eq(r.id, 'gate_refusal', res.ok ? null : res.refusal.code, o.gate_refusal)
  if (!res.ok || !o.numbers_allowed) continue
  const v = res.value
  eq(r.id, 'bmr_kcal', v.bmr, o.bmr_kcal)
  eq(r.id, 'tdee_kcal', v.tdee, o.tdee_kcal)
  eq(r.id, 'daily_calorie_goal', v.calories, o.daily_calorie_goal)
  eq(r.id, 'daily_protein_g', v.protein, o.daily_protein_g)
  eq(r.id, 'daily_carbs_g', v.carbs, o.daily_carbs_g)
  eq(r.id, 'daily_fat_g', v.fat, o.daily_fat_g)
  eq(r.id, 'clamped_lb_per_week', v.rate, i.signed_pace_lb_per_week === 0 ? 0 : o.clamped_lb_per_week)
  if (i.signed_pace_lb_per_week !== 0) {
    const c = E.clampPaceToSafety(i.signed_pace_lb_per_week, i.weight_lb)
    eq(r.id, 'cap_lb_per_week', c.capLbPerWeek, o.cap_lb_per_week)
    eq(r.id, 'is_capped', c.isCapped, o.is_capped)
  }
  if (o.date_band) {
    const b = E.dateBand(i.remaining_lb, i.signed_pace_lb_per_week, i.weight_lb)
    eq(r.id, 'band_weeks', b?.weeks, o.date_band.weeks)
    eq(r.id, 'band_half', b?.bandHalfWidthWeeks, o.date_band.band_half_width_weeks)
    eq(r.id, 'band_horizon', b?.horizonExceeded, o.date_band.horizon_exceeds_16_weeks)
    eq(r.id, 'band_reachable', b?.reachableLbByWeek16 ?? null, o.date_band.reachable_lb_by_week_16_floor)
  }
}
for (const g of V.gate_rows) {
  const r = E.checkTargetGates({
    age: g.inputs.age, weightLbs: g.inputs.weight_lbs, heightCm: g.inputs.height_cm, rateLbPerWeek: g.inputs.rate_lb_per_week,
    goalWeightLbs: g.inputs.goal_weight_lbs ?? null, pregnantOrBreastfeeding: g.inputs.pregnant_or_breastfeeding ?? false,
    eatingDisorderHistory: g.inputs.eating_disorder_history ?? false,
  })
  eq(g.id, 'gate', r?.code ?? null, g.outputs.refusal)
}
for (const d of V.date_band_rows) {
  const r = E.dateBand(d.inputs.remaining_lb, d.inputs.signed_pace_lb_per_week, d.inputs.weight_lb)
  if (d.outputs === null) { eq(d.id, 'band_null', r, null); continue }
  eq(d.id, 'weeks', r?.weeks, d.outputs.weeks)
  eq(d.id, 'half', r?.bandHalfWidthWeeks, d.outputs.band_half_width_weeks)
  eq(d.id, 'horizon', r?.horizonExceeded, d.outputs.horizon_exceeds_16_weeks)
  eq(d.id, 'reach', r?.reachableLbByWeek16 ?? null, d.outputs.reachable_lb_by_week_16_floor)
}
for (const w of V.web_pace_rows) {
  const r = E.webQuizRate(w.inputs.requested_lb_per_week, w.inputs.weight_lb)
  eq(w.id, 'web_rate', r[0], w.outputs.rate_lb_per_week)
  eq(w.id, 'web_adjusted', r[1], w.outputs.adjusted)
}

// The example person from the boards (the Python owner gives 1871 / 182 / 146 / 62 at 0.5 lb a week).
const ex = E.firstNumber({ sex: 'Female', age: 34, weightLb: 182, heightCm: E.heightCmFromFtIn(5, 6), activity: 'light', goal: 'lose_fat', paceLbPerWeek: -0.5, goalWeightLb: 170 })
eq('EX', 'ok', ex.ok, true)
if (ex.ok) {
  eq('EX', 'kcal', ex.value.calories, 1871); eq('EX', 'protein', ex.value.protein, 182)
  eq('EX', 'carbs', ex.value.carbs, 146); eq('EX', 'fat', ex.value.fat, 62)
}
// Pace stops follow the app: 0.5, 1.0, 1.5 below the 1 percent cap, then the cap.
eq('STOPS', '182', JSON.stringify(E.lossPaceStops(182)), JSON.stringify([0.5, 1.0, 1.5, 1.8]))
eq('STOPS', '140', JSON.stringify(E.lossPaceStops(140)), JSON.stringify([0.5, 1.0, 1.4]))

console.log(`engine parity: ${n} comparisons, ${bad.length} differ (vectors commit ${V.meta.commit.slice(0, 9)})`)
for (const b of bad.slice(0, 40)) console.log(JSON.stringify(b))
process.exit(bad.length ? 1 : 0)
