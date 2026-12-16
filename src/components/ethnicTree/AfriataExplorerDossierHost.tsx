import React, { Suspense, useMemo } from 'react';
import { AnimatePresence } from 'motion/react';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { AFRIATA_COUNTRY_CONDUITS } from '../../data/afriataMasterTreeData';
import { findWikipediaEntry } from '../../data/wikipediaEthnicAtlas';
import type { SelectedEntityData } from './afriataExplorerMaps';

const WikipediaEthnicDossier = lazyWithRetry(
  () => import('./WikipediaEthnicDossier').then((mod) => ({ default: mod.WikipediaEthnicDossier })),
  'WikipediaEthnicDossier'
);
const AfriataCountryDossierDrawer = lazyWithRetry(
  () => import('./AfriataCountryDossierDrawer').then((mod) => ({ default: mod.AfriataCountryDossierDrawer })),
  'AfriataCountryDossierDrawer'
);

interface AfriataExplorerDossierHostProps {
  selectedEntity: SelectedEntityData | null;
  setSelectedEntity: React.Dispatch<React.SetStateAction<SelectedEntityData | null>>;
  isDossierCollapsed: boolean;
  onToggleDossierCollapse: () => void;
  isCountryDossierCollapsed: boolean;
  setIsCountryDossierCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  handleClearFocus: () => void;
  zoomToCountryRegion: (countryName: string, entityFallbackCoords?: { x: number; y: number }) => void;
  panToCoordinates: (x: number, y: number, zoom?: number, opts?: { xOffset?: number }) => void;
  onSelectLinguisticFamily: (family: string) => void;
  onNavigateToMolecular?: () => void;
  onNavigateToFoundations?: () => void;
  onNavigateToSlaveTrade?: () => void;
  onSelectReport?: (reportId: string) => void;
  onNavigateToLanguages?: (langId?: string) => void;
}

