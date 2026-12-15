import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { ADVENTURE_LANGUAGE_STORAGE_KEY, type AdventureLanguage } from '../data/adventureTranslations';

export type AppLanguage = AdventureLanguage;

const EN: Record<string, string> = {
  'الرئيسية': 'Home', 'الإعدادات': 'Settings', 'تم': 'Done', 'إلغاء': 'Cancel', 'العودة': 'Back',
  'طريقة اللعب': 'How to play', 'حول بن ازحيمان': 'About Izheiman Coffee', 'أهلاً بك في عالم بن ازحيمان': 'Welcome to Izheiman Coffee',
  'رحلة من حبّة إلى فنجان': 'From bean to cup', '٤ مراحل تفاعلية': '4 interactive stages', '٤ خلطات أصلية': '4 original blends', '١٠٠ نقطة': '100 points',
  'ابدأ اللعب': 'Start brewing', 'حضّر فنجانك من التحميص حتى الصبّ': 'Make your cup, from roasting to pouring', 'اكتشف قهوتك': 'Discover your coffee',
  '٥ أسئلة سريعة لاختيار خلطتك المناسبة': 'A quick 5-question quiz to find your blend', 'مغامرة القهوة إلى أيرلندا': 'Coffee adventure to Ireland',
  'احمل حكاية فلسطين عبر البحر واجتز التحديات': 'Carry a story from Palestine across the sea',
  'حضّر فنجانك عبر أربع مراحل.': 'Make your coffee in four stages.', 'العودة إلى الرئيسية': 'Back to home',
  'أجب عن خمسة أسئلة عن النكهة والقوّة وطريقتك في التحضير.': 'Answer five questions about flavour, strength and how you brew.',
  'اختبار الذوق الشخصي': 'Your coffee taste quiz', 'ما القهوة التي تشبه ذوقك؟': 'Which coffee matches your taste?', 'ابدأ الاختبار': 'Start the quiz',
  'نتيجتك': 'Your result', 'السؤال السابق': 'Previous question', 'السؤال': 'Question', 'العودة إلى الرئيسية؟': 'Back to home?', 'ستنتهي الجولة الحالية.': 'Your current round will end.',
  'اصنع قهوتك': 'Make your coffee', 'النقاط': 'Points', 'الصوت مكتوم': 'Sound is muted', 'الصوت مفعّل': 'Sound is on', 'إيقاف مؤقت': 'Pause',
  'اختر البن': 'Choose your coffee', 'اسحب القهوة إلى صينية التحضير، أو اضغط على بطاقتها.': 'Drag a coffee to the tray, or tap its card.', 'إلى التحميص': 'Continue to roasting',
  'حمّص الحبوب': 'Roast the beans', 'اضبط الحرارة والوقت. راقب لون الحبوب حتى تصل للتحميص المطلوب.': 'Set the temperature and time. Watch the beans until they reach your preferred roast.',
  'الحرارة': 'Temperature', 'الوقت': 'Time', 'دقائق': 'minutes', 'أثر التحميص': 'Roast profile', 'إلى الطحن': 'Continue to grinding',
  'اطحن البن': 'Grind the coffee', 'اختر درجة الطحن، ثم اضغط مطوّلاً زر الطحن حتى تكتمل الحلقة.': 'Choose a grind size, then press and hold the grinder until the ring is full.',
  'اكتمل الطحن': 'Grinding complete', 'تم الطحن بنجاح': 'Coffee ground', 'اضغط مطوّلاً للطحن': 'Press and hold to grind', 'إلى التحضير': 'Continue to brewing',
  'حضّر فنجانك': 'Brew your cup', 'اختر الأداة. استمر بالصب ثم اترك الزر داخل المنطقة الحمراء.': 'Choose a brewing tool. Pour, then release in the red zone.',
  'توقيت مثالي': 'Perfect timing', 'يمكنك إعادة الصبّ': 'You can pour again', 'اضغط مطوّلاً للصبّ': 'Press and hold to pour', 'أضف الحليب': 'Add milk',
  'تمت إضافة الحليب': 'Milk added', 'جارٍ سكب الحليب...': 'Pouring milk…', 'اعرض النتيجة': 'See your result',
  'اللعبة متوقفة مؤقتاً': 'Game paused', 'متابعة اللعب': 'Resume game', 'إعادة الجولة': 'Restart round', 'إعادة الجولة؟': 'Restart the round?',
  'ستعود إلى مرحلة اختيار البن.': 'You will return to choosing your coffee.', 'ابدأ من جديد': 'Start over',
  'أحسنت!': 'Well done!', 'الدرجة المثالية': 'Perfect range', 'أخضر': 'Green', 'فاتح': 'Light', 'متوسط': 'Medium', 'غامق': 'Dark', 'احتراق': 'Burnt',
  'الدرجة الأنسب لهذا البن:': 'Ideal roast for this coffee:', 'منطقة التحضير': 'Brewing tray', 'صينية التحضير': 'Preparation tray', 'تم الاختيار': 'Selected',
  'اسحب العبوة إلى هنا أو اضغط عليها': 'Drag a product here or tap it', 'الناعم جداً': 'Extra fine', 'ناعم': 'Fine', 'الكنكة': 'Ibrik', 'الدلة': 'Dallah',
  'ماكينة الإسبريسو': 'Espresso machine', 'قهوة عربية': 'Arabic coffee', 'قهوة تركية': 'Turkish coffee', 'قهوة إسبريسو': 'Espresso', 'خلطة بن ازحيمان الخاصة': 'Izheiman house blend',
  'من تقاليد الضيافة العربية': 'Rooted in Arab hospitality', 'هيل عطري وتحميص متوازن': 'Aromatic cardamom and balanced roast', 'بن محمّص وهيل حسب الرغبة': 'Roasted coffee and optional cardamom',
  'على الطريقة العثمانية': 'Ottoman style', 'كاكاو محمّص وقوام كثيف': 'Roasted cocoa and a rich body', 'على طريقة المقاهي الإيطالية': 'Italian café style',
  'شوكولاتة داكنة ومكسرات محمّصة': 'Dark chocolate and roasted nuts', 'حبوب بن محمّصة': 'Roasted coffee beans', 'وصفة من تقاليد عائلة ازحيمان': 'A recipe from the Izheiman family tradition',
  'خلطة متوارثة وسر لا يقلد': 'A treasured blend with a signature flavour', 'مزيج بن محمّص بوصفة الدار': 'Roasted coffee blended with the house recipe',
  'شوكولاتة ازحيمان': 'Izheiman chocolate', 'شاي أسود': 'Black tea',
  'كيف تحب تشرب قهوتك؟': 'How do you like your coffee?', 'سادة': 'Black', 'مع حليب': 'With milk', 'مع سكر': 'With sugar', 'مع هيل': 'With cardamom',
  'شو درجة القوة اللي تفضلها؟': 'How strong do you like it?', 'خفيفة': 'Mild', 'قوية «بتعبي الراس»': 'Strong and bold', 'شو النكهات اللي بتحبها؟': 'Which flavours do you enjoy?',
  'شوكولاتة وكاكاو': 'Chocolate and cocoa', 'فواكه وحمضيات': 'Fruit and citrus', 'مكسرات': 'Nuts', 'توابل وهيل': 'Spices and cardamom',
  'كيف بتعمل قهوتك؟': 'How do you brew your coffee?', 'قهوة سريعة التحضير': 'Instant coffee', 'شو الوقت اللي بتفضله لشرب القهوة؟': 'When do you enjoy coffee?',
  'الصبح': 'Morning', 'بعد الغدا': 'After lunch', 'المسا': 'Evening',
  'النتيجة النهائية': 'Your final result', 'محترف': 'Expert', 'مبتدئ': 'Beginner', 'القهوة المطابقة لذوقك': 'Your coffee match',
  'لماذا اخترناها لك؟': 'Why we chose it for you', 'قهوتك المقترحة': 'Your recommended coffee', 'اطلب الآن عبر واتساب': 'Order via WhatsApp', 'اطلب المنتج': 'Order this product',
  'اكتشف المزيد من المنتجات': 'Discover more products', 'اكتشف المزيد': 'Discover more', 'إخفاء طريقة التحضير': 'Hide recipe', 'طريقة التحضير': 'How to make it',
  'شارك النتيجة': 'Share your result', 'العب من جديد': 'Play again', 'أعد الاختبار': 'Retake the quiz', 'تم نسخ النتيجة': 'Result copied',
  'تعذّر الوصول إلى حافظة المتصفح.': 'Could not access the clipboard.', 'تعذّر النسخ. تحقق من إذن الحافظة في المتصفح.': 'Could not copy. Check your browser clipboard permission.',
  'لغة المغامرة': 'Adventure language', 'اختر لغة الأسئلة والرحلة': 'Choose the language for the questions and adventure', 'الموسيقى': 'Music', 'المؤثرات الصوتية': 'Sound effects',
  'كتم الصوت': 'Mute sound', 'تشغيل الصوت': 'Turn on sound', 'لحظة من فضلك': 'One moment, please', 'مؤشر توقيت الصب': 'Pour timing meter',
  'اختيار البن': 'Choose coffee', 'الأداة': 'Tool', 'التوقيت': 'Timing',
};

