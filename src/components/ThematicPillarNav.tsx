import React, { useEffect } from 'react';
import { m } from 'motion/react';
import { SPRING_TACTILE, usePrefersReducedMotion } from '../utils/motion';
import { isImeComposingEvent, isFormOrEditableTarget } from '../hooks/panZoomCore';
import { AtlasTabList } from './common/AtlasTabList';
import { THEMATIC_PILLARS, ThematicPillarId } from '../services/wikipediaService';
import { useOptionalTranslation } from '../i18n/LanguageContext';
import { 
  Globe, 
  History, 
  Users, 
  MessageSquare, 
  Landmark, 
  CloudSun, 
  TrendingUp, 
  Sparkles 
} from 'lucide-react';

interface ThematicPillarNavProps {
  activePillar: ThematicPillarId;
  onSelectPillar: (pillarId: ThematicPillarId) => void;
  entityName?: string;
  className?: string;
  isEmbedded?: boolean;
}

const PILLAR_ICONS: Record<ThematicPillarId, React.ReactNode> = {
  geography: <Globe className="w-3.5 h-3.5" />,
  history: <History className="w-3.5 h-3.5" />,
  people: <Users className="w-3.5 h-3.5" />,
  languages: <MessageSquare className="w-3.5 h-3.5" />,
  culture: <Landmark className="w-3.5 h-3.5" />,
  climate: <CloudSun className="w-3.5 h-3.5" />,
  economy: <TrendingUp className="w-3.5 h-3.5" />,
  future: <Sparkles className="w-3.5 h-3.5" />
};

export const ThematicPillarNav: React.FC<ThematicPillarNavProps> = ({
  activePillar,
  onSelectPillar,
  entityName,
  className = '',
  isEmbedded = false
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const i18n = useOptionalTranslation();
  const tOr = (key: string, enExact: string) =>
    i18n && i18n.language !== 'en' ? i18n.t(key, enExact) : enExact;

  // Global keyboard shortcut: Press 1-8 to switch pillars
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isImeComposingEvent(e)) return;
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      if (document.querySelector('[data-dialog-open="true"]')) return;
      if (isFormOrEditableTarget(e.target)) {
        return;
      }

      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= 8) {
        const pillar = THEMATIC_PILLARS.find(p => p.number === num);
        if (pillar) {
          e.preventDefault();
          e.stopPropagation();
          onSelectPillar(pillar.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSelectPillar]);

  const pillsContent = (
    <AtlasTabList
      ariaLabel={tOr('pillars.tabs_aria', 'Eight thematic analysis pillars')}
      value={activePillar}
      onChange={onSelectPillar}
      className="flex flex-nowrap lg:flex-wrap items-center gap-1.5 py-0.5 w-full overflow-x-auto no-scrollbar"
      items={THEMATIC_PILLARS.map(pillar => ({
        id: pillar.id,
        tabId: `pillar-tab-${pillar.id}`,
        controlsId: 'thematic-pillar-panel',
        title: `${tOr('pillars.pillar_prefix', 'Pillar')} ${pillar.number}: ${tOr(`pillars.pillar_${pillar.id}_label`, pillar.label)} (${pillar.number})`,
        icon: PILLAR_ICONS[pillar.id],
        label: tOr(`pillars.pillar_${pillar.id}_short`, pillar.shortLabel),
        badge: pillar.number,
      }))}
      getTabClassName={(_item, isActive) =>
        `relative flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
          isActive
            ? 'text-white dark:text-zinc-950 font-bold shadow-xs'
            : 'bg-zinc-100/90 dark:bg-zinc-900/90 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100 border border-zinc-200/70 dark:border-zinc-800/70'
        }`
      }
      renderActiveIndicator={() => (
        <m.div
          layoutId="thematicPillarActivePill"
          className="absolute inset-0 rounded-xl bg-zinc-900 dark:bg-white shadow-xs"
          transition={prefersReducedMotion ? { duration: 0 } : SPRING_TACTILE}
        />
      )}
      renderItem={({ item, isActive, activeIndicator }) => (
        <>
          {activeIndicator}
          <span className={`relative z-10 ${isActive ? 'text-amber-400 dark:text-amber-600' : 'text-zinc-400'}`}>
            {item.icon}
          </span>
          <span className="relative z-10">{item.label}</span>
          <span className={`relative z-10 text-3xs font-mono tabular-nums ${
            isActive
              ? 'text-zinc-300 dark:text-zinc-700'
              : 'text-zinc-600 dark:text-zinc-400'
          }`}>
            {item.badge}
          </span>
        </>
      )}
    />
  );

  if (isEmbedded) {
    return (
      <div className={`w-full ${className}`}>
        {pillsContent}
      </div>
    );
  }

  return (
    <div className={`sticky top-0 z-30 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 py-2.5 px-4 transition-colors ${className}`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {pillsContent}

        {entityName && (
          <div className="hidden lg:flex items-center shrink-0 text-xs font-mono text-zinc-500 dark:text-zinc-400">
            <span className="truncate max-w-[140px]">{entityName}</span>
          </div>
        )}
      </div>
    </div>
  );
};

