// The first number: calories, protein, carbs and fat for a quiz draft. Ported 1:1 from the Python owner
// (LyfeX repo, main at c99ee6385 and after):
//   onboarding/first_number.py            (draft to number, gates first)
//   onboarding/nutrition.py               (compute_nutrition_targets: TDEE, pace delta, bounds)
//   nutrition/pace.py                     (pace_to_kcal_delta, kcal_bounds, loss pace stops)
//   fueling/protein_targets.py            (the protein rule, dosing mass)
//   nutrition/nutrition_domain.py         (_macros_from_calories, _carb_floor_applies)
// Held to architect/launch/web-parity/vectors.json by tests/parity.test.mjs. No logic here the vectors do not cover.
import { KG_PER_LB, isFemale, lbsToKg, minSafeCalories, pyRound, type Sex } from './constants'
import { checkTargetGates, type TargetRefusal } from './gates'
import { mifflinBmrKcal, activityMultiplier } from './mifflin'
import { clampPaceToSafety, safetyMaxPace } from './safety'

export type GoalKey = 'lose_fat' | 'build_muscle' | 'get_stronger' | 'feel_better'
export type TrainingType = 'general' | 'hypertrophy' | 'strength' | 'powerlifting'

const KCAL_PER_LB_BODY_MASS = 3500.0
const K_PROTEIN = 4.0, K_CARB = 4.0, K_FAT = 9.0 // Atwater 4/4/9

const PROTEIN_TABLE = {
  sedentary: 1.0, active_general: 1.4, strength: 1.8, hypertrophy: 1.8, powerlifting: 2.0,
  cutting: 2.2, older_adult_minimum: 1.2,
} as const
const PROTEIN_FLOOR = 1.6 // Morton 2018
const PROTEIN_CEILING = 2.2 // Morton 2018
const ADJUSTED_BW_BMI_GATE = 30.0
const IBW_DEVINE: [number, number, number] = [50.0, 45.5, 2.3]
const ADJUSTED_BW_FACTOR = 0.4
const OLDER_TRAINEE_AGE = 50
const OLDER_TRAINEE_FLOOR = 1.6
const FAT_RATIO: Record<string, number> = { lose: 0.30, maintain: 0.27, gain: 0.25, recomp: 0.28 }

export function heightCmFromFtIn(ft: number, inch: number): number {
  const f = Math.max(0, ft)
  const i = Math.max(0, Math.min(11.99, inch))
  return Math.max(50.0, Math.min(250.0, (f * 12.0 + i) * 2.54))
}

/** nutrition/pace.py pace_to_kcal_delta: daily kcal for a weekly rate, rounded to a whole number. */
export function paceToKcalDelta(lbPerWeek: number): number {
  return pyRound((lbPerWeek || 0) * KCAL_PER_LB_BODY_MASS / 7.0)
}

/** nutrition/pace.py kcal_bounds: [floor, ceiling]. */
export function kcalBounds(sex: string, tdee: number, weightLb: number): [number, number] {
  const floor = minSafeCalories(sex)
  const gainCap = safetyMaxPace(weightLb, 'gain')
  const ceiling = pyRound(Math.max(0, tdee || 0) + paceToKcalDelta(gainCap))
  return [floor, Math.max(floor, ceiling)]
}

/** nutrition/pace.py loss_pace_stops: 0.5, 1.0, 1.5 below the 1 percent cap, then the cap itself. */
export function lossPaceStops(weightLb: number): number[] {
  const top = safetyMaxPace(weightLb, 'lose')
  return [0.5, 1.0, 1.5].filter((s) => s < top - 1e-9).concat([top])
}

/** nutrition/pace.py recommended_loss_stop: 1.0 at 200 lb or more, else 0.5, never above the top stop. */
export function recommendedLossStop(weightLb: number): number {
  const stops = lossPaceStops(weightLb)
  return Math.min(weightLb >= 200 ? 1.0 : 0.5, stops[stops.length - 1])
}

export type StopNote = 'easiest' | 'steady' | 'harder' | 'strongest'
/** nutrition/pace.py loss_stop_note: which warning a stop carries. */
export function lossStopNote(rate: number, weightLb: number): StopNote {
  const stops = lossPaceStops(weightLb)
  if (Math.abs(rate - stops[stops.length - 1]) < 1e-9 && rate > recommendedLossStop(weightLb)) return 'strongest'
  if (rate >= 1.5) return 'harder'
  if (rate >= 1.0) return 'steady'
  return 'easiest'
}

type GoalKind = 'lose' | 'maintain' | 'gain'

/** fueling/protein_targets.py personalized_protein_g_per_kg. */
export function proteinGPerKg(o: { goalKind: GoalKind; training: TrainingType; age: number; activity: string }): number {
  const intent = o.training
  const deficit = o.goalKind === 'lose'
  let base: number = deficit ? PROTEIN_TABLE.cutting : intent === 'general' ? PROTEIN_TABLE.active_general : PROTEIN_TABLE[intent]
  if (o.age >= 65) base = Math.max(base, PROTEIN_TABLE.older_adult_minimum)
  if (o.age > OLDER_TRAINEE_AGE && intent !== 'general') base = Math.max(base, OLDER_TRAINEE_FLOOR)
  const act = o.activity.toLowerCase()
  if ((act === 'sedentary' || act === 'none') && !deficit && intent === 'general') base = PROTEIN_TABLE.sedentary
  if (o.goalKind === 'gain' || o.goalKind === 'lose') base = Math.max(base, PROTEIN_FLOOR)
  return pyRound(Math.min(base, PROTEIN_CEILING) * 10) / 10
}

