import React, { useState, useRef, Suspense } from 'react';
import { useDismissibleLayer } from '../hooks/useDismissibleLayer';
import { useDialogIsolation } from './common/AtlasDialog';
import { m, AnimatePresence } from 'motion/react';
import { SlidersHorizontal } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import type { CanonicalNavTab } from './NavigationDrawer';

const PreferencesPopoverContent = lazyWithRetry(
  () => import('./PreferencesPopoverContent').then((mod) => ({ default: mod.PreferencesPopoverContent })),
  'PreferencesPopoverContent'
);

interface PreferencesDropdownProps {
  theme: 'dark' | 'light';
  onToggleTheme?: () => void;
  onOpenOnboarding?: () => void;
  onSelectTab: (tab: CanonicalNavTab) => void;
}

export const PreferencesDropdown: React.FC<PreferencesDropdownProps> = ({
  theme,
  onToggleTheme,
  onOpenOnboarding,
  onSelectTab
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstThemeBtnRef = useRef<HTMLButtonElement>(null);
  const { t } = useTranslation();

  useDialogIsolation({
    isOpen,
    onClose: () => setIsOpen(false),
    panelRef,
    initialFocusRef: firstThemeBtnRef,
    isolateBackground: false,
  });

  useDismissibleLayer({
    isOpen,
    onDismiss: () => setIsOpen(false),
    refs: [dropdownRef],
    restoreFocusRef: triggerRef,
    pointerEvent: 'mousedown',
  });

  const handleClose = () => setIsOpen(false);
  const handlePreload = () => {
    PreferencesPopoverContent.preload();
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        onPointerEnter={handlePreload}
        onFocus={handlePreload}
        className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
          isOpen
            ? 'bg-amber-100/80 dark:bg-amber-950/70 border-amber-300 dark:border-amber-700/60 text-amber-900 dark:text-amber-200 shadow-xs'
            : 'border-zinc-200 dark:border-zinc-800 bg-zinc-100/90 dark:bg-zinc-900/90 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
        }`}
        aria-label={t('prefs.aria_label', 'Application Preferences & Display Settings')}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        title={t('prefs.aria_label', 'Application Preferences & Display Settings')}
      >
        <SlidersHorizontal className="w-4 h-4" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <m.div
            ref={panelRef}
            data-dialog-open={isOpen ? 'true' : undefined}
            role="dialog"
            aria-modal="true"
            tabIndex={-1}
            aria-label={t('prefs.title', 'Atlas Preferences')}
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl p-3 z-50 space-y-3.5 focus:outline-none"
          >
            <Suspense
              fallback={
                <div className="p-4 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  Loading preferences…
                </div>
              }
            >
              <PreferencesPopoverContent
                theme={theme}
                onToggleTheme={onToggleTheme}
                onOpenOnboarding={onOpenOnboarding}
                onSelectTab={onSelectTab}
                onClose={handleClose}
                firstThemeBtnRef={firstThemeBtnRef}
              />
            </Suspense>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
};
