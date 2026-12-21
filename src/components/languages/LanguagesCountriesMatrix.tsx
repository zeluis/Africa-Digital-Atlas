import React from 'react';
import { ChevronRight, Search } from 'lucide-react';
import { CountryFlag } from '../CountryFlag';
import { COUNTRY_HEADER_DATA } from '../../data/countryHeaderData';
import { getCountrySilhouette } from '../../data/countrySilhouettes';
import { getCountryRegionTonalPalette } from '../../data/unGeoschemeColors';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';

export interface LanguagesCountriesMatrixEntity {
  id: string;
  name: string;
  region: string;
}

export interface LanguagesCountriesMatrixProps {
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  filteredCountries: LanguagesCountriesMatrixEntity[];
  onSelectCountry: (entityId: string) => void;
}

export const LanguagesCountriesMatrix: React.FC<LanguagesCountriesMatrixProps> = ({
  searchQuery,
  onSearchQueryChange,
  filteredCountries,
  onSelectCountry,
}) => {
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  const e = (k: string) => _er(`lang_mat.${k}`);

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
        <input
          type="text"
          aria-label={tOr('languages.search_placeholder', 'Filter countries by name or spoken language')}
          placeholder={tOr('languages.search_placeholder', 'Search country, language (e.g. Swahili, French, Hausa, Arabic)...')}
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {/* Countries Grid */}
      <div className="density-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCountries.map((entity) => {
          const meta = COUNTRY_HEADER_DATA[entity.id];
          const tonal = getCountryRegionTonalPalette(entity.id);
          const silhouette = getCountrySilhouette(entity.id);
          return (
            <div
              key={entity.id}
              className={`density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 shadow-xl space-y-4 transition-all ${tonal.card.borderHover} hover:shadow-2xl flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <CountryFlag entityId={entity.id} size="md" />
                    <div>
                      <h4 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
                        {entity.name}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-0.5 text-xs">
                        <span className={`font-mono font-bold ${tonal.badge.text}`}>
                          {entity.id}
                        </span>
                        <span aria-hidden="true" className="text-zinc-400">·</span>
                        <span className="text-zinc-500 dark:text-zinc-400">
                          {entity.region}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Country Vector Silhouette Badge */}
                  {silhouette && (
                    <div
                      className={`w-12 h-12 flex items-center justify-center p-1.5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200/70 dark:border-zinc-800/80 ${tonal.card.borderHover} ${tonal.card.bgHover} transition-all shrink-0`}
                      title={e('silhouette_title').replace('{name}', entity.name)}
                    >
                      <svg
                        viewBox={silhouette.viewBox}
                        className={`w-full h-full max-w-[38px] max-h-[38px] transition-transform duration-300 select-none hover:scale-105 ${tonal.card.accentText}`}
                        xmlns="http://www.w3.org/2000/svg"
                        aria-label={e('silhouette_aria').replace('{name}', entity.name)}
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

                <div className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800 text-xs">
                  <div>
                    <span className="text-zinc-500 dark:text-zinc-400 block mb-0.5 font-semibold">
                      {tOr('languages.official_languages', 'Official Languages')}
                    </span>
                    <p className="text-emerald-800 dark:text-emerald-300 font-medium text-2xs leading-relaxed">
                      {meta?.languages.official.join(' · ') || e('not_specified')}
                    </p>
                  </div>

                  <div>
                    <span className="text-zinc-500 dark:text-zinc-400 block mb-0.5 font-semibold">
                      {tOr('languages.widely_spoken', 'Widely Spoken / National')}
                    </span>
                    <p className="text-zinc-700 dark:text-zinc-300 text-2xs leading-relaxed">
                      {meta?.languages.mostSpoken.join(' · ') || e('standard_regional')}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectCountry(entity.id)}
                className="w-full mt-2 flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-emerald-600 hover:text-white text-zinc-700 dark:text-zinc-300 text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <span>{tOr('languages.view_dossier', 'View Country Dossier')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LanguagesCountriesMatrix;
