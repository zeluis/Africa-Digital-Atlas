import React from 'react';
import { m } from 'motion/react';
import { BookOpen, Compass, ExternalLink, Star, TableProperties } from 'lucide-react';
import { SPRING_TACTILE } from '../../utils/motion';
import { AfricanRegion } from '../../data/types';
import { RegionSummary } from '../../data/atlas-selectors';
import { RegionalWikiDossier } from '../../data/wikipediaRegionalAtlas';
import { getRegionTonalPalette, type UnGeoschemeTonalPalette } from '../../data/unGeoschemeColors';
import { REGION_KEY_MAP } from '../../data/countryMetadataI18n';
import { formatPopulation, formatGDP } from '../../data/atlas-formatters';
import { AtlasTabList } from '../common/AtlasTabList';
import { LiveOverridesBanner } from '../common/LiveOverridesBanner';
import { RegionalSilhouette } from '../RegionalSilhouette';
import { RegionalQuickMetrics } from './RegionalQuickMetrics';
import type { LiveObservationDiff, LiveSyncStatus } from '../../hooks/useLiveObservationSync';

export interface RegionalSortedMemberCountry {
  id: string;
  name: string;
  capital: string;
  gdp: number | null;
  pop: number | null;
  hdi: number | null;
  gdpPerCapita: number | null;
}

export interface RegionalSelectorPanelProps {
  allFiveRegions: AfricanRegion[];
  regionalSummaries: RegionSummary[];
  viewMode: 'region-dossier' | 'matrix';
  selectedRegion: AfricanRegion;
  prefersReducedMotion: boolean;
  onSelectRegion: (reg: AfricanRegion) => void;
  onSelectMatrix: () => void;
  tOr: (key: string, enExact: string) => string;
}

export const RegionalSelectorPanel: React.FC<RegionalSelectorPanelProps> = ({
  allFiveRegions,
  regionalSummaries,
  viewMode,
  selectedRegion,
  prefersReducedMotion,
  onSelectRegion,
  onSelectMatrix,
  tOr,
}) => (
  <div
    id="regional-selector-panel"
    className="density-card-sm rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 sm:p-5 shadow-sm transition-all"
  >
    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
      <div className="space-y-1">
        <span className="text-2xs font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-emerald-500" />
          {tOr('nav.regions', 'African Regional Portal')} · {tOr('regional.geoscheme_m49', 'UN Geoscheme M49')}
        </span>
        <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
          {tOr('regional.select_prompt', 'Select an African Region or Comparative Matrix:')}
        </div>
      </div>

      <AtlasTabList
        ariaLabel={tOr('regional.select_dossier_aria', 'Select regional dossier')}
        value={viewMode === 'matrix' ? '__matrix__' : selectedRegion}
        onChange={(val) => {
          if (val === '__matrix__') {
            onSelectMatrix();
          } else {
            onSelectRegion(val as AfricanRegion);
          }
        }}
        className="flex flex-wrap items-center gap-2 w-full lg:w-auto"
        items={[
          ...allFiveRegions.map((reg) => {
            const tonal = getRegionTonalPalette(reg);
            const summary = regionalSummaries.find((r) => r.region === reg);
            return {
              id: reg,
              tabId: `btn-region-${reg.toLowerCase().replace(/\s+/g, '-')}`,
              controlsId: 'regional-main-tabpanel',
              label: (
                <>
                  <span
                    className={`relative z-10 w-2.5 h-2.5 rounded-full shrink-0 shadow-xs ${tonal.badge.dot}`}
                  />
                  <span className="relative z-10">{tOr(REGION_KEY_MAP[reg], reg)}</span>
                  <span className="relative z-10 text-3xs font-mono tabular-nums opacity-70 font-normal">
                    ({summary?.countryCount || 0})
                  </span>
                </>
              ),
            };
          }),
          {
            id: '__matrix__',
            tabId: 'btn-regional-matrix-all',
            controlsId: 'regional-main-tabpanel',
            label: (
              <>
                <TableProperties className="relative z-10 w-3.5 h-3.5 text-emerald-500" />
                <span className="relative z-10">{tOr('regional.matrix_tab', 'Comparative Matrix (All Regions & Blocs)')}</span>
              </>
            ),
          },
        ]}
        getTabClassName={(item, isSelected) => {
          if (item.id === '__matrix__') {
            return `relative inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold cursor-pointer select-none transition-colors duration-150 border border-zinc-200 dark:border-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              isSelected
                ? 'text-white dark:text-zinc-950 font-bold shadow-xs'
                : 'bg-zinc-100 dark:bg-zinc-900/90 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800'
            }`;
          }
          const tonal = getRegionTonalPalette(item.id as AfricanRegion);
          return `relative inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-semibold cursor-pointer select-none transition-colors duration-150 border border-zinc-200 dark:border-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
            isSelected
              ? `${tonal.badge.text} font-bold shadow-xs`
              : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`;
        }}
        renderActiveIndicator={(item) => {
          if (item.id === '__matrix__') {
            return prefersReducedMotion ? (
              <span className="absolute inset-0 rounded-2xl bg-zinc-900 dark:bg-zinc-100 border border-zinc-900 dark:border-zinc-100 shadow-xs" aria-hidden="true" />
            ) : (
              <m.div
                layoutId="regionalActiveSelector"
                className="absolute inset-0 rounded-2xl bg-zinc-900 dark:bg-zinc-100 border border-zinc-900 dark:border-zinc-100 shadow-xs"
                transition={SPRING_TACTILE}
              />
            );
          }
          const tonal = getRegionTonalPalette(item.id as AfricanRegion);
          return prefersReducedMotion ? (
            <span className={`absolute inset-0 rounded-2xl ${tonal.badge.bg} ${tonal.badge.border} border shadow-xs`} aria-hidden="true" />
          ) : (
            <m.div
              layoutId="regionalActiveSelector"
              className={`absolute inset-0 rounded-2xl ${tonal.badge.bg} ${tonal.badge.border} border shadow-xs`}
              transition={SPRING_TACTILE}
            />
          );
        }}
        renderItem={({ item, activeIndicator }) => (
          <>
            {activeIndicator}
            {item.label}
          </>
        )}
      />
    </div>
  </div>
);

