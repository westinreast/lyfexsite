// The one place the calculator leaves the browser: "Email me these numbers". Only the email address and the
// result numbers are sent. Age, sex, height, weight and the health checks never are.
import { turnstileToken } from '../lib/turnstile.ts'
import { signupSource } from '../lib/waitlist.ts'
import type { Result } from '../quiz/logic.ts'

/** Empty hides the email card. */
export const MACRO_MAIL_URL: string = import.meta.env.VITE_WEB_MACRO_MAIL_URL ?? ''

/** The wording ids web-macro-mail accepts. A new wording is a new id there and here. */
export const MAIL_CONSENT_VERSION = 'wm-mail-2026-12-v1'
export const NEWS_CONSENT_VERSION = 'wm-news-2026-12-v1'
export const MAIL_CONSENT_TEXT = 'Send me one email with these numbers.'
export const NEWS_CONSENT_TEXT = 'Also send me LyfeX tips and news. Unsubscribe any time.'

export type MailState = 'sent' | 'delayed' | 'limited' | 'failed'
export const SEND_TIMEOUT_MS = 20000

export const numbersOf = (r: Pick<Result, 'calories' | 'protein' | 'carbs' | 'fat' | 'tdee'>) =>
  ({ calories: r.calories, protein_g: r.protein, carbs_g: r.carbs, fat_g: r.fat, tdee_kcal: r.tdee })

export interface MailInput {
  email: string
  numbers: ReturnType<typeof numbersOf>
  news: boolean
  /** the honeypot field: a person leaves it empty */
  website: string
}

export function payload(i: MailInput, token: string) {
  return {
    email: i.email.trim(), numbers: i.numbers, consent: true, consent_text_version: MAIL_CONSENT_VERSION,
    news: i.news, ...(i.news ? { news_consent_text_version: NEWS_CONSENT_VERSION } : {}),
    source: signupSource('calculator'), turnstile_token: token, website: i.website,
  }
}

export async function sendMacros(i: MailInput, checkHost: HTMLElement | null, url = MACRO_MAIL_URL, timeoutMs = SEND_TIMEOUT_MS): Promise<MailState> {
  if (!url) return 'failed'
  try {
    const token = await turnstileToken(checkHost) // never hangs: it gives up on its own
    const stop = new AbortController()
    const timer = setTimeout(() => stop.abort(), timeoutMs)
    try {
      const res = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload(i, token)), signal: stop.signal,
      })
      if (res.status === 429) return 'limited'
      if (!res.ok) return 'failed'
      const body = await res.json()
      return body?.mail === 'deferred' ? 'delayed' : body?.ok === true ? 'sent' : 'failed'
    } finally {
      clearTimeout(timer)
    }
  } catch {
    return 'failed'
  }
}
