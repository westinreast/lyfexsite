import { CARDS, GOAL_NAME, LIFTED, type GoalId } from '../data'
import { goalOf, predicted, whyLine } from '../logic'
import { Nav, Opt } from '../controls'
import type { StepProps } from './types'
import { useState } from 'react'

export function CardStep({ q, set, next, back, head, count }: StepProps) {
  const c = CARDS.find((x) => x.id === q.card)
  return (
    <>
      <p className="qz-eb">{count}</p>
      <h2 className="qz-t" tabIndex={-1} ref={head}>Which sounds most like you?</h2>
      <div className="qz-opts">
        {CARDS.map((x) => (
          <Opt key={x.id} check quiet={x.id === 'S' || x.id === 'L'} on={q.card === x.id} onClick={() => set({ card: x.id, goal: null, bg: null })}>{x.t}</Opt>
        ))}
      </div>
      {c && <p className="qgive">{c.r || c.why}</p>}
      <Nav onBack={back} backLabel="Back to site" disabled={!q.card} onNext={next} />
    </>
  )
}

export function LiftedStep({ q, set, next, back, head, count }: StepProps) {
  return (
    <>
      <p className="qz-eb">{count}</p>
      <h2 className="qz-t" tabIndex={-1} ref={head}>How much have you lifted?</h2>
      <p className="qsub">Weights, machines or bodyweight. Roughly is fine.</p>
      <div className="qz-opts">
        {LIFTED.map(([t, k]) => <Opt key={k} check on={q.bg === k} onClick={() => set({ bg: k })}>{t}</Opt>)}
      </div>
      <Nav onBack={back} disabled={!q.bg} onNext={next} />
    </>
  )
}

export function GoalStep({ q, set, next, back, head }: StepProps) {
  const p = predicted(q)
  const both = p === null
  const [other, setOther] = useState(false)
  const g = goalOf(q)
  const all: GoalId[] = ['fat', 'mus', 'str', 'feel']
  const opts: GoalId[] = both ? ['fat', 'mus'] : other ? all : p ? [p] : []
  return (
    <>
      <p className="qz-eb">{both ? 'Lose fat and build muscle' : 'From your answers'}</p>
      <h2 className="qz-t" tabIndex={-1} ref={head}>{both ? 'Pick the one that leads' : 'We think your goal is'}</h2>
      <p className="qsub">{both ? 'The other stays guarded every week.' : whyLine(q)}</p>
      <div className="qz-opts">
        {opts.map((x) => <Opt key={x} check on={g === x} onClick={() => set({ goal: x })}>{GOAL_NAME[x]}</Opt>)}
        {!both && !other && <Opt check on={false} quiet onClick={() => setOther(true)}>Not quite? Pick another</Opt>}
      </div>
      <p className="qsmall">One goal. We watch the others for you.</p>
      <Nav onBack={back} disabled={!g} next={g ? `Go with ${GOAL_NAME[g]}` : 'Continue'}
        onNext={() => { if (g && !q.goal) set({ goal: g }); next() }} />
    </>
  )
}
