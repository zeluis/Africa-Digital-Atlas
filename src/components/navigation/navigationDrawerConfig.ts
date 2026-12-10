import React from 'react';
import {
  Map as MapIcon,
  Anchor,
  GitCompare,
  Globe2,
  Languages as LanguagesIcon,
  Landmark,
  Grid3X3,
  Boxes,
  Dna,
} from 'lucide-react';
import { AfricanRegion } from '../../data/types';
import { isReportOrPaperTab } from '../../data/reportsDataLoader';

export type MainNavId =
  | 'overview'
  | 'explore'
  | 'slave-trade'
  | 'molecular-legacies'
  | 'african-development-foundations'
  | 'iconography'
  | 'archival-cartography'
  | 'pillars'
  | 'blocs'
  | 'regions'
  | 'analytics'
  | 'map'
  | 'languages'
  | 'heritage'
  | 'ethnic-tree'
  | 'research-directory'
  | 'report-genetic-linguistic-blueprints'
  | 'report-genetic-social-structure-cape-verde'
  | 'report-creole-admixture-cabo-verde'
  | 'report-latest-developments-genetic-legacy'
  | 'report-slavery-international-law-reparatory'
  | 'report-sovereign-responsibility-reparations'
  | 'report-reparations-debt-anthropocene'
  | 'report-ancestry-ideology-underdevelopment'
  | 'report-rao-model-socioeconomic'
  | 'report-sociological-origins-racism'
  | 'privacy'
  | 'style-guide'
  | (string & {});

export type RegionNavId =
  | 'region-northern'
  | 'region-western'
  | 'region-central'
  | 'region-eastern'
  | 'region-southern';

export type SecondaryNavId =
  | 'countries'
  | 'compare'
  | 'provenance';

export type CanonicalNavTab = MainNavId | RegionNavId | SecondaryNavId;

export type SubmenuKey = 'explore' | 'history' | 'reports' | 'culture' | 'regions' | 'analytics';

export const ACTIVE_SUBMENU_STORAGE_KEY = 'african_geography_active_submenu_key';

export const MD3_STANDARD_EASE: [number, number, number, number] = [0.2, 0, 0, 1];

export const submenuContainerVariants = {
  hidden: {
    opacity: 0,
    height: 0,
    transition: {
      duration: 0.2,
      ease: MD3_STANDARD_EASE,
    },
  },
  visible: {
    opacity: 1,
    height: 'auto',
    transition: {
      duration: 0.25,
      ease: MD3_STANDARD_EASE,
      staggerChildren: 0.04,
      delayChildren: 0.02,
    },
  },
};

export const submenuItemVariants = {
  hidden: {
    opacity: 0,
    y: -5,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: MD3_STANDARD_EASE,
    },
  },
};

export const REGION_ID_TO_NAME: Record<RegionNavId, AfricanRegion> = {
  'region-northern': 'Northern Africa',
  'region-western': 'Western Africa',
  'region-central': 'Central Africa',
  'region-eastern': 'Eastern Africa',
  'region-southern': 'Southern Africa',
};

export const REGION_ICON_COLORS: Record<AfricanRegion, { fill: string; stroke: string }> = {
  'Northern Africa': { fill: '#2563EB', stroke: '#1D4ED8' },
  'Western Africa': { fill: '#16A34A', stroke: '#15803D' },
  'Central Africa': { fill: '#C026D3', stroke: '#A21CAF' },
  'Eastern Africa': { fill: '#EAB308', stroke: '#CA8A04' },
  'Southern Africa': { fill: '#DC2626', stroke: '#B91C1C' },
};

export const EXPLORE_SUB_ITEMS = [
  { id: 'explore', label: 'African Nations', icon: 'game-icons:africa', badge: '54 Nations' },
  { id: 'pillars', label: 'Thematic Pillars', icon: Grid3X3, badge: 'Framework' },
  { id: 'blocs', label: 'Regional Blocs', icon: Boxes, badge: 'AU, ECOWAS, EAC' },
] as const;

export const HISTORICAL_LEGACIES_SUB_ITEMS = [
  { id: 'slave-trade', label: 'Voyages', icon: Anchor, badge: 'Voyages Flow' },
  { id: 'molecular-legacies', label: 'Genetics', icon: Dna, badge: 'Monograph' },
  { id: 'african-development-foundations', label: 'Foundations', icon: 'fluent-mdl2:knowledge-article', badge: 'Treatise' },
  { id: 'ethnic-tree', label: 'Ethnic Tree', icon: 'mdi:family-tree', badge: 'Transatlantic' },
  { id: 'iconography', label: 'Iconography', icon: 'lucide:book-image', badge: 'Visual Archive' },
  { id: 'archival-cartography', label: 'Cartography', icon: MapIcon, badge: '16th–19th C. GIS' },
] as const;

