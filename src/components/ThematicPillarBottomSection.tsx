import React, { Suspense, useEffect, useMemo } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { ThematicPillarId } from '../services/wikipediaService';
import { AtlasEntity } from '../data/types';
import { atlas } from '../data/atlas-store';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { COUNTRY_HEADER_DATA, useCountryHeaderDataLoaded } from '../data/countryHeaderData';
import { getCountrySilhouette, useCountrySilhouettesLoaded } from '../data/countrySilhouettes';
import { getCountryRegionTonalPalette, getRegionCalmClass } from '../data/unGeoschemeColors';
import { EntityBlocId } from '../data/entityBlocs';
import {
  buildEntityEthnicTreeRoute,
  buildEntityKingdomsRoute,
  buildEntityLanguagesRoute,
} from '../data/atlasCrossLinks';
import { ensureArchivalCartographyLoaded, useArchivalCartographyLoaded } from '../data/archivalCartographyData';
import { ensureDetailedKingdomsLoaded, useDetailedKingdomsLoaded } from '../data/preColonialKingdomsDetailed';
import { ensureEthnicToCountryMapLoaded, useEthnicToCountryMapLoaded } from '../data/ethnicToCountryMap';
import { ensureMotherTonguesAudioLoaded, useMotherTonguesAudioLoaded } from '../data/motherTonguesAudioData';

const PhysicalHumanPillarSwitch = lazyWithRetry(
  () => import('./thematicPillars/PhysicalHumanPillars').then(m => ({ default: m.PhysicalHumanPillarSwitch })),
  'PhysicalHumanPillarSwitch'
);
const CulturalEconomicPillarSwitch = lazyWithRetry(
  () => import('./thematicPillars/CulturalEconomicPillars').then(m => ({ default: m.CulturalEconomicPillarSwitch })),
  'CulturalEconomicPillarSwitch'
);

interface ThematicPillarBottomSectionProps {
  activePillar: ThematicPillarId;
  currentEntity: AtlasEntity;
  onSelectCountry: (countryId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

export const ThematicPillarBottomSection: React.FC<ThematicPillarBottomSectionProps> = ({
  activePillar,
  currentEntity,
  onSelectCountry,
  onNavigateTab
}) => {
  const extendedLoaded = useAtlasExtendedLoaded();
  const obsRevision = useAtlasObservationRevision();
  useCountrySilhouettesLoaded();
  useCountryHeaderDataLoaded();
  const archivalLoaded = useArchivalCartographyLoaded();
  const kingdomsLoaded = useDetailedKingdomsLoaded();
  const ethnicMapLoaded = useEthnicToCountryMapLoaded();
  const motherTonguesLoaded = useMotherTonguesAudioLoaded();

  useEffect(() => {
    if (activePillar === 'history') {
      void ensureArchivalCartographyLoaded();
      void ensureDetailedKingdomsLoaded();
    } else if (activePillar === 'people') {
      void ensureEthnicToCountryMapLoaded();
    } else if (activePillar === 'languages') {
      void ensureEthnicToCountryMapLoaded();
      void ensureMotherTonguesAudioLoaded();
    }
  }, [activePillar]);

  const tonal = getCountryRegionTonalPalette(currentEntity.id);
  const calmClass = getRegionCalmClass(currentEntity.region);
  const headerData = COUNTRY_HEADER_DATA[currentEntity.id];
  const silhouette = getCountrySilhouette(currentEntity.id);
  const heritageSites = useMemo(
    () => atlas.getHeritageSites(currentEntity.id),
    [currentEntity.id, extendedLoaded, obsRevision]
  );
  const continentalHeritageCount = useMemo(
    () => atlas.getHeritageSites().length,
    [extendedLoaded, obsRevision]
  );

  const kingdomsRoute = useMemo(
    () => buildEntityKingdomsRoute(currentEntity),
    [currentEntity, archivalLoaded, kingdomsLoaded]
  );

  const ethnicTreeRoute = useMemo(
    () => buildEntityEthnicTreeRoute(currentEntity),
    [currentEntity, ethnicMapLoaded]
  );

  const languagesRoute = useMemo(
    () => buildEntityLanguagesRoute(currentEntity),
    [currentEntity, motherTonguesLoaded]
  );

  const initialBlocId: EntityBlocId = useMemo(() => {
    const blocs = currentEntity.blocs as string[];
    if (blocs.includes('ECOWAS')) return 'ECOWAS';
    if (blocs.includes('EAC')) return 'EAC';
    if (blocs.includes('SADC')) return 'SADC';
    if (blocs.includes('ECCAS')) return 'ECCAS';
    if (blocs.includes('AMU')) return 'AMU';
    if (blocs.includes('COMESA')) return 'COMESA';
    if (currentEntity.region === 'Western Africa') return 'ECOWAS';
    if (currentEntity.region === 'Eastern Africa') return 'EAC';
    if (currentEntity.region === 'Southern Africa') return 'SADC';
    if (currentEntity.region === 'Central Africa') return 'CEMAC';
    if (currentEntity.region === 'Northern Africa') return 'AMU';
    return 'ECOWAS';
  }, [currentEntity]);

  const commonProps = {
    currentEntity,
    headerData,
    silhouette,
    tonalBadgeText: tonal.badge.text,
    calmClass,
    continentalHeritageCount,
    onSelectCountry,
    onNavigateTab,
  };

  if (activePillar === 'geography' || activePillar === 'history' || activePillar === 'people') {
    return (
      <Suspense fallback={null}>
        <PhysicalHumanPillarSwitch
          {...commonProps}
          activePillar={activePillar}
          kingdomsRoute={kingdomsRoute}
          ethnicTreeRoute={ethnicTreeRoute}
        />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={null}>
      <CulturalEconomicPillarSwitch
        {...commonProps}
        activePillar={activePillar}
        ethnicTreeRoute={ethnicTreeRoute}
        languagesRoute={languagesRoute}
        heritageSites={heritageSites}
        initialBlocId={initialBlocId}
      />
    </Suspense>
  );
};

export default ThematicPillarBottomSection;
