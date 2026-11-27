import { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function PWAInstallBanner() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (isInstalled || dismissed) {
    return null;
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  return (
    <>
      <div className="mb-6 bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="text-sm font-semibold text-slate-900">
            Установите «Алифба» на телефон
          </div>
          <p className="text-xs text-slate-600">
            Быстрый запуск с главного экрана и работа без интернета.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isInstallable ? (
            <button
              type="button"
              onClick={install}
              className="min-h-[44px] px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold rounded-xl inline-flex items-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Установить</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowIOSGuide(true)}
              className="min-h-[44px] px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold rounded-xl inline-flex items-center gap-2 transition-colors"
            >
              <Share className="w-4 h-4" aria-hidden="true" />
              <span>Как установить на iPhone</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-200 transition-colors"
            aria-label="Скрыть предложение установки"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Установка на iPhone и iPad"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-3xl p-6 space-y-4 border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-slate-900">
                Установка на iPhone и iPad
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
                aria-label="Закрыть подсказку"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <ol className="text-sm text-slate-700 space-y-2.5 list-decimal list-inside leading-relaxed">
              <li>
                Нажмите кнопку <strong>«Поделиться»</strong> (квадрат со стрелкой вверх) на
                панели браузера Safari.
              </li>
              <li>
                Прокрутите меню вниз и выберите <strong>«На экран «Домой»</strong>.
              </li>
              <li>
                Нажмите <strong>«Добавить»</strong> — иконка «Алифба» появится на рабочем
                столе.
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="min-h-[44px] w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors"
            >
              Понятно
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="mb-5 flex items-center gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs sm:text-sm font-medium text-amber-950"
    >
      <WifiOff className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
      <span>Автономный режим — уроки, алфавит и тренажёр работают без интернета.</span>
    </div>
  );
}
