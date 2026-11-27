import { useMemo, useState } from 'react';
import { Volume2, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  HARAKAT_MARKS,
  HARAKAT_TO_CHAR,
  STUDIO_WORDS,
  type HarakatMark,
} from '../data/lessonsAndIntonation';
import { speakArabic, playTone, playFeedbackSound } from '../utils/audioPlayer';

const SYLLABLE_CONSONANTS = [
  { char: 'ب', sound: 'б', name: 'Ба' },
  { char: 'ت', sound: 'т', name: 'Та' },
  { char: 'ج', sound: 'дж', name: 'Джим' },
  { char: 'د', sound: 'д', name: 'Даль' },
  { char: 'ر', sound: 'р', name: 'Ра' },
  { char: 'س', sound: 'с', name: 'Син' },
  { char: 'ش', sound: 'ш', name: 'Шин' },
  { char: 'ق', sound: 'к̣', name: 'Каф' },
  { char: 'ك', sound: 'к', name: 'Кяф' },
  { char: 'ل', sound: 'л', name: 'Лям' },
  { char: 'م', sound: 'м', name: 'Мим' },
  { char: 'ن', sound: 'н', name: 'Нун' },
];

function formatSyllableReading(consonant: string, mark: HarakatMark['id']): string {
  switch (mark) {
    case 'fatha':
      return `${consonant}а`;
    case 'kasra':
      return `${consonant}и`;
    case 'damma':
      return `${consonant}у`;
    case 'sukun':
      return consonant;
    case 'shadda':
      return `${consonant}${consonant}а`;
    default:
      return consonant;
  }
}

