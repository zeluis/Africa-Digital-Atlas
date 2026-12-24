import React, { Suspense, useRef } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { Sparkles, PanelLeftClose, PanelLeftOpen, Image as ImageIcon } from 'lucide-react';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import {
  HistoricalMapPlate,
  PreColonialEntity,
  PRE_COLONIAL_ENTITIES,
  HISTORICAL_MAP_PLATES,
} from '../../data/archivalCartographyData';
import {
  DETAILED_KINGDOMS_DATA,
  ToponymConcordanceItem,
  ALL_TRADE_CORRIDORS,
  TradeCorridorPath,
} from '../../data/preColonialKingdomsDetailed';
import { AntiquePlateCanvas } from './AntiquePlateCanvas';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';

const KingdomRichBottomPanel = lazyWithRetry(
  () => import('./KingdomRichBottomPanel').then((mod) => ({ default: mod.KingdomRichBottomPanel })),
  'KingdomRichBottomPanel'
);
const TradeCorridorDetailPanel = lazyWithRetry(
  () => import('./TradeCorridorDetailPanel').then((mod) => ({ default: mod.TradeCorridorDetailPanel })),
  'TradeCorridorDetailPanel'
);
const KingdomDynasticTreeModal = lazyWithRetry(
  () => import('./KingdomDynasticTreeModal').then((mod) => ({ default: mod.KingdomDynasticTreeModal })),
  'KingdomDynasticTreeModal'
);
const KingdomArtifact3DViewerModal = lazyWithRetry(
  () => import('./KingdomArtifact3DViewerModal').then((mod) => ({ default: mod.KingdomArtifact3DViewerModal })),
  'KingdomArtifact3DViewerModal'
);
const ToponymConcordanceModal = lazyWithRetry(
  () => import('./ToponymConcordanceModal').then((mod) => ({ default: mod.ToponymConcordanceModal })),
  'ToponymConcordanceModal'
);

export interface CurtainFilmstripRailProps {
  selectedPlate: HistoricalMapPlate;
  isFilmstripOpen: boolean;
  onOpenFilmstrip: () => void;
  onCloseFilmstrip: () => void;
  onSelectPlateItem: (plate: HistoricalMapPlate) => void;
  activeToponymFocus: { name: string; note: string } | null;
  onResetView: () => void;
}

