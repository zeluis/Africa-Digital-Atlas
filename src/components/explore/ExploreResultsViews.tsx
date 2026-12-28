import React from 'react';
import { m } from 'motion/react';
import { ChevronRight, Check, Star, GitCompare } from 'lucide-react';
import { atlas } from '../../data/atlas-store';
import type { AtlasEntity } from '../../data/types';
import { CountryFlag } from '../CountryFlag';
import { formatPopulation, formatGDP, formatHDI, formatArea } from '../../data/atlas-formatters';
import { getCountrySilhouette } from '../../data/countrySilhouettes';
import { getCountryRegionTonalPalette } from '../../data/unGeoschemeColors';
import {
  SPRING_TACTILE,
  SPRING_SNAPPY,
  StaggerGrid,
  getRegionCardTonalStyle,
} from '../../utils/motion';
import {
  AFRICAN_SIDS_ISO3,
  AFRICAN_LANDLOCKED_ISO3,
} from '../../utils/countryClassification';
import type { ExploreViewLayout } from '../../utils/urlRouting';
import { useTOr, useLocaleNamespace, useFormatNumber } from '../../i18n/LanguageContext';

export interface ExploreResultsViewsProps {
  viewLayout: ExploreViewLayout;
  entities: AtlasEntity[];
  density: string;
  reducedMotion: boolean;
  compareQueue: string[];
  isCountrySaved: (id: string) => boolean;
  toggleSaveCountry: (id: string) => void;
  toggleCompareQueue: (id: string) => void;
  onSelectCountry: (entityId: string) => void;
}

