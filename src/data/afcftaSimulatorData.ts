import { AfricanRegion } from './types';
import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export interface BorderPostDetail {
  id: string;
  name: string;
  countryA: string;
  countryB: string;
  type: 'OSBP' | 'Traditional Dual-Post';
  baselineHours: number;
  afcftaSingleWindowHours: number;
  commonBottlenecks: string[];
}

export interface TradeCorridorPreset {
  id: string;
  name: string;
  rec: string;
  region: AfricanRegion;
  originCountry: string;
  originPort: string;
  destinationCountry: string;
  destinationHub: string;
  transitCountries: string[];
  distanceKm: number;
  baselineRoadDays: number;
  baselineBorderDays: number;
  afcftaOptimizedDays: number;
  annualTradeVolumeUSD: string;
  borderPosts: BorderPostDetail[];
  strategicLogisticsNote: string;
}

export interface HsCommodity {
  hsCode: string;
  name: string;
  category: string;
  defaultMfnTariffRate: number; // percentage, e.g. 20 for 20%
  recTariffRate: number;
  afcftaCatATariffRate: number; // usually 0%
  afcftaCatBTariffRate: number; // sensitive goods
  rulesOfOriginCriteria: string;
  minLocalContentPct: number;
  papssApproved: boolean;
  typicalContainerValueUSD: number;
}

const afcftaSimulatorDataUrl = resolveLazyAssetUrl(() => new URL('./afcftaSimulatorData.json', import.meta.url).href);

export const AFCFTA_COMMODITIES: HsCommodity[] = [];
export const AFCFTA_CORRIDOR_PRESETS: TradeCorridorPreset[] = [];

const afcftaSimulatorDataStore = createLazyAssetStore<{
  commodities: HsCommodity[];
  corridors: TradeCorridorPreset[];
}>(
  [afcftaSimulatorDataUrl],
  ([payload]) => {
    if (payload && typeof payload === 'object') {
      if (Array.isArray(payload.commodities) && AFCFTA_COMMODITIES.length === 0) {
        AFCFTA_COMMODITIES.push(...payload.commodities);
      }
      if (Array.isArray(payload.corridors) && AFCFTA_CORRIDOR_PRESETS.length === 0) {
        AFCFTA_CORRIDOR_PRESETS.push(...payload.corridors);
      }
    }
    return { commodities: AFCFTA_COMMODITIES, corridors: AFCFTA_CORRIDOR_PRESETS };
  },
  () => ({ commodities: AFCFTA_COMMODITIES, corridors: AFCFTA_CORRIDOR_PRESETS })
);

export const ensureAfcftaSimulatorDataLoaded = afcftaSimulatorDataStore.ensureLoaded;
export const isAfcftaSimulatorDataLoaded = afcftaSimulatorDataStore.isLoaded;
export const subscribeAfcftaSimulatorData = afcftaSimulatorDataStore.subscribe;
export const useAfcftaSimulatorDataLoaded = afcftaSimulatorDataStore.useLoaded;
export const useAfcftaSimulatorDataStatus = afcftaSimulatorDataStore.useStatus;

export interface SimulationResult {
  consignmentValueUSD: number;
  containerCount: number;
  mfnDutyUSD: number;
  mfnDutyPct: number;
  simulatedDutyUSD: number;
  simulatedDutyPct: number;
  directTariffSavingsUSD: number;
  directTariffSavingsPct: number;
  papssFxSavingsUSD: number; // 3.5% saved by avoiding double FX via USD
  baselineTransitDays: number;
  simulatedTransitDays: number;
  daysSaved: number;
  borderClearanceHoursTotal: number;
  borderClearanceHoursBaseline: number;
  rooCompliant: boolean;
  rooCriteria: string;
  totalLandedSavingsUSD: number;
  carbonEmissionBaselineKg: number;
  carbonEmissionOptimizedKg: number;
}

