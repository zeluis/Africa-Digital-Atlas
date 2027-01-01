export interface AfriataEthnicNode {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  region: string;
  tastVolumeShare: number; // %
  embarkationCluster: 'first' | 'second' | 'third' | 'all';
  color: string;
  x: number;
  y: number;
  r: number;
  historicalEmbarkation?: string;
  linguisticFamily?: string;
  tastContext?: string;
  estimatedDemographicPopulation?: string;
  wikipediaSlug?: string;
}

export interface AfriataCountryConduit {
  id: string;
  name: string;
  countryCode: string;
  region: string;
  color: string;
  labelX: number;
  labelY: number;
  labelAngle: number;
  trunkStartX: number;
  trunkStartY: number;
  controlX1: number;
  controlY1: number;
  controlX2: number;
  controlY2: number;
  trunkEndX: number;
  trunkEndY: number;
  tastVolumeShare: number;
  ethnicGroups: {
    name: string;
    nodeX: number;
    nodeY: number;
    r: number;
    historicalEmbarkation?: string;
    linguisticFamily?: string;
  }[];
}

export interface CentralClusterNode {
  id: string;
  label: string;
  x: number;
  y: number;
  r: number;
  fill: string;
  cluster: 'first' | 'second' | 'third';
  subregion: string;
}

// Master SVG coordinate space matching authentic Afriata Sovereign Vector
export const VBW = 4331.1877;
export const VBH = 4326.1193;
export const CX = 2166.382;
export const CY = 2158.9057;

// TAST Quantitative Cohorts matching source documentation
export const TAST_COHORTS = [
  { id: 'all', label: 'All Quantitative Cohorts', count: '12,521,354', color: '#486834' },
  { id: 'first', label: 'First Cohort · West Central Africa', count: '5,694,581', radius: 418.57, color: '#049B4D' },
  { id: 'second', label: 'Second Cohort · Bight of Benin & Biafra', count: '4,802,952', radius: 627.85, color: '#E06BA1' },
  { id: 'third', label: 'Third Cohort · Senegambia & Windward', count: '2,023,821', radius: 837.14, color: '#A4723A' },
] as const;
