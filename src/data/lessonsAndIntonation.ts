export interface LessonStep {
  id: string;
  number: string;
  titleRu: string;
  summaryRu: string;
  explanationRu: string;
  interactiveDemo: {
    labelRu: string;
    arabicText: string;
    translit: string;
    noteRu: string;
    secondaryArabic?: string;
    secondaryLabelRu?: string;
  };
  checkQuestion: {
    promptRu: string;
    options: string[];
    correctIndex: number;
    feedbackRu: string;
  };
}

export interface HarakatMark {
  id: 'fatha' | 'kasra' | 'damma' | 'sukun' | 'shadda' | 'none';
  symbol: string;
  displayOnBa: string;
  nameRu: string;
  soundSuffixRu: string;
  shortRuleRu: string;
  tonePitch: number; // relative pitch for subtle audio cue
}

export interface StudioLetterSlot {
  baseChar: string;
  nameRu: string;
  consonantSound: string;
  defaultHarakat: HarakatMark['id'];
  connectsLeft: boolean;
  isLongVowel?: boolean;
}

export interface StudioWord {
  id: string;
  wordAr: string;
  meaningRu: string;
  translitDefault: string;
  levelRu: 'Начальный' | 'Средний';
  slots: StudioLetterSlot[];
  readingTipRu: string;
}

export interface StressWordExample {
  id: string;
  wordAr: string;
  meaningRu: string;
  syllables: {
    ar: string;
    ru: string;
    isStressed: boolean;
    typeRu: 'краткий' | 'долгий' | 'закрытый';
  }[];
  ruleExplanationRu: string;
}

export interface IntonationPhrase {
  id: string;
  categoryRu: 'Утверждение' | 'Общий вопрос' | 'Спецвопрос' | 'Приветствие' | 'Перечисление';
  arrowSymbol: '↘' | '↗' | '↗↘' | '↗→' | '↗ ↗ ↘';
  phraseAr: string;
  translitRu: string;
  translationRu: string;
  contourDescriptionRu: string;
  words: {
    ar: string;
    ru: string;
    pitchLevel: number; // 1 (low) to 5 (high)
    isFocus?: boolean;
    pauseAfter?: boolean;
  }[];
}

