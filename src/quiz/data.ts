// Quiz copy, in the app's own words (lib/l10n/app_en.arb). Five cards, Westin 2026-12-23; the same words as the app. The app dropped the feel and barrier screens, so the web has none.
export type GoalId = 'str' | 'mus' | 'feel' | 'fat'
export type Activity = 'sedentary' | 'light' | 'moderate' | 'very'

export interface Card {
  id: string
  t: string
  g: GoalId | 'both'
  r: string
  why: string
}

export const CARDS: Card[] = [
  { id: 'A', t: "I want to feel better in my own body. I'm tired and I don't know why.", g: 'feel', r: 'About 1 in 6 adults feel this most days. We check your nights first.', why: 'You said tired and you don’t know why. We start with sleep and energy, then training.' },
  { id: 'B', t: "I want to lose weight and keep it off.", g: 'fat', r: 'Slow loss is the kind that stays. We hold half a pound a week and watch your muscle.', why: 'You said it plainly. We built around that.' },
  { id: 'C', t: 'I want to build muscle I can see.', g: 'mus', r: 'Three sessions a week is where muscle starts. We keep fat in check while you build.', why: 'You want to see muscle you have worked for. We put the volume where it shows and keep fat in check.' },
  { id: 'D', t: 'I want to get stronger.', g: 'str', r: '', why: 'You said it plainly. We built around that.' },
  { id: 'E', t: 'I want to lose fat and build muscle at the same time.', g: 'both', r: 'Pick one to lead. We guard the other.', why: 'Pick one to lead. We guard the other.' },
]

export const LIFTED: [string, string][] = [
  ['Never, or not in years', 'never'],
  ['On and off, under a year in total', 'onoff'],
  ['Steady for 1 to 3 years', 'mid'],
  ['Steady for 3 or more years', 'long'],
]

export const GOAL_NAME: Record<GoalId, string> = { str: 'Get stronger', mus: 'Build muscle', feel: 'Feel better', fat: 'Lose fat' }

export const ACT: [Activity, string][] = [
  ['sedentary', 'Mostly sitting'],
  ['light', 'On my feet some'],
  ['moderate', 'Moving most of the day'],
  ['very', 'Hard physical work'],
]

