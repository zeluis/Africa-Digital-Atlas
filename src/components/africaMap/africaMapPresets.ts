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
import type {
  AnyThematicItem,
  LayerVisibilityState,
} from '../thematic/thematicOverlayTypes';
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
import {
  THEMATIC_CATEGORY_KEY,
  THEMATIC_INTENSITY_KEY,
} from '../../data/countryMetadataI18n';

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
    labelKey: 'thematic_deck.subseaCables_label',
    badge: '2Africa, Equiano, ACE, SEACOM',
    badgeKey: 'thematic_deck.subseaCables_badge',
    count: 5,
    color: '#0284c7',
    icon: Globe2,
  },
  {
    key: 'landingStations' as keyof LayerVisibilityState,
    label: 'Coastal Cable Landing Hubs',
    labelKey: 'thematic_deck.landingStations_label',
    badge: 'Alexandria, Lagos, Cape Town...',
    badgeKey: 'thematic_deck.landingStations_badge',
    count: 10,
    color: '#0284c7',
    icon: Globe2,
  },
  {
    key: 'conflictBeacons' as keyof LayerVisibilityState,
    label: 'Conflict & Security Beacons',
    labelKey: 'thematic_deck.conflictBeacons_label',
    badge: 'ACLED Battles, Air Strikes, Disputes',
    badgeKey: 'thematic_deck.conflictBeacons_badge',
    count: 8,
    color: '#ef4444',
    icon: ShieldAlert,
  },
  {
    key: 'hospitals' as keyof LayerVisibilityState,
    label: 'Tertiary Referral Hospitals',
    labelKey: 'thematic_deck.hospitals_label',
    badge: 'Bed Capacity & Level-1 Trauma Hubs',
    badgeKey: 'thematic_deck.hospitals_badge',
    count: 7,
    color: '#0891b2',
    icon: Hospital,
  },
  {
    key: 'schools' as keyof LayerVisibilityState,
    label: 'Universities & Education Hubs',
    labelKey: 'thematic_deck.schools_label',
    badge: 'Mega Campuses & Research Output',
    badgeKey: 'thematic_deck.schools_badge',
    count: 6,
    color: '#d97706',
    icon: GraduationCap,
  },
  {
    key: 'culturalHeritage' as keyof LayerVisibilityState,
    label: 'UNESCO Cultural Monuments',
    labelKey: 'thematic_deck.culturalHeritage_label',
    badge: 'Lalibela, Giza, Djenné, Axum...',
    badgeKey: 'thematic_deck.culturalHeritage_badge',
    count: 7,
    color: '#ca8a04',
    icon: Landmark,
  },
  {
    key: 'naturalSanctuaries' as keyof LayerVisibilityState,
    label: 'Natural Biospheres & Reserves',
    labelKey: 'thematic_deck.naturalSanctuaries_label',
    badge: 'Kruger, Kilimanjaro, Victoria Falls',
    badgeKey: 'thematic_deck.naturalSanctuaries_badge',
    count: 6,
    color: '#059669',
    icon: Trees,
  },
  {
    key: 'powerCorridors' as keyof LayerVisibilityState,
    label: 'Power Pools & Trade Corridors',
    labelKey: 'thematic_deck.powerCorridors_label',
    badge: 'SAPP, WAPP, EAPP 500kV HVDC',
    badgeKey: 'thematic_deck.powerCorridors_badge',
    count: 5,
    color: '#0284c7',
    icon: Zap,
  },
  {
    key: 'growthNodes' as keyof LayerVisibilityState,
    label: 'Megacity & Energy Growth Nodes',
    labelKey: 'thematic_deck.growthNodes_label',
    badge: 'GERD, Benban, Johannesburg, Cairo',
    badgeKey: 'thematic_deck.growthNodes_badge',
    count: 10,
    color: '#7c3aed',
    icon: Sparkles,
  }
];