export const AfriataExplorerDossierHost: React.FC<AfriataExplorerDossierHostProps> = React.memo(({
  selectedEntity,
  setSelectedEntity,
  isDossierCollapsed,
  onToggleDossierCollapse,
  isCountryDossierCollapsed,
  setIsCountryDossierCollapsed,
  handleClearFocus,
  zoomToCountryRegion,
  panToCoordinates,
  onSelectLinguisticFamily,
  onNavigateToMolecular,
  onNavigateToFoundations,
  onNavigateToSlaveTrade,
  onSelectReport,
  onNavigateToLanguages,
}) => {
  const ethnicContext = useMemo(() => {
    if (!selectedEntity || selectedEntity.type !== 'ethnic') return null;

    const cleanCountry =
      selectedEntity.country &&
      selectedEntity.country !== 'African Continent' &&
      selectedEntity.country !== 'Historical African Homeland'
        ? selectedEntity.country
        : undefined;

    const baseName = selectedEntity.name
      .replace(/\s+[NCESW]$/i, '')
      .replace(/[-_][ncesw]$/i, '')
      .replace(/\s+\d+$/, '')
      .trim();
    const selectedNameLower = selectedEntity.name.toLowerCase();
    const baseNameLower = baseName.toLowerCase();

    let conduit = AFRIATA_COUNTRY_CONDUITS.find(
      (c) =>
        (cleanCountry &&
          (c.name.toLowerCase() === cleanCountry.toLowerCase() ||
            c.id.toLowerCase() === cleanCountry.toLowerCase().replace(/\s+/g, '-'))) ||
        c.ethnicGroups.some((eg) => {
          const egLower = eg.name.toLowerCase();
          return (
            egLower === selectedNameLower ||
            egLower === baseNameLower ||
            baseNameLower.includes(egLower) ||
            egLower.includes(baseNameLower)
          );
        })
    );

    if (!conduit && cleanCountry) {
      const cleanCountryLower = cleanCountry.toLowerCase();
      conduit = AFRIATA_COUNTRY_CONDUITS.find(
        (c) =>
          c.name.toLowerCase().includes(cleanCountryLower) ||
          cleanCountryLower.includes(c.name.toLowerCase())
      );
    }

    const siblingEthnicGroups = conduit
      ? conduit.ethnicGroups
      : [
          {
            name: selectedEntity.name,
            nodeX: selectedEntity.coords?.x || 0,
            nodeY: selectedEntity.coords?.y || 0,
          },
        ];

    let currentEthnicIndex = siblingEthnicGroups.findIndex((eg) => {
      const egLower = eg.name.toLowerCase();
      return (
        egLower === selectedNameLower ||
        egLower === baseNameLower ||
        baseNameLower.includes(egLower) ||
        egLower.includes(baseNameLower)
      );
    });
    if (currentEthnicIndex < 0) currentEthnicIndex = 0;

    const share = conduit?.tastVolumeShare ?? selectedEntity.tastVolumeShare;
    const cohortLabel =
      share !== undefined
        ? share > 40
          ? '1st Cohort · West Central Africa'
          : share > 15
          ? '2nd Cohort · Bights of Benin & Biafra'
          : '3rd Cohort · Gold Coast & Senegambia'
        : undefined;

    return {
      conduit,
      siblingEthnicGroups,
      currentEthnicIndex,
      cohortLabel,
    };
  }, [selectedEntity]);

  return (
    <AnimatePresence mode="wait">
      {selectedEntity && selectedEntity.type === 'ethnic' && ethnicContext && (
        <Suspense fallback={null}>
          <WikipediaEthnicDossier
            key={`ethnic-${selectedEntity.name}`}
            ethnicName={selectedEntity.name}
            countryName={ethnicContext.conduit?.name || selectedEntity.country}
            regionName={ethnicContext.conduit?.region || selectedEntity.region}
            tastVolumeShare={ethnicContext.conduit?.tastVolumeShare || selectedEntity.tastVolumeShare}
            siblingEthnicGroups={ethnicContext.siblingEthnicGroups}
            currentEthnicIndex={ethnicContext.currentEthnicIndex}
            isCollapsed={isDossierCollapsed}
            onToggleCollapse={onToggleDossierCollapse}
            onSelectEthnicIndex={(newIndex) => {
              const conduit = ethnicContext.conduit;
              if (conduit && conduit.ethnicGroups[newIndex]) {
                const eg = conduit.ethnicGroups[newIndex];
                const wiki = findWikipediaEntry(eg.name);
                setSelectedEntity({
                  id: `${conduit.id}-${eg.name.toLowerCase().replace(/\s+/g, '-')}`,
                  name: eg.name,
                  type: 'ethnic',
                  country: conduit.name,
                  region: conduit.region,
                  tastVolumeShare: conduit.tastVolumeShare,
                  linguisticFamily: wiki?.languages,
                  description: wiki?.extract || `Documented historical ethnic lineage for ${eg.name}.`,
                  coords: { x: eg.nodeX, y: eg.nodeY, r: 14 },
                });
                zoomToCountryRegion(conduit.name, { x: eg.nodeX, y: eg.nodeY });
              }
            }}
            cohortLabel={ethnicContext.cohortLabel}
            cohortColor={selectedEntity.color}
            onClose={handleClearFocus}
            onFocusCoordinates={
              selectedEntity.coords
                ? () => panToCoordinates(selectedEntity.coords!.x, selectedEntity.coords!.y, 2.4)
                : undefined
            }
            onSelectLinguisticFamily={onSelectLinguisticFamily}
            onNavigateToMolecular={onNavigateToMolecular}
            onNavigateToFoundations={onNavigateToFoundations}
            onNavigateToSlaveTrade={onNavigateToSlaveTrade}
            onSelectReport={onSelectReport}
            onNavigateToLanguages={onNavigateToLanguages}
          />
        </Suspense>
      )}

      {selectedEntity && selectedEntity.type !== 'ethnic' && (
        <Suspense fallback={null}>
          <AfriataCountryDossierDrawer
            selectedEntity={selectedEntity}
            isCountryDossierCollapsed={isCountryDossierCollapsed}
            setIsCountryDossierCollapsed={setIsCountryDossierCollapsed}
            setSelectedEntity={setSelectedEntity}
            handleClearFocus={handleClearFocus}
            zoomToCountryRegion={zoomToCountryRegion}
            onNavigateToMolecular={onNavigateToMolecular}
            onNavigateToFoundations={onNavigateToFoundations}
            onNavigateToSlaveTrade={onNavigateToSlaveTrade}
            onSelectReport={onSelectReport}
          />
        </Suspense>
      )}
    </AnimatePresence>
  );
});