export function ReadingHarakatStudio() {
  const [selectedWordId, setSelectedWordId] = useState(STUDIO_WORDS[0].id);
  const [mode, setMode] = useState<'explore' | 'practice'>('explore');
  const [activeSlotIdx, setActiveSlotIdx] = useState(0);

  const selectedWord =
    STUDIO_WORDS.find((w) => w.id === selectedWordId) ?? STUDIO_WORDS[0];

  const [slotMarks, setSlotMarks] = useState<HarakatMark['id'][]>(() =>
    selectedWord.slots.map((s) => s.defaultHarakat)
  );
  const [checkResult, setCheckResult] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Syllable quick-builder state
  const [sylConsonant, setSylConsonant] = useState(SYLLABLE_CONSONANTS[0]);
  const [sylMark, setSylMark] = useState<HarakatMark['id']>('fatha');

  const handleSelectWord = (wordId: string, targetMode = mode) => {
    const word = STUDIO_WORDS.find((w) => w.id === wordId) ?? STUDIO_WORDS[0];
    setSelectedWordId(wordId);
    setActiveSlotIdx(0);
    setCheckResult('idle');
    if (targetMode === 'practice') {
      setSlotMarks(word.slots.map(() => 'none'));
    } else {
      setSlotMarks(word.slots.map((s) => s.defaultHarakat));
    }
  };

  const handleSwitchMode = (nextMode: 'explore' | 'practice') => {
    setMode(nextMode);
    handleSelectWord(selectedWordId, nextMode);
  };

  const applyMarkToActiveSlot = (markId: HarakatMark['id']) => {
    setSlotMarks((prev) => prev.map((m, idx) => (idx === activeSlotIdx ? markId : m)));
    setCheckResult('idle');
    const markMeta = HARAKAT_MARKS.find((m) => m.id === markId);
    if (markMeta) {
      playTone(markMeta.tonePitch, 110, 0.05);
    }
  };

  const composedWordAr = useMemo(() => {
    return selectedWord.slots
      .map((slot, idx) => `${slot.baseChar}${HARAKAT_TO_CHAR[slotMarks[idx] || 'none']}`)
      .join('');
  }, [selectedWord, slotMarks]);

  const composedTranslit = useMemo(() => {
    return selectedWord.slots
      .map((slot, idx) => formatSyllableReading(slot.consonantSound, slotMarks[idx] || 'none'))
      .join('-');
  }, [selectedWord, slotMarks]);

  const handleCheckPractice = () => {
    const isAllCorrect = selectedWord.slots.every(
      (slot, idx) => slotMarks[idx] === slot.defaultHarakat
    );
    setCheckResult(isAllCorrect ? 'correct' : 'wrong');
    playFeedbackSound(isAllCorrect);
    if (isAllCorrect) {
      speakArabic(selectedWord.wordAr, { rate: 0.78 });
    }
  };

  const syllableArabic = `${sylConsonant.char}${HARAKAT_TO_CHAR[sylMark]}`;
  const syllableRu = formatSyllableReading(sylConsonant.sound, sylMark);

  return (
    <div className="space-y-10">
      <div className="space-y-1.5 border-b border-slate-200 pb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Чтение по слогам и расстановка огласовок
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
          Огласовки (харакаты) показывают, какой гласный звук идёт после согласной.
          Меняйте значки прямо на буквах слова и сразу слушайте результат.
        </p>
      </div>

      {/* Quick reference of 5 Harakat marks */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">
          Шпаргалка по огласовкам (нажмите, чтобы услышать)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {HARAKAT_MARKS.map((mark) => (
            <button
              key={mark.id}
              type="button"
              onClick={() => {
                playTone(mark.tonePitch, 130, 0.05);
                speakArabic(mark.displayOnBa, { rate: 0.75 });
              }}
              className="min-h-[96px] bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl p-3.5 text-left flex flex-col justify-between transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span dir="rtl" className="font-arabic text-3xl text-slate-900">
                  {mark.displayOnBa}
                </span>
                <Volume2 className="w-4 h-4 text-slate-400" aria-hidden="true" />
              </div>
              <div className="pt-1">
                <div className="text-xs font-bold text-slate-900">{mark.nameRu}</div>
                <div className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                  {mark.shortRuleRu}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Interactive Word & Harakat Studio */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Конструктор огласовок в слове
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {mode === 'explore'
                ? 'Выберите букву ниже и попробуйте поставить ей другую огласовку.'
                : 'Подсказка по звучанию дана — восстановите правильные огласовки на каждой букве.'}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit shrink-0">
            <button
              type="button"
              onClick={() => handleSwitchMode('explore')}
              className={`min-h-[38px] px-3.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                mode === 'explore'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Изучать и менять
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('practice')}
              className={`min-h-[38px] px-3.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                mode === 'practice'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Расставить самому
            </button>
          </div>
        </div>

        {/* Word picker */}
        <div className="flex flex-wrap gap-2">
          {STUDIO_WORDS.map((word) => (
            <button
              key={word.id}
              type="button"
              onClick={() => handleSelectWord(word.id)}
              className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors flex items-center gap-2 ${
                word.id === selectedWord.id
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span>{word.meaningRu}</span>
              <span
                dir="rtl"
                className={`font-arabic text-base ${
                  word.id === selectedWord.id ? 'text-emerald-100' : 'text-slate-500'
                }`}
              >
                {mode === 'explore' ? word.wordAr : ''}
              </span>
            </button>
          ))}
        </div>

        {/* Main word display stage */}
        <div className="bg-slate-50 rounded-2xl p-6 text-center space-y-4">
          <div className="text-xs font-medium text-slate-500">
            {mode === 'practice' ? (
              <span>
                Цель: <strong className="text-slate-900">{selectedWord.translitDefault}</strong> —{' '}
                {selectedWord.meaningRu}
              </span>
            ) : (
              <span>
                Слово: <strong className="text-slate-900">{selectedWord.meaningRu}</strong> ·{' '}
                {selectedWord.levelRu} уровень
              </span>
            )}
          </div>

          <div
            dir="rtl"
            className="font-arabic text-5xl sm:text-6xl text-slate-900 py-3 bg-white rounded-xl border border-slate-200"
          >
            {composedWordAr}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="text-base sm:text-lg font-semibold text-slate-900">
              Чтение сейчас:{' '}
              <span className="text-emerald-700">{composedTranslit}</span>
            </div>
            <button
              type="button"
              onClick={() =>
                speakArabic(mode === 'practice' ? selectedWord.wordAr : composedWordAr, {
                  rate: 0.72,
                })
              }
              className="min-h-[40px] px-4 bg-white border border-slate-200 hover:bg-slate-100 text-slate-900 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Volume2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              <span>{mode === 'practice' ? 'Послушать образец' : 'Произнести'}</span>
            </button>
          </div>
        </div>

        {/* Step 1: Select letter slot (RTL) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>1. Нажмите на букву (справа налево), чтобы выбрать её:</span>
            <button
              type="button"
              onClick={() => handleSelectWord(selectedWord.id, mode)}
              className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium min-h-[32px] px-2"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Сбросить</span>
            </button>
          </div>

          <div dir="rtl" className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
            {selectedWord.slots.map((slot, idx) => {
              const markId = slotMarks[idx] || 'none';
              const isSelected = activeSlotIdx === idx;
              const isSlotWrong =
                mode === 'practice' &&
                checkResult === 'wrong' &&
                markId !== slot.defaultHarakat;

              return (
                <button
                  key={`${slot.baseChar}-${idx}`}
                  type="button"
                  dir="ltr"
                  onClick={() => setActiveSlotIdx(idx)}
                  className={`min-h-[92px] p-3 rounded-xl border text-center transition-colors flex flex-col items-center justify-center gap-1 ${
                    isSlotWrong
                      ? 'bg-rose-50 border-rose-500'
                      : isSelected
                        ? 'bg-emerald-50 border-emerald-600 ring-1 ring-emerald-600'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    Буква {idx + 1}
                  </span>
                  <span className="font-arabic text-3xl text-slate-900 leading-tight">
                    {slot.baseChar}
                    {HARAKAT_TO_CHAR[markId]}
                  </span>
                  <span className="text-xs font-semibold text-slate-700">
                    {slot.nameRu} →{' '}
                    <span className="text-emerald-700">
                      {formatSyllableReading(slot.consonantSound, markId)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Pick harakat for the active letter */}
        <div className="space-y-2.5">
          <div className="text-xs text-slate-500">
            2. Поставьте огласовку на букву «{selectedWord.slots[activeSlotIdx]?.nameRu}»:
          </div>

          <div className="flex flex-wrap gap-2">
            {HARAKAT_MARKS.map((mark) => {
              const isCurrent = slotMarks[activeSlotIdx] === mark.id;
              return (
                <button
                  key={mark.id}
                  type="button"
                  onClick={() => applyMarkToActiveSlot(mark.id)}
                  className={`min-h-[48px] px-4 py-2 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
                    isCurrent
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span dir="rtl" className="font-arabic text-2xl leading-none">
                    {selectedWord.slots[activeSlotIdx]?.baseChar}
                    {HARAKAT_TO_CHAR[mark.id]}
                  </span>
                  <span>{mark.nameRu}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => applyMarkToActiveSlot('none')}
              className="min-h-[48px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-600 transition-colors"
            >
              Убрать значок
            </button>
          </div>
        </div>

        {/* Practice check button & feedback */}
        {mode === 'practice' ? (
          <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleCheckPractice}
              className="min-h-[44px] px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              Проверить огласовки
            </button>

            {checkResult === 'correct' && (
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 bg-emerald-50 px-4 py-2.5 rounded-xl">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>Отлично! Все огласовки расставлены точно: {selectedWord.translitDefault}.</span>
              </div>
            )}

            {checkResult === 'wrong' && (
              <div className="inline-flex items-center gap-2 text-sm font-medium text-rose-800 bg-rose-50 px-4 py-2.5 rounded-xl">
                <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" aria-hidden="true" />
                <span>Есть неточности (подсвечены красным). Послушайте образец и поправьте.</span>
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs sm:text-sm text-slate-600 pt-2 border-t border-slate-200">
            Подсказка: {selectedWord.readingTipRu}
          </p>
        )}
      </section>

      {/* Syllable Sandbox for quick consonant + vowel drilling */}
      <section className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Быстрый тренажёр слогов
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Соедините любую согласную с огласовкой и отработайте чтение слога.
            </p>
          </div>
          <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2">
            <span dir="rtl" className="font-arabic text-4xl text-slate-900">
              {syllableArabic}
            </span>
            <span className="text-slate-300">→</span>
            <span className="text-lg font-bold text-emerald-700">[{syllableRu}]</span>
            <button
              type="button"
              onClick={() => speakArabic(syllableArabic, { rate: 0.72 })}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
              aria-label={`Послушать слог ${syllableRu}`}
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-500">Выберите согласную:</div>
            <div dir="rtl" className="grid grid-cols-6 gap-1.5">
              {SYLLABLE_CONSONANTS.map((c) => (
                <button
                  key={c.char}
                  type="button"
                  onClick={() => {
                    setSylConsonant(c);
                    speakArabic(`${c.char}${HARAKAT_TO_CHAR[sylMark]}`, { rate: 0.75 });
                  }}
                  className={`min-h-[46px] rounded-xl border font-arabic text-2xl transition-colors ${
                    sylConsonant.char === c.char
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-slate-900 border-slate-200 hover:bg-slate-100'
                  }`}
                  title={c.name}
                >
                  {c.char}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-500">Выберите огласовку:</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {HARAKAT_MARKS.map((mark) => (
                <button
                  key={mark.id}
                  type="button"
                  onClick={() => {
                    setSylMark(mark.id);
                    speakArabic(`${sylConsonant.char}${HARAKAT_TO_CHAR[mark.id]}`, {
                      rate: 0.75,
                    });
                  }}
                  className={`min-h-[46px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                    sylMark === mark.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>{mark.nameRu}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
