import type { CSSProperties, ReactNode } from 'react'

export function Opt({ on, onClick, children, quiet = false, style, check = false }: {
  on: boolean; onClick: () => void; children: ReactNode; quiet?: boolean; style?: CSSProperties; check?: boolean
}) {
  return (
    <button className={`qo${quiet ? ' quiet' : ''}${check ? ' chk' : ''}`} type="button" aria-pressed={on} onClick={onClick} style={style}>
      {check && <i className="dot" aria-hidden="true" />}<span>{children}</span>
    </button>
  )
}

export function Nav({ onBack, backLabel = 'Back', next = 'Continue', disabled = false, onNext, busy = false }: {
  onBack: () => void; backLabel?: string; next?: string | null; disabled?: boolean; onNext?: () => void; busy?: boolean
}) {
  return (
    <div className="qnav">
      <button className="qlink" type="button" onClick={onBack}>{backLabel}</button>
      {next !== null && <button className="lx-gel gel-sm" type="button" disabled={disabled || busy} onClick={onNext}>{next}</button>}
    </div>
  )
}

/** A typed number with a slider under it. Values are in display units; the caller converts. */
export function NumField({ id, label, value, min, max, step, unit, mid, onChange, hint }: {
  id: string; label: string; value: number | null; min: number; max: number; step: number; unit: string; mid: number
  onChange: (v: number | null) => void; hint?: string
}) {
  const bad = value !== null && (value < min || value > max)
  return (
    <div className="nf">
      <div className="nf-top">
        <label htmlFor={id}>{label}</label>
        <span className="nf-val">
          <input id={id} type="number" inputMode="decimal" min={min} max={max} step={step} aria-invalid={bad} aria-describedby={hint ? `${id}-h` : undefined}
            value={value === null ? '' : value} placeholder="Not set"
            onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} />
          <span className="u">{unit}</span>
        </span>
      </div>
      <input className="nf-range" type="range" aria-label={`${label}, slider`} min={min} max={max} step={step} value={Math.min(max, Math.max(min, value ?? mid))}
        onChange={(e) => onChange(Number(e.target.value))} />
      {hint && <span id={`${id}-h`} className="qsmall">{hint}</span>}
    </div>
  )
}

export function Seg<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: [T, string][]; onChange: (v: T) => void
}) {
  return (
    <div className="seg2" role="group" aria-label={label}>
      {options.map(([v, t]) => <button key={v} type="button" className="qo" aria-pressed={value === v} onClick={() => onChange(v)}>{t}</button>)}
    </div>
  )
}
