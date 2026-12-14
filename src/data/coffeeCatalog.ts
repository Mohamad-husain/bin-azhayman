export type ProductId = 'arabic' | 'turkish' | 'espresso' | 'heritage';
export type UpsellId = 'chocolate' | 'tea';

export interface CoffeeProduct {
  id: ProductId;
  name: string;
  origin: string;
  notes: string;
  ingredients: string;
  color: string;
  roast: number;
  grind: number;
  tool: number;
  brew: number;
  phase: string;
  persona: string;
  steps: string[];
}

export interface UpsellProduct {
  id: UpsellId;
  name: string;
  color: string;
}

export interface QuizQuestion {
  title: string;
  answers: string[];
  weights: number[][];
}

export const IDS: readonly ProductId[] = ['arabic', 'turkish', 'espresso', 'heritage'];
export const GRINDS = ['ناعم جداً', 'ناعم', 'متوسط'] as const;
export const TOOLS = ['الكنكة', 'الدلة', 'ماكينة الإسبريسو'] as const;
export const PAIRINGS = [
  'مع هيل مطحون وبجانب التمر.',
  'في فنجان صغير بعد أن تستقر الرواسب.',
  'سادة أو مع حليب مبخّر.',
] as const;
export const RATIOS = [
  '٧ غم بن لكل ٧٠ مل ماء',
  '١٠ غم بن لكل ١٥٠ مل ماء',
  '١٨ غم بن لاستخلاص نحو ٣٦ غم إسبريسو',
] as const;

export const PRODUCTS: Record<ProductId, CoffeeProduct> = {
  arabic: {
    id: 'arabic',
    name: 'قهوة عربية',
    origin: 'من تقاليد الضيافة العربية',
    notes: 'هيل عطري وتحميص متوازن',
    ingredients: 'بن محمّص وهيل حسب الرغبة',
    color: '#b5263d',
    roast: 0.52,
    grind: 1,
    tool: 1,
    brew: 3.2,
    phase: 'متوسط',
    persona: 'الأصيلة بالهيل',
    steps: [
      'اطحن البن ناعماً. حضّر ١٠ غم لكل ١٥٠ مل ماء.',
      'سخّن الماء في الدلة وأضف البن ثم خفّض النار.',
      'اترك الرواسب تستقر، ثم أضف الهيل واسكب في فناجين صغيرة.',
    ],
  },
  turkish: {
    id: 'turkish',
    name: 'قهوة تركية',
    origin: 'على الطريقة العثمانية',
    notes: 'كاكاو محمّص وقوام كثيف',
    ingredients: 'بن محمّص مطحون ناعماً جداً',
    color: '#da6575',
    roast: 0.65,
    grind: 0,
    tool: 0,
    brew: 3.9,
    phase: 'متوسط مائل للغامق',
    persona: 'الغنية ذات الرغوة',
    steps: [
      'ضع ٧ غم من البن الناعم جداً مع ٧٠ مل ماء بارد في الكنكة.',
      'حرّك مرة واحدة وسخّن على نار هادئة حتى ترتفع الرغوة.',
      'ارفع الكنكة قبل الفوران واسكب برفق.',
    ],
  },
  espresso: {
    id: 'espresso',
    name: 'قهوة إسبريسو',
    origin: 'على طريقة المقاهي الإيطالية',
    notes: 'شوكولاتة داكنة ومكسرات محمّصة',
    ingredients: 'حبوب بن محمّصة',
    color: '#902139',
    roast: 0.79,
    grind: 2,
    tool: 2,
    brew: 2.7,
    phase: 'غامق',
    persona: 'القوية والغنية بالنكهات',
    steps: [
      'اطحن ١٨ غم من البن بدرجة متوسطة إلى ناعمة.',
      'وزّع البن في سلة الماكينة واكبسه باستواء.',
      'استخلص نحو ٣٦ غم في ٢٥–٣٠ ثانية. قدّمه سادة أو أضف حليباً.',
    ],
  },
  heritage: {
    id: 'heritage',
    name: 'خلطة بن ازحيمان الخاصة',
    origin: 'وصفة من تقاليد عائلة ازحيمان',
    notes: 'خلطة متوارثة وسر لا يقلد',
    ingredients: 'مزيج بن محمّص بوصفة الدار',
    color: '#c84b68',
    roast: 0.55,
    grind: 1,
    tool: 1,
    brew: 3.4,
    phase: 'متوسط',
    persona: 'المتوازنة بنكهة الدار',
    steps: [
      'اطحن خلطة الدار ناعماً.',
      'ابدأ بنسبة ١٠ غم بن إلى ١٥٠ مل ماء وحضّرها في الدلة على نار هادئة.',
      'دع البن يستقر، ثم صبّه وعدّل النسبة في الفنجان التالي حسب ذوقك.',
    ],
  },
};

