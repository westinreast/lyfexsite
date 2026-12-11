import type { Ref } from 'react'
import type { QState } from '../logic'

export interface StepProps {
  q: QState
  set: (p: Partial<QState>) => void
  next: () => void
  back: () => void
  head: Ref<HTMLHeadingElement>
  /** "Question n of N" for the eyebrow */
  count: string
}
