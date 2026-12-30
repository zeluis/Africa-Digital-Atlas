import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { m, AnimatePresence } from 'motion/react';
import { SlidingPill, usePrefersReducedMotion } from '../utils/motion';
import { AtlasTabList } from '../components/common/AtlasTabList';
import { 
  BookOpen, 
  Image as ImageIcon, 
  RefreshCw, 
  Calendar, 
  Tag, 
  Database,
  Maximize2
} from 'lucide-react';
import {
  SLAVE_TRADE_ILLUSTRATIONS,
  SlaveTradeIllustration,
  ensureSlaveTradeIllustrationsHydrated,
  subscribeSlaveTradeIllustrations
} from '../data/slaveTradeIllustrations';
import { CASTAS_ARCHIVE_ITEMS, useCastasArchiveLoaded } from '../data/castasArchive';
import { SlaveTradeIconography } from '../components/slaveVoyages/SlaveTradeIconography';
import { ArchivalImageViewer } from '../components/common/ArchivalImageViewer';

const ArchivalLoupeModal = lazyWithRetry(
  () => import('../components/slaveVoyages/ArchivalLoupeModal').then(m => ({ default: m.ArchivalLoupeModal })),
  'ArchivalLoupeModal'
);
import { DynamicIcon } from '../components/DynamicIcon';
import { resolveAssetPath } from '../utils/assetPath';
import { ProgressiveImage } from '../components/common/ProgressiveImage';
import { useDensity } from '../contexts/DensityContext';
import { useAnimationActive } from '../hooks/useAnimationActive';
import { useTOr, useLocaleNamespace } from '../i18n/LanguageContext';

// Curated selection of locally archived, visually striking, high-detail plates
const HERO_IMAGE_CANDIDATES = [17, 18, 19, 20, 21, 22, 27, 28, 29, 36, 46, 50, 536, 802, 1042];

interface HeroState {
  illustration: SlaveTradeIllustration | undefined;
  id: number;
  url: string;
  title: string;
  date?: string;
  category?: string;
}

interface IconographyViewProps {
  initialPlateId?: string | number;
  initialSearchQuery?: string;
  initialTab?: 'registry' | 'ingestion';
  initialCollection?: string;
  initialLanguage?: string;
  initialViewMode?: 'grid' | 'list';
  onTabChange?: (tab: 'registry' | 'ingestion') => void;
  onCollectionChange?: (collection: string) => void;
  onLanguageChange?: (language: string) => void;
  onViewModeChange?: (view: 'grid' | 'list') => void;
  onClearInitialPlate?: () => void;
  onIngestionModeChange?: (isIngestion: boolean) => void;
}

const getCandidateState = (excludeId?: number): HeroState => {
  const available = HERO_IMAGE_CANDIDATES.filter(id => id !== excludeId);
  const selectedId = available[Math.floor(Math.random() * available.length)] || HERO_IMAGE_CANDIDATES[0];
  const match = SLAVE_TRADE_ILLUSTRATIONS.find(item => item.objectId === selectedId);
  return {
    illustration: match,
    id: selectedId,
    url: match?.imageUrls?.[0] || 'https://si.regeneratedidentities.org/project/DataFiles/SI-OB-17/17-4.jpg',
    title: match?.title || 'Slave Ship Stowage Plan',
    date: match?.date || 'c. 1789',
    category: match?.itemSets?.[0] || match?.collectionNames?.[0] || 'Historical Engraving'
  };
};

