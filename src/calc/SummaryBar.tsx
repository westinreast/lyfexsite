import { useEffect, useState } from 'react'
import { num } from '../quiz/format'
import type { Result } from '../quiz/logic'

/**
 * One column only (the CSS hides it above 820px): while the form is on screen and the results card is not, the
 * numbers sit at the bottom edge. It gives way to the form's last field, so it never covers it, and to the
 * keyboard. The visitor check lives under the results card, where the form is gone, so it is never covered.
 */
export function SummaryBar({ r, example }: { r: Result; example: boolean }) {
  const [seen, setSeen] = useState({ 'mc-form': false, 'mc-results': true, 'mc-last': false })
  const [typing, setTyping] = useState(false)
  useEffect(() => {
    const watch = new IntersectionObserver((entries) => setSeen((s) => {
      const next = { ...s }
      for (const e of entries) next[e.target.id as keyof typeof s] = e.isIntersecting
      return next
    }))
    for (const id of ['mc-form', 'mc-results', 'mc-last']) {
      const el = document.getElementById(id)
      if (el) watch.observe(el)
    }
    // A focused text or number box means a phone keyboard is up.
    const check = () => setTyping(!!document.activeElement?.matches('input[type=number],input[type=text],input[type=email]'))
    const later = () => { window.setTimeout(check, 0) }
    document.addEventListener('focusin', check)
    document.addEventListener('focusout', later)
    return () => { watch.disconnect(); document.removeEventListener('focusin', check); document.removeEventListener('focusout', later) }
  }, [])
  if (!seen['mc-form'] || seen['mc-results'] || seen['mc-last'] || typing) return null
  const toResults = () => document.getElementById('mc-results')?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start',
  })
  return (
    <button type="button" className="mc-bar" onClick={toResults}>
      <span className="k">{example ? 'Example goal' : 'Goal'} <b>{num(r.calories)}</b> kcal a day</span>
      <span className="m">Protein {r.protein} g, carbs {r.carbs} g, fat {r.fat} g</span>
    </button>
  )
}