export function runAfcftaSimulation(params: {
  corridor: TradeCorridorPreset;
  commodity: HsCommodity;
  consignmentValueUSD: number;
  containerCount: number;
  regime: 'mfn' | 'rec' | 'afcfta_cat_a' | 'afcfta_cat_b';
  usePapss: boolean;
  useSingleWindow: boolean;
  useGreenLane: boolean;
  localContentPct?: number;
}): SimulationResult {
  const { corridor, commodity, consignmentValueUSD, containerCount, regime, usePapss, useSingleWindow, useGreenLane, localContentPct = 100 } = params;

  const rooCompliant = localContentPct >= commodity.minLocalContentPct;

  // 1. Calculate Tariff Duty (AfCFTA preferences require Rules of Origin compliance)
  const mfnDutyPct = commodity.defaultMfnTariffRate;
  let simulatedDutyPct = mfnDutyPct;

  if (regime === 'rec') {
    simulatedDutyPct = rooCompliant ? commodity.recTariffRate : mfnDutyPct;
  } else if (regime === 'afcfta_cat_a') {
    simulatedDutyPct = rooCompliant ? commodity.afcftaCatATariffRate : mfnDutyPct;
  } else if (regime === 'afcfta_cat_b') {
    simulatedDutyPct = rooCompliant ? commodity.afcftaCatBTariffRate : mfnDutyPct;
  }

  const mfnDutyUSD = (consignmentValueUSD * mfnDutyPct) / 100;
  const simulatedDutyUSD = (consignmentValueUSD * simulatedDutyPct) / 100;
  const directTariffSavingsUSD = Math.max(0, mfnDutyUSD - simulatedDutyUSD);
  const directTariffSavingsPct = mfnDutyUSD > 0 ? (directTariffSavingsUSD / mfnDutyUSD) * 100 : 0;

  // 2. PAPSS Currency Conversion Savings (typically 3.8% of consignment value lost in USD/EUR intermediary banking)
  const papssFxSavingsUSD = usePapss ? consignmentValueUSD * 0.038 : 0;

  // 3. Border Clearance Times (Hours)
  let totalBaselineBorderHours = 0;
  let totalSimulatedBorderHours = 0;

  corridor.borderPosts.forEach(post => {
    totalBaselineBorderHours += post.baselineHours;
    let postSimulatedHours = post.baselineHours;

    if (useSingleWindow) {
      postSimulatedHours = post.afcftaSingleWindowHours;
    }
    if (useGreenLane) {
      postSimulatedHours = Math.max(2, postSimulatedHours * 0.65);
    }
    totalSimulatedBorderHours += postSimulatedHours;
  });

  const baselineTransitDays = corridor.baselineRoadDays + corridor.baselineBorderDays;
  const simulatedBorderDays = totalSimulatedBorderHours / 24;
  const simulatedRoadDays = corridor.baselineRoadDays * (useGreenLane ? 0.9 : 1.0);
  const simulatedTransitDays = Number((simulatedRoadDays + simulatedBorderDays).toFixed(1));
  const daysSaved = Number(Math.max(0, baselineTransitDays - simulatedTransitDays).toFixed(1));

  // 4. Logistics cost per day of delay ($250 per container/day idling)
  const demurrageSavings = daysSaved * (250 * containerCount);

  // Total landed savings
  const totalLandedSavingsUSD = directTariffSavingsUSD + papssFxSavingsUSD + demurrageSavings;

  // Carbon emissions: approx 0.082 kg CO2 per ton-km, average container 18 tons
  const totalTonKm = corridor.distanceKm * containerCount * 18;
  const carbonEmissionBaselineKg = Math.round(totalTonKm * 0.085);
  // Optimized routing and no border queue idling saves ~14% fuel emissions
  const carbonEmissionOptimizedKg = Math.round(carbonEmissionBaselineKg * 0.86);

  return {
    consignmentValueUSD,
    containerCount,
    mfnDutyUSD,
    mfnDutyPct,
    simulatedDutyUSD,
    simulatedDutyPct,
    directTariffSavingsUSD,
    directTariffSavingsPct,
    papssFxSavingsUSD,
    baselineTransitDays,
    simulatedTransitDays,
    daysSaved,
    borderClearanceHoursTotal: Math.round(totalSimulatedBorderHours),
    borderClearanceHoursBaseline: Math.round(totalBaselineBorderHours),
    rooCompliant,
    rooCriteria: commodity.rulesOfOriginCriteria,
    totalLandedSavingsUSD,
    carbonEmissionBaselineKg,
    carbonEmissionOptimizedKg
  };
}