export const BEGINNER_LESSONS: LessonStep[] = [
  {
    id: 'rtl-flow',
    number: '01',
    titleRu: 'Чтение и письмо справа налево',
    summaryRu: 'Арабская строка всегда движется справа налево — от правого поля к левому.',
    explanationRu:
      'В отличие от русского языка, в арабском первая буква слова стоит справа, а последняя — слева. При этом большинство букв соединяются друг с другом в плавную вязь, словно прописные буквы.',
    interactiveDemo: {
      labelRu: 'Слово «книга» по буквам и слитно',
      arabicText: 'كِتَابٌ',
      translit: 'ки-та́-бун',
      noteRu: 'Первая буква ك (к) находится справа, за ней влево идут ت (т), ا (а) и ب (б).',
      secondaryArabic: 'ك  +  ت  +  ا  +  ب',
      secondaryLabelRu: 'Справа налево (отдельно)',
    },
    checkQuestion: {
      promptRu: 'С какой стороны начинается слово «كِتَابٌ» (китабун)?',
      options: ['Справа, с буквы ك (к)', 'Слева, с буквы ب (б)', 'Всегда из середины слова'],
      correctIndex: 0,
      feedbackRu: 'Верно! Арабские слова всегда читаются и пишутся строго справа налево.',
    },
  },
  {
    id: 'six-non-connectors',
    number: '02',
    titleRu: 'Шесть букв, которые не соединяются слева',
    summaryRu: 'Буквы ا د ذ ر ز و принимают соединение справа, но оставляют пробел слева.',
    explanationRu:
      'Это одно из самых важных правил для чтения. 22 буквы тянут руку в обе стороны, а вот 6 букв — Алиф (ا), Даль (د), Заль (ذ), Ра (ر), Зай (ز) и Уау (و) — никогда не соединяются со следующей буквой слева. Поэтому слово может распадаться на несколько визуальных «островков», хотя это одно слово.',
    interactiveDemo: {
      labelRu: 'Слово «урок» — буквы не сливаются в одну линию',
      arabicText: 'دَرْسٌ',
      translit: 'да́р-сун',
      noteRu: 'И د (д), и ر (р) входят в шестёрку несоединяемых слева, поэтому каждая буква в слове стоит отдельно.',
      secondaryArabic: 'د | ر | س',
      secondaryLabelRu: 'Разрывы связи после د и ر',
    },
    checkQuestion: {
      promptRu: 'Сколько букв в арабском алфавите НЕ соединяются с буквой слева?',
      options: ['6 букв (ا د ذ ر ز و)', '14 букв', 'Ни одна не разрывает слово'],
      correctIndex: 0,
      feedbackRu: 'Точно! Запомните шестёрку «одиночек слева»: ا د ذ ر ز و.',
    },
  },
  {
    id: 'dots-matter',
    number: '03',
    titleRu: 'Точки определяют букву',
    summaryRu: 'Одинаковый «скелет» буквы читается по-разному в зависимости от точек.',
    explanationRu:
      'Чтобы не путать буквы, смотрите не только на изгиб, но и на точки: сколько их (1, 2 или 3) и где они находятся (сверху или снизу). Например, одна точка снизу даёт звук [б], а две точки сверху на той же форме — уже [т].',
    interactiveDemo: {
      labelRu: 'Одна основа — три разных звука',
      arabicText: 'بَ  ·  تَ  ·  ثَ',
      translit: 'ба  ·  та  ·  с̱а',
      noteRu: 'Снизу 1 точка = «ба». Сверху 2 точки = «та». Сверху 3 точки = межзубное «са».',
    },
    checkQuestion: {
      promptRu: 'Какая буква имеет ДВЕ точки снизу в начале слова?',
      options: ['Йа (يـ)', 'Та (تـ)', 'Нун (نـ)'],
      correctIndex: 0,
      feedbackRu: 'Правильно! Две точки снизу — это всегда буква Йа (ي). У Та две точки сверху.',
    },
  },
  {
    id: 'three-vowels',
    number: '04',
    titleRu: 'Три главные огласовки: Фатха, Кясра, Дамма',
    summaryRu: 'Короткие гласные в арабском ставятся над или под согласной буквой.',
    explanationRu:
      'В арабском алфавите записаны в основном согласные. Чтобы указать, какая гласная звучит после буквы, ставят маленькие значки — огласовки (харакаты): чёрточка сверху (Фатха) даёт [а], чёрточка снизу (Кясра) даёт [и], а петелька сверху (Дамма) даёт [у].',
    interactiveDemo: {
      labelRu: 'Одна буква «Б» с тремя огласовками',
      arabicText: 'بَ  ·  بِ  ·  بُ',
      translit: 'ба  ·  би  ·  бу',
      noteRu: 'Чёрточка сверху = [а], снизу = [и], запятая-петелька сверху = [у].',
    },
    checkQuestion: {
      promptRu: 'Как прочитается буква «م» (м) с чёрточкой снизу (مِ)?',
      options: ['ми', 'ма', 'му'],
      correctIndex: 0,
      feedbackRu: 'Отлично! Чёрточка снизу — это Кясра, она даёт звук [и]: مِ = ми.',
    },
  },
  {
    id: 'sukun-shadda',
    number: '05',
    titleRu: 'Сукун (тишина) и Шадда (удвоение)',
    summaryRu: 'Кружок над буквой убирает гласную, а значок «w» удваивает согласный звук.',
    explanationRu:
      'Если после согласной нет гласного звука (закрытый слог), над ней ставят маленький кружок — Сукун (ـْ). А если согласную нужно произнести протяжно, удвоенно (как «нн» в слове «ванна»), ставят знак Шадда (ـّ) вместе с огласовкой.',
    interactiveDemo: {
      labelRu: 'Сравните «мадраса» (сукун) и «муаллим» (шадда)',
      arabicText: 'مَدْرَسَةٌ  ·  مُعَلِّمٌ',
      translit: 'мад-ра-са-тун  ·  му-‘ал-ли-мун',
      noteRu: 'Над د стоит сукун (просто [д] без гласной), а над ل стоит шадда с кясрой — двойное [лл] + [и].',
    },
    checkQuestion: {
      promptRu: 'Что означает маленький кружок (ـْ) над согласной буквой?',
      options: [
        'Отсутствие гласного звука (согласная читается кратко)',
        'Удвоение согласного звука',
        'Долгий звук [у:]',
      ],
      correctIndex: 0,
      feedbackRu: 'Верно! Сукун — это «тишина» после согласной, он закрывает слог.',
    },
  },
];

