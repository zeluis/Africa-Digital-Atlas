import { IndicatorDefinition } from './types';

export interface VirtualIndicatorSpec {
  id: string;
  name: string;
  label: string;
  domain: string;
  definition: string;
  unit: string;
  unitType: string;
  preferredSource: string;
  higherIsBetter?: boolean;
}

export function createVirtualIndicator(data: VirtualIndicatorSpec): IndicatorDefinition {
  return {
    subdomain: data.domain,
    frequency: 'Annual',
    sourceDataset: data.preferredSource,
    sourceCode: data.id,
    isDerived: false,
    aggregationMethod: 'latest',
    higherIsBetter: data.higherIsBetter ?? true,
    ...data,
  };
}

const STATIC_VIRTUAL_SPECS: Record<string, VirtualIndicatorSpec> = {
  INDEPENDENCE_YEAR: {
    id: 'INDEPENDENCE_YEAR',
    name: 'Independence Year & Proclamation',
    label: 'Independence Year',
    domain: 'History',
    definition: 'Year of official sovereign declaration of independence and self-determination.',
    unit: 'Year',
    unitType: 'number',
    preferredSource: 'Official State Archives / UN Treaty',
    higherIsBetter: false,
  },
  UN_MEMBER_DATE: {
    id: 'UN_MEMBER_DATE',
    name: 'UN Membership Admission Year',
    label: 'UN Admission Year',
    domain: 'History',
    definition: 'Year of formal accession and admission as a full United Nations member state.',
    unit: 'Year',
    unitType: 'number',
    preferredSource: 'United Nations General Assembly',
    higherIsBetter: false,
  },
  LAND_AREA: {
    id: 'LAND_AREA',
    name: 'Total Surface Land Area',
    label: 'Surface Land Area',
    domain: 'Geography',
    definition: 'Total land area of sovereign territory in square kilometers.',
    unit: 'km²',
    unitType: 'number',
    preferredSource: 'UN Statistics Division / FAO',
    higherIsBetter: true,
  },
  FOREST_COVER: {
    id: 'FOREST_COVER',
    name: 'Forest Canopy Cover (% of land area)',
    label: 'Forest Cover',
    domain: 'Climate & Environment',
    definition: 'Forest area as a percentage of total land surface.',
    unit: '% of land area',
    unitType: 'percentage',
    preferredSource: 'FAO / World Bank',
    higherIsBetter: true,
  },
  ARABLE_LAND: {
    id: 'ARABLE_LAND',
    name: 'Agricultural Land (% of land area)',
    label: 'Agricultural Land',
    domain: 'Climate & Environment',
    definition: 'Agricultural and arable land as percentage of land surface.',
    unit: '% of land area',
    unitType: 'percentage',
    preferredSource: 'FAO / World Bank',
    higherIsBetter: true,
  },
  OFFICIAL_LANGUAGES: {
    id: 'OFFICIAL_LANGUAGES',
    name: 'Official State Languages Count',
    label: 'Official Languages',
    domain: 'Languages',
    definition: 'Number of constitutionally recognized official state languages.',
    unit: 'Languages',
    unitType: 'number',
    preferredSource: 'National Constitution',
    higherIsBetter: true,
  },
  HERITAGE_SITES: {
    id: 'HERITAGE_SITES',
    name: 'UNESCO World Heritage Sites',
    label: 'World Heritage Sites',
    domain: 'Culture',
    definition: 'Total number of inscribed cultural and natural UNESCO World Heritage properties.',
    unit: 'Sites',
    unitType: 'number',
    preferredSource: 'UNESCO World Heritage Centre',
    higherIsBetter: true,
  },
  CLIMATE_VULNERABILITY: {
    id: 'CLIMATE_VULNERABILITY',
    name: 'Climatological Baseline Mean Temp (Proxy)',
    label: 'Mean Temp Proxy',
    domain: 'Climate & Environment',
    definition: 'Annual mean surface climatological temperature in Celsius. [Proxy Series: Surface climatology baseline.]',
    unit: '°C',
    unitType: 'number',
    preferredSource: 'WMO / CRU TS Climatology',
    higherIsBetter: false,
  },
};

