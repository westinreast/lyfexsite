// The text under the calculator. Every number here is one the engine uses (engine/constants, engine/firstNumber).
export const SECTIONS: { h: string; p: string[] }[] = [
  {
    h: 'What TDEE is',
    p: [
      'TDEE means total daily energy expenditure: the energy you use in a day, from staying alive, moving around and training. Eat about that much and your weight tends to hold. That is why it is also called maintenance calories.',
      'Eat below it and you tend to lose weight. Eat above it and you tend to gain.',
    ],
  },
  {
    h: 'How the numbers are worked out',
    p: [
      'First, resting energy from the Mifflin-St Jeor formula: 10 times your weight in kg, plus 6.25 times your height in cm, minus 5 times your age, then plus 5 for men or minus 161 for women.',
      'Second, that is multiplied by how much you move: 1.2 mostly sitting, 1.375 on your feet some, 1.55 moving most of the day, 1.725 hard physical work. The result is your maintenance.',
      'Third, your goal. A pound of weekly change is counted as 3,500 kcal, so half a pound a week is 250 a day. The fastest loss offered is 1 percent of body weight a week, and no daily goal goes under 1,200 kcal for women or 1,500 for men.',
      'Last, the split. Protein is set from your weight, fat starts at 25 to 30 percent of calories and stays at 0.5 g per kg or more, and carbs take what is left.',
    ],
  },
  {
    h: 'How much protein',
    p: [
      'This calculator uses 2.2 g per kg of body weight a day when losing fat, 1.8 g when building muscle, and 1.4 g when holding, or 1.0 g if you mostly sit.',
      'At a BMI of 30 or more it works from an adjusted body weight, so the number does not run away with total weight.',
    ],
  },
  {
    h: 'Why a calculator is only a start',
    p: [
      'A formula is fitted to groups of people. Two people with the same age, height, weight and activity can burn different amounts, and your own burn changes as your weight and habits change.',
      'A measured burn is better: what you ate set against how your weight actually moved, over weeks. LyfeX starts from the number above and re-checks it every week from your own weigh-ins and meals.',
    ],
  },
]

export const CALC_FAQ: [string, string][] = [
  ['Is this calculator free?', 'Yes. The numbers show on this page with no account and no email.'],
  ['What happens to what I type?', 'It is worked out in your browser and remembered there for next time. If you ask for the email, we get your email address and the result numbers, not your age, sex, height or weight.'],
  ['Why is there no number for some people?', 'LyfeX does not set calorie goals for anyone under 18, during pregnancy or nursing, or in eating disorder recovery. It also does not set a deficit when weight is already low for height.'],
  ['How fast should I lose fat?', 'Slower is easier to keep. The calculator starts at half a pound a week, or one pound from 200 lb, and never offers more than 1 percent of body weight a week.'],
  ['Is this medical advice?', 'No. LyfeX is not a medical device. The numbers are estimates. Ask a doctor or dietitian about your own health.'],
]