export const UPSELLS: Record<UpsellId, UpsellProduct> = {
  chocolate: {
    id: 'chocolate',
    name: 'شوكولاتة ازحيمان',
    color: '#da6575',
  },
  tea: {
    id: 'tea',
    name: 'شاي أسود',
    color: '#b5263d',
  },
};

// Column order is IDS. Preparation carries the strongest preference.
export const QUESTIONS: QuizQuestion[] = [
  {
    title: 'كيف تحب تشرب قهوتك؟',
    answers: ['سادة', 'مع حليب', 'مع سكر', 'مع هيل'],
    weights: [
      [2, 2, 2, 3],
      [0, 0, 6, 1],
      [0, 5, 1, 2],
      [6, 1, 0, 3],
    ],
  },
  {
    title: 'شو درجة القوة اللي تفضلها؟',
    answers: ['خفيفة', 'متوسطة', 'قوية «بتعبي الراس»'],
    weights: [
      [4, 0, 0, 3],
      [3, 2, 1, 5],
      [0, 4, 5, 1],
    ],
  },
  {
    title: 'شو النكهات اللي بتحبها؟',
    answers: ['شوكولاتة وكاكاو', 'فواكه وحمضيات', 'مكسرات', 'توابل وهيل'],
    weights: [
      [0, 4, 5, 2],
      [2, 0, 1, 5],
      [1, 2, 3, 5],
      [6, 1, 0, 3],
    ],
  },
  {
    title: 'كيف بتعمل قهوتك؟',
    answers: ['الكنكة', 'الدلة', 'ماكينة إسبريسو', 'قهوة سريعة التحضير'],
    weights: [
      [0, 9, 0, 3],
      [9, 0, 0, 5],
      [0, 0, 9, 1],
      [2, 1, 0, 6],
    ],
  },
  {
    title: 'شو الوقت اللي بتفضله لشرب القهوة؟',
    answers: ['الصبح', 'بعد الغدا', 'المسا'],
    weights: [
      [1, 2, 3, 2],
      [2, 3, 1, 2],
      [3, 1, 0, 3],
    ],
  },
];

export function productLine(id: ProductId): string {
  const item = PRODUCTS[id];
  return item.name;
}

export function quizMatch(answers: number[]): ProductId {
  const totals = [0, 0, 0, 0];
  let method = [0, 0, 0, 0];
  const limit = Math.min(answers.length, QUESTIONS.length);
  for (let question = 0; question < limit; question += 1) {
    const choice = answers[question];
    const weights = QUESTIONS[question].weights;
    if (choice < 0 || choice >= weights.length) continue;
    const row = weights[choice];
    for (let index = 0; index < totals.length; index += 1) {
      totals[index] += row[index];
    }
    if (question === 3) {
      method = row;
    }
  }
  let winner = 0;
  for (let index = 1; index < totals.length; index += 1) {
    if (
      totals[index] > totals[winner] ||
      (totals[index] === totals[winner] && method[index] > method[winner])
    ) {
      winner = index;
    }
  }
  return IDS[winner];
}

export function quizReasons(id: ProductId, answers: number[]): string[] {
  const productIndex = IDS.indexOf(id);
  if (productIndex < 0) return [];
  const ranked: Array<{ question: number; weight: number }> = [];
  const limit = Math.min(answers.length, QUESTIONS.length);
  for (let question = 0; question < limit; question += 1) {
    const choice = answers[question];
    const weights = QUESTIONS[question].weights;
    if (choice >= 0 && choice < weights.length && weights[choice][productIndex] > 0) {
      ranked.push({ question, weight: weights[choice][productIndex] });
    }
  }
  ranked.sort((first, second) => {
    if (second.weight !== first.weight) return second.weight - first.weight;
    return first.question - second.question;
  });
  return ranked.slice(0, 2).map((entry) => QUESTIONS[entry.question].answers[answers[entry.question]]);
}
