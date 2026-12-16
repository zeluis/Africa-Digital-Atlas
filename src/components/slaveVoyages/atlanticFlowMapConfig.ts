import type { EpistemicMode, RegionalRouteFlow } from '../../data/slaveVoyagesTypes';
import type { TradeWindVector } from './atlanticMapGeometry';

export type DestinationCorridorFilter =
  | 'all'
  | 'Brazil'
  | 'British Caribbean'
  | 'French Caribbean'
  | 'Spanish Americas'
  | 'North America';

export type FlowSeasonId = 'summer' | 'autumn' | 'winter' | 'spring';

export interface CoastalAnchorNode {
  name: string;
  lat: number;
  lng: number;
  type: 'african-port' | 'american-port' | 'european-port';
  region: string;
  volume: string;
}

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

export const COASTAL_ANCHORS: CoastalAnchorNode[] = [
  // African Embarkation Ports
  { name: 'Senegambia (Gorée / St. Louis)', lat: 14.6708, lng: -17.4381, type: 'african-port', region: 'Senegambia', volume: '755k captives' },
  { name: 'Sierra Leone (Bunce Island)', lat: 8.4844, lng: -13.2344, type: 'african-port', region: 'Sierra Leone', volume: '389k captives' },
  { name: 'Gold Coast (Cape Coast / Elmina)', lat: 5.1054, lng: -1.2466, type: 'african-port', region: 'Gold Coast', volume: '1.21M captives' },
  { name: 'Bight of Benin (Ouidah / Lagos)', lat: 6.3631, lng: 2.0851, type: 'african-port', region: 'Bight of Benin', volume: '2.00M captives' },
  { name: 'Bight of Biafra (Bonny / Calabar)', lat: 4.4539, lng: 7.1639, type: 'african-port', region: 'Bight of Biafra', volume: '1.59M captives' },
  { name: 'West Central Africa (Luanda / Cabinda)', lat: -8.8390, lng: 13.2894, type: 'african-port', region: 'West Central Africa', volume: '5.69M captives' },
  { name: 'Benguela (São Filipe)', lat: -12.5763, lng: 13.4055, type: 'african-port', region: 'West Central Africa', volume: '1.80M captives' },
  { name: 'Mozambique Channel (Quelimane)', lat: -15.0342, lng: 40.7358, type: 'african-port', region: 'Southeast Africa', volume: '543k captives' },

  // American Disembarkation Ports
  { name: 'Salvador da Bahia (Todos os Santos)', lat: -12.9777, lng: -38.5016, type: 'american-port', region: 'Brazil', volume: '1.50M arrivals' },
  { name: 'Rio de Janeiro (Valongo Wharf)', lat: -22.9068, lng: -43.1729, type: 'american-port', region: 'Brazil', volume: '2.10M arrivals' },
  { name: 'Recife (Pernambuco / Olinda)', lat: -8.0476, lng: -34.8770, type: 'american-port', region: 'Brazil', volume: '850k arrivals' },
  { name: 'Kingston & Port Royal', lat: 17.9712, lng: -76.7936, type: 'american-port', region: 'British Caribbean', volume: '1.10M arrivals' },
  { name: 'Bridgetown (Barbados)', lat: 13.0969, lng: -59.6145, type: 'american-port', region: 'British Caribbean', volume: '500k arrivals' },
  { name: 'Cap-Français (Saint-Domingue)', lat: 19.7595, lng: -72.2008, type: 'american-port', region: 'French Caribbean', volume: '800k arrivals' },
  { name: 'Havana (Cuba)', lat: 23.1136, lng: -82.3666, type: 'american-port', region: 'Spanish Americas', volume: '1.10M arrivals' },
  { name: 'Charleston (South Carolina)', lat: 32.7765, lng: -79.9311, type: 'american-port', region: 'North America', volume: '250k arrivals' },
  { name: 'Paramaribo (Suriname)', lat: 5.8520, lng: -55.2038, type: 'american-port', region: 'Dutch Caribbean', volume: '300k arrivals' },

  // European Metropoles (Triangular departure)
  { name: 'Liverpool', lat: 53.4084, lng: -2.9916, type: 'european-port', region: 'Great Britain', volume: 'Primary British Slave Port' },
  { name: 'Lisbon', lat: 38.7223, lng: -9.1393, type: 'european-port', region: 'Portugal', volume: 'Casa dos Escravos' },
  { name: 'Nantes', lat: 47.2184, lng: -1.5536, type: 'european-port', region: 'France', volume: 'Primary French Slave Port' },
];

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

export type { TradeWindVector };