const THEMATIC_CARD_EN_DEFAULTS: Record<string, string> = {
  'thematic_card.badge_security': '⚔️ Security',
  'thematic_card.cat_peace_security': 'Peace & Security (ACLED)',
  'thematic_card.stat_conflict_intensity': 'Conflict Intensity',
  'thematic_card.stat_fatalities_12m': 'Fatalities (12M)',
  'thematic_card.val_reported': '{count} Reported',
  'thematic_card.stat_event_count_12m': 'Event Count (12M)',
  'thematic_card.val_armed_events': '{count} Armed Events',
  'thematic_card.stat_key_actors': 'Key Actors',
  'thematic_card.stat_humanitarian_impact': 'Humanitarian Impact',
  'thematic_card.stat_peacekeeping_mission': 'Peacekeeping Mission',
  'thematic_card.badge_subsea_cable': '🌐 Subsea Cable ({tbps} Tbps)',
  'thematic_card.cat_telecom_optics': 'Telecommunications & Cloud Optics',
  'thematic_card.sub_cable_route': '{len} km System • Live Operational Route',
  'thematic_card.badge_landing_hub': '🌐 Oceanic Landing Hub',
  'thematic_card.cat_telecom_gateway': 'Telecommunications Gateway',
  'thematic_card.name_landing_station': '{city} Cable Landing Station',
  'thematic_card.sub_bandwidth_cap': '{iso} • {tbps} Tbps Bandwidth Capacity',
  'thematic_card.stat_bandwidth': 'Bandwidth',
  'thematic_card.stat_subsea_systems': 'Subsea Systems',
  'thematic_card.stat_status': 'Status',
  'thematic_card.stat_key_operator': 'Key Operator',
  'thematic_card.badge_hospital': '🏥 Quaternary Referral Center',
  'thematic_card.badge_campus': '🎓 Academic Mega-Campus',
  'thematic_card.cat_hospital': 'Healthcare & Clinical Tertiary',
  'thematic_card.cat_campus': 'Higher Education & Research Hub',
  'thematic_card.cat_unesco_cultural': 'UNESCO Cultural Monument',
  'thematic_card.cat_biosphere': 'Biosphere Reserve & Sanctuary',
  'thematic_card.sub_inscribed': '{country} • Inscribed {year}',
  'thematic_card.stat_protected_area': 'Protected Area',
  'thematic_card.stat_unesco_criteria': 'UNESCO Criteria',
  'thematic_card.badge_infra_artery': '🛣️ Continental Infrastructure Artery',
  'thematic_card.intensity_critical': 'CRITICAL',
  'thematic_card.intensity_high': 'HIGH',
  'thematic_card.intensity_moderate': 'MODERATE',
  'thematic_card.status_operational': 'Operational',
  'thematic_card.cat_energy_infra': 'Energy & Infrastructure',
  'thematic_card.cat_environment': 'Environment',
  'thematic_card.cat_agriculture': 'Agriculture',
  'thematic_card.cat_demographics': 'Demographics',
  'thematic_card.cat_economic': 'Economic & Trade',
};

const defaultThematicTranslator = (key: string, fallback?: string): string =>
  THEMATIC_CARD_EN_DEFAULTS[key] ?? fallback ?? key;

