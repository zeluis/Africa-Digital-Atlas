import React, { useState } from 'react';
import { AfricanRegion, RegionalBloc } from '../../data/types';
import { RegionSummary, BlocSummary } from '../../data/atlas-selectors';
import { getRegionTonalPalette, resolveRegionCalmSurfaceClass } from '../../data/unGeoschemeColors';
import { UN_M49_REGIONS } from '../../data/svgGeographySystem';
import { formatGDP, formatPopulation, formatHDI } from '../../data/atlas-formatters';
import { CountryFlag } from '../CountryFlag';
import { OrganizationLogo } from '../OrganizationLogo';
import { AtlasTabList } from '../common/AtlasTabList';
import { ChartAccessibleTable } from '../common/ChartAccessibleTable';
import { AtlasChartTooltip } from '../common/AtlasChartTooltip';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { Globe2, DollarSign, Users } from 'lucide-react';
import { useTOr } from '../../i18n/LanguageContext';

const REGION_KEY_MAP: Record<AfricanRegion, string> = {
  'Northern Africa': 'nav.northern_africa',
  'Western Africa': 'nav.western_africa',
  'Central Africa': 'nav.central_africa',
  'Eastern Africa': 'nav.eastern_africa',
  'Southern Africa': 'nav.southern_africa',
};

export interface RegionalMatrixSectionProps {
  regionalSummaries: RegionSummary[];
  blocSummaries: BlocSummary[];
  panAfricanCalmBg: string;
  prefersReducedMotion: boolean | null;
  onSelectRegion: (region: AfricanRegion) => void;
  onSelectCountry: (entityId: string) => void;
}