export const HARAKAT_MARKS: HarakatMark[] = [
  {
    id: 'fatha',
    symbol: 'َ',
    displayOnBa: 'بَ',
    nameRu: 'Фатха',
    soundSuffixRu: 'а',
    shortRuleRu: 'Косая чёрточка сверху: добавляет краткий звук [а].',
    tonePitch: 340,
  },
  {
    id: 'kasra',
    symbol: 'ِ',
    displayOnBa: 'بِ',
    nameRu: 'Кясра',
    soundSuffixRu: 'и',
    shortRuleRu: 'Косая чёрточка снизу: добавляет краткий звук [и].',
    tonePitch: 420,
  },
  {
    id: 'damma',
    symbol: 'ُ',
    displayOnBa: 'بُ',
    nameRu: 'Дамма',
    soundSuffixRu: 'у',
    shortRuleRu: 'Маленькая петелька сверху: добавляет краткий звук [у].',
    tonePitch: 290,
  },
  {
    id: 'sukun',
    symbol: 'ْ',
    displayOnBa: 'بْ',
    nameRu: 'Сукун',
    soundSuffixRu: '',
    shortRuleRu: 'Кружок сверху: гласной после согласной нет (закрытый слог).',
    tonePitch: 240,
  },
  {
    id: 'shadda',
    symbol: 'َّ',
    displayOnBa: 'بَّ',
    nameRu: 'Шадда + Фатха',
    soundSuffixRu: 'а (удвоенная)',
    shortRuleRu: 'Волна «w» сверху: удваивает согласную (например, бб + а).',
    tonePitch: 380,
  },
];

export const HARAKAT_TO_CHAR: Record<HarakatMark['id'], string> = {
  fatha: '\u064E',
  kasra: '\u0650',
  damma: '\u064F',
  sukun: '\u0652',
  shadda: '\u0651\u064E',
  none: '',
};

