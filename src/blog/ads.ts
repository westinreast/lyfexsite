// The LyfeX ads blog posts carry. A new ad is one entry in ADS. A post picks one with `ad:`; without it the first
// ad whose `topic` matches the post's file name or query is used, and otherwise the post's `cta` decides. Every line must be true in the live app: no ratings, user counts, results or urgency.
// Screens are real app renders with demo data (the Play listing renders and widgetbook goldens), in src/assets/blog/.

export const SHOTS = {
  burn: { file: 'burn.webp', w: 440, h: 581, alt: 'LyfeX fuel screen with demo data: daily burn learned from weight and food' },
  overload: { file: 'overload.webp', w: 440, h: 563, alt: 'LyfeX workout with demo data: a load goes up and the reason is written under it' },
  deload: { file: 'deload.webp', w: 369, h: 597, alt: 'LyfeX program settings with demo data: the deload week of a training block' },
  food: { file: 'food.webp', w: 440, h: 594, alt: 'LyfeX food log with demo data: calories, protein, carbs and fat' },
  readiness: { file: 'readiness.webp', w: 440, h: 602, alt: 'LyfeX readiness screen with demo data: sleep, HRV and resting heart rate' },
}

export interface Ad { headline: string; line: string; shot: keyof typeof SHOTS; to: 'play' | 'calculator'; topic?: RegExp }

export const ADS: Record<string, Ad> = {
  burn: { headline: 'Your burn, measured', line: 'After two weeks or more of steady weigh-ins and food logs, LyfeX can measure your daily burn.', shot: 'burn', to: 'play', topic: /tdee|maintenance calories|maintenance-calories/i },
  overload: { headline: 'It tells you when to add weight', line: 'Each load moves up or down from how your last sets felt, and says why.', shot: 'overload', to: 'play', topic: /overload|add weight/i },
  deload: { headline: 'Deloads planned in', line: 'Training blocks can schedule a lighter week, and you can see which one it is.', shot: 'deload', to: 'play', topic: /deload/i },
  food: { headline: 'Food logging, your way', line: 'Log by voice, text or barcode and see calories, protein, carbs and fat.', shot: 'food', to: 'play', topic: /macro|protein|food log/i },
  readiness: { headline: 'Your watch, put to work', line: 'Sleep, HRV and resting heart rate become a readiness number each morning.', shot: 'readiness', to: 'play', topic: /readiness|hrv|sleep|recovery/i },
  numbers: { headline: 'Your numbers to start', line: 'A free calorie and macro calculator. No account or email needed.', shot: 'food', to: 'calculator' },
}

export const CTAS = ['calculator', 'quiz', 'app'] as const
export type Cta = (typeof CTAS)[number]

const BY_CTA: Record<Cta, string> = { calculator: 'numbers', quiz: 'overload', app: 'burn' }
export function adFor(post: { slug: string; query: string; cta: string; ad?: string }): Ad {
  if (post.ad && ADS[post.ad]) return ADS[post.ad]
  const about = `${post.slug.replace(/-/g, ' ')} ${post.query}`
  return Object.values(ADS).find((a) => a.topic?.test(about)) ?? ADS[BY_CTA[post.cta as Cta] ?? 'burn']
}

/** The card after the sources. */
export const END: Record<Cta, { headline: string; line: string; button: string }> = {
  calculator: { headline: 'Work out your numbers', line: 'Calories and macros from your height, weight, age and activity. Free, no account.', button: 'Open the calculator' },
  quiz: { headline: 'Start with your numbers', line: 'Six questions or fewer. Calories and macros on the page.', button: 'Take the quiz' },
  app: { headline: 'What makes you different?', line: 'Training, food and readiness in one Android app. Free to start.', button: 'Get LyfeX on Google Play' },
}
