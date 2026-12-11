// Site copy and the three switches. Wording set 1 (Speed), picked by Westin on Dec 11, 2026.
import { PLAN_PRICES } from './prices'

/** One switch for the launch phase. It flips every waitlist string and the store button. */
export type LaunchPhase = 'waitlist' | 'open_beta'
export const LAUNCH_PHASE: LaunchPhase = 'waitlist'

/**
 * No line says answers carry into the app until the backend (web_quiz_hold) exists.
 * Stays false in the commit that adds the backend. The main session flips it, with EMAIL_NUMBERS_READY and the
 * WEB_QUIZ_CARRY_OVER secret, after the cloud steps (migration, function deploys, one real test mail) are done.
 */
export const CARRY_OVER_READY = false

/**
 * No line says the numbers are emailed until a sender exists. Stays false until the main session flips it with
 * CARRY_OVER_READY after the cloud steps; saveQuiz keeps using the plain waitlist while either flag is false.
 */
export const EMAIL_NUMBERS_READY = false

export const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.lyfex.lyfex'
export const PRIVACY_URL = 'https://westinreast.github.io/lyfexprivacy/'
export const TERMS_URL = 'https://westinreast.github.io/lyfexprivacy/terms.html'
export const STORE_TITLE = 'LyfeX: Health Coach'
export const TAGLINE = 'Know the next thing.'
export const PURPOSE = 'LyfeX exists so anyone trying to change their body knows the next right step and never has to guess again.'

export const HERO = {
  eyebrow: 'Free. No account to start',
  a: 'Your ', b: 'calories and macros', c: ' in one minute.',
  sub: 'Answer six questions. See your calories, protein, carbs and fat, and about when you could reach your goal.',
  small: 'Your answers stay in this browser. Android app first.',
}

export const SECTIONS = {
  afterEyebrow: 'After the quiz', afterHead: 'Then the app builds your week.',
  afterSub: 'Same goal, same numbers. The app adds the training and the next step.',
  doesEyebrow: 'What the app does', doesHead: 'Three things, one goal.',
  howEyebrow: 'How it works', howHead: 'Six questions. One page of numbers.',
}

export const THREE = [
  { n: 'Plan', t: 'A training week built for your goal, with food and readiness set to match.', img: 'ready' },
  { n: 'Fuel', t: 'Calories and macros re-checked against your weigh-ins every week.', img: 'planday' },
  { n: 'Next', t: 'One thing to do next, and a check on whether it worked.', img: 'onething' },
] as const

export const STEPS = [
  { n: 'Step 1', b: 'Answer', s: 'Six quick questions. Your answers stay in this browser.' },
  { n: 'Step 2', b: 'See your numbers', s: 'Calories, protein, carbs and fat for your goal, and about when you could get there.' },
  { n: 'Step 3', b: 'Open the app', s: 'The app builds your training week, checks the numbers against your weigh-ins and tells you the one next thing.' },
]

/** Prices come from prices.ts only. */
export const TIERS = [
  { word: 'Works', n: 'Free', l: 'A goal, a plan and the one next thing. Every Monday, a verdict.',
    yearly: ['$0', 'Free forever, with ads'], monthly: ['$0', 'Free forever, with ads'],
    // TODO(copy): Coach usage wording is not final (open pick 3).
    coach: 'Base daily allowance', badge: '' },
  { word: 'Adapts', n: 'Pro', l: 'Adds the why behind each verdict, plan rewrites, discoveries, meal plans and no ads.',
    yearly: [`$${PLAN_PRICES.pro.yearly} a year`, `$${PLAN_PRICES.pro.yearlyPerMonth} a month, save $${PLAN_PRICES.pro.save}`],
    monthly: [`$${PLAN_PRICES.pro.monthly} a month`, `or $${PLAN_PRICES.pro.yearly} a year`],
    // TODO(copy): Coach usage wording is not final (open pick 3).
    coach: '3x Coach usage', badge: '' },
  { word: 'Proves', n: 'Elite', l: 'Adds Did it work: a check on whether a change worked or was noise, and your next experiment.',
    yearly: [`$${PLAN_PRICES.elite.yearly} a year`, `$${PLAN_PRICES.elite.yearlyPerMonth} a month, save $${PLAN_PRICES.elite.save}`],
    monthly: [`$${PLAN_PRICES.elite.monthly} a month`, `or $${PLAN_PRICES.elite.yearly} a year`],
    // TODO(copy): Coach usage wording is not final (open pick 3).
    coach: '6x Coach usage', badge: 'FULL PLAN' },
]
// TODO(copy): the Coach usage footnote wording is not final.
export const COACH_NOTE = 'Coach usage: Pro is 3x and Elite is 6x the Free daily allowance. The allowance is counted in dollars of Coach use, not messages.'
export const PLAN_TERMS = 'Yearly plans start with a free month. Monthly plans start with 7 free days. You subscribe in the app, through Google Play. Google Play emails you a reminder before any trial ends. Cancel in Google Play, under Subscriptions.'

