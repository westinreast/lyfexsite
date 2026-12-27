import { useEffect, useState } from 'react'
import { Home } from './Home'
import { DeleteAccount, Support } from './Info'
import { Claim, Plan } from './Plan'
import { Pricing } from './Pricing'
import { Quiz } from './quiz/Quiz'

interface Run { card: string | null; n: number }
/** Hash routes first (#/pricing), then real paths (/support, /delete-account) so the Play listing can link a plain URL. */
const PAGES = ['pricing', 'plan', 'support', 'delete-account']
const route = () => {
  const h = window.location.hash
  if (h.startsWith('#/')) return PAGES.find((p) => h.startsWith(`#/${p}`)) ?? 'home'
  if (/\/app\/claim\/?$/.test(window.location.pathname)) return 'claim'
  const last = window.location.pathname.replace(/\/+$/, '').split('/').pop() ?? ''
  return last === 'support' || last === 'delete-account' ? last : 'home'
}

export default function App() {
  const [run, setRun] = useState<Run | null>(null)
  const [page, setPage] = useState(route())
  useEffect(() => {
    const on = () => { setPage(route()); setRun(null); if (window.location.hash.startsWith('#/')) window.scrollTo({ top: 0 }) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const start = (card: string | null) => setRun({ card, n: Date.now() })
  if (run) return <Quiz key={run.n} card={run.card} onExit={() => setRun(null)} />
  if (page === 'plan') return <Plan />
  if (page === 'claim') return <Claim />
  if (page === 'support') return <Support start={start} />
  if (page === 'delete-account') return <DeleteAccount start={start} />
  return page === 'pricing' ? <Pricing start={start} /> : <Home start={start} />
}
