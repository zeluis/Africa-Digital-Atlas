import React from 'react';
import {
  ArrowUpRight,
  Landmark,
  Layers,
  ExternalLink,
} from 'lucide-react';
import { DataSourceBadge } from '../DataSourceBadge';
import { formatPopulation, formatArea } from '../../data/atlas-formatters';
import { SAFE_EXTERNAL_LINK_PROPS } from '../../data/externalLinksRegistry';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import type { HeritageSite, SubnationalUnit, MediaLinks } from '../../data/types';
import { useTOr } from '../../i18n/LanguageContext';

export interface CountryCivicAndHeritageTabsProps {
  activeTab: 'governance' | 'heritage' | 'subnational' | 'provenance';
  entity: {
    id: string;
    name: string;
  };
  countryCalmClass: string;
  ibrahimScore: number | null;
  peaceIndex: number | null;
  heritageSites: HeritageSite[];
  subnationalUnits: SubnationalUnit[];
  media: MediaLinks | undefined;
  onDrillToIndicator: (indicatorId: string) => void;
  onDrillToMapMetric: (indicatorId?: string) => void;
  onNavigateToHeritageSite: (unescoId: number) => void;
  onNavigateTab?: (tab: string) => void;
}

export const CountryCivicAndHeritageTabs: React.FC<CountryCivicAndHeritageTabsProps> = ({
  activeTab,
  entity,
  countryCalmClass,
  ibrahimScore,
  peaceIndex,
  heritageSites,
  subnationalUnits,
  media,
  onDrillToIndicator,
  onDrillToMapMetric,
  onNavigateToHeritageSite,
  onNavigateTab,
}) => {
  const tOr = useTOr();

  if (activeTab === 'governance') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-3 shadow-xs transition-colors ${countryCalmClass}`}>
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500 dark:text-zinc-400 uppercase font-semibold">{tOr('country.iiag_title', 'Ibrahim Index of African Governance (IIAG)')}</span>
            <DataSourceBadge entityId={entity.id} indicatorId="MO.IIAG.SCORE" />
          </div>
          <div className="text-3xl font-extrabold font-mono text-purple-600 dark:text-purple-400 tabular-nums">
            {ibrahimScore ? `${ibrahimScore.toFixed(1)} / 100` : tOr('country.data_pending', 'Data Pending')}
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {tOr('country.iiag_desc', 'Evaluates Security & Rule of Law, Participation, Rights & Inclusion, Economic Opportunity, and Human Development.')}
          </p>
          <div className="flex items-center gap-3 pt-1 text-2xs font-mono">
            <button
              type="button"
              onClick={() => onDrillToIndicator('MO.IIAG.SCORE')}
              className="font-semibold text-purple-700 dark:text-purple-300 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
            >
              {tOr('country.compare_rankings', 'Compare Continental Rankings ↗')}
            </button>
            <button
              type="button"
              onClick={() => onDrillToMapMetric('MO.IIAG.SCORE')}
              className="font-semibold text-zinc-600 dark:text-zinc-300 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              {tOr('country.map_layer_link', 'Map Layer ↗')}
            </button>
          </div>
        </div>

        <div className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-3 shadow-xs transition-colors ${countryCalmClass}`}>
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500 dark:text-zinc-400 uppercase font-semibold">{tOr('country.gpi_title', 'Global Peace Index (GPI)')}</span>
            <DataSourceBadge entityId={entity.id} indicatorId="IEP.GPI.SCORE" />
          </div>
          <div className="text-3xl font-extrabold font-mono text-rose-600 dark:text-rose-400 tabular-nums">
            {peaceIndex ? `${peaceIndex.toFixed(2)} (1-5)` : tOr('country.data_pending', 'Data Pending')}
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {tOr('country.gpi_desc', 'Measures societal safety and security, ongoing domestic and international conflict, and militarization levels.')}
          </p>
          <div className="flex items-center gap-3 pt-1 text-2xs font-mono">
            <button
              type="button"
              onClick={() => onDrillToIndicator('IEP.GPI.SCORE')}
              className="font-semibold text-rose-700 dark:text-rose-300 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              {tOr('country.compare_rankings', 'Compare Continental Rankings ↗')}
            </button>
            <button
              type="button"
              onClick={() => onDrillToMapMetric('IEP.GPI.SCORE')}
              className="font-semibold text-zinc-600 dark:text-zinc-300 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              {tOr('country.map_layer_link', 'Map Layer ↗')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'heritage') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Landmark className="w-5 h-5 text-amber-500" /> {tOr('country.heritage_sites_in', 'UNESCO World Heritage Sites in')} {entity.name}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{tOr('country.heritage_desc', 'Properties of outstanding universal cultural and natural value')}</p>
          </div>
          <span className="text-xs font-mono font-semibold text-amber-700 dark:text-amber-400 tabular-nums shrink-0">
            {heritageSites.length} {tOr('country.heritage_inscribed_suffix', 'Inscribed Sites')}
          </span>
        </div>

        {heritageSites.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {heritageSites.map((site) => (
              <div
                key={site.id}
                className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-3 hover:border-amber-400/50 dark:hover:border-amber-800/40 transition-colors shadow-xs ${countryCalmClass}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{site.name}</h3>
                  <span
                    className={`text-3xs uppercase font-bold tracking-wider shrink-0 ${
                      site.category === 'Cultural'
                        ? 'text-amber-700 dark:text-amber-400'
                        : site.category === 'Natural'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-cyan-700 dark:text-cyan-400'
                    }`}
                  >
                    {site.category === 'Cultural'
                      ? tOr('heritage.cat_cultural', 'Cultural')
                      : site.category === 'Natural'
                      ? tOr('heritage.cat_natural', 'Natural')
                      : tOr('heritage.cat_mixed', 'Mixed')}
                  </span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{site.description}</p>
                <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 font-mono">
                  <span>{tOr('country.inscribed_label', 'Inscribed')}: <strong>{site.inscribedYear}</strong></span>
                  <span className="truncate max-w-[200px]">{tOr('country.location_label', 'Location')}: {site.location}</span>
                </div>
                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onNavigateToHeritageSite(site.unescoId)}
                    className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  >
                    <span>{tOr('country.inspect_heritage_archive', 'Inspect in Heritage Archive')}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={`py-12 text-center rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 text-zinc-500 ${countryCalmClass}`}>
            <Landmark className="w-8 h-8 mx-auto mb-2 opacity-40 text-amber-500" />
            <p className="text-sm">{tOr('country.no_heritage_territory', 'No UNESCO World Heritage sites formally inscribed for this territory.')}</p>
          </div>
        )}
      </div>
    );
  }

  if (activeTab === 'subnational') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Layers className="w-5 h-5 text-emerald-500" /> {tOr('country.admin1_title', 'First-Level Administrative Units')}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{tOr('country.subnational_in', 'Provinces, regions, and federal states in')} {entity.name}</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-mono font-semibold text-zinc-700 dark:text-zinc-300 tabular-nums">
              {subnationalUnits.length} {tOr('country.primary_divisions_suffix', 'Primary Divisions')}
            </span>
            <button
              type="button"
              onClick={() => onDrillToMapMetric()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <span>{tOr('country.locate_on_map', 'Locate on Map')}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {subnationalUnits.length > 0 ? (
          <div className={`overflow-x-auto rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs ${countryCalmClass}`}>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200/80 dark:border-zinc-800 bg-black/5 dark:bg-zinc-950/80 font-mono text-zinc-600 dark:text-zinc-400">
                <tr>
                  <th className="py-3 px-4">{tOr('country.col_division', 'Division Name')}</th>
                  <th className="py-3 px-4">{tOr('country.col_type', 'Type')}</th>
                  <th className="py-3 px-4">{tOr('country.col_capital', 'Capital / Center')}</th>
                  <th className="py-3 px-4">{tOr('country.population_label', 'Population')}</th>
                  <th className="py-3 px-4">{tOr('country.col_area', 'Area')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/60 dark:divide-zinc-800/60">
                {subnationalUnits.map((unit) => (
                  <tr key={unit.id} className="hover:bg-black/5 dark:hover:bg-zinc-800/40 transition-colors">
                    <td className="py-3 px-4 font-semibold text-zinc-800 dark:text-zinc-200">
                      <button
                        type="button"
                        onClick={() =>
                          navigateToAtlasRoute(
                            `map?country=${encodeURIComponent(entity.id)}&admin1=${encodeURIComponent(unit.name)}`,
                            onNavigateTab
                          )
                        }
                        className="inline-flex items-center gap-1 text-start hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                        title={tOr('country.locate_admin1_title', 'Locate {name} on map').replace('{name}', unit.name)}
                      >
                        <span>{unit.name}</span>
                        <ArrowUpRight className="w-3 h-3 opacity-60 shrink-0" />
                      </button>
                    </td>
                    <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">{unit.type}</td>
                    <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300">{unit.capital}</td>
                    <td className="py-3 px-4 font-mono text-emerald-600 dark:text-emerald-400">{formatPopulation(unit.population)}</td>
                    <td className="py-3 px-4 font-mono text-zinc-600 dark:text-zinc-400">{formatArea(unit.areaKm2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className={`py-12 text-center rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 text-zinc-500 ${countryCalmClass}`}>
            <Layers className="w-8 h-8 mx-auto mb-2 opacity-40 text-zinc-400" />
            <p className="text-sm">{tOr('country.admin1_unavailable', 'Administrative division tables are cataloged under national statistical office indices.')}</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-4 shadow-xs transition-colors ${countryCalmClass}`}>
        <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2 border-b border-zinc-200/60 dark:border-zinc-800 pb-3">
          <ExternalLink className="w-4 h-4 text-emerald-500" /> {tOr('country.official_portals', 'Official Institutional Portals')}
        </h2>

        {media ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <a
              href={media.worldBankProfileUrl}
              {...SAFE_EXTERNAL_LINK_PROPS}
              className="flex items-center justify-between p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/40 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors group shadow-xs"
            >
              <span>{tOr('country.portal_wb', 'World Bank Country Profile')}</span>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-500" />
            </a>
            <a
              href={media.imfProfileUrl}
              {...SAFE_EXTERNAL_LINK_PROPS}
              className="flex items-center justify-between p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/40 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors group shadow-xs"
            >
              <span>{tOr('country.portal_imf', 'IMF Article IV & WEO')}</span>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-500" />
            </a>
            <a
              href={media.unProfileUrl}
              {...SAFE_EXTERNAL_LINK_PROPS}
              className="flex items-center justify-between p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/40 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors group shadow-xs"
            >
              <span>{tOr('country.portal_un', 'UN Data Country Table')}</span>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-500" />
            </a>
            <a
              href={media.africanUnionUrl}
              {...SAFE_EXTERNAL_LINK_PROPS}
              className="flex items-center justify-between p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/40 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors group shadow-xs"
            >
              <span>{tOr('country.portal_au', 'African Union Member State')}</span>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-500" />
            </a>
            <a
              href={media.wikipediaUrl}
              {...SAFE_EXTERNAL_LINK_PROPS}
              className="flex items-center justify-between p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/40 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors group shadow-xs"
            >
              <span>{tOr('country.portal_wiki', 'Wikipedia Encyclopedia')}</span>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-500" />
            </a>
            <a
              href={media.wikidataUrl}
              {...SAFE_EXTERNAL_LINK_PROPS}
              className="flex items-center justify-between p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/40 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors group shadow-xs"
            >
              <span>{tOr('country.portal_wikidata', 'Wikidata Semantic Entity')}</span>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-500" />
            </a>
          </div>
        ) : (
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {tOr('country.portals_unavailable', 'Institutional portal links unavailable for this entity.')}
          </p>
        )}
      </div>
    </div>
  );
};

export default CountryCivicAndHeritageTabs;