export const FAQ = [
  ['Is LyfeX medical?', 'No. LyfeX is not a medical device. It does not diagnose, treat, cure or prevent any condition. Ask a doctor for medical advice.'],
  ['Do I need a wearable?', 'No. A scale and a food log are enough to start. A tracker adds sleep and recovery.'],
  ['Is there an iPhone app?', 'Not yet. Android comes first.'],
  ['What does the Coach see?', 'Your message and a summary of your recent data. They go through LyfeX’s own server to AI providers, including Google, OpenAI and Anthropic. Food photos are read and not stored. Genetic data never leaves your phone.'],
  ['How do I cancel?', 'In Google Play, under Subscriptions.'],
]

const wait = LAUNCH_PHASE === 'waitlist'
/** Every string that differs between the waitlist and the open beta. */
export const PHASE = {
  consent: wait
    ? (EMAIL_NUMBERS_READY
      ? 'Email me my numbers, and once when LyfeX opens on Android. Only my email is saved. My answers stay in this browser.'
      : 'Email me once when LyfeX opens on Android. Only my email is saved. My answers stay in this browser.')
    : (EMAIL_NUMBERS_READY
      ? 'Email me my numbers and the open beta link. Only my email is saved. My answers stay in this browser.'
      : 'Email me the open beta link. Only my email is saved. My answers stay in this browser.'),
  saveTitle: wait
    ? (EMAIL_NUMBERS_READY ? 'Save these numbers and join the list' : 'Join the list')
    : (EMAIL_NUMBERS_READY ? 'Email me these numbers' : 'Get the open beta link'),
  saveButton: EMAIL_NUMBERS_READY ? 'Email me my numbers' : (wait ? 'Join the list' : 'Email me the link'),
  doneEyebrow: wait ? 'On the list' : 'Sent',
  doneTitle: wait ? 'You are on the list.' : 'Check your inbox.',
  doneLine: (email: string) => wait
    ? `${email} is saved. We email you once when LyfeX opens on Android. Your numbers stay on this page.`
    : `${email} is saved. The open beta is on Google Play. Your numbers stay on this page.`,
  /** Shown when the answers are saved but the mail is delayed (the hourly web mail budget is spent). */
  deferredLine: (email: string) => `${email} is saved. The email is delayed. Your numbers stay on this page. When you sign up in the app, it will verify your email the normal way.`,
  doneButton: wait ? 'See the plans' : 'Join the open beta on Google Play',
  doneNote: wait ? `Coming to Google Play: ${STORE_TITLE}. Android first.` : 'Android only for now.',
  footerStore: wait ? `Coming to Google Play: ${STORE_TITLE}. Android first.` : `On Google Play: ${STORE_TITLE}. Android first.`,
  /** Empty until CARRY_OVER_READY. The same wording the plan email carries. */
  carryOver: CARRY_OVER_READY ? 'Use this email in the app and your answers come with you.' : '',
  homeProof: wait ? 'Free to start. Android first. Works with Health Connect.' : 'Free to start. Open beta on Google Play.',
}
