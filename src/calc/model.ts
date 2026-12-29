// The calculator's inputs, turned into the quiz's own state. There is no second formula here: the gates and the
// numbers come from quiz/logic.ts (refusal, result), so the same inputs give the same numbers as the quiz.
import { ACT, type Activity } from '../quiz/data.ts'
import { initial, numbersValid, paceStops, refusal, result, signedPace, type QState, type Result, type Units } from '../quiz/logic.ts'
import type { RefusalCode } from '../engine'

export type CalcGoal = 'lose' | 'hold' | 'build'

export interface CalcInput {
  units: Units
  sex: 'Male' | 'Female'
  age: number | null
  heightIn: number | null
  weightLb: number | null
  act: Activity
  goal: CalcGoal
  /** positive lb a week, lose only; null = the recommended pace */
  pace: number | null
  pg: boolean
  ed: boolean
}

/** Shown until something is changed, and marked as an example. */
export const EXAMPLE: CalcInput = {
  units: 'imperial', sex: 'Female', age: 30, heightIn: 66, weightLb: 160, act: 'light', goal: 'lose', pace: null, pg: false, ed: false,
}

/** The four inputs that make the numbers someone's own. Until each has been set, what is left is named. */
export const PERSONAL = ['sex', 'age', 'heightIn', 'weightLb'] as const
export type Personal = (typeof PERSONAL)[number]
const NAMES: Record<Personal, string> = { sex: 'sex', age: 'age', heightIn: 'height', weightLb: 'weight' }

/** "height and weight"; empty when every one is set. */
export function stillExample(set: ReadonlySet<string>): string {
  const left = PERSONAL.filter((k) => !set.has(k)).map((k) => NAMES[k])
  return left.length > 1 ? `${left.slice(0, -1).join(', ')} and ${left[left.length - 1]}` : left.join('')
}

const QUIZ_GOAL = { lose: 'fat', hold: 'feel', build: 'mus' } as const

export function toQuiz(i: CalcInput): QState {
  const q: QState = {
    ...initial(), step: 'result', goal: QUIZ_GOAL[i.goal], units: i.units, sex: i.sex, age: i.age, heightIn: i.heightIn,
    weightLb: i.weightLb, act: i.act, goalWeightLb: i.goal === 'lose' ? 'notyet' : null, pg: i.pg, ed: i.ed,
  }
  // A remembered pace that is no longer one of this weight's stops falls back to the recommended one.
  const stop = i.goal === 'lose' ? paceStops(q).find((s) => Math.abs(s - (i.pace ?? NaN)) < 1e-9) : undefined
  return { ...q, pace: stop ?? null }
}

export type Outcome =
  | { kind: 'invalid' }
  | { kind: 'refused'; code: RefusalCode }
  | { kind: 'ok'; r: Result; stops: number[]; pace: number }

export function compute(i: CalcInput): Outcome {
  const q = toQuiz(i)
  if (!numbersValid(q)) return { kind: 'invalid' }
  // The quiz's order: age and weight gates first, then the two health checks.
  const code = refusal(q, false) ?? refusal(q, true)
  if (code) return { kind: 'refused', code }
  const r = result(q)
  if (!r) return { kind: 'invalid' }
  return { kind: 'ok', r, stops: i.goal === 'lose' ? paceStops(q) : [], pace: Math.abs(signedPace(q)) }
}

export const STORE_KEY = 'lyfex.calc.v1'
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

const numOrNull = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)

export function load(store: Store): CalcInput | null {
  try {
    const o = JSON.parse(store.getItem(STORE_KEY) ?? 'null')
    if (!o || typeof o !== 'object') return null
    return {
      units: o.units === 'metric' ? 'metric' : 'imperial',
      sex: o.sex === 'Male' ? 'Male' : 'Female',
      age: numOrNull(o.age), heightIn: numOrNull(o.heightIn), weightLb: numOrNull(o.weightLb),
      act: ACT.some(([k]) => k === o.act) ? o.act : EXAMPLE.act,
      goal: o.goal === 'hold' || o.goal === 'build' ? o.goal : 'lose',
      pace: numOrNull(o.pace), pg: false, ed: false,
    }
  } catch {
    return null
  }
}

/** The health checks are never written down. While one is ticked nothing is remembered at all, so a later visit
 *  cannot show this person's numbers without the check. */
export function save(store: Store, i: CalcInput): void {
  try {
    if (i.pg || i.ed) return store.removeItem(STORE_KEY)
    const { pg: _pg, ed: _ed, ...rest } = i
    store.setItem(STORE_KEY, JSON.stringify(rest))
  } catch { /* private window or storage off: nothing is remembered */ }
}
