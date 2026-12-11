import { useEffect, useState } from 'react'
import { Home } from './Home'
import { Plan } from './Plan'
import { Pricing } from './Pricing'
import { Quiz } from './quiz/Quiz'

interface Run { card: string | null; n: number }
const route = () => (window.location.hash.startsWith('#/pricing') ? 'pricing' : window.location.hash.startsWith('#/plan/') ? 'plan' : 'home')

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
  return page === 'pricing' ? <Pricing start={start} /> : <Home start={start} />
}
