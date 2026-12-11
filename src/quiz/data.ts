// Quiz copy, in the app's own words (lib/l10n/app_en.arb, Dec 11, 2026). The app dropped the feel and barrier screens, so the web has none.
export type GoalId = 'str' | 'mus' | 'feel' | 'fat'
export type Activity = 'sedentary' | 'light' | 'moderate' | 'very'

export interface Card {
  id: string
  t: string
  g: GoalId | 'both' | 'byBg'
  r: string
  why: string
}

export const CARDS: Card[] = [
  { id: 'A', t: "I want to feel better in my own body. I'm tired, lethargic, inactive and I don't know why.", g: 'feel', r: 'About 1 in 6 adults feel this most days. We check your nights first.', why: 'You said tired and you don’t know why. We start with sleep and energy, then training.' },
  { id: 'B', t: "I've lost weight before and it came back. This time I want it to stay off.", g: 'fat', r: 'Slow loss is the kind that stays. We hold half a pound a week and watch your muscle.', why: 'It came back before. This time we lose it slowly and keep your muscle.' },
  { id: 'C', t: 'I want to look and feel strong. I want to see muscle I’ve worked for.', g: 'mus', r: 'Three sessions a week is where muscle starts. We keep fat in check while you build.', why: 'You want to see muscle you have worked for. We put the volume where it shows and keep fat in check.' },
  { id: 'D', t: 'I already train. My numbers stopped moving and I can’t tell why.', g: 'str', r: 'Stalls are sleep, fuel or load. We find which from your logs.', why: 'You train and your numbers stopped. We find out why and get them moving.' },
  { id: 'E', t: 'I want to lose fat and build muscle at the same time.', g: 'both', r: 'Pick one to lead. We guard the other.', why: 'Pick one to lead. We guard the other.' },
  { id: 'G', t: 'I know what to do. I just don’t do it. I need something that keeps me honest.', g: 'byBg', r: 'We ask for one small thing a week and tell you every Monday if it worked.', why: 'You know what to do. We make the next step small and check it every week.' },
  { id: 'S', t: 'I just want to get stronger.', g: 'str', r: '', why: 'You said it plainly. We built around that.' },
  { id: 'L', t: 'I just want to lose weight.', g: 'fat', r: '', why: 'You said it plainly. We built around that.' },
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

