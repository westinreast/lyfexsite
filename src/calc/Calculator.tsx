import { useEffect, useLayoutEffect, useState } from 'react'
import { Footer, Nav } from '../components/Chrome'
import { PLAY_URL } from '../content'
import { minSafeCalories } from '../engine'
import { ACT } from '../quiz/data'
import { NumField, Opt, Seg } from '../quiz/controls'
import { DIRECTION_LINE, fmtRate, num, rangeLine, usualLine, weightUnit } from '../quiz/format'
import { KG_PER_LB, METRIC_LIMITS, type Result } from '../quiz/logic'
import { HeightField } from '../quiz/steps/Numbers'
import { STOPS } from '../quiz/steps/Last'
import { MacroStats } from '../quiz/steps/Result'
import { CALC_FAQ, SECTIONS } from './copy'
import { EmailCard } from './EmailCard'
import { MACRO_MAIL_URL } from './mail'
import { SummaryBar } from './SummaryBar'
import { compute, EXAMPLE, load, PERSONAL, save, stillExample, type CalcGoal, type CalcInput, type Outcome } from './model'

const GOALS: [CalcGoal, string][] = [['lose', 'Lose fat'], ['hold', 'Hold'], ['build', 'Build muscle']]

function Inputs({ i, set }: { i: CalcInput; set: (p: Partial<CalcInput>) => void }) {
  const metric = i.units === 'metric'
  const out = compute(i)
  return (
    <div className="lx-card qz mc-in" id="mc-form">
      <div className="qz-row">
        <h2 className="qz-eb">About you</h2>
        <Seg label="Units" value={i.units} options={[['imperial', 'lb, ft'], ['metric', 'kg, cm']]} onChange={(v) => set({ units: v })} />
      </div>
      <Seg label="Sex" value={i.sex} options={[['Male', 'Male'], ['Female', 'Female']]} onChange={(v) => set({ sex: v })} />
      <NumField id="mc-age" label="Age" value={i.age} min={10} max={100} step={1} unit="years" mid={35} onChange={(v) => set({ age: v })} />
      <HeightField units={i.units} heightIn={i.heightIn} onChange={(v) => set({ heightIn: v })} />
      <NumField id="mc-w" label="Weight" value={i.weightLb === null ? null : metric ? Math.round(i.weightLb * KG_PER_LB * 10) / 10 : i.weightLb}
        min={metric ? METRIC_LIMITS.kg[0] : 80} max={metric ? METRIC_LIMITS.kg[1] : 500} step={metric ? 0.5 : 1} unit={weightUnit(i.units)} mid={metric ? 75 : 170}
        onChange={(v) => set({ weightLb: v === null ? null : metric ? v / KG_PER_LB : v })} />
      <fieldset className="qfs"><legend>Away from training, how much do you move?</legend>
        <div className="qz-opts two keep">
          {ACT.map(([k, t]) => <Opt key={k} check on={i.act === k} onClick={() => set({ act: k })}>{t}</Opt>)}
        </div>
      </fieldset>
      <fieldset className="qfs"><legend>Goal</legend>
        <div className="mc-goals">{GOALS.map(([k, t]) => <Opt key={k} on={i.goal === k} onClick={() => set({ goal: k })}>{t}</Opt>)}</div>
      </fieldset>
      {out.kind === 'ok' && out.stops.length > 0 && (
        <fieldset className="qfs"><legend>Pace</legend>
          <div className="qz-opts two keep">
            {out.stops.map((s) => <Opt key={s} on={Math.abs(s - out.pace) < 1e-9} onClick={() => set({ pace: s })}>{fmtRate(s, i.units)}</Opt>)}
          </div>
        </fieldset>
      )}
      <fieldset className="qfs" id="mc-last"><legend>Two checks</legend>
        <label className="qchk"><input type="checkbox" checked={i.pg} onChange={(e) => set({ pg: e.target.checked })} /><span>I am pregnant or nursing</span></label>
        <label className="qchk"><input type="checkbox" checked={i.ed} onChange={(e) => set({ ed: e.target.checked })} /><span>I am recovering from an eating disorder</span></label>
      </fieldset>
    </div>
  )
}

/** Said when the daily floor, not the pace, decided the number. */
function floorLine(r: Result, sex: string): string {
  const floor = minSafeCalories(sex)
  return r.direction === 'lose' && r.calories === floor ? `${num(floor)} kcal is the lowest daily goal shown here, so the pace may be slower than the one picked.` : ''
}

