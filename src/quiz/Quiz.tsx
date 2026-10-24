import { useEffect, useRef, useState, type ReactNode } from 'react'
import { joinWaitlist } from '../lib/waitlist'
import { ACT, BARR, BG, CARDS, EQ, FEEL, GOAL_NAME, type GoalId } from './data'
import { gate, initial, live, predicted, result, whyLine, type QState, type Step } from './logic'
import { Lockup } from '../components/Lockup'

interface Props {
  mode: 'cards' | 'goal'
  goal: GoalId | null
  onExit: () => void
}

type Patch = Partial<QState>

function Nav({ go, back = 'Back', next = 'Continue', disabled = false, onNext }: { go: (d: 1 | -1) => void; back?: string; next?: string | null; disabled?: boolean; onNext?: () => void }) {
  return (
    <div className="qnav">
      <button className="qlink" type="button" onClick={() => go(-1)}>{back}</button>
      {next !== null && (
        <button className="lx-gel gel-sm" type="button" disabled={disabled} onClick={onNext ?? (() => go(1))}>{next}</button>
      )}
    </div>
  )
}

function Opt({ on, onClick, children, quiet = false, style }: { on: boolean; onClick: () => void; children: ReactNode; quiet?: boolean; style?: React.CSSProperties }) {
  return <button className={`qo${quiet ? ' quiet' : ''}`} type="button" aria-pressed={on} onClick={onClick} style={style}>{children}</button>
}