export const RegionalMatrixSection: React.FC<RegionalMatrixSectionProps> = ({
  regionalSummaries,
  blocSummaries,
  panAfricanCalmBg,
  prefersReducedMotion,
  onSelectRegion,
  onSelectCountry,
}) => {
  const tOr = useTOr();
  const [selectedBloc, setSelectedBloc] = useState<RegionalBloc>('ECOWAS');
  const [matrixSubTab, setMatrixSubTab] = useState<'regions' | 'blocs'>('regions');
  const panAfricanCalmClass = resolveRegionCalmSurfaceClass(panAfricanCalmBg);

  const currentBlocSummary = blocSummaries.find(b => b.bloc === selectedBloc) || blocSummaries[0];

  const gdpPieData = regionalSummaries.map(r => {
    const locRegion = tOr(REGION_KEY_MAP[r.region], r.region);
    return {
      name: locRegion.replace(/\s*Africa$/i, ''),
      fullName: locRegion,
      value: r.totalGdp,
      color: getRegionTonalPalette(r.region).warmAccent
    };
  });

  const popPieData = regionalSummaries.map(r => {
    const locRegion = tOr(REGION_KEY_MAP[r.region], r.region);
    return {
      name: locRegion.replace(/\s*Africa$/i, ''),
      fullName: locRegion,
      value: r.totalPopulation,
      color: getRegionTonalPalette(r.region).warmAccent
    };
  });

  return (
    <div
      id="regional-main-tabpanel"
      role="tabpanel"
      aria-labelledby="btn-regional-matrix-all"
      className="space-y-8 animate-in fade-in duration-200"
    >
      {/* Header Banner */}
      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-8 shadow-sm transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300 mb-2">
              <Globe2 className="w-3.5 h-3.5" />
              <span>{tOr('regional.matrix_eyebrow', 'Africa Continental Comparative Matrix · UN M49 & RECs')}</span>
            </div>
            <h1 className="text-2xl md:text-4xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display">
              {tOr('regional.matrix_title', 'Regional & Economic Blocs Matrix')}
            </h1>
            <p className="text-xs md:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              {tOr('regional.matrix_sub', 'Macro comparative analysis across the 5 AU Geographic Regions and 8 Regional Economic Communities (RECs).')}
            </p>
          </div>

          <AtlasTabList<'regions' | 'blocs'>
            ariaLabel={tOr('regional.matrix_perspective_aria', 'Matrix perspective')}
            className="flex flex-wrap gap-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-1.5 rounded-2xl"
            value={matrixSubTab}
            onChange={setMatrixSubTab}
            items={[
              { id: 'regions', label: tOr('regional.five_regions_tab', '5 Geographic Regions'), tabId: 'tab-regional-matrix-regions', controlsId: 'panel-regional-matrix-regions' },
              { id: 'blocs', label: tOr('regional.recs_tab', 'Regional Blocs (RECs)'), tabId: 'tab-regional-matrix-blocs', controlsId: 'panel-regional-matrix-blocs' },
            ]}
            getTabClassName={(_item, isSelected) =>
              `px-4 py-2 rounded-xl text-xs md:text-sm font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                isSelected
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 font-bold shadow-md'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`
            }
          />
        </div>
      </div>

      {/* Continental Macro Comparison Visuals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* GDP Distribution Pie Chart */}
        <div
          className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-3 shadow-sm transition-colors ${panAfricanCalmClass}`}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-500" /> {tOr('regional.continental_gdp_title', 'Continental GDP Distribution ($B)')}
            </h2>
            <span className="text-2xs font-mono text-zinc-500">{tOr('regional.imf_weo_2024', '2024 IMF WEO')}</span>
          </div>
          <div className="h-56 min-h-[224px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={180} minHeight={200}>
              <PieChart>
                <Pie
                  data={gdpPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                  isAnimationActive={!prefersReducedMotion}
                >
                  {gdpPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={
                    <AtlasChartTooltip
                      valueFormatter={(val) => [`$${Number(val).toFixed(1)} ${tOr('country.unit_billion', 'Billion')}`, tOr('explore.sort_gdp', 'GDP')]}
                    />
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 text-xs">
            {gdpPieData.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5 font-mono">
                <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 shrink-0" aria-hidden="true">
                  <circle cx="5" cy="5" r="5" fill={d.color} />
                </svg>
                <span className="text-zinc-500 dark:text-zinc-400">{d.name}:</span>
                <span className="font-bold text-zinc-800 dark:text-zinc-200">${d.value.toFixed(0)}B</span>
              </div>
            ))}
          </div>
          <ChartAccessibleTable
            caption={tOr('regional.gdp_pie_caption', 'Continental nominal GDP distribution by UN subregion')}
            headers={[tOr('regional.col_subregion', 'Subregion'), tOr('country.col_nominal_gdp_short', 'Nominal GDP ($B)')]}
            rows={gdpPieData.map(d => [d.name, d.value.toFixed(1)])}
          />
        </div>

        {/* Population Distribution Pie Chart */}
        <div
          className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-3 shadow-sm transition-colors ${panAfricanCalmClass}`}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-500" /> {tOr('regional.continental_pop_title', 'Continental Population Share (Millions)')}
            </h2>
            <span className="text-2xs font-mono text-zinc-500">{tOr('regional.un_desa_2024', '2024 UN DESA')}</span>
          </div>
          <div className="h-56 min-h-[224px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={180} minHeight={200}>
              <PieChart>
                <Pie
                  data={popPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                  isAnimationActive={!prefersReducedMotion}
                >
                  {popPieData.map((entry, index) => (
                    <Cell key={`cell-pop-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={
                    <AtlasChartTooltip
                      valueFormatter={(val) => [`${Number(val).toFixed(1)} ${tOr('country.unit_million', 'Million')}`, tOr('regional.population', 'Population')]}
                    />
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 text-xs">
            {popPieData.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5 font-mono">
                <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 shrink-0" aria-hidden="true">
                  <circle cx="5" cy="5" r="5" fill={d.color} />
                </svg>
                <span className="text-zinc-500 dark:text-zinc-400">{d.name}:</span>
                <span className="font-bold text-zinc-800 dark:text-zinc-200">{d.value.toFixed(0)}M</span>
              </div>
            ))}
          </div>
          <ChartAccessibleTable
            caption={tOr('regional.pop_pie_caption', 'Continental population share by UN subregion in millions')}
            headers={[tOr('regional.col_subregion', 'Subregion'), tOr('country.col_pop_millions', 'Population (Millions)')]}
            rows={popPieData.map(d => [d.name, d.value.toFixed(1)])}
          />
        </div>
      </div>

      {/* Matrix Body: Regions or Blocs */}
      {matrixSubTab === 'regions' ? (
        <div
          role="tabpanel"
          id="panel-regional-matrix-regions"
          aria-labelledby="tab-regional-matrix-regions"
          className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-8 space-y-6 shadow-sm transition-colors ${panAfricanCalmClass}`}
        >
          <div className="border-b border-zinc-200/60 dark:border-zinc-800/60 pb-4">
            <h2 className="font-extrabold text-lg text-zinc-900 dark:text-zinc-100 font-display">
              {tOr('regional.comparative_matrix_title', 'Comparative Regional Data Matrix')}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {tOr('regional.comparative_matrix_sub', 'Macro metrics comparison across all 5 United Nations Geoscheme African regions')}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200/60 dark:border-zinc-800/60 text-2xs font-mono text-zinc-500 dark:text-zinc-400 uppercase">
                <tr>
                  <th className="py-3 px-4">{tOr('explore.col_region', 'Region')}</th>
                  <th className="py-3 px-4">{tOr('regional.col_m49', 'UN M49')}</th>
                  <th className="py-3 px-4">{tOr('regional.col_states', 'Sovereign States')}</th>
                  <th className="py-3 px-4">{tOr('country.col_nominal_gdp', 'Nominal GDP')}</th>
                  <th className="py-3 px-4">{tOr('regional.population', 'Population')}</th>
                  <th className="py-3 px-4">{tOr('regional.avg_hdi', 'Avg HDI')}</th>
                  <th className="py-3 px-4 text-right">{tOr('explore.col_action', 'Action')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/40 dark:divide-zinc-800/40">
                {regionalSummaries.map(r => {
                  const tonal = getRegionTonalPalette(r.region);
                  const m49 = UN_M49_REGIONS[r.region]?.code || '—';
                  return (
                    <tr key={r.region} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${tonal.badge.dot}`} />
                        <span>{tOr(REGION_KEY_MAP[r.region], r.region)}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-zinc-500">{m49}</td>
                      <td className="py-3.5 px-4 font-mono">{r.countryCount} {tOr('regional.states_unit', 'States')}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-cyan-600 dark:text-cyan-400">{formatGDP(r.totalGdp)}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">{formatPopulation(r.totalPopulation)}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-amber-600 dark:text-amber-400">{formatHDI(r.averageHdi)}</td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectRegion(r.region)}
                          className="px-3 py-1 rounded-xl bg-white/80 dark:bg-zinc-800 hover:bg-emerald-500 hover:text-zinc-950 dark:hover:bg-emerald-500 dark:hover:text-zinc-950 text-xs font-semibold transition-all cursor-pointer shadow-xs border border-zinc-200/60 dark:border-zinc-700/60"
                        >
                          {tOr('regional.explore_region_cta', 'Explore Region →')}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div
          role="tabpanel"
          id="panel-regional-matrix-blocs"
          aria-labelledby="tab-regional-matrix-blocs"
          className="space-y-6"
        >
          {/* Blocs Selector Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {blocSummaries.map(b => (
              <button
                type="button"
                key={b.bloc}
                id={`btn-bloc-${b.bloc.toLowerCase()}`}
                onClick={() => setSelectedBloc(b.bloc)}
                className={`px-4 py-2 rounded-2xl text-xs md:text-sm font-semibold transition-all cursor-pointer ${
                  selectedBloc === b.bloc
                    ? 'bg-emerald-500 text-zinc-950 font-bold shadow-md scale-[1.02]'
                    : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {b.bloc} ({b.countriesCount})
              </button>
            ))}
          </div>

          {/* Bloc Dossier */}
          <div
            className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-8 space-y-6 shadow-sm transition-colors ${panAfricanCalmClass}`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-5">
              <div className="flex items-center gap-4">
                <OrganizationLogo org={currentBlocSummary.bloc} size={48} />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display">{currentBlocSummary.bloc}</h2>
                    <span className="font-mono text-xs text-emerald-700 dark:text-emerald-300">
                      · {currentBlocSummary.countriesCount} {tOr('regional.member_states_suffix', 'Member States')}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{currentBlocSummary.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                <div className="bg-white/80 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800/80 px-3 py-1.5 rounded-xl shadow-xs">
                  <span className="text-zinc-500">{tOr('regional.combined_gdp', 'Combined GDP')}: </span>
                  <span className="font-bold text-cyan-600 dark:text-cyan-400">{formatGDP(currentBlocSummary.totalGdp)}</span>
                </div>
                <div className="bg-white/80 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800/80 px-3 py-1.5 rounded-xl shadow-xs">
                  <span className="text-zinc-500">{tOr('regional.market_size', 'Market Size')}: </span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatPopulation(currentBlocSummary.totalPopulation)}</span>
                </div>
              </div>
            </div>

            {/* Bloc Members */}
            <div className="space-y-3">
              <h3 className="font-bold text-sm text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">{tOr('regional.treaty_members', 'Treaty Member States')}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {currentBlocSummary.countries.map(country => (
                  <button
                    key={country.id}
                    type="button"
                    onClick={() => onSelectCountry(country.id)}
                    className="p-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/70 dark:bg-black/20 hover:bg-white dark:hover:bg-zinc-800/80 transition-all cursor-pointer group flex items-center justify-between text-left shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CountryFlag entityId={country.id} size="sm" />
                      <div className="font-semibold text-xs text-zinc-800 dark:text-zinc-200 group-hover:text-emerald-500 transition-colors truncate">
                        {country.name}
                      </div>
                    </div>
                    <span className="font-mono text-3xs text-zinc-500 shrink-0">{country.id}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegionalMatrixSection;
