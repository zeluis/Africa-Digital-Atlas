import React from 'react';
import { RegionalLivingCanvas } from './RegionalLivingCanvas';
import { CountryFlag } from '../CountryFlag';
import { UN_M49_NUMERIC_CODES } from '../../data/svgGeographySystem';
import type { AfricanRegion } from '../../data/types';
import type { RegionalWikiDossier } from '../../data/wikipediaRegionalAtlas';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface RegionalMemberCountry {
  id: string;
  name: string;
  capital: string;
  gdp: number | null;
  pop: number | null;
}

export interface RegionalOverviewSectionProps {
  selectedRegion: AfricanRegion;
  selectedRegionCalmClass: string;
  wikiDossier: RegionalWikiDossier;
  sortedMemberCountries: RegionalMemberCountry[];
  onSelectCountry: (entityId: string) => void;
  tOr: (key: string, enExact: string) => string;
}

export const RegionalOverviewSection: React.FC<RegionalOverviewSectionProps> = ({
  selectedRegion,
  selectedRegionCalmClass,
  wikiDossier,
  sortedMemberCountries,
  onSelectCountry,
  tOr,
}) => {
  const ed = useLocaleNamespace('editorial');
  return (
    <div className="density-section space-y-6 animate-in fade-in duration-150">
      {/* Narrative Pillars */}
      <div className="density-grid grid grid-cols-1 md:grid-cols-3 gap-4">
        {wikiDossier.summaryNarrative.map((para, idx) => (
          <div
            key={idx}
            className={`density-card p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs space-y-2 transition-colors ${selectedRegionCalmClass}`}
          >
            <div className="text-3xs font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase">
              {ed('rlc.pillar_label').replace('{n}', `0${idx + 1}`)}
            </div>
            <p className="density-prose text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
              {para}
            </p>
          </div>
        ))}
      </div>

      {/* Master Regional Living Atlas Stage (Hardware-Accelerated 60 FPS Vector Canvas) */}
      <RegionalLivingCanvas region={selectedRegion} onSelectCountry={onSelectCountry} />

      {/* Member Nations Grid */}
      <div
        className={`density-card rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-8 space-y-4 shadow-sm transition-colors ${selectedRegionCalmClass}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-4">
          <div>
            <h2 className="font-extrabold text-lg text-zinc-900 dark:text-zinc-100 font-display">
              {tOr('regional.member_nations', 'Member Nations & Jurisdictions')} (
              {sortedMemberCountries.length})
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {tOr(
                'regional.member_nations_hint',
                'Click any sovereign state to inspect its full national profile and economic indicators'
              )}
            </p>
          </div>

          <span className="text-xs font-mono text-zinc-500">
            {tOr('regional.sorted_gdp', 'Sorted by GDP (Nominal)')}
          </span>
        </div>

        <div className="density-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {sortedMemberCountries.map((country) => {
            const countryM49 = UN_M49_NUMERIC_CODES[country.id] || '—';
            return (
              <button
                key={country.id}
                type="button"
                id={`member-card-${country.id.toLowerCase()}`}
                onClick={() => onSelectCountry(country.id)}
                className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all cursor-pointer group flex items-center justify-between text-left shadow-xs hover:border-emerald-500/50 dark:hover:border-emerald-500/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <div className="flex items-center gap-3">
                  <CountryFlag entityId={country.id} size="md" />
                  <div>
                    <div className="font-bold text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">
                      {country.name}
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">
                      {ed('rlc.cap_prefix')} {country.capital} · <span className="font-mono">M49: {countryM49}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right font-mono tabular-nums text-xs">
                  <div className="font-bold text-zinc-900 dark:text-zinc-100">
                    {country.gdp !== null ? `$${country.gdp.toFixed(1)}B` : '—'}
                  </div>
                  <div className="text-3xs text-zinc-500 dark:text-zinc-400 font-mono">
                    {country.pop !== null ? `${country.pop.toFixed(1)}M ${ed('rlc.pop_suffix')}` : '—'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RegionalOverviewSection;
