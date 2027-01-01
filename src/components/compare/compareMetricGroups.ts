import { atlas } from '../../data/atlas-store';
import { getContinentalSummary } from '../../data/atlas-selectors';
import {
  getEntityGeographyMetadata,
  UN_M49_NUMERIC_CODES,
} from '../../data/svgGeographySystem';
import {
  formatPopulation,
  formatGDP,
  formatCurrency,
  formatPercentage,
  formatHDI,
  formatArea,
} from '../../data/atlas-formatters';
import { getCountryHistoricalDevelopmentDossier } from '../../data/countryHistoricalDevelopmentData';

export const PPP_PRICE_LEVEL_FACTORS: Record<string, number> = {
  EGY: 4.55, NGA: 5.40, ZAF: 2.38, DZA: 2.63, ETH: 2.48, MAR: 2.58,
  KEN: 2.95, AGO: 2.72, GHA: 3.08, TZA: 2.70, CIV: 2.45, COD: 2.20,
  UGA: 3.10, CMR: 2.35, TUN: 2.85, SEN: 2.60, ZWE: 2.15, ZMB: 2.80,
  MOZ: 2.65, MDG: 3.25, SDN: 3.80, MLI: 2.90, BFA: 3.05, BEN: 2.80,
  GIN: 2.95, TCD: 2.75, NER: 3.10, RWA: 3.00, MWI: 3.40, SOM: 2.90,
  BWA: 2.30, GAB: 1.85, MUS: 1.95, NAM: 2.10, GNQ: 1.75, MRT: 2.85,
  SWZ: 2.40, LSO: 2.60, TGO: 2.90, SLE: 3.35, LBR: 2.80, CPV: 2.10,
  BDI: 3.15, DJI: 1.90, ERI: 2.90, GMB: 3.20, GNB: 2.95, COM: 2.60,
  STP: 2.30, SYC: 1.65, SSD: 2.40, CAF: 2.70, COG: 2.10, LBY: 2.30,
};

export interface CompareMetricItem {
  label: string;
  indicatorId?: string;
  format: (id: string) => string;
  isLeader: (values: (number | null)[]) => number | null;
  getValue: (id: string) => number | null;
}

export interface CompareMetricGroup {
  id?: string;
  group: string;
  items: CompareMetricItem[];
}

export interface BuildCompareMetricGroupsParams {
  valuationMode: 'nominal' | 'ppp';
  normalizationScale: 'aggregate' | 'perCapita';
  tOr: (key: string, fallback: string) => string;
  d: (key: string) => string;
}

