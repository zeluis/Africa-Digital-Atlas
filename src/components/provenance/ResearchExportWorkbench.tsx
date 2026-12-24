import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  FileCode,
  FileSpreadsheet,
  HardDrive,
  Layers,
  Scale,
} from 'lucide-react';
import {
  exportAcademicBibtex,
  exportCountriesToCsv,
  exportCountriesToJson,
  exportSlaveVoyagesToCsv,
} from '../../utils/exportUtils';
import {
  ExtendedArchivePinStatus,
  OFFLINE_PIN_CHANGED_EVENT,
  OfflineArchiveTierId,
  OfflinePinProgress,
  getExtendedArchivePinStatus,
  getStorageEstimate,
  isExtendedArchivePinSupported,
  pinExtendedOfflineArchive,
  pinOfflineArchiveTier,
  unpinExtendedOfflineArchive,
  unpinOfflineArchiveTier,
} from '../../utils/offlineArchivePin';
import { useTOr, useLocaleNamespace, useFormatNumber } from '../../i18n/LanguageContext';

export const ResearchExportWorkbench: React.FC = () => {
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  const fmtNum = useFormatNumber();
  const [archivePinStatus, setArchivePinStatus] = useState<ExtendedArchivePinStatus | null>(null);
  const [storageEstimate, setStorageEstimate] = useState<{ usageMB: number; quotaMB: number } | null>(null);
  const [isPinningArchive, setIsPinningArchive] = useState(false);
  const [pinProgress, setPinProgress] = useState<OfflinePinProgress | null>(null);

  useEffect(() => {
    let active = true;
    const loadMetrics = () => {
      getExtendedArchivePinStatus()
        .then((status) => {
          if (active) setArchivePinStatus(status);
        })
        .catch(() => {});
      getStorageEstimate()
        .then((est) => {
          if (active && est) setStorageEstimate(est);
        })
        .catch(() => {});
    };
    loadMetrics();
    window.addEventListener(OFFLINE_PIN_CHANGED_EVENT, loadMetrics);
    return () => {
      active = false;
      window.removeEventListener(OFFLINE_PIN_CHANGED_EVENT, loadMetrics);
    };
  }, []);

  const refreshArchiveMetrics = async () => {
    const [updated, est] = await Promise.all([
      getExtendedArchivePinStatus(),
      getStorageEstimate(),
    ]);
    setArchivePinStatus(updated);
    if (est) setStorageEstimate(est);
  };

  const handlePinExtendedArchive = async () => {
    if (!isExtendedArchivePinSupported() || isPinningArchive) return;
    setIsPinningArchive(true);
    setPinProgress({ completed: 0, total: 1, currentLabel: tOr('quality.preparing_bundles', 'Preparing offline bundles') });
    try {
      await pinExtendedOfflineArchive({
        onProgress: (prog) => setPinProgress(prog),
      });
      await refreshArchiveMetrics();
    } finally {
      setIsPinningArchive(false);
      setPinProgress(null);
    }
  };

  const handlePinTier = async (tierId: OfflineArchiveTierId) => {
    if (!isExtendedArchivePinSupported() || isPinningArchive) return;
    setIsPinningArchive(true);
    setPinProgress({ completed: 0, total: 1, currentLabel: tOr('quality.preparing_bundle', 'Preparing bundle'), tierId });
    try {
      await pinOfflineArchiveTier(tierId, (prog) => setPinProgress(prog));
      await refreshArchiveMetrics();
    } finally {
      setIsPinningArchive(false);
      setPinProgress(null);
    }
  };

  const handleUnpinTier = async (tierId: OfflineArchiveTierId) => {
    if (!isExtendedArchivePinSupported() || isPinningArchive) return;
    setIsPinningArchive(true);
    try {
      await unpinOfflineArchiveTier(tierId);
      await refreshArchiveMetrics();
    } finally {
      setIsPinningArchive(false);
    }
  };

  const handleUnpinExtendedArchive = async () => {
    if (!isExtendedArchivePinSupported() || isPinningArchive) return;
    setIsPinningArchive(true);
    try {
      await unpinExtendedOfflineArchive();
      await refreshArchiveMetrics();
    } finally {
      setIsPinningArchive(false);
    }
  };

  return (
    <div className="rounded-3xl border border-report-border dark:border-report-border-dark bg-parchment dark:bg-[#1E201B] p-6 md:p-8 space-y-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2DAD0] dark:border-report-border-dark pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#3F6955]/10 text-[#3F6955] dark:text-[#6EA88F] text-2xs font-mono font-semibold mb-1">
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>{tOr('quality.workbench_eyebrow', 'RESEARCH DATA WORKBENCH')}</span>
          </div>
          <h3 className="font-serif text-xl font-bold text-[#1E1E1C] dark:text-parchment">
            {tOr('quality.workbench_title', 'Empirical Data & Citation Export Engine')}
          </h3>
          <p className="text-xs text-[#66665E] dark:text-report-muted-dark mt-0.5">
            {e('quality.workbench_subtitle')}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: 54 Countries Master CSV */}
        <div className="rounded-2xl border border-[#E2DAD0] dark:border-report-border-dark bg-white dark:bg-[#151613] p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-9 h-9 rounded-xl bg-[#3F6955]/10 flex items-center justify-center text-[#3F6955] dark:text-[#6EA88F]">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-sm text-[#1E1E1C] dark:text-parchment">{tOr('quality.export_csv_title', '54 Nations Master Matrix')}</h4>
            <p className="text-xs text-[#66665E] dark:text-report-muted-dark leading-relaxed">
              {e('quality.export_csv_desc')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => exportCountriesToCsv()}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#2D2926] dark:bg-parchment text-parchment dark:text-report-ink text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> {tOr('quality.download_csv', 'Download CSV (.csv)')}
          </button>
        </div>

        {/* Card 2: Structured JSON Catalog */}
        <div className="rounded-2xl border border-[#E2DAD0] dark:border-report-border-dark bg-white dark:bg-[#151613] p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-9 h-9 rounded-xl bg-[#3B5B75]/10 flex items-center justify-center text-[#3B5B75] dark:text-[#8BB4D9]">
              <FileCode className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-sm text-[#1E1E1C] dark:text-parchment">{tOr('quality.export_json_title', 'Complete JSON Catalog')}</h4>
            <p className="text-xs text-[#66665E] dark:text-report-muted-dark leading-relaxed">
              {e('quality.export_json_desc')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => exportCountriesToJson()}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#2D2926] dark:bg-parchment text-parchment dark:text-report-ink text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> {tOr('quality.download_json', 'Download JSON (.json)')}
          </button>
        </div>

        {/* Card 3: SlaveVoyages Regional Flows */}
        <div className="rounded-2xl border border-[#E2DAD0] dark:border-report-border-dark bg-white dark:bg-[#151613] p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-9 h-9 rounded-xl bg-[#A64E3E]/10 flex items-center justify-center text-[#A64E3E] dark:text-[#E27A68]">
              <Layers className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-sm text-[#1E1E1C] dark:text-parchment">{tOr('quality.export_voyages_title', 'SlaveVoyages Matrix')}</h4>
            <p className="text-xs text-[#66665E] dark:text-report-muted-dark leading-relaxed">
              {e('quality.export_voyages_desc')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => exportSlaveVoyagesToCsv()}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#2D2926] dark:bg-parchment text-parchment dark:text-report-ink text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> {tOr('quality.download_csv', 'Download CSV (.csv)')}
          </button>
        </div>

        {/* Card 4: Academic BibTeX Citations */}
        <div className="rounded-2xl border border-[#E2DAD0] dark:border-report-border-dark bg-white dark:bg-[#151613] p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-9 h-9 rounded-xl bg-[#9E6A2E]/10 flex items-center justify-center text-[#9E6A2E] dark:text-[#E0A865]">
              <BookOpen className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-sm text-[#1E1E1C] dark:text-parchment">{tOr('quality.export_bibtex_title', 'BibTeX Citations')}</h4>
            <p className="text-xs text-[#66665E] dark:text-report-muted-dark leading-relaxed">
              {e('quality.export_bibtex_desc')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => exportAcademicBibtex()}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#2D2926] dark:bg-parchment text-parchment dark:text-report-ink text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> {tOr('quality.download_bibtex', 'Download BibTeX (.bib)')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
        <div className="rounded-2xl border border-[#E2DAD0] dark:border-report-border-dark bg-white dark:bg-[#151613] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1E1E1C] dark:text-parchment">
                <HardDrive className="w-4 h-4 text-[#3F6955] dark:text-[#6EA88F]" />
                <span>{tOr('quality.offline_archive_title', 'Extended Field Offline Archive')}</span>
              </div>
              <p className="text-xs text-[#66665E] dark:text-report-muted-dark leading-relaxed">
                {e('quality.offline_archive_desc')}
              </p>
              {storageEstimate && (
                <p className="text-2xs font-mono tabular-nums text-[#66665E] dark:text-report-muted-dark">
                  {tOr('quality.cache_storage', 'Cache Storage')}: {storageEstimate.usageMB.toFixed(1)} MB {tOr('quality.used_word', 'used')}{storageEstimate.quotaMB > 0 ? ` · ${fmtNum(storageEstimate.quotaMB)} MB ${tOr('quality.quota_word', 'available quota')}` : ''}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePinExtendedArchive}
                disabled={isPinningArchive || (archivePinStatus !== null && !archivePinStatus.supported)}
                className={`shrink-0 inline-flex items-center justify-center gap-2 py-2 px-3.5 rounded-xl text-xs font-semibold transition-opacity cursor-pointer disabled:opacity-60 ${
                  archivePinStatus?.tiers?.length && archivePinStatus.tiers.every((t) => t.isPinned)
                    ? 'bg-[#3F6955] text-white'
                    : 'bg-[#2D2926] dark:bg-parchment text-parchment dark:text-report-ink hover:opacity-90'
                }`}
              >
                {archivePinStatus?.tiers?.length && archivePinStatus.tiers.every((t) => t.isPinned) ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{tOr('quality.all_tiers_pinned', 'All Tiers Pinned')}</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>{isPinningArchive ? tOr('quality.pinning_archive', 'Pinning Archive...') : tOr('quality.pin_all_packs', 'Pin All Offline Packs')}</span>
                  </>
                )}
              </button>
              {(archivePinStatus?.isPinned || (archivePinStatus?.tiers?.some((t) => t.isPinned) ?? false) || (archivePinStatus && archivePinStatus.pinnedCount > 0)) && (
                <button
                  type="button"
                  onClick={handleUnpinExtendedArchive}
                  disabled={isPinningArchive}
                  className="py-2 px-3 rounded-xl border border-report-border dark:border-report-border-dark text-xs font-semibold text-[#1E1E1C] dark:text-parchment hover:bg-parchment dark:hover:bg-[#1E201B] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {tOr('quality.clear_all', 'Clear All')}
                </button>
              )}
            </div>
          </div>

          {pinProgress && (
            <div className="space-y-1.5 pt-1" role="status" aria-live="polite">
              <div className="flex items-center justify-between text-2xs font-mono text-[#66665E] dark:text-report-muted-dark">
                <span className="truncate pr-2">{pinProgress.currentLabel}</span>
                <span className="tabular-nums shrink-0">{pinProgress.completed}/{pinProgress.total}</span>
              </div>
              <div
                role="progressbar"
                aria-label={tOr('quality.pin_progress_aria', 'Offline archive pinning progress')}
                aria-valuemin={0}
                aria-valuemax={Math.max(1, pinProgress.total)}
                aria-valuenow={pinProgress.completed}
                className="h-1.5 w-full rounded-full bg-[#EFEAE1] dark:bg-[#232520] overflow-hidden"
              >
                <svg
                  viewBox="0 0 100 6"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="block w-full h-full"
                >
                  <rect
                    x="0"
                    y="0"
                    width={Math.min(100, Math.round((pinProgress.completed / Math.max(1, pinProgress.total)) * 100))}
                    height="6"
                    rx="3"
                    className="fill-[#3F6955] dark:fill-[#6EA88F] transition-all duration-200"
                  />
                </svg>
              </div>
            </div>
          )}

          {archivePinStatus?.tiers && archivePinStatus.tiers.length > 0 && (
            <div className="grid grid-cols-1 gap-2 pt-2 border-t border-[#E2DAD0]/80 dark:border-report-border-dark/80">
              {archivePinStatus.tiers.map((tier) => (
                <div
                  key={tier.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-[#E2DAD0]/80 dark:border-report-border-dark bg-parchment/70 dark:bg-[#1A1C18] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#1E1E1C] dark:text-parchment">
                      <span>{tier.label}</span>
                      <span className="text-3xs font-mono font-normal text-[#66665E] dark:text-report-muted-dark">
                        {tier.estimatedSizeLabel} · {tier.totalCount} {tOr('quality.items_word', 'items')}
                      </span>
                    </div>
                    <p className="text-2xs text-[#66665E] dark:text-report-muted-dark truncate">
                      {tier.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => (tier.isPinned ? handleUnpinTier(tier.id) : handlePinTier(tier.id))}
                      disabled={isPinningArchive || !archivePinStatus.supported}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-2xs font-mono font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                        tier.isPinned
                          ? 'bg-[#3F6955]/15 text-[#2E5241] dark:text-[#86C7AA] border border-[#3F6955]/30'
                          : 'bg-white dark:bg-[#151613] text-[#1E1E1C] dark:text-parchment border border-report-border dark:border-report-border-dark hover:border-[#3F6955]'
                      }`}
                    >
                      {tier.isPinned ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{tOr('quality.pinned_unpin', 'Pinned · Unpin')}</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3 h-3" />
                          <span>{tOr('quality.pin_pack', 'Pin Pack')}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#E2DAD0] dark:border-report-border-dark bg-white dark:bg-[#151613] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1E1E1C] dark:text-parchment">
              <Scale className="w-4 h-4 text-[#9E6A2E] dark:text-[#E0A865]" />
              <span>{tOr('quality.errata_title', 'Errata & Data Correction Protocol')}</span>
            </div>
            <p className="text-xs text-[#66665E] dark:text-report-muted-dark leading-relaxed">
              {e('quality.errata_desc')}
            </p>
          </div>
          <a
            href="https://github.com/zeluis/Africa-Digital-Atlas/issues/new?template=data-correction.md"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-xl border border-report-border dark:border-report-border-dark text-xs font-semibold text-[#1E1E1C] dark:text-parchment hover:bg-parchment dark:hover:bg-[#1E201B] transition-colors"
          >
            <span>{tOr('quality.submit_variance', 'Submit Variance Report')}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default ResearchExportWorkbench;
