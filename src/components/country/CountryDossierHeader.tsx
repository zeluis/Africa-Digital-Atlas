import React from 'react';
import { AlertTriangle, ArrowLeft, FileText, Star, Volume2 } from 'lucide-react';
import { AtlasEntity } from '../../data/types';
import { formatGDP, formatHDI, formatPopulation } from '../../data/atlas-formatters';
import { type UnGeoschemeTonalPalette } from '../../data/unGeoschemeColors';
import {
  exportCountryDossierBibTeX,
  exportCountryDossierRIS,
  exportCountryIntelligenceBriefingPDF,
} from '../../utils/academicExport';
import { CountryFlag } from '../CountryFlag';
import { CountrySilhouette } from '../CountrySilhouette';
import { CountryHeaderInfo } from '../CountryHeaderInfo';
import { LiveOverridesBanner } from '../common/LiveOverridesBanner';
import {
  CountryHeroActionButtons,
  CountryHeroKpiGrid,
  CountryOfflineSummaryAside,
  CountryQualityAlertBanner,
} from './CountryHeroMetrics';
import type { LiveObservationDiff, LiveSyncStatus } from '../../hooks/useLiveObservationSync';

export interface CountryDossierHeaderProps {
  isCompact: boolean;
  isProvenanceTab: boolean;
  entity: AtlasEntity;
  regionPalette: UnGeoschemeTonalPalette;
  localizedRegion: string;
  isSpeakingName: boolean;
  isSaved: boolean;
  pop: number | null;
  gdp: number | null;
  gdpPerCapita: number | null;
  hdi: number | null;
  hdiCatLabel: string;
  hasDerivedLiveGdpPc: boolean;
  popLiveDiff?: LiveObservationDiff;
  gdpLiveDiff?: LiveObservationDiff;
  countryDiffs: LiveObservationDiff[];
  liveSyncStatus: LiveSyncStatus;
  qualityFlags: React.ComponentProps<typeof CountryQualityAlertBanner>['qualityFlags'];
  language: string;
  isRTL: boolean;
  offlineSummaryPack: React.ComponentProps<typeof CountryOfflineSummaryAside>['offlineSummaryPack'];
  onSpeakCountry: () => void;
  onToggleSave: () => void;
  onOpenFactsheet: () => void;
  onOpenCiteDossier: () => void;
  onSyncLive: () => void;
  onDismissStatus: () => void;
  onRevertDiffs: (diffs: LiveObservationDiff[]) => void;
  onViewProvenance: () => void;
  onBackToOverview: () => void;
  onSelectIndicator?: (indicatorId: string) => void;
  onNavigateObservatory: (target: string) => void;
  onNavigateTab?: (tab: string) => void;
  tOr: (key: string, enExact: string) => string;
}

