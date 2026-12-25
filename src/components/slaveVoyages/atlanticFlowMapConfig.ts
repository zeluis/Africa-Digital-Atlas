import type { EpistemicMode, RegionalRouteFlow } from '../../data/slaveVoyagesTypes';
import {
  COASTAL_ANCHORS,
  type CoastalAnchorNode,
  type TradeWindVector,
} from './atlanticMapGeometry';

export type DestinationCorridorFilter =
  | 'all'
  | 'Brazil'
  | 'British Caribbean'
  | 'French Caribbean'
  | 'Spanish Americas'
  | 'North America';

export type FlowSeasonId = 'summer' | 'autumn' | 'winter' | 'spring';

export type { CoastalAnchorNode };
export { COASTAL_ANCHORS };

export interface AtlanticFlowMapProps {
  epistemicMode: EpistemicMode;
  selectedRouteId?: string;
  onSelectRoute?: (route: RegionalRouteFlow) => void;
  yearRange?: [number, number];
  onYearChange?: (year: number) => void;
  onNavigateToCartography?: () => void;
  isSeasonalityOpen?: boolean;
  onToggleSeasonality?: () => void;
  onBackToOverview?: () => void;
  onSwitchToPorts?: () => void;
}

export const DESTINATION_CORRIDOR_PRESETS: ReadonlyArray<{ id: DestinationCorridorFilter; label: string }> = [
  { id: 'all', label: 'All Corridors (12.5M Captives)' },
  { id: 'Brazil', label: 'Brazil' },
  { id: 'British Caribbean', label: 'British Caribbean' },
  { id: 'French Caribbean', label: 'French Caribbean' },
  { id: 'Spanish Americas', label: 'Spanish Americas' },
  { id: 'North America', label: 'North America' },
];

export const SEASON_DURATION_MULTIPLIERS: Record<FlowSeasonId, number> = {
  summer: 1.0,
  autumn: 1.3,
  winter: 0.8,
  spring: 1.15,
};

export function getFlowMortalityStroke(mortality: number, showMortalityColors: boolean): string {
  if (!showMortalityColors) return '#059669';
  if (mortality < 12.0) return '#059669';
  if (mortality < 15.0) return '#D97706';
  return '#E11D48';
}

export function getFlowEpochMultiplier(targetRegion: string, playbackYear: number): number {
  const isBrazilOrSpanish = targetRegion.includes('Brazil') || targetRegion.includes('Spanish');
  const isBrazilOrCaribbean = targetRegion.includes('Brazil') || targetRegion.includes('Caribbean');
  if (playbackYear < 1600) {
    return isBrazilOrSpanish ? 0.95 : 0.25;
  }
  if (playbackYear < 1700) {
    return isBrazilOrCaribbean ? 0.9 : 0.45;
  }
  if (playbackYear <= 1808) {
    return 1.0;
  }
  return isBrazilOrSpanish ? 0.95 : 0.15;
}

export const FLOW_REGION_KEY: Record<string, string> = {
  Senegambia: 'reg_senegambia',
  'Sierra Leone': 'reg_sierra_leone',
  'Windward Coast': 'reg_windward_coast',
  'Gold Coast': 'reg_gold_coast',
  'Bight of Benin': 'reg_bight_benin',
  'Bight of Biafra': 'reg_bight_biafra',
  'West Central Africa': 'reg_west_central_africa',
  'Southeast Africa': 'reg_southeast_africa',
  'Southeast Africa & Indian Ocean': 'reg_southeast_africa_io',
  Brazil: 'corr_brazil',
  'British Caribbean': 'corr_br_carib',
  'French Caribbean': 'corr_fr_carib',
  'Spanish Americas': 'corr_es_amer',
  'North America': 'corr_na',
  'Mainland North America (USA)': 'reg_mainland_na',
  'Dutch Caribbean': 'reg_dutch_caribbean',
  'Great Britain': 'reg_great_britain',
  Portugal: 'reg_portugal',
  France: 'reg_france',
};

const COASTAL_VOLUME_SPECIAL_KEY: Record<string, string> = {
  'Primary British Slave Port': 'vol_primary_british_port',
  'Casa dos Escravos': 'vol_casa_dos_escravos',
  'Primary French Slave Port': 'vol_primary_french_port',
};

export function localizeFlowRegion(region: string, fl: (key: string) => string): string {
  const key = FLOW_REGION_KEY[region];
  if (!key) return region;
  const translated = fl(key);
  return !translated || translated === `flw.${key}` ? region : translated;
}

export function localizeCoastalVolume(volume: string, fl: (key: string) => string): string {
  const specialKey = COASTAL_VOLUME_SPECIAL_KEY[volume];
  if (specialKey) {
    const translated = fl(specialKey);
    return !translated || translated === `flw.${specialKey}` ? volume : translated;
  }
  const captivesMatch = volume.match(/^(.+?)\s+captives$/i);
  if (captivesMatch) {
    const tpl = fl('vol_captives');
    return !tpl || tpl === 'flw.vol_captives' ? volume : tpl.replace('{count}', captivesMatch[1]);
  }
  const arrivalsMatch = volume.match(/^(.+?)\s+arrivals$/i);
  if (arrivalsMatch) {
    const tpl = fl('vol_arrivals');
    return !tpl || tpl === 'flw.vol_arrivals' ? volume : tpl.replace('{count}', arrivalsMatch[1]);
  }
  return volume;
}

export const TRADE_WIND_KEY: Record<string, string> = {
  northeast_trades: 'wind_northeast_trades',
  southeast_trades: 'wind_southeast_trades',
  westerlies_return: 'wind_westerlies_return',
  canaries_current: 'wind_canaries_current',
};

export function localizeTradeWindName(wind: Pick<TradeWindVector, 'id' | 'name'>, fl: (key: string) => string): string {
  const base = TRADE_WIND_KEY[wind.id];
  if (!base) return wind.name;
  const key = `${base}_name`;
  const translated = fl(key);
  return !translated || translated === `flw.${key}` ? wind.name : translated;
}

export function localizeTradeWindDesc(
  wind: Pick<TradeWindVector, 'id' | 'description'>,
  fl: (key: string) => string
): string {
  const base = TRADE_WIND_KEY[wind.id];
  if (!base) return wind.description;
  const key = `${base}_desc`;
  const translated = fl(key);
  return !translated || translated === `flw.${key}` ? wind.description : translated;
}

export type { TradeWindVector };

