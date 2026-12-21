import React from 'react';
import { AlertTriangle, BookOpen, FileDown, FileText, RefreshCw } from 'lucide-react';
import { atlas } from '../../data/atlas-store';
import {
  formatPopulation,
  formatGDP,
  formatCurrency,
  formatHDI,
} from '../../data/atlas-formatters';
import {
  exportCountryIntelligenceBriefingPDF,
  exportCountryDossierBibTeX,
  exportCountryDossierRIS,
} from '../../utils/academicExport';
import { MicroSparkline } from '../common/MicroSparkline';
import { DataSourceBadge } from '../DataSourceBadge';
import {
  getOfflineCountrySummary,
  type OfflineLanguageSummaryPack,
} from '../../i18n/offlineSummariesLoader';
import type { AtlasEntity, QualityFlag } from '../../data/types';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface LivePeriodDiffLike {
  override: {
    period: string | number;
  };
}

export interface CountryHeroKpiGridProps {
  entity: AtlasEntity;
  pop: number | null;
  gdp: number | null;
  gdpPerCapita: number | null;
  hdi: number | null;
  hdiCatLabel: string;
  hasDerivedLiveGdpPc: boolean;
  popLiveDiff?: LivePeriodDiffLike;
  gdpLiveDiff?: LivePeriodDiffLike;
  onSelectIndicator?: (indicatorId: string) => void;
  onNavigateObservatory: (target: string) => void;
  tOr: (key: string, enExact: string) => string;
}