export const CurtainFilmstripRail: React.FC<CurtainFilmstripRailProps> = ({
  selectedPlate,
  isFilmstripOpen,
  onOpenFilmstrip,
  onCloseFilmstrip,
  onSelectPlateItem,
  activeToponymFocus,
  onResetView,
}) => {
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  const filmstripScrollRef = useRef<HTMLDivElement>(null);

  return (
    <>
      {/* Floating Toponym Callout Indicator */}
      <AnimatePresence>
        {activeToponymFocus && (
          <m.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-3 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-2xl bg-amber-950/95 text-amber-200 border border-amber-500/50 shadow-xl text-xs font-serif flex items-center gap-3 max-w-[90vw]"
          >
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <div className="text-left truncate">
              <strong className="text-amber-100 font-bold">{activeToponymFocus.name}:</strong>{' '}
              <span className="text-2xs text-amber-200/90 font-sans">{activeToponymFocus.note}</span>
            </div>
            <button
              type="button"
              onClick={onResetView}
              className="px-2 py-0.5 rounded-lg bg-amber-500/30 hover:bg-amber-500/50 text-amber-100 font-mono text-4xs font-bold transition-colors cursor-pointer shrink-0"
            >
              {tOr('map.reset_view', 'Reset View')}
            </button>
          </m.div>
        )}
      </AnimatePresence>

      {/* Floating Left Button when Filmstrip is collapsed */}
      <AnimatePresence>
        {!isFilmstripOpen && (
          <m.button
            type="button"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: 'spring', damping: 28, stiffness: 350 }}
            onClick={onOpenFilmstrip}
            className="absolute top-3.5 left-3.5 z-30 flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 text-xs font-mono font-bold text-amber-800 dark:text-amber-300 shadow-md hover:shadow-lg cursor-pointer transition-all active:scale-95"
            title={e('cartography.expand_plates_title')}
          >
            <PanelLeftOpen className="w-3.5 h-3.5 text-amber-600" />
            <span>{e('cartography.plates_count', 'Plates ({count})').replace('{count}', String(HISTORICAL_MAP_PLATES.length))}</span>
          </m.button>
        )}
      </AnimatePresence>

      {/* Vertical Left-Aligned Thumbnail Filmstrip */}
      <AnimatePresence>
        {isFilmstripOpen && (
          <m.aside
            initial={{ opacity: 0, x: -60, width: 0 }}
            animate={{ opacity: 1, x: 0, width: 230 }}
            exit={{ opacity: 0, x: -60, width: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 350 }}
            className="w-52 sm:w-56 lg:w-[230px] shrink-0 h-full border-r border-stone-200 dark:border-stone-800 bg-parchment dark:bg-stone-950 flex flex-col z-20 shadow-xs overflow-hidden"
            id="vertical-thumbnail-filmstrip"
          >
            {/* Vertical Filmstrip Header */}
            <div className="p-3 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between gap-2 bg-parchment/80 dark:bg-stone-950/80 shrink-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <ImageIcon className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="text-3xs font-mono uppercase font-bold tracking-wider text-amber-800 dark:text-amber-400 truncate">
                  {e('cartography.plates_count', 'Plates ({count})').replace('{count}', String(HISTORICAL_MAP_PLATES.length))}
                </span>
              </div>
              <button
                type="button"
                onClick={onCloseFilmstrip}
                className="p-1 rounded-lg text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer shrink-0"
                title={e('cartography.collapse_filmstrip')}
                aria-label={e('cartography.collapse_filmstrip')}
              >
                <PanelLeftClose className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Scrollable Vertical Card List */}
            <div
              ref={filmstripScrollRef}
              className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-2"
            >
              {HISTORICAL_MAP_PLATES.map((plate) => {
                const isSelected = selectedPlate.id === plate.id;
                return (
                  <button
                    key={plate.id}
                    type="button"
                    onClick={() => onSelectPlateItem(plate)}
                    className={`w-full p-1.5 rounded-xl border text-left transition-all cursor-pointer group flex flex-col gap-1.5 ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-500/70 shadow-xs ring-2 ring-amber-500/40'
                        : 'bg-white/80 dark:bg-stone-900/80 border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600'
                    }`}
                    title={e('cartography.plate_by_title').replace('{title}', plate.title).replace('{year}', plate.year).replace('{cartographer}', plate.cartographer)}
                  >
                    <div className="relative aspect-16/10 rounded-lg overflow-hidden bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">
                      <AntiquePlateCanvas
                        plate={plate}
                        isThumbnail={true}
                        className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-1 right-1 z-10 px-1 py-0.2 rounded bg-stone-900/90 text-amber-300 font-mono text-[8.5px] font-bold border border-amber-500/30">
                        {plate.year}
                      </div>
                    </div>

                    <div className="w-full min-w-0 px-0.5 overflow-hidden">
                      <h2
                        className="w-full font-serif font-bold text-2xs text-stone-900 dark:text-stone-100 truncate group-hover:text-amber-800 dark:group-hover:text-amber-400 leading-tight block overflow-hidden text-ellipsis whitespace-nowrap"
                        title={plate.title}
                      >
                        {plate.shortTitle || plate.title}
                      </h2>
                      <p
                        className="w-full text-4xs font-mono text-stone-700 dark:text-stone-300 truncate block overflow-hidden text-ellipsis whitespace-nowrap"
                        title={plate.cartographer}
                      >
                        {plate.cartographer}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </m.aside>
        )}
      </AnimatePresence>
    </>
  );
};

export interface CurtainControlDeckProps {
  selectedEntity: PreColonialEntity | null;
  selectedTradeCorridor: TradeCorridorPath | null;
  isFilmstripOpen: boolean;
  isDynasticTreeOpen: boolean;
  isArtifact3DOpen: boolean;
  isToponymConcordanceOpen: boolean;
  activeArtifactId?: string;
  selectedToponymForModal: string;
  onClearEntity: () => void;
  onClearTradeCorridor: () => void;
  onFocusEntity: (entity: PreColonialEntity) => void;
  onFocusTradeCorridor: (corridor: TradeCorridorPath) => void;
  onOpenDynasticTree: () => void;
  onCloseDynasticTree: () => void;
  onOpenArtifact3D: (artifactId?: string) => void;
  onCloseArtifact3D: () => void;
  onCloseToponymConcordance: () => void;
  onFocusToponym: (antiqueName: string) => void;
  onNavigateToCountry?: (iso3: string) => void;
}

export const CurtainControlDeck: React.FC<CurtainControlDeckProps> = ({
  selectedEntity,
  selectedTradeCorridor,
  isFilmstripOpen,
  isDynasticTreeOpen,
  isArtifact3DOpen,
  isToponymConcordanceOpen,
  activeArtifactId,
  selectedToponymForModal,
  onClearEntity,
  onClearTradeCorridor,
  onFocusEntity,
  onFocusTradeCorridor,
  onOpenDynasticTree,
  onCloseDynasticTree,
  onOpenArtifact3D,
  onCloseArtifact3D,
  onCloseToponymConcordance,
  onFocusToponym,
  onNavigateToCountry,
}) => {
  return (
    <>
      <Suspense fallback={null}>
        {/* Sleek Floating Rich Bottom-Left Kingdom Panel */}
        <AnimatePresence>
          {selectedEntity && (
            <KingdomRichBottomPanel
              entity={selectedEntity}
              isFilmstripOpen={isFilmstripOpen}
              onClose={onClearEntity}
              onRecenterMap={onFocusEntity}
              onOpenDynasticTree={onOpenDynasticTree}
              onOpenArtifact3D={onOpenArtifact3D}
              onNavigateToCountry={onNavigateToCountry}
              currentIndex={PRE_COLONIAL_ENTITIES.findIndex((e) => e.id === selectedEntity.id)}
              totalCount={PRE_COLONIAL_ENTITIES.length}
              onPrevKingdom={() => {
                const currIdx = PRE_COLONIAL_ENTITIES.findIndex((e) => e.id === selectedEntity.id);
                const prevIdx = (currIdx - 1 + PRE_COLONIAL_ENTITIES.length) % PRE_COLONIAL_ENTITIES.length;
                onFocusEntity(PRE_COLONIAL_ENTITIES[prevIdx]);
              }}
              onNextKingdom={() => {
                const currIdx = PRE_COLONIAL_ENTITIES.findIndex((e) => e.id === selectedEntity.id);
                const nextIdx = (currIdx + 1) % PRE_COLONIAL_ENTITIES.length;
                onFocusEntity(PRE_COLONIAL_ENTITIES[nextIdx]);
              }}
            />
          )}
        </AnimatePresence>

        {/* Sleek Floating Rich Trade Corridor Dossier Panel */}
        <AnimatePresence>
          {selectedTradeCorridor && (
            <TradeCorridorDetailPanel
              corridor={selectedTradeCorridor}
              allCorridors={ALL_TRADE_CORRIDORS}
              isFilmstripOpen={isFilmstripOpen}
              onClose={onClearTradeCorridor}
              onSelectCorridor={onFocusTradeCorridor}
              onRecenterMap={onFocusTradeCorridor}
              onNavigateToKingdom={(kingdomId) => {
                const found = PRE_COLONIAL_ENTITIES.find((k) => k.id === kingdomId);
                if (found) {
                  onFocusEntity(found);
                }
              }}
            />
          )}
        </AnimatePresence>
        {/* 1. Interactive Dynastic Succession & Queen Mothers Tree Modal */}
        <AnimatePresence>
          {isDynasticTreeOpen &&
            (DETAILED_KINGDOMS_DATA[selectedEntity?.id || 'kongo-kingdom'] ||
              DETAILED_KINGDOMS_DATA['kongo-kingdom']) && (
              <KingdomDynasticTreeModal
                kingdom={
                  DETAILED_KINGDOMS_DATA[selectedEntity?.id || 'kongo-kingdom'] ||
                  DETAILED_KINGDOMS_DATA['kongo-kingdom']
                }
                onClose={onCloseDynasticTree}
              />
            )}
        </AnimatePresence>

        {/* 2. Interactive 3D & 360° Material Culture Artifact Inspector Modal */}
        <AnimatePresence>
          {isArtifact3DOpen &&
            (DETAILED_KINGDOMS_DATA[selectedEntity?.id || 'benin-kingdom'] ||
              DETAILED_KINGDOMS_DATA['benin-kingdom']) && (
              <KingdomArtifact3DViewerModal
                kingdom={
                  DETAILED_KINGDOMS_DATA[selectedEntity?.id || 'benin-kingdom'] ||
                  DETAILED_KINGDOMS_DATA['benin-kingdom']
                }
                initialArtifactId={activeArtifactId}
                onClose={onCloseArtifact3D}
              />
            )}
        </AnimatePresence>

        {/* 3. Toponymic Concordance Table Modal */}
        <AnimatePresence>
          {isToponymConcordanceOpen && (
            <ToponymConcordanceModal
              initialToponym={selectedToponymForModal}
              onClose={onCloseToponymConcordance}
              onSelectCountry={onNavigateToCountry}
              onLocateToponym={(item: ToponymConcordanceItem) => {
                onCloseToponymConcordance();
                onFocusToponym(item.antiqueName);
              }}
            />
          )}
        </AnimatePresence>
      </Suspense>
    </>
  );
};

export default CurtainControlDeck;
