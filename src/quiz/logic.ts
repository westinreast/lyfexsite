import {
  checkTargetGates, dateBand, defaultPace, firstNumber, lossPaceStops, recommendedLossStop,
  type DateBand, type FirstNumber, type GoalKey, type RefusalCode,
} from '../engine'
import { CARDS, type Activity, type GoalId } from './data'

export type Step = 'card' | 'bg' | 'goal' | 'numbers' | 'goalweight' | 'pace' | 'checks' | 'result'
export type Units = 'imperial' | 'metric'
export type BodyKind = 'waist' | 'fat'

/** Everything the visitor typed. It lives in memory in this tab until the visitor saves it with an email (quiz/save.ts). */
export interface QState {
  step: Step
  stop: RefusalCode | null
  card: string | null
  bg: string | null
  goal: GoalId | null
  units: Units
  sex: 'Male' | 'Female'
  age: number | null
  heightIn: number | null
  weightLb: number | null
  act: Activity
  bodyKind: BodyKind
  waistIn: number | null
  bodyFatPct: number | null
  /** null until asked; 'notyet' skips the date */
  goalWeightLb: number | 'notyet' | null
  /** positive lb a week, Lose fat only */
  pace: number | null
  pg: boolean
  ed: boolean
}

export const initial = (card: string | null = null): QState => ({
  step: 'card', stop: null, card, bg: null, goal: null, units: 'imperial', sex: 'Female', age: null, heightIn: null,
  weightLb: null, act: 'light', bodyKind: 'waist', waistIn: null, bodyFatPct: null, goalWeightLb: null, pace: null,
  pg: false, ed: false,
})

/** What the metric sliders and the message offer: the whole steps that lie inside the limits below (80 to 500 lb,
 *  48 to 90 in). 36 kg, 227 kg and 229 cm would fall just outside them. */
export const METRIC_LIMITS = { cm: [122, 228], kg: [36.5, 226.5] } as const

/** The ranges the numbers screen accepts. The calculator page uses the same test. */
export const numbersValid = (q: QState) =>
  q.age !== null && q.age >= 10 && q.age <= 100 && q.heightIn !== null && q.heightIn >= 48 && q.heightIn <= 90 &&
  q.weightLb !== null && q.weightLb >= 80 && q.weightLb <= 500

/** The goal the answers point at; null when the card asks the person to lead (card E). */
export function predicted(q: QState): GoalId | null {
  const c = CARDS.find((x) => x.id === q.card)
  if (!c) return null
  const g = c.id === 'C' && q.bg === 'long' ? 'str' : c.g
  return g === 'both' ? null : g
}

/** Lifting history only changes the guess for card C, so only C asks it. */
export const asksLifted = (q: QState): boolean => q.card === 'C'

export function whyLine(q: QState): string {
  const c = CARDS.find((x) => x.id === q.card)
  if (!c) return ''
  if (c.id === 'C' && q.bg === 'long') return 'You have lifted for years. More strength is where the next muscle comes from.'
  return c.why
}

export const goalOf = (q: QState): GoalId | null => q.goal ?? predicted(q)

export function flow(q: QState): Step[] {
  const g = goalOf(q)
  return ['card', ...(asksLifted(q) ? ['bg' as const] : []), 'goal', 'numbers',
    ...(g === 'fat' ? ['goalweight' as const, 'pace' as const] : []), 'checks', 'result']
}

const ENGINE_GOAL: Record<GoalId, GoalKey> = { fat: 'lose_fat', mus: 'build_muscle', str: 'get_stronger', feel: 'feel_better' }

export const KG_PER_LB = 0.45359237
export const heightCm = (q: QState) => (q.heightIn ?? 0) * 2.54