export function buildCompareMetricGroups({
  valuationMode,
  normalizationScale,
  tOr,
  d,
}: BuildCompareMetricGroupsParams): CompareMetricGroup[] {
  return [
    {
      group: tOr('compare.group_macro', 'Macroeconomic & Monetary Architecture'),
      items: [
        {
          label: valuationMode === 'ppp' ? tOr('compare.metric_gdp_ppp', "GDP (PPP Int'l $, 2024)") : tOr('compare.metric_gdp_nominal', 'Nominal GDP (USD, 2024)'),
          indicatorId: 'NY.GDP.MKTP.CD',
          format: (id: string) => {
            const nominal = atlas.getIndicatorValue(id, 'NY.GDP.MKTP.CD');
            if (nominal === null) return '—';
            if (valuationMode === 'ppp') {
              const factor = PPP_PRICE_LEVEL_FACTORS[id];
              if (factor === undefined) return `${formatGDP(nominal)} (${d('nominal_only')})`;
              return `${formatGDP(nominal * factor)} (PPP)`;
            }
            return formatGDP(nominal);
          },
          isLeader: (values) => {
            const nums = values.filter((v): v is number => v !== null && !Number.isNaN(v));
            return nums.length > 0 ? Math.max(...nums) : null;
          },
          getValue: (id: string) => {
            const nominal = atlas.getIndicatorValue(id, 'NY.GDP.MKTP.CD');
            if (nominal === null) return null;
            if (valuationMode === 'ppp') {
              const factor = PPP_PRICE_LEVEL_FACTORS[id];
              return factor !== undefined ? nominal * factor : null;
            }
            return nominal;
          },
        },
        {
          label: valuationMode === 'ppp' ? tOr('compare.metric_gdp_pc_ppp', "GDP per Capita (PPP Int'l $)") : tOr('compare.metric_gdp_pc_nominal', 'GDP per Capita (Nominal USD)'),
          indicatorId: 'NY.GDP.MKTP.CD',
          format: (id: string) => {
            const gdp = atlas.getIndicatorValue(id, 'NY.GDP.MKTP.CD');
            const pop = atlas.getIndicatorValue(id, 'SP.POP.TOTL');
            if (pop === null || gdp === null || pop <= 0 || gdp <= 0) return '—';
            if (valuationMode === 'ppp') {
              const factor = PPP_PRICE_LEVEL_FACTORS[id];
              if (factor === undefined) {
                const nominalPerCap = Math.round((gdp * 1e9) / (pop * 1e6));
                return `${formatCurrency(nominalPerCap)} (${d('nominal_only')})`;
              }
              const pppPerCap = Math.round((gdp * factor * 1e9) / (pop * 1e6));
              return `${formatCurrency(pppPerCap)} (PPP)`;
            }
            const perCap = Math.round((gdp * 1e9) / (pop * 1e6));
            return formatCurrency(perCap);
          },
          isLeader: (values) => {
            const nums = values.filter((v): v is number => v !== null && !Number.isNaN(v));
            return nums.length > 0 ? Math.max(...nums) : null;
          },
          getValue: (id: string) => {
            const gdp = atlas.getIndicatorValue(id, 'NY.GDP.MKTP.CD');
            const pop = atlas.getIndicatorValue(id, 'SP.POP.TOTL');
            if (pop === null || gdp === null || pop <= 0 || gdp <= 0) return null;
            if (valuationMode === 'ppp') {
              const factor = PPP_PRICE_LEVEL_FACTORS[id];
              if (factor === undefined) return null;
              return (gdp * factor * 1e9) / (pop * 1e6);
            }
            return (gdp * 1e9) / (pop * 1e6);
          },
        },
        {
          label: tOr('compare.metric_ppp_multiplier', 'Purchasing Power Multiplier (Derived — World Bank ICP 2021)'),
          format: (id: string) => {
            const factor = PPP_PRICE_LEVEL_FACTORS[id];
            return factor !== undefined ? `${factor.toFixed(2)}× ${d('local_pp')}` : '—';
          },
          isLeader: (values) => {
            const nums = values.filter((v): v is number => v !== null && !Number.isNaN(v));
            return nums.length > 0 ? Math.max(...nums) : null;
          },
          getValue: (id: string) => PPP_PRICE_LEVEL_FACTORS[id] ?? null,
        },
        {
          label: tOr('compare.metric_real_growth', 'Real GDP Growth Rate'),
          indicatorId: 'NY.GDP.MKTP.KD.ZG',
          format: (id: string) => formatPercentage(atlas.getIndicatorValue(id, 'NY.GDP.MKTP.KD.ZG')),
          isLeader: (values) => {
            const nums = values.filter((v): v is number => v !== null && !Number.isNaN(v));
            return nums.length > 0 ? Math.max(...nums) : null;
          },
          getValue: (id: string) => atlas.getIndicatorValue(id, 'NY.GDP.MKTP.KD.ZG'),
        },
        {
          label: tOr('compare.metric_inflation', 'Inflation Rate (CPI)'),
          indicatorId: 'FP.CPI.TOTL.ZG',
          format: (id: string) => formatPercentage(atlas.getIndicatorValue(id, 'FP.CPI.TOTL.ZG')),
          isLeader: (values) => {
            const nums = values.filter((v): v is number => v !== null && !Number.isNaN(v) && v >= 0);
            return nums.length > 0 ? Math.min(...nums) : null;
          },
          getValue: (id: string) => atlas.getIndicatorValue(id, 'FP.CPI.TOTL.ZG'),
        },
        {
          label: tOr('compare.metric_debt', 'Govt Debt to GDP %'),
          indicatorId: 'GC.DOD.TOTL.GD.ZS',
          format: (id: string) => formatPercentage(atlas.getIndicatorValue(id, 'GC.DOD.TOTL.GD.ZS')),
          isLeader: (values) => {
            const nums = values.filter((v): v is number => v !== null && !Number.isNaN(v) && v >= 0);
            return nums.length > 0 ? Math.min(...nums) : null;
          },
          getValue: (id: string) => atlas.getIndicatorValue(id, 'GC.DOD.TOTL.GD.ZS'),
        },
      ],
    },
    {
      group: tOr('compare.group_demographics', 'Demographics, Human Capital & Quality of Life'),
      items: [
        {
          label: normalizationScale === 'perCapita' ? tOr('compare.metric_pop_share', 'Population Share of Africa %') : tOr('compare.metric_pop_total', 'Total National Population'),
          indicatorId: 'SP.POP.TOTL',
          format: (id: string) => {
            const p = atlas.getIndicatorValue(id, 'SP.POP.TOTL');
            if (p === null) return '—';
            if (normalizationScale === 'perCapita') {
              const continentalTotal = getContinentalSummary().totalPopulationMillion || 1480;
              return `${((p / continentalTotal) * 100).toFixed(2)}% ${d('of_africa')}`;
            }
            return formatPopulation(p);
          },
          isLeader: (values) => {
            const nums = values.filter((v): v is number => v !== null && !Number.isNaN(v));
            return nums.length > 0 ? Math.max(...nums) : null;
          },
          getValue: (id: string) => atlas.getIndicatorValue(id, 'SP.POP.TOTL'),
        },
        {
          label: tOr('compare.metric_hdi', 'Human Development (HDI)'),
          indicatorId: 'UNDP.HDI.INDEX',
          format: (id: string) => formatHDI(atlas.getIndicatorValue(id, 'UNDP.HDI.INDEX')),
          isLeader: (values) => {
            const nums = values.filter((v): v is number => v !== null && !Number.isNaN(v));
            return nums.length > 0 ? Math.max(...nums) : null;
          },
          getValue: (id: string) => atlas.getIndicatorValue(id, 'UNDP.HDI.INDEX'),
        },
        {
          label: tOr('compare.metric_life_exp', 'Life Expectancy at Birth'),
          indicatorId: 'SP.DYN.LE00.IN',
          format: (id: string) => {
            const le = atlas.getIndicatorValue(id, 'SP.DYN.LE00.IN');
            return le !== null ? `${le.toFixed(1)} ${d('yrs')}` : '—';
          },
          isLeader: (values) => {
            const nums = values.filter((v): v is number => v !== null && !Number.isNaN(v));
            return nums.length > 0 ? Math.max(...nums) : null;
          },
          getValue: (id: string) => atlas.getIndicatorValue(id, 'SP.DYN.LE00.IN'),
        },
        {
          label: tOr('compare.metric_literacy', 'Adult Literacy Rate'),
          indicatorId: 'SE.ADT.LITR.ZS',
          format: (id: string) => formatPercentage(atlas.getIndicatorValue(id, 'SE.ADT.LITR.ZS')),
          isLeader: (values) => {
            const nums = values.filter((v): v is number => v !== null && !Number.isNaN(v));
            return nums.length > 0 ? Math.max(...nums) : null;
          },
          getValue: (id: string) => atlas.getIndicatorValue(id, 'SE.ADT.LITR.ZS'),
        },
        {
          label: tOr('compare.metric_urban', 'Urban Population Share'),
          indicatorId: 'SP.URB.TOTL.IN.ZS',
          format: (id: string) => formatPercentage(atlas.getIndicatorValue(id, 'SP.URB.TOTL.IN.ZS')),
          isLeader: (values) => {
            const nums = values.filter((v): v is number => v !== null && !Number.isNaN(v));
            return nums.length > 0 ? Math.max(...nums) : null;
          },
          getValue: (id: string) => atlas.getIndicatorValue(id, 'SP.URB.TOTL.IN.ZS'),
        },
        {
          label: tOr('compare.metric_co2', 'CO2 Emissions (Metric Tons / Person)'),
          indicatorId: 'EN.ATM.CO2E.PC',
          format: (id: string) => {
            const co2 = atlas.getIndicatorValue(id, 'EN.ATM.CO2E.PC');
            return co2 !== null ? `${co2.toFixed(2)} MT/capita` : d('unavailable');
          },
          isLeader: (values) => {
            const positive = values.filter((v): v is number => v !== null && !Number.isNaN(v) && v >= 0);
            return positive.length > 0 ? Math.min(...positive) : null;
          },
          getValue: (id: string) => atlas.getIndicatorValue(id, 'EN.ATM.CO2E.PC'),
        },
      ],
    },
    {
      group: tOr('compare.group_geography', 'Geography & Vector Morphology'),
      items: [
        {
          label: normalizationScale === 'perCapita' ? tOr('compare.metric_land_pc', 'Land Area per Inhabitant') : tOr('compare.metric_land_total', 'Total Land Area (km²)'),
          format: (id: string) => {
            const area = atlas.getEntity(id)?.landAreaKm2;
            const p = atlas.getIndicatorValue(id, 'SP.POP.TOTL');
            if (normalizationScale === 'perCapita') {
              if (!area || p === null || p <= 0) return '—';
              return `${((area / (p * 1e6)) * 1000).toFixed(2)} ${d('km2_per_1k')}`;
            }
            return formatArea(area);
          },
          isLeader: (values) => {
            const nums = values.filter((v): v is number => v !== null && !Number.isNaN(v));
            return nums.length > 0 ? Math.max(...nums) : null;
          },
          getValue: (id: string) => atlas.getEntity(id)?.landAreaKm2 ?? null,
        },
        {
          label: tOr('compare.metric_m49', 'UN M49 Numeric ID'),
          format: (id: string) => UN_M49_NUMERIC_CODES[id] || '—',
          isLeader: () => null,
          getValue: (id: string) => Number(UN_M49_NUMERIC_CODES[id]) || null,
        },
        {
          label: tOr('compare.metric_topology', 'Shape Topology'),
          format: (id: string) => getEntityGeographyMetadata(id)?.shapeType.toUpperCase() || d('continental'),
          isLeader: () => null,
          getValue: () => null,
        },
        {
          label: tOr('compare.metric_unesco', 'UNESCO Heritage Sites'),
          format: (id: string) => `${atlas.getHeritageSites(id).length} ${tOr('overview.sites_unit', 'Sites')}`,
          isLeader: (values) => {
            const nums = values.filter((v): v is number => v !== null && !Number.isNaN(v));
            return nums.length > 0 ? Math.max(...nums) : null;
          },
          getValue: (id: string) => atlas.getHeritageSites(id).length,
        },
        {
          label: tOr('compare.metric_elec', 'Electricity Access %'),
          indicatorId: 'EG.ELC.ACCS.ZS',
          format: (id: string) => formatPercentage(atlas.getIndicatorValue(id, 'EG.ELC.ACCS.ZS')),
          isLeader: (values) => {
            const nums = values.filter((v): v is number => v !== null && !Number.isNaN(v));
            return nums.length > 0 ? Math.max(...nums) : null;
          },
          getValue: (id: string) => atlas.getIndicatorValue(id, 'EG.ELC.ACCS.ZS'),
        },
        {
          label: tOr('compare.metric_renew', 'Renewable Energy Share %'),
          indicatorId: 'EG.FEC.RNEW.ZS',
          format: (id: string) => formatPercentage(atlas.getIndicatorValue(id, 'EG.FEC.RNEW.ZS')),
          isLeader: (values) => {
            const nums = values.filter((v): v is number => v !== null && !Number.isNaN(v));
            return nums.length > 0 ? Math.max(...nums) : null;
          },
          getValue: (id: string) => atlas.getIndicatorValue(id, 'EG.FEC.RNEW.ZS'),
        },
      ],
    },
    {
      id: 'heritage',
      group: tOr('compare.group_historical', 'Transatlantic & Historical Development Heritage'),
      items: [
        {
          label: tOr('compare.metric_tast_zone', 'Historical TAST Zone'),
          format: (id: string) => {
            const country = atlas.getEntity(id);
            const dossier = getCountryHistoricalDevelopmentDossier(country?.name || id);
            return dossier.historicalTastRegion;
          },
          isLeader: () => null,
          getValue: () => null,
        },
        {
          label: tOr('compare.metric_ports', 'Archival Embarkation Ports'),
          format: (id: string) => {
            const country = atlas.getEntity(id);
            const dossier = getCountryHistoricalDevelopmentDossier(country?.name || id);
            return dossier.portsOfEmbarkation.length > 0
              ? `${dossier.portsOfEmbarkation.length} ${tOr('compare.documented_ports', 'documented ports')}`
              : tOr('compare.none_inland', 'None (Interior/Inland)');
          },
          isLeader: (values) => {
            const nums = values.filter((v): v is number => v !== null && !Number.isNaN(v));
            return nums.length > 0 ? Math.max(...nums) : null;
          },
          getValue: (id: string) => {
            const country = atlas.getEntity(id);
            return getCountryHistoricalDevelopmentDossier(country?.name || id).portsOfEmbarkation.length;
          },
        },
        {
          label: tOr('compare.metric_extraction', 'Historical Extraction Scope'),
          format: (id: string) => {
            const country = atlas.getEntity(id);
            const dossier = getCountryHistoricalDevelopmentDossier(country?.name || id);
            return dossier.tastVolumeEstimate.length > 45
              ? `${dossier.tastVolumeEstimate.slice(0, 42)}...`
              : dossier.tastVolumeEstimate;
          },
          isLeader: () => null,
          getValue: () => null,
        },
        {
          label: tOr('compare.metric_colonial', 'Colonial Power & Mandate'),
          format: (id: string) => {
            const country = atlas.getEntity(id);
            const dossier = getCountryHistoricalDevelopmentDossier(country?.name || id);
            return dossier.colonialPower.split('(')[0].trim();
          },
          isLeader: () => null,
          getValue: () => null,
        },
      ],
    },
  ];
}
