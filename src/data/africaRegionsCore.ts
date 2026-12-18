import type { AfricanRegion } from './types';

export const UN_REGIONS: AfricanRegion[] = [
  'Northern Africa',
  'Western Africa',
  'Central Africa',
  'Eastern Africa',
  'Southern Africa',
];

export const REGION_META: Record<
  AfricanRegion,
  {
    name: AfricanRegion;
    shortName: string;
    color: string;
    lightColor: string;
    darkColor: string;
    glow: string;
    desc: string;
  }
> = {
  'Northern Africa': {
    name: 'Northern Africa',
    shortName: 'North',
    color: '#1802FF',
    lightColor: '#4B5EFC',
    darkColor: '#1E1B4B',
    glow: 'rgba(24, 2, 255, 0.35)',
    desc: 'Mediterranean and Saharan economies with strategic energy corridors.',
  },
  'Western Africa': {
    name: 'Western Africa',
    shortName: 'West',
    color: '#00FF00',
    lightColor: '#33FF33',
    darkColor: '#065F46',
    glow: 'rgba(0, 255, 0, 0.35)',
    desc: 'Dynamic demographic powerhouse led by ECOWAS and Atlantic trade hubs.',
  },
  'Central Africa': {
    name: 'Central Africa',
    shortName: 'Central',
    color: '#FF00FE',
    lightColor: '#FF55FE',
    darkColor: '#86198F',
    glow: 'rgba(255, 0, 254, 0.35)',
    desc: 'Congo Basin ecological sanctuary and critical mineral reserves.',
  },
  'Eastern Africa': {
    name: 'Eastern Africa',
    shortName: 'East',
    color: '#FFA500',
    lightColor: '#FFB84A',
    darkColor: '#C2410C',
    glow: 'rgba(255, 165, 0, 0.35)',
    desc: 'Fastest growing regional integration bloc (EAC) and Indian Ocean trade.',
  },
  'Southern Africa': {
    name: 'Southern Africa',
    shortName: 'South',
    color: '#FF0A0A',
    lightColor: '#FF4D4D',
    darkColor: '#991B1B',
    glow: 'rgba(255, 10, 10, 0.35)',
    desc: 'Advanced industrial, mining, and financial corridor centered on SADC.',
  },
};

// Compact [name, UN_REGIONS index] tuple lookup for navbar/document title resolution
export const COUNTRY_NAV_TITLES: Record<string, readonly [name: string, regionIdx: 0 | 1 | 2 | 3 | 4]> = {
  NGA: ['Nigeria', 1],
  ETH: ['Ethiopia', 3],
  EGY: ['Egypt', 0],
  COD: ['DR Congo', 2],
  TZA: ['Tanzania', 3],
  ZAF: ['South Africa', 4],
  KEN: ['Kenya', 3],
  UGA: ['Uganda', 3],
  SDN: ['Sudan', 0],
  DZA: ['Algeria', 0],
  MAR: ['Morocco', 0],
  AGO: ['Angola', 2],
  GHA: ['Ghana', 1],
  MOZ: ['Mozambique', 3],
  MDG: ['Madagascar', 3],
  CIV: ["Côte d'Ivoire", 1],
  CMR: ['Cameroon', 2],
  NER: ['Niger', 1],
  MLI: ['Mali', 1],
  BFA: ['Burkina Faso', 1],
  MWI: ['Malawi', 3],
  ZMB: ['Zambia', 3],
  TCD: ['Chad', 2],
  SOM: ['Somalia', 3],
  SEN: ['Senegal', 1],
  ZWE: ['Zimbabwe', 3],
  GIN: ['Guinea', 1],
  RWA: ['Rwanda', 3],
  BEN: ['Benin', 1],
  BDI: ['Burundi', 3],
  TUN: ['Tunisia', 0],
  SSD: ['South Sudan', 3],
  TGO: ['Togo', 1],
  SLE: ['Sierra Leone', 1],
  LBY: ['Libya', 0],
  COG: ['Congo', 2],
  CAF: ['Central African Republic', 2],
  LBR: ['Liberia', 1],
  MRT: ['Mauritania', 1],
  ERI: ['Eritrea', 3],
  NAM: ['Namibia', 4],
  GMB: ['Gambia', 1],
  BWA: ['Botswana', 4],
  GNB: ['Guinea-Bissau', 1],
  GAB: ['Gabon', 2],
  LSO: ['Lesotho', 4],
  GNQ: ['Equatorial Guinea', 2],
  MUS: ['Mauritius', 3],
  SWZ: ['Eswatini', 4],
  DJI: ['Djibouti', 3],
  COM: ['Comoros', 3],
  CPV: ['Cabo Verde', 1],
  STP: ['São Tomé and Príncipe', 2],
  SYC: ['Seychelles', 3],
  ESH: ['Western Sahara', 0],
  XSL: ['Somaliland', 3],
};
