import React from 'react';
import { Globe2, ChevronRight, DollarSign, Sparkles, Compass, ShieldCheck } from 'lucide-react';
import { getRegionalSummaries, getIndicatorRankings } from '../../data/atlas-selectors';
import { ExplorationCard, ReferenceCard } from '../CardTaxonomy';
import { CountryFlag } from '../CountryFlag';
import { getRegionCalmClass } from '../../data/unGeoschemeColors';
import { formatPopulation, formatGDP, formatHDI } from '../../data/atlas-formatters';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';

export type OverviewSecondaryPerspective = 'pulse' | 'observatories' | 'provenance';

export interface OverviewPerspectivesTabsProps {
  activePerspective: OverviewSecondaryPerspective;
  extendedLoaded: boolean;
  obsRevision: number;
  topHdi: ReturnType<typeof getIndicatorRankings>;
  unescoPropertyCount: number;
  unescoTotalRegistryCount: number;
  heritageNationsCount: number;
  onSelectCountry: (entityId: string) => void;
  onNavigateTab: (tab: string) => void;
}

export const OverviewPerspectivesTabs: React.FC<OverviewPerspectivesTabsProps> = ({
  activePerspective,
  extendedLoaded,
  obsRevision,
  topHdi,
  unescoPropertyCount,
  unescoTotalRegistryCount,
  heritageNationsCount,
  onSelectCountry,
  onNavigateTab,
}) => {
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');

  const regionalSummaries = React.useMemo(
    () => getRegionalSummaries(),
    [extendedLoaded, obsRevision]
  );
  const topEconomies = React.useMemo(
    () => getIndicatorRankings('NY.GDP.MKTP.CD', 6),
    [extendedLoaded, obsRevision]
  );

  if (activePerspective === 'pulse') {
    return (
      <div
        id="overview-perspective-panel-pulse"
        role="tabpanel"
        aria-labelledby="overview-perspective-tab-pulse"
        className="density-section space-y-6"
      >
        <div className="density-grid grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: 5 UN Geoscheme Regional Summaries */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-100 flex items-center gap-2 font-display">
                  <Globe2 className="w-5 h-5 text-emerald-500" /> {tOr('overview.pulse_regions_title', '5 UN Geoscheme Regions')}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {tOr('overview.pulse_regions_sub', 'Aggregated regional macroeconomic and demographic benchmarks')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('regions')}
                className="text-xs text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <span>{tOr('overview.view_regional_blocs', 'View Regional Blocs')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="density-grid grid grid-cols-1 sm:grid-cols-2 gap-4">
              {regionalSummaries.map(reg => (
                <div
                  key={reg.region}
                  className={`density-card-sm rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-4 space-y-3 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all shadow-xs ${getRegionCalmClass(reg.region)}`}
                >
                  <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800/80 pb-2">
                    <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                      {tOr(`nav.${reg.region.toLowerCase().replace(/\s+/g, '_')}`, reg.region)}
                    </h4>
                    <span className="text-2xs font-mono font-semibold text-zinc-600 dark:text-zinc-400 tabular-nums">
                      {reg.countryCount} {tOr('overview.states_unit', 'States')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                    <div>
                      <span className="text-zinc-600 dark:text-zinc-400">{tOr('overview.kpi_population', 'Population')}</span>
                      <div className="font-mono font-bold text-zinc-800 dark:text-zinc-200">
                        {formatPopulation(reg.totalPopulation)}
                      </div>
                    </div>
                    <div>
                      <span className="text-zinc-600 dark:text-zinc-400">{tOr('overview.regional_gdp', 'Regional GDP')}</span>
                      <div className="font-mono font-bold text-cyan-700 dark:text-cyan-400">
                        {formatGDP(reg.totalGdp)}
                      </div>
                    </div>
                    <div>
                      <span className="text-zinc-600 dark:text-zinc-400">{tOr('overview.avg_growth', 'Avg Growth')}</span>
                      <div className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        {reg.averageGrowth !== null ? `${reg.averageGrowth >= 0 ? '+' : ''}${reg.averageGrowth}%` : '—'}
                      </div>
                    </div>
                    <div>
                      <span className="text-zinc-600 dark:text-zinc-400">{tOr('overview.weighted_hdi', 'Weighted HDI')}</span>
                      <div className="font-mono font-bold text-amber-700 dark:text-amber-400">
                        {formatHDI(reg.averageHdi)}
                      </div>
                    </div>
                  </div>

                  {reg.leadingEconomy && (
                    <div className="pt-2 border-t border-zinc-200/80 dark:border-zinc-800/50 flex items-center justify-between text-xs">
                      <span className="text-zinc-500">{tOr('overview.anchor_economy', 'Anchor Economy')}:</span>
                      <button
                        type="button"
                        onClick={() => onSelectCountry(reg.leadingEconomy!.id)}
                        className="flex items-center gap-1.5 font-semibold text-zinc-800 dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                      >
                        <CountryFlag entityId={reg.leadingEconomy.id} size="xs" />
                        <span>{reg.leadingEconomy.name}</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Top Economic & HDI Leaders */}
          <div className="lg:col-span-5 density-section space-y-6">
            {/* Top Economies Card */}
            <div className="density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-4 shadow-xs transition-colors bg-[var(--region-pan-african-calm)]">
              <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800/80 pb-3">
                <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-cyan-500" /> {tOr('overview.largest_economies', 'Largest African Economies (GDP)')}
                </h4>
                <span className="text-2xs font-mono text-zinc-500">{tOr('overview.nominal_2024', 'Nominal 2024')}</span>
              </div>

              <div className="space-y-1.5">
                {topEconomies.map((item, idx) => (
                  <button
                    type="button"
                    key={item.entity.id}
                    onClick={() => onSelectCountry(item.entity.id)}
                    className="density-row w-full text-left flex items-center justify-between p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-5 text-center font-mono text-xs font-bold text-zinc-600 dark:text-zinc-400 group-hover:text-cyan-600 dark:group-hover:text-cyan-400">
                        #{idx + 1}
                      </span>
                      <CountryFlag entityId={item.entity.id} size="sm" />
                      <div>
                        <div className="font-semibold text-xs text-zinc-800 dark:text-zinc-200 group-hover:text-zinc-950 dark:group-hover:text-zinc-100">
                          {item.entity.name}
                        </div>
                        <span className="text-3xs text-zinc-600 dark:text-zinc-400">
                          {tOr(`nav.${item.entity.region.toLowerCase().replace(/\s+/g, '_')}`, item.entity.region)}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-bold text-xs text-cyan-700 dark:text-cyan-300">
                        ${item.value.toFixed(1)}B
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Top HDI Leaders Card */}
            <div className="density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-4 shadow-xs transition-colors bg-[var(--region-pan-african-calm)]">
              <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800/80 pb-3">
                <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-500" /> {tOr('overview.highest_hdi', 'Highest Human Development (HDI)')}
                </h4>
                <span className="text-2xs font-mono text-zinc-600 dark:text-zinc-400">UNDP 2024</span>
              </div>

              <div className="space-y-1.5">
                {topHdi.map((item, idx) => (
                  <button
                    type="button"
                    key={item.entity.id}
                    onClick={() => onSelectCountry(item.entity.id)}
                    className="density-row w-full text-left flex items-center justify-between p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-5 text-center font-mono text-xs font-bold text-zinc-600 dark:text-zinc-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                        #{idx + 1}
                      </span>
                      <CountryFlag entityId={item.entity.id} size="sm" />
                      <div>
                        <div className="font-semibold text-xs text-zinc-800 dark:text-zinc-200 group-hover:text-zinc-950 dark:group-hover:text-zinc-100">
                          {item.entity.name}
                        </div>
                        <span className="text-3xs text-zinc-600 dark:text-zinc-400">
                          {tOr(`nav.${item.entity.region.toLowerCase().replace(/\s+/g, '_')}`, item.entity.region)}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-bold text-xs text-emerald-700 dark:text-emerald-300">
                        {formatHDI(item.value)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activePerspective === 'observatories') {
    return (
      <div
        id="overview-perspective-panel-observatories"
        role="tabpanel"
        aria-labelledby="overview-perspective-tab-observatories"
        className="cv-auto space-y-6"
      >
        <div>
          <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-100 flex items-center gap-2 font-display">
            <Compass className="w-5 h-5 text-emerald-500" /> {tOr('overview.obs_title', 'Curated Research Observatories & Monographs')}
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {e('overview.obs_sub')}
          </p>
        </div>

        <div className="density-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 tabular-nums">
          <ExplorationCard
            title={tOr('overview.obs_tast_title', 'Transatlantic Slave Trade GIS')}
            badge={tOr('overview.obs_tast_badge', '36,108 VOYAGES')}
            description={e('overview.obs_tast_desc')}
            actionPrompt={tOr('overview.obs_tast_cta', 'Launch Voyages Explorer')}
            onClick={() => onNavigateTab('slave-trade')}
            regionalAccent="#f59e0b"
          />

          <ExplorationCard
            title={tOr('overview.obs_tree_title', 'Sovereign Ethnic Tree of Life')}
            badge={tOr('overview.obs_tree_badge', '310 LINEAGES')}
            description={e('overview.obs_tree_desc')}
            actionPrompt={tOr('overview.obs_tree_cta', 'Launch Ethnic Tree')}
            onClick={() => onNavigateTab('ethnic-tree')}
            regionalAccent="#10b981"
          />

          <ExplorationCard
            title={tOr('overview.obs_mol_title', 'Molecular & Genetic Legacies')}
            badge={tOr('overview.obs_mol_badge', 'GENOMIC MONOGRAPH')}
            description={e('overview.obs_mol_desc')}
            actionPrompt={tOr('overview.obs_mol_cta', 'Open Monograph')}
            onClick={() => onNavigateTab('molecular-legacies')}
            regionalAccent="#6366f1"
          />

          <ExplorationCard
            title={tOr('overview.obs_inst_title', 'Pre-Colonial State Institutions')}
            badge={tOr('overview.obs_inst_badge', 'ECONOMETRIC STUDY')}
            description={e('overview.obs_inst_desc')}
            actionPrompt={tOr('overview.obs_inst_cta', 'Open Master Report')}
            onClick={() => onNavigateTab('african-development-foundations')}
            regionalAccent="#d97706"
          />

          <ExplorationCard
            title={tOr('overview.obs_lang_title', 'Linguistic Diversity Matrix')}
            badge={tOr('overview.obs_lang_badge', '2,000+ LANGUAGES')}
            description={e('overview.obs_lang_desc')}
            actionPrompt={tOr('overview.obs_lang_cta', 'Launch Linguistics Workspace')}
            onClick={() => onNavigateTab('languages')}
            regionalAccent="#06b6d4"
          />

          <ExplorationCard
            title={tOr('overview.obs_whc_title', 'UNESCO World Heritage Registry')}
            badge={unescoPropertyCount > 0 ? `${unescoPropertyCount} ${tOr('overview.obs_whc_props', 'PROPERTIES')}` : 'UNESCO WHC'}
            description={
              unescoPropertyCount > 0 && heritageNationsCount > 0
                ? e('overview.obs_whc_desc_tpl')
                    .replace('{nations}', String(heritageNationsCount))
                    .replace('{records}', String(unescoTotalRegistryCount))
                : e('overview.obs_whc_desc_fallback')
            }
            actionPrompt={tOr('overview.obs_whc_cta', 'Launch Heritage Explorer')}
            onClick={() => onNavigateTab('heritage')}
            regionalAccent="#ec4899"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      id="overview-perspective-panel-provenance"
      role="tabpanel"
      aria-labelledby="overview-perspective-tab-provenance"
      className="cv-auto space-y-6"
    >
      <div>
        <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-100 flex items-center gap-2 font-display">
          <ShieldCheck className="w-5 h-5 text-emerald-500" /> {tOr('overview.prov_title', 'Methodological Standards & Provenance Registry')}
        </h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {e('overview.prov_sub')}
        </p>
      </div>

      <div className="density-grid grid grid-cols-1 md:grid-cols-3 gap-4">
        <ReferenceCard
          sourceAgency="World Bank Group"
          indicatorCode="WDI.2024.REV3"
          methodologyNote={e('overview.prov_wb_note')}
          updateCadence={tOr('overview.prov_wb_cadence', 'Quarterly Sync')}
          license={tOr('overview.prov_wb_license', 'CC-BY 4.0 Open Access')}
          verifiedYear={2024}
          externalUrl="https://data.worldbank.org/"
        />

        <ReferenceCard
          sourceAgency="UN DESA Population Division"
          indicatorCode="WPP.2024.M49"
          methodologyNote={e('overview.prov_un_note')}
          updateCadence={tOr('overview.prov_un_cadence', 'Biennial Revision')}
          license={tOr('overview.prov_un_license', 'Public Domain (UN Open Data)')}
          verifiedYear={2024}
          externalUrl="https://population.un.org/wpp/"
        />

        <ReferenceCard
          sourceAgency="UNESCO World Heritage Centre"
          indicatorCode={unescoPropertyCount > 0 ? `WHC.STAT.${unescoPropertyCount}` : 'WHC.STAT.AFR'}
          methodologyNote={
            unescoPropertyCount > 0 && heritageNationsCount > 0
              ? e('overview.prov_whc_tpl')
                  .replace('{props}', String(unescoPropertyCount))
                  .replace('{nations}', String(heritageNationsCount))
                  .replace('{records}', String(unescoTotalRegistryCount))
              : e('overview.prov_whc_fallback')
          }
          updateCadence={tOr('overview.prov_whc_cadence', 'Annual Committee Session')}
          license={tOr('overview.prov_whc_license', 'Open UNESCO Metadata')}
          verifiedYear={2024}
          externalUrl="https://whc.unesco.org/en/list/"
        />
      </div>
    </div>
  );
};

export default OverviewPerspectivesTabs;
