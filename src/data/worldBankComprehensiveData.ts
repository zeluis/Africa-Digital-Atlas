import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export interface CountryWBProfile {
  // Macro & Demographic
  gdp: number;
  pop: number;
  growth: number;
  inflation: number;
  debt: number;
  fdi: number;
  trade: number;
  unemp: number;
  urban: number;
  tfr: number;
  popGrow: number;
  medAge: number;
  // Social (Poverty & Equity)
  pov215: number;
  pov365: number;
  gini: number;
  womenParl: number;
  femaleLabor: number;
  vulnEmp: number;
  youthUnemp: number;
  low20Share: number;
  // Environmental (Climate & Resources)
  co2: number;
  forest: number;
  renew: number;
  pm25: number;
  agri: number;
  waterStress: number;
  protected: number;
  ghg: number;
  // Health (Health, Nutrition & Population)
  u5Mort: number;
  matMort: number;
  le: number;
  healthExp: number;
  physician: number;
  measles: number;
  dpt: number;
  tb: number;
  stunting: number;
  water: number;
  sanitation: number;
  // Education
  literacy: number;
  prmEnroll: number;
  prmCmpt: number;
  secEnroll: number;
  terEnroll: number;
  eduExp: number;
  gpi: number;
  youthLit: number;
  // Infrastructure (Energy, Telecom & Transport)
  elec: number;
  elecRural: number;
  elecUrban: number;
  net: number;
  cell: number;
  secServers: number;
  cleanCook: number;
  pavedRoads: number;
  airPassengers: number;
  // Governance
  hdi: number;
  gov: number;
  cpi: number;
  peace: number;
}

const worldBankDataUrl = resolveLazyAssetUrl(() => new URL('./worldBankComprehensiveData.json', import.meta.url).href);

export const WB_COUNTRY_PROFILES: Record<string, CountryWBProfile> = {};

const worldBankStore = createLazyAssetStore<Record<string, CountryWBProfile>>(
  [worldBankDataUrl],
  ([payload]) => {
    if (payload && typeof payload === 'object') {
      Object.assign(WB_COUNTRY_PROFILES, payload);
    }
    return WB_COUNTRY_PROFILES;
  },
  () => WB_COUNTRY_PROFILES
);

export const ensureWorldBankComprehensiveLoaded = worldBankStore.ensureLoaded;
export const isWorldBankComprehensiveLoaded = worldBankStore.isLoaded;
export const subscribeWorldBankComprehensive = worldBankStore.subscribe;
export const useWorldBankComprehensiveStatus = worldBankStore.useStatus;

// Fallback generator for remaining nations ensuring consistent, high-fidelity data
export function getOrCreateCountryWBProfile(
  entityId: string,
  baseEstimated?: Partial<{
    gdp: number;
    pop: number;
    hdi: number;
    growth: number;
    inflation: number;
    le: number;
    elec: number;
    net: number;
    gov: number;
    peace: number;
  }>
): CountryWBProfile {
  if (WB_COUNTRY_PROFILES[entityId]) {
    return WB_COUNTRY_PROFILES[entityId];
  }

  const gdp = baseEstimated?.gdp || 15.0;
  const pop = baseEstimated?.pop || 10.0;
  const hdi = baseEstimated?.hdi || 0.52;
  const growth = baseEstimated?.growth || 4.2;
  const inflation = baseEstimated?.inflation || 5.5;
  const le = baseEstimated?.le || 63.0;
  const elec = baseEstimated?.elec || 45.0;
  const net = baseEstimated?.net || 30.0;
  const gov = baseEstimated?.gov || 50.0;
  const peace = baseEstimated?.peace || 2.2;

  return {
    gdp, pop, growth, inflation, debt: 55.0, fdi: Math.round(gdp * 0.03 * 100) / 100, trade: 55.0, unemp: 6.5,
    urban: Math.round((35 + hdi * 40) * 10) / 10, tfr: Math.round((6.5 - hdi * 4.5) * 10) / 10, popGrow: 2.4, medAge: Math.round(16 + hdi * 16),
    pov215: Math.round(Math.max(1, (1 - hdi) * 75) * 10) / 10, pov365: Math.round(Math.max(3, (1 - hdi) * 95) * 10) / 10,
    gini: 42.0, womenParl: 24.5, femaleLabor: 58.0, vulnEmp: 68.0, youthUnemp: 14.5, low20Share: 6.0,
    co2: Math.round(Math.max(0.1, hdi * 3.5 - 0.8) * 100) / 100, forest: 28.5, renew: Math.round(Math.max(15, (1 - hdi) * 95) * 10) / 10,
    pm25: 35.0, agri: 48.0, waterStress: 12.0, protected: 15.0, ghg: Math.round(pop * 1800),
    u5Mort: Math.round(Math.max(10, (1 - hdi) * 135) * 10) / 10, matMort: Math.round(Math.max(40, (1 - hdi) * 750)),
    le, healthExp: 4.5, physician: Math.round(Math.max(0.05, hdi * 1.5 - 0.4) * 100) / 100,
    measles: Math.round(Math.min(98, 45 + hdi * 60)), dpt: Math.round(Math.min(99, 50 + hdi * 58)),
    tb: Math.round(Math.max(25, (1 - hdi) * 450)), stunting: Math.round(Math.max(8, (1 - hdi) * 55) * 10) / 10,
    water: Math.round(Math.min(99, 30 + hdi * 85) * 10) / 10, sanitation: Math.round(Math.min(98, 15 + hdi * 90) * 10) / 10,
    literacy: Math.round(Math.min(98, 30 + hdi * 80) * 10) / 10, prmEnroll: 104.0, prmCmpt: Math.round(Math.min(99, 35 + hdi * 80) * 10) / 10,
    secEnroll: Math.round(Math.min(98, 15 + hdi * 95) * 10) / 10, terEnroll: Math.round(Math.min(50, hdi * 55) * 10) / 10,
    eduExp: 4.5, gpi: 0.96, youthLit: Math.round(Math.min(99, 45 + hdi * 70) * 10) / 10,
    elec, elecRural: Math.round(Math.max(2, elec * 0.55) * 10) / 10, elecUrban: Math.round(Math.min(100, elec * 1.35) * 10) / 10,
    net, cell: Math.round((60 + hdi * 90) * 10) / 10, secServers: Math.round(Math.max(5, hdi * 350)),
    cleanCook: Math.round(Math.max(2, hdi * 110 - 25) * 10) / 10, pavedRoads: Math.round((10 + hdi * 60) * 10) / 10,
    airPassengers: Math.round(Math.max(0.1, pop * 0.08) * 100) / 100,
    hdi, gov, cpi: Math.round(gov * 0.7), peace
  };
}

// Deterministic observation generator extracted to src/data/worldBankObservations.ts (Wave 50)
