import React from 'react';
import {
  Sun,
  Moon,
  Sparkles,
  Wifi,
  WifiOff,
  Check,
  CheckCircle2,
  ShieldCheck,
  ChevronRight,
  HardDrive,
} from 'lucide-react';
import { useDensity, DensityMode } from '../contexts/DensityContext';
import { useTOr, useLocaleNamespace } from '../i18n/LanguageContext';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import type { CanonicalNavTab } from './NavigationDrawer';

export interface PreferencesPopoverContentProps {
  theme: 'dark' | 'light';
  onToggleTheme?: () => void;
  onOpenOnboarding?: () => void;
  onSelectTab: (tab: CanonicalNavTab) => void;
  onClose: () => void;
  firstThemeBtnRef: React.RefObject<HTMLButtonElement | null>;
}

const DENSITY_OPTIONS: { id: DensityMode; label: string; desc: string }[] = [
  { id: 'standard', label: 'Standard', desc: 'Balanced spacing and font scaling' },
  { id: 'analytical', label: 'Analytical', desc: 'Compact data grids and high information density' },
  { id: 'editorial', label: 'Editorial', desc: 'Spacious scholarly reading and relaxed margins' },
];

export const PreferencesPopoverContent: React.FC<PreferencesPopoverContentProps> = ({
  theme,
  onToggleTheme,
  onOpenOnboarding,
  onSelectTab,
  onClose,
  firstThemeBtnRef,
}) => {
  const { density, setDensity } = useDensity();
  const t = useTOr();
  const ed = useLocaleNamespace('editorial');
  const ppc = (k: string) => ed(`ppc.${k}`);
  const isOnline = useNetworkStatus();

  return (
    <>
      <div className="px-2 pt-1 pb-1.5 border-b border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
        <div>
          <span className="text-xs font-mono font-bold tracking-wider uppercase text-zinc-500 dark:text-zinc-400 block">
            {t('prefs.title', 'Atlas Preferences')}
          </span>
          <span className="text-2xs text-zinc-400 dark:text-zinc-500 font-sans block">
            {t('prefs.subtitle', 'Layout density, appearance & cache')}
          </span>
        </div>
        <div className="flex items-center gap-1 text-3xs font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 px-2 py-0.5 rounded-md">
          <CheckCircle2 className="w-3 h-3" />
          <span>{ppc('pwa_ready')}</span>
        </div>
      </div>

      <div className="space-y-1.5 px-1">
        <span className="text-2xs font-mono uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-semibold block">
          {t('prefs.theme', 'Visual Theme')}
        </span>
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-zinc-100/90 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/60">
          <button
            ref={firstThemeBtnRef}
            type="button"
            aria-pressed={theme === 'light'}
            onClick={() => {
              if (theme === 'dark' && onToggleTheme) onToggleTheme();
            }}
            className={`flex items-center justify-center gap-2 py-1.5 px-2 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
              theme === 'light'
                ? 'bg-white text-zinc-900 shadow-xs font-bold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            <Sun className="w-3.5 h-3.5 text-amber-500" />
            <span>{t('prefs.theme_light', 'Day Light')}</span>
          </button>

          <button
            type="button"
            aria-pressed={theme === 'dark'}
            onClick={() => {
              if (theme === 'light' && onToggleTheme) onToggleTheme();
            }}
            className={`flex items-center justify-center gap-2 py-1.5 px-2 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
              theme === 'dark'
                ? 'bg-zinc-900 text-white shadow-xs font-bold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            <Moon className="w-3.5 h-3.5 text-indigo-400" />
            <span>{t('prefs.theme_dark', 'Night Dark')}</span>
          </button>
        </div>
      </div>

      <div className="space-y-1.5 px-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-2xs font-mono uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-semibold">
            {t('prefs.density', 'Information Density')}
          </span>
          <span className="text-3xs font-mono font-semibold text-amber-700 dark:text-amber-400 capitalize">
            {t(`prefs.density_${density}`, density)}
          </span>
        </div>
        <div className="space-y-1">
          {DENSITY_OPTIONS.map((opt) => {
            const isSelected = density === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setDensity(opt.id)}
                className={`w-full text-left px-2.5 py-2 rounded-xl transition-all cursor-pointer flex items-center justify-between ${
                  isSelected
                    ? 'bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200'
                    : 'hover:bg-zinc-100 dark:hover:bg-zinc-800/60 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                <div>
                  <span className="text-xs font-mono font-semibold block">
                    {t(`prefs.density_${opt.id}`, opt.label)}
                  </span>
                  <span className="text-3xs text-zinc-500 dark:text-zinc-400 font-sans block leading-tight">
                    {t(`prefs.density_${opt.id}_desc`, opt.desc)}
                  </span>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 space-y-1 px-1">
        {onOpenOnboarding && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenOnboarding();
            }}
            className="w-full px-2.5 py-2 rounded-xl text-left text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-300 transition-colors flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>{ppc('tour')}</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            onClose();
            onSelectTab('provenance');
          }}
          className="w-full px-2.5 py-2 rounded-xl text-left text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <HardDrive className="w-3.5 h-3.5 text-emerald-500" />
            <span>{ppc('archive_packs')}</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 opacity-60" />
        </button>

        <button
          type="button"
          onClick={() => {
            onClose();
            onSelectTab('privacy');
          }}
          className="w-full px-2.5 py-2 rounded-xl text-left text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>{ppc('privacy_inspector')}</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 opacity-60" />
        </button>
      </div>

      <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 px-2 flex items-center justify-between text-3xs font-mono text-zinc-500">
        <span className="flex items-center gap-1.5">
          {isOnline ? (
            <Wifi className="w-3 h-3 text-emerald-500" />
          ) : (
            <WifiOff className="w-3 h-3 text-amber-500" />
          )}
          <span>{isOnline ? ppc('online_live') : ppc('offline_pwa')}</span>
        </span>
        <span className="text-zinc-400">{ppc('zero_tracker')}</span>
      </div>
    </>
  );
};

export default PreferencesPopoverContent;
