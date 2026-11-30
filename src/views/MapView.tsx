import React, { useState, Suspense } from 'react';
import { AfricaMap, MapDisplayMode } from '../components/AfricaMap';
import { AfricanRegion } from '../data/types';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { useAtlasExtendedLoaded } from '../hooks/useAtlasExtendedLoaded';

const MobileCountryPeekSheet = lazyWithRetry(
  () => import('../components/MobileCountryPeekSheet').then(m => ({ default: m.MobileCountryPeekSheet })),
  'MobileCountryPeekSheet'
);

interface MapViewProps {
  onSelectCountry: (entityId: string) => void;
  selectedEntityId?: string;
  onNavigateToHeritage?: (siteId: number) => void;
  onOpenCompare?: (entityId: string) => void;
  showUnescoSites?: boolean;
  onToggleUnescoSites?: () => void;
}

export const MapView: React.FC<MapViewProps> = ({
  onSelectCountry,
  selectedEntityId = 'NGA',
  onNavigateToHeritage,
  onOpenCompare,
  showUnescoSites: externalShowUnescoSites,
  onToggleUnescoSites: externalOnToggleUnescoSites
}) => {
  useAtlasExtendedLoaded();
  const [regionFilter, setRegionFilter] = useState<AfricanRegion | 'All'>('All');
  const [mapMode, setMapMode] = useState<MapDisplayMode>('authentic_palette');
  const [activeMetric, setActiveMetric] = useState<string>('NY.GDP.MKTP.CD');
  const [internalShowUnescoSites, setInternalShowUnescoSites] = useState<boolean>(true);
  const [showCriticalMinerals, setShowCriticalMinerals] = useState<boolean>(false);
  const [peekCountryId, setPeekCountryId] = useState<string | null>(null);
  const [isPeekOpen, setIsPeekOpen] = useState<boolean>(false);

  const showUnesco = externalShowUnescoSites !== undefined ? externalShowUnescoSites : internalShowUnescoSites;
  const handleToggleUnesco = externalOnToggleUnescoSites || (() => setInternalShowUnescoSites(prev => !prev));

  const handleCountrySelect = (entityId: string) => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      onSelectCountry(entityId);
      return;
    }
    setPeekCountryId(entityId);
    setIsPeekOpen(true);
  };

  return (
    <section aria-label="Interactive Cartographic Map Observatory" className="w-full min-h-[100dvh] flex-1 flex flex-col select-none relative bg-zinc-50 dark:bg-zinc-950">
      <h1 className="sr-only">Interactive African Cartographic Observatory</h1>
      {/* Main Full-Screen Map Viewport */}
      <div id="map-viewport-container" className="relative w-full flex-1 flex flex-col">
        <AfricaMap
          isFullBleed={true}
          initialCartographySource="authentic_final"
          selectedEntityId={selectedEntityId}
          onSelectEntity={handleCountrySelect}
          onSelectCountry={onSelectCountry}
          regionFilter={regionFilter}
          onSelectRegionFilter={setRegionFilter}
          mapMode={mapMode}
          onMapModeChange={setMapMode}
          activeMetric={activeMetric}
          onActiveMetricChange={setActiveMetric}
          showUnescoSites={showUnesco}
          onToggleUnescoSites={handleToggleUnesco}
          onNavigateToHeritage={onNavigateToHeritage}
          showCriticalMinerals={showCriticalMinerals}
          onToggleCriticalMinerals={() => setShowCriticalMinerals(prev => !prev)}
        />

        {/* Standardized 3-Snap Mobile Country Peek Sheet */}
        {isPeekOpen && (
          <Suspense fallback={null}>
            <MobileCountryPeekSheet
              countryId={peekCountryId}
              isOpen={isPeekOpen}
              onClose={() => setIsPeekOpen(false)}
              onOpenDossier={(cid) => {
                setIsPeekOpen(false);
                onSelectCountry(cid);
              }}
              onOpenCompare={(cid) => {
                setIsPeekOpen(false);
                if (onOpenCompare) {
                  onOpenCompare(cid);
                } else {
                  window.location.hash = `#compare?countries=${cid}`;
                }
              }}
            />
          </Suspense>
        )}
      </div>
    </section>
  );
};

export default MapView;
