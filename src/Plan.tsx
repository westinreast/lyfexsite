import { useEffect, useState } from 'react'
import { CARRY_OVER_READY } from './content'
import { confirmFnUrl } from './quiz/save'

type View = { kind: 'confirm' | 'delete'; token: string } | { kind: 'kept' | 'expired' | 'error' | 'deleted' }

/** #/plan/confirm/<token>, #/plan/delete/<token>, #/plan/kept, #/plan/expired. The token lives in the fragment, so it never reaches a server log. */
function parse(): View {
  const [, , kind, token] = window.location.hash.split('/')
  if ((kind === 'confirm' || kind === 'delete') && /^[0-9a-f]{32}$/.test(token ?? '')) return { kind, token }
  return { kind: kind === 'kept' ? 'kept' : 'expired' }
}

const COPY = {
  confirm: { title: 'Keep your plan', line: 'Tap the button to keep your answers for the app. Nothing changes until you tap.', button: 'Keep my plan' },
  delete: { title: 'Erase your answers', line: 'Tap the button to erase the answers and numbers we saved for this email.', button: 'Erase my answers' },
  kept: { title: 'Your plan is kept', line: CARRY_OVER_READY ? 'Sign up in the LyfeX app with the same email and your answers are waiting.' : 'Your answers and numbers stay saved for this email until you erase them.', button: '' },
  deleted: { title: 'Your answers are erased', line: 'Every answer and number saved for this email is erased.', button: '' },
  expired: { title: 'This link has ended', line: 'It was used, or it is older than 14 days. You can take the quiz again.', button: '' },
  error: { title: 'That did not go through', line: 'Try the button again in a moment.', button: '' },
} as const

export function Plan() {
  const [view, setView] = useState<View>(parse())
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const m = document.createElement('meta')
    m.name = 'robots'; m.content = 'noindex'
    document.head.appendChild(m)
    return () => { m.remove() }
  }, [])
  const act = async () => {
    if (view.kind !== 'confirm' && view.kind !== 'delete') return
    const url = confirmFnUrl()
    if (!url || busy) return setView({ kind: 'error' })
    setBusy(true)
    try {
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: view.kind, token: view.token }) })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) setView({ kind: 'error' })
      else if (view.kind === 'delete') setView({ kind: 'deleted' })
      else setView({ kind: body?.state === 'kept' ? 'kept' : 'expired' })
    } catch {
      setView({ kind: 'error' })
    }
    setBusy(false)
  }
  const c = COPY[view.kind]
  return (
    <main className="qz">
      <div className="lx-card save" role="status">
        <h1 className="qz-t">{c.title}</h1>
        <p className="qsub">{c.line}</p>
        {c.button && <button className="lx-gel" type="button" disabled={busy} onClick={act}>{busy ? 'Working' : c.button}</button>}
        <a className="qlink" href="#/">Back to LyfeX</a>
      </div>
    </main>
  )
}