export const STUDIO_WORDS: StudioWord[] = [
  {
    id: 'kataba',
    wordAr: 'كَتَبَ',
    meaningRu: 'он написал',
    translitDefault: 'ка-та-ба',
    levelRu: 'Начальный',
    readingTipRu: 'Все три буквы имеют огласовку Фатха — три ровных открытых слога.',
    slots: [
      { baseChar: 'ك', nameRu: 'Кяф', consonantSound: 'к', defaultHarakat: 'fatha', connectsLeft: true },
      { baseChar: 'ت', nameRu: 'Та', consonantSound: 'т', defaultHarakat: 'fatha', connectsLeft: true },
      { baseChar: 'ب', nameRu: 'Ба', consonantSound: 'б', defaultHarakat: 'fatha', connectsLeft: true },
    ],
  },
  {
    id: 'kutub',
    wordAr: 'كُتُبْ',
    meaningRu: 'книги',
    translitDefault: 'ку-туб',
    levelRu: 'Начальный',
    readingTipRu: 'Две Даммы и Сукун в конце: обратите внимание, как меняется чтение по сравнению с «катаба».',
    slots: [
      { baseChar: 'ك', nameRu: 'Кяф', consonantSound: 'к', defaultHarakat: 'damma', connectsLeft: true },
      { baseChar: 'ت', nameRu: 'Та', consonantSound: 'т', defaultHarakat: 'damma', connectsLeft: true },
      { baseChar: 'ب', nameRu: 'Ба', consonantSound: 'б', defaultHarakat: 'sukun', connectsLeft: true },
    ],
  },
  {
    id: 'qalam',
    wordAr: 'قَلَمْ',
    meaningRu: 'ручка / карандаш',
    translitDefault: 'к̣а-лам',
    levelRu: 'Начальный',
    readingTipRu: 'Первая буква ق (глубокий [к]) делает первый слог чуть глубже, а в конце сукун закрывает слог «лам».',
    slots: [
      { baseChar: 'ق', nameRu: 'Каф', consonantSound: 'к̣', defaultHarakat: 'fatha', connectsLeft: true },
      { baseChar: 'ل', nameRu: 'Лям', consonantSound: 'л', defaultHarakat: 'fatha', connectsLeft: true },
      { baseChar: 'م', nameRu: 'Мим', consonantSound: 'м', defaultHarakat: 'sukun', connectsLeft: true },
    ],
  },
  {
    id: 'darasa',
    wordAr: 'دَرَسَ',
    meaningRu: 'он учился',
    translitDefault: 'да-ра-са',
    levelRu: 'Начальный',
    readingTipRu: 'Буквы د и ر не соединяются слева, но читаются плавно с фатхами.',
    slots: [
      { baseChar: 'د', nameRu: 'Даль', consonantSound: 'д', defaultHarakat: 'fatha', connectsLeft: false },
      { baseChar: 'ر', nameRu: 'Ра', consonantSound: 'р', defaultHarakat: 'fatha', connectsLeft: false },
      { baseChar: 'س', nameRu: 'Син', consonantSound: 'с', defaultHarakat: 'fatha', connectsLeft: true },
    ],
  },
  {
    id: 'shams',
    wordAr: 'شَمْسْ',
    meaningRu: 'солнце',
    translitDefault: 'шамс',
    levelRu: 'Средний',
    readingTipRu: 'Один закрытый слог: ша + м + с без гласных в середине и конце.',
    slots: [
      { baseChar: 'ش', nameRu: 'Шин', consonantSound: 'ш', defaultHarakat: 'fatha', connectsLeft: true },
      { baseChar: 'م', nameRu: 'Мим', consonantSound: 'м', defaultHarakat: 'sukun', connectsLeft: true },
      { baseChar: 'س', nameRu: 'Син', consonantSound: 'с', defaultHarakat: 'sukun', connectsLeft: true },
    ],
  },
  {
    id: 'mudarris',
    wordAr: 'مُدَرِّسْ',
    meaningRu: 'учитель',
    translitDefault: 'му-дар-рис',
    levelRu: 'Средний',
    readingTipRu: 'В середине над буквой ر стоит Шадда — звук [р] удваивается.',
    slots: [
      { baseChar: 'م', nameRu: 'Мим', consonantSound: 'м', defaultHarakat: 'damma', connectsLeft: true },
      { baseChar: 'د', nameRu: 'Даль', consonantSound: 'д', defaultHarakat: 'fatha', connectsLeft: false },
      { baseChar: 'ر', nameRu: 'Ра', consonantSound: 'р', defaultHarakat: 'shadda', connectsLeft: false },
      { baseChar: 'س', nameRu: 'Син', consonantSound: 'с', defaultHarakat: 'sukun', connectsLeft: true },
    ],
  },
];

