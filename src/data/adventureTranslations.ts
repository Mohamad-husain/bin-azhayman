export type AdventureLanguage = 'ar' | 'en' | 'ga';
export const ADVENTURE_LANGUAGE_STORAGE_KEY = 'izheiman-adventure-language';

export type AdventureQuestionCopy = {
  prompt: string;
  answers: string[];
  correct?: number;
  fact: string;
  interactive?: boolean;
};

export type AdventureStageCopy = {
  title: string;
  place: string;
  icon: string;
  questions: AdventureQuestionCopy[];
};

export type AdventureCopy = {
  languageName: string;
  languageLabel: string;
  languageOptions: Record<AdventureLanguage, string>;
  screenTitle: string;
  home: string;
  mission: string;
  routeLabel: string;
  palestine: string;
  ireland: string;
  stagesLabel: string;
  stage: string;
  question: string;
  instructions: string;
  correct: string;
  incorrect: string;
  tryAgain: string;
  nextQuestion: string;
  nextStage: string;
  continueLabel: string;
  checkAnswer: string;
  shareChoice: string;
  rewardLabel: string;
  allQuestionsDone: string;
  rewardDescription: string;
  claimCup: string;
  arrival: string;
  arrivalDescription: string;
  scoreLabel: string;
  scoreOf: string;
  replay: string;
  returnHome: string;
  stages: AdventureStageCopy[];
};

