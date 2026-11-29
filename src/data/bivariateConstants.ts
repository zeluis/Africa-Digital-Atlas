export interface BivariatePreset {
  id: string;
  name: string;
  varX: string;
  varY: string;
  labelX: string;
  labelY: string;
  unitX: string;
  unitY: string;
  desc: string;
}

export interface BivariateIndicatorOption {
  id: string;
  label: string;
  shortLabel: string;
  unit: string;
  pillar: string;
}

export const BIVARIATE_INDICATORS: BivariateIndicatorOption[] = [
  { id: 'NY.GDP.MKTP.CD', label: 'Nominal GDP', shortLabel: 'GDP', unit: 'Billion USD', pillar: 'Macroeconomic' },
  { id: 'NY.GDP.PCAP.CD', label: 'GDP per Capita', shortLabel: 'GDP/Cap', unit: 'USD', pillar: 'Macroeconomic' },
  { id: 'NY.GDP.MKTP.KD.ZG', label: 'Real GDP Growth', shortLabel: 'GDP Growth', unit: '%', pillar: 'Macroeconomic' },
  { id: 'COMTRADE.EXP.TOTL', label: 'Total Exports', shortLabel: 'Exports', unit: 'Billion USD', pillar: 'Trade' },
  { id: 'UNDP.HDI.INDEX', label: 'Human Development Index (HDI)', shortLabel: 'HDI Index', unit: '0–1', pillar: 'Human Dev' },
  { id: 'SP.DYN.LE00.IN', label: 'Life Expectancy at Birth', shortLabel: 'Life Exp.', unit: 'Years', pillar: 'Health' },
  { id: 'SP.POP.TOTL', label: 'Total Population', shortLabel: 'Population', unit: 'Million', pillar: 'Demographics' },
  { id: 'SP.URB.TOTL.IN.ZS', label: 'Urban Share', shortLabel: 'Urban %', unit: '%', pillar: 'Demographics' },
  { id: 'SE.ADT.LITR.ZS', label: 'Adult Literacy Rate', shortLabel: 'Literacy %', unit: '%', pillar: 'Education' },
  { id: 'EG.ELC.ACCS.ZS', label: 'Electricity Access', shortLabel: 'Electricity %', unit: '%', pillar: 'Energy' },
  { id: 'EG.FEC.RNEW.ZS', label: 'Renewable Energy Share', shortLabel: 'Renewables %', unit: '%', pillar: 'Energy' },
  { id: 'IT.NET.USER.ZS', label: 'Internet Penetration', shortLabel: 'Internet %', unit: '%', pillar: 'Digital' },
  { id: 'AKP.INFRA.BROADBAND', label: 'Broadband Connectivity', shortLabel: 'Broadband', unit: '0–100', pillar: 'Digital' },
  { id: 'MO.IIAG.SCORE', label: 'Ibrahim Governance (IIAG)', shortLabel: 'IIAG Score', unit: '0–100', pillar: 'Governance' },
  { id: 'AKP.ENV.PROTECTED', label: 'Protected Areas Coverage', shortLabel: 'Protected %', unit: '%', pillar: 'Environment' },
  { id: 'AKP.ENV.FOREST_COV', label: 'Forest Canopy Cover', shortLabel: 'Forest %', unit: '%', pillar: 'Environment' },
  { id: 'AKP.AGRI.FOOD_SECURITY', label: 'Food System Resilience', shortLabel: 'Food Resil.', unit: '0–100', pillar: 'Agriculture' }
];

export const BIVARIATE_PRESETS: BivariatePreset[] = [
  {
    id: 'gdp_vs_renewables',
    name: 'Wealth vs. Renewable Energy',
    varX: 'NY.GDP.MKTP.CD',
    varY: 'EG.FEC.RNEW.ZS',
    labelX: 'Nominal GDP',
    labelY: 'Renewable Share',
    unitX: 'Billion USD',
    unitY: '%',
    desc: 'Examines economic volume against clean energy adoption'
  },
  {
    id: 'urban_vs_electricity',
    name: 'Urbanization vs. Grid Power',
    varX: 'SP.URB.TOTL.IN.ZS',
    varY: 'EG.ELC.ACCS.ZS',
    labelX: 'Urban Share',
    labelY: 'Electricity Access',
    unitX: '%',
    unitY: '%',
    desc: 'Metropolitan concentration vs. grid connectivity reach'
  },
  {
    id: 'hdi_vs_gdp_growth',
    name: 'Human Dev vs. Real Growth',
    varX: 'UNDP.HDI.INDEX',
    varY: 'NY.GDP.MKTP.KD.ZG',
    labelX: 'HDI Index',
    labelY: 'Real GDP Growth',
    unitX: '0–1',
    unitY: '%',
    desc: 'Established human welfare vs. macroeconomic momentum'
  },
  {
    id: 'literacy_vs_electricity',
    name: 'Literacy vs. Power Access',
    varX: 'SE.ADT.LITR.ZS',
    varY: 'EG.ELC.ACCS.ZS',
    labelX: 'Adult Literacy',
    labelY: 'Power Access',
    unitX: '%',
    unitY: '%',
    desc: 'Foundational education capital vs. basic utility services'
  }
];

// Academic Pink-Teal bivariate matrix
// row 0: Low Y (bottom); row 1: Mid Y; row 2: High Y (top)
// col 0: Low X (left);   col 1: Mid X; col 2: High X (right)
export const BIVARIATE_MATRIX_COLORS: string[][] = [
  ['#e8e8e8', '#dfb0d6', '#be64ac'],
  ['#ace4e4', '#a5add3', '#8c62aa'],
  ['#5ac8c8', '#5698b9', '#3b4994'],
];

export interface BivariateThresholds {
  pX1: number;
  pX2: number;
  pY1: number;
  pY2: number;
}

export interface BivariateCutoffs {
  x1: number;
  x2: number;
  y1: number;
  y2: number;
}

export interface BivariateCountryRow {
  id: string;
  name: string;
  region: string;
  x: number;
  y: number;
  valX: number;
  valY: number;
}

export function formatBivariateValue(val: number | undefined, unit: string): string {
  if (val === undefined || isNaN(val)) return '—';
  if (unit.toLowerCase().includes('billion')) return `$${val.toFixed(1)}B`;
  if (unit === 'USD') return `$${Math.round(val).toLocaleString()}`;
  if (unit === '%') return `${val.toFixed(1)}%`;
  if (unit === '0–1') return val.toFixed(3);
  if (unit === 'Million') return `${val.toFixed(1)}M`;
  if (val >= 1000) return val.toLocaleString(undefined, { maximumFractionDigits: 1 });
  return val.toFixed(1);
}
