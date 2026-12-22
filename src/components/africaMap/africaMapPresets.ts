import {
  Globe2,
  ShieldAlert,
  Hospital,
  GraduationCap,
  Landmark,
  Trees,
  Zap,
  Sparkles,
} from 'lucide-react';
import { ENTITY_BLOCS } from '../../data/entityBlocs';
import { AfricanRegion } from '../../data/types';
import {
  AnyThematicItem,
  LayerVisibilityState,
} from '../ThematicOverlaysLayer';
import { SubseaCablePath, CableLandingStation } from '../../data/akpTelecomCables';
import { ConflictBeacon, CONFLICT_CATEGORY_CONFIG } from '../../data/akpConflictSecurity';
import { SocialInfrastructureFacility } from '../../data/akpSocialInfrastructure';
import { HeritageSanctuarySite } from '../../data/akpCulturalReserves';
import {
  ThematicPath,
  ThematicPulseNode,
  ThematicAreaAura,
} from '../../data/akpThematicOverlays';
import { resolveModernCountryIso3 } from '../../data/atlasCrossLinks';

export const REGIONAL_BLOCS_LIST = [
  { id: 'ALL', name: 'All Africa (Continental)', shortName: 'All Africa', count: 54 },
  { id: 'ECOWAS', name: 'ECOWAS (West Africa)', shortName: 'ECOWAS', count: 15, members: ENTITY_BLOCS.ECOWAS?.memberIso3s || [] },
  { id: 'SADC', name: 'SADC (Southern Africa)', shortName: 'SADC', count: 16, members: ENTITY_BLOCS.SADC?.memberIso3s || [] },
  { id: 'EAC', name: 'EAC (East African Community)', shortName: 'EAC', count: 8, members: ENTITY_BLOCS.EAC?.memberIso3s || [] },
  { id: 'AMU', name: 'AMU / UMA (Arab Maghreb Union)', shortName: 'AMU (Maghreb)', count: 5, members: ENTITY_BLOCS.AMU?.memberIso3s || [] },
  { id: 'ECCAS', name: 'ECCAS / CEEAC (Central Africa)', shortName: 'ECCAS', count: 11, members: ENTITY_BLOCS.ECCAS?.memberIso3s || [] },
  { id: 'COMESA', name: 'COMESA (Common Market)', shortName: 'COMESA', count: 21, members: ENTITY_BLOCS.COMESA?.memberIso3s || [] }
];

export const DEFAULT_MAP_ZOOM = 1.0;
export const DEFAULT_PAN_OFFSET = { x: 0, y: 0 };

// Focus coordinates & zoom transforms for African subregions (unified 5796x5867 coordinate space)
export const REGIONAL_ZOOM_PRESETS: Record<AfricanRegion, { zoom: number; x: number; y: number }> = {
  'Northern Africa': { zoom: 1.85, x: 360, y: 3100 },
  'Western Africa': { zoom: 1.8, x: 2260, y: 520 },
  'Central Africa': { zoom: 1.9, x: -690, y: 100 },
  'Eastern Africa': { zoom: 1.75, x: -3250, y: -930 },
  'Southern Africa': { zoom: 2.4, x: -1440, y: -5450 }
};

export function deriveChoroplethTone(baseHex: string, norm: number, _colorTheme: string): string {
  let hex = (baseHex || '#0a9bc3').replace('#', '');
  if (hex.length === 3) {
    hex = hex.split('').map(c => c + c).join('');
  }
  const r = parseInt(hex.substring(0, 2), 16) || 10;
  const g = parseInt(hex.substring(2, 4), 16) || 155;
  const b = parseInt(hex.substring(4, 6), 16) || 195;

  const alpha = Math.max(0.35, Math.min(0.98, 0.35 + norm * 0.63));
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
}

export const THEMATIC_DECK_ITEMS = [
  {
    key: 'subseaCables' as keyof LayerVisibilityState,
    label: 'Oceanic Subsea Fiber Cables',
    badge: '2Africa, Equiano, ACE, SEACOM',
    count: 5,
    color: '#0284c7',
    icon: Globe2,
  },
  {
    key: 'landingStations' as keyof LayerVisibilityState,
    label: 'Coastal Cable Landing Hubs',
    badge: 'Alexandria, Lagos, Cape Town...',
    count: 10,
    color: '#0284c7',
    icon: Globe2,
  },
  {
    key: 'conflictBeacons' as keyof LayerVisibilityState,
    label: 'Conflict & Security Beacons',
    badge: 'ACLED Battles, Air Strikes, Disputes',
    count: 8,
    color: '#ef4444',
    icon: ShieldAlert,
  },
  {
    key: 'hospitals' as keyof LayerVisibilityState,
    label: 'Tertiary Referral Hospitals',
    badge: 'Bed Capacity & Level-1 Trauma Hubs',
    count: 7,
    color: '#0891b2',
    icon: Hospital,
  },
  {
    key: 'schools' as keyof LayerVisibilityState,
    label: 'Universities & Education Hubs',
    badge: 'Mega Campuses & Research Output',
    count: 6,
    color: '#d97706',
    icon: GraduationCap,
  },
  {
    key: 'culturalHeritage' as keyof LayerVisibilityState,
    label: 'UNESCO Cultural Monuments',
    badge: 'Lalibela, Giza, Djenné, Axum...',
    count: 7,
    color: '#ca8a04',
    icon: Landmark,
  },
  {
    key: 'naturalSanctuaries' as keyof LayerVisibilityState,
    label: 'Natural Biospheres & Reserves',
    badge: 'Kruger, Kilimanjaro, Victoria Falls',
    count: 6,
    color: '#059669',
    icon: Trees,
  },
  {
    key: 'powerCorridors' as keyof LayerVisibilityState,
    label: 'Power Pools & Trade Corridors',
    badge: 'SAPP, WAPP, EAPP 500kV HVDC',
    count: 5,
    color: '#0284c7',
    icon: Zap,
  },
  {
    key: 'growthNodes' as keyof LayerVisibilityState,
    label: 'Megacity & Energy Growth Nodes',
    badge: 'GERD, Benban, Johannesburg, Cairo',
    count: 10,
    color: '#7c3aed',
    icon: Sparkles,
  }
];