function Results({ out, i, left }: { out: Outcome; i: CalcInput; left: string }) {
  if (out.kind === 'refused') {
    const s = STOPS[out.code]
    const body = out.code === 'bmi_floor' ? 'LyfeX does not set a calorie deficit at this weight. Hold and Build muscle are open to you.' : s.b
    return (
      <div className="lx-card res-card" role="status">
        <p className="qz-eb">No numbers</p>
        <h2 className="qz-t">{s.t}</h2>
        <p className="qgive qstop">{body}</p>
      </div>
    )
  }
  if (out.kind === 'invalid') {
    return (
      <div className="lx-card res-card" role="status">
        <p className="qz-eb">Your numbers</p>
        <p className="qsub">Fill in {rangeLine(i.units)}.</p>
      </div>
    )
  }
  const r = out.r
  const floor = floorLine(r, i.sex)
  return (
    <div className="lx-card res-card">
      {left && <p className="mc-example">Still the example: {left}. Set {left.includes(' ') ? 'them' : 'it'} to see your numbers.</p>}
      <dl className="mc-kcal" aria-live="polite">
        <div><dt>Maintenance calories (TDEE)</dt><dd className="mc-tdee"><span>{num(r.tdee)}</span> kcal a day</dd></div>
        <div><dt>Goal calories</dt><dd className="res-kcal mc-goal"><span>{num(r.calories)}</span> kcal a day</dd></div>
      </dl>
      <p className="res-sub">{usualLine(r)} {floor || DIRECTION_LINE[r.direction]}</p>
      <MacroStats r={r} />
      <p className="qsmall">Estimates, not medical advice.</p>
    </div>
  )
}

export function Calculator({ start }: { start: (card: string | null) => void }) {
  // The build draws the example; a returning visitor's own inputs come in right after, before anything is typed.
  const [i, setI] = useState<CalcInput>(EXAMPLE)
  // Which of sex, age, height and weight are the visitor's own. A saved visit counts as all four.
  const [own, setOwn] = useState<ReadonlySet<string>>(new Set())
  useLayoutEffect(() => {
    let saved: CalcInput | null = null
    try { saved = load(window.localStorage) } catch { /* storage off */ }
    if (saved) { setI(saved); setOwn(new Set(PERSONAL)) }
  }, [])
  useEffect(() => { document.documentElement.classList.remove('boot-saved') }, [])
  const set = (p: Partial<CalcInput>) => {
    const next = { ...i, ...p }
    setI(next)
    const mine = new Set([...own, ...Object.keys(p)])
    setOwn(mine)
    // Remembered only once it is all theirs, so a saved visit never carries an example value.
    if (!stillExample(mine) || next.pg || next.ed) try { save(window.localStorage, next) } catch { /* storage off */ }
  }
  const out = compute(i)
  const left = stillExample(own)
  const base = import.meta.env.BASE_URL
  return (
    <div className="lx-backdrop page">
      <Nav onQuiz={() => start(null)} />
      <div className="wrap">
        <section className="blk first">
          <p className="eyebrow">Free calculator</p>
          <h1 className="h-hero">Calorie and macro calculator</h1>
          <p className="sub">Your maintenance calories (TDEE), a daily goal and your protein, carbs and fat. Results change as you type. No account or email needed.</p>
          <div className="res mc">
            <Inputs i={i} set={set} />
            <div className="res-side">
              <div id="mc-results"><Results out={out} i={i} left={left} /></div>
              {MACRO_MAIL_URL && out.kind === 'ok' && !left && <EmailCard r={out.r} />}
              {MACRO_MAIL_URL && left && <p className="qsmall">Set your {left} and you can have the numbers emailed.</p>}
            </div>
          </div>
        </section>
        {SECTIONS.map((s) => (
          <section key={s.h} className="blk prose">
            <h2 className="h2">{s.h}</h2>
            {s.p.map((t) => <p key={t}>{t}</p>)}
          </section>
        ))}
        <section className="blk faq">
          <p className="eyebrow">Questions</p>
          {CALC_FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>
        <section className="final">
          <h2 className="h2">Want it to keep up with you?</h2>
          <div className="cta-row mc-cta">
            <a className="lx-gel btn" href={PLAY_URL}>Get LyfeX on Google Play</a>
            <a className="lx-outline btn" href={`${base}#quiz`}>Take the quiz</a>
          </div>
        </section>
        <Footer />
      </div>
      {out.kind === 'ok' && <SummaryBar r={out.r} example={!!left} />}
    </div>
  )
}