export const CULTURE_SUB_ITEMS = [
  { id: 'heritage', label: 'Heritage Sites', icon: Landmark, badge: 'UNESCO' },
  { id: 'languages', label: 'Languages', icon: LanguagesIcon, badge: '2,000+ Phyla' },
] as const;

export const getActiveSubmenuFromTab = (tab: CanonicalNavTab): SubmenuKey | null => {
  if (tab === 'explore' || tab === 'pillars' || tab === 'blocs') return 'explore';
  if (
    tab === 'slave-trade' ||
    tab === 'molecular-legacies' ||
    tab === 'african-development-foundations' ||
    tab === 'ethnic-tree' ||
    tab === 'iconography' ||
    tab === 'archival-cartography'
  ) {
    return 'history';
  }
  if (tab === 'research-directory' || (typeof tab === 'string' && isReportOrPaperTab(tab))) return 'reports';
  if (tab === 'heritage' || tab === 'languages') return 'culture';
  if (tab === 'analytics' || tab === 'regions' || tab === 'compare' || tab === 'map') return 'analytics';
  return null;
};

export const getSelectedLinkColor = (
  tab: CanonicalNavTab,
  activeRegion?: AfricanRegion
): { thumb: string; hover: string } => {
  if (tab === 'region-northern' || (tab === 'regions' && activeRegion === 'Northern Africa')) {
    return { thumb: '#2563EB', hover: '#1D4ED8' };
  }
  if (tab === 'region-western' || (tab === 'regions' && activeRegion === 'Western Africa')) {
    return { thumb: '#16A34A', hover: '#15803D' };
  }
  if (tab === 'region-central' || (tab === 'regions' && activeRegion === 'Central Africa')) {
    return { thumb: '#C026D3', hover: '#A21CAF' };
  }
  if (tab === 'region-eastern' || (tab === 'regions' && activeRegion === 'Eastern Africa')) {
    return { thumb: '#EAB308', hover: '#CA8A04' };
  }
  if (tab === 'region-southern' || (tab === 'regions' && activeRegion === 'Southern Africa')) {
    return { thumb: '#DC2626', hover: '#B91C1C' };
  }

  if (tab === 'overview') {
    return { thumb: '#10B981', hover: '#059669' };
  }

  if (tab === 'explore' || tab === 'pillars' || tab === 'blocs') {
    return { thumb: '#3B82F6', hover: '#2563EB' };
  }

  if (
    tab === 'slave-trade' ||
    tab === 'molecular-legacies' ||
    tab === 'african-development-foundations' ||
    tab === 'ethnic-tree' ||
    tab === 'iconography' ||
    tab === 'archival-cartography'
  ) {
    return { thumb: '#F59E0B', hover: '#D97706' };
  }

  if (tab === 'research-directory') {
    return { thumb: '#6366F1', hover: '#4F46E5' };
  }
  if (typeof tab === 'string' && isReportOrPaperTab(tab)) {
    return { thumb: '#F59E0B', hover: '#D97706' };
  }

  if (tab === 'heritage' || tab === 'languages') {
    return { thumb: '#A855F7', hover: '#9333EA' };
  }

  if (tab === 'analytics' || tab === 'regions' || tab === 'compare' || tab === 'map') {
    return { thumb: '#10B981', hover: '#059669' };
  }

  if (tab === 'provenance') {
    return { thumb: '#10B981', hover: '#059669' };
  }

  return { thumb: '#F59E0B', hover: '#D97706' };
};

export interface AnalyticsSubItemDef {
  id: string;
  label: string;
  icon: string | React.ComponentType<{ className?: string }>;
  badge: string;
  isAction?: boolean;
  onClick?: () => void;
}

export const buildAnalyticsSubItems = (
  compareLabel: string,
  BarChart3Icon: React.ComponentType<{ className?: string }>,
  TruckIcon: React.ComponentType<{ className?: string }>,
  onOpenAfcftaSimulator?: () => void
): AnalyticsSubItemDef[] => [
  { id: 'analytics', label: 'Benchmarks', icon: BarChart3Icon, badge: 'Time-series' },
  { id: 'regions', label: 'Matrix', icon: Globe2, badge: 'Comparative' },
  { id: 'compare', label: compareLabel, icon: GitCompare, badge: 'Cross-Country' },
  ...(onOpenAfcftaSimulator
    ? [
        {
          id: 'afcfta-simulator',
          label: 'AfCFTA Simulator',
          icon: TruckIcon,
          badge: 'Trade Corridors',
          isAction: true,
          onClick: onOpenAfcftaSimulator,
        },
      ]
    : []),
  { id: 'map', label: 'Map', icon: 'gis:search-globe', badge: 'Spatial GIS' },
];