const GA: Record<string, string> = {
  'الرئيسية': 'Baile', 'الإعدادات': 'Socruithe', 'تم': 'Déanta', 'إلغاء': 'Cealaigh', 'العودة': 'Ar ais',
  'طريقة اللعب': 'Conas a imirt', 'حول بن ازحيمان': 'Maidir le Caife Izheiman', 'أهلاً بك في عالم بن ازحيمان': 'Fáilte go saol Chaife Izheiman',
  'رحلة من حبّة إلى فنجان': 'Ó shíol go cupán', '٤ مراحل تفاعلية': '4 chéim idirghníomhacha', '٤ خلطات أصلية': '4 chumasc bunaidh', '١٠٠ نقطة': '100 pointe',
  'ابدأ اللعب': 'Tosaigh ag grúdú', 'حضّر فنجانك من التحميص حتى الصبّ': 'Déan do chaife, ón róstadh go dtí an doirteadh', 'اكتشف قهوتك': 'Aimsigh do chaife',
  '٥ أسئلة سريعة لاختيار خلطتك المناسبة': 'Tráth na gceist tapa chun do chumasc a aimsiú', 'مغامرة القهوة إلى أيرلندا': 'Eachtra caife go hÉirinn',
  'احمل حكاية فلسطين عبر البحر واجتز التحديات': 'Tabhair scéal na Palaistíne trasna na farraige',
  'حضّر فنجانك عبر أربع مراحل.': 'Déan do chaife i gceithre chéim.',
  'اختبار الذوق الشخصي': 'Tráth na gceist faoi do bhlas', 'ما القهوة التي تشبه ذوقك؟': 'Cén caife a oireann do do bhlas?', 'ابدأ الاختبار': 'Tosaigh an tráth na gceist',
  'نتيجتك': 'Do thoradh', 'السؤال السابق': 'An cheist roimhe seo', 'العودة إلى الرئيسية؟': 'Fill ar an mbaile?', 'ستنتهي الجولة الحالية.': 'Críochnóidh an babhta reatha.',
  'اصنع قهوتك': 'Déan do chaife', 'النقاط': 'Pointí', 'الصوت مكتوم': 'Tá an fhuaim balbhaithe', 'الصوت مفعّل': 'Tá an fhuaim ar siúl', 'إيقاف مؤقت': 'Cuir ar sos',
  'اختر البن': 'Roghnaigh caife', 'اسحب القهوة إلى صينية التحضير، أو اضغط على بطاقتها.': 'Tarraing caife chuig an tráidire nó tapáil a chárta.', 'إلى التحميص': 'Ar aghaidh chuig an róstadh',
  'حمّص الحبوب': 'Rósta na pónairí', 'اضبط الحرارة والوقت. راقب لون الحبوب حتى تصل للتحميص المطلوب.': 'Socraigh an teas agus an t-am. Féach ar dhath na bpónairí go dtí go mbíonn an róstadh ceart.',
  'الحرارة': 'Teocht', 'الوقت': 'Am', 'دقائق': 'nóiméad', 'أثر التحميص': 'Próifíl rósta', 'إلى الطحن': 'Ar aghaidh chuig an meilt',
  'اطحن البن': 'Meil an caife', 'اختر درجة الطحن، ثم اضغط مطوّلاً زر الطحن حتى تكتمل الحلقة.': 'Roghnaigh méid an mheilte agus coinnigh an cnaipe síos go dtí go líonann an fáinne.',
  'اكتمل الطحن': 'Críochnaíodh an meilt', 'تم الطحن بنجاح': 'Meilte go rathúil', 'اضغط مطوّلاً للطحن': 'Brúigh agus coinnigh chun meilt', 'إلى التحضير': 'Ar aghaidh chuig an ngrúdú',
  'حضّر فنجانك': 'Grúdaigh do chaife', 'اختر الأداة. استمر بالصب ثم اترك الزر داخل المنطقة الحمراء.': 'Roghnaigh uirlis. Doirt agus scaoil an cnaipe sa chrios dearg.',
  'توقيت مثالي': 'Am foirfe', 'يمكنك إعادة الصبّ': 'Is féidir leat doirteadh arís', 'اضغط مطوّلاً للصبّ': 'Brúigh agus coinnigh chun doirteadh', 'أضف الحليب': 'Cuir bainne leis',
  'تمت إضافة الحليب': 'Cuireadh bainne leis', 'جارٍ سكب الحليب...': 'Bainne á dhoirteadh…', 'اعرض النتيجة': 'Féach ar do thoradh',
  'اللعبة متوقفة مؤقتاً': 'Tá an cluiche ar sos', 'متابعة اللعب': 'Lean ar aghaidh leis an gcluiche', 'إعادة الجولة': 'Atosaigh an babhta', 'إعادة الجولة؟': 'Atosaigh an babhta?',
  'ستعود إلى مرحلة اختيار البن.': 'Fillfidh tú ar chéim roghnú an chaife.', 'ابدأ من جديد': 'Tosaigh arís',
  'أحسنت!': 'Maith thú!', 'الدرجة المثالية': 'An raon foirfe', 'أخضر': 'Glas', 'فاتح': 'Éadrom', 'متوسط': 'Meánach', 'غامق': 'Dorcha', 'احتراق': 'Dóite',
  'منطقة التحضير': 'Tráidire grúdaireachta', 'صينية التحضير': 'Tráidire ullmhúcháin', 'تم الاختيار': 'Roghnaithe', 'اسحب العبوة إلى هنا أو اضغط عليها': 'Tarraing táirge anseo nó tapáil é',
  'الناعم جداً': 'An-mhín', 'ناعم': 'Mín', 'الكنكة': 'Ibrik', 'الدلة': 'Dallah', 'ماكينة الإسبريسو': 'Meaisín espresso',
  'قهوة عربية': 'Caife Araibise', 'قهوة تركية': 'Caife Turcach', 'قهوة إسبريسو': 'Espresso', 'خلطة بن ازحيمان الخاصة': 'Cumasc tí Izheiman',
  'من تقاليد الضيافة العربية': 'Fréamhaithe i bhfáilteachas Arabach', 'هيل عطري وتحميص متوازن': 'Cardamom cumhra agus róstadh cothrom', 'بن محمّص وهيل حسب الرغبة': 'Caife rósta agus cardamom más mian leat',
  'على الطريقة العثمانية': 'Stíl Otamánach', 'كاكاو محمّص وقوام كثrom': 'Có có rósta agus blas saibhir', 'على طريقة المقاهي الإيطالية': 'Stíl chaifé Iodálach',
  'شوكولاتة داكنة ومكسرات محمّصة': 'Seacláid dhorcha agus cnónna rósta', 'حبوب بن محمّصة': 'Pónairí caife rósta', 'وصفة من تقاليد عائلة ازحيمان': 'Oideas ó thraidisiún mhuintir Izheiman',
  'خلطة متوارثة وسر لا يقلد': 'Cumasc oidhreachta le blas ar leith', 'مزيج بن محمّص بوصفة الدار': 'Caife rósta de réir oidis an tí', 'شوكولاتة ازحيمان': 'Seacláid Izheiman', 'شاي أسود': 'Tae dubh',
  'كيف تحب تشرب قهوتك؟': 'Conas is maith leat do chaife?', 'سادة': 'Dubh', 'مع حليب': 'Le bainne', 'مع سكر': 'Le siúcra', 'مع هيل': 'Le cardamom',
  'شو درجة القوة اللي تفضلها؟': 'Cé chomh láidir is maith leat é?', 'خفيفة': 'Éadrom', 'قوية «بتعبي الراس»': 'Láidir', 'شو النكهات اللي بتحبها؟': 'Cad iad na blasanna is maith leat?',
  'شوكولاتة وكاكاو': 'Seacláid agus cócó', 'فواكه وحمضيات': 'Torthaí agus citris', 'مكسرات': 'Cnónna', 'توابل وهيل': 'Spíosraí agus cardamom',
  'كيف بتعمل قهوتك؟': 'Conas a ghrúdaíonn tú do chaife?', 'قهوة سريعة التحضير': 'Caife intuaslagtha', 'شو الوقت اللي بتفضله لشرب القهوة؟': 'Cén uair is maith leat caife?', 'الصبح': 'Ar maidin', 'بعد الغدا': 'Tar éis lóin', 'المسا': 'Tráthnóna',
  'النتيجة النهائية': 'Do thoradh deiridh', 'محترف': 'Saineolaí', 'مبتدئ': 'Tosaitheoir', 'القهوة المطابقة لذوقك': 'An caife a oireann duit', 'لماذا اخترناها لك؟': 'Cén fáth ar roghnaíomar é duit?',
  'قهوتك المقترحة': 'An caife atá molta duit', 'اطلب الآن عبر واتساب': 'Ordaigh trí WhatsApp', 'اطلب المنتج': 'Ordaigh an táirge', 'اكتشف المزيد من المنتجات': 'Faigh amach tuilleadh táirgí',
  'اكتشف المزيد': 'Faigh amach tuilleadh', 'إخفاء طريقة التحضير': 'Folaigh an t-oideas', 'طريقة التحضير': 'Conas é a dhéanamh', 'شارك النتيجة': 'Roinn do thoradh', 'العب من جديد': 'Imir arís', 'أعد الاختبار': 'Déan an tráth na gceist arís',
  'تم نسخ النتيجة': 'Cóipeáladh an toradh', 'لغة المغامرة': 'Teanga na heachtra', 'اختر لغة الأسئلة والرحلة': 'Roghnaigh teanga na gceisteanna agus an turais', 'الموسيقى': 'Ceol', 'المؤثرات الصوتية': 'Maisíochtaí fuaime', 'كتم الصوت': 'Balbhaigh an fhuaim', 'تشغيل الصوت': 'Cas an fhuaim air', 'لحظة من فضلك': 'Fan nóiméad, le do thoil',
  'اختيار البن': 'Roghnaigh caife', 'الأداة': 'Uirlis', 'التوقيت': 'Am',
};

