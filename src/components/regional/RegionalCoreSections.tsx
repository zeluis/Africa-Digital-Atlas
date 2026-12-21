import React from 'react';
import {
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  DollarSign,
  TrendingUp,
  Building2,
  Sparkles,
  Users,
  MapPin,
  ChevronRight,
  Languages,
  Anchor,
  Trees,
} from 'lucide-react';
import type { AfricanRegion } from '../../data/types';
import type { RegionalWikiDossier } from '../../data/wikipediaRegionalAtlas';
import { ChartAccessibleTable } from '../common/ChartAccessibleTable';
import {
  AtlasChartTooltip,
  ATLAS_CHART_GRID_PROPS,
  ATLAS_CHART_AXIS_PROPS,
} from '../common/AtlasChartTooltip';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import { useTOr } from '../../i18n/LanguageContext';

const REGION_KEY_MAP: Record<AfricanRegion, string> = {
  'Northern Africa': 'nav.northern_africa',
  'Western Africa': 'nav.western_africa',
  'Central Africa': 'nav.central_africa',
  'Eastern Africa': 'nav.eastern_africa',
  'Southern Africa': 'nav.southern_africa',
};

export type RegionalCoreSectionId =
  | 'economy'
  | 'demographics'
  | 'politics'
  | 'languages'
  | 'tast'
  | 'climate';

export interface RegionalEconomyChartPoint {
  name: string;
  fullName: string;
  gdp: number;
  pop: number;
  gdpPerCapita: number;
}

export interface RegionalCoreSectionsProps {
  activeSection: RegionalCoreSectionId;
  selectedRegion: AfricanRegion;
  selectedRegionCalmClass: string;
  warmAccentColor: string;
  wikiDossier: RegionalWikiDossier;
  topEconomiesChartData: RegionalEconomyChartPoint[];
  prefersReducedMotion: boolean | null;
  onNavigateTab?: (tab: string) => void;
}

const BLOC_DEEP_LINK_MAP: Record<string, string> = {
  ECOWAS: 'ECOWAS',
  WAEMU: 'WAEMU',
  UEMOA: 'WAEMU',
  CEMAC: 'CEMAC',
  ECCAS: 'ECCAS',
  EAC: 'EAC',
  SADC: 'SADC',
  SACU: 'SACU',
  COMESA: 'COMESA',
  AMU: 'AMU',
  'CEN-SAD': 'CEN_SAD',
  CEN_SAD: 'CEN_SAD',
  IGAD: 'IGAD',
};