export const ExploreResultsViews: React.FC<ExploreResultsViewsProps> = ({
  viewLayout,
  entities,
  density,
  reducedMotion,
  compareQueue,
  isCountrySaved,
  toggleSaveCountry,
  toggleCompareQueue,
  onSelectCountry,
}) => {
  const tOr = useTOr();
  const _ir = useLocaleNamespace('indicators');
  const d = (k: string) => _ir(`explore_res.${k}`);
  const fmtNum = useFormatNumber();

  if (entities.length === 0) return null;

  if (viewLayout === 'grid') {
    return (
      <StaggerGrid
        role="region"
        aria-label={d('grid_aria')}
        className={`density-grid grid ${
          density === 'analytical'
            ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5'
            : density === 'editorial'
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
        }`}
      >
        {entities.map(entity => {
          const pop = atlas.getIndicatorValue(entity.id, 'SP.POP.TOTL');
          const gdp = atlas.getIndicatorValue(entity.id, 'NY.GDP.MKTP.CD');
          const hdi = atlas.getIndicatorValue(entity.id, 'UNDP.HDI.INDEX');
          const silhouette = getCountrySilhouette(entity.id);
          const tonal = getCountryRegionTonalPalette(entity.id);
          const regionTonal = getRegionCardTonalStyle(entity.region);
          const isSaved = isCountrySaved(entity.id);
          const isQueued = compareQueue.includes(entity.id);

          return (
            <m.article
              key={entity.id}
              layout="position"
              aria-label={d('summary_card_aria').replace('{name}', entity.name)}
              whileHover={
                reducedMotion
                  ? undefined
                  : {
                      y: -4,
                      boxShadow: regionTonal.hoverGlow,
                      borderColor: regionTonal.hoverBorder,
                      transition: SPRING_SNAPPY
                    }
              }
              className="density-card cv-auto group rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 sm:p-6 shadow-xs flex flex-col justify-between select-none"
            >
              <button
                type="button"
                onClick={() => onSelectCountry(entity.id)}
                aria-label={d('inspect_dossier_aria').replace('{name}', entity.name)}
                className="w-full text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-2xl"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <CountryFlag entityId={entity.id} size="md" />
                    <span className={`text-xs font-mono font-bold ${tonal.badge.text}`}>
                      {entity.id}
                    </span>
                  </div>

                  {silhouette && (
                    <div
                      className={`${density === 'analytical' ? 'w-10 h-10 rounded-xl p-1' : 'w-14 h-14 rounded-2xl p-1.5'} flex items-center justify-center bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 ${tonal.card.borderHover} ${tonal.card.bgHover} transition-all shrink-0`}
                    >
                      <svg
                        viewBox={silhouette.viewBox}
                        className={`w-full h-full max-w-[46px] max-h-[46px] group-hover:scale-105 transition-transform duration-300 select-none ${tonal.card.accentText}`}
                        xmlns="http://www.w3.org/2000/svg"
                        aria-label={d('silhouette_aria').replace('{name}', entity.name)}
                      >
                        <path
                          d={silhouette.path}
                          fill="currentColor"
                          fillOpacity="0.22"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinejoin="round"
                          strokeLinecap="round"
                        />
                        {silhouette.islandPaths?.map((islandPath, idx) => (
                          <path
                            key={idx}
                            d={islandPath}
                            fill="currentColor"
                            fillOpacity="0.22"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                            strokeLinecap="round"
                          />
                        ))}
                      </svg>
                    </div>
                  )}
                </div>

                <h2 className={`font-extrabold text-lg ${tonal.card.accentText}`}>
                  {entity.name}
                </h2>
                <div className="flex items-center gap-2 mb-4 mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                  <span>{entity.capital}</span>
                  <span aria-hidden="true" className="text-zinc-400 dark:text-zinc-600">·</span>
                  <span className={`font-semibold ${tonal.badge.text}`}>
                    {entity.region}
                  </span>
                </div>

                <div className="space-y-2 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs tabular-nums">
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-500 dark:text-zinc-400 font-medium font-mono text-2xs uppercase tracking-wider">{tOr('country.population_label', 'Population')}</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100 font-mono">
                      {formatPopulation(pop)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-500 dark:text-zinc-400 font-medium font-mono text-2xs uppercase tracking-wider">{tOr('country.nominal_gdp_label', 'Nominal GDP')}</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100 font-mono">
                      {formatGDP(gdp)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-500 dark:text-zinc-400 font-medium font-mono text-2xs uppercase tracking-wider">{tOr('explore.hdi_score', 'HDI Score')}</span>
                    <span className={`font-bold font-mono ${tonal.badge.text}`}>
                      {formatHDI(hdi)}
                    </span>
                  </div>
                </div>
              </button>

              <div className="mt-5 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectCountry(entity.id)}
                  className={`inline-flex items-center gap-1 text-xs font-semibold cursor-pointer hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-lg ${tonal.card.accentText}`}
                >
                  <span>{tOr('explore.view_full_dossier', 'View Full Dossier')}</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleSaveCountry(entity.id)}
                    aria-pressed={isSaved}
                    aria-label={d(isSaved ? 'remove_saved_aria' : 'save_dossier_aria').replace('{name}', entity.name)}
                    title={d(isSaved ? 'saved_title' : 'bookmark_title')}
                    className={`p-1.5 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                      isSaved
                        ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-600 dark:text-amber-400'
                        : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-amber-600 dark:hover:text-amber-400'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-500 text-amber-500' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleCompareQueue(entity.id)}
                    aria-pressed={isQueued}
                    aria-label={d(isQueued ? 'remove_queue_aria' : 'add_queue_aria').replace('{name}', entity.name)}
                    title={d(isQueued ? 'in_queue_title' : 'queue_compare_title')}
                    className={`p-1.5 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                      isQueued
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-emerald-600 dark:hover:text-emerald-400'
                    }`}
                  >
                    {isQueued ? <Check className="w-3.5 h-3.5" /> : <GitCompare className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </m.article>
          );
        })}
      </StaggerGrid>
    );
  }

  if (viewLayout === 'table') {
    return (
      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden shadow-xl">
        <div className="overflow-x-auto scroll-shadow-x">
          <table className="w-full text-start text-xs border-collapse tabular-nums">
            <thead>
              <tr className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 font-mono uppercase text-3xs">
                <th className="py-3.5 px-4 font-semibold">{tOr('explore.col_country', 'Country')}</th>
                <th className="py-3.5 px-4 font-semibold">{tOr('explore.col_region', 'Region')}</th>
                <th className="py-3.5 px-4 font-semibold">{tOr('explore.col_capital', 'Capital')}</th>
                <th className="py-3.5 px-4 font-semibold text-right">{tOr('country.population_label', 'Population')}</th>
                <th className="py-3.5 px-4 font-semibold text-right">{tOr('country.nominal_gdp_label', 'Nominal GDP')}</th>
                <th className="py-3.5 px-4 font-semibold text-right">{tOr('country.hdi_short', 'HDI')}</th>
                <th className="py-3.5 px-4 font-semibold text-right">{tOr('explore.col_area', 'Area')}</th>
                <th className="py-3.5 px-4 font-semibold text-center">{tOr('explore.col_action', 'Action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {entities.map(entity => {
                const pop = atlas.getIndicatorValue(entity.id, 'SP.POP.TOTL');
                const gdp = atlas.getIndicatorValue(entity.id, 'NY.GDP.MKTP.CD');
                const hdi = atlas.getIndicatorValue(entity.id, 'UNDP.HDI.INDEX');

                return (
                  <tr
                    key={entity.id}
                    tabIndex={0}
                    onClick={() => onSelectCountry(entity.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectCountry(entity.id);
                      }
                    }}
                    className="hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <CountryFlag entityId={entity.id} size="sm" />
                        <div>
                          <div className="font-bold text-zinc-900 dark:text-zinc-100">{entity.name}</div>
                          <div className="text-3xs font-mono text-zinc-600 dark:text-zinc-400">{entity.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-300 font-medium">
                      {entity.region}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-300">
                      {entity.capital}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-zinc-800 dark:text-zinc-200">
                      {formatPopulation(pop)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-zinc-800 dark:text-zinc-200">
                      {formatGDP(gdp)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400">
                      {formatHDI(hdi)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-zinc-600 dark:text-zinc-400">
                      {formatArea(entity.landAreaKm2)}
                    </td>
                    <td className="py-3.5 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleSaveCountry(entity.id)}
                          aria-pressed={isCountrySaved(entity.id)}
                          aria-label={d(isCountrySaved(entity.id) ? 'remove_saved_aria' : 'bookmark_aria').replace('{name}', entity.name)}
                          className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                            isCountrySaved(entity.id)
                              ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-600'
                              : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-amber-600'
                          }`}
                        >
                          <Star className={`w-3.5 h-3.5 ${isCountrySaved(entity.id) ? 'fill-amber-500 text-amber-500' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCompareQueue(entity.id)}
                          aria-pressed={compareQueue.includes(entity.id)}
                          aria-label={d(compareQueue.includes(entity.id) ? 'remove_queue_aria' : 'add_queue_aria').replace('{name}', entity.name)}
                          className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                            compareQueue.includes(entity.id)
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-emerald-600'
                          }`}
                        >
                          {compareQueue.includes(entity.id) ? <Check className="w-3.5 h-3.5" /> : <GitCompare className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectCountry(entity.id)}
                          className="px-3 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-600 hover:text-white text-zinc-700 dark:text-zinc-300 font-semibold transition-all cursor-pointer"
                        >
                          {tOr('explore.dossier_arrow', 'Dossier →')}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className={`density-grid grid ${
      density === 'analytical'
        ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2'
        : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3'
    }`}>
      {entities.map(entity => {
        const pop = atlas.getIndicatorValue(entity.id, 'SP.POP.TOTL');
        const gdp = atlas.getIndicatorValue(entity.id, 'NY.GDP.MKTP.CD');
        const hdi = atlas.getIndicatorValue(entity.id, 'UNDP.HDI.INDEX');
        const elec = atlas.getIndicatorValue(entity.id, 'EG.ELC.ACCS.ZS');
        const isSids = AFRICAN_SIDS_ISO3.has(entity.id);
        const isLandlocked = AFRICAN_LANDLOCKED_ISO3.has(entity.id);
        const gdpPerCap = (pop && gdp && pop > 0) ? Math.round((gdp * 1e9) / (pop * 1e6)) : null;
        const isSaved = isCountrySaved(entity.id);
        const isQueued = compareQueue.includes(entity.id);

        return (
          <m.article
            key={entity.id}
            layout="position"
            aria-label={d('density_card_aria').replace('{name}', entity.name)}
            whileHover={
              reducedMotion
                ? undefined
                : {
                    y: -2,
                    transition: SPRING_TACTILE
                  }
            }
            className="density-card-sm cv-auto p-3.5 rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:border-emerald-500/60 dark:hover:border-emerald-500/60 transition-shadow shadow-xs hover:shadow-md space-y-2.5 select-none"
          >
            <button
              type="button"
              onClick={() => onSelectCountry(entity.id)}
              aria-label={d('inspect_dossier_aria').replace('{name}', entity.name)}
              className="w-full text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-xl space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <CountryFlag entityId={entity.id} size="sm" />
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-zinc-900 dark:text-zinc-100 truncate">
                      {entity.name}
                    </div>
                    <div className="text-3xs font-mono text-zinc-600 dark:text-zinc-400">
                      {entity.id} · {entity.region}
                    </div>
                  </div>
                </div>

                <span className={`text-3xs font-mono font-bold uppercase tracking-wider shrink-0 ${
                  isSids
                    ? 'text-cyan-700 dark:text-cyan-300'
                    : isLandlocked
                    ? 'text-amber-700 dark:text-amber-300'
                    : 'text-emerald-700 dark:text-emerald-300'
                }`}>
                  {isSids ? tOr('explore.topo_sids', 'SIDS') : isLandlocked ? tOr('explore.topo_landlocked', 'Landlocked') : tOr('explore.topo_coastal', 'Coastal')}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-2 border-t border-zinc-100 dark:border-zinc-800/80 text-3xs font-mono tabular-nums">
                <div className="p-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900/60">
                  <span className="text-zinc-600 dark:text-zinc-400 block text-4xs">{tOr('explore.matrix_pop', 'POPULATION')}</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">{formatPopulation(pop)}</span>
                </div>
                <div className="p-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900/60">
                  <span className="text-zinc-600 dark:text-zinc-400 block text-4xs">{tOr('explore.matrix_gdp', 'NOM. GDP')}</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">{formatGDP(gdp)}</span>
                </div>
                <div className="p-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900/60">
                  <span className="text-zinc-600 dark:text-zinc-400 block text-4xs">{tOr('explore.matrix_per_capita', 'PER CAPITA')}</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">{gdpPerCap ? `$${fmtNum(gdpPerCap)}` : '—'}</span>
                </div>
                <div className="p-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900/60">
                  <span className="text-zinc-600 dark:text-zinc-400 block text-4xs">{tOr('explore.matrix_hdi_elec', 'HDI / ELEC')}</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">{formatHDI(hdi)} · {elec ? `${Math.round(elec)}%` : '—'}</span>
                </div>
              </div>
            </button>

            <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2 text-2xs">
              <button
                type="button"
                onClick={() => onSelectCountry(entity.id)}
                className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                <span>{tOr('explore.dossier_short', 'Dossier')}</span>
                <ChevronRight className="w-3 h-3" />
              </button>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleSaveCountry(entity.id)}
                  aria-pressed={isSaved}
                  aria-label={d(isSaved ? 'remove_saved_aria' : 'save_dossier_aria').replace('{name}', entity.name)}
                  className={`p-1 rounded-md border transition-colors cursor-pointer ${
                    isSaved
                      ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-600'
                      : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-amber-600'
                  }`}
                >
                  <Star className={`w-3 h-3 ${isSaved ? 'fill-amber-500 text-amber-500' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => toggleCompareQueue(entity.id)}
                  aria-pressed={isQueued}
                  aria-label={d(isQueued ? 'remove_queue_aria' : 'add_queue_aria').replace('{name}', entity.name)}
                  className={`p-1 rounded-md border transition-colors cursor-pointer ${
                    isQueued
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-emerald-600'
                  }`}
                >
                  {isQueued ? <Check className="w-3 h-3" /> : <GitCompare className="w-3 h-3" />}
                </button>
              </div>
            </div>
          </m.article>
        );
      })}
    </div>
  );
};

export default ExploreResultsViews;
