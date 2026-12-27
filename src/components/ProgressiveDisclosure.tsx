import React, { useState } from 'react';
import { 
  Sparkles, 
  Compass, 
  Info, 
  Layers, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { AtlasTabList, AtlasTabItem } from './common/AtlasTabList';
import { useTOr, useLocaleNamespace } from '../i18n/LanguageContext';

/* =========================================================================
   1. FIRST VIEWPORT CLARITY BANNER
   Answers: What is this? Why does it matter? What can I explore?
   ========================================================================= */
interface FirstViewportClarityProps {
  onExploreClick?: (tabKey: string) => void;
  className?: string;
}

export const FirstViewportClarity: React.FC<FirstViewportClarityProps> = ({
  onExploreClick,
  className = ''
}) => {
  const [activeQuestion, setActiveQuestion] = useState<'what' | 'why' | 'explore'>('what');
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  const e = (k: string) => _er(`ov_intro.${k}`);

  const orientationTabs: AtlasTabItem<'what' | 'why' | 'explore'>[] = [
    { id: 'what', label: e('tab_what'), tabId: 'orientation-tab-what', controlsId: 'orientation-panel-what', icon: <Info className="w-4 h-4 text-emerald-500" /> },
    { id: 'why', label: e('tab_why'), tabId: 'orientation-tab-why', controlsId: 'orientation-panel-why', icon: <Sparkles className="w-4 h-4 text-amber-500" /> },
    { id: 'explore', label: e('tab_explore'), tabId: 'orientation-tab-explore', controlsId: 'orientation-panel-explore', icon: <Compass className="w-4 h-4 text-cyan-500" /> },
  ];

  return (
    <section 
      aria-label={e('section_aria')}
      className={`density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md p-6 md:p-8 shadow-xl transition-all ${className}`}
    >
      {/* 3 Pillars Selector */}
      <AtlasTabList
        items={orientationTabs}
        value={activeQuestion}
        onChange={setActiveQuestion}
        ariaLabel={e('tabs_aria')}
        className="flex flex-wrap items-center gap-2 mb-6 border-b border-zinc-200 dark:border-zinc-800/80 pb-4"
        getTabClassName={(_item, isActive) =>
          `flex items-center gap-2 px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
            isActive
              ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-md'
              : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
          }`
        }
        renderItem={({ item }) => (
          <>
            {item.icon}
            <span>{item.label}</span>
          </>
        )}
      />

      {/* Question Content Panels with Japandi entrance */}
      <div
        id={`orientation-panel-${activeQuestion}`}
        role="tabpanel"
        aria-labelledby={`orientation-tab-${activeQuestion}`}
        className="motion-safe:animate-enter-japandi"
      >
        {activeQuestion === 'what' && (
          <div className="space-y-3">
            <h2 className="text-xl md:text-2xl font-bold font-display text-zinc-900 dark:text-zinc-100">
              {e('what_title')}
            </h2>
            <p className="density-prose text-sm md:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-4xl">
              {e('what_body')}
            </p>
            <div className="density-compact-hide flex flex-wrap gap-3 pt-2 text-xs font-mono text-zinc-600 dark:text-zinc-400">
              <span className="flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> {e('badge_nations')}
              </span>
              <span className="flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800">
                <Layers className="w-3.5 h-3.5 text-cyan-500" /> {e('badge_blocs')}
              </span>
              <span className="flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" /> {e('badge_indicators')}
              </span>
            </div>
          </div>
        )}

        {activeQuestion === 'why' && (
          <div className="space-y-3">
            <h2 className="text-xl md:text-2xl font-bold font-display text-zinc-900 dark:text-zinc-100">
              {e('why_title')}
            </h2>
            <p className="density-prose text-sm md:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-4xl">
              {e('why_body')}
            </p>
            <div className="density-grid grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div 
                className="p-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 text-xs shadow-xs bg-[var(--region-pan-african-calm)]"
              >
                <div className="font-bold text-zinc-900 dark:text-zinc-100 mb-1">{e('why_c1_title')}</div>
                <div className="text-zinc-600 dark:text-zinc-400">{e('why_c1_desc')}</div>
              </div>
              <div 
                className="p-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 text-xs shadow-xs bg-[var(--region-pan-african-calm)]"
              >
                <div className="font-bold text-zinc-900 dark:text-zinc-100 mb-1">{e('why_c2_title')}</div>
                <div className="text-zinc-600 dark:text-zinc-400">{e('why_c2_desc')}</div>
              </div>
              <div 
                className="p-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 text-xs shadow-xs bg-[var(--region-pan-african-calm)]"
              >
                <div className="font-bold text-zinc-900 dark:text-zinc-100 mb-1">{e('why_c3_title')}</div>
                <div className="text-zinc-600 dark:text-zinc-400">{e('why_c3_desc')}</div>
              </div>
            </div>
          </div>
        )}

        {activeQuestion === 'explore' && (
          <div className="space-y-4">
            <h2 className="text-xl md:text-2xl font-bold font-display text-zinc-900 dark:text-zinc-100">
              {e('explore_title')}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                type="button"
                onClick={() => onExploreClick?.('explore')}
                className="p-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 hover:border-emerald-500 text-left transition-all group cursor-pointer shadow-xs bg-[var(--region-pan-african-calm)]"
              >
                <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-500 flex items-center justify-between">
                  <span>{e('exp_matrix_title')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
                <p className="text-2xs text-zinc-600 dark:text-zinc-400 mt-1">{e('exp_matrix_desc')}</p>
              </button>

              <button
                type="button"
                onClick={() => onExploreClick?.('analytics')}
                className="p-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 hover:border-emerald-500 text-left transition-all group cursor-pointer shadow-xs bg-[var(--region-pan-african-calm)]"
              >
                <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-500 flex items-center justify-between">
                  <span>{e('exp_ts_title')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
                <p className="text-2xs text-zinc-600 dark:text-zinc-400 mt-1">{e('exp_ts_desc')}</p>
              </button>

              <button
                type="button"
                onClick={() => onExploreClick?.('languages')}
                className="p-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 hover:border-emerald-500 text-left transition-all group cursor-pointer shadow-xs bg-[var(--region-pan-african-calm)]"
              >
                <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-500 flex items-center justify-between">
                  <span>{e('exp_lang_title')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
                <p className="text-2xs text-zinc-600 dark:text-zinc-400 mt-1">{e('exp_lang_desc')}</p>
              </button>

              <button
                type="button"
                onClick={() => onExploreClick?.('heritage')}
                className="p-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 hover:border-emerald-500 text-left transition-all group cursor-pointer shadow-xs bg-[var(--region-pan-african-calm)]"
              >
                <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-500 flex items-center justify-between">
                  <span>{tOr('nav.heritage', 'World Heritage')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
                <p className="text-2xs text-zinc-600 dark:text-zinc-400 mt-1">{e('exp_whc_desc')}</p>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
