import React from 'react';
import { m } from 'motion/react';
import { SPRING_TACTILE } from '../../utils/motion';
import { atlas } from '../../data/atlas-store';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../../hooks/useAtlasExtendedLoaded';
import type { AtlasEntity } from '../../data/types';
import { getContinentalSummary } from '../../data/atlas-selectors';
import {
  getEntityGeographyMetadata,
  UN_M49_NUMERIC_CODES,
  useM49EntitiesLoaded,
} from '../../data/svgGeographySystem';
import {
  formatPopulation,
  formatGDP,
  formatCurrency,
  formatPercentage,
  formatHDI,
  formatArea,
} from '../../data/atlas-formatters';
import {
  getCountryHistoricalDevelopmentDossier,
  useCountryHistoricalLoaded,
} from '../../data/countryHistoricalDevelopmentData';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';
import { CountryFlag } from '../CountryFlag';
import {
  DollarSign,
  RefreshCw,
  X,
  FileText,
  ArrowRight,
  Check,
  Anchor,
  Network,
  Compass,
} from 'lucide-react';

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

export interface CompareMetricMatrixProps {
  countries: AtlasEntity[];
  selectedIds: string[];
  valuationMode: 'nominal' | 'ppp';
  onValuationModeChange: (mode: 'nominal' | 'ppp') => void;
  normalizationScale: 'aggregate' | 'perCapita';
  onNormalizationScaleChange: (scale: 'aggregate' | 'perCapita') => void;
  reducedMotion: boolean | null;
  onOpenSwap: (index: number) => void;
  onRemoveCountry: (id: string) => void;
  onOpenFactsheet: (countryId: string) => void;
  onSelectCountry: (entityId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

export const CompareMetricMatrix: React.FC<CompareMetricMatrixProps> = ({
  countries,
  selectedIds,
  valuationMode,
  onValuationModeChange,
  normalizationScale,
  onNormalizationScaleChange,
  reducedMotion,
  onOpenSwap,
  onRemoveCountry,
  onOpenFactsheet,
  onSelectCountry,
  onNavigateTab,
}) => {
  useAtlasExtendedLoaded();
  useAtlasObservationRevision();
  useM49EntitiesLoaded();
  useCountryHistoricalLoaded();
  const tOr = useTOr();
  const _ir = useLocaleNamespace('indicators');
  const d = (k: string) => _ir(`compare_mat.${k}`);

  const motionTransition = reducedMotion ? { duration: 0 } : SPRING_TACTILE;

  const metricGroups: Array<{
    id?: string;
    group: string;
    items: Array<{
      label: string;
      indicatorId?: string;
      format: (id: string) => string;
      isLeader: (values: (number | null)[]) => number | null;
      getValue: (id: string) => number | null;
    }>;
  }> = [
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

  return (
    <>
      {/* Interactive Switchers Row: Valuation (Nominal vs PPP) and Scale (Aggregate vs Per-Capita) */}
      <div className="density-card-sm flex flex-wrap items-center justify-between gap-3 p-4 bg-white dark:bg-zinc-900/90 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
        {/* Valuation Switcher */}
        <div className="flex flex-wrap items-center gap-2 max-w-full">
          <span className="text-xs font-mono font-bold text-zinc-500 uppercase flex items-center gap-1 shrink-0">
            <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
            {tOr('compare.currency_valuation', 'Currency & Valuation:')}
          </span>
          <div className="relative flex rounded-xl bg-zinc-100 dark:bg-zinc-800 p-1 border border-zinc-200 dark:border-zinc-700 overflow-x-auto scroll-shadow-x no-scrollbar max-w-full">
            <button
              type="button"
              onClick={() => onValuationModeChange('nominal')}
              className={`relative px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer select-none ${
                valuationMode === 'nominal'
                  ? 'text-emerald-700 dark:text-emerald-400 font-bold shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
              }`}
            >
              {valuationMode === 'nominal' && (
                <m.div
                  layoutId="compareValuationMode"
                  className="absolute inset-0 rounded-lg bg-white dark:bg-zinc-950 shadow-xs"
                  transition={motionTransition}
                />
              )}
              <span className="relative z-10">{tOr('compare.nominal_usd', 'Nominal USD ($)')}</span>
            </button>
            <button
              type="button"
              onClick={() => onValuationModeChange('ppp')}
              className={`relative px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer select-none ${
                valuationMode === 'ppp'
                  ? 'text-purple-700 dark:text-purple-300 font-bold shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-purple-600'
              }`}
            >
              {valuationMode === 'ppp' && (
                <m.div
                  layoutId="compareValuationMode"
                  className="absolute inset-0 rounded-lg bg-white dark:bg-zinc-950 shadow-xs"
                  transition={motionTransition}
                />
              )}
              <span className="relative z-10">{tOr('compare.ppp_intl', "PPP Int'l $ (World Bank ICP)")}</span>
            </button>
          </div>
        </div>

        {/* Normalization Scale Switcher */}
        <div className="flex flex-wrap items-center gap-2 max-w-full">
          <span className="text-xs font-mono font-bold text-zinc-500 uppercase shrink-0">{tOr('compare.agg_scale', 'Aggregation Scale:')}</span>
          <div className="relative flex rounded-xl bg-zinc-100 dark:bg-zinc-800 p-1 border border-zinc-200 dark:border-zinc-700 overflow-x-auto scroll-shadow-x no-scrollbar max-w-full">
            <button
              type="button"
              onClick={() => onNormalizationScaleChange('aggregate')}
              className={`relative px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer select-none ${
                normalizationScale === 'aggregate'
                  ? 'text-emerald-700 dark:text-emerald-400 font-bold shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
              }`}
            >
              {normalizationScale === 'aggregate' && (
                <m.div
                  layoutId="compareNormalizationScale"
                  className="absolute inset-0 rounded-lg bg-white dark:bg-zinc-950 shadow-xs"
                  transition={motionTransition}
                />
              )}
              <span className="relative z-10">{tOr('compare.national_aggregate', 'National Aggregate')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNormalizationScaleChange('perCapita')}
              className={`relative px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer select-none ${
                normalizationScale === 'perCapita'
                  ? 'text-emerald-700 dark:text-emerald-400 font-bold shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
              }`}
            >
              {normalizationScale === 'perCapita' && (
                <m.div
                  layoutId="compareNormalizationScale"
                  className="absolute inset-0 rounded-lg bg-white dark:bg-zinc-950 shadow-xs"
                  transition={motionTransition}
                />
              )}
              <span className="relative z-10">{tOr('compare.per_capita_norm', 'Per-Capita Normalized')}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Context Explanation Banner */}
        <div className="w-full pt-2 border-t border-zinc-100 dark:border-zinc-800 text-2xs font-mono flex items-center justify-between gap-2 text-zinc-500 dark:text-zinc-400">
          <span>
            {valuationMode === 'ppp'
              ? tOr('compare.ppp_explain', 'Derived (World Bank ICP 2021): Macro values adjusted via 2021/2024 price level parity multipliers to reflect real domestic consumer & capital purchasing volume.')
              : tOr('compare.nominal_explain', 'Nominal USD Mode: Values converted using official market exchange rates.')}
          </span>
          <span className="hidden md:inline text-3xs text-zinc-600 dark:text-zinc-400 shrink-0">
            {normalizationScale === 'perCapita' ? tOr('compare.scale_pc_explain', 'Normalized per capita / per 1k residents') : tOr('compare.scale_agg_explain', 'Absolute national totals')}
          </span>
        </div>
      </div>

      {/* Comparison Grid Matrix Table */}
      <div className="cv-auto rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-md overflow-hidden transition-colors bg-[var(--region-pan-african-calm)]">
        <div className="overflow-x-auto scroll-shadow-x">
          <div className="min-w-[640px]">
            {/* Table Header with Country Dossiers */}
            <div
              className={`grid border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 ${
                countries.length <= 2
                  ? 'grid-cols-[minmax(150px,220px)_repeat(2,minmax(135px,1fr))]'
                  : countries.length === 3
                    ? 'grid-cols-[minmax(150px,220px)_repeat(3,minmax(135px,1fr))]'
                    : 'grid-cols-[minmax(150px,220px)_repeat(4,minmax(135px,1fr))]'
              }`}
            >
              <div className="density-matrix-cell sticky start-0 z-10 bg-zinc-50 dark:bg-zinc-950 p-3.5 sm:p-4 md:p-6 flex items-end font-bold text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider border-e border-zinc-200/80 dark:border-zinc-800">
                {tOr('compare.indicators_metrics', 'Indicators & Metrics')}
              </div>

              {countries.map((country, idx) => (
                <div
                  key={country.id}
                  className="density-matrix-cell p-3.5 sm:p-4 md:p-6 border-s border-zinc-200 dark:border-zinc-800 flex flex-col justify-between relative group"
                >
                  <div className="absolute top-2.5 end-2.5 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onOpenSwap(idx)}
                      className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-full bg-zinc-200/80 dark:bg-zinc-900 text-zinc-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 transition-colors cursor-pointer"
                      title={d('swap_title').replace('{name}', country.name)}
                      aria-label={d('swap_aria').replace('{name}', country.name)}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                    {selectedIds.length > 2 && (
                      <button
                        type="button"
                        onClick={() => onRemoveCountry(country.id)}
                        className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-full bg-zinc-200/80 dark:bg-zinc-900 text-zinc-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                        title={d('remove_aria').replace('{name}', country.name)}
                        aria-label={d('remove_aria').replace('{name}', country.name)}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-2 pe-14 sm:pe-0">
                    <CountryFlag entityId={country.id} size="lg" />
                    <div>
                      <h2 className="font-extrabold text-sm sm:text-base md:text-lg text-zinc-900 dark:text-zinc-100 font-display">
                        {country.name}
                      </h2>
                      <div className="flex items-center gap-1.5 text-2xs sm:text-xs text-zinc-500 font-mono mt-0.5">
                        <span className="truncate">{country.region}</span>
                        <span>·</span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">{country.id}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-1 flex-wrap">
                    <button
                      type="button"
                      onClick={() => onOpenFactsheet(country.id)}
                      className="inline-flex items-center gap-1 text-2xs font-bold font-mono text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
                      title={tOr('compare.factsheet_title', 'Open printable 1-page executive factsheet brief')}
                    >
                      <FileText className="w-3 h-3" /> {tOr('compare.one_page_brief', '1-Page Brief')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectCountry(country.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {tOr('compare.full_dossier', 'Full Dossier')} <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Indicator Groups */}
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {metricGroups.map((group) => (
                <div key={group.group}>
                  <div className="density-row bg-zinc-100 dark:bg-zinc-950/80 px-4 md:px-6 py-2.5 font-bold text-xs text-emerald-800 dark:text-emerald-400 uppercase tracking-wider font-mono flex flex-wrap items-center justify-between gap-2">
                    <span>{group.group}</span>
                    {group.id === 'heritage' && (
                      <div className="flex flex-wrap items-center gap-2 text-3xs normal-case tracking-normal">
                        <button
                          type="button"
                          onClick={() => navigateToAtlasRoute('slave-trade?subtab=ports', onNavigateTab)}
                          className="inline-flex items-center gap-1 text-amber-800 dark:text-amber-300 hover:underline cursor-pointer"
                        >
                          <Anchor className="w-3 h-3" />
                          <span>{tOr('compare.link_ports', 'Slave Trade Ports ↗')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateToAtlasRoute('ethnic-tree', onNavigateTab)}
                          className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
                        >
                          <Network className="w-3 h-3" />
                          <span>{tOr('compare.link_ethnic_tree', 'Ethnic Tree ↗')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateToAtlasRoute('archival-cartography?tab=kingdoms', onNavigateTab)}
                          className="inline-flex items-center gap-1 text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer"
                        >
                          <Compass className="w-3 h-3" />
                          <span>{tOr('compare.link_cartography', 'Archival Cartography ↗')}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800/40">
                    {group.items.map((item) => {
                      const values = countries.map((c) => item.getValue(c.id));
                      const leaderVal = item.isLeader(values);

                      return (
                        <div
                          key={item.label}
                          className={`grid hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors ${
                            countries.length <= 2
                              ? 'grid-cols-[minmax(150px,220px)_repeat(2,minmax(135px,1fr))]'
                              : countries.length === 3
                                ? 'grid-cols-[minmax(150px,220px)_repeat(3,minmax(135px,1fr))]'
                                : 'grid-cols-[minmax(150px,220px)_repeat(4,minmax(135px,1fr))]'
                          }`}
                        >
                          <div className="density-matrix-cell sticky start-0 z-10 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xs p-3 sm:p-3.5 md:px-6 md:py-4 text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center border-e border-zinc-200/80 dark:border-zinc-800">
                            {item.label}
                          </div>

                          {countries.map((country) => {
                            const val = item.getValue(country.id);
                            const nonNullCount = values.filter((v) => v !== null && !Number.isNaN(v)).length;
                            const isLeading = nonNullCount > 1 && leaderVal !== null && val !== null && val === leaderVal;
                            const obsStatus = item.indicatorId
                              ? atlas.getLatestObservation(country.id, item.indicatorId)?.status
                              : undefined;

                            return (
                              <div
                                key={country.id}
                                className={`density-matrix-cell p-3 sm:p-3.5 md:px-6 md:py-4 border-s border-zinc-200 dark:border-zinc-800 font-mono tabular-nums text-xs md:text-sm flex items-center justify-between gap-1.5 ${
                                  isLeading
                                    ? 'font-bold text-emerald-800 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                                    : 'text-zinc-800 dark:text-zinc-200'
                                }`}
                              >
                                <div>
                                  <span>{item.format(country.id)}</span>
                                  {obsStatus && obsStatus !== 'observed' && (
                                    <span className="block text-3xs font-mono font-normal text-zinc-500 dark:text-zinc-400 mt-0.5 capitalize">
                                      · {obsStatus}
                                    </span>
                                  )}
                                </div>
                                {isLeading && (
                                  <span className="text-3xs font-mono font-bold text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-0.5 shrink-0">
                                    <Check className="w-3 h-3" /> {tOr('compare.high_badge', 'High')}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CompareMetricMatrix;