export const CountryHeroKpiGrid: React.FC<CountryHeroKpiGridProps> = ({
  entity,
  pop,
  gdp,
  gdpPerCapita,
  hdi,
  hdiCatLabel,
  hasDerivedLiveGdpPc,
  popLiveDiff,
  gdpLiveDiff,
  onSelectIndicator,
  onNavigateObservatory,
  tOr,
}) => {
  const ind = useLocaleNamespace('indicators');
  return (
    <div className="density-grid density-kpi grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-800 p-3.5 rounded-2xl shadow-xs">
      <div className="space-y-0.5">
        <div className="flex items-center justify-between">
          <span className="text-3xs uppercase font-bold text-zinc-500 dark:text-zinc-400 font-mono tracking-wider">
            {tOr('country.population_label', 'Population')}
          </span>
          {atlas.getObservations(entity.id, 'SP.POP.TOTL').length > 1 && (
            <MicroSparkline
              data={atlas
                .getObservations(entity.id, 'SP.POP.TOTL')
                .map((o) => o.value)
                .filter((v): v is number => v !== null)}
              width={44}
              height={14}
              color="#059669"
            />
          )}
        </div>
        <div className="font-mono font-bold text-sm text-zinc-900 dark:text-zinc-50 tabular-nums">
          {formatPopulation(pop)}
        </div>
        <div className="flex items-center justify-between gap-1 flex-wrap">
          <DataSourceBadge entityId={entity.id} indicatorId="SP.POP.TOTL" />
          <button
            type="button"
            onClick={() =>
              onSelectIndicator
                ? onSelectIndicator('SP.POP.TOTL')
                : onNavigateObservatory('analytics?indicator=SP.POP.TOTL')
            }
            className="text-3xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            aria-label={tOr('country.rankings_pop_aria', 'Analyze Population rankings across Africa')}
          >
            {tOr('country.rankings_link', 'Rankings ↗')}
          </button>
        </div>
      </div>

      <div className="space-y-0.5">
        <div className="flex items-center justify-between">
          <span className="text-3xs uppercase font-bold text-zinc-500 dark:text-zinc-400 font-mono tracking-wider">
            {tOr('country.nominal_gdp_label', 'Nominal GDP')}
          </span>
          {atlas.getObservations(entity.id, 'NY.GDP.MKTP.CD').length > 1 && (
            <MicroSparkline
              data={atlas
                .getObservations(entity.id, 'NY.GDP.MKTP.CD')
                .map((o) => o.value)
                .filter((v): v is number => v !== null)}
              width={44}
              height={14}
              color="#0284c7"
            />
          )}
        </div>
        <div className="font-mono font-bold text-sm text-cyan-700 dark:text-cyan-300 tabular-nums">
          {formatGDP(gdp)}
        </div>
        <div className="flex items-center justify-between gap-1 flex-wrap">
          <DataSourceBadge entityId={entity.id} indicatorId="NY.GDP.MKTP.CD" />
          <button
            type="button"
            onClick={() =>
              onSelectIndicator
                ? onSelectIndicator('NY.GDP.MKTP.CD')
                : onNavigateObservatory('analytics?indicator=NY.GDP.MKTP.CD')
            }
            className="text-3xs font-mono font-semibold text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            aria-label={tOr('country.rankings_gdp_aria', 'Analyze Nominal GDP rankings across Africa')}
          >
            {tOr('country.rankings_link', 'Rankings ↗')}
          </button>
        </div>
      </div>

      <div className="space-y-0.5">
        <span className="text-3xs uppercase font-bold text-zinc-500 dark:text-zinc-400 font-mono tracking-wider">
          {tOr('country.gdp_per_capita_label', 'GDP Per Capita')}
        </span>
        <div className="font-mono font-bold text-sm text-emerald-700 dark:text-emerald-300 tabular-nums">
          {formatCurrency(gdpPerCapita)}
        </div>
        <div className="flex items-center justify-between gap-1 flex-wrap">
          <span
            className={`text-3xs font-mono ${
              hasDerivedLiveGdpPc
                ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
            title={
              hasDerivedLiveGdpPc
                ? ind('ch_ov.live_override_tip').replace(
                    '{periods}',
                    [
                      popLiveDiff ? `${ind('ch_ov.pop_short')} ${popLiveDiff.override.period}` : '',
                      gdpLiveDiff ? `${ind('ch_ov.gdp_short')} ${gdpLiveDiff.override.period}` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')
                  )
                : tOr('country.gdp_pc_calc_title', 'Calculated from latest Nominal GDP and Population series')
            }
          >
            {hasDerivedLiveGdpPc
              ? tOr('country.live_derived', 'Live-Derived')
              : tOr('country.calculated', 'Calculated')}
          </span>
          <button
            type="button"
            onClick={() => onNavigateObservatory('map?metric=NY.GDP.PCAP.CD')}
            className="text-3xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            aria-label={tOr('country.view_gdp_pc_map_aria', 'View GDP Per Capita on continental map')}
          >
            {tOr('country.map_link', 'Map ↗')}
          </button>
        </div>
      </div>

      <div className="space-y-0.5">
        <span className="text-3xs uppercase font-bold text-zinc-500 dark:text-zinc-400 font-mono tracking-wider">
          {tOr('country.hdi_label', 'Human Dev. (HDI)')}
        </span>
        <div className="font-mono font-bold text-sm text-amber-700 dark:text-amber-300 tabular-nums">
          {formatHDI(hdi)}
        </div>
        <div className="flex items-center justify-between gap-1 flex-wrap">
          <span className="text-2xs font-sans font-semibold text-zinc-600 dark:text-zinc-300">
            {hdiCatLabel.split(' ')[0]} {tOr('country.dev_suffix', 'Development')}
          </span>
          <button
            type="button"
            onClick={() =>
              onSelectIndicator
                ? onSelectIndicator('UNDP.HDI.INDEX')
                : onNavigateObservatory('analytics?indicator=UNDP.HDI.INDEX')
            }
            className="text-3xs font-mono font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            aria-label={tOr('country.rankings_hdi_aria', 'Analyze HDI rankings across Africa')}
          >
            {tOr('country.rankings_link', 'Rankings ↗')}
          </button>
        </div>
      </div>
    </div>
  );
};

export interface CountryOfflineAndQualityProps {
  entity: AtlasEntity;
  language: string;
  isRTL: boolean;
  offlineSummaryPack: OfflineLanguageSummaryPack | null;
  qualityFlags: QualityFlag[];
  onViewProvenance: () => void;
  tOr: (key: string, enExact: string) => string;
}

export const CountryOfflineSummaryAside: React.FC<
  Pick<CountryOfflineAndQualityProps, 'entity' | 'language' | 'isRTL' | 'offlineSummaryPack'>
> = ({ entity, language, isRTL, offlineSummaryPack }) => {
  if (!offlineSummaryPack || language === 'en') return null;
  const countryBrief = getOfflineCountrySummary(offlineSummaryPack, entity);
  if (!countryBrief) return null;

  return (
    <aside
      aria-label={countryBrief.headline}
      dir={isRTL ? 'rtl' : 'ltr'}
      lang={offlineSummaryPack.lang}
      className="mt-4 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/60 bg-white/80 dark:bg-zinc-900/70 p-3.5 space-y-1.5 text-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-2xs">
        <span className="font-bold text-emerald-900 dark:text-emerald-300">
          {countryBrief.headline}
        </span>
        <span className="text-zinc-500 dark:text-zinc-400">
          {offlineSummaryPack.badgeLabel} · {offlineSummaryPack.cachedHint}
        </span>
      </div>
      <p className="text-zinc-800 dark:text-zinc-200 leading-relaxed">
        {countryBrief.narrative}
      </p>
    </aside>
  );
};

export const CountryQualityAlertBanner: React.FC<
  Pick<CountryOfflineAndQualityProps, 'qualityFlags' | 'onViewProvenance' | 'tOr'>
> = ({ qualityFlags, onViewProvenance, tOr }) => {
  if (qualityFlags.length === 0) return null;
  return (
    <div className="mt-6 rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/90 dark:bg-amber-950/60 p-3.5 flex items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-2.5 text-amber-900 dark:text-amber-200">
        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
        <span>
          <strong>{tOr('country.reconciliation_note', 'Data Reconciliation Note:')}</strong>{' '}
          {qualityFlags[0].description}
        </span>
      </div>
      <button
        type="button"
        onClick={onViewProvenance}
        className="text-amber-800 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-100 font-semibold underline underline-offset-2 flex-shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
      >
        {tOr('country.provenance_audit_link', 'View Provenance Audit →')}
      </button>
    </div>
  );
};

export interface CountryHeroActionButtonsProps {
  entity: AtlasEntity;
  isSyncing: boolean;
  onOpenFactsheet: () => void;
  onOpenCiteDossier: () => void;
  onSyncLive: () => void;
  tOr: (key: string, enExact: string) => string;
}

export const CountryHeroActionButtons: React.FC<CountryHeroActionButtonsProps> = ({
  entity,
  isSyncing,
  onOpenFactsheet,
  onOpenCiteDossier,
  onSyncLive,
  tOr,
}) => (
  <>
    <button
      type="button"
      onClick={onOpenFactsheet}
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-700 hover:border-emerald-300 dark:hover:border-emerald-600 text-zinc-700 dark:text-zinc-200 hover:text-emerald-700 dark:hover:text-emerald-300 text-xs font-semibold shadow-xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      title={tOr('country.export_factsheet_title', 'Export 1-Page Executive Factsheet Brief')}
    >
      <FileText className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
      <span>{tOr('country.factsheet', '1-Page Factsheet')}</span>
    </button>

    <button
      type="button"
      onClick={() =>
        exportCountryIntelligenceBriefingPDF(entity, { headerElementId: 'country-dossier-header-card' })
      }
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 text-xs font-semibold shadow-xs transition-all cursor-pointer hover:bg-purple-100 dark:hover:bg-purple-900/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      title={tOr('country.download_pdf_title', 'Download 2-Page Intelligence Dossier (PDF)')}
    >
      <FileText className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
      <span>{tOr('country.two_page_pdf', '2-Page Dossier (PDF)')}</span>
    </button>

    <button
      type="button"
      onClick={() => exportCountryDossierBibTeX(entity)}
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:text-amber-700 dark:hover:text-amber-300 text-xs font-mono font-semibold shadow-xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      title={tOr('country.download_bib_title', 'Download BibTeX citation (.bib)')}
    >
      <FileDown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
      <span>.bib</span>
    </button>

    <button
      type="button"
      onClick={() => exportCountryDossierRIS(entity)}
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:text-purple-700 dark:hover:text-purple-300 text-xs font-mono font-semibold shadow-xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      title={tOr('country.download_ris_title', 'Download RIS reference (.ris)')}
    >
      <FileDown className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
      <span>.ris</span>
    </button>

    <button
      type="button"
      onClick={onOpenCiteDossier}
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-xs font-semibold shadow-xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      title={tOr('country.cite_export', 'Cite / Export Dossier')}
    >
      <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
      <span>{tOr('country.cite_export', 'Cite / Export Dossier')}</span>
    </button>

    <button
      type="button"
      onClick={onSyncLive}
      disabled={isSyncing}
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-700 hover:border-emerald-300 dark:hover:border-emerald-600 text-zinc-700 dark:text-zinc-200 hover:text-emerald-700 dark:hover:text-emerald-300 text-xs font-semibold shadow-xs transition-all cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      title={`${tOr('country.sync_live_title', 'Sync live indicators (World Bank, IMF, WHO) for')} ${entity.name}`}
    >
      <RefreshCw
        className={`w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 ${
          isSyncing ? 'motion-safe:animate-spin' : ''
        }`}
      />
      <span>{isSyncing ? tOr('country.syncing', 'Syncing…') : tOr('country.sync_live', 'Sync Live APIs')}</span>
    </button>
  </>
);

export default CountryHeroKpiGrid;
