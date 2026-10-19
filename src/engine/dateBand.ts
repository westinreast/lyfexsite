// Date band for a lose-fat goal. Spec: onboarding-data-map-v1 section 6.3.
//   weeks = ceil(remaining lb / clamped rate); band is +-2 weeks under 12.0 weeks, +-4 from 12.0;
//   the 16-week reachable rule applies only above 16 weeks. Pure arithmetic, no chart, no bare date.
export interface DateBand {
  weeks: number
  bandWeeks: 2 | 4
  /** true when the goal is further than 16 weeks out */
  beyondHorizon: boolean
  /** lb reachable by week 16 at this pace (only meaningful when beyondHorizon) */
  lbBy16: number
}

export function dateBand(remainingLb: number, cappedLbPerWeek: number): DateBand {
  const rate = Math.abs(cappedLbPerWeek)
  const exact = rate > 0 ? remainingLb / rate : Infinity
  const weeks = Math.ceil(exact - 1e-9)
  return {
    weeks,
    bandWeeks: exact < 12 ? 2 : 4,
    beyondHorizon: exact > 16,
    lbBy16: Math.floor(16 * rate),
  }
}
