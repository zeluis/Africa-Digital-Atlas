import React from 'react';
import { LanguageSelector } from './LanguageSelector';
import { VoiceWelcomeFab } from './VoiceWelcomeFab';
import { TOP_BAR_UI_GREETINGS } from '../data/topBarGreetings';
import { useTranslation, useTOr, useLocaleNamespace } from '../i18n/LanguageContext';
import { JapandiTooltip } from './JapandiTooltip';
import type { CanonicalNavTab } from './NavigationDrawer';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { AfricaUnLogo } from './AfricaUnLogo';
import { PreferencesDropdown } from './PreferencesDropdown';
import { PWAInstallButton } from './PWAInstallButton';
import { getPageInfo, isReportOrPaperTab } from '../utils/navigationTitles';
import { toCanonicalReportId } from '../utils/reportLocalization';
import { AfricanRegion } from '../data/types';
import { ATLAS_VERSION, ATLAS_CONNECTORS_COUNT } from '../data/platformMetadata';
import { 
  Search, 
  WifiOff,
  Database,
  ArrowLeft,
  Keyboard
} from 'lucide-react';

interface NavbarProps {
  currentTab: CanonicalNavTab;
  onSelectTab: (tab: CanonicalNavTab) => void;
  selectedEntityId: string;
  onSelectCountry: (entityId: string) => void;
  onOpenSearch: () => void;
  onToggleMenu?: () => void;
  isDrawerOpen?: boolean;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
  onOpenApiHub?: () => void;
  onOpenOnboarding?: () => void;
  onOpenShortcuts?: () => void;
  activeRegion?: string;
  onGoBack?: () => void;
  canGoBack?: boolean;
  previousPageTab?: CanonicalNavTab;
  previousPageTitle?: string;
  onPreloadTab?: (tab: CanonicalNavTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  selectedEntityId,
  onSelectCountry,
  onOpenSearch,
  onToggleMenu,
  isDrawerOpen,
  theme = 'dark',
  onToggleTheme,
  onOpenApiHub,
  onOpenOnboarding,
  onOpenShortcuts,
  activeRegion,
  onGoBack,
  canGoBack = false,
  previousPageTab,
  previousPageTitle,
  onPreloadTab
}) => {
  const { language, currentLanguageOption } = useTranslation();
  const tOr = useTOr();
  const ed = useLocaleNamespace('editorial');
  const rep = useLocaleNamespace('reports');
  const nb = (k: string) => ed(`nb.${k}`);
  const isOnline = useNetworkStatus();
  const manifest = { atlasVersion: ATLAS_VERSION };

  const resolvePageText = (
    tab: CanonicalNavTab,
    field: 't' | 'ft' | 'cat',
    fallback: string
  ): string => {
    const edVal = ed(`nav_page.${tab}.${field}`);
    if (edVal) return edVal;
    if (typeof tab === 'string' && isReportOrPaperTab(tab)) {
      const canonical = toCanonicalReportId(tab);
      if (field === 't' || field === 'ft') {
        const repTitle = rep(`rd.${canonical}.t`);
        if (repTitle) return repTitle;
      } else if (field === 'cat') {
        const isWp = canonical.startsWith('wkp-') || canonical.startsWith('wp-');
        return rep(isWp ? 'wp.type.working_paper' : 'ra.cat.monograph', fallback);
      }
    }
    return fallback;
  };

  const currentGreeting = TOP_BAR_UI_GREETINGS[language] || TOP_BAR_UI_GREETINGS['en'];
  const activePageInfo = getPageInfo(
    currentTab,
    selectedEntityId,
    activeRegion as AfricanRegion | undefined
  );
  const resolvedPrevPageTitle = previousPageTab
    ? resolvePageText(previousPageTab, 't', previousPageTitle || nb('prev_page'))
    : (previousPageTitle || nb('prev_page'));

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md">
      <div className="w-full px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-1 sm:gap-4">
          
          {/* ========================================================= */}
          {/* ZONE 1: BACK BUTTON, BRAND & ACTIVE PAGE TITLE (LEFT)     */}
          {/* ========================================================= */}
          <div className="flex items-center gap-1 sm:gap-2.5 min-w-0 shrink">
            {/* Back Navigation Button */}
            <button
              type="button"
              onClick={onGoBack}
              disabled={!canGoBack}
              className={`flex items-center justify-center w-9 h-9 sm:w-auto sm:h-auto p-1.5 sm:p-2 rounded-xl border transition-all shrink-0 cursor-pointer ${
                canGoBack
                  ? 'border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-100/90 dark:bg-zinc-900/90 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-100 hover:border-amber-400/70 dark:hover:border-amber-600/70 active:scale-95 shadow-2xs'
                  : 'border-zinc-200/30 dark:border-zinc-800/30 bg-zinc-50/40 dark:bg-zinc-900/20 text-zinc-300 dark:text-zinc-700 cursor-not-allowed opacity-40'
              }`}
              title={canGoBack ? nb('back_title').replace('{page}', resolvedPrevPageTitle) : nb('no_back')}
              aria-label={canGoBack ? nb('back_aria').replace('{page}', resolvedPrevPageTitle) : nb('back_disabled')}
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            </button>

            {/* Logo & Brand Identity (Standalone Masthead) */}
            <div className="flex items-center gap-2 sm:gap-2.5 select-none shrink-0">
              <div className="relative flex items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 shrink-0">
                <button
                  type="button"
                  onClick={() => onSelectTab('overview')}
                  onPointerEnter={() => onPreloadTab?.('overview')}
                  onFocus={() => onPreloadTab?.('overview')}
                  title={tOr('footer.logo_title', 'Afriata Continental Atlas - Return to Primary Overview')}
                  aria-label={tOr('footer.logo_title', 'Afriata Continental Atlas - Return to Primary Overview')}
                  className="absolute inset-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 cursor-pointer"
                />
                <AfricaUnLogo 
                  className="w-10 h-10 sm:w-[54px] sm:h-[54px] shrink-0 drop-shadow-xs pointer-events-none" 
                  interactive={false}
                  activeRegion={activeRegion}
                />
              </div>
              
              {/* Stacked Vertical Title Hierarchy: Afriata + Version Pill */}
              <div className="hidden lg:flex flex-col justify-center items-stretch leading-none w-fit">
                <button
                  type="button"
                  onClick={() => onSelectTab('overview')}
                  onPointerEnter={() => onPreloadTab?.('overview')}
                  onFocus={() => onPreloadTab?.('overview')}
                  className="w-full font-serif-display font-extrabold text-[1.32rem] sm:text-[1.35rem] tracking-tight text-amber-900 dark:text-amber-400 hover:opacity-85 transition-opacity cursor-pointer text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded py-0.5 leading-tight"
                  aria-label={tOr('footer.logo_title', 'Afriata Continental Atlas - Return to Primary Overview')}
                  title={nb('return_overview')}
                >
                  Afriata
                </button>

                <div className="flex items-center justify-center mt-0.5 w-full">
                  <button
                    type="button"
                    onClick={() => onSelectTab('overview')}
                    className="w-full inline-flex items-center justify-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950 hover:bg-amber-200 dark:hover:bg-amber-900 border border-amber-300/60 dark:border-amber-700/50 px-1.5 py-[1px] font-mono text-4xs leading-[1.2] text-amber-800 dark:text-amber-200 transition-transform cursor-pointer shadow-2xs hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    title={nb('atlas_ver_tip').replace('{v}', manifest.atlasVersion)}
                    aria-label={nb('atlas_ver_tip').replace('{v}', manifest.atlasVersion)}
                  >
                    <span className="font-semibold uppercase tracking-widest text-[8px] text-amber-900 dark:text-amber-200">{nb('atlas_badge')}</span>
                    <span className="font-medium text-[8px] text-amber-900 dark:text-amber-200">v{manifest.atlasVersion}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Breadcrumb Separator Divider */}
            <div className="hidden sm:block h-5 w-px bg-zinc-200 dark:bg-zinc-800 shrink-0 mx-0.5" />

            {/* Active Page Title & Icon Indicator */}
            <div className="hidden sm:flex items-center gap-2 min-w-0 sm:max-w-[210px] md:max-w-[250px] lg:max-w-[310px]">
              <div className="p-1.5 rounded-lg bg-amber-500/10 dark:bg-amber-400/10 text-amber-800 dark:text-amber-400 border border-amber-500/20 dark:border-amber-400/20 shrink-0 flex items-center justify-center">
                <activePageInfo.Icon className="w-3.5 h-3.5" />
              </div>

              <div className="flex flex-col min-w-0 justify-center">
                <span 
                  className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 truncate tracking-tight leading-tight"
                  title={resolvePageText(currentTab, 'ft', activePageInfo.fullTitle)}
                >
                  {resolvePageText(currentTab, 't', activePageInfo.title)}
                </span>
                {activePageInfo.category && (
                  <span className="font-mono text-4xs text-zinc-600 dark:text-zinc-400 truncate leading-none mt-0.5">
                    {resolvePageText(currentTab, 'cat', activePageInfo.category)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* ZONE 2: EXPLORATION & DISCOVERY COMMAND TRIGGER (CENTER)  */}
          {/* ========================================================= */}
          <div className="flex-1 min-w-0 flex justify-end sm:block max-w-sm md:max-w-md lg:max-w-lg mx-0.5 sm:mx-4">
            <button
              onClick={onOpenSearch}
              className="w-9 h-9 sm:w-full sm:h-auto flex items-center justify-center sm:justify-between px-0 sm:px-3 py-2 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-100/80 dark:bg-zinc-900/80 hover:bg-white dark:hover:bg-zinc-800/90 hover:border-amber-400/60 dark:hover:border-amber-600/60 text-zinc-600 dark:text-zinc-300 text-xs transition-all shadow-2xs group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 shrink-0"
              aria-label={nb('search_aria')}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Search className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0 group-hover:scale-110 transition-transform" />
                <span className="hidden sm:inline font-sans text-xs text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 truncate">
                  {nb('search_prompt')}
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 shrink-0 pl-2">
                <kbd className="inline-flex items-center gap-0.5 bg-white dark:bg-zinc-950 border border-zinc-300/80 dark:border-zinc-700/80 px-1.5 py-0.5 rounded text-3xs font-mono text-zinc-600 dark:text-zinc-400 font-semibold shadow-2xs">
                  ⌘K
                </kbd>
              </div>
            </button>
          </div>

          {/* ========================================================= */}
          {/* ZONE 3: CONTROL DECK & UTILITIES CLUSTER (RIGHT)          */}
          {/* ========================================================= */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            
            {/* Offline PWA indicator (shown only when disconnected) */}
            {!isOnline && (
              <JapandiTooltip
                title={nb('offline_title')}
                content={nb('offline_desc')}
                regionalAccent="#f59e0b"
              >
                <div 
                  className="flex items-center gap-1 px-2 py-1.5 rounded-xl border border-amber-300/80 dark:border-amber-700/80 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-2xs font-mono font-bold select-none"
                  role="status"
                  aria-live="polite"
                >
                  <WifiOff className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span className="hidden md:inline tracking-wider uppercase text-3xs">{nb('offline_lbl')}</span>
                </div>
              </JapandiTooltip>
            )}

            {/* Live Data Hub Indicator Pill */}
            {onOpenApiHub && (
              <JapandiTooltip
                title={nb('api_tip_title').replace('{n}', String(ATLAS_CONNECTORS_COUNT))}
                content={nb('api_tip_desc').replace('{n}', String(ATLAS_CONNECTORS_COUNT))}
                regionalAccent="#10b981"
              >
                <button 
                  type="button"
                  onClick={onOpenApiHub}
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-emerald-300/80 dark:border-emerald-800/80 bg-emerald-50/90 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-2xs font-mono font-bold text-emerald-800 dark:text-emerald-300 shadow-xs cursor-pointer select-none transition-colors"
                  title={nb('api_btn_title')}
                  aria-label={nb('api_btn_aria').replace('{n}', String(ATLAS_CONNECTORS_COUNT))}
                >
                  <Database className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="tracking-tight hidden md:inline">{ATLAS_CONNECTORS_COUNT} APIs</span>
                </button>
              </JapandiTooltip>
            )}

            {/* PWA In-App Install Button */}
            <PWAInstallButton className="hidden sm:flex" />

            {/* Keyboard Shortcuts Helper Trigger (?) */}
            {onOpenShortcuts && (
              <JapandiTooltip
                title={nb('keys_tip_title')}
                content={nb('keys_tip_desc')}
                regionalAccent="#6366f1"
              >
                <button
                  type="button"
                  onClick={onOpenShortcuts}
                  className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-100/80 dark:bg-zinc-900/80 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 text-2xs font-mono font-bold text-zinc-700 dark:text-zinc-300 shadow-xs cursor-pointer select-none transition-colors"
                  title={nb('keys_btn_title')}
                  aria-label={nb('keys_btn_aria')}
                >
                  <Keyboard className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                  <kbd className="text-3xs font-mono bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 px-1 rounded shadow-2xs">?</kbd>
                </button>
              </JapandiTooltip>
            )}

            {/* Semantic Language Group: Language Selector Pill + Voice Welcome Button */}
            <div className="flex items-center rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-100/80 dark:bg-zinc-900/80 p-0.5">
              <LanguageSelector />
              <div className="w-px h-4 bg-zinc-300 dark:bg-zinc-700/80 mx-0.5" />
              <VoiceWelcomeFab
                variant="navbar"
                text={currentGreeting.phrase}
                audioClipId={currentGreeting.audioClipId}
                langTag={currentGreeting.langTag}
                languageName={currentLanguageOption.name}
                tooltip={nb('voice_tip').replace('{lang}', currentLanguageOption.name)}
                ariaLabel={nb('voice_aria').replace('{lang}', currentLanguageOption.name)}
              />
            </div>

            {/* Unified Preferences & Settings Dropdown */}
            <PreferencesDropdown
              theme={theme}
              onToggleTheme={onToggleTheme}
              onOpenOnboarding={onOpenOnboarding}
              onSelectTab={onSelectTab}
            />

          </div>

        </div>
      </div>
    </header>
  );
};
