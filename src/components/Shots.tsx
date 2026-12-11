import pace from '../assets/app/g-pace.png'
import ready from '../assets/app/g-ready.png'
import coach from '../assets/app/g-coach.png'
import planday from '../assets/app/g-planday-crop.png'
import onething from '../assets/app/g-onething.png'

// Real app screens (Widgetbook goldens), never redrawn. Cropped by CSS to the part that matters.
const IMG = { pace, ready, coach, planday, onething }
export type ShotId = keyof typeof IMG
export const ALT: Record<ShotId, string> = {
  pace: 'The app pace screen, choosing a pace for losing fat',
  ready: 'The app screen that says your week is built',
  coach: 'The Coach in the app',
  planday: 'The food card for a day in the app, with sample values',
  onething: 'The one next thing card in the app, with a check on whether it worked',
}

export function Shot({ id, className = '' }: { id: ShotId; className?: string }) {
  return <div className={`shot ${className}`.trim()}><img src={IMG[id]} alt={ALT[id]} loading="lazy" decoding="async" width={369} height={905} /></div>
}
