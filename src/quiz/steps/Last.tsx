import { Nav } from '../controls'
import type { RefusalCode } from '../../engine'
import type { StepProps } from './types'

export function ChecksStep({ q, set, next, back, head }: StepProps) {
  return (
    <>
      <p className="qz-eb">Last one</p>
      <h2 className="qz-t" tabIndex={-1} ref={head}>Two quick checks</h2>
      <p className="qsub">LyfeX does not set calorie goals during pregnancy, nursing or eating disorder recovery. A doctor or dietitian can set them with you.</p>
      <label className="qchk"><input type="checkbox" checked={q.pg} onChange={(e) => set({ pg: e.target.checked })} /><span>I am pregnant or nursing</span></label>
      <label className="qchk"><input type="checkbox" checked={q.ed} onChange={(e) => set({ ed: e.target.checked })} /><span>I am recovering from an eating disorder</span></label>
      <p className="qsmall">Leave both empty and tap the button. We work out your numbers here in your browser.</p>
      <Nav onBack={back} next="See my numbers" onNext={next} />
    </>
  )
}

export const STOPS: Record<RefusalCode, { t: string; b: string }> = {
  under_18: { t: 'LyfeX is for adults 18 and over', b: 'Come back when you turn 18. Until then, a doctor or a parent is the right person to set food and training goals.' },
  pregnancy_or_breastfeeding: { t: 'Talk to a clinician first', b: 'LyfeX does not set calorie goals during pregnancy, nursing or eating disorder recovery. A doctor or dietitian can set them with you. You can come back any time.' },
  eating_disorder_history: { t: 'Talk to a clinician first', b: 'LyfeX does not set calorie goals during pregnancy, nursing or eating disorder recovery. A doctor or dietitian can set them with you. You can come back any time.' },
  bmi_unverifiable: { t: 'Add all four numbers', b: 'Age, weight and height start the plan. Go back and fill them in.' },
  bmi_floor: { t: 'Your weight is already low for your height', b: 'LyfeX does not set a calorie deficit at this weight. Build muscle and Feel better are open to you.' },
  goal_bmi_floor: { t: 'That goal is below a healthy weight', b: 'LyfeX does not plan a loss that ends under a BMI of 18.5. Go back and pick a smaller amount, or choose another goal.' },
}

export function StopStep({ code, back, onExit, head }: { code: RefusalCode; back: () => void; onExit: () => void; head: StepProps['head'] }) {
  const s = STOPS[code]
  return (
    <>
      <p className="qz-eb">No numbers</p>
      <h2 className="qz-t" tabIndex={-1} ref={head}>{s.t}</h2>
      <p className="qgive qstop">{s.b}</p>
      <p className="qsmall">Nothing was saved. Your answers were only in this browser.</p>
      <div className="qnav">
        <button className="qlink" type="button" onClick={back}>Back</button>
        <button className="lx-outline" type="button" onClick={onExit}>Back to site</button>
      </div>
    </>
  )
}
