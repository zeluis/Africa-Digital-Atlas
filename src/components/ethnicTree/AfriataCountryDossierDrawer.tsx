import React, { Suspense } from 'react';
import { m } from 'motion/react';
import { X, ChevronRight, Compass, ExternalLink } from 'lucide-react';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { AFRIATA_COUNTRY_CONDUITS } from '../../data/afriataMasterTreeData';
import { SelectedEntityData } from './afriataExplorerMaps';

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
  if (isCountryDossierCollapsed) {
    return (
      <m.div
        key="country-dossier-collapsed-pill"
        initial={{ opacity: 0, x: 20, scale: 0.95 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: 20, scale: 0.95 }}
        className="absolute top-4 right-4 sm:right-6 z-40"
      >
        <button
          type="button"
          onClick={() => setIsCountryDossierCollapsed(false)}
          aria-label={`Expand ${selectedEntity.name} sovereign country dossier`}
          className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-parchment-cream dark:bg-parchment-dark border border-parchment-border dark:border-parchment-border-dark shadow-[0_10px_30px_rgba(0,0,0,0.18)] backdrop-blur-md text-ink-warm dark:text-ink-warm-light hover:scale-105 active:scale-95 transition-all cursor-pointer group"
          title="Expand Sovereign Country Dossier"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-ochre-deep motion-safe:animate-pulse" />
          <span className="text-xs font-serif font-bold text-ink-warm dark:text-ink-warm-light">
            {selectedEntity.name}
          </span>
          <span className="text-3xs uppercase font-mono tracking-wider text-ochre-ink dark:text-amber-soft">
            · Expand Dossier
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
      className="density-card absolute top-4 right-4 bottom-4 z-40 w-80 sm:w-96 max-w-[calc(100vw-32px)] rounded-3xl bg-parchment-cream dark:bg-parchment-dark border border-parchment-border dark:border-parchment-border-dark shadow-[0_15px_50px_rgba(0,0,0,0.2)] dark:shadow-[0_15px_50px_rgba(0,0,0,0.6)] p-5 flex flex-col space-y-4 no-drag"
      id="scholarly-dossier-inspector"
    >
      {/* Drawer Header */}
      <div className="flex items-start justify-between pb-3 border-b border-parchment-border dark:border-parchment-border-dark">
        <div>
          <span className="text-3xs font-mono font-bold uppercase tracking-wider text-ochre-ink dark:text-amber-soft block">
            {selectedEntity.type.toUpperCase()} CONDUIT
          </span>
          <h2 className="text-lg font-serif font-bold text-ink-warm dark:text-ink-warm-light mt-1.5 leading-snug">
            {selectedEntity.name}
          </h2>
          {selectedEntity.region && (
            <p className="text-xs text-bronze-dark dark:text-bronze-light mt-0.5">
              {selectedEntity.country ? `${selectedEntity.country} • ` : ''}{selectedEntity.region}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsCountryDossierCollapsed(true)}
            aria-label="Minimize country dossier"
            className="p-1.5 rounded-full text-bronze-dark dark:text-bronze-light hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Minimize dossier to floating pill"
          >
            <span className="text-xs font-mono font-bold" aria-hidden="true">_</span>
          </button>
          <button
            type="button"
            onClick={handleClearFocus}
            aria-label="Close country dossier"
            className="p-1.5 rounded-full text-bronze-dark dark:text-bronze-light hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close dossier"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Drawer Body */}
      <div className="flex-1 min-h-0 relative overflow-hidden flex flex-col">
        <div className="density-section overflow-y-auto pr-1.5 stable-gutter sleek-scrollbar-amber space-y-4 flex-1 text-xs pb-10">
          {(selectedEntity.count || selectedEntity.tastVolumeShare) && (
            <div className="density-card-sm p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-parchment-border dark:border-parchment-border-dark space-y-1">
              <p className="text-3xs uppercase font-bold tracking-wider text-bronze-dark dark:text-bronze-light">
                Documented TAST Volume
              </p>
              {selectedEntity.count && (
                <p className="text-base font-bold text-ink-warm dark:text-ink-warm-light">
                  {selectedEntity.count}
                </p>
              )}
              {selectedEntity.tastVolumeShare && (
                <p className="text-2xs text-bronze-dark dark:text-bronze-light">
                  Transatlantic Embarkation Share: <span className="font-bold text-ochre-ink dark:text-amber-soft">{selectedEntity.tastVolumeShare}%</span>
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
                  <h3 className="text-3xs font-bold uppercase tracking-wider text-bronze-dark dark:text-bronze-light">
                    Documented Ethnic Lineages ({conduit.ethnicGroups.length})
                  </h3>
                  <span className="text-4xs text-ochre-ink dark:text-amber-soft font-semibold">Click for Wikipedia</span>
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
                        className="px-2.5 py-1 rounded-full text-2xs font-medium bg-ochre/10 hover:bg-ochre/25 text-ochre-ink dark:text-amber-soft border border-ochre/30 transition-all cursor-pointer flex items-center gap-1 active:scale-95"
                        title={`Open Wikipedia Dossier for ${eg.name}`}
                      >
                        <span>{eg.name}</span>
                        <ChevronRight className="w-3 h-3 text-ochre/60" />
                      </button>
                    ))}
                  </div>
                  <div
                    className="absolute bottom-0 left-0 right-0 h-5 bg-gradient-to-t from-parchment-cream dark:from-parchment-dark to-transparent pointer-events-none z-10"
                    aria-hidden="true"
                  />
                </div>
              </div>
            );
          })()}

          {selectedEntity.description && (
            <div className="space-y-1.5">
              <h4 className="text-3xs font-bold uppercase tracking-wider text-bronze-dark dark:text-bronze-light">
                Historical Description &amp; Provenance
              </h4>
              <p className="density-prose text-bronze-deep dark:text-sepia-light leading-relaxed">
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

          <div className="density-compact-hide density-card-sm p-3 rounded-2xl bg-ochre/10 border border-ochre/25 space-y-1">
            <p className="text-3xs font-bold uppercase text-ochre-ink dark:text-amber-soft flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" />
              Cabo Verde Transatlantic Crucible Linkage
            </p>
            <p className="text-2xs text-bronze-deep dark:text-sepia-light leading-relaxed">
              Lineages were processed through the Macaronesian maritime nexus, establishing foundational African-Atlantic creolization and linguistic transmission.
            </p>
          </div>
        </div>

        <div
          className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-parchment-cream dark:from-parchment-dark to-transparent pointer-events-none z-10"
          aria-hidden="true"
        />
      </div>

      {/* Drawer Actions */}
      <div className="pt-3 border-t border-parchment-border dark:border-parchment-border-dark flex flex-col gap-2">
        {onNavigateToSlaveTrade && (
          <button
            type="button"
            onClick={onNavigateToSlaveTrade}
            className="w-full py-2.5 px-3 rounded-full text-xs font-semibold bg-ink-warm dark:bg-ink-warm-light text-ink-warm-light dark:text-ink-warm hover:opacity-90 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
          >
            <span>Explore in Slave Trade Database</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setSelectedEntity(null)}
          className="w-full py-2 px-3 rounded-full text-xs font-semibold border border-parchment-border dark:border-parchment-border-dark text-bronze-dark dark:text-bronze-light hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer active:scale-95"
        >
          Close Dossier
        </button>
      </div>
    </m.div>
  );
};

export default AfriataCountryDossierDrawer;