export interface RegionalHeaderPanelProps {
  isOverview: boolean;
  selectedRegion: AfricanRegion;
  selectedRegionTonal: UnGeoschemeTonalPalette;
  selectedRegionCalmClass: string;
  currentRegionSummary: RegionSummary;
  wikiDossier: RegionalWikiDossier;
  sortedMemberCountries: RegionalSortedMemberCountry[];
  regionDiffs: LiveObservationDiff[];
  liveSyncStatus: LiveSyncStatus;
  isSaved: boolean;
  onToggleSave: () => void;
  onSyncLive: () => void;
  onDismissStatus: () => void;
  onRevertDiffs: (diffs: LiveObservationDiff[]) => void;
  onBackToOverview: () => void;
  onSelectCountry: (entityId: string) => void;
  onNavigateTab?: (tab: string) => void;
  tOr: (key: string, enExact: string) => string;
}

export const RegionalHeaderPanel: React.FC<RegionalHeaderPanelProps> = ({
  isOverview,
  selectedRegion,
  selectedRegionTonal,
  selectedRegionCalmClass,
  currentRegionSummary,
  wikiDossier,
  sortedMemberCountries,
  regionDiffs,
  liveSyncStatus,
  isSaved,
  onToggleSave,
  onSyncLive,
  onDismissStatus,
  onRevertDiffs,
  onBackToOverview,
  onSelectCountry,
  onNavigateTab,
  tOr,
}) => {
  const regionLabel = tOr(REGION_KEY_MAP[selectedRegion], selectedRegion);
  const saveAria = isSaved
    ? `${tOr('inspector.remove_saved', 'Remove from Saved Workspace')}: ${regionLabel}`
    : `${tOr('inspector.save_workspace', 'Pin to Saved Workspace')}: ${regionLabel}`;
  const saveTitle = isSaved
    ? tOr('inspector.remove_saved', 'Remove from Saved Workspace')
    : tOr('inspector.save_workspace', 'Pin to Saved Workspace');

  if (isOverview) {
    return (
      <div
        id="region-intro-hero"
        className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-gradient-to-br from-zinc-50 via-white to-zinc-100 dark:from-zinc-900/90 dark:via-zinc-950 dark:to-zinc-950 p-6 md:p-8 shadow-sm relative overflow-hidden"
      >
        <div
          aria-hidden="true"
          className={`absolute -top-24 -left-24 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-20 dark:opacity-25 ${selectedRegionTonal.badge.dot}`}
        />

        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-8 relative z-10">
          <div className="flex-1 space-y-4 max-w-3xl">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-zinc-600 dark:text-zinc-400">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`font-bold ${selectedRegionTonal.badge.text}`}>
                  UN M49: {wikiDossier.m49Code}
                </span>
                <span aria-hidden="true">·</span>
                <span>{wikiDossier.auRegion}</span>
                <span aria-hidden="true">·</span>
                <span>{currentRegionSummary.countryCount} {tOr('regional.member_states_suffix', 'Member States & Territories')}</span>
              </div>
              <button
                type="button"
                onClick={onToggleSave}
                aria-pressed={isSaved}
                aria-label={saveAria}
                title={saveTitle}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-2xs font-sans font-semibold transition-colors cursor-pointer ${
                  isSaved
                    ? 'bg-amber-500/15 border-amber-500/50 text-amber-800 dark:text-amber-300'
                    : 'bg-white/80 hover:bg-white dark:bg-zinc-900 dark:hover:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-500 text-amber-500' : ''}`} />
                <span>{isSaved ? tOr('explore.saved_label', 'Saved') : tOr('country.save_quick', 'Save')}</span>
              </button>
            </div>

            <div>
              <h1 className="text-3xl md:text-5xl font-black text-zinc-900 dark:text-zinc-100 font-display tracking-tight">
                {regionLabel}
              </h1>
              <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400 mt-1 font-medium">
                {tOr('regional.hero_subtitle', 'Geographic, Economic, and Demographic Division of the African Continent')}
              </p>
            </div>

            <div
              className={`density-card-sm p-4 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs space-y-2.5 transition-colors ${selectedRegionCalmClass}`}
            >
              <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-3xs">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  {tOr('regional.wiki_overview', 'Wikipedia Encyclopedic Overview')}
                </span>
                <a
                  href={wikiDossier.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-2xs font-mono text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  <span>{tOr('regional.article_prefix', 'Article:')} {wikiDossier.canonicalTitle}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <p className="density-prose text-xs md:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {wikiDossier.extract}
              </p>
            </div>

            <RegionalQuickMetrics
              selectedRegion={selectedRegion}
              wikiDossier={wikiDossier}
              totalGdp={currentRegionSummary.totalGdp}
              totalPopulation={currentRegionSummary.totalPopulation}
              averageHdi={currentRegionSummary.averageHdi}
              memberCountries={sortedMemberCountries}
              isSyncing={liveSyncStatus.state === 'syncing'}
              onSyncLive={onSyncLive}
              onNavigateTab={onNavigateTab}
              tOr={tOr}
            />

            <LiveOverridesBanner
              diffs={regionDiffs}
              syncStatus={liveSyncStatus}
              onDismissStatus={onDismissStatus}
              onRevertDiffs={onRevertDiffs}
              onNavigateTab={onNavigateTab}
              includeEntityInSummary
              className="pt-1"
            />
          </div>

          <div className="flex-shrink-0 flex items-center justify-center lg:justify-end">
            <RegionalSilhouette
              region={selectedRegion}
              size="header"
              onSelectCountry={onSelectCountry}
              showMemberList={false}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative md:sticky md:top-16 z-20 p-3 sm:p-4 rounded-2xl bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className={`w-3 h-3 rounded-full shrink-0 ${selectedRegionTonal.badge.dot}`} />
        <div className="min-w-0">
          <h1 className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-zinc-100 font-display truncate">
            {regionLabel}
          </h1>
          <p className="text-2xs font-mono text-zinc-500 dark:text-zinc-400 truncate tabular-nums">
            UN M49 {wikiDossier.m49Code} · {currentRegionSummary.countryCount} {tOr('overview.states_unit', 'States')} · {formatGDP(currentRegionSummary.totalGdp)} · {formatPopulation(currentRegionSummary.totalPopulation)}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleSave}
          aria-pressed={isSaved}
          aria-label={saveAria}
          title={saveTitle}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border text-2xs font-semibold transition-colors cursor-pointer ${
            isSaved
              ? 'bg-amber-500/15 border-amber-500/50 text-amber-800 dark:text-amber-300'
              : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
          }`}
        >
          <Star className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-500 text-amber-500' : ''}`} />
          <span>{isSaved ? tOr('explore.saved_label', 'Saved') : tOr('country.save_quick', 'Save')}</span>
        </button>
        <button
          type="button"
          onClick={onBackToOverview}
          className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer shrink-0"
        >
          {tOr('regional.full_overview', '← Full Regional Overview')}
        </button>
      </div>
    </div>
  );
};

export default RegionalHeaderPanel;