export const CountryDossierHeader: React.FC<CountryDossierHeaderProps> = ({
  isCompact,
  isProvenanceTab,
  entity,
  regionPalette,
  localizedRegion,
  isSpeakingName,
  isSaved,
  pop,
  gdp,
  gdpPerCapita,
  hdi,
  hdiCatLabel,
  hasDerivedLiveGdpPc,
  popLiveDiff,
  gdpLiveDiff,
  countryDiffs,
  liveSyncStatus,
  qualityFlags,
  language,
  isRTL,
  offlineSummaryPack,
  onSpeakCountry,
  onToggleSave,
  onOpenFactsheet,
  onOpenCiteDossier,
  onSyncLive,
  onDismissStatus,
  onRevertDiffs,
  onViewProvenance,
  onBackToOverview,
  onSelectIndicator,
  onNavigateObservatory,
  onNavigateTab,
  tOr,
}) => {
  if (isCompact) {
    return (
      <header
        id="country-compact-header-bar"
        data-region={regionPalette.cssVarKey}
        className="relative md:sticky md:top-16 z-20 rounded-2xl border region-compact-border bg-white/95 dark:bg-zinc-950/95 px-4 py-3 shadow-xs backdrop-blur-md transition-colors"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <CountryFlag entityId={entity.id} size="sm" className="shadow-xs shrink-0" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base md:text-lg font-extrabold text-zinc-900 dark:text-zinc-100 font-display truncate">
                  {entity.name}
                </h1>
                <button
                  type="button"
                  onClick={onSpeakCountry}
                  className={`p-1 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                    isSpeakingName
                      ? 'bg-emerald-500 text-white border-emerald-600'
                      : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400'
                  }`}
                  title={isSpeakingName ? tOr('country.stop_pronounce', 'Stop pronunciation') : tOr('country.listen_pronounce', 'Listen to country name and capital pronunciation')}
                  aria-label={`${tOr('country.pronounce_aria', 'Pronounce')} ${entity.name}`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onToggleSave}
                  className={`p-1 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                    isSaved
                      ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-500 dark:text-amber-400'
                      : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 text-zinc-400 hover:text-amber-500 dark:hover:text-amber-400'
                  }`}
                  title={isSaved ? tOr('country.remove_saved', 'Remove from Saved Countries') : tOr('country.save_quick', 'Save Country to Quick Access')}
                  aria-label={isSaved ? tOr('country.remove_saved', 'Remove from Saved Countries') : tOr('country.save_quick', 'Save Country to Quick Access')}
                >
                  <Star className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-400 text-amber-500 dark:text-amber-400' : ''}`} />
                </button>
              </div>
              <p className="text-2xs text-zinc-600 dark:text-zinc-400 font-mono tabular-nums truncate">
                {entity.id} / {entity.iso2} · {localizedRegion} · {tOr('country.pop_short', 'Pop')} {formatPopulation(pop)} · {tOr('country.gdp_short', 'GDP')} {formatGDP(gdp)} · {tOr('country.hdi_short', 'HDI')} {formatHDI(hdi)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {qualityFlags.length > 0 && !isProvenanceTab && (
              <button
                type="button"
                onClick={onViewProvenance}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/70 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-2xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <AlertTriangle className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                <span>{tOr('country.audit_note_btn', 'Audit Note')}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenFactsheet}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-300 dark:hover:border-emerald-700 text-zinc-700 dark:text-zinc-200 hover:text-emerald-700 dark:hover:text-emerald-400 text-2xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              title={tOr('country.export_factsheet_title', 'Export 1-Page Executive Factsheet Brief')}
            >
              <FileText className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span>{tOr('country.factsheet_short', 'Factsheet')}</span>
            </button>
            <button
              type="button"
              onClick={() => exportCountryIntelligenceBriefingPDF(entity)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800/70 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/60 text-2xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              title={tOr('country.download_pdf_title', 'Download 2-Page Intelligence Dossier (PDF)')}
            >
              <FileText className="w-3 h-3 text-purple-600 dark:text-purple-400" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={() => exportCountryDossierBibTeX(entity)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:text-amber-700 dark:hover:text-amber-400 text-2xs font-mono font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              title={tOr('country.download_bib_title', 'Download BibTeX citation (.bib)')}
            >
              .bib
            </button>
            <button
              type="button"
              onClick={() => exportCountryDossierRIS(entity)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:text-purple-700 dark:hover:text-purple-400 text-2xs font-mono font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              title={tOr('country.download_ris_title', 'Download RIS reference (.ris)')}
            >
              .ris
            </button>
            <button
              type="button"
              onClick={onBackToOverview}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-2xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>{tOr('country.overview_short', 'Overview')}</span>
            </button>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header
      id="country-dossier-header-card"
      data-region={regionPalette.cssVarKey}
      className="density-card relative rounded-3xl p-6 md:p-8 shadow-sm overflow-hidden transition-all duration-300 region-header-card"
    >
      <div
        data-region={regionPalette.cssVarKey}
        className="pointer-events-none absolute -top-28 -left-28 w-96 h-96 rounded-full blur-3xl opacity-30 region-header-aura"
      />

      <div className="relative z-10 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6">
        <div className="flex-1 space-y-5">
          <div className="flex items-start gap-5">
            <CountryFlag entityId={entity.id} size="xl" className="shadow-md mt-1" />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl md:text-4xl font-extrabold text-zinc-900 dark:text-zinc-50 font-display">
                  {entity.name}
                </h1>
                <button
                  type="button"
                  onClick={onSpeakCountry}
                  className={`p-1.5 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                    isSpeakingName
                      ? 'bg-emerald-500 text-white border-emerald-600 shadow-xs'
                      : 'bg-white/90 dark:bg-zinc-900/90 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-300 dark:hover:border-emerald-600'
                  }`}
                  title={isSpeakingName ? tOr('country.stop_pronounce', 'Stop pronunciation') : tOr('country.listen_pronounce', 'Listen to country name and capital pronunciation')}
                  aria-label={`${tOr('country.pronounce_aria', 'Pronounce')} ${entity.name}`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onToggleSave}
                  className={`p-1.5 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                    isSaved
                      ? 'bg-amber-50 dark:bg-amber-950/80 border-amber-300 dark:border-amber-700 text-amber-600 dark:text-amber-300 shadow-xs'
                      : 'bg-white/90 dark:bg-zinc-900/90 border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-300 hover:text-amber-500 dark:hover:text-amber-300'
                  }`}
                  title={isSaved ? tOr('country.remove_saved', 'Remove from Saved Countries') : tOr('country.save_quick', 'Save Country to Quick Access')}
                  aria-label={isSaved ? tOr('country.remove_saved', 'Remove from Saved Countries') : tOr('country.save_quick', 'Save Country to Quick Access')}
                >
                  <Star className={`w-4 h-4 ${isSaved ? 'fill-amber-400 text-amber-500 dark:text-amber-300' : ''}`} />
                </button>

                <CountryHeroActionButtons
                  entity={entity}
                  isSyncing={liveSyncStatus.state === 'syncing'}
                  onOpenFactsheet={onOpenFactsheet}
                  onOpenCiteDossier={onOpenCiteDossier}
                  onSyncLive={onSyncLive}
                  tOr={tOr}
                />
              </div>

              <p className="text-xs md:text-sm text-zinc-700 dark:text-zinc-200 font-medium">
                {entity.officialName}
              </p>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 text-xs text-zinc-600 dark:text-zinc-300">
                <span className="font-mono font-semibold text-zinc-800 dark:text-zinc-100">{entity.id} / {entity.iso2}</span>
                <span aria-hidden="true">·</span>
                <span className={`font-semibold ${entity.sovereign ? 'text-emerald-800 dark:text-emerald-300' : 'text-indigo-800 dark:text-indigo-300'}`}>
                  {entity.sovereign
                    ? tOr('country.sovereign_member', 'Sovereign AU Member')
                    : tOr('country.autonomous_territory', 'Autonomous Territory')}
                </span>
                <span aria-hidden="true">·</span>
                <span className={`font-semibold ${regionPalette.badge.text}`}>{localizedRegion}</span>
                {entity.blocs.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-2xs text-zinc-700 dark:text-zinc-300">
                      {entity.blocs.join(' · ')}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <CountryHeroKpiGrid
            entity={entity}
            pop={pop}
            gdp={gdp}
            gdpPerCapita={gdpPerCapita}
            hdi={hdi}
            hdiCatLabel={hdiCatLabel}
            hasDerivedLiveGdpPc={hasDerivedLiveGdpPc}
            popLiveDiff={popLiveDiff}
            gdpLiveDiff={gdpLiveDiff}
            onSelectIndicator={onSelectIndicator}
            onNavigateObservatory={onNavigateObservatory}
            tOr={tOr}
          />
        </div>

        <div className="flex-shrink-0 flex items-center justify-center lg:justify-end">
          <CountrySilhouette entityId={entity.id} size="header" />
        </div>
      </div>

      <div className="pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80">
        <CountryHeaderInfo entityId={entity.id} />
      </div>

      <CountryOfflineSummaryAside
        entity={entity}
        language={language}
        isRTL={isRTL}
        offlineSummaryPack={offlineSummaryPack}
      />

      <LiveOverridesBanner
        diffs={countryDiffs}
        syncStatus={liveSyncStatus}
        onDismissStatus={onDismissStatus}
        onRevertDiffs={onRevertDiffs}
        onNavigateTab={onNavigateTab}
      />

      <CountryQualityAlertBanner
        qualityFlags={qualityFlags}
        onViewProvenance={onViewProvenance}
        tOr={tOr}
      />
    </header>
  );
};

export default CountryDossierHeader;
