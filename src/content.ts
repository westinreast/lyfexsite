// Site copy. Picks from COMPANY-v1 (LyfeX repo, architect/brand/identity-v1): hero P4, tagline T1,
// purpose U1, plan words W1, founder F1, store title D1.
import type { GoalId } from './quiz/data'

export interface HomeGoal { id: GoalId; b: string; h: string; r: string; c?: string; n: string }

export const GOALS: HomeGoal[] = [
  { id: 'str', b: 'Get stronger', h: 'Get stronger.', r: 'Stalls are sleep, fuel or load. We find which from your logs.', n: 'Add one set to bench this week.' },
  { id: 'mus', b: 'Build muscle', h: 'Build muscle.', r: 'Three sessions a week is where muscle starts. We keep fat in check while you build.', n: '140 g of protein on training days.' },
  { id: 'feel', b: 'Feel better', h: 'Feel better.', r: 'About 1 in 6 adults feel tired most days. We check your nights first.', c: 'NHIS 2024: fatigue most days, 16.6% of US adults.', n: 'Same wake time all week, weekends too.' },
  { id: 'fat', b: 'Lose fat', h: 'Lose fat.', r: 'Slow loss is the kind that stays. We hold half a pound a week and watch your muscle.', n: 'Keep two strength sessions while you cut.' },
]

export const TAGLINE = 'Know the next thing.'
export const PURPOSE = 'LyfeX exists so anyone trying to change their body knows the next right step and never has to guess again.'
export const STORE_TITLE = 'LyfeX: Health Coach'

export const STEPS = [
  { b: 'Answer', s: 'A short quiz and your numbers. Health Connect is optional.' },
  { b: 'Get your plan', s: 'Training and food, built to the one goal you picked.' },
  { b: 'Do the next thing', s: 'One change a week. Every Monday, a verdict on whether it worked.' },
]

export const TIERS = [
  { word: 'Works', n: 'Free', l: 'A goal, a plan and the one next thing. Every Monday, a verdict.', p: '$0', pm: 'Free forever, with ads' },
  { word: 'Adapts', n: 'Pro', l: 'Adds the why behind each verdict, plan rewrites, discoveries, meal plans and no ads.', p: '$99.99 a year', pm: '$8.34 a month', save: 'Save $79', alt: 'or $14.99 monthly' },
  { word: 'Proves', n: 'Elite', l: 'Adds Did it work: a check on whether a change worked or was noise, and your next experiment.', p: '$178.99 a year', pm: '$14.92 a month', save: 'Save $180', alt: 'or $29.99 monthly', badge: 'FULL PLAN' },
]

export const FAQ = [
  ['Is LyfeX medical?', 'No. LyfeX is not a medical device. It does not diagnose, treat, cure or prevent any condition. Ask a doctor for medical advice.'],
  ['Do I need a wearable?', 'No. A scale and a food log are enough to start. A tracker adds sleep and recovery.'],
  ['Is there an iPhone app?', 'Not yet. Android comes first.'],
  ['What does the Coach see?', 'Your message and a summary of your recent data. They go through LyfeX’s own server to AI providers, including Google, OpenAI and Anthropic. Food photos are read and not stored. Genetic data never leaves your phone.'],
  ['How do I cancel?', 'In Google Play, under Subscriptions.'],
]