export const RegionalCoreSections: React.FC<RegionalCoreSectionsProps> = ({
  activeSection,
  selectedRegion,
  selectedRegionCalmClass,
  warmAccentColor,
  wikiDossier,
  topEconomiesChartData,
  prefersReducedMotion,
  onNavigateTab,
}) => {
  const tOr = useTOr();
  const localizedRegion = tOr(REGION_KEY_MAP[selectedRegion], selectedRegion);

  if (activeSection === 'economy') {
    return (
      <div className="space-y-6 animate-in fade-in duration-150">
        {/* GDP Bar Chart */}
        <div
          className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-8 space-y-4 shadow-sm transition-colors ${selectedRegionCalmClass}`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-4">
            <div>
              <h2 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-500" />
                {tOr('regional.top_economies_title', 'Top Regional Economies by Nominal GDP ($ Billions)')}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {tOr('regional.top_economies_sub', 'Comparative economic scale across leading member states in {region}').replace('{region}', localizedRegion)}
              </p>
            </div>
            <span className="text-xs font-mono text-zinc-500">{tOr('regional.source_imf_wb', 'Source: IMF WEO / World Bank')}</span>
          </div>

          <div className="h-72 min-h-[288px] w-full min-w-0 pt-2">
            <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={240}>
              <BarChart data={topEconomiesChartData} margin={{ top: 10, right: 10, left: -10, bottom: 25 }}>
                <CartesianGrid {...ATLAS_CHART_GRID_PROPS} vertical={false} />
                <XAxis
                  dataKey="name"
                  {...ATLAS_CHART_AXIS_PROPS}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                />
                <YAxis {...ATLAS_CHART_AXIS_PROPS} />
                <Tooltip
                  content={
                    <AtlasChartTooltip
                      valueFormatter={(val) => [`$${val} ${tOr('country.unit_billion', 'Billion')}`, tOr('explore.sort_gdp', 'GDP')]}
                    />
                  }
                />
                <Bar dataKey="gdp" fill={warmAccentColor} radius={[6, 6, 0, 0]} isAnimationActive={!prefersReducedMotion} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <ChartAccessibleTable
            caption={tOr('regional.econ_table_caption', '{region} top regional economies by nominal GDP in USD billions').replace('{region}', localizedRegion)}
            headers={[tOr('explore.col_country', 'Country'), tOr('country.col_nominal_gdp_short', 'Nominal GDP ($B)')]}
            rows={topEconomiesChartData.map((d) => [d.name, d.gdp])}
          />
        </div>

        {/* Economic Highlights & Commodities */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            className={`p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm space-y-3 transition-colors ${selectedRegionCalmClass}`}
          >
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4" />
              {tOr('regional.key_commodities', 'Key Commodities & Exports')}
            </div>
            <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
              {wikiDossier.economy.topCommodities.join(' · ')}
            </p>
          </div>

          <div
            className={`p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm space-y-3 transition-colors ${selectedRegionCalmClass}`}
          >
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
              <Building2 className="w-4 h-4" />
              {tOr('regional.primary_sectors', 'Primary Economic Sectors')}
            </div>
            <ul className="space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
              {wikiDossier.economy.keyEconomicSectors.map((sector, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
                  <span>{sector}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            className={`p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm space-y-3 transition-colors ${selectedRegionCalmClass}`}
          >
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              {tOr('regional.growth_outlook', 'Growth Outlook')}
            </div>
            <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
              {wikiDossier.economy.growthOutlook}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === 'demographics') {
    return (
      <div className="space-y-6 animate-in fade-in duration-150">
        {/* Population Bar Chart */}
        <div
          className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-8 space-y-4 shadow-sm transition-colors ${selectedRegionCalmClass}`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-4">
            <div>
              <h2 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-500" />
                {tOr('regional.pop_dist_title', 'Population Distribution Across Leading Member States (Millions)')}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {tOr('regional.pop_dist_sub', 'Demographic weighting across {region}').replace('{region}', localizedRegion)}
              </p>
            </div>
            <span className="text-xs font-mono text-zinc-500">{tOr('regional.source_un_desa', 'Source: UN DESA 2024')}</span>
          </div>

          <div className="h-72 min-h-[288px] w-full min-w-0 pt-2">
            <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={240}>
              <BarChart data={topEconomiesChartData} margin={{ top: 10, right: 10, left: -10, bottom: 25 }}>
                <CartesianGrid {...ATLAS_CHART_GRID_PROPS} vertical={false} />
                <XAxis
                  dataKey="name"
                  {...ATLAS_CHART_AXIS_PROPS}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                />
                <YAxis {...ATLAS_CHART_AXIS_PROPS} />
                <Tooltip
                  content={
                    <AtlasChartTooltip
                      valueFormatter={(val) => [`${val} ${tOr('country.unit_million', 'Million')}`, tOr('regional.population', 'Population')]}
                    />
                  }
                />
                <Bar dataKey="pop" fill="#10b981" radius={[6, 6, 0, 0]} isAnimationActive={!prefersReducedMotion} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <ChartAccessibleTable
            caption={tOr('regional.pop_table_caption', '{region} population distribution across leading member states').replace('{region}', localizedRegion)}
            headers={[tOr('explore.col_country', 'Country'), tOr('country.col_pop_millions', 'Population (Millions)')]}
            rows={topEconomiesChartData.map((d) => [d.name, d.pop])}
          />
        </div>

        {/* Demographic Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            className={`p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm space-y-2 transition-colors ${selectedRegionCalmClass}`}
          >
            <span className="text-zinc-500 block text-2xs font-mono uppercase font-bold">{tOr('regional.urbanization_rate', 'Urbanization Rate')}</span>
            <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400">
              {wikiDossier.demographics.urbanizationRate}
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              {tOr('regional.urbanization_desc', 'Proportion of population residing in municipal agglomerations.')}
            </p>
          </div>

          <div
            className={`p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm space-y-2 transition-colors ${selectedRegionCalmClass}`}
          >
            <span className="text-zinc-500 block text-2xs font-mono uppercase font-bold">{tOr('regional.median_age', 'Median Age')}</span>
            <div className="text-3xl font-black text-amber-600 dark:text-amber-400">
              {wikiDossier.demographics.medianAgeYears} {tOr('country.years_unit', 'Years')}
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              {tOr('regional.median_age_desc', 'Continental youth demographic dividend indicator.')}
            </p>
          </div>

          <div
            className={`p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm space-y-2 transition-colors ${selectedRegionCalmClass}`}
          >
            <span className="text-zinc-500 block text-2xs font-mono uppercase font-bold">{tOr('country.life_expectancy', 'Life Expectancy')}</span>
            <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
              {wikiDossier.demographics.lifeExpectancyAvg} {tOr('country.years_unit', 'Years')}
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              {tOr('regional.life_expectancy_desc', 'Average life expectancy at birth across member states.')}
            </p>
          </div>
        </div>

        {/* Trajectory Note */}
        <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
          <strong className="text-zinc-900 dark:text-zinc-100 font-bold block mb-1">{tOr('regional.demo_trajectory', 'Demographic Trajectory:')}</strong>
          {wikiDossier.demographics.demographicTrajectory}
        </div>
      </div>
    );
  }

  if (activeSection === 'politics') {
    return (
      <div className="space-y-6 animate-in fade-in duration-150">
        <div
          className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-8 space-y-5 shadow-sm transition-colors ${selectedRegionCalmClass}`}
        >
          <div className="border-b border-zinc-200/60 dark:border-zinc-800/60 pb-4">
            <h2 className="font-extrabold text-lg text-zinc-900 dark:text-zinc-100 font-display">
              {tOr('regional.recs_title', 'Regional Economic Communities (RECs) & Treaty Frameworks')}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {tOr('regional.recs_sub', 'Official integration bodies and regional security architectures recognized by the African Union')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {wikiDossier.politics.primaryRecs.map((rec) => {
              const blocRouteId = BLOC_DEEP_LINK_MAP[rec.acronym.toUpperCase()];
              return (
                <div
                  key={rec.acronym}
                  className="p-5 rounded-2xl bg-white/70 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-base font-mono text-emerald-600 dark:text-emerald-400">
                        {rec.acronym}
                      </span>
                      <span className="text-2xs font-mono text-zinc-500 dark:text-zinc-400">
                        {tOr('regional.est_prefix', 'Est.')} {rec.treatyYear}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                      {rec.fullName}
                    </div>
                    <div className="text-2xs text-zinc-500 font-mono flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 text-zinc-400" />
                      <span>{tOr('regional.hq_prefix', 'HQ:')} {rec.headquarters}</span>
                    </div>
                  </div>
                  {blocRouteId && (
                    <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-800/60">
                      <button
                        type="button"
                        onClick={() =>
                          navigateToAtlasRoute(`blocs?bloc=${encodeURIComponent(blocRouteId)}`, onNavigateTab)
                        }
                        className="inline-flex items-center gap-1 text-2xs font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                      >
                        <span>{tOr('regional.inspect_bloc_cta', 'Inspect {acronym} Bloc Dossier').replace('{acronym}', rec.acronym)}</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Institutional Hubs & Governance */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="space-y-2">
              <span className="text-xs font-mono font-bold uppercase text-zinc-500">{tOr('regional.inst_hubs', 'Major Institutional Hubs')}</span>
              <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200 leading-relaxed">
                {wikiDossier.politics.institutionalHubs.join(' · ')}
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-mono font-bold uppercase text-zinc-500">{tOr('regional.gov_profile', 'Governance Profile')}</span>
              <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {wikiDossier.politics.governanceProfile}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === 'languages') {
    return (
      <div className="space-y-6 animate-in fade-in duration-150">
        <div
          className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-8 space-y-6 shadow-sm transition-colors ${selectedRegionCalmClass}`}
        >
          <div className="border-b border-zinc-200/60 dark:border-zinc-800/60 pb-4">
            <h2 className="font-extrabold text-lg text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
              <Languages className="w-5 h-5 text-emerald-500" />
              {tOr('regional.lang_title', 'Linguistic Geography, Major Phyla & Indigenous Scripts')}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {tOr('regional.lang_sub', 'Polyglot traditions, continental language families, and ancestral orthographies')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Language Phyla */}
            <div className="p-5 rounded-2xl bg-white/70 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-3">
              <div className="text-xs font-mono font-bold uppercase text-indigo-600 dark:text-indigo-400">
                {tOr('regional.primary_phyla', 'Primary Language Phyla')}
              </div>
              <ul className="space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                {wikiDossier.languages.majorPhyla.map((phylum, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                    <span>{phylum}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Vehicular Languages */}
            <div className="p-5 rounded-2xl bg-white/70 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-3">
              <div className="text-xs font-mono font-bold uppercase text-emerald-600 dark:text-emerald-400">
                {tOr('regional.vehicular_langs', 'Major Vehicular & Trade Languages')}
              </div>
              <p className="text-xs text-zinc-800 dark:text-zinc-200 leading-relaxed">
                {wikiDossier.languages.vehicularLanguages.join(' · ')}
              </p>
            </div>

            {/* Indigenous Scripts */}
            <div className="p-5 rounded-2xl bg-white/70 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-3">
              <div className="text-xs font-mono font-bold uppercase text-amber-600 dark:text-amber-400">
                {tOr('regional.indigenous_scripts', 'Indigenous Scripts & Orthographies')}
              </div>
              <ul className="space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                {wikiDossier.languages.indigenousScripts.map((script, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                    <span>{script}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Polyglot Description & Cross-View Bridges */}
          <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <strong className="text-emerald-700 dark:text-emerald-300 font-bold block mb-1">{tOr('regional.polyglot_culture', 'Polyglot Culture:')}</strong>
              {wikiDossier.languages.polyglotDescription}
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigateToAtlasRoute('languages', onNavigateTab)}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 font-semibold hover:bg-emerald-100/60 dark:hover:bg-emerald-950/60 transition-colors cursor-pointer"
              >
                {tOr('regional.language_atlas_cta', 'Language Atlas →')}
              </button>
              <button
                type="button"
                onClick={() => navigateToAtlasRoute('ethnic-tree', onNavigateTab)}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-indigo-300 dark:border-indigo-700 text-indigo-800 dark:text-indigo-300 font-semibold hover:bg-indigo-100/60 dark:hover:bg-indigo-950/60 transition-colors cursor-pointer"
              >
                {tOr('regional.ethnic_tree_cta', 'Ethnic Tree →')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === 'tast') {
    return (
      <div className="space-y-6 animate-in fade-in duration-150">
        <div
          className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-8 space-y-6 shadow-sm transition-colors ${selectedRegionCalmClass}`}
        >
          <div className="border-b border-zinc-200/60 dark:border-zinc-800/60 pb-4">
            <span className="text-2xs font-mono font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              {tOr('regional.tast_eyebrow', 'Historical Legacies & Voyages Archive')}
            </span>
            <h2 className="font-extrabold text-xl text-zinc-900 dark:text-zinc-100 font-display mt-1 flex items-center gap-2">
              <Anchor className="w-5 h-5 text-rose-500" />
              {tOr('regional.tast_title', 'Transatlantic Slave Trade (TAST) Regional Association')}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {tOr('regional.tast_sub', 'Historical embarkation zones, documented voyages records, departure ports, and diasporic connections')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-white/70 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-2">
              <span className="text-zinc-500 block text-2xs font-mono uppercase font-bold">{tOr('regional.embark_zones', 'Historical Embarkation Zones')}</span>
              <div className="space-y-1">
                {wikiDossier.tastAssociation.embarkationZones.map((zone, idx) => (
                  <div key={idx} className="text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    <span>{zone}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white/70 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-2">
              <span className="text-zinc-500 block text-2xs font-mono uppercase font-bold">{tOr('regional.captives_embarked', 'Documented Captives Embarked')}</span>
              <div className="text-2xl font-black text-rose-600 dark:text-rose-400">
                {wikiDossier.tastAssociation.estimatedCaptivesEmbarked}
              </div>
              <p className="text-2xs text-zinc-500">
                {tOr('regional.tast_source_note', 'From the Transatlantic Slave Trade Database (Voyages 1514–1866).')}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white/70 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-2">
              <span className="text-zinc-500 block text-2xs font-mono uppercase font-bold">{tOr('regional.historic_ports', 'Primary Historic Ports')}</span>
              <p className="text-xs font-mono text-zinc-800 dark:text-zinc-200 leading-relaxed">
                {wikiDossier.tastAssociation.primaryHistoricPorts.join(' · ')}
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white/70 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-2 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
            <strong className="text-zinc-900 dark:text-zinc-100 font-bold block">{tOr('regional.tast_analysis', 'Historical Analysis & Archival Context:')}</strong>
            <p>{wikiDossier.tastAssociation.voyagesHistoricalNotes}</p>
          </div>

          <div>
            <span className="text-xs font-mono font-bold uppercase text-zinc-500 block mb-1.5">{tOr('regional.diasporic_dest', 'Major Diasporic Destinations')}</span>
            <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
              {wikiDossier.tastAssociation.diasporicDestinations.join(' · ')}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <div
        className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-8 space-y-6 shadow-sm transition-colors ${selectedRegionCalmClass}`}
      >
        <div className="border-b border-zinc-200/60 dark:border-zinc-800/60 pb-4">
          <h2 className="font-extrabold text-lg text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
            <Trees className="w-5 h-5 text-emerald-500" />
            {tOr('regional.eco_title', 'Ecological Biomes, River Basins & Climate Systems')}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            {tOr('regional.eco_sub', 'Physical geography, major water courses, and biodiversity corridors')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Major Rivers */}
          <div className="p-5 rounded-2xl bg-white/70 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-3">
            <div className="text-xs font-mono font-bold uppercase text-cyan-600 dark:text-cyan-400">
              {tOr('regional.major_rivers', 'Major River Basins & Waterways')}
            </div>
            <ul className="space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
              {wikiDossier.geography.majorRivers.map((riv, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
                  <span>{riv}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Major Biomes */}
          <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
            <div className="text-xs font-mono font-bold uppercase text-emerald-600 dark:text-emerald-400">
              {tOr('regional.eco_biomes', 'Ecological Biomes')}
            </div>
            <ul className="space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
              {wikiDossier.geography.majorBiomes.map((bio, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>{bio}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Climate Types */}
          <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
            <div className="text-xs font-mono font-bold uppercase text-amber-600 dark:text-amber-400">
              {tOr('regional.climate_class', 'Climate Classifications')}
            </div>
            <ul className="space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
              {wikiDossier.geography.climateTypes.map((clim, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span>{clim}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
          <strong className="text-zinc-900 dark:text-zinc-100 font-bold block mb-1">{tOr('regional.eco_highlights', 'Ecological Highlights:')}</strong>
          {wikiDossier.geography.ecologicalHighlights}
        </div>
      </div>
    </div>
  );
};

export default RegionalCoreSections;
