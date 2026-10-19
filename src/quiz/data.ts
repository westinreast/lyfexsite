// Quiz copy. Copy of record: onboarding-data-map-v1 6.1 to 6.3 (LyfeX repo, architect/ui).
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

export const FEEL: [string, string, string][] = [
  ['Wired', 'Wired most days often traces back to sleep and caffeine timing. We watch both from week one.', ''],
  ['Fine', 'Good. We keep your nights steady and put the effort into your goal.', ''],
  ['Tired', 'About 1 in 6 adults feel this most days. For most of them the first fix is sleep timing, not willpower. We check your nights first.', 'NHIS 2024: fatigue most days, 16.6% of US adults.'],
  ['Flat', 'Flat most days is often sleep, food or too little movement. We check your nights first, then your days.', ''],
]

export const BG: [string, string][] = [
  ['Never, or not in years', 'never'],
  ['On and off, under a year in total', 'onoff'],
  ['Steady for 1 to 3 years', 'mid'],
  ['Steady for 3 or more years', 'long'],
]

export const GOAL_NAME: Record<GoalId, string> = { str: 'Get stronger', mus: 'Build muscle', feel: 'Feel better', fat: 'Lose fat' }

export const BARR: [string, string][] = [
  ['No time', 'Two short sessions a week is enough to start. We build around 40 minutes.'],
  ['Ran out of steam', 'Energy comes back first. We fix your nights before anything else, and week one stays light.'],
  ['Did not see results', 'We check in 14 days with your numbers. If the trend has not moved, we change the plan.'],
  ['Life got in the way', 'Weeks bend. Miss a day and the week carries it. Nothing resets.'],
  ['Always hungry', 'No food is off the list. More protein per meal, and a slower pace if you are cutting.'],
  ['Something hurt', 'Tell us what hurts and we work around it. Every lift has a swap.'],
  ['First real try', 'Everyone starts here. One small thing a week, and we tell you if it worked.'],
]

export const ACT: [Activity, string][] = [
  ['sedentary', 'Mostly sitting'],
  ['light', 'On my feet some'],
  ['moderate', 'On my feet most of the day'],
  ['very', 'Physical work'],
]

export const EQ = ['Full gym', 'Home with weights', 'Bodyweight']
