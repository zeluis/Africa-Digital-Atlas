import React, { Suspense } from 'react';
import { m } from 'motion/react';
import { X, ChevronRight, Compass, ExternalLink } from 'lucide-react';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { AFRIATA_COUNTRY_CONDUITS } from '../../data/afriataMasterTreeData';
import { SelectedEntityData } from './afriataExplorerMaps';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

const RichEditorialCountryDevelopmentPanel = lazyWithRetry(
  () => import('./RichEditorialCountryDevelopmentPanel').then(m => ({ default: m.RichEditorialCountryDevelopmentPanel })),
  'RichEditorialCountryDevelopmentPanel'
);

export interface AfriataCountryDossierDrawerProps {
  selectedEntity: SelectedEntityData;
  isCountryDossierCollapsed: boolean;
  setIsCountryDossierCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedEntity: React.Dispatch<React.SetStateAction<SelectedEntityData | null>>;
  handleClearFocus: () => void;
  zoomToCountryRegion: (countryName: string, fallbackCoords?: { x: number; y: number }) => void;
  onNavigateToMolecular?: () => void;
  onNavigateToFoundations?: () => void;
  onNavigateToSlaveTrade?: () => void;
  onSelectReport?: (reportId: string) => void;
}

export const AfriataCountryDossierDrawer: React.FC<AfriataCountryDossierDrawerProps> = ({
  selectedEntity,
  isCountryDossierCollapsed,
  setIsCountryDossierCollapsed,
  setSelectedEntity,
  handleClearFocus,
  zoomToCountryRegion,
  onNavigateToMolecular,
  onNavigateToFoundations,
  onNavigateToSlaveTrade,
  onSelectReport,
}) => {
  const e = useLocaleNamespace('editorial');
  if (isCountryDossierCollapsed) {
    return (
      <m.div
        key="country-dossier-collapsed-pill"
        initial={{ opacity: 0, x: 20, scale: 0.95 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: 20, scale: 0.95 }}
        className="absolute top-3.5 right-3.5 z-40"
      >
        <button
          type="button"
          onClick={() => setIsCountryDossierCollapsed(false)}
          aria-label={e('ethnic_tree.cd_expand_aria').replace('{name}', selectedEntity.name)}
          className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border border-stone-300 dark:border-stone-700 shadow-md text-stone-900 dark:text-stone-100 hover:shadow-lg active:scale-95 transition-all cursor-pointer group"
          title={e('ethnic_tree.cd_expand_title')}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-amber-600 motion-safe:animate-pulse" />
          <span className="text-xs font-serif font-bold text-stone-900 dark:text-stone-100">
            {selectedEntity.name}
          </span>
          <span className="text-3xs uppercase font-mono font-bold tracking-wider text-amber-800 dark:text-amber-300">
            · {e('cartography.dossier_short', 'Dossier')}
          </span>
        </button>
      </m.div>
    );
  }

  return (
    <m.div
      key={`entity-${selectedEntity.id}`}
      initial={{ opacity: 0, x: 28, scale: 0.98 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 20, scale: 0.98 }}
      transition={{ type: 'spring', damping: 27, stiffness: 330 }}
      className="density-card absolute top-3.5 right-3.5 bottom-3.5 z-40 w-80 sm:w-96 max-w-[calc(100vw-28px)] rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-2xl flex flex-col overflow-hidden no-drag"
      id="scholarly-dossier-inspector"
    >
      {/* Drawer Header */}
      <div className="p-4 border-b border-stone-200 dark:border-stone-800 bg-parchment/80 dark:bg-stone-950/80 flex items-start justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <span className="text-3xs font-mono font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 block">
            {e('ethnic_tree.cd_conduit_badge').replace('{type}', selectedEntity.type.toUpperCase())}
          </span>
          <h2 className="text-base sm:text-lg font-serif font-bold text-stone-900 dark:text-stone-100 mt-1 leading-snug">
            {selectedEntity.name}
          </h2>
          {selectedEntity.region && (
            <p className="text-2xs font-mono text-stone-600 dark:text-stone-400 mt-0.5 truncate">
              {selectedEntity.country ? `${selectedEntity.country} • ` : ''}{selectedEntity.region}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setIsCountryDossierCollapsed(true)}
            aria-label={e('ethnic_tree.cd_min_aria')}
            className="p-1.5 rounded-xl text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
            title={e('ethnic_tree.cd_min_title')}
          >
            <span className="text-xs font-mono font-bold" aria-hidden="true">_</span>
          </button>
          <button
            type="button"
            onClick={handleClearFocus}
            aria-label={e('ethnic_tree.cd_close_aria')}
            className="p-1.5 rounded-xl text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
            title={e('ethnic_tree.cd_close_aria')}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Drawer Body */}
      <div className="flex-1 min-h-0 relative overflow-hidden flex flex-col">
        <div className="density-section overflow-y-auto p-4 stable-gutter sleek-scrollbar-amber space-y-4 flex-1 text-xs pb-12">
          {(selectedEntity.count || selectedEntity.tastVolumeShare) && (
            <div className="density-card-sm p-3 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 space-y-1">
              <p className="text-3xs font-mono uppercase font-bold tracking-wider text-stone-600 dark:text-stone-400">
                {e('ethnic_tree.cd_tast_volume')}
              </p>
              {selectedEntity.count && (
                <p className="text-base font-bold text-stone-900 dark:text-stone-100">
                  {selectedEntity.count}
                </p>
              )}
              {selectedEntity.tastVolumeShare && (
                <p className="text-2xs text-stone-600 dark:text-stone-400">
                  {e('ethnic_tree.cd_embark_share')}: <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{selectedEntity.tastVolumeShare}%</span>
                </p>
              )}
            </div>
          )}

          {(() => {
            const conduit = AFRIATA_COUNTRY_CONDUITS.find(c =>
              c.name.toLowerCase() === selectedEntity.name.toLowerCase() ||
              c.id.toLowerCase() === selectedEntity.id.toLowerCase()
            );
            if (!conduit || !conduit.ethnicGroups.length) return null;
            return (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-3xs font-mono font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                    {e('ethnic_tree.cd_lineages_count').replace('{count}', String(conduit.ethnicGroups.length))}
                  </h3>
                  <span className="text-4xs font-mono text-amber-800 dark:text-amber-300 font-bold">{e('ethnic_tree.cd_click_wiki')}</span>
                </div>
                <div className="relative overflow-hidden">
                  <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto stable-gutter sleek-scrollbar-amber p-1 pb-4">
                    {conduit.ethnicGroups.map((eg) => (
                      <button
                        key={eg.name}
                        type="button"
                        onClick={() => {
                          setSelectedEntity({
                            id: `${conduit.id}-${eg.name.toLowerCase().replace(/\s+/g, '-')}`,
                            name: eg.name,
                            type: 'ethnic',
                            country: conduit.name,
                            region: conduit.region,
                            tastVolumeShare: conduit.tastVolumeShare,
                            coords: { x: eg.nodeX, y: eg.nodeY, r: 14 }
                          });
                          zoomToCountryRegion(conduit.name, { x: eg.nodeX, y: eg.nodeY });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-amber-100/80 dark:bg-stone-800 dark:hover:bg-amber-950/50 border border-stone-200 dark:border-stone-700 hover:border-amber-400/50 text-3xs font-mono font-medium text-stone-800 dark:text-stone-200 hover:text-amber-900 dark:hover:text-amber-300 transition-all cursor-pointer active:scale-95 shadow-2xs"
                        title={e('ethnic_tree.cd_open_wiki_title').replace('{name}', eg.name)}
                      >
                        <span>{eg.name}</span>
                        <ChevronRight className="w-3 h-3 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                  <div
                    className="absolute bottom-0 left-0 right-0 h-5 bg-gradient-to-t from-white dark:from-stone-900 to-transparent pointer-events-none z-10"
                    aria-hidden="true"
                  />
                </div>
              </div>
            );
          })()}

          {selectedEntity.description && (
            <div className="space-y-1.5">
              <h4 className="text-3xs font-mono font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                {e('ethnic_tree.cd_desc_heading')}
              </h4>
              <p className="density-prose text-xs font-serif text-stone-800 dark:text-stone-200 leading-relaxed">
                {selectedEntity.description}
              </p>
            </div>
          )}

          <Suspense fallback={null}>
            <RichEditorialCountryDevelopmentPanel
              countryName={selectedEntity.country || selectedEntity.name}
              countryCode={selectedEntity.name}
              regionName={selectedEntity.region}
              tastVolumeShare={selectedEntity.tastVolumeShare}
              onNavigateToMolecular={onNavigateToMolecular}
              onNavigateToFoundations={onNavigateToFoundations}
              onNavigateToSlaveTrade={onNavigateToSlaveTrade}
              onSelectReport={onSelectReport}
              compact={false}
            />
          </Suspense>

          <div className="density-compact-hide density-card-sm p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-1">
            <p className="text-3xs font-mono font-bold uppercase text-amber-900 dark:text-amber-300 flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              {e('ethnic_tree.cd_crucible_heading')}
            </p>
            <p className="text-2xs font-serif text-stone-800 dark:text-stone-200 leading-relaxed">
              {e('ethnic_tree.cd_crucible_body')}
            </p>
          </div>
        </div>

        <div
          className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-white dark:from-stone-900 to-transparent pointer-events-none z-10"
          aria-hidden="true"
        />
      </div>

      {/* Drawer Actions */}
      <div className="p-3 border-t border-stone-200 dark:border-stone-800 bg-parchment/80 dark:bg-stone-950/80 flex flex-col gap-2 shrink-0">
        {onNavigateToSlaveTrade && (
          <button
            type="button"
            onClick={onNavigateToSlaveTrade}
            className="w-full py-2.5 px-3 rounded-xl text-xs font-mono font-bold bg-amber-700 hover:bg-amber-800 text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs active:scale-95"
          >
            <span>{e('ethnic_tree.cd_explore_tast')}</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setSelectedEntity(null)}
          className="w-full py-2 px-3 rounded-xl text-xs font-mono font-semibold border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-all cursor-pointer active:scale-95"
        >
          {e('ethnic_tree.cd_close_btn', 'Close Dossier')}
        </button>
      </div>
    </m.div>
  );
};

export default AfriataCountryDossierDrawer;