export const ADVENTURE_COPY: Record<AdventureLanguage, AdventureCopy> = {
  ar: {
    languageName: 'العربية', languageLabel: 'لغة اللعبة',
    languageOptions: { ar: 'العربية', en: 'الإنجليزية', ga: 'الأيرلندية' },
    screenTitle: 'مغامرة القهوة', home: 'الرئيسية', mission: 'مهمتك: أوصل القهوة إلى أيرلندا',
    routeLabel: 'مسار القهوة', palestine: 'فلسطين', ireland: 'أيرلندا', stagesLabel: 'مراحل',
    stage: 'المرحلة', question: 'السؤال', instructions: 'أجب إجابة صحيحة لتكمل إلى السؤال التالي وتفتح المرحلة الجديدة',
    correct: 'إجابة صحيحة!', incorrect: 'مش هذه الإجابة. جرّب مرة ثانية؛ ستبقى في المرحلة حتى تكتشف الإجابة الصحيحة.',
    tryAgain: 'حاول مرة أخرى', nextQuestion: 'تابع إلى السؤال التالي', nextStage: 'تابع إلى المرحلة التالية',
    continueLabel: 'تابع', checkAnswer: 'تحقّق من إجابتي', shareChoice: 'أكمل الأسئلة',
    rewardLabel: 'مكافأة إكمال المغامرة', allQuestionsDone: 'أنهيت جميع الأسئلة!',
    rewardDescription: 'أوصلت حكاية القهوة من فلسطين إلى أيرلندا. هذا كوبك الافتراضي تقديراً لإكمال الرحلة.',
    claimCup: 'استلم كوب الرحلة', arrival: 'وصلت الحكاية!',
    arrivalDescription: 'أوصلت القهوة، وحصلت على كوب رحلتك. شكراً لأنك حملت مذاق فلسطين معك.',
    scoreLabel: 'الإجابات الصحيحة', scoreOf: 'من', replay: 'أعد المغامرة', returnHome: 'العودة إلى الرئيسية',
    stages: [
      { title: 'حكاية فلسطين', place: 'فلسطين · نقطة الانطلاق', icon: '🇵🇸', questions: [
        { prompt: 'بماذا تشتهر فلسطين من خيرات الأرض؟', answers: ['حبوب الكاكاو', 'الزيتون وزيت الزيتون', 'أشجار القيقب'], correct: 1, fact: 'شجرة الزيتون جزء أصيل من أرض فلسطين وحكايات أهلها.' },
        { prompt: 'أيّ مشروب يرتبط بكرم الضيافة في فلسطين؟', answers: ['الشاي المثلّج', 'عصير التفاح فقط', 'القهوة العربية'], correct: 2, fact: 'تُقدَّم القهوة للضيف بمحبة، وتبدأ معها أحاديث وحكايات.' },
      ] },
      { title: 'سرّ القهوة', place: 'على الطريق · حكاية البنّ', icon: '☕', questions: [
        { prompt: 'ما المكوّن الأساسي للقهوة؟', answers: ['حبوب البن المحمّصة', 'أوراق النعناع', 'حبوب القمح'], correct: 0, fact: 'تبدأ القهوة من حبوب البن؛ ويغيّر التحميص والطحن مذاقها ورائحتها.' },
        { prompt: 'بماذا نطحن حبوب القهوة قبل تحضيرها؟', answers: ['بمصفاة الشاي', 'بميزان المطبخ', 'بمطحنة القهوة'], correct: 2, fact: 'تُستخدم المطحنة لتجهيز البن، وتختلف درجة الطحن حسب طريقة التحضير.' },
        { prompt: 'في ماذا تُقدَّم القهوة العربية عادةً؟', answers: ['في كأس طويل', 'في فناجين صغيرة', 'في إبريق كبير للشرب مباشرة'], correct: 1, fact: 'تُسكب القهوة العربية في فناجين صغيرة، وغالباً من الدلّة.' },
      ] },
      { title: 'قهوة بن ازحيمان', place: 'اختيار الحملة · قهوة عربية', icon: '✦', questions: [
        { prompt: 'ما المنتج الذي اخترناه ليحمل مذاق فلسطين إلى أيرلندا؟', answers: ['القهوة العربية', 'الشوكولاتة', 'الشاي الأخضر'], correct: 0, fact: 'اخترنا القهوة العربية من بن ازحيمان لتكون سفيرة الحملة وحكايتها.' },
        { prompt: 'ما الذي نريد أن يتعرّف عليه الناس من خلال هذا المنتج؟', answers: ['طريقة زراعة الشاي', 'حلويات أيرلندية تقليدية', 'نكهة القهوة وحكاية الضيافة الفلسطينية'], correct: 2, fact: 'المنتج هنا أكثر من فنجان؛ إنه فرصة لمشاركة نكهة وثقافة فلسطينية.' },
      ] },
      { title: 'مرحباً أيرلندا', place: 'أيرلندا · الوجهة تقترب', icon: '🇮🇪', questions: [
        { prompt: 'ما عاصمة أيرلندا؟', answers: ['باريس', 'دبلن', 'لندن'], correct: 1, fact: 'دبلن هي عاصمة أيرلندا وأكبر مدنها.' },
        { prompt: 'ما اللغة المستخدمة على نطاق واسع في أيرلندا؟', answers: ['الإنجليزية', 'العربية', 'الإيطالية'], correct: 0, fact: 'الإنجليزية مستخدمة على نطاق واسع في أيرلندا، والإيرلندية أيضاً لغة رسمية.' },
      ] },
      { title: 'مذاق من فلسطين', place: 'رسالة الحملة · من فلسطين إلى أيرلندا', icon: '♥', questions: [
        { prompt: 'ماذا تعبّر عنه عبارة «مذاق من فلسطين» في حملتنا؟', answers: ['اسم مدينة في أيرلندا', 'نوع جديد من المطاحن', 'نكهة القهوة وحكاية الثقافة والضيافة الفلسطينية'], correct: 2, fact: '«مذاق من فلسطين» دعوة لاكتشاف نكهة القهوة وما تحمله من حكاية وهوية.' },
        { prompt: 'والآن نود أن نعرف عنك: هل جرّبت القهوة الفلسطينية من قبل؟', answers: ['نعم، جرّبتها', 'ليس بعد، وأحب أن أجرّبها', 'أحب القهوة وأرغب باكتشافها'], interactive: true, fact: 'شكراً لمشاركتنا! نأمل أن يكون هذا الفنجان بداية حكاية جديدة.' },
      ] },
    ],
  },
  en: {
    languageName: 'English', languageLabel: 'Game language',
    languageOptions: { ar: 'Arabic', en: 'English', ga: 'Irish' },
    screenTitle: 'The Coffee Adventure', home: 'Home', mission: 'Your mission: deliver coffee to Ireland',
    routeLabel: 'Coffee route', palestine: 'Palestine', ireland: 'Ireland', stagesLabel: 'stages',
    stage: 'Stage', question: 'Question', instructions: 'Choose the right answer to continue to the next question and unlock the next stage.',
    correct: 'That’s right!', incorrect: 'Not quite. Try again. Stay on this stage until you find the right answer.',
    tryAgain: 'Try again', nextQuestion: 'Next question', nextStage: 'Continue to next stage',
    continueLabel: 'Continue', checkAnswer: 'Check my answer', shareChoice: 'Finish the questions',
    rewardLabel: 'Adventure complete reward', allQuestionsDone: 'You answered every question!',
    rewardDescription: 'You carried the coffee story from Palestine to Ireland. Here is your virtual cup for completing the journey.',
    claimCup: 'Claim your journey cup', arrival: 'The story has arrived!',
    arrivalDescription: 'You delivered the coffee and earned your journey cup. Thanks for sharing a taste of Palestine.',
    scoreLabel: 'Correct answers', scoreOf: 'of', replay: 'Play again', returnHome: 'Back to home',
    stages: [
      { title: 'The Story of Palestine', place: 'Palestine · Starting point', icon: '🇵🇸', questions: [
        { prompt: 'Which Palestinian harvest is especially well known?', answers: ['Cocoa beans', 'Olives and olive oil', 'Maple trees'], correct: 1, fact: 'The olive tree is part of Palestine’s land, heritage and everyday stories.' },
        { prompt: 'Which drink is closely linked with Palestinian hospitality?', answers: ['Iced tea', 'Apple juice only', 'Arabic coffee'], correct: 2, fact: 'Coffee is offered to guests with warmth, and often starts a conversation.' },
      ] },
      { title: 'The Story of Coffee', place: 'On the road · A coffee lesson', icon: '☕', questions: [
        { prompt: 'What is the main ingredient in coffee?', answers: ['Roasted coffee beans', 'Mint leaves', 'Wheat grains'], correct: 0, fact: 'Coffee starts with coffee beans; roasting and grinding shape its aroma and taste.' },
        { prompt: 'What do we use to grind coffee beans?', answers: ['A tea strainer', 'A kitchen scale', 'A coffee grinder'], correct: 2, fact: 'A grinder prepares the beans. The grind size depends on how the coffee is brewed.' },
        { prompt: 'How is Arabic coffee usually served?', answers: ['In a tall glass', 'In small cups', 'In a large jug to drink from'], correct: 1, fact: 'Arabic coffee is poured into small cups, often from a dallah coffee pot.' },
      ] },
      { title: 'Izheiman Coffee', place: 'Campaign pick · Arabic coffee', icon: '✦', questions: [
        { prompt: 'Which product did we choose to bring a taste of Palestine to Ireland?', answers: ['Arabic coffee', 'Chocolate', 'Green tea'], correct: 0, fact: 'We chose Izheiman Arabic coffee to carry the campaign and its story.' },
        { prompt: 'What do we hope people discover through this product?', answers: ['How tea is grown', 'Traditional Irish desserts', 'The taste of coffee and Palestinian hospitality'], correct: 2, fact: 'This product is more than a cup: it is a chance to share Palestinian flavour and culture.' },
      ] },
      { title: 'Hello, Ireland', place: 'Ireland · Our destination is near', icon: '🇮🇪', questions: [
        { prompt: 'What is the capital of Ireland?', answers: ['Paris', 'Dublin', 'London'], correct: 1, fact: 'Dublin is the capital and largest city of Ireland.' },
        { prompt: 'Which language is widely used in Ireland?', answers: ['English', 'Arabic', 'Italian'], correct: 0, fact: 'English is widely used in Ireland, and Irish is also an official language.' },
      ] },
      { title: 'A Taste of Palestine', place: 'Campaign message · Palestine to Ireland', icon: '♥', questions: [
        { prompt: 'What does “A Taste of Palestine” express in our campaign?', answers: ['A city in Ireland', 'A new kind of grinder', 'Coffee flavour and a story of Palestinian culture and hospitality'], correct: 2, fact: '“A Taste of Palestine” invites people to discover coffee and the story and identity it carries.' },
        { prompt: 'We would love to know: have you tried Palestinian coffee before?', answers: ['Yes, I have', 'Not yet, but I’d love to', 'I love coffee and want to discover it'], interactive: true, fact: 'Thanks for sharing! We hope this cup is the start of a new story.' },
      ] },
    ],
  },
  ga: {
    languageName: 'Gaeilge', languageLabel: 'Teanga an chluiche',
    languageOptions: { ar: 'Araibis', en: 'Béarla', ga: 'Gaeilge' },
    screenTitle: 'Eachtra an Chaife', home: 'Baile', mission: 'Do mhisean: an caife a thabhairt go hÉirinn',
    routeLabel: 'Bealach an chaife', palestine: 'An Phalaistín', ireland: 'Éire', stagesLabel: 'céimeanna',
    stage: 'Céim', question: 'Ceist', instructions: 'Roghnaigh an freagra ceart chun dul ar aghaidh chuig an gcéad cheist eile agus an chéad chéim eile a oscailt.',
    correct: 'Sin ceart!', incorrect: 'Ní hé sin an freagra. Bain triail eile as; fanfaidh tú sa chéim seo go dtí go bhfaighidh tú an freagra ceart.',
    tryAgain: 'Bain triail eile as', nextQuestion: 'An chéad cheist eile', nextStage: 'Lean ar aghaidh chuig an gcéad chéim eile',
    continueLabel: 'Lean ar aghaidh', checkAnswer: 'Seiceáil mo fhreagra', shareChoice: 'Críochnaigh na ceisteanna',
    rewardLabel: 'Duais as an eachtra a chríochnú', allQuestionsDone: 'D’fhreagair tú na ceisteanna ar fad!',
    rewardDescription: 'Thug tú scéal an chaife ón bPalastáin go hÉirinn. Seo cupán fíorúil duit as an turas a chríochnú.',
    claimCup: 'Glac le cupán do thurais', arrival: 'Tá an scéal tagtha!',
    arrivalDescription: 'Thug tú an caife leat agus ghnóthaigh tú cupán do thurais. Go raibh maith agat as blas na Palaistíne a roinnt.',
    scoreLabel: 'Freagraí cearta', scoreOf: 'as', replay: 'Imir arís', returnHome: 'Fill ar an mbaile',
    stages: [
      { title: 'Scéal na Palaistíne', place: 'An Phalaistín · Tús an turais', icon: '🇵🇸', questions: [
        { prompt: 'Cén toradh talmhaíochta a bhfuil cáil ar an bPalaistín air?', answers: ['Pónairí cócó', 'Ológa agus ola olóige', 'Crainn mhailpe'], correct: 1, fact: 'Is cuid lárnach de thalamh, d’oidhreacht agus de scéalta na Palaistíne í an crann olóige.' },
        { prompt: 'Cén deoch a bhaineann le fáilteachas na Palaistíne?', answers: ['Tae fuar', 'Sú úll amháin', 'Caife Araibise'], correct: 2, fact: 'Cuirtear caife os comhair an aoi go croíúil, agus tosaíonn comhrá leis go minic.' },
      ] },
      { title: 'Scéal an Chaife', place: 'Ar an mbealach · Ceacht caife', icon: '☕', questions: [
        { prompt: 'Cad é príomh-chomhábhar an chaife?', answers: ['Pónairí caife rósta', 'Duilleoga mionta', 'Gráin chruithneachta'], correct: 0, fact: 'Tosaíonn caife le pónairí caife; bíonn tionchar ag an róstadh agus ag an meilt ar an mblas agus ar an mboladh.' },
        { prompt: 'Cad a úsáidimid chun pónairí caife a mheilt?', answers: ['Scagaire tae', 'Scála cistine', 'Meilteoir caife'], correct: 2, fact: 'Ullmhaíonn meilteoir na pónairí. Braitheann méid an mheilte ar an modh grúdaireachta.' },
        { prompt: 'Conas a sheirbheáiltear caife Araibise de ghnáth?', answers: ['I ngloine ard', 'I gcupáin bheaga', 'Ó chrúiscín mór'], correct: 1, fact: 'Doirtear caife Araibise isteach i gcupáin bheaga, go minic as dallah.' },
      ] },
      { title: 'Caife Izheiman', place: 'Rogha an fheachtais · Caife Araibise', icon: '✦', questions: [
        { prompt: 'Cén táirge a roghnaíomar chun blas na Palaistíne a thabhairt go hÉirinn?', answers: ['Caife Araibise', 'Seacláid', 'Tae glas'], correct: 0, fact: 'Roghnaíomar caife Araibise Izheiman chun scéal an fheachtais a thabhairt linn.' },
        { prompt: 'Cad ba mhaith linn go bhfaigheadh daoine amach tríd an táirge seo?', answers: ['Conas a fhásann tae', 'Milseoga traidisiúnta na hÉireann', 'Blas an chaife agus scéal fáilteachais na Palaistíne'], correct: 2, fact: 'Níos mó ná cupán amháin atá sa táirge seo: deis chun blas agus cultúr na Palaistíne a roinnt.' },
      ] },
      { title: 'Dia duit, a Éire', place: 'Éire · Tá an ceann scríbe gar', icon: '🇮🇪', questions: [
        { prompt: 'Cad í príomhchathair na hÉireann?', answers: ['Páras', 'Baile Átha Cliath', 'Londain'], correct: 1, fact: 'Is í Baile Átha Cliath príomhchathair agus an chathair is mó in Éirinn.' },
        { prompt: 'Cén teanga a úsáidtear go forleathan in Éirinn?', answers: ['Béarla', 'Araibis', 'Iodáilis'], correct: 0, fact: 'Úsáidtear an Béarla go forleathan in Éirinn, agus is teanga oifigiúil í an Ghaeilge freisin.' },
      ] },
      { title: 'Blas ón bPalastáin', place: 'Teachtaireacht an fheachtais · An Phalaistín go hÉirinn', icon: '♥', questions: [
        { prompt: 'Cad a chuireann “Blas ón bPalastáin” in iúl inár bhfeachtas?', answers: ['Cathair in Éirinn', 'Meilteoir nua', 'Blas caife agus scéal faoi chultúr agus fáilteachas na Palaistíne'], correct: 2, fact: 'Tugann “Blas ón bPalastáin” cuireadh do dhaoine caife agus an scéal agus an fhéiniúlacht a bhaineann leis a aimsiú.' },
        { prompt: 'Ba mhaith linn do thuairim a fháil: ar bhlais tú caife Palaistíneach cheana?', answers: ['Bhlais, cinnte', 'Níor bhlais fós, ach ba mhaith liom triail a bhaint as', 'Is breá liom caife agus ba mhaith liom é a bhlaiseadh'], interactive: true, fact: 'Go raibh maith agat as do rogha a roinnt! Tá súil againn gur tús scéil nua é an cupán seo.' },
      ] },
    ],
  },
};

export const ADVENTURE_LANGUAGES: AdventureLanguage[] = ['ar', 'en', 'ga'];
