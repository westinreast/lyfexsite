import pace from '../assets/app/g-pace.png'
import ready from '../assets/app/g-ready.png'
import coach from '../assets/app/g-coach.png'
import planday from '../assets/app/g-planday-crop.png'
import onething from '../assets/app/g-onething.png'
import patterns from '../assets/app/g-patterns.webp'

// Real app screens (Widgetbook goldens and the Play listing renders, demo data), never redrawn. Each is shown through a crop window (top, height in image pixels at 369 wide).
const IMG = { pace, ready, coach, planday, onething, patterns }
export type ShotId = keyof typeof IMG
export const ALT: Record<ShotId, string> = {
  pace: 'The app pace screen, choosing a pace for losing fat',
  ready: 'The app screen that says your week is built',
  coach: 'The Coach in the app',
  planday: 'The food card for a day in the app, with sample values',
  onething: 'The one next thing card in the app, with a check on whether it worked',
  patterns: 'The Patterns screen in the app with demo data: strength runs higher after 7 hour nights, plus recent shifts in heart rate, sleep and HRV',
}
export const CROP: Record<ShotId, [number, number]> = {
  pace: [30, 600], ready: [0, 395], coach: [0, 560], planday: [0, 222], onething: [350, 200], patterns: [0, 457],
}
const W = 369
// Image height at 369 wide. patterns is the top of the screen only.
const HEIGHT: Partial<Record<ShotId, number>> = { patterns: 457 }
const THREE_CROP: Partial<Record<ShotId, [number, number]>> = { ready: [60, 330] }

export function Shot({ id, className = '', card = false }: { id: ShotId; className?: string; card?: boolean }) {
  const [top, h] = (card && THREE_CROP[id]) || CROP[id]
  return (
    <div className={`shot ${className}`.trim()}>
      <div className="win" style={{ aspectRatio: `${W}/${h}` }}>
        <img src={IMG[id]} alt={ALT[id]} decoding="async" loading={id === 'patterns' ? 'lazy' : undefined} width={W} height={HEIGHT[id] ?? 905} style={{ marginTop: `${(-top / W) * 100}%` }} />
      </div>
    </div>
  )
}
