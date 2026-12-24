import React from 'react';
import {
  Database,
  FileText,
  Sparkles,
  Award,
  Quote,
  Palette,
  BookOpen,
  ExternalLink,
} from 'lucide-react';
import { useTranslation } from '../../i18n/LanguageContext';
import { resolveDocsPath } from '../../utils/assetPath';
import { ATLAS_DOI } from '../../data/platformMetadata';
import type { CanonicalNavTab } from './navigationDrawerConfig';

export interface NavigationUtilityLinksProps {
  currentTab: CanonicalNavTab;
  isDesktopCollapsed: boolean;
  isMobile: boolean;
  onSelectTab: (tab: CanonicalNavTab) => void;
  onCloseMobile: () => void;
  onPreloadTab?: (tab: CanonicalNavTab) => void;
  onOpenWorkingPapers?: () => void;
  onOpenOnboarding?: () => void;
  onOpenColophon?: () => void;
  onOpenCitationModal?: () => void;
}

export const NavigationUtilityLinks: React.FC<NavigationUtilityLinksProps> = ({
  currentTab,
  isDesktopCollapsed,
  isMobile,
  onSelectTab,
  onCloseMobile,
  onPreloadTab,
  onOpenWorkingPapers,
  onOpenOnboarding,
  onOpenColophon,
  onOpenCitationModal,
}) => {
  const { t } = useTranslation();

  return (
    <div className={`pt-4 border-t border-zinc-200 dark:border-zinc-800/80 space-y-1 ${isDesktopCollapsed ? 'px-0' : 'px-1'}`}>
      <button
        type="button"
        onClick={() => {
          onSelectTab('provenance');
          if (isMobile) onCloseMobile();
        }}
        onPointerEnter={() => onPreloadTab?.('provenance')}
        onFocus={() => onPreloadTab?.('provenance')}
        aria-label={t('nav.provenance', 'Pipeline')}
        title={t('nav.provenance', 'Pipeline')}
        className={`relative w-full flex items-center ${
          isDesktopCollapsed ? 'justify-center p-2' : 'justify-between py-2 px-3 text-xs'
        } text-start rounded-xl transition-all cursor-pointer ${
          currentTab === 'provenance'
            ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/25 text-emerald-800 dark:text-emerald-300 font-bold'
            : 'text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-white/[0.04] hover:text-emerald-900 dark:hover:text-emerald-200'
        }`}
      >
        <div className={`flex items-center ${isDesktopCollapsed ? 'justify-center' : 'gap-2.5'}`}>
          <Database className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
          {!isDesktopCollapsed && <span>{t('nav.provenance', 'Pipeline')}</span>}
        </div>
        {!isDesktopCollapsed && currentTab === 'provenance' && (
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
        )}
      </button>

      {/* Institutional Policy Brief & Working Paper Series */}
      {onOpenWorkingPapers && (
        <button
          type="button"
          onClick={() => {
            if (isMobile) onCloseMobile();
            onOpenWorkingPapers();
          }}
          aria-label={t('nav.working_papers_title', 'Working Papers & Policy Briefs')}
          title={t('nav.working_papers_title', 'Working Papers & Policy Briefs')}
          className={`w-full flex items-center ${
            isDesktopCollapsed ? 'justify-center p-2' : 'justify-between py-2 px-3 text-xs'
          } text-start rounded-xl transition-all cursor-pointer text-amber-800 dark:text-amber-300 hover:bg-amber-500/10 dark:hover:bg-amber-500/15 mt-1`}
        >
          <div className={`flex items-center ${isDesktopCollapsed ? 'justify-center' : 'gap-2.5'}`}>
            <FileText className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
            {!isDesktopCollapsed && <span>{t('nav.working_papers', 'Working Papers')}</span>}
          </div>
          {!isDesktopCollapsed && (
            <span className="text-3xs font-mono uppercase bg-amber-500/20 px-1.5 py-0.5 rounded text-amber-800 dark:text-amber-300 font-semibold">
              {t('nav.badge_series', 'Series')}
            </span>
          )}
        </button>
      )}

      {/* Orientation & Onboarding Trigger */}
      {onOpenOnboarding && (
        <button
          type="button"
          onClick={() => {
            if (isMobile) onCloseMobile();
            onOpenOnboarding();
          }}
          aria-label={t('nav.orientation', 'Orientation & Heritage')}
          title={t('nav.orientation', 'Orientation & Heritage')}
          className={`w-full flex items-center ${
            isDesktopCollapsed ? 'justify-center p-2' : 'justify-between py-2 px-3 text-xs'
          } text-start rounded-xl transition-all cursor-pointer text-amber-800 dark:text-amber-300 hover:bg-amber-500/10 dark:hover:bg-amber-500/15 mt-1 font-medium`}
        >
          <div className={`flex items-center ${isDesktopCollapsed ? 'justify-center' : 'gap-2.5'}`}>
            <Sparkles className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
            {!isDesktopCollapsed && <span>{t('nav.orientation', 'Orientation & Heritage')}</span>}
          </div>
          {!isDesktopCollapsed && (
            <span className="text-3xs font-mono uppercase bg-amber-500/20 px-1.5 py-0.5 rounded text-amber-900 dark:text-amber-200 font-semibold">
              {t('nav.badge_3step', '3-Step')}
            </span>
          )}
        </button>
      )}

      {/* Cartographic Colophon & Imprint */}
      {onOpenColophon && (
        <button
          type="button"
          onClick={() => {
            if (isMobile) onCloseMobile();
            onOpenColophon();
          }}
          aria-label={t('nav.colophon_title', 'Cartographic Colophon & Imprint')}
          title={t('nav.colophon_title', 'Cartographic Colophon & Imprint')}
          className={`w-full flex items-center ${
            isDesktopCollapsed ? 'justify-center p-2' : 'justify-between py-2 px-3 text-xs'
          } text-start rounded-xl transition-all cursor-pointer text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-900 mt-1`}
        >
          <div className={`flex items-center ${isDesktopCollapsed ? 'justify-center' : 'gap-2.5'}`}>
            <Award className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
            {!isDesktopCollapsed && <span>{t('nav.colophon', 'Colophon & Imprint')}</span>}
          </div>
          {!isDesktopCollapsed && (
            <span className="text-3xs font-mono uppercase bg-stone-100 dark:bg-stone-800 px-1.5 py-0.5 rounded text-stone-700 dark:text-stone-300">
              {t('nav.badge_legal', 'Legal')}
            </span>
          )}
        </button>
      )}

      {/* Cite Platform (DOI) */}
      {onOpenCitationModal && (
        <button
          type="button"
          onClick={() => {
            if (isMobile) onCloseMobile();
            onOpenCitationModal();
          }}
          aria-label={t('nav.cite_doi_title', `Cite this Research Platform (DOI: ${ATLAS_DOI})`)}
          title={t('nav.cite_doi_title', `Cite this Research Platform (DOI: ${ATLAS_DOI})`)}
          className={`w-full flex items-center ${
            isDesktopCollapsed ? 'justify-center p-2' : 'justify-between py-2 px-3 text-xs'
          } text-start rounded-xl transition-all cursor-pointer text-amber-800 dark:text-amber-300 hover:bg-amber-500/10 dark:hover:bg-amber-500/15 mt-1 font-medium`}
        >
          <div className={`flex items-center ${isDesktopCollapsed ? 'justify-center' : 'gap-2.5'}`}>
            <Quote className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
            {!isDesktopCollapsed && <span>{t('nav.cite_observatory', 'Cite Observatory')}</span>}
          </div>
          {!isDesktopCollapsed && (
            <span className="text-3xs font-mono uppercase bg-amber-500/20 px-1.5 py-0.5 rounded text-amber-900 dark:text-amber-200 font-bold">
              DOI
            </span>
          )}
        </button>
      )}

      {/* Style & Architecture */}
      <button
        type="button"
        onClick={() => {
          onSelectTab('style-guide' as CanonicalNavTab);
          if (isMobile) onCloseMobile();
        }}
        onPointerEnter={() => onPreloadTab?.('style-guide')}
        onFocus={() => onPreloadTab?.('style-guide')}
        aria-label={t('nav.styleGuide', 'Style & Architecture')}
        title={t('nav.styleGuide', 'Style & Architecture')}
        className={`w-full flex items-center ${
          isDesktopCollapsed ? 'justify-center p-2' : 'justify-between py-2 px-3 text-xs'
        } text-start rounded-xl transition-all cursor-pointer ${
          currentTab === 'style-guide'
            ? 'bg-amber-700 text-white font-bold shadow-sm'
            : 'text-stone-700 dark:text-stone-300 hover:bg-amber-500/10 dark:hover:bg-amber-500/15 hover:text-amber-900 dark:hover:text-amber-200'
        } mt-1`}
      >
        <div className={`flex items-center ${isDesktopCollapsed ? 'justify-center' : 'gap-2.5'}`}>
          <Palette className={`w-4 h-4 shrink-0 transition-colors ${currentTab === 'style-guide' ? 'text-white' : 'text-amber-700 dark:text-amber-300'}`} />
          {!isDesktopCollapsed && <span>{t('nav.styleGuide', 'Style & Architecture')}</span>}
        </div>
        {!isDesktopCollapsed && (
          <span className={`text-3xs font-mono uppercase px-1.5 py-0.5 rounded font-bold transition-colors ${
            currentTab === 'style-guide'
              ? 'bg-amber-950/60 text-white'
              : 'bg-amber-500/20 text-amber-900 dark:text-amber-200'
          }`}>
            {t('nav.badge_monograph', 'Monograph')}
          </span>
        )}
      </button>

      {/* Documentation & Guides External Link */}
      <a
        href={resolveDocsPath('')}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t('nav.docs', 'Documentation & Guides')}
        title={t('nav.docs', 'Documentation & Guides')}
        className={`w-full flex items-center ${
          isDesktopCollapsed ? 'justify-center p-2' : 'justify-between py-2 px-3 text-xs'
        } text-start rounded-xl transition-all cursor-pointer text-stone-700 dark:text-stone-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] hover:text-stone-900 dark:hover:text-stone-100 mt-1`}
      >
        <div className={`flex items-center ${isDesktopCollapsed ? 'justify-center' : 'gap-2.5'}`}>
          <BookOpen className="w-4 h-4 text-stone-700 dark:text-stone-300 shrink-0" />
          {!isDesktopCollapsed && <span>{t('nav.docs', 'Documentation & Guides')}</span>}
        </div>
        {!isDesktopCollapsed && <ExternalLink className="w-3.5 h-3.5 text-stone-400 opacity-60" />}
      </a>

      {!isDesktopCollapsed && (
        <div className="pt-4 mt-2 border-t border-zinc-100 dark:border-zinc-800/50 px-2 select-none space-y-1">
          <div className="text-3xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            <span className="font-bold text-zinc-800 dark:text-zinc-200 block mb-0.5 font-serif">
              {t('nav.observatory_brand', 'Afriata Cartographic Observatory')}
            </span>
            <span>{t('nav.observatory_director', 'Under the direction of ZéLuis F. Correia • CC-BY 4.0')}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default NavigationUtilityLinks;