/** Range the typed goal weight may take: 4 to 60 lb below the current weight (the app's range line). */
export const LOSE_MIN_LB = 4
export const LOSE_MAX_LB = 60
export const goalWeightValid = (q: QState): boolean => {
  if (q.goalWeightLb === 'notyet') return true
  if (q.weightLb === null || q.goalWeightLb === null) return false
  const d = q.weightLb - q.goalWeightLb
  return d >= LOSE_MIN_LB - 1e-9 && d <= LOSE_MAX_LB + 1e-9
}

export const paceStops = (q: QState): number[] => lossPaceStops(q.weightLb ?? 0)
export const defaultStop = (q: QState): number => recommendedLossStop(q.weightLb ?? 0)
const chosenPace = (q: QState): number => q.pace ?? defaultStop(q)

/** Signed weekly change the engine prices: Lose fat uses the chosen stop, Build muscle gains half a pound, the rest hold. */
export function signedPace(q: QState): number {
  const g = goalOf(q)
  if (g === 'fat') return -chosenPace(q)
  return defaultPace(g ? ENGINE_GOAL[g] : 'feel_better')
}

function input(q: QState, withFlags: boolean, pace = signedPace(q)) {
  const g = goalOf(q) ?? 'feel'
  return {
    sex: q.sex, age: q.age ?? 0, weightLb: q.weightLb ?? 0, heightCm: heightCm(q), activity: q.act,
    goal: ENGINE_GOAL[g], paceLbPerWeek: pace,
    goalWeightLb: g === 'fat' && typeof q.goalWeightLb === 'number' ? q.goalWeightLb : null,
    pregnantOrBreastfeeding: withFlags && q.pg, eatingDisorderHistory: withFlags && q.ed,
  }
}

/** The first gate that refuses, before any number shows. Without flags until the last step. */
export function refusal(q: QState, withFlags: boolean): RefusalCode | null {
  const i = input(q, withFlags)
  const r = checkTargetGates({
    age: i.age, weightLbs: i.weightLb, heightCm: i.heightCm, rateLbPerWeek: i.paceLbPerWeek,
    goalWeightLbs: i.goalWeightLb, pregnantOrBreastfeeding: i.pregnantOrBreastfeeding, eatingDisorderHistory: i.eatingDisorderHistory,
  })
  return r ? r.code : null
}

/** Calories at a given Lose fat stop, for the pace screen. Null when the engine refuses. */
export function caloriesAtStop(q: QState, stop: number): { kcal: number; tdee: number } | null {
  const r = firstNumber(input(q, false, -stop))
  return r.ok ? { kcal: r.value.calories, tdee: r.value.tdee } : null
}

export type Direction = 'lose' | 'gain' | 'hold'

export interface Result extends FirstNumber {
  goal: GoalId
  direction: Direction
  usual: number
  /** only Lose fat with a goal weight */
  band?: DateBand
  /** month and day of the whole amount, only when it is inside the 16 week horizon */
  date?: string
  /** month name of the whole amount */
  month?: string
  loseLb?: number
}

/** Monday on or after tomorrow: the plan starts then (same rule the site has always used). */
export function nextMonday(from = new Date()): Date {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7))
  return d
}

export function result(q: QState, today = new Date()): Result | null {
  const g = goalOf(q)
  if (!g) return null
  const r = firstNumber(input(q, true))
  if (!r.ok) return null
  const v = r.value
  const out: Result = { ...v, goal: g, usual: v.tdee, direction: v.rate < 0 ? 'lose' : v.rate > 0 ? 'gain' : 'hold' }
  if (g === 'fat' && typeof q.goalWeightLb === 'number' && q.weightLb !== null) {
    out.loseLb = Math.round((q.weightLb - q.goalWeightLb) * 10) / 10
    const band = dateBand(q.weightLb - q.goalWeightLb, v.rate, q.weightLb)
    if (band) {
      out.band = band
      const d = nextMonday(today)
      d.setDate(d.getDate() + band.weeks * 7)
      out.date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      out.month = d.toLocaleDateString('en-US', { month: 'long' })
    }
  }
  return out
}
