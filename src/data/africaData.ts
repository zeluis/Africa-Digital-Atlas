/**
 * africaData.ts - UN Geoscheme Regional Data and Geographic Structure for Africa
 * Standardized according to UN M49 Geoscheme & African Union Frameworks
 */

import { AfricanRegion } from './types';
import { UN_REGIONS, REGION_META, COUNTRIES_DATA } from './africaRegionsMeta';

export { UN_REGIONS, REGION_META, COUNTRIES_DATA };

export interface UnGeoschemeRegionData {
  id: AfricanRegion;
  code: string; // UN M49 code
  name: string;
  shortName: string;
  memberCountries: string[]; // ISO3
  palette: {
    primary: string;
    light: string;
    dark: string;
    glow: string;
    bgBadge: string;
    borderBadge: string;
    textAccent: string;
  };
  economicBlocs: string[];
  headquarters?: string;
  description: string;
}

export const UN_GEOSCHEME_REGIONS: Record<AfricanRegion, UnGeoschemeRegionData> = {
  'Northern Africa': {
    id: 'Northern Africa',
    code: '015',
    name: 'Northern Africa',
    shortName: 'North',
    memberCountries: ['DZA', 'EGY', 'LBY', 'MAR', 'SDN', 'TUN', 'ESH'],
    palette: {
      primary: '#1802FF', // Strict Brand Pure Blue
      light: '#4B5EFC',
      dark: '#1E1B4B',
      glow: 'rgba(24, 2, 255, 0.30)',
      bgBadge: 'bg-blue-500/10 dark:bg-blue-950/40',
      borderBadge: 'border-blue-500/25 dark:border-blue-700/40',
      textAccent: 'text-blue-700 dark:text-blue-400'
    },
    economicBlocs: ['AMU', 'COMESA', 'AfCFTA'],
    headquarters: 'Rabat / Cairo',
    description: 'Mediterranean and Saharan economies characterized by maritime trade corridors, hydrocarbon wealth, renewable solar energy, and rich ancient cultural heritage.'
  },
  'Western Africa': {
    id: 'Western Africa',
    code: '011',
    name: 'Western Africa',
    shortName: 'West',
    memberCountries: ['BEN', 'BFA', 'CPV', 'CIV', 'GMB', 'GHA', 'GIN', 'GNB', 'LBR', 'MLI', 'MRT', 'NER', 'NGA', 'SEN', 'SLE', 'TGO'],
    palette: {
      primary: '#00FF00', // Strict Brand Neon Green
      light: '#33FF33',
      dark: '#065F46',
      glow: 'rgba(0, 255, 0, 0.30)',
      bgBadge: 'bg-emerald-500/10 dark:bg-emerald-950/40',
      borderBadge: 'border-emerald-500/25 dark:border-emerald-700/40',
      textAccent: 'text-emerald-700 dark:text-emerald-400'
    },
    economicBlocs: ['ECOWAS', 'WAEMU', 'AfCFTA'],
    headquarters: 'Abuja, Nigeria',
    description: 'Dynamic demographic powerhouse led by ECOWAS, spanning Atlantic coastal hubs, Sahelian agricultural belts, fintech innovation, and mining resources.'
  },
  'Central Africa': {
    id: 'Central Africa',
    code: '017',
    name: 'Central Africa',
    shortName: 'Central',
    memberCountries: ['AGO', 'CMR', 'CAF', 'TCD', 'COG', 'COD', 'GNQ', 'GAB', 'STP'],
    palette: {
      primary: '#FF00FE', // Strict Brand Magenta / Fuchsia
      light: '#FF55FE',
      dark: '#86198F',
      glow: 'rgba(255, 0, 254, 0.30)',
      bgBadge: 'bg-fuchsia-500/10 dark:bg-fuchsia-950/40',
      borderBadge: 'border-fuchsia-500/25 dark:border-fuchsia-700/40',
      textAccent: 'text-fuchsia-700 dark:text-fuchsia-400'
    },
    economicBlocs: ['ECCAS', 'CEMAC', 'AfCFTA'],
    headquarters: 'Libreville, Gabon',
    description: 'The Congo Basin ecological lung of the planet, rich in critical minerals, hydropower potential, timber reserves, and strategic maritime logistics.'
  },
  'Eastern Africa': {
    id: 'Eastern Africa',
    code: '014',
    name: 'Eastern Africa',
    shortName: 'East',
    memberCountries: ['BDI', 'COM', 'DJI', 'ERI', 'ETH', 'KEN', 'MDG', 'MWI', 'MUS', 'MOZ', 'RWA', 'SYC', 'SOM', 'SSD', 'TZA', 'UGA', 'ZMB', 'ZWE'],
    palette: {
      primary: '#FFA500', // Strict Brand Orange
      light: '#FFB84A',
      dark: '#C2410C',
      glow: 'rgba(255, 165, 0, 0.30)',
      bgBadge: 'bg-orange-500/10 dark:bg-orange-950/40',
      borderBadge: 'border-orange-500/25 dark:border-orange-700/40',
      textAccent: 'text-orange-700 dark:text-orange-400'
    },
    economicBlocs: ['EAC', 'COMESA', 'IGAD', 'AfCFTA'],
    headquarters: 'Arusha / Nairobi / Addis Ababa',
    description: 'Rapidly growing East African Community and Horn of Africa economic corridors, mobile financial innovation, geothermal energy, and Indian Ocean trade.'
  },
  'Southern Africa': {
    id: 'Southern Africa',
    code: '018',
    name: 'Southern Africa',
    shortName: 'South',
    memberCountries: ['BWA', 'SWZ', 'LSO', 'NAM', 'ZAF'],
    palette: {
      primary: '#FF0A0A', // Strict Brand Red
      light: '#FF4D4D',
      dark: '#991B1B',
      glow: 'rgba(255, 10, 10, 0.30)',
      bgBadge: 'bg-red-500/10 dark:bg-red-950/40',
      borderBadge: 'border-red-500/25 dark:border-red-700/40',
      textAccent: 'text-rose-700 dark:text-rose-400'
    },
    economicBlocs: ['SADC', 'SACU', 'AfCFTA'],
    headquarters: 'Gaborone / Pretoria',
    description: 'Advanced industrial and financial hub centered around SADC and SACU, featuring deep capital markets, mineral value chains, platinum group metals, and automotive manufacturing.'
  }
};

