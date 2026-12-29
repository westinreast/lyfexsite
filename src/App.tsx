import { useEffect, useState } from 'react'
import { Calculator } from './calc/Calculator'
import { Home } from './Home'
import { DeleteAccount, Support } from './Info'
import { Claim, Plan } from './Plan'
import { Pricing } from './Pricing'
import { headFor } from './pages'
import { Quiz } from './quiz/Quiz'
import { realPathFor, routeOf, type Page } from './route'
import { Unsubscribe } from './Unsubscribe'

interface Run { card: string | null; n: number }

const route = () => routeOf(window.location.pathname, window.location.hash)

/** Old #/pricing and #/support links keep working; the address bar then shows the real path. */
function tidyAddress() {
  const to = realPathFor(window.location.hash, import.meta.env.BASE_URL)
  if (to) window.history.replaceState(null, '', to + window.location.search)
}

/** `initial` is set only by the build-time prerender, which has no window. */
export default function App({ initial }: { initial?: Page }) {
  const [run, setRun] = useState<Run | null>(null)
  const [page, setPage] = useState<Page>(() => initial ?? route())
  useEffect(() => {
    tidyAddress()
    const on = () => {
      const jump = window.location.hash.startsWith('#/')
      setPage(route()); setRun(null)
      tidyAddress()
      if (jump) window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  // After a hash change the built head still describes the page first loaded.
  useEffect(() => {
    const head = headFor(page)
    document.title = head.title
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link) }
    link.href = head.canonical
  }, [page])
  const start = (card: string | null) => setRun({ card, n: Date.now() })
  if (run) return <Quiz key={run.n} card={run.card} onExit={() => setRun(null)} />
  if (page === 'plan') return <Plan />
  if (page === 'claim') return <Claim />
  if (page === 'unsubscribe') return <Unsubscribe />
  if (page === 'support') return <Support start={start} />
  if (page === 'delete-account') return <DeleteAccount start={start} />
  if (page === 'macro-calculator') return <Calculator start={start} />
  return page === 'pricing' ? <Pricing start={start} /> : <Home start={start} />
}