export function Quiz({ mode, goal, onExit }: Props) {
  const [q, setQ] = useState<QState>(() => initial(mode, goal))
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const head = useRef<HTMLDivElement>(null)
  const set = (p: Patch) => setQ((s) => ({ ...s, ...p }))

  useEffect(() => {
    window.scrollTo({ top: 0 })
    head.current?.focus({ preventScroll: true })
  }, [q.step])

  const steps = live(q)
  const go = (dir: 1 | -1) => {
    const i = steps.indexOf(q.step)
    if (dir === -1) {
      if (q.step === 'stop') return set({ step: 'numbers' })
      if (i <= 0) return onExit()
      return set({ step: steps[i - 1] })
    }
    const nxt = steps[Math.min(steps.length - 1, i + 1)]
    set({ step: nxt, ...(nxt === 'scope' ? { scope: null } : {}) })
  }

  const progress: Step[] = steps.filter((s) => s !== 'done')
  const pi = Math.max(0, progress.indexOf(q.step))

  const body = (): ReactNode => {
    switch (q.step) {
      case 'card': {
        const c = CARDS.find((x) => x.id === q.card)
        return (
          <>
            <p className="qz-eb">Question 1</p>
            <h2 className="qz-t" tabIndex={-1} ref={head}>Which sounds most like you?</h2>
            <div className="qz-opts">
              {CARDS.map((x) => (
                <Opt key={x.id} quiet={x.id === 'S' || x.id === 'L'} on={q.card === x.id} onClick={() => set({ card: x.id, goal: null })}>{x.t}</Opt>
              ))}
            </div>
            {c && <p className="qgive">{c.r || c.why}</p>}
            <Nav go={go} back="Back to site" disabled={!q.card} />
          </>
        )
      }
      case 'feel': {
        const f = FEEL.find((x) => x[0] === q.feel)
        return (
          <>
            <p className="qz-eb">Question 2</p>
            <h2 className="qz-t" tabIndex={-1} ref={head}>Most days, how do you feel?</h2>
            <div className="qz-opts two">
              {FEEL.map((x) => <Opt key={x[0]} on={q.feel === x[0]} onClick={() => set({ feel: x[0] })}>{x[0]}</Opt>)}
            </div>
            {f && <p className="qgive">{f[1]}{f[2] && <span className="src">{f[2]}</span>}</p>}
            <Nav go={go} back={mode === 'goal' ? 'Back to site' : 'Back'} disabled={!q.feel} />
          </>
        )
      }
      case 'bg':
        return (
          <>
            <p className="qz-eb">Question 3</p>
            <h2 className="qz-t" tabIndex={-1} ref={head}>How much have you lifted?</h2>
            <div className="qz-opts">
              {BG.map((x) => <Opt key={x[1]} on={q.bg === x[1]} onClick={() => set({ bg: x[1] })}>{x[0]}</Opt>)}
            </div>
            <Nav go={go} disabled={!q.bg} />
          </>
        )
      case 'goal': {
        const isE = q.card === 'E'
        const goals: GoalId[] = isE ? ['fat', 'mus'] : ['str', 'mus', 'feel', 'fat']
        const p = predicted(q)
        const g = q.goal ?? p
        return (
          <>
            <p className="qz-eb">Your goal</p>
            <h2 className="qz-t" tabIndex={-1} ref={head}>{isE ? 'Pick one to lead' : 'Your goal looks like this'}</h2>
            <p className="qgive">{whyLine(q)}</p>
            <div className="qz-opts">
              {goals.map((x) => <Opt key={x} quiet={g !== x} on={g === x} onClick={() => set({ goal: x })}>{GOAL_NAME[x]}</Opt>)}
            </div>
            <p className="qsmall">You pick one goal. We watch the others.</p>
            <Nav go={go} disabled={!g} onNext={() => { if (!q.goal && g) set({ goal: g }); go(1) }} />
          </>
        )
      }
      case 'scope': {
        const opts = q.goal === 'mus' ? ['All over', 'One or two muscles'] : ['Everything', 'The big three', 'One lift of seven']
        return (
          <>
            <p className="qz-eb">{q.goal ? GOAL_NAME[q.goal] : ''}</p>
            <h2 className="qz-t" tabIndex={-1} ref={head}>{q.goal === 'mus' ? 'Where do you want it most?' : 'What do you want stronger?'}</h2>
            <div className="qz-opts">
              {opts.map((x) => <Opt key={x} on={q.scope === x} onClick={() => set({ scope: x })}>{x}</Opt>)}
            </div>
            <Nav go={go} disabled={!q.scope} />
          </>
        )
      }
      case 'barrier': {
        const b = BARR.find((x) => x[0] === q.barr)
        return (
          <>
            <p className="qz-eb">Last time</p>
            <h2 className="qz-t" tabIndex={-1} ref={head}>What got in the way?</h2>
            <div className="qz-opts two">
              {BARR.map((x) => <Opt key={x[0]} on={q.barr === x[0]} onClick={() => set({ barr: x[0] })}>{x[0]}</Opt>)}
            </div>
            {b && <p className="qgive">{b[1]}</p>}
            <Nav go={go} disabled={!q.barr} />
          </>
        )
      }
      case 'numbers':
        return (
          <>
            <p className="qz-eb">A few numbers</p>
            <h2 className="qz-t" tabIndex={-1} ref={head}>Your numbers start the plan</h2>
            <div className="qz-opts two keep" role="group" aria-label="Sex">
              {(['Male', 'Female'] as const).map((x) => <Opt key={x} on={q.sex === x} onClick={() => set({ sex: x })}>{x}</Opt>)}
            </div>
            <div className="qrow">
              <div className="qfield"><label htmlFor="q-age">Age</label><input id="q-age" type="number" inputMode="numeric" min={10} max={100} value={q.age} onChange={(e) => set({ age: e.target.value })} /></div>
              <div className="qfield"><label htmlFor="q-wt">Weight, lb</label><input id="q-wt" type="number" inputMode="decimal" min={60} max={600} value={q.wt} onChange={(e) => set({ wt: e.target.value })} /></div>
            </div>
            <div className="qrow">
              <div className="qfield"><label htmlFor="q-ft">Height, ft</label><input id="q-ft" type="number" inputMode="numeric" min={3} max={8} value={q.ft} onChange={(e) => set({ ft: e.target.value })} /></div>
              <div className="qfield"><label htmlFor="q-in">in</label><input id="q-in" type="number" inputMode="numeric" min={0} max={11} value={q.inch} onChange={(e) => set({ inch: e.target.value })} /></div>
            </div>
            <div>
              <p className="qz-eb" style={{ marginBottom: 8 }}>On a normal day</p>
              <div className="qz-opts two">
                {ACT.map((a) => <Opt key={a[0]} on={q.act === a[0]} onClick={() => set({ act: a[0] })}>{a[1]}</Opt>)}
              </div>
            </div>
            {q.goal === 'fat' && (
              <div className="qfield">
                <label htmlFor="q-lose">How much do you want to lose? <span>{q.lose} lb</span></label>
                <input id="q-lose" type="range" min={4} max={60} step={1} value={q.lose} onChange={(e) => set({ lose: +e.target.value })} />
              </div>
            )}
            <label className="qchk"><input type="checkbox" checked={q.pg} onChange={(e) => set({ pg: e.target.checked })} />I am pregnant or nursing</label>
            <label className="qchk"><input type="checkbox" checked={q.ed} onChange={(e) => set({ ed: e.target.checked })} />I am recovering from an eating disorder</label>
            <Nav go={go} next="See my first numbers" onNext={() => {
              const g = gate(q)
              if (g) return set({ step: 'stop', stopT: g.t, stopB: g.b })
              go(1)
            }} />
          </>
        )
      case 'stop':
        return (
          <>
            <p className="qz-eb">Before we go on</p>
            <div className="lx-card qstop"><h2 className="qz-t" tabIndex={-1} ref={head}>{q.stopT}</h2><p className="qgive" style={{ marginTop: 12 }}>{q.stopB}</p></div>
            <div className="qnav"><button className="qlink" type="button" onClick={() => go(-1)}>Back</button></div>
          </>
        )
      case 'result': {
        const r = result(q)
        const lf = q.goal === 'fat'
        const g = q.goal ?? 'str'
        let dateLine = ''
        if (lf && r.band) {
          dateLine = r.band.horizonExceeded
            ? `If you hit that every week, about ${r.band.reachableLbByWeek16} lb by week 16, give or take 4 weeks. All ${q.lose} by about ${r.allBy}.`
            : `If you hit that every week, about ${r.date}, give or take ${r.band.bandHalfWidthWeeks} weeks.`
        }
        return (
          <>
            <p className="qz-eb">Your first numbers</p>
            {lf ? (
              <>
                <h2 className="qbig" tabIndex={-1} ref={head}>At {r.kcal.toLocaleString()} kcal a day, the math says about half a pound a week.</h2>
                <p className="qgive">{dateLine} That depends on eating to the number most days. LyfeX re-checks it every week from your own weigh-ins.</p>
              </>
            ) : (
              <>
                <h2 className="qbig" tabIndex={-1} ref={head}>Your estimated burn is about {r.kcal.toLocaleString()} kcal a day.</h2>
                <p className="qgive">That is where your plan starts. LyfeX re-fits it every week from your own weigh-ins and meals.</p>
              </>
            )}
            <div className="qstats">
              <div className="qstat"><b>{r.kcal.toLocaleString()}</b><span>kcal a day</span></div>
              <div className="qstat"><b>{r.protein} g</b><span>protein</span></div>
              <div className="qstat"><b>{GOAL_NAME[g]}</b><span>your goal</span></div>
            </div>
            <p className="qsmall">An estimate from formulas that fit groups of people, not a measurement of you. Real results run faster some weeks and slower in others. LyfeX is not a medical device.</p>
            <Nav go={go} />
          </>
        )
      }
      case 'equip':
        return (
          <>
            <p className="qz-eb">Where you train</p>
            <h2 className="qz-t" tabIndex={-1} ref={head}>Where will you train?</h2>
            <div className="qz-opts">
              {EQ.map((x) => <Opt key={x} on={q.eq === x} onClick={() => set({ eq: x })}>{x}</Opt>)}
            </div>
            {q.eq && <p className="qgive">Every program you get will fit the room.</p>}
            <Nav go={go} disabled={!q.eq} />
          </>
        )
      case 'days':
        return (
          <>
            <p className="qz-eb">Your week</p>
            <h2 className="qz-t" tabIndex={-1} ref={head}>How many days a week?</h2>
            <div className="qz-opts days">
              {[2, 3, 4, 5, 6].map((n) => <Opt key={n} on={q.days === n} onClick={() => set({ days: n })} style={{ textAlign: 'center' }}>{n}</Opt>)}
            </div>
            <p className="qgive">Your draft week is built for {q.days} days, on real weekdays.</p>
            <Nav go={go} />
          </>
        )
      case 'save': {
        const ok = q.email.includes('@') && q.consent && !busy
        return (
          <>
            <p className="qz-eb">Be first in</p>
            <h2 className="qz-t" tabIndex={-1} ref={head}>Get an email the day LyfeX opens</h2>
            <div className="qfield"><label htmlFor="q-email">Email</label><input id="q-email" type="email" autoComplete="email" value={q.email} placeholder="you@email.com" onChange={(e) => set({ email: e.target.value })} /></div>
            <label className="qchk">
              <input type="checkbox" checked={q.consent} onChange={(e) => set({ consent: e.target.checked })} />
              <span>Email me once when LyfeX opens on Android. My quiz answers stay in this browser. Only my email is saved.</span>
            </label>
            <p className="qsmall"><a href="https://westinreast.github.io/lyfexprivacy/" target="_blank" rel="noopener noreferrer">Privacy policy</a></p>
            {failed && <p className="qsmall" role="alert">That did not go through. Try again in a moment.</p>}
            <Nav go={go} next={busy ? 'Adding' : 'Add me to the list'} disabled={!ok} onNext={async () => {
              setBusy(true); setFailed(false)
              const done = await joinWaitlist(q.email, 'quiz')
              setBusy(false)
              if (done) go(1); else setFailed(true)
            }} />
          </>
        )
      }
      case 'done':
        return (
          <>
            <p className="qz-eb">You are on the list</p>
            <h2 className="qz-t" tabIndex={-1} ref={head}>We email you the day LyfeX opens.</h2>
            <p className="qgive">One email, on the day Android opens. Your answers were not saved, so the app asks them again in about two minutes.</p>
            <div className="qrow"><button className="lx-outline" type="button" onClick={onExit}>Back to site</button></div>
          </>
        )
    }
  }

  return (
    <div className="qz lx-backdrop">
      <div className="qz-bar"><div className="wrap"><div className="qz-in">
        <Lockup /><span className="sp" />
        <button className="lx-outline gel-sm" type="button" onClick={onExit}>Back to site</button>
      </div></div></div>
      <div className="qz-main">
        {q.step !== 'done' && q.step !== 'stop' && (
          <div className="qz-prog" aria-hidden="true">{progress.map((_, k) => <i key={k} className={k <= pi ? 'on' : ''} />)}</div>
        )}
        {body()}
      </div>
    </div>
  )
}
