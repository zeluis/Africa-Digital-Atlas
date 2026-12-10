import React, { useState, Suspense } from 'react';
import { AfricaMap, MapDisplayMode } from '../components/AfricaMap';
import { AfricanRegion } from '../data/types';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { useAtlasExtendedLoaded } from '../hooks/useAtlasExtendedLoaded';
import { navigateToAtlasRoute } from '../utils/urlRouting';

const MobileCountryPeekSheet = lazyWithRetry(
  () => import('../components/MobileCountryPeekSheet').then(m => ({ default: m.MobileCountryPeekSheet })),
  'MobileCountryPeekSheet'
);

interface MapViewProps {
  onSelectCountry: (entityId: string) => void;
  selectedEntityId?: string;
  focusCountryId?: string;
  initialAdmin1Name?: string;
  initialMetric?: string;
  onMetricChange?: (metric: string) => void;
  initialRegionFilter?: AfricanRegion | 'All';
  onRegionFilterChange?: (region: AfricanRegion | 'All') => void;
  initialShowCriticalMinerals?: boolean;
  onCriticalMineralsChange?: (show: boolean) => void;
  initialAkpCategory?: string;
  onAkpCategoryChange?: (category: string) => void;
  onNavigateToHeritage?: (siteId: number) => void;
  onOpenCompare?: (entityId: string) => void;
  onOpenAnalyticsCorrelation?: (varX: string, varY: string) => void;
  onNavigateTab?: (tab: string) => void;
  showUnescoSites?: boolean;
  onToggleUnescoSites?: () => void;
}

export const MapView: React.FC<MapViewProps> = ({
  onSelectCountry,
  selectedEntityId = 'NGA',
  focusCountryId,
  initialAdmin1Name,
  initialMetric = 'NY.GDP.MKTP.CD',
  onMetricChange,
  initialRegionFilter = 'All',
  onRegionFilterChange,
  initialShowCriticalMinerals = false,
  onCriticalMineralsChange,
  initialAkpCategory,
  onAkpCategoryChange,
  onNavigateToHeritage,
  onOpenCompare,
  onOpenAnalyticsCorrelation,
  onNavigateTab,
  showUnescoSites: externalShowUnescoSites,
  onToggleUnescoSites: externalOnToggleUnescoSites
}) => {
  useAtlasExtendedLoaded();
  const [regionFilter, setRegionFilter] = useState<AfricanRegion | 'All'>(initialRegionFilter);
  const [mapMode, setMapMode] = useState<MapDisplayMode>(
    initialMetric && initialMetric !== 'NY.GDP.MKTP.CD' ? 'choropleth' : 'authentic_palette'
  );
  const [activeMetric, setActiveMetric] = useState<string>(initialMetric);
  const [internalShowUnescoSites, setInternalShowUnescoSites] = useState<boolean>(true);
  const [showCriticalMinerals, setShowCriticalMinerals] = useState<boolean>(initialShowCriticalMinerals);
  const [peekCountryId, setPeekCountryId] = useState<string | null>(null);
  const [isPeekOpen, setIsPeekOpen] = useState<boolean>(false);

  React.useEffect(() => {
    setShowCriticalMinerals(Boolean(initialShowCriticalMinerals));
  }, [initialShowCriticalMinerals]);

  React.useEffect(() => {
    if (initialMetric) {
      setActiveMetric(initialMetric);
      if (initialMetric !== 'NY.GDP.MKTP.CD') {
        setMapMode(prev => (prev === 'authentic_palette' || prev === 'un_geoscheme' ? 'choropleth' : prev));
      }
    }
  }, [initialMetric]);

  React.useEffect(() => {
    if (initialRegionFilter) {
      setRegionFilter(initialRegionFilter);
    }
  }, [initialRegionFilter]);

  const handleRegionFilterSelect = (nextRegion: AfricanRegion | 'All') => {
    setRegionFilter(nextRegion);
    onRegionFilterChange?.(nextRegion);
  };

  const handleMetricSelect = (nextMetric: string) => {
    setActiveMetric(nextMetric);
    onMetricChange?.(nextMetric);
  };

  const showUnesco = externalShowUnescoSites !== undefined ? externalShowUnescoSites : internalShowUnescoSites;
  const handleToggleUnesco = externalOnToggleUnescoSites || (() => setInternalShowUnescoSites(prev => !prev));

  const handleToggleCriticalMinerals = () => {
    setShowCriticalMinerals(prev => {
      const next = !prev;
      onCriticalMineralsChange?.(next);
      return next;
    });
  };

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
          focusCountryId={focusCountryId}
          initialAdmin1Name={initialAdmin1Name}
          onSelectEntity={handleCountrySelect}
          onSelectCountry={onSelectCountry}
          regionFilter={regionFilter}
          onSelectRegionFilter={handleRegionFilterSelect}
          mapMode={mapMode}
          onMapModeChange={setMapMode}
          activeMetric={activeMetric}
          onActiveMetricChange={handleMetricSelect}
          showUnescoSites={showUnesco}
          onToggleUnescoSites={handleToggleUnesco}
          onNavigateToHeritage={onNavigateToHeritage}
          onOpenCompare={onOpenCompare}
          onOpenAnalyticsCorrelation={onOpenAnalyticsCorrelation}
          showCriticalMinerals={showCriticalMinerals}
          onToggleCriticalMinerals={handleToggleCriticalMinerals}
          initialAkpCategory={initialAkpCategory}
          onAkpCategoryChange={onAkpCategoryChange}
          onNavigateRoute={(route) => navigateToAtlasRoute(route, onNavigateTab)}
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
                  navigateToAtlasRoute(`compare?countries=${cid}`, onNavigateTab);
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
