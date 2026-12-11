import { useState } from 'react'
import { COACH_NOTE, PLAN_TERMS, TIERS } from '../content'

/** Prices as facts. The site does not sell: plans are bought in the app through Google Play. */
export function Plans() {
  const [yearly, setYearly] = useState(true)
  return (
    <>
      <div className="seg" role="group" aria-label="Billing">
        <button type="button" className="lx-chip" aria-pressed={yearly} onClick={() => setYearly(true)}>Yearly, 1 month free</button>
        <button type="button" className="lx-chip" aria-pressed={!yearly} onClick={() => setYearly(false)}>Monthly, 7 days free</button>
      </div>
      <div className="tiers">
        {TIERS.map((t) => {
          const [price, sub] = yearly ? t.yearly : t.monthly
          return (
            <div key={t.n} className="lx-card tier">
              {t.badge && <span className="badge">{t.badge}</span>}
              <div className="word">{t.word}</div>
              <div className="name">{t.n}</div>
              <div className="line">{t.l}</div>
              <div className="price">{price}</div>
              <div className="pm">{sub}</div>
              <div className="coach"><span className="eb">Coach usage</span>{t.coach}</div>
            </div>
          )
        })}
      </div>
      <p className="terms">{COACH_NOTE}</p>
      <p className="terms">{PLAN_TERMS}</p>
    </>
  )
}
