// One copy of the plan prices, taken from entitlements/table.py PLAN_PRICES (LyfeX repo), matched to Play Dec 7, 2026.
// TODO: generate this file from PLAN_PRICES (web-quiz-v1 section 5.3) so the site never holds a second copy by hand.
export const PLAN_PRICES = {
  pro: { monthly: '14.99', yearly: '99.99', yearlyPerMonth: '8.33', save: '79' },
  elite: { monthly: '29.99', yearly: '179.99', yearlyPerMonth: '15.00', save: '179' },
} as const
