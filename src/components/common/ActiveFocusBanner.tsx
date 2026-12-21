import React from 'react';
import { Compass, Globe2, Languages, Landmark, Layers, X } from 'lucide-react';
import { useActiveFocus } from '../../contexts/ActiveFocusContext';
import { COUNTRY_NAV_TITLES } from '../../data/africaRegionsCore';
import type { CanonicalNavTab } from '../NavigationDrawer';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';

export interface ActiveFocusBannerProps {
  currentTab: string;
  onSelectCountry: (countryId: string) => void;
  onSelectTab: (tab: CanonicalNavTab) => void;
  compact?: boolean;
}

const REGION_TO_TAB: Record<string, CanonicalNavTab> = {
  'Northern Africa': 'region-northern',
  'Western Africa': 'region-western',
  'Central Africa': 'region-central',
  'Eastern Africa': 'region-eastern',
  'Southern Africa': 'region-southern',
};

const SOURCE_KEYS: Record<string, [string, string]> = {
  'ethnic-tree': ['nav.sub_ethnic_tree', 'Ethnic Tree'],
  heritage: ['search.cat_heritage', 'Heritage'],
  languages: ['nav.languages', 'Languages'],
  countries: ['explore.col_country', 'Country'],
  map: ['nav.map', 'Map'],
  pillars: ['nav.pillars', 'Thematic Pillars'],
  overview: ['nav.overview', 'Overview'],
  regions: ['nav.regions', 'Regions'],
};

export const ActiveFocusBanner: React.FC<ActiveFocusBannerProps> = ({
  currentTab,
  onSelectCountry,
  onSelectTab,
  compact = false,
}) => {
  const { focus, clearFocus } = useActiveFocus();
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  const e = (k: string) => _er(`focus_bar.${k}`);
  if (!focus) return null;

  const isCountryFocus = Boolean(focus.countryId);
  const displayName = isCountryFocus
    ? focus.label || COUNTRY_NAV_TITLES[focus.countryId!]?.[0] || focus.countryId!
    : focus.region || '';
  const srcDef = focus.sourceView ? SOURCE_KEYS[focus.sourceView] : undefined;
  const sourceLabel = srcDef ? tOr(srcDef[0], srcDef[1]) : focus.sourceView || null;
  const regionTab = focus.region ? REGION_TO_TAB[focus.region] : undefined;

  const jumpBtnClass =
    'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-2xs font-semibold border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:border-amber-500/60 hover:text-amber-700 dark:hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500';

  return (
    <aside
      aria-label={e('aria')}
      className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border border-zinc-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 text-zinc-800 dark:text-zinc-100 shadow-xs ${
        compact ? 'px-3 py-1.5 rounded-none border-x-0 border-t-0' : 'px-3.5 py-2 rounded-xl mb-3'
      }`}
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs min-w-0">
        {isCountryFocus ? (
          <Compass className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
        ) : (
          <Globe2 className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" aria-hidden="true" />
        )}
        <span className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
          {e('label').replace('{name}', displayName)}
        </span>
        {isCountryFocus && focus.countryId && (
          <span className="text-2xs font-mono text-zinc-500 dark:text-zinc-400">
            · {focus.countryId}
          </span>
        )}
        {sourceLabel && (
          <span className="text-2xs text-zinc-500 dark:text-zinc-400 hidden sm:inline">
            · {e('from').replace('{source}', sourceLabel)}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {isCountryFocus && focus.countryId && currentTab !== 'countries' && (
          <button
            type="button"
            onClick={() => onSelectCountry(focus.countryId!)}
            className={jumpBtnClass}
          >
            <Landmark className="w-3 h-3" aria-hidden="true" />
            <span>{tOr('explore.col_country', 'Country')}</span>
          </button>
        )}
        {!isCountryFocus && regionTab && currentTab !== regionTab && (
          <button
            type="button"
            onClick={() => onSelectTab(regionTab)}
            className={jumpBtnClass}
          >
            <Globe2 className="w-3 h-3" aria-hidden="true" />
            <span>{tOr('slave_trade.col_region', 'Region')}</span>
          </button>
        )}
        {currentTab !== 'map' && (
          <button
            type="button"
            onClick={() => onSelectTab('map')}
            className={jumpBtnClass}
          >
            <Compass className="w-3 h-3" aria-hidden="true" />
            <span>{tOr('nav.map', 'Map')}</span>
          </button>
        )}
        {currentTab !== 'languages' && (
          <button
            type="button"
            onClick={() => onSelectTab('languages')}
            className={jumpBtnClass}
          >
            <Languages className="w-3 h-3" aria-hidden="true" />
            <span>{tOr('nav.languages', 'Languages')}</span>
          </button>
        )}
        {currentTab !== 'pillars' && (
          <button
            type="button"
            onClick={() => onSelectTab('pillars')}
            className={jumpBtnClass}
          >
            <Layers className="w-3 h-3" aria-hidden="true" />
            <span>{e('pillars_short')}</span>
          </button>
        )}
        <button
          type="button"
          onClick={clearFocus}
          aria-label={e('clear_aria')}
          title={e('clear_aria')}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-2xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          <X className="w-3 h-3" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">{tOr('explore.clear', 'Clear')}</span>
        </button>
      </div>
    </aside>
  );
};

export default ActiveFocusBanner;
