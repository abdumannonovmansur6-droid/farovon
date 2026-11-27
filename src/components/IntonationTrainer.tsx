import { useState } from 'react';
import { Volume2, CheckCircle2, AlertCircle, RotateCcw } from 'lucide-react';
import {
  INTONATION_PHRASES,
  STRESS_WORD_EXAMPLES,
} from '../data/lessonsAndIntonation';
import { speakArabic, playIntonationContour, playFeedbackSound } from '../utils/audioPlayer';

type IntonationTab = 'phrase' | 'stress';

const CONTOUR_OPTIONS: { id: '↘' | '↗' | '↗↘' | '↗→' | '↗ ↗ ↘'; label: string }[] = [
  { id: '↘', label: '↘ Спокойно вниз (утверждение)' },
  { id: '↗', label: '↗ Вверх к концу (общий вопрос)' },
  { id: '↗↘', label: '↗↘ Пик на вопросе и спад' },
  { id: '↗→', label: '↗→ Бодрое приветствие' },
  { id: '↗ ↗ ↘', label: '↗↘ Перечисление с паузой' },
];

export function IntonationTrainer() {
  const [tab, setTab] = useState<IntonationTab>('phrase');

  // Phrase Intonation State
  const [selectedPhraseId, setSelectedPhraseId] = useState(INTONATION_PHRASES[0].id);
  const [phraseMode, setPhraseMode] = useState<'study' | 'place'>('study');
  const [activeWordStep, setActiveWordStep] = useState<number | null>(null);

  // User placement state for phrase practice
  const [userFocusIdx, setUserFocusIdx] = useState<number | null>(null);
  const [userPauseIndices, setUserPauseIndices] = useState<number[]>([]);
  const [userArrow, setUserArrow] = useState<string>('');
  const [phraseCheck, setPhraseCheck] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Word Stress State
  const [stressPractice, setStressPractice] = useState(false);
  const [stressGuesses, setStressGuesses] = useState<Record<string, number>>({});

  const phrase =
    INTONATION_PHRASES.find((p) => p.id === selectedPhraseId) ?? INTONATION_PHRASES[0];

  const handleSelectPhrase = (id: string) => {
    setSelectedPhraseId(id);
    setActiveWordStep(null);
    setUserFocusIdx(null);
    setUserPauseIndices([]);
    setUserArrow('');
    setPhraseCheck('idle');
  };

  const handlePlayPhrase = (slow = false) => {
    const levels = phrase.words.map((w) => w.pitchLevel);
    setActiveWordStep(0);
    speakArabic(phrase.phraseAr, {
      rate: slow ? 0.65 : 0.88,
      fallbackPitchContour: levels,
      onWordStep: (idx) => setActiveWordStep(idx),
      onEnd: () => setTimeout(() => setActiveWordStep(null), 350),
    });
  };

  const handlePlayPitchOnly = () => {
    const levels = phrase.words.map((w) => w.pitchLevel);
    setActiveWordStep(0);
    playIntonationContour(levels);
    levels.forEach((_, idx) => {
      setTimeout(() => setActiveWordStep(idx), idx * 240);
    });
    setTimeout(() => setActiveWordStep(null), levels.length * 240 + 250);
  };

  const togglePauseAfter = (idx: number) => {
    setPhraseCheck('idle');
    setUserPauseIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleCheckPhrasePlacement = () => {
    const targetFocusIdx = phrase.words.findIndex((w) => w.isFocus);
    const focusMatches = targetFocusIdx === -1 || userFocusIdx === targetFocusIdx;
    const arrowMatches = userArrow === phrase.arrowSymbol;
    const isCorrect = focusMatches && arrowMatches;
    setPhraseCheck(isCorrect ? 'correct' : 'wrong');
    playFeedbackSound(isCorrect);
  };

  // Build SVG path for the pitch contour (Right-to-Left aligned to match Arabic reading flow)
  const wordCount = phrase.words.length;
  const svgWidth = 600;
  const svgHeight = 120;
  const rtlPoints = phrase.words.map((w, idx) => {
    // Word 0 is rightmost in RTL
    const x = svgWidth - ((idx + 0.5) / wordCount) * svgWidth;
    const y = svgHeight - 16 - ((w.pitchLevel - 1) / 4) * (svgHeight - 36);
    return { x, y, word: w, idx };
  });

  const smoothPath = rtlPoints
    .map((pt, i) => (i === 0 ? `M ${pt.x} ${pt.y}` : `L ${pt.x} ${pt.y}`))
    .join(' ');

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Ударение и интонация в арабском языке
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            Учитесь слышать движение голоса, выделять главное слово по смыслу и правильно
            ставить ударение внутри слов.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit shrink-0">
          <button
            type="button"
            onClick={() => setTab('phrase')}
            className={`min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap transition-colors ${
              tab === 'phrase'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Интонация фраз
          </button>
          <button
            type="button"
            onClick={() => setTab('stress')}
            className={`min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap transition-colors ${
              tab === 'stress'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Ударение в словах
          </button>
        </div>
      </div>

      {tab === 'phrase' ? (
        <div className="space-y-6">
          {/* Phrase selector */}
          <div className="flex flex-wrap gap-2">
            {INTONATION_PHRASES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPhrase(item.id)}
                className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2 ${
                  item.id === phrase.id
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span>{item.categoryRu}</span>
                <span className="font-mono text-xs opacity-80">{item.arrowSymbol}</span>
              </button>
            ))}
          </div>

          {/* Interactive Intonation Stage */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-medium text-slate-500">
                  Тип интонации: {phrase.categoryRu} · Направление {phrase.arrowSymbol}
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  «{phrase.translationRu}»
                </h2>
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setPhraseMode('study');
                    setPhraseCheck('idle');
                  }}
                  className={`min-h-[38px] px-3.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                    phraseMode === 'study'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Разбор контура
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPhraseMode('place');
                    setPhraseCheck('idle');
                  }}
                  className={`min-h-[38px] px-3.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                    phraseMode === 'place'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Расставить самому
                </button>
              </div>
            </div>

            {/* Pitch Contour Visualization + RTL Word Cards */}
            <div className="bg-slate-50 rounded-2xl p-4 sm:p-6 space-y-4">
              {phraseMode === 'study' ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Конец фразы (слева)</span>
                    <span>График высоты голоса (справа налево)</span>
                    <span>Начало фразы (справа)</span>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-3">
                    <svg
                      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                      className="w-full h-24 sm:h-28 overflow-visible"
                      role="img"
                      aria-label={`Мелодический контур фразы ${phrase.translationRu}`}
                    >
                      {/* Horizontal pitch reference lines */}
                      {[25, 60, 95].map((y) => (
                        <line
                          key={y}
                          x1={12}
                          x2={svgWidth - 12}
                          y1={y}
                          y2={y}
                          stroke="#E2E8F0"
                          strokeDasharray="4 4"
                          strokeWidth="1"
                        />
                      ))}

                      <path
                        d={smoothPath}
                        fill="none"
                        stroke="#047857"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {rtlPoints.map((pt) => {
                        const isPlaying = activeWordStep === pt.idx;
                        const isFocus = pt.word.isFocus;
                        return (
                          <g key={pt.idx}>
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={isPlaying ? 9 : isFocus ? 7 : 5}
                              fill={isPlaying ? '#D97706' : isFocus ? '#047857' : '#0F172A'}
                              stroke="#FFFFFF"
                              strokeWidth="2"
                            />
                            {isFocus && (
                              <text
                                x={pt.x}
                                y={pt.y - 12}
                                textAnchor="middle"
                                className="fill-emerald-700 text-[11px] font-semibold"
                              >
                                Акцент
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-xl p-3 text-xs sm:text-sm text-slate-700">
                  Задание: нажмите на слово, которое несётся главным акцентом голоса,
                  при желании отметьте паузу «|» между словами и выберите направление интонации.
                </div>
              )}

              {/* RTL Word blocks */}
              <div
                dir="rtl"
                className="flex flex-wrap items-stretch justify-center gap-2 sm:gap-3"
              >
                {phrase.words.map((word, idx) => {
                  const isCurrentPlaying = activeWordStep === idx;
                  const isFocusShown =
                    phraseMode === 'study' ? Boolean(word.isFocus) : userFocusIdx === idx;
                  const hasPauseAfter =
                    phraseMode === 'study'
                      ? Boolean(word.pauseAfter)
                      : userPauseIndices.includes(idx);

                  return (
                    <div key={`${word.ar}-${idx}`} className="flex items-center gap-2">
                      <button
                        type="button"
                        dir="ltr"
                        onClick={() => {
                          if (phraseMode === 'place') {
                            setUserFocusIdx(idx);
                            setPhraseCheck('idle');
                          }
                          speakArabic(word.ar, { rate: 0.78 });
                        }}
                        className={`min-h-[84px] min-w-[100px] px-3.5 py-2.5 rounded-xl border text-center transition-colors flex flex-col items-center justify-center gap-1 ${
                          isCurrentPlaying
                            ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-400'
                            : isFocusShown
                              ? 'bg-emerald-50 border-emerald-600'
                              : 'bg-white border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span dir="rtl" className="font-arabic text-2xl sm:text-3xl text-slate-900">
                          {word.ar}
                        </span>
                        <span className="text-xs font-medium text-slate-600">{word.ru}</span>
                        {isFocusShown && (
                          <span className="text-[11px] font-semibold text-emerald-700">
                            ▲ Акцент
                          </span>
                        )}
                      </button>

                      {idx < phrase.words.length - 1 && (
                        phraseMode === 'place' ? (
                          <button
                            type="button"
                            onClick={() => togglePauseAfter(idx)}
                            className={`min-h-[44px] min-w-[32px] px-1.5 rounded-lg border text-xs font-mono font-bold transition-colors ${
                              hasPauseAfter
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-white text-slate-400 border-dashed border-slate-300 hover:text-slate-700'
                            }`}
                            title="Поставить или убрать паузу"
                          >
                            |
                          </button>
                        ) : (
                          hasPauseAfter && (
                            <span
                              className="text-slate-400 font-mono text-lg px-0.5"
                              title="Короткая смысловая пауза"
                            >
                              |
                            </span>
                          )
                        )
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Transliteration & Playback controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <div className="text-sm text-slate-700">
                  <span className="text-slate-500">Чтение с паузами: </span>
                  <span className="font-semibold">{phrase.translitRu}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePlayPhrase(false)}
                    className="min-h-[44px] px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold rounded-xl inline-flex items-center gap-2 transition-colors"
                  >
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                    <span>Слушать фразу</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePlayPhrase(true)}
                    className="min-h-[44px] px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 text-xs font-semibold rounded-xl transition-colors"
                  >
                    Медленно
                  </button>
                  <button
                    type="button"
                    onClick={handlePlayPitchOnly}
                    className="min-h-[44px] px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 text-xs font-semibold rounded-xl transition-colors"
                  >
                    Мелодия тона
                  </button>
                </div>
              </div>
            </div>

            {phraseMode === 'study' ? (
              <p className="text-sm text-slate-600 leading-relaxed">
                {phrase.contourDescriptionRu}
              </p>
            ) : (
              <div className="space-y-4 pt-2 border-t border-slate-200">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700">
                    Выберите направление интонации для этой фразы:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {CONTOUR_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setUserArrow(opt.id);
                          setPhraseCheck('idle');
                        }}
                        className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                          userArrow === opt.id
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCheckPhrasePlacement}
                    disabled={userFocusIdx === null || !userArrow}
                    className="min-h-[44px] px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-semibold rounded-xl transition-colors"
                  >
                    Проверить расстановку
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectPhrase(phrase.id)}
                    className="min-h-[44px] px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Сбросить</span>
                  </button>
                </div>

                {phraseCheck === 'correct' && (
                  <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 bg-emerald-50 px-4 py-3 rounded-xl">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                    <span>Верно! Логическое ударение и мелодика фразы расставлены правильно.</span>
                  </div>
                )}

                {phraseCheck === 'wrong' && (
                  <div className="inline-flex items-center gap-2 text-sm font-medium text-rose-800 bg-rose-50 px-4 py-3 rounded-xl">
                    <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" aria-hidden="true" />
                    <span>
                      Не совсем точно. Нажмите «Слушать фразу» или переключитесь на «Разбор
                      контура», чтобы увидеть подсказку.
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Word Stress Section */
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900">
                Главное правило арабского ударения
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Ударение в арабском слове почти всегда предсказуемо: оно притягивается к
                долгому гласному или закрытому слогу ближе к концу, а если их нет — уходит на
                первый слог.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setStressPractice((v) => !v);
                setStressGuesses({});
              }}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                stressPractice
                  ? 'bg-slate-900 text-white'
                  : 'bg-emerald-700 text-white hover:bg-emerald-800'
              }`}
            >
              {stressPractice ? 'Показать ответы' : 'Проверить себя'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {STRESS_WORD_EXAMPLES.map((item) => {
              const userGuess = stressGuesses[item.id];
              const hasGuessed = userGuess !== undefined;
              const isGuessRight =
                hasGuessed && item.syllables[userGuess]?.isStressed === true;

              return (
                <div
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500">Значение: {item.meaningRu}</div>
                      <div dir="rtl" className="font-arabic text-3xl text-slate-900 mt-1">
                        {item.wordAr}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakArabic(item.wordAr, { rate: 0.75 })}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
                      aria-label={`Послушать слово ${item.meaningRu}`}
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Syllables RTL */}
                  <div dir="rtl" className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {item.syllables.map((syl, idx) => {
                      const showStressed = !stressPractice
                        ? syl.isStressed
                        : hasGuessed && syl.isStressed;
                      const isWrongPick =
                        stressPractice && userGuess === idx && !syl.isStressed;

                      return (
                        <button
                          key={`${syl.ar}-${idx}`}
                          type="button"
                          dir="ltr"
                          onClick={() => {
                            if (stressPractice) {
                              setStressGuesses((prev) => ({ ...prev, [item.id]: idx }));
                              playFeedbackSound(syl.isStressed);
                            } else {
                              speakArabic(syl.ar, { rate: 0.72 });
                            }
                          }}
                          className={`min-h-[78px] p-2.5 rounded-xl border text-center transition-colors flex flex-col items-center justify-center gap-0.5 ${
                            isWrongPick
                              ? 'bg-rose-50 border-rose-500'
                              : showStressed
                                ? 'bg-emerald-50 border-emerald-600'
                                : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <span dir="rtl" className="font-arabic text-2xl text-slate-900">
                            {syl.ar}
                          </span>
                          <span className="text-xs font-bold text-slate-800">{syl.ru}</span>
                          <span className="text-[10px] text-slate-500">{syl.typeRu}</span>
                        </button>
                      );
                    })}
                  </div>

                  {stressPractice ? (
                    <div className="text-xs">
                      {!hasGuessed ? (
                        <span className="text-slate-500">
                          Нажмите на слог (справа налево), на который падает ударение.
                        </span>
                      ) : isGuessRight ? (
                        <span className="text-emerald-700 font-semibold">
                          Верно! {item.ruleExplanationRu}
                        </span>
                      ) : (
                        <span className="text-rose-700 font-medium">
                          Попробуйте другой слог. Подсказка: ищите долгий или закрытый слог.
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.ruleExplanationRu}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