Object.assign(EN, {
  'من': 'of', 'ث': 'sec', 'مكوّنات': 'Ingredients', 'قدّمها': 'Serve it', 'الأداة الأنسب للبن المختار:': 'Best tool for this coffee:',
  'اترك الزر عند المنطقة الحمراء': 'Release in the red zone', 'الفاتح يُبرز الحموضة، والغامق يعطي نكهة أجرأ.': 'A light roast brings out acidity, while a dark roast tastes bolder.',
  ' الخلطة المتوارثة تتوازن عند التحميص المتوسط.': ' The house blend is balanced at a medium roast.', ' الدرجة الأنسب لهذا البن:': ' Ideal roast for this coffee:',
  'منطقة التحضير': 'Brewing area', 'صينية التحضير': 'Preparation tray', 'تم الاختيار': 'Selected', 'اسحب العبوة إلى هنا أو اضغط عليها': 'Drag a product here or tap it',
  'من تقاليد الضيافة العربية': 'Rooted in Arab hospitality', 'هيل عطري وتحميص متوازن': 'Aromatic cardamom and a balanced roast', 'بن محمّص وهيل حسب الرغبة': 'Roasted coffee with optional cardamom',
  'على الطريقة العثمانية': 'Ottoman style', 'كاكاو محمّص وقوام كثيف': 'Roasted cocoa with a rich body', 'بن محمّص مطحون ناعماً جداً': 'Very finely ground roasted coffee',
  'الأصيلة بالهيل': 'The traditional cardamom lover', 'اطحن البن ناعماً. حضّر ١٠ غم لكل ١٥٠ مل ماء.': 'Grind finely. Use 10 g of coffee for every 150 ml of water.',
  'سخّن الماء في الدلة وأضف البن ثم خفّض النار.': 'Heat water in a dallah, add the coffee, then lower the heat.', 'اترك الرواسب تستقر، ثم أضف الهيل واسكب في فناجين صغيرة.': 'Let the grounds settle, add cardamom and serve in small cups.',
  'الغنية ذات الرغوة': 'The rich, frothy cup', 'ضع ٧ غم من البن الناعم جداً مع ٧٠ مل ماء بارد في الكنكة.': 'Add 7 g of extra-fine coffee and 70 ml of cold water to an ibrik.',
  'حرّك مرة واحدة وسخّن على نار هادئة حتى ترتفع الرغوة.': 'Stir once and heat gently until the foam rises.', 'ارفع الكنكة قبل الفوران واسكب برفق.': 'Remove the ibrik before it boils over and pour gently.',
  'اطحن ١٨ غم من البن بدرجة متوسطة إلى ناعمة.': 'Grind 18 g of coffee to a medium-fine size.', 'وزّع البن في سلة الماكينة واكبسه باستواء.': 'Distribute the coffee in the machine basket and tamp evenly.',
  'استخلص نحو ٣٦ غم في ٢٥–٣٠ ثانية. قدّمه سادة أو أضف حليباً.': 'Extract about 36 g in 25–30 seconds. Serve black or add milk.',
  'وصفة من تقاليد عائلة ازحيمان': 'A recipe from the Izheiman family tradition', 'خلطة متوارثة وسر لا يقلد': 'A treasured blend with a signature taste', 'مزيج بن محمّص بوصفة الدار': 'Roasted coffee blended with the house recipe',
  'المتوازنة بنكهة الدار': 'The balanced house blend', 'اطحن خلطة الدار ناعماً.': 'Grind the house blend finely.', 'ابدأ بنسبة ١٠ غم بن إلى ١٥٠ مل ماء وحضّرها في الدلة على نار هادئة.': 'Start with 10 g of coffee to 150 ml of water and brew gently in a dallah.',
  'دع البن يستقر، ثم صبّه وعدّل النسبة في الفنجان التالي حسب ذوقك.': 'Let the grounds settle, pour, then adjust the ratio to your taste next time.',
  'كيف تحب تشرب قهوتك؟': 'How do you like your coffee?', 'سادة': 'Black', 'مع حليب': 'With milk', 'مع سكر': 'With sugar', 'مع هيل': 'With cardamom',
  'شو درجة القوة اللي تفضلها؟': 'How strong do you like your coffee?', 'خفيفة': 'Mild', 'متوسطة': 'Medium', 'قوية «بتعبي الراس»': 'Strong and bold',
  'شو النكهات اللي بتحبها؟': 'Which flavours do you enjoy?', 'شوكولاتة وكاكاو': 'Chocolate and cocoa', 'فواكه وحمضيات': 'Fruit and citrus', 'مكسرات': 'Nuts', 'توابل وهيل': 'Spices and cardamom',
  'كيف بتعمل قهوتك؟': 'How do you brew your coffee?', 'ماكينة إسبريسو': 'Espresso machine', 'قهوة سريعة التحضير': 'Instant coffee', 'شو الوقت اللي بتفضله لشرب القهوة؟': 'When do you enjoy coffee?', 'الصبح': 'Morning', 'بعد الغدا': 'After lunch', 'المسا': 'Evening',
  'تحميص': 'roast', 'تحضير': 'brewing', 'إلى': 'to', 'مرحلة': 'Stage', 'اكتملت مرحلة': 'Stage complete:', 'المكوّنات': 'Ingredients', 'اسحب القهوة إلى صينية التحضير، أو اضغط على بطاقتها.': 'Drag a coffee to the tray, or tap its card.',
  'مذاق من فلسطين': 'A Taste of Palestine',
  'العربية': 'Arabic', 'الإنجليزية': 'English', 'الأيرلندية': 'Irish',
  'مراحل تفاعلية': 'interactive stages', 'خلطات أصلية': 'original blends', 'نقطة': 'points',
  'اسحب البطاقة إلى صينية التحضير أو اضغط عليها.': 'Drag a coffee card to the brewing tray or tap it.',
  'اضبط الحرارة والوقت حتى تصل إلى درجة التحميص المناسبة.': 'Set the temperature and time for your preferred roast.',
  'اختر درجة الطحن، واضغط مطوّلاً حتى تكتمل الحلقة.': 'Choose a grind size, then press and hold until the ring is full.',
  'اختر الأداة، ثم اترك زر الصبّ عند المنطقة الحمراء.': 'Choose a tool, then release the pour button in the red zone.',
  'تقدّم لك هذه اللعبة رحلة تفاعلية للتعرّف على القهوة، من اختيار الحبوب إلى أول رشفة. وفي «اكتشف قهوتك» يمكنك معرفة أي خلطة تناسب ذوقك وطريقتك في التحضير.': 'Explore coffee from bean selection to your first sip, then discover the blend that suits your taste and brewing style.',
  'إنقاص': 'Decrease', 'زيادة': 'Increase', 'محروق': 'Burnt', 'متوسط مائل للغامق': 'Medium-dark', 'حبوب خضراء': 'Green beans',
  'الناعم جداً يمتزج مع الماء في الكنكة ويمنح القهوة التركية قوامها.': 'Extra-fine coffee blends with water in an ibrik for the rich body of Turkish coffee.',
  'الطحن الناعم يساعد على استخلاص النكهة في الدلة.': 'A fine grind helps extract flavour in the dallah.',
  'الطحن المتوسط إلى الناعم يتيح مرور الماء تحت ضغط في ماكينة الإسبريسو.': 'A medium-fine grind lets water pass through an espresso machine under pressure.',
  'تحذير: التحميص الزائد يحرق الحبة ويفقدها نكهتها!': 'Warning: over-roasting burns the bean and dulls its flavour!',
  'طحن مناسب للبن': 'A good grind for these beans', 'جرّب درجة أنسب': 'Try a different grind', 'نسبة التحضير والتقديم': 'Brew ratio and serving',
  'استمر بالضغط لبدء الصبّ': 'Press and hold to start pouring', 'اضغط مطوّلاً لإعادة الصبّ': 'Press and hold to pour again',
  'أضف الحليب': 'Add milk', 'تمت إضافة الحليب': 'Milk added', 'جارٍ سكب الحليب...': 'Pouring milk…',
  'الدرجة المثالية': 'Perfect range', 'مؤشر توقيت الصب': 'Pour timing meter',
  'نتيجتي في اختبار اكتشف قهوتك من بن ازحيمان': 'My result in the Izheiman Discover Your Coffee quiz',
  'أنا من محبي القهوة': 'I enjoy coffee that is', 'ترشيحي:': 'My recommendation:',
  'تعذّر الوصول إلى حافظة المتصفح.': 'Could not access the clipboard.', 'تم نسخ النتيجة': 'Result copied',
  'تعذّر النسخ. تحقق من إذن الحافظة في المتصفح.': 'Could not copy. Check your browser clipboard permission.',
  'أضف': 'Add', 'تمت إضافة': 'Added', 'إزالة': 'Remove', 'إسبريسو بالحليب': 'Espresso with milk',
  'النتيجة النهائية': 'Your final result', 'القهوة المطابقة لذوقك': 'Your coffee match', 'أنت من محبي القهوة': 'You are a fan of',
  'لماذا اخترناها لك؟': 'Why we chose it for you', 'قهوتك المقترحة': 'Your recommended coffee',
  'متوفرة الآن في فروعنا (١٢ فرعاً في فلسطين و٦ في الأردن).': 'Available at our branches (12 in Palestine and 6 in Jordan).',
  'اطلب الآن عبر واتساب': 'Order via WhatsApp', 'اطلب المنتج': 'Order this product', 'اكتشف المزيد من المنتجات': 'Discover more products',
  'إخفاء طريقة التحضير': 'Hide recipe', 'شارك النتيجة': 'Share your result', 'العب من جديد': 'Play again', 'أعد الاختبار': 'Retake the quiz',
});

