import React, { useState, useRef, useEffect, Suspense } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Download, Smartphone, Check } from 'lucide-react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { useLocaleNamespace } from '../i18n/LanguageContext';

const PWAInstallIOSGuide = lazyWithRetry(
  () => import('./PWAInstallIOSGuide').then((m) => ({ default: m.PWAInstallIOSGuide })),
  'PWAInstallIOSGuide'
);

export const PWAInstallButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const _er = useLocaleNamespace('editorial');
  const e = (k: string) => _er(`pwa_ui.${k}`);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);
  const installTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (installTimerRef.current !== null) {
        window.clearTimeout(installTimerRef.current);
      }
    };
  }, []);

  // If already running as an installed PWA, hide
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    const success = await install();
    if (success) {
      if (installTimerRef.current !== null) {
        window.clearTimeout(installTimerRef.current);
      }
      setInstallSuccess(true);
      installTimerRef.current = window.setTimeout(() => {
        installTimerRef.current = null;
        setInstallSuccess(false);
      }, 3000);
    }
  };

  // Chromium / Android / Desktop flow
  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={handleInstallClick}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white text-xs font-semibold shadow-sm transition-all transform active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${className}`}
        title={e('install_tip')}
      >
        {installSuccess ? (
          <>
            <Check className="w-3.5 h-3.5 text-white" />
            <span>{e('installed')}</span>
          </>
        ) : (
          <>
            <Download className="w-3.5 h-3.5 text-emerald-200" />
            <span>{e('install_app')}</span>
          </>
        )}
      </button>
    );
  }

  // iOS Safari flow
  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-medium border border-zinc-200 dark:border-zinc-700 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${className}`}
          title={e('ios_tip')}
        >
          <Smartphone className="w-3.5 h-3.5 text-amber-500" />
          <span>{e('add_home')}</span>
        </button>

        {showIOSGuide && (
          <Suspense fallback={null}>
            <PWAInstallIOSGuide isOpen={showIOSGuide} onClose={() => setShowIOSGuide(false)} />
          </Suspense>
        )}
      </>
    );
  }

  return null;
};
export default PWAInstallButton;
