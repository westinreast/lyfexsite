import { useEffect, useState } from 'react'
import { MACRO_MAIL_URL, SEND_TIMEOUT_MS } from './calc/mail'
import { SUPPORT_EMAIL } from './content'

const tokenOf = (hash: string) => /^#\/unsubscribe\/([0-9a-f]{32})$/.exec(hash)?.[1] ?? ''

/** #/unsubscribe/<token>. Opening the page changes nothing (mail scanners open links); only the button does. */
export function Unsubscribe() {
  const [token] = useState(() => tokenOf(window.location.hash))
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle')
  useEffect(() => {
    const m = document.createElement('meta')
    m.name = 'robots'; m.content = 'noindex'
    document.head.appendChild(m)
    return () => { m.remove() }
  }, [])
  const act = async () => {
    if (!token || !MACRO_MAIL_URL) return setState('error')
    setState('busy')
    const stop = new AbortController()
    const timer = setTimeout(() => stop.abort(), SEND_TIMEOUT_MS)
    try {
      const res = await fetch(MACRO_MAIL_URL, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'unsubscribe', token }), signal: stop.signal,
      })
      setState(res.ok ? 'done' : 'error')
    } catch {
      setState('error')
    } finally {
      clearTimeout(timer)
    }
  }
  return (
    <main className="qz">
      <div className="qz-main">
        <div className="lx-card save" role="status">
          <h1 className="qz-t">{!token ? 'This link is not complete' : state === 'done' ? 'You are unsubscribed' : 'Stop LyfeX tips and news'}</h1>
          <p className="qsub">{!token
            ? `Open the link in the email again, or write to ${SUPPORT_EMAIL} and we remove you.`
            : state === 'done' ? 'We will not send tips or news to this address.'
              : state === 'error' ? `That did not go through. Try again, or write to ${SUPPORT_EMAIL}.`
                : 'Tap the button to stop tips and news. Nothing changes until you tap.'}</p>
          {token && state !== 'done' && <button className="lx-gel" type="button" disabled={state === 'busy'} onClick={act}>{state === 'busy' ? 'Working' : 'Unsubscribe'}</button>}
          <a className="qlink" href={import.meta.env.BASE_URL}>Back to LyfeX</a>
        </div>
      </div>
    </main>
  )
}