export function getThematicItemDisplay(
  item: AnyThematicItem,
  fmtNum: (value: number) => string = (v) => new Intl.NumberFormat('en').format(v),
  ed: (key: string, fallback?: string) => string = defaultThematicTranslator
) {
  if ('fatalities12M' in item) {
    const conf = item as ConflictBeacon;
    const intensityKey = THEMATIC_INTENSITY_KEY[conf.intensity];
    const localizedIntensity = intensityKey
      ? ed(intensityKey, conf.intensity.toUpperCase())
      : conf.intensity.toUpperCase();
    return {
      badge: `${CONFLICT_CATEGORY_CONFIG[conf.category]?.badge || ed('thematic_card.badge_security')} [${localizedIntensity}]`,
      category: ed('thematic_card.cat_peace_security'),
      name: conf.name,
      subtitle: `${conf.countryName} • ${conf.categoryLabel}`,
      description: conf.description,
      stats: [
        { label: ed('thematic_card.stat_conflict_intensity'), value: localizedIntensity },
        {
          label: ed('thematic_card.stat_fatalities_12m'),
          value: ed('thematic_card.val_reported').replace('{count}', fmtNum(conf.fatalities12M)),
        },
        {
          label: ed('thematic_card.stat_event_count_12m'),
          value: ed('thematic_card.val_armed_events').replace('{count}', String(conf.eventCount12M)),
        },
        { label: ed('thematic_card.stat_key_actors'), value: conf.actorsInvolved.join(', ') },
        { label: ed('thematic_card.stat_humanitarian_impact'), value: conf.humanitarianImpact },
        ...(conf.peaceMission ? [{ label: ed('thematic_card.stat_peacekeeping_mission'), value: conf.peaceMission }] : [])
      ],
      source: conf.source,
      accentColor: conf.color,
      countryIso3: resolveModernCountryIso3(conf.countryName)
    };
  }

  if ('designCapacityTbps' in item) {
    const cable = item as SubseaCablePath;
    return {
      badge: ed('thematic_card.badge_subsea_cable').replace('{tbps}', String(cable.designCapacityTbps)),
      category: ed('thematic_card.cat_telecom_optics'),
      name: cable.name,
      subtitle: ed('thematic_card.sub_cable_route').replace('{len}', fmtNum(cable.lengthKm)),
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
      badge: ed('thematic_card.badge_landing_hub'),
      category: ed('thematic_card.cat_telecom_gateway'),
      name: ed('thematic_card.name_landing_station').replace('{city}', station.city),
      subtitle: ed('thematic_card.sub_bandwidth_cap')
        .replace('{iso}', station.countryIso3)
        .replace('{tbps}', String(station.totalBandwidthTbps)),
      description: station.description,
      stats: [
        { label: ed('thematic_card.stat_bandwidth'), value: `${station.totalBandwidthTbps} Tbps` },
        { label: ed('thematic_card.stat_subsea_systems'), value: station.cablesConnected.join(', ') },
        {
          label: ed('thematic_card.stat_status'),
          value: station.status === 'Operational'
            ? ed('thematic_card.status_operational', station.status)
            : station.status,
        },
        { label: ed('thematic_card.stat_key_operator'), value: station.operator }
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
      badge: isHosp ? ed('thematic_card.badge_hospital') : ed('thematic_card.badge_campus'),
      category: isHosp ? ed('thematic_card.cat_hospital') : ed('thematic_card.cat_campus'),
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
      category: site.type === 'cultural' ? ed('thematic_card.cat_unesco_cultural') : ed('thematic_card.cat_biosphere'),
      name: site.name,
      subtitle: ed('thematic_card.sub_inscribed')
        .replace('{country}', site.countryName)
        .replace('{year}', String(site.inscriptionYear)),
      description: site.description,
      stats: [
        ...(site.areaKm2 ? [{ label: ed('thematic_card.stat_protected_area'), value: site.areaKm2 }] : []),
        { label: ed('thematic_card.stat_unesco_criteria'), value: site.unescoCriteria },
        ...site.stats
      ],
      source: site.source,
      accentColor: site.color,
      countryIso3: resolveModernCountryIso3(site.countryName)
    };
  }

  if ('badge' in item && 'subtitle' in item) {
    const node = item as ThematicPulseNode;
    const catKey = THEMATIC_CATEGORY_KEY[node.category];
    const catFallback = node.category.replace('_', ' ').toUpperCase();
    return {
      badge: node.badge,
      category: catKey ? ed(catKey, catFallback).toUpperCase() : catFallback,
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
  const pathCatKey = THEMATIC_CATEGORY_KEY[path.category];
  const pathCatFallback = path.category.replace('_', ' ').toUpperCase();
  return {
    badge: ed('thematic_card.badge_infra_artery'),
    category: pathCatKey ? ed(pathCatKey, pathCatFallback).toUpperCase() : pathCatFallback,
    name: path.name,
    subtitle: undefined,
    description: path.description,
    stats: path.stats,
    source: path.source,
    accentColor: 'color' in path ? path.color : path.strokeColor,
    countryIso3: undefined
  };
}