export const IconographyView: React.FC<IconographyViewProps> = ({
  initialPlateId,
  initialSearchQuery,
  initialTab,
  initialCollection,
  initialLanguage,
  initialViewMode,
  onTabChange,
  onCollectionChange,
  onLanguageChange,
  onViewModeChange,
  onIngestionModeChange
}) => {
  const [heroState, setHeroState] = useState<HeroState>(() => getCandidateState());
  const [inspectedIllustration, setInspectedIllustration] = useState<SlaveTradeIllustration | null>(null);
  const [illustrationsVersion, setIllustrationsVersion] = useState(0);
  const { density } = useDensity();
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');

  useEffect(() => {
    const unsub = subscribeSlaveTradeIllustrations(() => {
      setIllustrationsVersion(v => v + 1);
      setHeroState(prev => getCandidateState(prev.id));
    });
    ensureSlaveTradeIllustrationsHydrated();
    return unsub;
  }, []);
  
  const castasLoaded = useCastasArchiveLoaded();
  const castasIllustrations = React.useMemo<SlaveTradeIllustration[]>(
    () =>
      CASTAS_ARCHIVE_ITEMS.map((item, idx) => ({
        objectId: 9000 + idx,
        sourceFile: `castas-${item.id}.html`,
        sourceSha256: `castas-sha256-${idx}`,
        regId: `C-${idx + 1}`,
        identifier: item.id,
        title: item.title,
        date: item.date,
        source: `${item.creator} • Preserved at ${item.institution}`,
        imageUrls: [item.imageUrl],
        collectionNames: [item.category],
        collectionIds: [999],
        itemSets: ['Castas & Colonial Visual Archive'],
        researchers: [item.creator, item.institution],
        description: `${item.description}\n\nHistorical Significance: ${item.historicalSignificance}`,
        slaveryImagesPage: ''
      })),
    [castasLoaded]
  );

  // Navigation tabs state ('registry' vs 'ingestion' / 'castas')
  const [activeTab, setActiveTab] = useState<'registry' | 'ingestion'>(initialTab || 'registry');

  useEffect(() => {
    setActiveTab(initialTab || 'registry');
  }, [initialTab]);

  const handleTabSwitch = useCallback((nextTab: 'registry' | 'ingestion') => {
    setActiveTab(nextTab);
    onTabChange?.(nextTab);
  }, [onTabChange]);

  // Report ingestion mode status up to parent
  useEffect(() => {
    onIngestionModeChange?.(activeTab === 'ingestion');
  }, [activeTab, onIngestionModeChange]);

  // Active Castas Item in embedded viewer
  const [activeCastasItem, setActiveCastasItem] = useState<SlaveTradeIllustration | null>(null);
  const currentCastasItem = activeCastasItem || castasIllustrations[0] || null;

  // Deep-linking: Automatically select and open initialPlateId if requested via search / URL
  useEffect(() => {
    if (!initialPlateId) return;
    const numId = Number(initialPlateId);
    // 1. Try finding in standard SLAVE_TRADE_ILLUSTRATIONS by objectId, regId, or identifier
    const foundMain = SLAVE_TRADE_ILLUSTRATIONS.find(
      item => item.objectId === numId || 
              item.regId.toLowerCase() === String(initialPlateId).toLowerCase() ||
              item.identifier === String(initialPlateId)
    );
    if (foundMain) {
      setActiveTab('registry');
      setInspectedIllustration(foundMain);
      return;
    }

    // 2. Try finding in castasIllustrations
    const foundCastas = castasIllustrations.find(
      item => item.objectId === numId || 
              item.identifier === String(initialPlateId) || 
              item.regId.toLowerCase() === String(initialPlateId).toLowerCase()
    );
    if (foundCastas) {
      setActiveTab('ingestion');
      setActiveCastasItem(foundCastas);
      setInspectedIllustration(foundCastas);
    }
  }, [initialPlateId, illustrationsVersion, castasLoaded, castasIllustrations]);

  const heroBannerRef = React.useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { isActive: isHeroMotionActive } = useAnimationActive(heroBannerRef, {
    enabled: activeTab !== 'ingestion',
  });

  const rotateHeroImage = useCallback(() => {
    setHeroState(prev => getCandidateState(prev.id));
  }, []);

  useEffect(() => {
    if (!isHeroMotionActive) return;
    const interval = setInterval(() => {
      rotateHeroImage();
    }, 14000);
    return () => clearInterval(interval);
  }, [isHeroMotionActive, rotateHeroImage]);

  // Full-bleed workbench mode for Castas & Colonial Archive
  if (activeTab === 'ingestion') {
    if (!currentCastasItem) {
      return (
        <section
          aria-label={tOr('iconography.castas_aria_label', 'Castas and Colonial Visual Archive')}
          aria-busy="true"
          className="w-full h-[calc(100dvh-64px)] min-h-[640px] flex flex-col overflow-hidden bg-parchment dark:bg-stone-950 p-6 gap-4"
        >
          <div className="h-12 w-full rounded-xl bg-stone-200/70 dark:bg-stone-800/70" />
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 rounded-2xl bg-stone-200/50 dark:bg-stone-900/60 border border-stone-200/80 dark:border-stone-800" />
            <div className="lg:col-span-4 rounded-2xl bg-stone-200/40 dark:bg-stone-900/40 border border-stone-200/80 dark:border-stone-800" />
          </div>
        </section>
      );
    }
    return (
      <section aria-label={tOr('iconography.castas_aria_label', 'Castas and Colonial Visual Archive')} className="w-full h-[calc(100dvh-64px)] min-h-[640px] flex flex-col overflow-hidden bg-parchment dark:bg-stone-950 select-none">
        {/* Full-Bleed Workbench Top Integrated Controls Bar (in the vein of HistoricalMapCurtainViewer) */}
        <header className="w-full shrink-0 border-b border-stone-200/90 dark:border-stone-800/90 bg-parchment/98 dark:bg-stone-950/98 backdrop-blur-md px-3 sm:px-6 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 z-20 shadow-xs">
          
          {/* Left: View Title & Active Plate Badge */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-1.5 rounded-xl bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/15 dark:border-amber-400/20 text-amber-900 dark:text-amber-400 shrink-0">
              <Database className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-serif font-bold text-xs sm:text-sm md:text-base text-stone-900 dark:text-stone-100 whitespace-nowrap">
                  {tOr('iconography.castas_title', 'Castas & Colonial Visual Archive')}
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-900 dark:text-amber-300 font-mono text-4xs font-bold border border-amber-500/30 whitespace-nowrap">
                  {tOr('iconography.plate_prefix', 'Plate')} {currentCastasItem.regId} {tOr('iconography.of_word', 'of')} {castasIllustrations.length}
                </span>
                <span className="text-2xs font-serif italic text-stone-700 dark:text-stone-300 truncate max-w-xs md:max-w-md hidden lg:inline">
                  • {currentCastasItem.title}
                </span>
              </div>
              <p className="text-3xs font-mono text-stone-500 dark:text-stone-400 truncate hidden md:block">
                {tOr('iconography.castas_sub', '18th-Century Viceroyalty of New Spain · Museo Nacional del Virreinato')}
              </p>
            </div>
          </div>

          {/* Right: Segmented Switchboard to toggle between Archival Plates Grid and Castas */}
          <AtlasTabList<'registry' | 'ingestion'>
            ariaLabel={tOr('iconography.tab_toggle_aria', 'Toggle between Archival Plates and Castas series')}
            className="relative inline-flex p-1 rounded-2xl bg-stone-100 dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 shrink-0 shadow-inner self-start sm:self-auto"
            value={activeTab}
            onChange={handleTabSwitch}
            items={[
              {
                id: 'registry',
                tabId: 'iconography-tab-registry',
                controlsId: 'iconography-panel-registry',
                label: tOr('iconography.tab_plates', 'Archival Plates Grid'),
                badge: SLAVE_TRADE_ILLUSTRATIONS.length,
              },
              {
                id: 'ingestion',
                tabId: 'iconography-tab-ingestion',
                controlsId: 'iconography-panel-ingestion',
                label: tOr('iconography.tab_castas', 'Castas Series'),
                badge: castasIllustrations.length,
              },
            ]}
            getTabClassName={(_item, isActive) =>
              `relative px-3 py-1 rounded-xl text-xs font-sans font-bold transition-all cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-500 ${
                isActive
                  ? 'text-white dark:text-stone-900 shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`
            }
            renderActiveIndicator={() => (
              <SlidingPill
                layoutId="iconographyHeaderTabPill"
                className="absolute inset-0 rounded-xl bg-stone-900 dark:bg-stone-100 shadow-sm"
              />
            )}
            renderItem={({ item, isActive, activeIndicator }) => (
              <>
                {activeIndicator}
                <DynamicIcon
                  icon={item.id === 'registry' ? 'fluent-mdl2:picture-tile' : 'lucide:gallery-thumbnails'}
                  className={`w-3.5 h-3.5 shrink-0 relative z-10 transition-colors ${
                    isActive ? 'text-amber-400 dark:text-amber-600' : 'text-stone-500 dark:text-stone-400'
                  }`}
                />
                <span className="relative z-10">{item.label}</span>
                <span
                  className={`relative z-10 px-1.5 py-0.5 rounded-md text-4xs font-mono font-bold ${
                    isActive
                      ? 'bg-stone-800 text-amber-300 dark:bg-stone-200 dark:text-stone-900'
                      : 'bg-stone-200/80 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                  }`}
                >
                  {item.badge}
                </span>
              </>
            )}
          />
          <div role="status" aria-live="polite" className="sr-only">
            {tOr('iconography.sr_castas_tpl', 'Castas and Colonial Visual Archive active. Viewing Plate {regId}: {title}.')
              .replace('{regId}', currentCastasItem.regId)
              .replace('{title}', currentCastasItem.title)}
          </div>
        </header>

        {/* Full-Bleed Archival Image Viewer Workspace */}
        <div
          id="iconography-panel-ingestion"
          role="tabpanel"
          aria-labelledby="iconography-tab-ingestion"
          className="flex-1 w-full min-h-0 overflow-hidden relative"
        >
          <ArchivalImageViewer
            illustration={currentCastasItem}
            illustrationsList={castasIllustrations}
            onSelectIllustration={item => setActiveCastasItem(item)}
            onOpenModal={() => setInspectedIllustration(currentCastasItem)}
            mode="embedded"
            showThumbnails={true}
            academiaVariant="castas"
          />
        </div>

        {/* Fullscreen Loupe / Modal Viewer */}
        {inspectedIllustration && (
          <Suspense fallback={null}>
            <ArchivalLoupeModal
              illustration={inspectedIllustration}
              illustrationsList={castasIllustrations}
              onSelectIllustration={item => {
                setInspectedIllustration(item);
                setActiveCastasItem(item);
              }}
              onClose={() => setInspectedIllustration(null)}
              academiaVariant="castas"
            />
          </Suspense>
        )}
      </section>
    );
  }

  return (
    <section
      aria-label={tOr('iconography.aria_label', 'Trans-Atlantic Slave Trade Iconography and Visual Culture Archive')}
      data-density={density}
      className="density-section pb-16"
    >
      {/* Edge-to-Edge Editorial Hero Banner */}
      <div ref={heroBannerRef} className="relative -mx-4 sm:-mx-6 md:-mx-8 border-y border-stone-200/90 dark:border-stone-800/90 bg-parchment dark:bg-stone-950 overflow-hidden min-h-[380px] sm:min-h-[420px] flex items-center transition-colors duration-500">
        
        {/* Controlled Background */}
        <div className="absolute inset-0 z-0 select-none overflow-hidden">
          <AnimatePresence mode="popLayout">
            {heroState.url && (
              <m.img
                key={heroState.url}
                src={resolveAssetPath(heroState.url)}
                alt=""
                aria-hidden="true"
                decoding="async"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
                animate={prefersReducedMotion ? { opacity: 0.52 } : { opacity: 0.52, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                transition={prefersReducedMotion ? { duration: 0.01 } : { duration: 1.4, ease: [0.25, 0.1, 0.25, 1] }}
                className="absolute inset-0 w-full h-full object-cover object-right md:object-[88%_50%] sepia-[0.20] contrast-[1.18] brightness-[1.02] dark:brightness-[0.92] dark:contrast-125 dark:opacity-40 mix-blend-multiply dark:mix-blend-luminosity pointer-events-none"
              />
            )}
          </AnimatePresence>
          
          {/* Subtle Archival Texture Grid */}
          <div className="absolute inset-0 opacity-[0.035] dark:opacity-[0.05] pointer-events-none archival-dot-matting" />

          {/* Balanced Scrim: Preserves typography contrast while letting artwork shine */}
          <div className="absolute inset-0 bg-gradient-to-r from-parchment/98 via-parchment/80 via-45% to-transparent dark:from-stone-950/98 dark:via-stone-950/80 dark:via-45% dark:to-transparent w-full md:w-4/5 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-parchment via-transparent to-parchment/30 dark:from-stone-950 dark:via-transparent dark:to-stone-950/30 pointer-events-none" />
        </div>

        {/* Hero Content Grid */}
        <div className="relative z-10 w-full px-4 sm:px-6 md:px-12 py-12 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 text-left">
          <div className="max-w-3xl space-y-4 md:space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/15 dark:border-amber-400/20 text-amber-900 dark:text-amber-300 text-xs font-mono font-bold uppercase tracking-wider">
                <BookOpen className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
                <span>{tOr('iconography.exhibition_eyebrow', 'Scholarly Archival Iconography · Exhibition Plate')} SI-OB-{heroState.id}</span>
              </div>

              <button 
                type="button"
                onClick={rotateHeroImage}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-stone-200/60 hover:bg-stone-300/80 dark:bg-stone-800/60 dark:hover:bg-stone-700/80 transition-all text-2xs font-mono text-stone-700 hover:text-stone-900 dark:text-stone-300 dark:hover:text-stone-100 cursor-pointer shadow-2xs"
                title={tOr('iconography.next_plate_title', 'Cross-fade to another archival engraving')}
              >
                <RefreshCw className="w-3 h-3 text-amber-800 dark:text-amber-400" />
                <span>{tOr('iconography.next_plate', 'Next Plate')}</span>
              </button>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black tracking-tight leading-tight text-stone-900 dark:text-stone-100 max-w-2xl drop-shadow-2xs">
              {tOr('iconography.hero_headline_pre', 'Visualizing Confinement & Liberation:')} <span className="text-amber-900 dark:text-amber-400 font-serif italic">{tOr('iconography.hero_headline_accent', 'The Historical Iconography')}</span> {tOr('iconography.hero_headline_post', 'of the Middle Passage')}
            </h1>

            <p className="text-sm sm:text-base md:text-lg text-stone-800 dark:text-stone-200 font-serif leading-relaxed max-w-2xl">
              {e('iconography.hero_desc')}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-stone-600 dark:text-stone-400 pt-1">
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                <span className="font-semibold">{tOr('iconography.stat_plates', '1,220 Archival Plates')}</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Database className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                <span className="font-semibold">{tOr('iconography.stat_castas', '32 Colonial Castas Series')}</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                <span className="font-semibold">{tOr('iconography.stat_total', '1,252 Total Visual Records')}</span>
              </span>
            </div>
          </div>

          {/* Archival Showcase Card on Large Screens */}
          <div className="hidden lg:block shrink-0">
            <m.button
              type="button"
              key={heroState.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              onClick={() => {
                if (heroState.illustration) {
                  setInspectedIllustration(heroState.illustration);
                }
              }}
              aria-label={tOr('iconography.inspect_plate_aria_tpl', 'Inspect {title} (SI-OB-{id}) in archival loupe')
                .replace('{title}', heroState.title)
                .replace('{id}', String(heroState.id))}
              className="w-72 text-left bg-parchment/90 dark:bg-stone-900/90 backdrop-blur-md p-4 rounded-2xl border border-stone-300/80 dark:border-stone-700/80 shadow-md space-y-3 cursor-pointer hover:border-amber-500/50 hover:shadow-lg transition-all group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <div className="relative aspect-4/3 rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-950">
                <ProgressiveImage
                  src={heroState.url}
                  alt={heroState.title}
                  width={288}
                  height={216}
                  priority
                  containerClassName="w-full h-full"
                  className="w-full h-full object-cover grayscale contrast-110 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                />
                <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-stone-900/80 text-amber-400 text-4xs font-mono font-bold">
                  SI-OB-{heroState.id}
                </div>
                <div className="absolute inset-0 bg-amber-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="px-2.5 py-1 rounded-lg bg-stone-900/90 text-amber-300 font-mono text-3xs font-bold shadow-md inline-flex items-center gap-1">
                    <Maximize2 className="w-3 h-3" />
                    <span>{tOr('iconography.inspect_loupe', 'Inspect in Loupe')}</span>
                  </span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-serif font-bold text-stone-900 dark:text-stone-100 line-clamp-2 leading-snug group-hover:text-amber-800 dark:group-hover:text-amber-400 transition-colors">
                  {heroState.title}
                </p>
                <div className="flex items-center justify-between text-3xs font-mono text-stone-500 dark:text-stone-400 pt-1 border-t border-stone-200/80 dark:border-stone-800/80">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                    {heroState.date || tOr('iconography.historical_word', 'Historical')}
                  </span>
                  <span className="flex items-center gap-1 max-w-[120px] truncate" title={heroState.category}>
                    <Tag className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
                    <span className="truncate">{heroState.category}</span>
                  </span>
                </div>
              </div>
            </m.button>
          </div>
        </div>
      </div>

      {/* Registry Grid Content */}
      <SlaveTradeIconography 
        activeTab={activeTab}
        onTabChange={handleTabSwitch}
        castasCount={castasIllustrations.length}
        initialSearchTerm={initialSearchQuery}
        initialCollection={initialCollection}
        initialLanguage={initialLanguage}
        initialViewMode={initialViewMode}
        onCollectionChange={onCollectionChange}
        onLanguageChange={onLanguageChange}
        onViewModeChange={onViewModeChange}
      />

      {/* Fullscreen Loupe / Modal Viewer */}
      {inspectedIllustration && (
        <Suspense fallback={null}>
          <ArchivalLoupeModal
            illustration={inspectedIllustration}
            illustrationsList={SLAVE_TRADE_ILLUSTRATIONS}
            onSelectIllustration={item => {
              setInspectedIllustration(item);
            }}
            onClose={() => setInspectedIllustration(null)}
            academiaVariant="slavery-images"
          />
        </Suspense>
      )}
      <div role="status" aria-live="polite" className="sr-only">
        {tOr('iconography.sr_plates_tpl', 'Archival Plates Grid active. Featured plate SI-OB-{id}: {title}.')
          .replace('{id}', String(heroState.id))
          .replace('{title}', heroState.title)}
      </div>
    </section>
  );
};

export default IconographyView;