/** fueling/protein_targets.py protein_dosing_mass_kg: total mass, or adjusted body weight at BMI 30 or more. */
export function proteinDosingMassKg(sex: string, heightCm: number, bodyMassKg: number): number {
  const kg = Math.max(0, bodyMassKg || 0)
  const ok = heightCm >= 100 && heightCm <= 250
  if (!ok || kg <= 0) return kg
  const hm = heightCm / 100
  if (kg / (hm * hm) < ADJUSTED_BW_BMI_GATE) return kg
  const [male, female, perIn] = IBW_DEVINE
  const ibw = (isFemale(sex) ? female : male) + perIn * Math.max(0, heightCm / 2.54 - 60)
  if (ibw >= kg) return kg
  return ibw + ADJUSTED_BW_FACTOR * (kg - ibw)
}

export interface MacroInput {
  weightLb: number
  calories: number
  goalKind: GoalKind
  sex: string
  age: number
  heightCm: number
  activity: string
  training: TrainingType
}

/** nutrition/nutrition_domain.py _macros_from_calories: [protein, carbs, fat] in whole grams. */
export function macrosFromCalories(m: MacroInput): [number, number, number] {
  const wlbs = Math.max(80.0, Math.min(500.0, m.weightLb))
  const wkg = wlbs * KG_PER_LB
  const dose = proteinDosingMassKg(m.sex, m.heightCm, wkg)
  const perKg = proteinGPerKg({ goalKind: m.goalKind, training: m.training, age: m.age, activity: m.activity })
  const protein = pyRound(perKg * dose)

  const proteinKcal = protein * K_PROTEIN
  let fat = (m.calories * (FAT_RATIO[m.goalKind] ?? 0.27)) / K_FAT
  const carbs = Math.max(0, m.calories - proteinKcal - fat * K_FAT) / K_CARB
  const fatFloor = 0.5 * dose
  const carbFloor = 3.0 * dose
  if (fat < fatFloor) {
    fat = fatFloor
  } else if (carbs < carbFloor && carbFloorApplies(m.goalKind, m.training, m.activity)) {
    fat = Math.max(fatFloor, fat - ((carbFloor - carbs) * K_CARB) / K_FAT)
  }
  const fatG = pyRound(fat)
  const carbG = Math.max(0, pyRound(Math.max(0, m.calories - proteinKcal - fatG * K_FAT) / K_CARB))
  return [protein, carbG, fatG]
}

/** _carb_floor_applies: on a cut the 3 g/kg carb floor binds only for hard training. */
function carbFloorApplies(goalKind: GoalKind, training: TrainingType, activity: string): boolean {
  if (goalKind !== 'lose') return true
  if (training !== 'general') return true
  return activity.trim().toLowerCase() === 'very'
}

/** The training type the vectors (parity README decision 7) pair with each goal. */
export const GOAL_TRAINING: Record<GoalKey, TrainingType> = {
  lose_fat: 'general', build_muscle: 'hypertrophy', get_stronger: 'strength', feel_better: 'general',
}

export interface FirstNumberInput {
  sex: Sex
  age: number
  weightLb: number
  heightCm: number
  activity: string
  goal: GoalKey
  /** signed weekly change in lb, loss negative. Omit for the goal's default (build muscle +0.5, others 0). */
  paceLbPerWeek?: number
  goalWeightLb?: number | null
  pregnantOrBreastfeeding?: boolean
  eatingDisorderHistory?: boolean
  training?: TrainingType
}

export interface FirstNumber {
  calories: number
  protein: number
  carbs: number
  fat: number
  tdee: number
  bmr: number
  /** the pace after the safety cap, signed lb a week */
  rate: number
  capped: boolean
}

export type FirstNumberResult = { ok: true; value: FirstNumber } | { ok: false; refusal: TargetRefusal }

export const defaultPace = (goal: GoalKey): number => (goal === 'build_muscle' ? 0.5 : 0)

/** Gates, then onboarding/nutrition.py compute_nutrition_targets. Never returns a number for a refused person. */
export function firstNumber(i: FirstNumberInput): FirstNumberResult {
  const requested = i.paceLbPerWeek ?? defaultPace(i.goal)
  const refusal = checkTargetGates({
    age: i.age, weightLbs: i.weightLb, heightCm: i.heightCm, rateLbPerWeek: requested,
    goalWeightLbs: i.goalWeightLb ?? null,
    pregnantOrBreastfeeding: i.pregnantOrBreastfeeding ?? false,
    eatingDisorderHistory: i.eatingDisorderHistory ?? false,
  })
  if (refusal) return { ok: false, refusal }

  const age = Math.trunc(i.age)
  const bmr = mifflinBmrKcal({ sex: i.sex, age, weightKg: lbsToKg(i.weightLb), heightCm: i.heightCm })
  const tdee = bmr * activityMultiplier(i.activity)
  const c = clampPaceToSafety(requested, i.weightLb)
  const [floor, ceiling] = kcalBounds(i.sex, tdee, i.weightLb)
  const calories = Math.max(floor, Math.min(ceiling, pyRound(tdee + paceToKcalDelta(c.cappedLbPerWeek))))

  const goalKind: GoalKind =
    requested < 0 ? 'lose' : requested > 0 ? 'gain' : i.goal === 'lose_fat' ? 'lose' : i.goal === 'build_muscle' ? 'gain' : 'maintain'
  const [protein, carbs, fat] = macrosFromCalories({
    weightLb: i.weightLb, calories, goalKind, sex: i.sex, age, heightCm: i.heightCm,
    activity: i.activity, training: i.training ?? GOAL_TRAINING[i.goal],
  })
  return {
    ok: true,
    value: { calories, protein, carbs, fat, tdee: pyRound(tdee), bmr: pyRound(bmr), rate: c.cappedLbPerWeek, capped: c.isCapped },
  }
}
