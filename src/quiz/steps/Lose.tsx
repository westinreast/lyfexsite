import { KG_PER_LB, LOSE_MAX_LB, LOSE_MIN_LB, caloriesAtStop, defaultStop, goalWeightValid, paceStops } from '../logic'
import { fmtRate, fmtWeight, num, weightUnit } from '../format'
import { lossStopNote } from '../../engine'
import { NumField, Nav } from '../controls'
import type { StepProps } from './types'

const NOTES = {
  easiest: ['Keeping it up', 'Easiest to keep. Hunger stays low and training feels normal.'],
  steady: ['Keeping it up', 'You will notice smaller meals. Hard workouts can feel flat.'],
  harder: ['Harder pace', 'Harder to keep. Expect real hunger and low energy.'],
  strongest: ['Strongest warning', 'Harder to keep. More risk of losing muscle. More hunger.'],
} as const

export function GoalWeightStep({ q, set, next, back, head }: StepProps) {
  const w = q.weightLb ?? 0
  const metric = q.units === 'metric'
  const gw = typeof q.goalWeightLb === 'number' ? q.goalWeightLb : null
  const disp = (lb: number) => (metric ? Math.round(lb * KG_PER_LB * 10) / 10 : lb)
  const lo = Math.ceil(w - LOSE_MAX_LB), hi = Math.floor(w - LOSE_MIN_LB)
  const d = gw === null ? null : Math.round((w - gw) * 10) / 10
  return (
    <>
      <p className="qz-eb">Lose fat</p>
      <h2 className="qz-t" tabIndex={-1} ref={head}>What is your goal weight?</h2>
      <p className="qsub">You weigh now: {fmtWeight(w, q.units)}</p>
      <NumField id="n-gw" label="Goal weight" value={gw === null ? null : disp(gw)} min={disp(lo)} max={disp(hi)} step={metric ? 0.5 : 1} unit={weightUnit(q.units)}
        mid={disp(Math.round(w - 12))} onChange={(v) => set({ goalWeightLb: v === null ? null : metric ? v / KG_PER_LB : v })} />
      {d !== null && d >= LOSE_MIN_LB && <p className="qsub" role="status">To lose {fmtWeight(d, q.units)}</p>}
      <p className="qsmall">Pick a goal between {fmtWeight(LOSE_MIN_LB, q.units).replace(/ .*/, '')} and {fmtWeight(LOSE_MAX_LB, q.units).replace(/ .*/, '')} {weightUnit(q.units)} below what you weigh now.</p>
      <p className="qsmall">Not sure yet? Pick Not yet and the quiz skips the date.</p>
      <div className="qrow"><button className="qlink" type="button" onClick={() => { set({ goalWeightLb: 'notyet' }); next() }}>Not yet</button></div>
      <Nav onBack={back} disabled={!goalWeightValid(q)} onNext={next} />
    </>
  )
}

export function PaceStep({ q, set, next, back, head }: StepProps) {
  const stops = paceStops(q)
  const rec = defaultStop(q)
  const cur = q.pace ?? rec
  const idx = Math.max(0, stops.findIndex((s) => Math.abs(s - cur) < 1e-9))
  const rate = stops[idx]
  const cal = caloriesAtStop(q, rate)
  const note = NOTES[lossStopNote(rate, q.weightLb ?? 0)]
  return (
    <>
      <p className="qz-eb">Lose fat, {fmtWeight(q.weightLb ?? 0, q.units)}</p>
      <h2 className="qz-t" tabIndex={-1} ref={head}>Choose a pace you can keep</h2>
      <p className="qsub">Slower paces are easier to stick with.</p>
      <p className="qbig" aria-live="polite">{fmtRate(rate, q.units)}</p>
      {cal && <p className="qsub">{num(cal.kcal)} calories a day</p>}
      {Math.abs(rate - rec) < 1e-9 && <p className="rec">Recommended</p>}
      <input className="nf-range" type="range" aria-label="Pace" aria-valuetext={`${fmtRate(rate, q.units)}${Math.abs(rate - rec) < 1e-9 ? ', recommended' : ''}`}
        min={0} max={stops.length - 1} step={1} value={idx} onChange={(e) => set({ pace: stops[Number(e.target.value)] })} />
      <div className="nf-ends"><span>Slower</span><span>Faster</span></div>
      {cal && (
        <div className="qgive"><span className="qz-eb">Food a day</span>
          About {num(cal.kcal)} calories, {num(cal.tdee - cal.kcal)} less than your usual {num(cal.tdee)}.</div>
      )}
      <div className="qgive"><span className="qz-eb">{note[0]}</span>{note[1]}</div>
      <Nav onBack={back} next={`Use ${fmtRate(rate, q.units)}`} onNext={() => { set({ pace: rate }); next() }} />
    </>
  )
}
