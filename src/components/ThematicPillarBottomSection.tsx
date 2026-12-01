import React, { useMemo } from 'react';
import { ThematicPillarId } from '../services/wikipediaService';
import { AtlasEntity } from '../data/types';
import { atlas } from '../data/atlas-store';
import { COUNTRY_HEADER_DATA, useCountryHeaderDataLoaded } from '../data/countryHeaderData';
import { getCountrySilhouette, useCountrySilhouettesLoaded } from '../data/countrySilhouettes';
import { getCountryRegionTonalPalette, getRegionCalmColor } from '../data/unGeoschemeColors';
import { EntityBlocId } from '../data/entityBlocs';
import {
  GeographyPillarSection,
  HistoryPillarSection,
  PeoplePillarSection,
} from './thematicPillars/PhysicalHumanPillars';
import {
  LanguagesPillarSection,
  CulturePillarSection,
  ClimatePillarSection,
  EconomyPillarSection,
  FuturePillarSection,
} from './thematicPillars/CulturalEconomicPillars';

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
  useCountrySilhouettesLoaded();
  useCountryHeaderDataLoaded();
  const tonal = getCountryRegionTonalPalette(currentEntity.id);
  const calmBg = getRegionCalmColor(currentEntity.region);
  const headerData = COUNTRY_HEADER_DATA[currentEntity.id];
  const silhouette = getCountrySilhouette(currentEntity.id);
  const heritageSites = useMemo(() => atlas.getHeritageSites(currentEntity.id), [currentEntity.id]);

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
    calmBg,
    onSelectCountry,
    onNavigateTab,
  };

  switch (activePillar) {
    case 'geography':
      return <GeographyPillarSection {...commonProps} />;
    case 'history':
      return <HistoryPillarSection {...commonProps} />;
    case 'people':
      return <PeoplePillarSection {...commonProps} />;
    case 'languages':
      return <LanguagesPillarSection {...commonProps} />;
    case 'culture':
      return <CulturePillarSection {...commonProps} heritageSites={heritageSites} />;
    case 'climate':
      return <ClimatePillarSection {...commonProps} />;
    case 'economy':
      return <EconomyPillarSection {...commonProps} initialBlocId={initialBlocId} />;
    case 'future':
      return <FuturePillarSection {...commonProps} />;
    default:
      return null;
  }
};

export default ThematicPillarBottomSection;