export const STRESS_WORD_EXAMPLES: StressWordExample[] = [
  {
    id: 'kitabun',
    wordAr: 'كِتَابٌ',
    meaningRu: 'книга',
    syllables: [
      { ar: 'كِ', ru: 'ки', isStressed: false, typeRu: 'краткий' },
      { ar: 'تَا', ru: 'ТА́А', isStressed: true, typeRu: 'долгий' },
      { ar: 'بٌ', ru: 'бун', isStressed: false, typeRu: 'закрытый' },
    ],
    ruleExplanationRu: 'Ударение всегда падает на долгий слог (с Алифом, Уау или Йа) ближе к концу слова: ки-ТА́-бун.',
  },
  {
    id: 'madrasa',
    wordAr: 'مَدْرَسَةٌ',
    meaningRu: 'школа',
    syllables: [
      { ar: 'مَدْ', ru: 'МА́Д', isStressed: true, typeRu: 'закрытый' },
      { ar: 'رَ', ru: 'ра', isStressed: false, typeRu: 'краткий' },
      { ar: 'سَ', ru: 'са', isStressed: false, typeRu: 'краткий' },
      { ar: 'ةٌ', ru: 'тун', isStressed: false, typeRu: 'закрытый' },
    ],
    ruleExplanationRu: 'Когда в слове нет долгих гласных, ударение стремится к началу или на предпоследний закрытый слог: МА́д-ра-са-тун.',
  },
  {
    id: 'kataba-stress',
    wordAr: 'كَتَبَ',
    meaningRu: 'он написал',
    syllables: [
      { ar: 'كَ', ru: 'КА́', isStressed: true, typeRu: 'краткий' },
      { ar: 'تَ', ru: 'та', isStressed: false, typeRu: 'краткий' },
      { ar: 'بَ', ru: 'ба', isStressed: false, typeRu: 'краткий' },
    ],
    ruleExplanationRu: 'В слове из трёх кратких открытых слогов ударение падает на самый первый слог: КА́-та-ба.',
  },
  {
    id: 'muallim',
    wordAr: 'مُعَلِّمٌ',
    meaningRu: 'преподаватель',
    syllables: [
      { ar: 'مُ', ru: 'му', isStressed: false, typeRu: 'краткий' },
      { ar: 'عَلْ', ru: '‘А́ЛЬ', isStressed: true, typeRu: 'закрытый' },
      { ar: 'لِ', ru: 'ли', isStressed: false, typeRu: 'краткий' },
      { ar: 'مٌ', ru: 'мун', isStressed: false, typeRu: 'закрытый' },
    ],
    ruleExplanationRu: 'Удвоенная буква (Шадда) образует закрытый слог перед ней и притягивает ударение: му-‘А́Л-ли-мун.',
  },
];

