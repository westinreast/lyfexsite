import { checkTargetGates, dateBand, firstKcal, webQuizRate, type DateBand, type RefusalCode } from '../engine'
import { CARDS, type Activity, type GoalId } from './data'

export type Step =
  | 'card' | 'feel' | 'bg' | 'goal' | 'scope' | 'barrier' | 'numbers' | 'stop'
  | 'result' | 'equip' | 'days' | 'save' | 'done'

export interface QState {
  step: Step
  flow: Step[]
  goal: GoalId | null
  card: string | null
  feel: string | null
  bg: string | null
  scope: string | null
  barr: string | null
  sex: 'Male' | 'Female'
  age: string
  ft: string
  inch: string
  wt: string
  act: Activity
  lose: number
  pg: boolean
  ed: boolean
  eq: string | null
  days: number
  email: string
  consent: boolean
  stopT: string
  stopB: string
}

const CARD_FLOW: Step[] = ['card', 'feel', 'bg', 'goal', 'scope', 'barrier', 'numbers', 'result', 'equip', 'days', 'save', 'done']
const GOAL_FLOW: Step[] = ['feel', 'bg', 'scope', 'barrier', 'numbers', 'result', 'equip', 'days', 'save', 'done']

export function initial(mode: 'cards' | 'goal', goal: GoalId | null): QState {
  const flow = mode === 'cards' ? CARD_FLOW : GOAL_FLOW
  return {
    step: flow[0], flow, goal: mode === 'cards' ? null : goal, card: null, feel: null, bg: null, scope: null, barr: null,
    sex: 'Male', age: '', ft: '', inch: '', wt: '', act: 'light', lose: 12, pg: false, ed: false, eq: null, days: 3,
    email: '', consent: false, stopT: '', stopB: '',
  }
}

export const hasScope = (q: QState) => q.goal === 'mus' || q.goal === 'str'
export const live = (q: QState) => q.flow.filter((s) => s !== 'scope' || hasScope(q))

function goalFromBg(bg: string | null): GoalId {
  return bg === 'never' ? 'feel' : bg === 'onoff' ? 'mus' : 'str'
}

export function predicted(q: QState): GoalId | null {
  const c = CARDS.find((x) => x.id === q.card)
  if (!c) return q.goal
  let g = c.g === 'byBg' ? goalFromBg(q.bg) : c.g
  if (c.id === 'C' && q.bg === 'long') g = 'str'
  return g === 'both' ? null : g
}

export function whyLine(q: QState): string {
  const c = CARDS.find((x) => x.id === q.card)
  if (!c) return ''
  if (c.id === 'C' && q.bg === 'long') return 'You have lifted for years. More strength is where the next muscle comes from.'
  return c.why
}

const heightIn = (q: QState) => (+q.ft || 0) * 12 + (+q.inch || 0)
export const bmi = (q: QState) => (heightIn(q) > 0 ? (703 * +q.wt) / (heightIn(q) ** 2) : 0)

const STOPS: Record<RefusalCode, { t: string; b: string }> = {
  under_18: { t: 'LyfeX is for adults 18 and over', b: 'Come back when you turn 18. Until then, a doctor or a parent is the right person to set food and training targets.' },
  pregnancy_or_breastfeeding: { t: 'Talk to a clinician first', b: 'LyfeX does not set calorie targets during pregnancy, nursing or eating disorder recovery. A doctor or dietitian can set them with you. You can come back any time.' },
  eating_disorder_history: { t: 'Talk to a clinician first', b: 'LyfeX does not set calorie targets during pregnancy, nursing or eating disorder recovery. A doctor or dietitian can set them with you. You can come back any time.' },
  bmi_unverifiable: { t: 'Add all four numbers', b: 'Age, weight and height start the plan. Go back and fill them in.' },
  bmi_floor: { t: 'Your weight is already low for your height', b: 'LyfeX does not set a calorie deficit at this weight. Build muscle and Feel better are open to you.' },
  goal_bmi_floor: { t: 'That goal is below a healthy weight', b: 'LyfeX does not plan a loss that ends under a BMI of 18.5. Go back and pick a smaller amount, or choose another goal.' },
}

/** Requested pace for the web path: half a pound a week to lose, none otherwise. */
const WEB_REQUESTED_LB_WK = -0.5

/** Safety gates run before any number is shown (engine/gates.ts, parity-tested). Null means numbers may be shown. */
export function gate(q: QState): { t: string; b: string } | null {
  const age = +q.age, wt = +q.wt
  if (!(age > 0 && wt > 0 && heightIn(q) > 0)) return STOPS.bmi_unverifiable
  const lose = q.goal === 'fat'
  const r = checkTargetGates({
    age, weightLbs: wt, heightCm: heightIn(q) * 2.54,
    rateLbPerWeek: lose ? WEB_REQUESTED_LB_WK : 0,
    goalWeightLbs: lose ? wt - q.lose : null,
    pregnantOrBreastfeeding: q.pg, eatingDisorderHistory: q.ed,
  })
  return r ? STOPS[r.code] : null
}

export interface Result {
  kcal: number
  protein: number
  band?: DateBand
  date?: string
  /** month name, only when the goal is beyond the 16-week horizon */
  allBy?: string
}

export function nextMonday(from = new Date()): Date {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  const add = (8 - d.getDay()) % 7 || 7
  d.setDate(d.getDate() + add)
  return d
}

export function result(q: QState, today = new Date()): Result {
  const wt = +q.wt
  const heightCm = heightIn(q) * 2.54
  const lose = q.goal === 'fat'
  const pace = lose ? Math.abs(webQuizRate(WEB_REQUESTED_LB_WK, wt)[0]) : 0
  const kcal = firstKcal({ sex: q.sex, age: +q.age, weightLb: wt, heightCm, activity: q.act, signedPaceLbWk: lose ? -pace : 0 })
  const out: Result = { kcal, protein: Math.round((wt * 0.45359237 * 1.6) / 5) * 5 }
  if (lose) {
    out.band = dateBand(q.lose, -pace, wt) ?? undefined
    const d = nextMonday(today)
    d.setDate(d.getDate() + (out.band?.weeks ?? 0) * 7)
    out.date = d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
    out.allBy = d.toLocaleDateString('en-US', { month: 'long' })
  }
  return out
}