Object.assign(GA, {
  'من': 'as', 'ث': 'soic', 'مكوّنات': 'Comhábhair', 'قدّمها': 'Freastail é', 'الأداة الأنسب للبن المختار:': 'An uirlis is fearr don chaife seo:',
  'اترك الزر عند المنطقة الحمراء': 'Scaoil sa chrios dearg', 'الفاتح يُبرز الحموضة، والغامق يعطي نكهة أجرأ.': 'Tugann róstadh éadrom an aigéadacht chun cinn; bíonn blas níos láidre ar róstadh dorcha.',
  ' الخلطة المتوارثة تتوازن عند التحميص المتوسط.': ' Bíonn an cumasc tí cothrom le róstadh meánach.', ' الدرجة الأنسب لهذا البن:': ' An róstadh is fearr don chaife seo:',
  'منطقة التحضير': 'Limistéar grúdaireachta', 'صينية التحضير': 'Tráidire ullmhúcháin', 'تم الاختيار': 'Roghnaithe', 'اسحب العبوة إلى هنا أو اضغط عليها': 'Tarraing táirge anseo nó tapáil é',
  'من تقاليد الضيافة العربية': 'Fréamhaithe i bhfáilteachas Arabach', 'هيل عطري وتحميص متوازن': 'Cardamom cumhra agus róstadh cothrom', 'بن محمّص وهيل حسب الرغبة': 'Caife rósta agus cardamom más mian leat',
  'على الطريقة العثمانية': 'Stíl Otamánach', 'كاكاو محمّص وقوام كثيف': 'Có có rósta agus blas saibhir', 'بن محمّص مطحون ناعماً جداً': 'Caife rósta meilte an-mhín',
  'الأصيلة بالهيل': 'Lucht leanúna caife traidisiúnta le cardamom', 'اطحن البن ناعماً. حضّر ١٠ غم لكل ١٥٠ مل ماء.': 'Meil go mín. Úsáid 10 g caife in aghaidh gach 150 ml uisce.',
  'سخّن الماء في الدلة وأضف البن ثم خفّض النار.': 'Teas uisce i ndallah, cuir an caife leis agus laghdaigh an teas.', 'اترك الرواسب تستقر، ثم أضف الهيل واسكب في فناجين صغيرة.': 'Lig do na tailte socrú, cuir cardamom leis agus doirt isteach i gcupáin bheaga.',
  'الغنية ذات الرغوة': 'An cupán saibhir cúrach', 'ضع ٧ غم من البن الناعم جداً مع ٧٠ مل ماء بارد في الكنكة.': 'Cuir 7 g caife an-mhín agus 70 ml uisce fuar in ibrik.',
  'حرّك مرة واحدة وسخّن على نار هادئة حتى ترتفع الرغوة.': 'Corraigh uair amháin agus teas go réidh go dtí go n-ardaíonn an cúr.', 'ارفع الكنكة قبل الفوران واسكب برفق.': 'Bain an ibrik den teas sula bhfiuchann sé agus doirt go réidh.',
  'اطحن ١٨ غم من البن بدرجة متوسطة إلى ناعمة.': 'Meil 18 g caife go meánmhín.', 'وزّع البن في سلة الماكينة واكبسه باستواء.': 'Scaip an caife sa chiseán agus brúigh síos go cothrom.',
  'استخلص نحو ٣٦ غم في ٢٥–٣٠ ثانية. قدّمه سادة أو أضف حليباً.': 'Bain thart ar 36 g amach i 25–30 soicind. Freastail dubh nó cuir bainne leis.',
  'وصفة من تقاليد عائلة ازحيمان': 'Oideas ó thraidisiún mhuintir Izheiman', 'خلطة متوارثة وسر لا يقلد': 'Cumasc oidhreachta a bhfuil blas ar leith aige', 'مزيج بن محمّص بوصفة الدار': 'Caife rósta de réir oidis an tí',
  'المتوازنة بنكهة الدار': 'Cumasc tí cothrom', 'اطحن خلطة الدار ناعماً.': 'Meil cumasc an tí go mín.', 'ابدأ بنسبة ١٠ غم بن إلى ١٥٠ مل ماء وحضّرها في الدلة على نار هادئة.': 'Tosaigh le 10 g caife in aghaidh 150 ml uisce agus grúdaigh go réidh i ndallah.',
  'دع البن يستقر، ثم صبّه وعدّل النسبة في الفنجان التالي حسب ذوقك.': 'Lig do na tailte socrú, doirt agus athraigh an cóimheas an chéad uair eile de réir do bhlas.',
  'كيف تحب تشرب قهوتك؟': 'Conas is maith leat do chaife?', 'سادة': 'Dubh', 'مع حليب': 'Le bainne', 'مع سكر': 'Le siúcra', 'مع هيل': 'Le cardamom',
  'شو درجة القوة اللي تفضلها؟': 'Cé chomh láidir is maith leat do chaife?', 'خفيفة': 'Éadrom', 'متوسطة': 'Meánach', 'قوية «بتعبي الراس»': 'Láidir',
  'شو النكهات اللي بتحبها؟': 'Cad iad na blasanna is maith leat?', 'شوكولاتة وكاكاو': 'Seacláid agus cócó', 'فواكه وحمضيات': 'Torthaí agus citris', 'مكسرات': 'Cnónna', 'توابل وهيل': 'Spíosraí agus cardamom',
  'كيف بتعمل قهوتك؟': 'Conas a ghrúdaíonn tú do chaife?', 'ماكينة إسبريسو': 'Meaisín espresso', 'قهوة سريعة التحضير': 'Caife intuaslagtha', 'شو الوقت اللي بتفضله لشرب القهوة؟': 'Cén uair is maith leat caife?', 'الصبح': 'Ar maidin', 'بعد الغدا': 'Tar éis lóin', 'المسا': 'Tráthnóna',
  'تحميص': 'róstadh', 'تحضير': 'grúdú', 'إلى': 'chuig', 'مرحلة': 'Céim', 'اكتملت مرحلة': 'Críochnaíodh an chéim:', 'المكوّنات': 'Comhábhair', 'اسحب القهوة إلى صينية التحضير، أو اضغط على بطاقتها.': 'Tarraing caife chuig an tráidire nó tapáil a chárta.',
  'مذاق من فلسطين': 'Blas ón bPalastáin',
  'العربية': 'Araibis', 'الإنجليزية': 'Béarla', 'الأيرلندية': 'Gaeilge',
  'مراحل تفاعلية': 'chéim idirghníomhacha', 'خلطات أصلية': 'chumasc bunaidh', 'نقطة': 'pointe',
  'اسحب البطاقة إلى صينية التحضير أو اضغط عليها.': 'Tarraing cárta caife chuig an tráidire nó tapáil é.',
  'اضبط الحرارة والوقت حتى تصل إلى درجة التحميص المناسبة.': 'Socraigh an teocht agus an t-am don róstadh is fearr leat.',
  'اختر درجة الطحن، واضغط مطوّلاً حتى تكتمل الحلقة.': 'Roghnaigh méid an mheilte agus coinnigh an cnaipe síos go dtí go líonann an fáinne.',
  'اختر الأداة، ثم اترك زر الصبّ عند المنطقة الحمراء.': 'Roghnaigh uirlis agus scaoil an cnaipe doirte sa chrios dearg.',
  'تقدّم لك هذه اللعبة رحلة تفاعلية للتعرّف على القهوة، من اختيار الحبوب إلى أول رشفة. وفي «اكتشف قهوتك» يمكنك معرفة أي خلطة تناسب ذوقك وطريقتك في التحضير.': 'Tugann an cluiche seo turas idirghníomhach ó roghnú na bpónairí go dtí do chéad bhlas; ansin aimsigh an cumasc a oireann duit.',
  'إنقاص': 'Laghdaigh', 'زيادة': 'Méadaigh', 'محروق': 'Dóite', 'متوسط مائل للغامق': 'Meánach dorcha', 'حبوب خضراء': 'Pónairí glasa',
  'الناعم جداً يمتزج مع الماء في الكنكة ويمنح القهوة التركية قوامها.': 'Meascann meilt an-mhín le huisce in ibrik chun corp saibhir caife Turcach a chruthú.',
  'الطحن الناعم يساعد على استخلاص النكهة في الدلة.': 'Cuidíonn meilt mhín le blas a bhaint amach sa dallah.',
  'الطحن المتوسط إلى الناعم يتيح مرور الماء تحت ضغط في ماكينة الإسبريسو.': 'Ligeann meilt mheánmhín d’uisce dul tríd an meaisín espresso faoi bhrú.',
  'تحذير: التحميص الزائد يحرق الحبة ويفقدها نكهتها!': 'Rabhadh: dóann róstadh iomarcach an pónaire agus lagaíonn sé an blas!',
  'طحن مناسب للبن': 'Meilt mhaith do na pónairí seo', 'جرّب درجة أنسب': 'Bain triail as meilt eile', 'نسبة التحضير والتقديم': 'Cóimheas grúdaireachta agus freastail',
  'استمر بالضغط لبدء الصبّ': 'Brúigh agus coinnigh chun doirteadh', 'اضغط مطوّلاً لإعادة الصبّ': 'Brúigh agus coinnigh chun doirteadh arís',
  'أضف الحليب': 'Cuir bainne leis', 'تمت إضافة الحليب': 'Cuireadh bainne leis', 'جارٍ سكب الحليب...': 'Bainne á dhoirteadh…',
  'الدرجة المثالية': 'Raon foirfe', 'مؤشر توقيت الصب': 'Tomhas ama doirte',
  'نتيجتي في اختبار اكتشف قهوتك من بن ازحيمان': 'Mo thoradh i dtráth na gceist Caife Izheiman',
  'أنا من محبي القهوة': 'Is maith liom caife atá', 'ترشيحي:': 'Mo mholadh:',
  'تعذّر الوصول إلى حافظة المتصفح.': 'Níorbh fhéidir rochtain a fháil ar an ngearrthaisce.', 'تم نسخ النتيجة': 'Cóipeáladh an toradh',
  'تعذّر النسخ. تحقق من إذن الحافظة في المتصفح.': 'Níorbh fhéidir cóipeáil. Seiceáil cead an ghearrthaisce sa bhrabhsálaí.',
  'أضف': 'Cuir leis', 'تمت إضافة': 'Curtha leis', 'إزالة': 'Bain', 'إسبريسو بالحليب': 'Espresso le bainne',
  'النتيجة النهائية': 'Do thoradh deiridh', 'القهوة المطابقة لذوقك': 'An caife a oireann duit', 'أنت من محبي القهوة': 'Is maith leat',
  'لماذا اخترناها لك؟': 'Cén fáth ar roghnaíomar duit é?', 'قهوتك المقترحة': 'Do chaife molta',
  'متوفرة الآن في فروعنا (١٢ فرعاً في فلسطين و٦ في الأردن).': 'Ar fáil inár siopaí (12 sa Phalaistín agus 6 san Iordáin).',
  'اطلب الآن عبر واتساب': 'Ordaigh trí WhatsApp', 'اطلب المنتج': 'Ordaigh an táirge', 'اكتشف المزيد من المنتجات': 'Faigh amach tuilleadh táirgí',
  'إخفاء طريقة التحضير': 'Folaigh an t-oideas', 'شارك النتيجة': 'Roinn do thoradh', 'العب من جديد': 'Imir arís', 'أعد الاختبار': 'Déan an tráth na gceist arís',
});

