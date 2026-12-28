import { useRef, useState } from 'react'
import { LAUNCH_PHASE, type LaunchPhase, PHASE, PLAY_URL, PRIVACY_URL } from '../../content'
import { dateLine, DIRECTION_LINE, headline, num, usualLine } from '../format'
import { saveQuiz } from '../save'
import type { QState, Result } from '../logic'
import appFuel from '../../assets/app/g-planday-crop.png'

/** Protein, carbs, fat and their share of the calories. Also used by the calculator page. */
export function MacroStats({ r }: { r: Pick<Result, 'protein' | 'carbs' | 'fat'> }) {
  const kp = r.protein * 4, kc = r.carbs * 4, kf = r.fat * 9
  const tot = kp + kc + kf || 1
  const pct = (x: number) => Math.round((x / tot) * 100)
  return (
    <>
      <dl className="qstats">
        <div className="qstat"><dt>Protein</dt><dd>{r.protein} <i>g</i></dd></div>
        <div className="qstat"><dt>Carbs</dt><dd>{r.carbs} <i>g</i></dd></div>
        <div className="qstat"><dt>Fat</dt><dd>{r.fat} <i>g</i></dd></div>
      </dl>
      <div className="macrobar" role="img" aria-label={`Share of calories: protein ${pct(kp)} percent, carbs ${pct(kc)} percent, fat ${pct(kf)} percent`}>
        <i className="p" style={{ flexGrow: kp }} /><i className="c" style={{ flexGrow: kc }} /><i className="f" style={{ flexGrow: kf }} />
      </div>
    </>
  )
}

function Numbers({ r }: { r: Result }) {
  return (
    <div className="lx-card res-card">
      <p className="qz-eb">A day for you</p>
      <p className="res-kcal"><span>{num(r.calories)}</span> kcal a day</p>
      <p className="res-sub">{usualLine(r)} {DIRECTION_LINE[r.direction]}</p>
      <MacroStats r={r} />
    </div>
  )
}

function Save({ q, r }: { q: QState; r: Result }) {
  const [email, setEmail] = useState('')
  const [ok, setOk] = useState(false)
  const [late, setLate] = useState(false)
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState('')
  const check = useRef<HTMLDivElement>(null)
  const valid = /^\S+@\S+\.\S+$/.test(email.trim()) && consent
  if (ok) {
    return (
      <div className="lx-card save done" role="status">
        <p className="qz-eb">{PHASE.doneEyebrow}</p>
        <h2 className="qz-t">{PHASE.doneTitle}</h2>
        <p className="qsub">{late ? PHASE.deferredLine(email.trim()) : PHASE.doneLine(email.trim())}</p>
        {(LAUNCH_PHASE as LaunchPhase) === 'open_beta'
          ? <a className="lx-gel btn" href={PLAY_URL}>{PHASE.doneButton}</a>
          : <a className="lx-outline btn" href={`${import.meta.env.BASE_URL}pricing/`}>{PHASE.doneButton}</a>}
        <p className="qsmall">{PHASE.doneNote}</p>
      </div>
    )
  }
  return (
    <form className="lx-card save" onSubmit={async (e) => {
      e.preventDefault()
      if (!valid || busy) return
      setBusy(true); setFailed('')
      const done = await saveQuiz(email, q, r, check.current)
      setBusy(false)
      if (done === 'sent' || done === 'deferred') { setLate(done === 'deferred'); setOk(true) }
      else setFailed(done === 'limited' ? 'We already sent this a few times. Check your inbox and spam, or try again in an hour.' : 'That did not go through. Try again in a moment.')
    }}>
      <h2 className="qz-t">{PHASE.saveTitle}</h2>
      <div className="qfield"><label htmlFor="q-email">Email</label>
        <input id="q-email" type="email" autoComplete="email" value={email} placeholder="you@email.com" onChange={(e) => setEmail(e.target.value)} /></div>
      <label className="qchk"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>{PHASE.consent} <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer">Privacy policy</a></span></label>
      {failed && <p className="qsmall" role="alert">{failed}</p>}
      <div ref={check} />
      <button className="lx-gel" type="submit" disabled={!valid || busy}>{busy ? 'Saving' : PHASE.saveButton}</button>
      <p className="qsmall">You do not need an email. Your numbers are already on this page.</p>
    </form>
  )
}

export function ResultView({ q, r, onRestart }: { q: QState; r: Result; onRestart: () => void }) {
  const dl = dateLine(r, q.units)
  return (
    <div className="res">
      <div className="res-main">
        <p className="qz-eb">Your numbers</p>
        <h1 className="qz-t big" tabIndex={-1} id="res-h">{headline(r, q.units)}</h1>
        <Numbers r={r} />
        {dl && <p className="res-date">{dl}</p>}
        <p className="qsmall">This is an estimate from your age, height, weight and how much you move, using formulas that fit groups of people. LyfeX re-checks it every week from your own weigh-ins and meals.</p>
        <p className="qsmall">{PHASE.browserNote} LyfeX is not a medical device.</p>
        <button className="qlink" type="button" onClick={onRestart}>Start over</button>
      </div>
      <aside className="res-side">
        <Save q={q} r={r} />
        <div className="lx-card adds">
          <p className="qz-eb">What the app adds</p>
          <ul>
            <li><span>Your training week</span>Built for the days and the room you have.</li>
            <li><span>Numbers that follow you</span>Re-checked every week from your own weigh-ins and meals.</li>
            <li><span>One next thing</span>A small change a week, and a Monday verdict on whether it worked.</li>
          </ul>
          <img className="adds-img" src={appFuel} alt="The food card in the app, with sample values" width={369} height={222} />
          <p className="qsmall">From the app: the food card for a day, sample values.{PHASE.carryOver ? ` ${PHASE.carryOver}` : ''}</p>
        </div>
      </aside>
    </div>
  )
}
