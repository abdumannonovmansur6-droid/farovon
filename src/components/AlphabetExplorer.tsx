import { useMemo, useState } from 'react';
import { Volume2, Check, Eye, X } from 'lucide-react';
import {
  ARABIC_ALPHABET,
  DOT_FAMILIES,
  type ArabicLetter,
} from '../data/arabicAlphabet';
import { speakArabic } from '../utils/audioPlayer';

interface AlphabetExplorerProps {
  studiedLetterIds: string[];
  onToggleStudied: (letterId: string) => void;
}

type AlphabetFilter = 'all' | 'dots' | 'non-connectors' | 'studied';

export function AlphabetExplorer({
  studiedLetterIds,
  onToggleStudied,
}: AlphabetExplorerProps) {
  const [filter, setFilter] = useState<AlphabetFilter>('all');
  const [selectedLetter, setSelectedLetter] = useState<ArabicLetter>(ARABIC_ALPHABET[1]); // Ба по умолчанию для наглядности 4 форм
  const [showMobileSheet, setShowMobileSheet] = useState(false);

  const filteredLetters = useMemo(() => {
    if (filter === 'non-connectors') {
      return ARABIC_ALPHABET.filter((l) => !l.connectsLeft);
    }
    if (filter === 'studied') {
      return ARABIC_ALPHABET.filter((l) => studiedLetterIds.includes(l.id));
    }
    return ARABIC_ALPHABET;
  }, [filter, studiedLetterIds]);

  const handleSelectLetter = (letter: ArabicLetter) => {
    setSelectedLetter(letter);
    setShowMobileSheet(true);
    speakArabic(letter.char, { rate: 0.8 });
  };

  const isStudied = studiedLetterIds.includes(selectedLetter.id);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Алфавит и различение букв
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            Нажмите на любую из 28 букв, чтобы услышать звук и увидеть все 4 формы
            написания: отдельную, в начале, середине и конце слова.
          </p>
        </div>

        <div className="text-sm text-slate-600 tabular-nums shrink-0">
          Изучено: <span className="font-semibold text-slate-900">{studiedLetterIds.length} / 28</span>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-fit max-w-full overflow-x-auto">
        {(
          [
            { id: 'all', label: 'Все 28 букв' },
            { id: 'dots', label: 'Похожие по точкам' },
            { id: 'non-connectors', label: 'Не тянутся влево (6)' },
            { id: 'studied', label: `Изученные (${studiedLetterIds.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
              filter === tab.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Mode 1: Dot-families side-by-side comparison */}
      {filter === 'dots' ? (
        <div className="space-y-6">
          <p className="text-sm text-slate-600">
            Многие арабские буквы пишутся по одному шаблону, а различаются только количеством и
            положением точек. Нажмите на любую карточку в группе, чтобы сравнить звуки и формы.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {DOT_FAMILIES.map((family) => {
              const members = family.letterIds
                .map((id) => ARABIC_ALPHABET.find((l) => l.id === id))
                .filter((l): l is ArabicLetter => Boolean(l));

              return (
                <div
                  key={family.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
                >
                  <div className="space-y-1">
                    <h2 className="text-base font-bold text-slate-900">{family.titleRu}</h2>
                    <p className="text-xs text-slate-500">{family.subtitleRu}</p>
                  </div>

                  <div dir="rtl" className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {members.map((letter) => (
                      <button
                        key={letter.id}
                        type="button"
                        onClick={() => handleSelectLetter(letter)}
                        dir="ltr"
                        className={`min-h-[88px] p-3 rounded-xl border text-center transition-colors flex flex-col items-center justify-center gap-1 ${
                          selectedLetter.id === letter.id
                            ? 'bg-emerald-50 border-emerald-600'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-arabic text-3xl text-slate-900">
                          <span>{letter.forms.isolated}</span>
                          <span className="text-slate-400 text-2xl">{letter.forms.initial}</span>
                        </div>
                        <div className="text-xs font-semibold text-slate-900">
                          {letter.nameRu} [{letter.translit}]
                        </div>
                        <div className="text-[11px] text-slate-500">{letter.dotsDescription}</div>
                      </button>
                    ))}
                  </div>

                  <p className="text-xs text-slate-600 pt-2 border-t border-slate-100">
                    {family.ruleTipRu}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Mode 2: Standard Alphabet Grid + Desktop Inspector */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            {filteredLetters.length === 0 ? (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center space-y-3">
                <p className="text-sm font-medium text-slate-700">
                  Вы ещё не отметили ни одной буквы как изученную.
                </p>
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className="min-h-[44px] px-4 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-xl hover:bg-emerald-800 transition-colors"
                >
                  Показать все 28 букв
                </button>
              </div>
            ) : (
              <div
                dir="rtl"
                className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-3"
              >
                {filteredLetters.map((letter) => {
                  const active = selectedLetter.id === letter.id;
                  const done = studiedLetterIds.includes(letter.id);
                  return (
                    <button
                      key={letter.id}
                      type="button"
                      dir="ltr"
                      onClick={() => handleSelectLetter(letter)}
                      className={`relative min-h-[96px] p-3 rounded-2xl border text-center transition-colors flex flex-col items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                        active
                          ? 'bg-emerald-50 border-emerald-600'
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <span className="absolute top-2 left-2.5 text-[11px] font-mono text-slate-400 tabular-nums">
                        {letter.order}
                      </span>
                      {done && (
                        <span
                          aria-label="Изучена"
                          className="absolute top-2 right-2 text-emerald-700"
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      )}
                      <span className="font-arabic text-4xl text-slate-900 leading-none pt-1">
                        {letter.char}
                      </span>
                      <span className="text-xs font-semibold text-slate-900 mt-1">
                        {letter.nameRu}
                      </span>
                      <span className="text-[11px] text-slate-500">[{letter.translit}]</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Desktop sticky Inspector Panel */}
          <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24">
            <LetterInspectorCard
              letter={selectedLetter}
              isStudied={isStudied}
              onToggleStudied={() => onToggleStudied(selectedLetter.id)}
            />
          </div>
        </div>
      )}

      {/* Mobile Bottom Sheet for selected letter */}
      {showMobileSheet && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-end"
          role="dialog"
          aria-modal="true"
          aria-label={`Карточка буквы ${selectedLetter.nameRu}`}
          onClick={() => setShowMobileSheet(false)}
        >
          <div
            className="w-full bg-white rounded-t-3xl max-h-[86vh] overflow-y-auto p-5 pb-safe space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Буква #{selectedLetter.order} · {selectedLetter.dotsDescription}
              </span>
              <button
                type="button"
                onClick={() => setShowMobileSheet(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
                aria-label="Закрыть карточку"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <LetterInspectorCard
              letter={selectedLetter}
              isStudied={isStudied}
              onToggleStudied={() => onToggleStudied(selectedLetter.id)}
              compact
            />
          </div>
        </div>
      )}
    </div>
  );
}

function LetterInspectorCard({
  letter,
  isStudied,
  onToggleStudied,
  compact = false,
}: {
  letter: ArabicLetter;
  isStudied: boolean;
  onToggleStudied: () => void;
  compact?: boolean;
}) {
  return (
    <div
      className={
        compact
          ? 'space-y-5'
          : 'bg-white border border-slate-200 rounded-2xl p-6 space-y-5'
      }
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500">
            Буква {letter.order} из 28 · {letter.dotsDescription}
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mt-0.5">
            {letter.nameRu}{' '}
            <span className="font-arabic font-normal text-slate-500 ml-1">
              ({letter.nameAr})
            </span>
          </h2>
          <p className="text-sm font-medium text-emerald-700 mt-1">
            Звук: [{letter.translit}]
          </p>
        </div>

        <button
          type="button"
          onClick={() => speakArabic(letter.char, { rate: 0.78 })}
          className="min-h-[44px] px-4 bg-emerald-700 text-white rounded-xl text-xs font-semibold hover:bg-emerald-800 inline-flex items-center gap-2 shrink-0 transition-colors"
        >
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          <span>Слушать</span>
        </button>
      </div>

      {/* 4 positional forms */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Четыре позиции в слове (справа налево)</span>
          <span>
            {letter.connectsLeft ? 'Соединяется с обеих сторон' : 'Не соединяется слева'}
          </span>
        </div>

        <div dir="rtl" className="grid grid-cols-4 gap-2">
          {[
            { label: 'Отдельно', glyph: letter.forms.isolated },
            { label: 'В начале', glyph: letter.forms.initial },
            { label: 'В середине', glyph: letter.forms.medial },
            { label: 'В конце', glyph: letter.forms.final },
          ].map((pos) => (
            <div
              key={pos.label}
              dir="ltr"
              className="bg-slate-50 rounded-xl py-3 px-2 text-center space-y-1"
            >
              <div className="font-arabic text-3xl text-slate-900 leading-tight">
                {pos.glyph}
              </div>
              <div className="text-[11px] font-medium text-slate-500">{pos.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Articulation & memory tip */}
      <div className="space-y-2 text-sm">
        <div className="font-semibold text-slate-900">Как произносить и узнавать</div>
        <p className="text-slate-600 leading-relaxed">{letter.pronunciationRu}</p>
        <p className="text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3 text-xs sm:text-sm">
          {letter.articulationTip}
        </p>
      </div>

      {/* Example word */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-200">
        <div>
          <div className="text-xs text-slate-500">Пример слова</div>
          <div className="flex items-baseline gap-2.5 mt-0.5">
            <span dir="rtl" className="font-arabic text-2xl text-slate-900">
              {letter.example.wordAr}
            </span>
            <span className="text-sm font-semibold text-slate-800">
              {letter.example.translit}
            </span>
            <span className="text-sm text-slate-500">— {letter.example.meaningRu}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => speakArabic(letter.example.wordAr, { rate: 0.78 })}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          aria-label={`Послушать пример ${letter.example.wordAr}`}
        >
          <Volume2 className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        onClick={onToggleStudied}
        className={`min-h-[44px] w-full rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
          isStudied
            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
            : 'bg-slate-900 text-white hover:bg-slate-800'
        }`}
      >
        {isStudied ? (
          <>
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>Буква отмечена как изученная</span>
          </>
        ) : (
          <>
            <Eye className="w-4 h-4" aria-hidden="true" />
            <span>Отметить букву изученной</span>
          </>
        )}
      </button>
    </div>
  );
}
