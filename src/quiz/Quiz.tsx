import { useEffect, useRef, useState } from 'react'
import { Lockup } from '../components/Lockup'
import { flow, initial, refusal, result, type QState, type Step } from './logic'
import { CardStep, GoalStep, LiftedStep } from './steps/Early'
import { NumbersStep } from './steps/Numbers'
import { GoalWeightStep, PaceStep } from './steps/Lose'
import { ChecksStep, StopStep } from './steps/Last'
import { ResultView } from './steps/Result'

interface Props { card: string | null; onExit: () => void }

export function Quiz({ card, onExit }: Props) {
  // A card picked on the home page starts the quiz on the screen after it.
  const [q, setQ] = useState<QState>(() => {
    const s = initial(card)
    return card ? { ...s, step: flow(s)[1] } : s
  })
  const head = useRef<HTMLHeadingElement>(null)
  const set = (p: Partial<QState>) => setQ((s) => ({ ...s, ...p }))

  useEffect(() => {
    window.scrollTo({ top: 0 })
    head.current?.focus({ preventScroll: true })
  }, [q.step, q.stop])

  const steps = flow(q)
  const i = steps.indexOf(q.step)
  const asked: Step[] = steps.filter((s) => s !== 'result')
  const pi = Math.max(0, asked.indexOf(q.step))

  const next = () => {
    // Age and BMI gates run once the numbers exist, the goal weight gate after it, the two flags on the last step.
    if (q.step === 'numbers' || q.step === 'goalweight' || q.step === 'pace' || q.step === 'checks') {
      const stop = refusal(q, q.step === 'checks')
      if (stop) return set({ stop })
    }
    set({ step: steps[Math.min(steps.length - 1, i + 1)] })
  }
  const back = () => {
    if (q.stop) return set({ stop: null })
    if (i <= 0) return onExit()
    set({ step: steps[i - 1] })
  }
  const props = { q, set, next, back, head, count: `Question ${pi + 1}` }
  const r = q.step === 'result' && !q.stop ? result(q) : null

  const body = () => {
    if (q.stop) return <StopStep code={q.stop} back={back} onExit={onExit} head={head} />
    switch (q.step) {
      case 'card': return <CardStep {...props} />
      case 'bg': return <LiftedStep {...props} />
      case 'goal': return <GoalStep {...props} />
      case 'numbers': return <NumbersStep {...props} />
      case 'goalweight': return <GoalWeightStep {...props} />
      case 'pace': return <PaceStep {...props} />
      case 'checks': return <ChecksStep {...props} />
      case 'result': return r ? <ResultView q={q} r={r} onRestart={onExit} /> : null
    }
  }

  const wide = q.step === 'result' && !q.stop
  const bar = !wide && !q.stop
  return (
    <div className="qz lx-backdrop">
      <div className="qz-bar"><div className="wrap">
        <div className="qz-in">
          <Lockup /><span className="sp" />
          {bar && <span className="qz-n">{pi + 1} of {asked.length}</span>}
          {!bar && <button className="lx-outline gel-sm" type="button" onClick={onExit}>Back to site</button>}
        </div>
        {bar && (
          <div className="qz-prog" role="progressbar" aria-label="Quiz progress" aria-valuemin={1} aria-valuemax={asked.length} aria-valuenow={pi + 1} aria-valuetext={`Step ${pi + 1} of ${asked.length}`}>
            {asked.map((_, k) => <i key={k} className={k <= pi ? 'on' : ''} />)}
          </div>
        )}
      </div></div>
      <div className={`qz-main${wide ? ' wide' : ''}`}>{body()}</div>
    </div>
  )
}
