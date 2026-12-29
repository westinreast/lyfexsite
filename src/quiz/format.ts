import { KG_PER_LB, METRIC_LIMITS, type Direction, type Result, type Units } from './logic'

export const num = (x: number): string => Math.round(x).toLocaleString('en-US')
const trim = (x: number, d: number): string => String(Number(x.toFixed(d)))

export const fmtHeight = (inches: number, u: Units): string =>
  u === 'metric' ? `${Math.round(inches * 2.54)} cm` : `${Math.floor(Math.round(inches) / 12)}' ${Math.round(inches) % 12}"`

export const fmtWeight = (lb: number, u: Units): string =>
  u === 'metric' ? `${trim(lb * KG_PER_LB, 1)} kg` : `${trim(lb, 1)} lb`

/** "age 10 to 100, height ... and weight ...": the ranges in the visitor's units, all of them accepted. */
export const rangeLine = (u: Units): string => u === 'metric'
  ? `age 10 to 100, height ${METRIC_LIMITS.cm[0]} to ${METRIC_LIMITS.cm[1]} cm and weight ${METRIC_LIMITS.kg[0]} to ${METRIC_LIMITS.kg[1]} kg`
  : `age 10 to 100, height ${fmtHeight(48, u)} to ${fmtHeight(90, u)} and weight ${fmtWeight(80, u)} to ${fmtWeight(500, u)}`

export const weightUnit = (u: Units) => (u === 'metric' ? 'kg' : 'lb')

/** A weekly rate as the app prints it: "0.5 lb a week" or "0.23 kg a week". */
export const fmtRate = (lb: number, u: Units): string =>
  u === 'metric' ? `${trim(lb * KG_PER_LB, 2)} kg a week` : `${trim(lb, 1)} lb a week`

const WORDS: Record<string, string> = { '0.5': 'half a pound', '1': 'a pound', '1.5': 'a pound and a half', '2': 'two pounds' }
export const ratePhrase = (lb: number, u: Units): string =>
  u === 'metric' ? `about ${trim(lb * KG_PER_LB, 2)} kg` : `about ${WORDS[trim(lb, 1)] ?? `${trim(lb, 1)} pounds`}`

export const DIRECTION_LINE: Record<Direction, string> = {
  lose: 'A steady deficit, muscle guarded.',
  gain: 'A small surplus, fat guarded.',
  hold: 'Enough to hold your weight steady.',
}

/** The headline, built from the result object so the sentence cannot drift from the numbers. */
export function headline(r: Result, u: Units): string {
  if (r.direction === 'lose') return `At ${num(r.calories)} kcal a day, the math says ${ratePhrase(-r.rate, u)} a week.`
  return `At ${num(r.calories)} kcal a day.`
}

/** "About 250 less than your usual 2,121." Only when the number differs from the usual by 10 kcal or more. */
export function usualLine(r: Result): string {
  const d = r.usual - r.calories
  if (Math.abs(d) < 10) return `That is about your usual ${num(r.usual)}.`
  return `About ${num(Math.abs(d))} ${d > 0 ? 'less' : 'more'} than your usual ${num(r.usual)}.`
}

/** The date line for Lose fat. Month first. Empty when no goal weight was given. */
export function dateLine(r: Result, u: Units): string {
  const b = r.band
  if (!b || !r.loseLb) return ''
  const lead = `At ${fmtRate(b.clampedRateLbPerWeek, u)}`
  const all = u === 'metric' ? `${trim(r.loseLb * KG_PER_LB, 1)} kg` : `${trim(r.loseLb, 1)} lb`
  const half = `give or take ${b.bandHalfWidthWeeks} weeks`
  if (b.horizonExceeded && b.reachableLbByWeek16 !== null) {
    const got = u === 'metric' ? `${trim(b.reachableLbByWeek16 * KG_PER_LB, 1)} kg` : `${b.reachableLbByWeek16} lb`
    return `${lead}, about ${got} by week 16, ${half}. All ${all} by about ${r.month}.`
  }
  return `${lead}, about ${r.date}, ${half}.`
}
