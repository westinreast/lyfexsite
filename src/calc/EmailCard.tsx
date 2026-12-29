import { useRef, useState } from 'react'
import { PLAY_URL, PRIVACY_URL, SUPPORT_EMAIL } from '../content'
import type { Result } from '../quiz/logic'
import { MAIL_CONSENT_TEXT, NEWS_CONSENT_TEXT, numbersOf, sendMacros, type MailState } from './mail'

const LINES: Record<Exclude<MailState, 'sent'>, string> = {
  delayed: 'We cannot send email right now, so nothing was sent. Your numbers stay on this page. Try again later.',
  limited: 'That is a few tries in a short time. Check your inbox and spam, or try again in an hour.',
  failed: 'That did not go through. Try again in a moment.',
}

export function EmailCard({ r }: { r: Result }) {
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [news, setNews] = useState(false)
  const [website, setWebsite] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | MailState>('idle')
  const check = useRef<HTMLDivElement>(null)
  const valid = /^\S+@\S+\.\S+$/.test(email.trim()) && consent
  const busy = state === 'sending'

  if (state === 'sent') {
    return (
      <div className="lx-card save done" role="status">
        <p className="qz-eb">Sent</p>
        <h2 className="qz-t">Check your inbox.</h2>
        <p className="qsub">We sent the numbers to {email.trim()}. No email after a few minutes? Check spam.</p>
        <a className="lx-outline btn" href={PLAY_URL}>LyfeX on Google Play</a>
        <button className="qlink" type="button" onClick={() => setState('idle')}>Send again</button>
      </div>
    )
  }
  return (
    <form className="lx-card save" onSubmit={async (e) => {
      e.preventDefault()
      if (!valid || busy) return
      setState('sending')
      setState(await sendMacros({ email, numbers: numbersOf(r), news, website }, check.current))
    }}>
      <h2 className="qz-t">Email me these numbers</h2>
      <div className="qfield"><label htmlFor="mc-email">Email</label>
        <input id="mc-email" type="email" autoComplete="email" value={email} placeholder="you@email.com" onChange={(e) => setEmail(e.target.value)} /></div>
      <div className="hp" aria-hidden="true"><label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label></div>
      <label className="qchk"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>{MAIL_CONSENT_TEXT} <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer">Privacy policy</a></span></label>
      <label className="qchk"><input type="checkbox" checked={news} onChange={(e) => setNews(e.target.checked)} />
        <span>Optional. {NEWS_CONSENT_TEXT}</span></label>
      {news && <p className="qsmall">If you unsubscribed before, this does not add you again. Write to {SUPPORT_EMAIL} instead.</p>}
      {state !== 'idle' && state !== 'sending' && <p className="qsmall" role="alert">{LINES[state]}</p>}
      <div ref={check} />
      <button className="lx-gel" type="submit" disabled={!valid || busy}>
        {busy ? 'Sending' : state === 'idle' ? 'Email me these numbers' : 'Try again'}
      </button>
      <p className="qsmall">Only your email address and the numbers above are sent. Your numbers are already on this page without it.</p>
    </form>
  )
}
