import React, { Suspense } from 'react';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import type { UnescoSiteMetadata } from '../../data/slaveTradeIllustrations';
import type { MapDisplayMode } from './useAfricaMapLayerState';

const AkpCatalogueModal = lazyWithRetry(
  () => import('../AkpCatalogueModal').then((m) => ({ default: m.AkpCatalogueModal })),
  'AkpCatalogueModal'
);
const UnescoSiteDetailModal = lazyWithRetry(
  () => import('../cartography/UnescoSiteDetailModal').then((m) => ({ default: m.UnescoSiteDetailModal })),
  'UnescoSiteDetailModal'
);

export interface AfricaMapModalsProps {
  isCatalogueModalOpen: boolean;
  onCloseCatalogueModal: () => void;
  activeMetric: string;
  onActiveMetricChange?: (metric: string) => void;
  setInternalMetric: (metric: string) => void;
  onSelectMode: (mode: 'authentic' | 'antique' | 'choropleth' | 'bivariate' | 'schematic') => void;
  onNavigateRoute?: (route: string) => void;
  selectedUnescoSite: UnescoSiteMetadata | null;
  onCloseUnescoSite: () => void;
  onSelectCountry: (entityId: string) => void;
  onNavigateToHeritage?: (siteId: number) => void;
  mapMode?: MapDisplayMode;
}

export const AfricaMapModals: React.FC<AfricaMapModalsProps> = ({
  isCatalogueModalOpen,
  onCloseCatalogueModal,
  activeMetric,
  onActiveMetricChange,
  setInternalMetric,
  onSelectMode,
  onNavigateRoute,
  selectedUnescoSite,
  onCloseUnescoSite,
  onSelectCountry,
  onNavigateToHeritage,
}) => (
  <Suspense fallback={null}>
    {/* European Commission AKP 241-Dataset Catalogue Browser Modal */}
    {isCatalogueModalOpen && (
      <AkpCatalogueModal
        isOpen={isCatalogueModalOpen}
        onClose={onCloseCatalogueModal}
        onSelectMetric={(metricId: string) => {
          if (onActiveMetricChange) {
            onActiveMetricChange(metricId);
          } else {
            setInternalMetric(metricId);
          }
          onSelectMode('choropleth');
        }}
        onNavigateRoute={onNavigateRoute}
        currentChoroplethMetricId={activeMetric}
      />
    )}

    {/* UNESCO World Heritage Site Detail Modal */}
    {selectedUnescoSite && (
      <UnescoSiteDetailModal
        site={selectedUnescoSite}
        onClose={onCloseUnescoSite}
        onSelectCountry={onSelectCountry}
        onNavigateToHeritage={onNavigateToHeritage}
      />
    )}
  </Suspense>
);
