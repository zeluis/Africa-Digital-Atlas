import type { AfricanRegion } from '../../data/types';
import type { MapDisplayMode } from './useAfricaMapLayerState';

export interface AfricaMapProps {
  onSelectCountry?: (entityId: string) => void;
  onSelectEntity?: (entityId: string) => void;
  selectedEntityId?: string;
  selectedRegionFilter?: AfricanRegion | 'All';
  regionFilter?: AfricanRegion | 'All';
  onSelectRegionFilter?: (region: AfricanRegion | 'All') => void;
  isFullBleed?: boolean;
  mapMode?: MapDisplayMode;
  onMapModeChange?: (mode: MapDisplayMode) => void;
  activeMetric?: string;
  onActiveMetricChange?: (metric: string) => void;
  initialBivariateVars?: { varX: string; varY: string };
  onBivariateVarsChange?: (varX: string, varY: string) => void;
  initialCartographySource?: 'authentic_final' | 'schematic';
  onCartographySourceChange?: (source: 'authentic_final' | 'schematic') => void;
  initialBlocId?: string;
  onBlocChange?: (blocId: string) => void;
  initialYear?: number;
  onYearChange?: (year: number) => void;
  showUnescoSites?: boolean;
  onToggleUnescoSites?: () => void;
  onNavigateToHeritage?: (siteId: number) => void;
  onOpenCompare?: (entityId: string) => void;
  onOpenAnalyticsCorrelation?: (varX: string, varY: string) => void;
  focusCountryId?: string;
  initialAdmin1Name?: string;
  showCriticalMinerals?: boolean;
  onToggleCriticalMinerals?: () => void;
  initialAkpCategory?: string;
  onAkpCategoryChange?: (category: string) => void;
  onNavigateRoute?: (route: string) => void;
}
