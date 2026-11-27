import { useEffect, useState } from 'react';
import { HeaderNav, type AppSection } from './components/HeaderNav';
import { OnboardingSection } from './components/OnboardingSection';
import { AlphabetExplorer } from './components/AlphabetExplorer';
import { ReadingHarakatStudio } from './components/ReadingHarakatStudio';
import { IntonationTrainer } from './components/IntonationTrainer';
import { PracticeQuiz } from './components/PracticeQuiz';
import { OfflineIndicator, PWAInstallBanner } from './components/PWAInstallButton';

const STORAGE_KEY = 'alifba_progress_v1';

interface SavedProgress {
  completedLessons: string[];
  studiedLetterIds: string[];
  bestScore: number;
}

const DEFAULT_PROGRESS: SavedProgress = {
  completedLessons: [],
  studiedLetterIds: [],
  bestScore: 0,
};

function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      studiedLetterIds: Array.isArray(parsed.studiedLetterIds) ? parsed.studiedLetterIds : [],
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('start');
  const [progress, setProgress] = useState<SavedProgress>(loadProgress);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [progress]);

  const handleSelectSection = (section: AppSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteLesson = (lessonId: string) => {
    setProgress((prev) =>
      prev.completedLessons.includes(lessonId)
        ? prev
        : { ...prev, completedLessons: [...prev.completedLessons, lessonId] }
    );
  };

  const handleToggleStudiedLetter = (letterId: string) => {
    setProgress((prev) => {
      const exists = prev.studiedLetterIds.includes(letterId);
      return {
        ...prev,
        studiedLetterIds: exists
          ? prev.studiedLetterIds.filter((id) => id !== letterId)
          : [...prev.studiedLetterIds, letterId],
      };
    });
  };

  const handleUpdateBestScore = (score: number) => {
    setProgress((prev) => ({
      ...prev,
      bestScore: Math.max(prev.bestScore, score),
    }));
  };

  const handleResetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <HeaderNav activeSection={activeSection} onSelectSection={handleSelectSection} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-24 md:pb-14">
        <OfflineIndicator />
        <PWAInstallBanner />
        {activeSection === 'start' && (
          <OnboardingSection
            completedLessons={progress.completedLessons}
            onCompleteLesson={handleCompleteLesson}
            studiedCount={progress.studiedLetterIds.length}
            onNavigate={handleSelectSection}
          />
        )}

        {activeSection === 'alphabet' && (
          <AlphabetExplorer
            studiedLetterIds={progress.studiedLetterIds}
            onToggleStudied={handleToggleStudiedLetter}
          />
        )}

        {activeSection === 'reading' && <ReadingHarakatStudio />}

        {activeSection === 'intonation' && <IntonationTrainer />}

        {activeSection === 'quiz' && (
          <PracticeQuiz
            bestScore={progress.bestScore}
            onUpdateBestScore={handleUpdateBestScore}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-900">Алифба</span>
            <span aria-hidden="true">·</span>
            <span>Самоучитель арабского языка на русском языке</span>
          </div>

          <div className="flex items-center gap-5">
            <span className="tabular-nums">
              Уроков: {progress.completedLessons.length}/5 · Букв: {progress.studiedLetterIds.length}/28
            </span>
            {(progress.completedLessons.length > 0 ||
              progress.studiedLetterIds.length > 0 ||
              progress.bestScore > 0) && (
              <button
                type="button"
                onClick={handleResetProgress}
                className="text-slate-600 hover:text-slate-900 underline underline-offset-4"
              >
                Сбросить прогресс
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
