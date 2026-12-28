import React from 'react';
import { m, AnimatePresence } from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileDown,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import { HistoricalMapPlate, HISTORICAL_MAP_PLATES } from '../../data/archivalCartographyData';
import {
  exportHistoricalPlatePDF,
  exportHistoricalMapPlateBibTeX,
  exportHistoricalMapPlateRIS,
} from '../../utils/academicExport';
import { resolveAssetPath } from '../../utils/assetPath';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';

export interface CurtainInspectorDrawerProps {
  selectedPlate: HistoricalMapPlate;
  isDossierOpen: boolean;
  onOpenDossier: () => void;
  onCloseDossier: () => void;
  currentPlateIndex: number;
  onPrevPlate: () => void;
  onNextPlate: () => void;
  copiedCitation: boolean;
  onCopyCitation: () => void;
  isExportingPlatePDF: boolean;
  onSetExportingPlatePDF: (loading: boolean) => void;
  onOpenConcordanceWithToponym: (toponym: string) => void;
}

export const CurtainInspectorDrawer: React.FC<CurtainInspectorDrawerProps> = ({
  selectedPlate,
  isDossierOpen,
  onOpenDossier,
  onCloseDossier,
  currentPlateIndex,
  onPrevPlate,
  onNextPlate,
  copiedCitation,
  onCopyCitation,
  isExportingPlatePDF,
  onSetExportingPlatePDF,
  onOpenConcordanceWithToponym,
}) => {
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  const e = (k: string, f?: string) => _er(`cartography.${k}`, f);
  return (
    <>
      {/* Right-aligned Floating Trigger when dossier is collapsed */}
      <AnimatePresence>
        {!isDossierOpen && (
          <m.button
            type="button"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ type: 'spring', damping: 28, stiffness: 350 }}
            onClick={onOpenDossier}
            className="absolute top-3.5 right-3.5 z-30 flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border border-stone-300 dark:border-stone-700 text-xs font-mono font-bold text-amber-800 dark:text-amber-300 shadow-md hover:shadow-lg cursor-pointer transition-all active:scale-95"
            title={e('expand_dossier_title')}
          >
            <PanelRightOpen className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
            <span className="hidden sm:inline">{e('dossier_short', 'Dossier')}</span>
          </m.button>
        )}
      </AnimatePresence>

      {/* Docked Dossier Panel / Mobile Bottom Sheet */}
      <AnimatePresence>
        {isDossierOpen && (
          <m.aside
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ type: 'spring', damping: 28, stiffness: 350 }}
            className="fixed inset-x-0 bottom-0 max-h-[85dvh] lg:static lg:max-h-none w-full lg:w-5/12 xl:w-1/3 lg:h-full shrink-0 z-40 lg:z-20 rounded-t-3xl lg:rounded-none border-t lg:border-t-0 lg:border-l border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 flex flex-col shadow-2xl lg:shadow-md overflow-hidden touch-sheet"
            id="cartographic-dossier-panel"
            aria-label={e('dossier_heading')}
          >
            {/* Mobile Tactile Grab Handle */}
            <div
              role="button"
              tabIndex={0}
              aria-label={e('tap_to_close')}
              onClick={onCloseDossier}
              onKeyDown={(ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') {
                  ev.preventDefault();
                  onCloseDossier();
                }
              }}
              className="lg:hidden pt-2.5 pb-1 flex justify-center cursor-grab focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 shrink-0"
              title={e('tap_to_close')}
            >
              <div className="w-12 h-1.5 bg-stone-300 dark:bg-stone-700 rounded-full" />
            </div>

            {/* Dossier Header */}
            <div className="p-4 border-b border-stone-200 dark:border-stone-800 flex items-start justify-between gap-3 bg-parchment/80 dark:bg-stone-950/80 shrink-0">
              <div className="space-y-0.5 min-w-0 text-left">
                <div className="flex items-center gap-1.5">
                  <span className="text-3xs font-mono uppercase font-bold tracking-wider text-amber-800 dark:text-amber-400">
                    {e('dossier_heading')}
                  </span>
                </div>
                <h2 className="text-sm sm:text-base font-serif font-bold text-stone-900 dark:text-stone-100 leading-snug line-clamp-2">
                  {selectedPlate.title.includes(selectedPlate.year)
                    ? selectedPlate.title
                    : `${selectedPlate.title} (${selectedPlate.year})`}
                </h2>
                <p className="text-2xs font-mono text-stone-500 dark:text-stone-400 truncate">
                  {selectedPlate.cartographer} • {selectedPlate.century}
                </p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {/* Plate Pagination Controls */}
                <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-stone-200 dark:border-stone-800 text-xs font-mono">
                  <button
                    type="button"
                    onClick={onPrevPlate}
                    className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
                    title={e('prev_plate')}
                    aria-label={e('prev_plate')}
                  >
                    <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <span className="text-4xs font-bold px-1 text-stone-600 dark:text-stone-400 font-tabular">
                    {currentPlateIndex + 1}/{HISTORICAL_MAP_PLATES.length}
                  </span>
                  <button
                    type="button"
                    onClick={onNextPlate}
                    className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
                    title={e('next_plate')}
                    aria-label={e('next_plate')}
                  >
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                {/* Close / Collapse Button */}
                <button
                  type="button"
                  onClick={onCloseDossier}
                  className="p-1.5 rounded-xl text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer shrink-0"
                  title={e('collapse_dossier')}
                  aria-label={e('collapse_dossier')}
                >
                  <PanelRightClose className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Scrollable Dossier Content */}
            <div className="relative flex-1 min-h-0 overflow-hidden flex flex-col">
              <div className="flex-1 overflow-y-auto stable-gutter sleek-scrollbar-amber p-4 sm:p-5 space-y-4 text-left pb-16">
                {/* Quick Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onCopyCitation}
                    className="flex-1 min-w-[135px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-mono font-bold transition-all shadow-2xs cursor-pointer active:scale-95"
                  >
                    {copiedCitation ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                        <span>{tOr('slave_trade.qb_copied', 'Copied')}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{e('copy_citation', 'Copy Citation')}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isExportingPlatePDF}
                    onClick={async () => {
                      onSetExportingPlatePDF(true);
                      try {
                        await exportHistoricalPlatePDF(selectedPlate);
                      } finally {
                        onSetExportingPlatePDF(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-mono font-bold transition-all shadow-2xs cursor-pointer active:scale-95 disabled:opacity-50 shrink-0"
                    title={e('download_pdf_title')}
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isExportingPlatePDF ? e('rendering_pdf', 'Rendering PDF...') : e('archival_pdf', 'Archival PDF')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => exportHistoricalMapPlateBibTeX(selectedPlate)}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-mono font-semibold transition-colors shrink-0 cursor-pointer"
                    title={e('download_bib_title')}
                  >
                    <FileDown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    <span>.bib</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => exportHistoricalMapPlateRIS(selectedPlate)}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-mono font-semibold transition-colors shrink-0 cursor-pointer"
                    title={e('download_ris_title')}
                  >
                    <FileDown className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" aria-hidden="true" />
                    <span>.ris</span>
                  </button>

                  <a
                    href={resolveAssetPath(selectedPlate.imageUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-mono font-semibold transition-colors shrink-0"
                    title={e('open_full_res_title')}
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{e('open_full_res')}</span>
                  </a>
                </div>

                {/* Historical & Epistemological Significance */}
                <div className="space-y-1.5">
                  <h3 className="text-3xs font-mono uppercase font-bold text-stone-600 dark:text-stone-400">
                    {e('hist_significance')}
                  </h3>
                  <p className="text-xs font-serif leading-relaxed text-stone-800 dark:text-stone-200">
                    {selectedPlate.description}
                  </p>
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs font-serif text-stone-800 dark:text-stone-200">
                    <strong className="text-amber-900 dark:text-amber-300 font-bold block mb-1">
                      {e('scholarly_takeaway')}
                    </strong>
                    {selectedPlate.historicalSignificance}
                  </div>
                </div>

                {/* Toponyms & Historic Regions to Observe */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-3xs font-mono uppercase font-bold text-stone-600 dark:text-stone-400">
                      {e('toponyms_observe')}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onOpenConcordanceWithToponym('')}
                      className="text-3xs font-mono font-bold text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 hover:underline cursor-pointer flex items-center gap-1"
                      title={tOr('cartography.open_concordance_title', 'Open Toponymic Concordance Index Table')}
                    >
                      <span>{tOr('cartography.concordance', 'Concordance')}</span>
                      <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPlate.toponymsToObserve.map((toponym, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onOpenConcordanceWithToponym(toponym)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-amber-100/80 dark:bg-stone-800 dark:hover:bg-amber-950/50 border border-stone-200 dark:border-stone-700 hover:border-amber-400/50 text-3xs font-mono font-medium text-stone-800 dark:text-stone-200 hover:text-amber-900 dark:hover:text-amber-300 transition-all cursor-pointer group active:scale-95 shadow-2xs"
                        title={e('inspect_toponym_title').replace('{name}', toponym)}
                      >
                        <span>{toponym}</span>
                        <ExternalLink
                          className="w-2.5 h-2.5 opacity-40 group-hover:opacity-100 transition-opacity text-amber-600 dark:text-amber-400"
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bibliographical Reference */}
                <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 text-xs font-serif text-stone-700 dark:text-stone-300 space-y-1">
                  <span className="text-4xs font-mono uppercase font-bold text-stone-600 dark:text-stone-400 block">
                    {e('biblio_source')}
                  </span>
                  <p className="italic">{selectedPlate.source}</p>
                  <p className="text-3xs font-mono text-stone-600 dark:text-stone-400 pt-0.5">
                    {e('preserved_at')} <strong>{selectedPlate.institution}</strong>
                  </p>
                </div>
              </div>

              {/* Click-Through Bottom Fade Overlay */}
              <div
                className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-white dark:from-stone-900 to-transparent pointer-events-none z-10"
                aria-hidden="true"
              />
            </div>
          </m.aside>
        )}
      </AnimatePresence>
    </>
  );
};

export default CurtainInspectorDrawer;
