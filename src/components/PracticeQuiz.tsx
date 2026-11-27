import { useMemo, useState } from 'react';
import { Volume2, RotateCcw, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { ARABIC_ALPHABET } from '../data/arabicAlphabet';
import { INTONATION_PHRASES, STUDIO_WORDS } from '../data/lessonsAndIntonation';
import { speakArabic, playFeedbackSound } from '../utils/audioPlayer';

type QuizTrack = 'all' | 'letters' | 'reading' | 'intonation';

interface QuizQuestion {
  id: string;
  track: Exclude<QuizTrack, 'all'>;
  trackLabelRu: string;
  promptRu: string;
  arabicDisplay?: string;
  audioText?: string;
  options: { label: string; arabicSub?: string }[];
  correctIndex: number;
  explanationRu: string;
}

function buildQuestionBank(): QuizQuestion[] {
  const bank: QuizQuestion[] = [
    // Letters & dot discrimination
    {
      id: 'q-dot-1',
      track: 'letters',
      trackLabelRu: 'Различение букв',
      promptRu: 'Какая буква пишется в начале слова с ДВУМЯ точками снизу?',
      arabicDisplay: 'يـ  /  تـ  /  بـ',
      options: [
        { label: 'Йа [й / и]', arabicSub: 'يـ' },
        { label: 'Та [т]', arabicSub: 'تـ' },
        { label: 'Ба [б]', arabicSub: 'بـ' },
        { label: 'Нун [н]', arabicSub: 'نـ' },
      ],
      correctIndex: 0,
      explanationRu: 'Две точки снизу всегда принадлежат букве Йа (يـ). У Та две точки сверху.',
    },
    {
      id: 'q-dot-2',
      track: 'letters',
      trackLabelRu: 'Различение букв',
      promptRu: 'Назовите букву с точкой внутри и послушайте её звук:',
      arabicDisplay: 'ج',
      audioText: 'ج',
      options: [
        { label: 'Джим [дж]' },
        { label: 'Ха [х̣] (чистый выдох)' },
        { label: 'Кха [х] (твёрдая)' },
        { label: 'Айн [‘]' },
      ],
      correctIndex: 0,
      explanationRu: 'Крючок с точкой внутри — Джим [дж]. Без точек — Ха, с точкой сверху — Кха.',
    },
    {
      id: 'q-dot-3',
      track: 'letters',
      trackLabelRu: 'Различение букв',
      promptRu: 'Какая из этих букв НЕ соединяется с последующей буквой слева?',
      options: [
        { label: 'Даль [д]', arabicSub: 'د' },
        { label: 'Лям [л]', arabicSub: 'ل' },
        { label: 'Син [с]', arabicSub: 'س' },
        { label: 'Кяф [к]', arabicSub: 'ك' },
      ],
      correctIndex: 0,
      explanationRu: 'Даль (د) входит в шестёрку несоединяемых слева букв: ا د ذ ر ز و.',
    },
    {
      id: 'q-dot-4',
      track: 'letters',
      trackLabelRu: 'Различение букв',
      promptRu: 'Сколько точек над буквой Шин [ш]?',
      arabicDisplay: 'ش',
      audioText: 'ش',
      options: [
        { label: 'Три точки сверху' },
        { label: 'Две точки сверху' },
        { label: 'Одна точка сверху' },
        { label: 'Без точек' },
      ],
      correctIndex: 0,
      explanationRu: 'У Син (س) точек нет, а у Шин (ش) над тремя зубчиками стоят три точки.',
    },
    // Reading & harakat
    {
      id: 'q-read-1',
      track: 'reading',
      trackLabelRu: 'Чтение и огласовки',
      promptRu: 'Как правильно читается это слово?',
      arabicDisplay: 'كُتُبْ',
      audioText: 'كُتُبْ',
      options: [
        { label: 'ку-туб (книги)' },
        { label: 'ка-та-ба (он написал)' },
        { label: 'ки-та-бун (книга)' },
        { label: 'ка-тиб (писатель)' },
      ],
      correctIndex: 0,
      explanationRu: 'Две Даммы сверху дают гласные [у], а Сукун на конце закрывает слог: ку-туб.',
    },
    {
      id: 'q-read-2',
      track: 'reading',
      trackLabelRu: 'Чтение и огласовки',
      promptRu: 'Какая огласовка нужна над буквой ب, чтобы прочитать слог [би]?',
      arabicDisplay: 'ب',
      options: [
        { label: 'Кясра (чёрточка снизу)', arabicSub: 'بِ' },
        { label: 'Фатха (чёрточка сверху)', arabicSub: 'بَ' },
        { label: 'Дамма (петелька сверху)', arabicSub: 'بُ' },
        { label: 'Сукун (кружок сверху)', arabicSub: 'بْ' },
      ],
      correctIndex: 0,
      explanationRu: 'Кясра всегда пишется под буквой и даёт краткий звук [и].',
    },
    {
      id: 'q-read-3',
      track: 'reading',
      trackLabelRu: 'Чтение и огласовки',
      promptRu: 'Что делает значок Шадда (ـّ) в слове مُدَرِّسْ (му-дар-рис)?',
      arabicDisplay: 'مُدَرِّسْ',
      audioText: 'مُدَرِّسْ',
      options: [
        { label: 'Удваивает согласный звук [р]' },
        { label: 'Убирает гласный звук после [р]' },
        { label: 'Делает звук [у] долгим' },
        { label: 'Указывает на паузу в предложении' },
      ],
      correctIndex: 0,
      explanationRu: 'Шадда всегда удваивает согласную, над которой стоит: р → рр.',
    },
    // Intonation & Stress
    {
      id: 'q-int-1',
      track: 'intonation',
      trackLabelRu: 'Интонация и ударение',
      promptRu: 'На какой слог падает ударение в слове كِتَابٌ (книга)?',
      arabicDisplay: 'كِتَابٌ',
      audioText: 'كِتَابٌ',
      options: [
        { label: 'На второй долгий слог: ки-ТА́-бун' },
        { label: 'На первый краткий слог: КИ́-та-бун' },
        { label: 'На последний слог: ки-та-БУ́Н' },
      ],
      correctIndex: 0,
      explanationRu: 'Долгий слог с Алифом (تَا) всегда притягивает ударение.',
    },
    {
      id: 'q-int-2',
      track: 'intonation',
      trackLabelRu: 'Интонация и ударение',
      promptRu: 'Какая интонация нужна в общем вопросе «هَلْ تَقْرَأُ الْكِتَابَ؟» (Ты читаешь книгу?)',
      arabicDisplay: 'هَلْ تَقْرَأُ الْكِتَابَ؟',
      audioText: 'هَلْ تَقْرَأُ الْكِتَابَ؟',
      options: [
        { label: 'Восходящая (↗): высокий тон на هَلْ и подъём в конце' },
        { label: 'Спокойно нисходящая (↘) к точке' },
        { label: 'Монотонная без подъёмов' },
      ],
      correctIndex: 0,
      explanationRu: 'В общем вопросе без вопросительного слова «где/как» голос поднимается вверх к концу.',
    },
    {
      id: 'q-int-3',
      track: 'intonation',
      trackLabelRu: 'Интонация и ударение',
      promptRu: 'На какое слово падает главный смысловой пик голоса в вопросе «كَيْفَ حَالُكَ الْيَوْمَ؟»',
      arabicDisplay: 'كَيْفَ حَالُكَ الْيَوْمَ؟',
      audioText: 'كَيْفَ حَالُكَ الْيَوْمَ؟',
      options: [
        { label: 'На вопросительное слово كَيْفَ («Как»)' },
        { label: 'На последнее слово الْيَوْمَ («сегодня»)' },
        { label: 'Одинаково на все слова' },
      ],
      correctIndex: 0,
      explanationRu: 'В специальных вопросах с كَيْفَ / أَيْنَ / مَا пик тона приходится на вопросительное слово, затем голос плавно опускается (↗↘).',
    },
  ];

  // Ensure imported datasets are referenced cleanly for runtime integrity checks
  if (ARABIC_ALPHABET.length < 28 || STUDIO_WORDS.length === 0 || INTONATION_PHRASES.length === 0) {
    return [];
  }
  return bank;
}

interface PracticeQuizProps {
  bestScore: number;
  onUpdateBestScore: (score: number) => void;
}

export function PracticeQuiz({ bestScore, onUpdateBestScore }: PracticeQuizProps) {
  const allQuestions = useMemo(() => buildQuestionBank(), []);
  const [track, setTrack] = useState<QuizTrack>('all');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const questions = useMemo(() => {
    if (track === 'all') return allQuestions;
    return allQuestions.filter((q) => q.track === track);
  }, [allQuestions, track]);

  const currentQuestion = questions[currentIdx] ?? questions[0];

  const handleTrackChange = (nextTrack: QuizTrack) => {
    setTrack(nextTrack);
    setCurrentIdx(0);
    setPickedOption(null);
    setCorrectCount(0);
    setAnsweredCount(0);
    setIsFinished(false);
  };

  const handleAnswer = (optionIdx: number) => {
    if (pickedOption !== null) return;
    setPickedOption(optionIdx);
    const isRight = optionIdx === currentQuestion.correctIndex;
    playFeedbackSound(isRight);
    const nextCorrect = isRight ? correctCount + 1 : correctCount;
    setCorrectCount(nextCorrect);
    setAnsweredCount((c) => c + 1);
    if (nextCorrect > bestScore) {
      onUpdateBestScore(nextCorrect);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      setIsFinished(true);
    } else {
      setCurrentIdx((i) => i + 1);
      setPickedOption(null);
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setPickedOption(null);
    setCorrectCount(0);
    setAnsweredCount(0);
    setIsFinished(false);
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Тренажёр знаний
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Закрепите различение букв, чтение огласовок и расстановку интонации.
          </p>
        </div>

        <div className="text-sm text-slate-600 tabular-nums shrink-0">
          Счёт: <span className="font-bold text-slate-900">{correctCount}</span> / {answeredCount}
          <span className="mx-2 text-slate-300">·</span>
          Рекорд: <span className="font-bold text-emerald-700">{bestScore}</span>
        </div>
      </div>

      {/* Track filter */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-fit max-w-full overflow-x-auto">
        {(
          [
            { id: 'all', label: 'Весь курс' },
            { id: 'letters', label: 'Буквы и точки' },
            { id: 'reading', label: 'Чтение и огласовки' },
            { id: 'intonation', label: 'Интонация' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleTrackChange(item.id)}
            className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
              track === item.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {isFinished ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-center space-y-5">
          <div className="text-xs font-medium text-emerald-700">Тренировка завершена</div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
            Верных ответов: {correctCount} из {questions.length}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-md mx-auto">
            {correctCount === questions.length
              ? 'Отличный результат! Вы уверенно различаете буквы, огласовки и интонационные контуры.'
              : 'Хорошая тренировка! Возвращайтесь к разделам «Буквы» и «Интонация», чтобы закрепить сложные моменты.'}
          </p>
          <button
            type="button"
            onClick={handleRestart}
            className="min-h-[44px] px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-xl inline-flex items-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Пройти ещё раз</span>
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
            <span>{currentQuestion.trackLabelRu}</span>
            <span>
              Вопрос {currentIdx + 1} из {questions.length}
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
            {currentQuestion.promptRu}
          </h2>

          {currentQuestion.arabicDisplay && (
            <div className="bg-slate-50 rounded-xl p-5 flex items-center justify-center gap-4">
              <span dir="rtl" className="font-arabic text-4xl sm:text-5xl text-slate-900">
                {currentQuestion.arabicDisplay}
              </span>
              {currentQuestion.audioText && (
                <button
                  type="button"
                  onClick={() => speakArabic(currentQuestion.audioText!, { rate: 0.78 })}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 transition-colors"
                  aria-label="Прослушать задание"
                >
                  <Volume2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5">
            {currentQuestion.options.map((opt, idx) => {
              const isPicked = pickedOption === idx;
              const isRight = idx === currentQuestion.correctIndex;
              let classes =
                'bg-white border-slate-200 text-slate-800 hover:bg-slate-50';

              if (pickedOption !== null) {
                if (isPicked && isRight) {
                  classes = 'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold';
                } else if (isPicked && !isRight) {
                  classes = 'bg-rose-50 border-rose-500 text-rose-950';
                } else if (isRight) {
                  classes = 'bg-emerald-50/50 border-emerald-300 text-emerald-900';
                }
              }

              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => handleAnswer(idx)}
                  className={`min-h-[48px] w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 ${classes}`}
                >
                  <div className="flex items-center gap-3">
                    {opt.arabicSub && (
                      <span
                        dir="rtl"
                        className="font-arabic text-2xl text-slate-900 w-9 text-center shrink-0"
                      >
                        {opt.arabicSub}
                      </span>
                    )}
                    <span>{opt.label}</span>
                  </div>

                  {pickedOption !== null && isRight && (
                    <span className="text-xs font-semibold text-emerald-700 shrink-0">Верно</span>
                  )}
                  {pickedOption !== null && isPicked && !isRight && (
                    <span className="text-xs font-semibold text-rose-700 shrink-0">Ошибка</span>
                  )}
                </button>
              );
            })}
          </div>

          {pickedOption !== null && (
            <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div
                className={`flex items-start gap-2.5 text-sm p-3.5 rounded-xl flex-1 ${
                  pickedOption === currentQuestion.correctIndex
                    ? 'bg-emerald-50 text-emerald-900'
                    : 'bg-amber-50 text-amber-900'
                }`}
              >
                {pickedOption === currentQuestion.correctIndex ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{currentQuestion.explanationRu}</span>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="min-h-[44px] px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-2 shrink-0 transition-colors"
              >
                <span>
                  {currentIdx + 1 >= questions.length ? 'Завершить' : 'Следующий вопрос'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
