import { joinWaitlist, signupSource } from '../lib/waitlist'
import { LAUNCH_PHASE, SAVES_ANSWERS, type LaunchPhase } from '../content'
import { dateLine } from './format'
import { signedPace, type QState, type Result } from './logic'

/** The result of saving: the plan mail went out, the answers are kept but the mail is delayed, too many tries for now, or nothing was saved. */
export type SaveState = 'sent' | 'deferred' | 'limited' | 'failed'

/** The consent wording id the backend accepts (web-quiz-v1 section 4.4). A new wording is a new id. */
export const CONSENT_TEXT_VERSION = 'wq-consent-2026-12-v2'

/**
 * Where web-quiz-save lives, for example https://<project>.supabase.co/functions/v1/web-quiz-save.
 * Empty until the main session deploys the function and sets VITE_WEB_QUIZ_SAVE_URL; with it empty (or the
 * flags in content.ts false) the quiz sends only the email to the waitlist, exactly as before.
 */
const SAVE_URL: string = import.meta.env.VITE_WEB_QUIZ_SAVE_URL ?? ''
const TURNSTILE_KEY: string = import.meta.env.VITE_TURNSTILE_SITE_KEY ?? ''

const LIFTING: Record<string, string> = { never: 'never', onoff: 'on_off', mid: 'steady_1_3', long: 'steady_3_plus' }
const GOAL: Record<string, string> = { fat: 'lose_fat', mus: 'build_muscle', str: 'get_stronger', feel: 'feel_better' }

/** The answers the backend allowlists (schema 2). Never the pregnancy or eating-disorder checks: a refused visitor is not saved. */
export function answersOf(q: QState): Record<string, string | number> {
  const a: Record<string, string | number> = {
    card: q.card ?? 'D', sex: q.sex === 'Male' ? 'male' : 'female', age: q.age ?? 0,
    height_cm: Math.round((q.heightIn ?? 0) * 2.54 * 10) / 10, weight_lbs: q.weightLb ?? 0, activity_level: q.act,
    goal: GOAL[q.goal ?? ''] ?? 'feel_better',
  }
  if (q.bg && LIFTING[q.bg]) a.lifting = LIFTING[q.bg]
  if (a.goal === 'lose_fat') {
    if (typeof q.goalWeightLb === 'number') a.goal_weight_lbs = q.goalWeightLb
    const p = Math.abs(signedPace(q))
    if (p > 0) a.pace_lb_per_week = Math.round(p * 100) / 100
  }
  return a
}

/** The four numbers and the date sentence exactly as the visitor saw them. */
export function resultOf(q: QState, r: Result) {
  const out: Record<string, string | number> = { calories: r.calories, protein_g: r.protein, carbs_g: r.carbs, fat_g: r.fat }
  const dl = dateLine(r, q.units)
  if (dl) out.date_line = dl
  return out
}

type TurnstileApi = { render: (el: HTMLElement, o: object) => string; remove: (id: string) => void }

/**
 * The visitor check. It is drawn in `host`, a real place in the form: most visitors never see it, but Cloudflare
 * may ask for a tap, and a hidden box could never be tapped.
 */
function turnstileToken(host: HTMLElement | null): Promise<string> {
  return new Promise((done) => {
    const w = window as unknown as { turnstile?: TurnstileApi }
    const el = document.createElement('div')
    let id: string | undefined
    let timer = 0
    let settled = false
    const resolve = (t: string) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      if (id !== undefined) w.turnstile?.remove(id)
      el.remove()
      done(t)
    }
    // Never a hang: a blocked or stuck check ends as "failed" with a Try again, not a dead button.
    const wait = (ms: number) => { clearTimeout(timer); timer = window.setTimeout(() => resolve(''), ms) }
    wait(15000)
    if (!TURNSTILE_KEY || !host) return resolve('')
    const run = () => {
      if (settled) return // the script arrived after the wait ran out
      host.appendChild(el)
      id = w.turnstile!.render(el, {
        sitekey: TURNSTILE_KEY, theme: 'dark', appearance: 'interaction-only', callback: resolve,
        'error-callback': (code: string) => { console.warn('Visitor check failed', code); resolve(''); return true },
        // A tap is needed: give a person time to see it and do it.
        'before-interactive-callback': () => { wait(120000); el.scrollIntoView({ block: 'center' }) },
        'after-interactive-callback': () => wait(15000),
      })
    }
    if (w.turnstile) return run()
    const s = document.createElement('script')
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    s.async = true
    s.onload = run
    s.onerror = () => resolve('')
    document.head.appendChild(s)
  })
}

/**
 * The one place the quiz leaves the browser. With the backend live (SAVE_URL set and both flags true) it sends the
 * answers and the result to web-quiz-save, which keeps them under the visitor's email and mails the plan.
 * Until the main session flips the flags after the cloud steps, it sends only the email to the waitlist.
 */
export async function saveQuiz(email: string, answers: QState, result: Result, checkHost: HTMLElement | null): Promise<SaveState> {
  if (!SAVE_URL || !SAVES_ANSWERS) {
    return (await joinWaitlist(email, 'quiz')) ? 'sent' : 'failed'
  }
  try {
    const res = await fetch(SAVE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email.trim(), answers: answersOf(answers), result: resultOf(answers, result), consent: true,
        consent_text_version: CONSENT_TEXT_VERSION, notify_launch: (LAUNCH_PHASE as LaunchPhase) === 'waitlist',
        source: signupSource('quiz'), turnstile_token: await turnstileToken(checkHost), website: '',
      }),
    })
    if (res.status === 429) return 'limited'
    if (!res.ok) return 'failed'
    const body = await res.json().catch(() => ({}))
    return body?.mail === 'deferred' ? 'deferred' : 'sent'
  } catch {
    return 'failed'
  }
}

/** web-quiz-confirm sits next to web-quiz-save. Empty while the backend is not wired. */
export const confirmFnUrl = (): string => (SAVE_URL ? SAVE_URL.replace(/web-quiz-save$/, 'web-quiz-confirm') : '')
