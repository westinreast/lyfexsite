// Safety gates before any calorie number is shown. Ported 1:1 from nutrition/target_gates.py
// (LyfeX repo). The first refusal in REFUSAL_ORDER wins. Tested against the parity vectors
// (gate_rows, web_pace_rows). The caller passes the screening flags; this module never collects them.
import { clampPaceToSafety } from './safety'
import { lbsToKg } from './constants'

export const MIN_ADULT_AGE_YEARS = 18 // verified 2026-10-18 from Hampl 2023 Pediatrics 151(2):e2022060640; 10.1542/peds.2022-060640
export const BMI_UNDERWEIGHT_FLOOR = 18.5 // verified 2026-10-18 from WHO TRS 894 table 1 as restated in Lancet 2004;363:157; 10.1016/S0140-6736(03)15268-3
export const WEB_QUIZ_PACE_MIN_LB_PER_WK = 0.5
export const WEB_QUIZ_PACE_MAX_LB_PER_WK = 1.0

export type RefusalCode =
  | 'under_18' | 'pregnancy_or_breastfeeding' | 'eating_disorder_history'
  | 'bmi_unverifiable' | 'bmi_floor' | 'goal_bmi_floor'

export const REFUSAL_MESSAGES: Record<RefusalCode, string> = {
  under_18: 'LyfeX is for adults 18 and over.',
  pregnancy_or_breastfeeding: 'We do not set calorie targets during pregnancy or breastfeeding. Check with your clinician.',
  eating_disorder_history: 'We do not set calorie targets with an eating-disorder history. Check with your clinician.',
  bmi_unverifiable: 'We need your height and weight before we can set a calorie target.',
  bmi_floor: 'At your height and weight a calorie deficit is not safe. We do not set one.',
  goal_bmi_floor: 'That goal weight is in the underweight range for your height. Pick a higher goal weight.',
}

export interface TargetRefusal {
  code: RefusalCode
  message: string
  detail: Record<string, number>
}

const refuse = (code: RefusalCode, detail: Record<string, number> = {}): TargetRefusal => ({
  code, message: REFUSAL_MESSAGES[code], detail,
})

const TRUE = new Set(['1', 'true', 'yes', 'y', 'on'])
export function flagIsSet(v: unknown): boolean {
  return typeof v === 'string' ? TRUE.has(v.trim().toLowerCase()) : Boolean(v)
}

/** kg/m2 from raw lb and cm; null when either is missing or not positive. */
export function bmi(weightLbs: unknown, heightCm: unknown): number | null {
  const w = Number(weightLbs || 0), h = Number(heightCm || 0)
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null
  return lbsToKg(w) / (h / 100) ** 2
}

export function checkTargetGates(i: {
  age: number | null | undefined
  weightLbs: number
  heightCm: number
  /** requested signed weekly change; negative = deficit */
  rateLbPerWeek: number
  goalWeightLbs?: number | null
  pregnantOrBreastfeeding?: unknown
  eatingDisorderHistory?: unknown
}): TargetRefusal | null {
  if (i.age !== null && i.age !== undefined) {
    const years = Number(i.age)
    // NaN fails >= and is refused: a minor must never slip through a bad cast.
    if (!(years >= MIN_ADULT_AGE_YEARS)) return refuse('under_18', { min_age: MIN_ADULT_AGE_YEARS })
  }
  if (flagIsSet(i.pregnantOrBreastfeeding)) return refuse('pregnancy_or_breastfeeding')
  if (flagIsSet(i.eatingDisorderHistory)) return refuse('eating_disorder_history')
  if (!(Number(i.rateLbPerWeek || 0) < 0)) return null
  const current = bmi(i.weightLbs, i.heightCm)
  if (current === null) return refuse('bmi_unverifiable')
  if (current < BMI_UNDERWEIGHT_FLOOR) return refuse('bmi_floor', { bmi: current, floor: BMI_UNDERWEIGHT_FLOOR })
  if (i.goalWeightLbs !== null && i.goalWeightLbs !== undefined) {
    const goal = bmi(i.goalWeightLbs, i.heightCm)
    if (goal !== null && goal < BMI_UNDERWEIGHT_FLOOR) {
      return refuse('goal_bmi_floor', { bmi: current, goal_bmi: goal, floor: BMI_UNDERWEIGHT_FLOOR })
    }
  }
  return null
}

/** Web-quiz pace: |rate| clamped into [0.5, 1.0] lb/wk, then the safety cap. Returns [signedRate, adjusted]. */
export function webQuizRate(requested: number, bodyweightLb: number): [number, boolean] {
  const req = Number(requested || 0)
  if (req === 0 || !Number.isFinite(req)) return [0, req !== 0]
  const mag = Math.min(WEB_QUIZ_PACE_MAX_LB_PER_WK, Math.max(WEB_QUIZ_PACE_MIN_LB_PER_WK, Math.abs(req)))
  const signed = req < 0 ? -mag : mag
  const capped = clampPaceToSafety(signed, bodyweightLb).cappedLbPerWeek
  return [capped, Math.abs(capped - req) > 1e-9]
}
