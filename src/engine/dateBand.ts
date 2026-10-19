// Date band: ported from nutrition/pace.py:date_band (spec onboarding-data-map-v1 section 6.3).
// Rate is clamped once at the start weight. Band is +-2 weeks under 12.0 weeks, +-4 from 12.0;
// the 16-week reachable rule applies only above 16.0. Same 1e-9 slack as Python (3.6/0.3 is 12.000000000000002).
import { clampPaceToSafety } from './safety'

const DATE_HORIZON_WEEKS = 16
const DATE_BAND_SWITCH_WEEKS = 12
const WEEK_EPS = 1e-9

export interface DateBand {
  remainingLb: number
  clampedRateLbPerWeek: number
  isCapped: boolean
  weeksExact: number
  weeks: number
  bandHalfWidthWeeks: 2 | 4
  horizonExceeded: boolean
  reachableLbByWeek16: number | null
}

export function dateBand(remainingLb: number, targetLbPerWeek: number, bodyweightLb: number): DateBand | null {
  const remaining = Math.abs(Number(remainingLb || 0))
  const requested = Number(targetLbPerWeek || 0)
  const bw = Number(bodyweightLb || 0)
  if (![remaining, requested, bw].every(Number.isFinite)) return null
  const c = clampPaceToSafety(requested, bw)
  const rate = Math.abs(c.cappedLbPerWeek)
  if (remaining <= 0 || rate <= 0) return null
  const weeksExact = remaining / rate
  const exceeded = weeksExact > DATE_HORIZON_WEEKS + WEEK_EPS
  const short = weeksExact < DATE_BAND_SWITCH_WEEKS - WEEK_EPS
  return {
    remainingLb: remaining,
    clampedRateLbPerWeek: rate,
    isCapped: c.isCapped,
    weeksExact,
    weeks: Math.ceil(weeksExact - WEEK_EPS),
    bandHalfWidthWeeks: short ? 2 : 4,
    horizonExceeded: exceeded,
    reachableLbByWeek16: exceeded ? Math.floor(DATE_HORIZON_WEEKS * rate + WEEK_EPS) : null,
  }
}