export function getThematicItemDisplay(
  item: AnyThematicItem,
  fmtNum: (value: number) => string = (v) => new Intl.NumberFormat('en').format(v)
) {
  if ('fatalities12M' in item) {
    const conf = item as ConflictBeacon;
    return {
      badge: `${CONFLICT_CATEGORY_CONFIG[conf.category]?.badge || '⚔️ Security'} [${conf.intensity.toUpperCase()}]`,
      category: 'Peace & Security (ACLED)',
      name: conf.name,
      subtitle: `${conf.countryName} • ${conf.categoryLabel}`,
      description: conf.description,
      stats: [
        { label: 'Conflict Intensity', value: conf.intensity.toUpperCase() },
        { label: 'Fatalities (12M)', value: `${fmtNum(conf.fatalities12M)} Reported` },
        { label: 'Event Count (12M)', value: `${conf.eventCount12M} Armed Events` },
        { label: 'Key Actors', value: conf.actorsInvolved.join(', ') },
        { label: 'Humanitarian Impact', value: conf.humanitarianImpact },
        ...(conf.peaceMission ? [{ label: 'Peacekeeping Mission', value: conf.peaceMission }] : [])
      ],
      source: conf.source,
      accentColor: conf.color,
      countryIso3: resolveModernCountryIso3(conf.countryName)
    };
  }

  if ('designCapacityTbps' in item) {
    const cable = item as SubseaCablePath;
    return {
      badge: `🌐 Subsea Cable (${cable.designCapacityTbps} Tbps)`,
      category: 'Telecommunications & Cloud Optics',
      name: cable.name,
      subtitle: `${fmtNum(cable.lengthKm)} km System • Live Operational Route`,
      description: cable.description,
      stats: cable.stats,
      source: cable.source,
      accentColor: cable.color,
      countryIso3: undefined
    };
  }

  if ('cablesConnected' in item) {
    const station = item as CableLandingStation;
    return {
      badge: '🌐 Oceanic Landing Hub',
      category: 'Telecommunications Gateway',
      name: `${station.city} Cable Landing Station`,
      subtitle: `${station.countryIso3} • ${station.totalBandwidthTbps} Tbps Bandwidth Capacity`,
      description: station.description,
      stats: [
        { label: 'Bandwidth', value: `${station.totalBandwidthTbps} Tbps` },
        { label: 'Subsea Systems', value: station.cablesConnected.join(', ') },
        { label: 'Status', value: station.status },
        { label: 'Key Operator', value: station.operator }
      ],
      source: 'TeleGeography Submarine Cable Map / ITU',
      accentColor: '#00f0ff',
      countryIso3: station.countryIso3
    };
  }

  if ('capacityValue' in item) {
    const fac = item as SocialInfrastructureFacility;
    const isHosp = fac.type === 'hospital';
    return {
      badge: isHosp ? '🏥 Quaternary Referral Center' : '🎓 Academic Mega-Campus',
      category: isHosp ? 'Healthcare & Clinical Tertiary' : 'Higher Education & Research Hub',
      name: fac.name,
      subtitle: `${fac.city}, ${fac.countryName} • ${fac.specialization}`,
      description: fac.description,
      stats: fac.stats,
      source: fac.source,
      accentColor: fac.color,
      countryIso3: resolveModernCountryIso3(fac.countryName)
    };
  }

  if ('unescoCriteria' in item) {
    const site = item as HeritageSanctuarySite;
    return {
      badge: site.badge,
      category: site.type === 'cultural' ? 'UNESCO Cultural Monument' : 'Biosphere Reserve & Sanctuary',
      name: site.name,
      subtitle: `${site.countryName} • Inscribed ${site.inscriptionYear}`,
      description: site.description,
      stats: [
        ...(site.areaKm2 ? [{ label: 'Protected Area', value: site.areaKm2 }] : []),
        { label: 'UNESCO Criteria', value: site.unescoCriteria },
        ...site.stats
      ],
      source: site.source,
      accentColor: site.color,
      countryIso3: resolveModernCountryIso3(site.countryName)
    };
  }

  if ('badge' in item && 'subtitle' in item) {
    const node = item as ThematicPulseNode;
    return {
      badge: node.badge,
      category: node.category.replace('_', ' ').toUpperCase(),
      name: node.name,
      subtitle: node.subtitle,
      description: node.description,
      stats: node.stats,
      source: node.source,
      accentColor: node.color,
      countryIso3: resolveModernCountryIso3(node.subtitle)
    };
  }

  const path = item as (ThematicPath | ThematicAreaAura);
  return {
    badge: '🛣️ Continental Infrastructure Artery',
    category: path.category.replace('_', ' ').toUpperCase(),
    name: path.name,
    subtitle: undefined,
    description: path.description,
    stats: path.stats,
    source: path.source,
    accentColor: 'color' in path ? path.color : path.strokeColor,
    countryIso3: undefined
  };
}
