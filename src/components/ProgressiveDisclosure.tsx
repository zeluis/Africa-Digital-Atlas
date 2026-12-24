import React, { useState } from 'react';
import { 
  ChevronDown, 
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

/* =========================================================================
   2. ACCORDION COMPONENT
   ========================================================================= */
interface AccordionItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  content: React.ReactNode;
}

interface ProgressiveAccordionProps {
  items: AccordionItem[];
  allowMultiple?: boolean;
  defaultExpandedIds?: string[];
  className?: string;
}

export const ProgressiveAccordion: React.FC<ProgressiveAccordionProps> = ({
  items,
  allowMultiple = false,
  defaultExpandedIds = [],
  className = ''
}) => {
  const [expanded, setExpanded] = useState<string[]>(defaultExpandedIds);

  const toggle = (id: string) => {
    if (allowMultiple) {
      setExpanded(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    } else {
      setExpanded(prev => prev.includes(id) ? [] : [id]);
    }
  };

  return (
    <div className={`density-section ${className}`}>
      {items.map(item => {
        const isOpen = expanded.includes(item.id);
        return (
          <div
            key={item.id}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden transition-colors shadow-xs"
          >
            <button
              type="button"
              onClick={() => toggle(item.id)}
              aria-expanded={isOpen}
              className="density-card-sm w-full flex items-center justify-between p-4 md:p-5 text-left cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <div className="space-y-0.5 pr-4">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm md:text-base text-zinc-900 dark:text-zinc-100">
                    {item.title}
                  </h3>
                  {item.badge && (
                    <span className="text-3xs font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      {item.badge}
                    </span>
                  )}
                </div>
                {item.subtitle && (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {item.subtitle}
                  </p>
                )}
              </div>
              <ChevronDown className={`w-4 h-4 text-zinc-500 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-emerald-500' : ''}`} />
            </button>

            {isOpen && (
              <div className="px-4 pb-5 md:px-5 border-t border-zinc-100 dark:border-zinc-800/80 pt-3 text-xs md:text-sm text-zinc-600 dark:text-zinc-300 motion-safe:animate-enter-japandi">
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/* =========================================================================
   3. READ MORE PROGRESSIVE DISCLOSURE
   ========================================================================= */
interface ReadMoreProps {
  children: React.ReactNode;
  maxHeight?: number;
  moreText?: string;
  lessText?: string;
  className?: string;
}

export const ReadMore: React.FC<ReadMoreProps> = ({
  children,
  moreText,
  lessText,
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const tOr = useTOr();
  const resolvedMore = moreText ?? tOr('pillars.hero_read_more', 'Read More');
  const resolvedLess = lessText ?? tOr('pillars.show_less', 'Show Less');

  return (
    <div className={className}>
      <div className={`transition-all duration-300 relative ${!isExpanded ? 'line-clamp-3' : ''}`}>
        {children}
      </div>
      <button
        type="button"
        onClick={() => setIsExpanded(prev => !prev)}
        className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-emerald-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md py-0.5"
        aria-expanded={isExpanded}
      >
        <span>{isExpanded ? resolvedLess : resolvedMore}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
      </button>
    </div>
  );
};
