import { useState } from 'react'
import { ACT } from '../data'
import { KG_PER_LB, type QState } from '../logic'
import { fmtHeight, fmtWeight, weightUnit } from '../format'
import { NumField, Nav, Opt, Seg } from '../controls'
import type { StepProps } from './types'

const kg = (lb: number) => Math.round(lb * KG_PER_LB * 10) / 10
const IN_PER_CM = 1 / 2.54

export const numbersValid = (q: QState) =>
  q.age !== null && q.age >= 10 && q.age <= 100 && q.heightIn !== null && q.heightIn >= 48 && q.heightIn <= 90 &&
  q.weightLb !== null && q.weightLb >= 80 && q.weightLb <= 500

function BodyComp({ q, set }: Pick<StepProps, 'q' | 'set'>) {
  const [open, setOpen] = useState(false)
  const metric = q.units === 'metric'
  const waist = q.waistIn === null ? null : metric ? Math.round(q.waistIn * 2.54) : q.waistIn
  return (
    <div className="bc">
      <button type="button" className="bcrow" aria-expanded={open} aria-controls="bc-body" onClick={() => setOpen(!open)}>
        <span>Body composition</span><span className="tg">Optional</span><span className="chev" aria-hidden="true">{open ? 'Hide' : 'Show'}</span>
      </button>
      {open && (
        <div id="bc-body" className="bc-body">
          <Seg label="Measurement" value={q.bodyKind} options={[['waist', 'Waist'], ['fat', 'Body fat']]} onChange={(v) => set({ bodyKind: v })} />
          {q.bodyKind === 'waist'
            ? <NumField id="n-waist" label="Waist" value={waist} min={metric ? 51 : 20} max={metric ? 160 : 63} step={1} unit={metric ? 'cm' : 'in'} mid={metric ? 86 : 34}
                onChange={(v) => set({ waistIn: v === null ? null : metric ? v * IN_PER_CM : v })} />
            : <NumField id="n-bf" label="Body fat" value={q.bodyFatPct} min={5} max={55} step={1} unit="%" mid={25} onChange={(v) => set({ bodyFatPct: v })} />}
          <button type="button" className="qlink" onClick={() => set(q.bodyKind === 'waist' ? { waistIn: null } : { bodyFatPct: null })}>Clear</button>
          <p className="qsmall">A scale or tape is enough. Skip it and we estimate.</p>
          <p className="qsmall">Stays in this browser. Your calories and macros do not change.</p>
        </div>
      )}
    </div>
  )
}

export function NumbersStep({ q, set, next, back, head }: StepProps) {
  const metric = q.units === 'metric'
  const ft = q.heightIn === null ? null : Math.floor(Math.round(q.heightIn) / 12)
  const inch = q.heightIn === null ? null : Math.round(q.heightIn) % 12
  return (
    <>
      <div className="qz-row">
        <p className="qz-eb">About you</p>
        <Seg label="Units" value={q.units} options={[['imperial', 'lb, ft'], ['metric', 'kg, cm']]} onChange={(v) => set({ units: v })} />
      </div>
      <h2 className="qz-t" tabIndex={-1} ref={head}>A few numbers about you</h2>
      <Seg label="Sex" value={q.sex} options={[['Male', 'Male'], ['Female', 'Female']]} onChange={(v) => set({ sex: v })} />
      <NumField id="n-age" label="Age" value={q.age} min={10} max={100} step={1} unit="years" mid={35} onChange={(v) => set({ age: v })} />
      {metric
        ? <NumField id="n-h" label="Height" value={q.heightIn === null ? null : Math.round(q.heightIn * 2.54)} min={122} max={229} step={1} unit="cm" mid={170}
            onChange={(v) => set({ heightIn: v === null ? null : v * IN_PER_CM })} />
        : (
          <div className="nf">
            <div className="nf-top">
              <label htmlFor="n-ft">Height</label>
              <span className="nf-val two">
                <input id="n-ft" type="number" inputMode="numeric" min={4} max={7} aria-label="Height, feet" value={ft ?? ''} placeholder="ft"
                  onChange={(e) => set({ heightIn: e.target.value === '' ? null : Number(e.target.value) * 12 + (inch ?? 0) })} /><span className="u">ft</span>
                <input id="n-in" type="number" inputMode="numeric" min={0} max={11} aria-label="Height, inches" value={inch ?? ''} placeholder="in"
                  onChange={(e) => set({ heightIn: (ft ?? 5) * 12 + Math.min(11, Number(e.target.value || 0)) })} /><span className="u">in</span>
              </span>
            </div>
            <input className="nf-range" type="range" aria-label="Height, slider" aria-valuetext={q.heightIn === null ? 'Not set' : fmtHeight(q.heightIn, 'imperial')}
              min={48} max={90} step={1} value={q.heightIn === null ? 67 : Math.round(q.heightIn)} onChange={(e) => set({ heightIn: Number(e.target.value) })} />
          </div>
        )}
      <NumField id="n-w" label="Weight" value={q.weightLb === null ? null : metric ? kg(q.weightLb) : q.weightLb} min={metric ? 36 : 80} max={metric ? 227 : 500} step={metric ? 0.5 : 1}
        unit={weightUnit(q.units)} mid={metric ? 75 : 170} onChange={(v) => set({ weightLb: v === null ? null : metric ? v / KG_PER_LB : v })} />
      <BodyComp q={q} set={set} />
      <fieldset className="qfs"><legend>Away from training, how much do you move?</legend>
        <div className="qz-opts two keep">
          {ACT.map(([k, t]) => <Opt key={k} check on={q.act === k} onClick={() => set({ act: k })}>{t}</Opt>)}
        </div>
      </fieldset>
      <p className="qsmall">Type a number or drag. Roughly is fine.</p>
      {q.weightLb !== null && !numbersValid(q) && <p className="qsmall" role="status">Check the numbers: age 10 to 100, height {fmtHeight(48, q.units)} to {fmtHeight(90, q.units)}, weight {fmtWeight(80, q.units)} to {fmtWeight(500, q.units)}.</p>}
      <Nav onBack={back} disabled={!numbersValid(q)} onNext={next} />
    </>
  )
}