export const DIRECT_THEMATIC_INDICATOR_MAP: Record<string, string> = {
  POPULATION: 'SP.POP.TOTL',
  MEDIAN_AGE: 'SP.POP.MEDN.AGE',
  LIFE_EXPECTANCY: 'SP.DYN.LE00.IN',
  HDI: 'UNDP.HDI.INDEX',
  LITERACY_RATE: 'SE.ADT.LITR.ZS',
  RENEWABLE_ENERGY_SHARE: 'EG.FEC.RNEW.ZS',
  CO2_EMISSIONS: 'EN.ATM.CO2E.PC',
  GDP_NOMINAL: 'NY.GDP.MKTP.CD',
  GDP_GROWTH: 'NY.GDP.MKTP.KD.ZG',
  INFLATION_RATE: 'FP.CPI.TOTL.ZG',
  EXTERNAL_DEBT: 'GC.DOD.TOTL.GD.ZS',
  INTERNET_PENETRATION: 'IT.NET.USER.ZS',
  MOBILE_SUBSCRIPTIONS: 'IT.CEL.SETS.P2',
  PEACE_INDEX: 'IEP.GPI.SCORE',
  FOREST_COVER: 'AG.LND.FRST.ZS',
  ARABLE_LAND: 'AG.LND.AGRI.ZS',
};

const CREATIVE_EXPORTS_FALLBACK: VirtualIndicatorSpec = {
  id: 'CREATIVE_EXPORTS',
  name: 'Tourism & Cultural Mobility (Proxy)',
  label: 'Cultural Mobility Proxy',
  domain: 'Culture',
  definition:
    'Intra-African merchandise and tourism exchange mobility share. [Proxy Series: Uses COMTRADE.INTRA.AFRICA.SHARE as cultural exchange mobility proxy.]',
  unit: '%',
  unitType: 'percentage',
  preferredSource: 'UN COMTRADE',
  higherIsBetter: true,
};

const staticVirtualCache = new Map<string, IndicatorDefinition>();

function getCachedStaticVirtual(id: string): IndicatorDefinition | undefined {
  const cached = staticVirtualCache.get(id);
  if (cached) return cached;
  const spec = STATIC_VIRTUAL_SPECS[id];
  if (!spec) return undefined;
  const built = createVirtualIndicator(spec);
  staticVirtualCache.set(id, built);
  return built;
}

/**
 * Resolves thematic pillar indicator aliases (including memoized virtual definitions)
 * against the store's primary indicator map.
 */
export function resolveThematicIndicatorAlias(
  id: string,
  lookupIndicator: (indicatorId: string) => IndicatorDefinition | undefined,
  proxyCache: Map<string, IndicatorDefinition>
): IndicatorDefinition | undefined {
  const normalizedKey = id === 'UN_MEMBER_YEAR' ? 'UN_MEMBER_DATE' : id;

  const directTarget = DIRECT_THEMATIC_INDICATOR_MAP[normalizedKey];
  if (directTarget) {
    const resolved = lookupIndicator(directTarget);
    if (resolved) return resolved;
  }

  if (normalizedKey === 'CREATIVE_EXPORTS') {
    const cachedProxy = proxyCache.get('CREATIVE_EXPORTS');
    if (cachedProxy) return cachedProxy;
    const base =
      lookupIndicator('ST.INT.ARVL') || lookupIndicator('COMTRADE.INTRA.AFRICA.SHARE');
    const result = base
      ? {
          ...base,
          id: 'CREATIVE_EXPORTS',
          name: 'Tourism & Cultural Mobility (Proxy)',
          label: 'Cultural Mobility Proxy',
          definition: `${base.definition} [Proxy Series: Uses ${base.id} as cultural exchange mobility proxy.]`,
        }
      : createVirtualIndicator(CREATIVE_EXPORTS_FALLBACK);
    proxyCache.set('CREATIVE_EXPORTS', result);
    return result;
  }

  if (normalizedKey === 'INNOVATION_INDEX') {
    const cachedProxy = proxyCache.get('INNOVATION_INDEX');
    if (cachedProxy) return cachedProxy;
    const base = lookupIndicator('EG.ELC.ACCS.ZS');
    if (!base) return undefined;
    const result: IndicatorDefinition = {
      ...base,
      id: 'INNOVATION_INDEX',
      name: 'Grid Electrification Readiness (Proxy)',
      label: 'Electrification Proxy',
      definition: `${base.definition} [Proxy Series: Uses national electricity access EG.ELC.ACCS.ZS as infrastructure readiness proxy.]`,
    };
    proxyCache.set('INNOVATION_INDEX', result);
    return result;
  }

  if (normalizedKey === 'CONFLICT_EVENTS') {
    const cachedProxy = proxyCache.get('CONFLICT_EVENTS');
    if (cachedProxy) return cachedProxy;
    const base = lookupIndicator('MO.IIAG.SCORE') || lookupIndicator('IEP.GPI.SCORE');
    if (!base) return undefined;
    const result: IndicatorDefinition = {
      ...base,
      id: 'CONFLICT_EVENTS',
      name: 'Institutional Governance & Stability (Proxy)',
      label: 'Governance Proxy',
      definition: `${base.definition} [Proxy Series: Uses ${base.id} as institutional stability context.]`,
    };
    proxyCache.set('CONFLICT_EVENTS', result);
    return result;
  }

  return getCachedStaticVirtual(normalizedKey);
}
