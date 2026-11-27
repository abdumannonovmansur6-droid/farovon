import { BookOpen, Compass, AudioWaveform, GraduationCap, Grid2X2 } from 'lucide-react';

export type AppSection = 'start' | 'alphabet' | 'reading' | 'intonation' | 'quiz';

interface HeaderNavProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
}

const DESKTOP_LINKS: { id: AppSection; label: string }[] = [
  { id: 'start', label: 'С нуля' },
  { id: 'alphabet', label: 'Буквы' },
  { id: 'reading', label: 'Чтение' },
  { id: 'intonation', label: 'Интонация' },
];

const MOBILE_TABS: { id: AppSection; label: string; icon: typeof Compass }[] = [
  { id: 'start', label: 'С нуля', icon: Compass },
  { id: 'alphabet', label: 'Буквы', icon: Grid2X2 },
  { id: 'reading', label: 'Чтение', icon: BookOpen },
  { id: 'intonation', label: 'Интонация', icon: AudioWaveform },
  { id: 'quiz', label: 'Тест', icon: GraduationCap },
];

export function HeaderNav({ activeSection, onSelectSection }: HeaderNavProps) {
  return (
    <>
      <header className="bg-white border-b border-slate-200 md:sticky md:top-0 md:z-30 md:bg-white/95 md:backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onSelectSection('start')}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-md px-1 py-1"
          >
            Алифба
          </button>

          <nav className="hidden md:flex items-center gap-7" aria-label="Основные разделы">
            {DESKTOP_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-md px-1 ${
                    isActive
                      ? 'text-emerald-700'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-1 right-1 -bottom-[17px] h-0.5 bg-emerald-700"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onSelectSection('quiz')}
              className={`min-h-[40px] px-4 py-2 text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 ${
                activeSection === 'quiz'
                  ? 'bg-emerald-800 text-white'
                  : 'bg-emerald-700 text-white hover:bg-emerald-800'
              }`}
            >
              Тренажёр
            </button>
          </div>
        </div>
      </header>

      <nav
        aria-label="Мобильная навигация"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="grid grid-cols-5 h-15">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectSection(tab.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600 ${
                  isActive ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
                <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