export const INTONATION_PHRASES: IntonationPhrase[] = [
  {
    id: 'statement-student',
    categoryRu: 'Утверждение',
    arrowSymbol: '↘',
    phraseAr: 'أَنَا طَالِبٌ فِي الْمَدْرَسَةِ',
    translitRu: 'А́на т̣а́либун | филь-ма́драсати',
    translationRu: 'Я ученик в школе.',
    contourDescriptionRu:
      'Спокойная нисходящая интонация (↘): голос держится ровно на первом слове, слегка приподнимается на смысловом слове «ученик» (طَالِبٌ) и мягко опускается к концу фразы.',
    words: [
      { ar: 'أَنَا', ru: 'А́на (Я)', pitchLevel: 3 },
      { ar: 'طَالِبٌ', ru: 'т̣а́либун (ученик)', pitchLevel: 4, isFocus: true, pauseAfter: true },
      { ar: 'فِي', ru: 'фи (в)', pitchLevel: 2 },
      { ar: 'الْمَدْرَسَةِ', ru: 'аль-ма́драсати (школе)', pitchLevel: 1 },
    ],
  },
  {
    id: 'yes-no-question',
    categoryRu: 'Общий вопрос',
    arrowSymbol: '↗',
    phraseAr: 'هَلْ تَقْرَأُ الْكِتَابَ؟',
    translitRu: 'Халь та́к̣ра’у | аль-кита́ба?',
    translationRu: 'Ты читаешь книгу?',
    contourDescriptionRu:
      'Восходящая интонация (↗): вопросительная частица هَلْ сразу задаёт высокий тон, а на последнем слове голос заметно уходит вверх, как в русском вопросе без вопросительного слова.',
    words: [
      { ar: 'هَلْ', ru: 'Халь (Разве)', pitchLevel: 4, isFocus: true },
      { ar: 'تَقْرَأُ', ru: 'та́к̣ра’у (читаешь)', pitchLevel: 3, pauseAfter: true },
      { ar: 'الْكِتَابَ؟', ru: 'аль-кита́ба? (книгу)', pitchLevel: 5 },
    ],
  },
  {
    id: 'wh-question',
    categoryRu: 'Спецвопрос',
    arrowSymbol: '↗↘',
    phraseAr: 'كَيْفَ حَالُكَ الْيَوْمَ؟',
    translitRu: 'Ка́йфа | х̣а́лука | аль-я́ум?',
    translationRu: 'Как твои дела сегодня?',
    contourDescriptionRu:
      'Интонация «горка» (↗↘): пик голоса приходится на вопросительное слово كَيْفَ («Как»), а затем тон плавно снижается к слову «сегодня».',
    words: [
      { ar: 'كَيْفَ', ru: 'Ка́йфа (Как)', pitchLevel: 5, isFocus: true, pauseAfter: true },
      { ar: 'حَالُكَ', ru: 'х̣а́лука (дела твои)', pitchLevel: 3 },
      { ar: 'الْيَوْمَ؟', ru: 'аль-я́ум? (сегодня)', pitchLevel: 2 },
    ],
  },
  {
    id: 'greeting',
    categoryRu: 'Приветствие',
    arrowSymbol: '↗→',
    phraseAr: 'مَرْحَبًا بِكُمْ فِي دَرْسِنَا',
    translitRu: 'Ма́рх̣абан бикум | фи да́рсина!',
    translationRu: 'Добро пожаловать на наш урок!',
    contourDescriptionRu:
      'Тёплая приветственная интонация (↗→): бодрый подъём на слове «Мархабан», короткая пауза и ровное, доброжелательное завершение.',
    words: [
      { ar: 'مَرْحَبًا', ru: 'Ма́рх̣абан (Привет)', pitchLevel: 5, isFocus: true },
      { ar: 'بِكُمْ', ru: 'бикум (вам)', pitchLevel: 4, pauseAfter: true },
      { ar: 'فِي', ru: 'фи (на)', pitchLevel: 3 },
      { ar: 'دَرْسِنَا', ru: 'да́рсина (нашем уроке)', pitchLevel: 3 },
    ],
  },
  {
    id: 'listing',
    categoryRu: 'Перечисление',
    arrowSymbol: '↗ ↗ ↘',
    phraseAr: 'قَرَأْتُ كِتَابًا وَكَتَبْتُ دَرْسًا',
    translitRu: 'К̣ара́’ту кита́бан | ва ката́бту да́рсан',
    translationRu: 'Я прочитал книгу и написал урок.',
    contourDescriptionRu:
      'Незавершённая первая часть поднимается перед паузой (↗), показывая продолжение мысли, а вторая часть спокойно опускается к точке (↘).',
    words: [
      { ar: 'قَرَأْتُ', ru: 'К̣ара́’ту (я прочёл)', pitchLevel: 3 },
      { ar: 'كِتَابًا', ru: 'кита́бан (книгу)', pitchLevel: 4, pauseAfter: true },
      { ar: 'وَكَتَبْتُ', ru: 'ва ката́бту (и написал)', pitchLevel: 3 },
      { ar: 'دَرْسًا', ru: 'да́рсан (урок)', pitchLevel: 1, isFocus: true },
    ],
  },
];
