import { useState } from 'react';
import { Volume2, Check, ArrowRight, RotateCcw } from 'lucide-react';
import { BEGINNER_LESSONS } from '../data/lessonsAndIntonation';
import { speakArabic, playFeedbackSound } from '../utils/audioPlayer';
import type { AppSection } from './HeaderNav';

interface OnboardingSectionProps {
  completedLessons: string[];
  onCompleteLesson: (lessonId: string) => void;
  studiedCount: number;
  onNavigate: (section: AppSection) => void;
}

const DEMO_WORDS = [
  {
    wordAr: 'سَلَامٌ',
    letters: ['سَ', 'لَ', 'ا', 'مٌ'],
    translit: 'са-ла́-мун',
    meaningRu: 'мир',
  },
  {
    wordAr: 'مَدْرَسَةٌ',
    letters: ['مَ', 'دْ', 'رَ', 'سَ', 'ةٌ'],
    translit: 'ма́д-ра-са-тун',
    meaningRu: 'школа',
  },
  {
    wordAr: 'كِتَابٌ',
    letters: ['كِ', 'تَ', 'ا', 'بٌ'],
    translit: 'ки-та́-бун',
    meaningRu: 'книга',
  },
];

export function OnboardingSection({
  completedLessons,
  onCompleteLesson,
  studiedCount,
  onNavigate,
}: OnboardingSectionProps) {
  const [activeLessonId, setActiveLessonId] = useState<string>(BEGINNER_LESSONS[0].id);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [demoWordIndex, setDemoWordIndex] = useState(0);
  const [isJoinedView, setIsJoinedView] = useState(true);

  const activeLesson =
    BEGINNER_LESSONS.find((l) => l.id === activeLessonId) ?? BEGINNER_LESSONS[0];
  const currentDemo = DEMO_WORDS[demoWordIndex];
  const lessonAnswer = selectedAnswers[activeLesson.id];
  const isLessonCorrect = lessonAnswer === activeLesson.checkQuestion.correctIndex;

  const handleAnswerSelect = (lessonId: string, optionIdx: number, correctIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [lessonId]: optionIdx }));
    const ok = optionIdx === correctIdx;
    playFeedbackSound(ok);
    if (ok) {
      onCompleteLesson(lessonId);
    }
  };

  return (
    <div className="space-y-12">
      {/* Hero section on clean white canvas */}
      <section className="pt-2 sm:pt-4 pb-8 border-b border-slate-200">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-sm font-medium text-emerald-700">
              Курс с нуля для школьников и студентов
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-[1.15] [text-wrap:balance]">
              Научитесь читать по-арабски, различать буквы и чувствовать интонацию
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              Пять понятных шагов от первого знакомства с письмом справа налево до
              уверенного чтения слов с огласовками и правильным ударением во фразах.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('alphabet')}
                className="min-h-[44px] px-5 py-2.5 bg-emerald-700 text-white text-sm font-semibold rounded-xl hover:bg-emerald-800 transition-colors inline-flex items-center gap-2"
              >
                <span>Изучить 28 букв</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('reading')}
                className="min-h-[44px] px-5 py-2.5 bg-slate-100 text-slate-900 text-sm font-semibold rounded-xl hover:bg-slate-200 transition-colors"
              >
                Собрать слова с огласовками
              </button>
            </div>
            <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500 tabular-nums">
              <span>Уроков пройдено: {completedLessons.length} из {BEGINNER_LESSONS.length}</span>
              <span aria-hidden="true">·</span>
              <span>Изучено букв: {studiedCount} из 28</span>
            </div>
          </div>

          {/* Interactive RTL Flow Sandbox */}
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Как буквы соединяются справа налево
              </h2>
              <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => setIsJoinedView(false)}
                  className={`min-h-[32px] px-2.5 text-xs font-medium rounded-md transition-colors ${
                    !isJoinedView
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  По буквам
                </button>
                <button
                  type="button"
                  onClick={() => setIsJoinedView(true)}
                  className={`min-h-[32px] px-2.5 text-xs font-medium rounded-md transition-colors ${
                    isJoinedView
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Слитно
                </button>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 text-center space-y-3">
              {isJoinedView ? (
                <div
                  dir="rtl"
                  className="font-arabic text-5xl sm:text-6xl text-slate-900 py-2 tracking-normal"
                >
                  {currentDemo.wordAr}
                </div>
              ) : (
                <div
                  dir="rtl"
                  className="flex flex-wrap items-center justify-center gap-2 py-2"
                >
                  {currentDemo.letters.map((letter, idx) => (
                    <div key={`${letter}-${idx}`} className="flex items-center gap-2">
                      <span className="font-arabic text-3xl sm:text-4xl text-slate-900 bg-slate-50 border border-slate-200 rounded-lg w-12 h-14 flex items-center justify-center">
                        {letter}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {idx + 1}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="text-sm text-slate-600">
                <span className="font-semibold text-slate-900">{currentDemo.translit}</span>
                <span className="mx-2 text-slate-300">·</span>
                <span>{currentDemo.meaningRu}</span>
              </div>
              <p className="text-xs text-slate-500">
                {isJoinedView
                  ? 'Слово читается справа налево как единая плавная строка.'
                  : 'Цифрами отмечен порядок чтения букв справа налево.'}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {DEMO_WORDS.map((item, idx) => (
                  <button
                    key={item.wordAr}
                    type="button"
                    onClick={() => setDemoWordIndex(idx)}
                    className={`min-h-[40px] px-3 text-xs font-medium rounded-lg border transition-colors ${
                      demoWordIndex === idx
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {item.meaningRu}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => speakArabic(currentDemo.wordAr, { rate: 0.78 })}
                className="min-h-[40px] px-3.5 bg-white border border-slate-200 text-slate-800 hover:bg-slate-100 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                aria-label="Прослушать слово"
              >
                <Volume2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>Слушать</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5-step guided pathway */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Базовая программа: 5 шагов с нуля
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Проходите уроки по порядку и отвечайте на мини-вопрос в конце каждого шага.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Step selector list */}
          <div className="lg:col-span-5 divide-y divide-slate-200 border border-slate-200 rounded-2xl bg-white overflow-hidden">
            {BEGINNER_LESSONS.map((lesson) => {
              const isSelected = lesson.id === activeLesson.id;
              const isDone = completedLessons.includes(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveLessonId(lesson.id)}
                  className={`w-full text-left p-4 min-h-[64px] flex items-start gap-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600 ${
                    isSelected ? 'bg-slate-50' : 'bg-white hover:bg-slate-50/70'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums ${
                      isDone
                        ? 'bg-emerald-700 text-white'
                        : isSelected
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isDone ? <Check className="w-4 h-4" aria-hidden="true" /> : lesson.number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-slate-900">
                      {lesson.titleRu}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                      {lesson.summaryRu}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active lesson detail & interactive mini-check */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3 text-xs font-medium text-slate-500">
                <span>Урок {activeLesson.number} из 05</span>
                {completedLessons.includes(activeLesson.id) && (
                  <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Пройдено
                  </span>
                )}
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                {activeLesson.titleRu}
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {activeLesson.explanationRu}
              </p>
            </div>

            {/* Interactive example card */}
            <div className="bg-slate-50 rounded-xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">
                  {activeLesson.interactiveDemo.labelRu}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    speakArabic(activeLesson.interactiveDemo.arabicText, { rate: 0.75 })
                  }
                  className="min-h-[36px] px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 hover:bg-slate-100 inline-flex items-center gap-1.5 transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  <span>Озвучить пример</span>
                </button>
              </div>

              <div
                dir="rtl"
                className="font-arabic text-3xl sm:text-4xl text-slate-900 text-center py-2 bg-white rounded-lg"
              >
                {activeLesson.interactiveDemo.arabicText}
              </div>

              {activeLesson.interactiveDemo.secondaryArabic && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600 pt-1">
                  <span>{activeLesson.interactiveDemo.secondaryLabelRu}:</span>
                  <span dir="rtl" className="font-arabic text-lg text-slate-800">
                    {activeLesson.interactiveDemo.secondaryArabic}
                  </span>
                </div>
              )}

              <div className="text-sm text-slate-700 space-y-1">
                <div>
                  <span className="text-slate-500">Чтение: </span>
                  <span className="font-semibold">{activeLesson.interactiveDemo.translit}</span>
                </div>
                <p className="text-xs text-slate-600">{activeLesson.interactiveDemo.noteRu}</p>
              </div>
            </div>

            {/* Quick understanding check */}
            <div className="pt-2 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-900">
                  Проверка понимания
                </h4>
                {lessonAnswer !== undefined && (
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedAnswers((prev) => {
                        const copy = { ...prev };
                        delete copy[activeLesson.id];
                        return copy;
                      })
                    }
                    className="text-xs font-medium text-slate-500 hover:text-slate-900 inline-flex items-center gap-1 min-h-[32px] px-2"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Сбросить</span>
                  </button>
                )}
              </div>

              <p className="text-sm text-slate-700">{activeLesson.checkQuestion.promptRu}</p>

              <div className="grid grid-cols-1 gap-2">
                {activeLesson.checkQuestion.options.map((option, idx) => {
                  const isPicked = lessonAnswer === idx;
                  const isRight = idx === activeLesson.checkQuestion.correctIndex;
                  let btnStyle =
                    'bg-white border-slate-200 text-slate-800 hover:bg-slate-50';
                  if (lessonAnswer !== undefined) {
                    if (isPicked && isRight) {
                      btnStyle = 'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold';
                    } else if (isPicked && !isRight) {
                      btnStyle = 'bg-rose-50 border-rose-500 text-rose-950';
                    } else if (isRight) {
                      btnStyle = 'bg-emerald-50/50 border-emerald-300 text-emerald-900';
                    }
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() =>
                        handleAnswerSelect(
                          activeLesson.id,
                          idx,
                          activeLesson.checkQuestion.correctIndex
                        )
                      }
                      className={`min-h-[44px] w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 ${btnStyle}`}
                    >
                      <span>{option}</span>
                      {lessonAnswer !== undefined && isRight && (
                        <span className="text-xs font-semibold text-emerald-700 shrink-0">
                          Верно
                        </span>
                      )}
                      {lessonAnswer !== undefined && isPicked && !isRight && (
                        <span className="text-xs font-semibold text-rose-700 shrink-0">
                          Ошибка
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {lessonAnswer !== undefined && (
                <p
                  className={`text-sm p-3 rounded-xl ${
                    isLessonCorrect
                      ? 'bg-emerald-50 text-emerald-900'
                      : 'bg-amber-50 text-amber-900'
                  }`}
                >
                  {isLessonCorrect
                    ? activeLesson.checkQuestion.feedbackRu
                    : 'Попробуйте ещё раз — перечитайте подсказку в примере выше.'}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