Object.assign(EN, {
  'لغة التطبيق': 'App language',
  'اختر لغة جميع الصفحات': 'Choose a language for every page',
  'المرحلة': 'Stage',
  'اختيار المنتج': 'Choose a coffee',
  'التحميص': 'Roasting',
  'التحضير': 'Brewing',
  ' الخلطة المتوارثة تتوازن عند التحميص المتوسط.': ' The traditional blend is balanced at a medium roast.',
  'الطحن': 'Grinding',
  'لهذا البن جرّب الطحن': 'For this coffee, try a grind that is',
  'رجّحت إجاباتك هذه القهوة، خصوصاً': 'Your answers point to this coffee, especially',
  'بن ازحيمان': 'Izheiman Coffee',
  'فنجان قهوة بن ازحيمان': 'A cup of Izheiman coffee',
  'ناعم جداً': 'Very fine',
  'مع هيل مطحون وبجانب التمر.': 'With ground cardamom, served with dates.',
  'في فنجان صغير بعد أن تستقر الرواسب.': 'In a small cup, after the grounds settle.',
  'سادة أو مع حليب مبخّر.': 'Black or with steamed milk.',
  '٧ غم بن لكل ٧٠ مل ماء': '7 g of coffee per 70 ml of water',
  '١٠ غم بن لكل ١٥٠ مل ماء': '10 g of coffee per 150 ml of water',
  '١٨ غم بن لاستخلاص نحو ٣٦ غم إسبريسو': '18 g of coffee for about 36 g of espresso',
  'القوية والغنية بالنكهات': 'Bold and full of flavour',
});
Object.assign(GA, {
  'لغة التطبيق': 'Teanga na haipe',
  'اختر لغة جميع الصفحات': 'Roghnaigh teanga do gach leathanach',
  'المرحلة': 'Céim',
  'اختيار المنتج': 'Roghnaigh caife',
  'التحميص': 'Róstadh',
  'التحضير': 'Grúdú',
  ' الخلطة المتوارثة تتوازن عند التحميص المتوسط.': ' Bíonn an meascán traidisiúnta cothrom ag róstadh meánach.',
  'الطحن': 'Meilt',
  'لهذا البن جرّب الطحن': 'Don chaife seo, bain triail as meilt atá',
  'رجّحت إجاباتك هذه القهوة، خصوصاً': 'Léiríonn do fhreagraí gurb í seo an caife duitse, go háirithe',
  'بن ازحيمان': 'Caife Izheiman',
  'فنجان قهوة بن ازحيمان': 'Cupán caife Izheiman',
  'ناعم جداً': 'Anmhín',
  'مع هيل مطحون وبجانب التمر.': 'Le cardamom meilte, agus dátaí leis.',
  'في فنجان صغير بعد أن تستقر الرواسب.': 'I gcupán beag tar éis don mhaothra socrú.',
  'سادة أو مع حليب مبخّر.': 'Dubh nó le bainne galaithe.',
  '٧ غم بن لكل ٧٠ مل ماء': '7 g caife in aghaidh 70 ml uisce',
  '١٠ غم بن لكل ١٥٠ مل ماء': '10 g caife in aghaidh 150 ml uisce',
  '١٨ غم بن لاستخلاص نحو ٣٦ غم إسبريسو': '18 g caife le haghaidh thart ar 36 g espresso',
  'القوية والغنية بالنكهات': 'Láidir agus lán blasanna',
});

const DICTIONARIES: Record<'en' | 'ga', Record<string, string>> = { en: EN, ga: GA };

type LanguageContextValue = {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
  direction: 'rtl' | 'ltr';
  t: (text: string) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function initialLanguage(): AppLanguage {
  try {
    const saved = window.localStorage.getItem(ADVENTURE_LANGUAGE_STORAGE_KEY);
    return saved === 'en' || saved === 'ga' || saved === 'ar' ? saved : 'ar';
  } catch {
    return 'ar';
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>(initialLanguage);
  const setLanguage = (next: AppLanguage) => {
    setLanguageState(next);
    try {
      window.localStorage.setItem(ADVENTURE_LANGUAGE_STORAGE_KEY, next);
    } catch {
      // Keep the selected language for the current session if storage is unavailable.
    }
  };
  const value = useMemo<LanguageContextValue>(() => ({
    language,
    setLanguage,
    direction: language === 'ar' ? 'rtl' : 'ltr',
    t: (text) => language === 'ar' ? text : DICTIONARIES[language][text] ?? text,
  }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage must be used within LanguageProvider');
  return value;
}