export const REGIONS_DATA: Record<AfricanRegion, {
  name: AfricanRegion;
  countries: number;
  members: string[];
  largestEconomy: string;
  climateProfile: string;
  totalPopM: number;
  totalGdpB: number;
}> = {
  'Northern Africa': {
    name: 'Northern Africa',
    countries: 7,
    members: ['DZA', 'EGY', 'LBY', 'MAR', 'SDN', 'TUN', 'ESH'],
    largestEconomy: 'Egypt ($393B)',
    climateProfile: 'Arid Saharan & Mediterranean',
    totalPopM: 260.4,
    totalGdpB: 890.5
  },
  'Western Africa': {
    name: 'Western Africa',
    countries: 16,
    members: ['BEN', 'BFA', 'CPV', 'CIV', 'GMB', 'GHA', 'GIN', 'GNB', 'LBR', 'MLI', 'MRT', 'NER', 'NGA', 'SEN', 'SLE', 'TGO'],
    largestEconomy: 'Nigeria ($374B)',
    climateProfile: 'Tropical Monsoon, Guinean & Sahelian',
    totalPopM: 440.8,
    totalGdpB: 760.2
  },
  'Central Africa': {
    name: 'Central Africa',
    countries: 9,
    members: ['AGO', 'CMR', 'CAF', 'TCD', 'COG', 'COD', 'GNQ', 'GAB', 'STP'],
    largestEconomy: 'Angola ($93B)',
    climateProfile: 'Equatorial Rainforest & Savanna',
    totalPopM: 195.6,
    totalGdpB: 245.8
  },
  'Eastern Africa': {
    name: 'Eastern Africa',
    countries: 18,
    members: ['BDI', 'COM', 'DJI', 'ERI', 'ETH', 'KEN', 'MDG', 'MWI', 'MUS', 'MOZ', 'RWA', 'SYC', 'SOM', 'SSD', 'TZA', 'UGA', 'ZMB', 'ZWE'],
    largestEconomy: 'Ethiopia ($163B) / Kenya ($112B)',
    climateProfile: 'Great Rift Valley, Highlands & Swahili Coast',
    totalPopM: 485.2,
    totalGdpB: 430.4
  },
  'Southern Africa': {
    name: 'Southern Africa',
    countries: 5,
    members: ['BWA', 'SWZ', 'LSO', 'NAM', 'ZAF'],
    largestEconomy: 'South Africa ($377B)',
    climateProfile: 'Subtropical, Semi-Arid Karoo & Highveld',
    totalPopM: 70.2,
    totalGdpB: 445.6
  }
};

/**
 * Format compact number helper
 */
export const formatCompactNumber = (num: number | null | undefined): string => {
  if (num === null || num === undefined || isNaN(num)) return 'N/A';
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
  return num.toLocaleString();
};

/**
 * Format currency helper
 */
export const formatCurrency = (num: number | null | undefined): string => {
  if (num === null || num === undefined || isNaN(num)) return 'N/A';
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(1)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(1)}M`;
  return `$${num.toLocaleString()}`;
};

/**
 * Parse number string helper
 */
export const parseNumberString = (val: unknown): number => {
  if (typeof val === 'number') return val;
  if (!val) return 0;
  const str = String(val).trim().toUpperCase();
  if (str.endsWith('T')) return parseFloat(str) * 1e12;
  if (str.endsWith('B')) return parseFloat(str) * 1e9;
  if (str.endsWith('M')) return parseFloat(str) * 1e6;
  if (str.endsWith('K')) return parseFloat(str) * 1e3;
  const clean = str.replace(/[^0-9.-]/g, '');
  return parseFloat(clean) || 0;
};

/**
 * Get UN Geoscheme region definition by country ISO3
 */
export const getUnRegionByCountry = (entityId: string): UnGeoschemeRegionData | undefined => {
  const norm = entityId.toUpperCase();
  for (const region of Object.values(UN_GEOSCHEME_REGIONS)) {
    if (region.memberCountries.includes(norm)) {
      return region;
    }
  }
  return undefined;
};

/**
 * Get color for UN Geoscheme region
 */
export const getUnRegionColor = (regionName: AfricanRegion | string): string => {
  const reg = UN_GEOSCHEME_REGIONS[regionName as AfricanRegion];
  return reg ? reg.palette.primary : '#10b981';
};
