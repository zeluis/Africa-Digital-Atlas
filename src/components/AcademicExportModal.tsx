import React, { useState } from 'react';
import { 
  Download, 
  Share2, 
  Copy, 
  Check, 
  FileText, 
  Image as ImageIcon, 
  Quote, 
  X, 
  ExternalLink, 
  ShieldCheck,
  Sparkles,
  Fingerprint,
  Award
} from 'lucide-react';
import { downloadFile } from '../utils/exportUtils';
import {
  exportCustomBriefingDossierPDF,
  exportReproducibilityBundleZip,
} from '../utils/academicExport';
import { useSavedEntities } from '../contexts/SavedEntitiesContext';
import { AtlasDialog } from './common/AtlasDialog';
import { AtlasTabList } from './common/AtlasTabList';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import {
  AFRIATA_DOI,
  AFRIATA_SITE_URL,
  PlatformCitationFormat,
  buildPlatformCitations,
} from '../utils/citationFormatter';
import { useTOr, useLocaleNamespace } from '../i18n/LanguageContext';

export interface AcademicExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  sourceContext?: string;
  citationMetadata?: {
    authors?: string[];
    year?: number;
    datasetName?: string;
    url?: string;
    doi?: string;
    version?: string;
  };
  svgContainerId?: string; // DOM ID to snapshot
}

export const AcademicExportModal: React.FC<AcademicExportModalProps> = ({
  isOpen,
  onClose,
  title = 'Africa Data Atlas & Cartographic Observatory',
  sourceContext = 'Multilateral Macroeconomic, Ethnographic & Cartographic Corpus',
  citationMetadata = {
    authors: ['ZéLuis F. Correia', 'Afriata Cartographic & Econometric Observatory'],
    year: 2026,
    datasetName: 'Africa Data Atlas & Cartographic Observatory',
    url: typeof window !== 'undefined' ? window.location.origin : AFRIATA_SITE_URL,
    doi: '10.6084/m9.figshare.34065711',
    version: '2026.1 (Observatory Canonical Edition)'
  },
  svgContainerId
}) => {
  const [activeMainTab, setActiveMainTab] = useState<'citation' | 'dossier_builder'>('citation');
  const [citationTab, setCitationTab] = useState<PlatformCitationFormat>('apa');
  const { copied, copiedKey: copiedFormat, liveAnnouncement, copyToClipboard } = useCopyToClipboard();
  const [isExportingImage, setIsExportingImage] = useState<boolean>(false);
  const [isGeneratingDossier, setIsGeneratingDossier] = useState<boolean>(false);
  const [isPackagingZip, setIsPackagingZip] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const { savedCountries, savedPlates, toggleSaveCountry, toggleSavePlate } = useSavedEntities();
  const tOr = useTOr();
  const ed = useLocaleNamespace('editorial');

  if (!isOpen) return null;

  const pageUrl = typeof window !== 'undefined' ? window.location.href : AFRIATA_SITE_URL;
  const doi = citationMetadata.doi || AFRIATA_DOI;

  const {
    bibtex: bibtexCitation,
    ris: risCitation,
    cff: cffCitation,
    enw: enwCitation,
    ...restCitations
  } = buildPlatformCitations({
    doi,
    pageUrl,
    version: citationMetadata.version,
  });
  const citations = { ...restCitations, bibtex: bibtexCitation, ris: risCitation, cff: cffCitation, enw: enwCitation };

  const getActiveCitation = (tab = citationTab) => citations[tab];

  const handleCopySpecific = async (tab: typeof citationTab) => {
    await copyToClipboard(
      getActiveCitation(tab),
      tab,
      tOr('export_modal.copied_format', 'Copied {format} citation to clipboard.').replace('{format}', tab.toUpperCase())
    );
  };

  const handleCopy = () => {
    handleCopySpecific(citationTab);
  };

  const handleDownloadRis = () => {
    downloadFile('afriata_atlas_citation.ris', risCitation, 'application/x-research-info-systems;charset=utf-8');
  };

  const handleDownloadBibtex = () => {
    downloadFile('afriata_atlas_citation.bib', bibtexCitation, 'text/plain;charset=utf-8');
  };

  const handleDownloadCff = () => {
    downloadFile('CITATION.cff', cffCitation, 'text/yaml;charset=utf-8');
  };

  const handleDownloadEnw = () => {
    downloadFile('afriata_atlas_citation.enw', enwCitation, 'text/plain;charset=utf-8');
  };

  const handleDownloadZipBundle = async () => {
    setExportError(null);
    setIsPackagingZip(true);
    try {
      await exportReproducibilityBundleZip({
        savedCountryIds: savedCountries,
        savedPlateIds: savedPlates,
        doi,
        pageUrl,
        version: citationMetadata.version,
      });
    } catch (err) {
      setExportError(err instanceof Error ? err.message : ed('export_modal.err_zip', 'Unable to compile export archive (.zip).'));
    } finally {
      setIsPackagingZip(false);
    }
  };

  return (
    <AtlasDialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="academic-export-modal-title"
      overlayClassName="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-stone-950/75 backdrop-blur-md atlas-modal-backdrop"
      className="relative w-full max-w-3xl max-h-[92dvh] bg-parchment dark:bg-stone-950 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 overflow-hidden flex flex-col atlas-modal-panel"
    >
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {exportError
            ? exportError
            : isGeneratingDossier
            ? tOr('export_modal.generating_briefing', 'Generating PDF Briefing...')
            : isPackagingZip
            ? tOr('export_modal.bundling', 'Bundling...')
            : liveAnnouncement || (copied ? tOr('cite_modal.copied', 'Copied to Clipboard') : '')}
        </div>
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 sm:px-6 py-3.5 sm:py-4 bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 sm:p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 shrink-0">
              <Quote className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 id="academic-export-modal-title" className="text-sm font-extrabold text-stone-900 dark:text-stone-100 font-serif truncate">
                {tOr('export_modal.title', 'Cite this Research Platform & Cartography')}
              </h2>
              <p className="text-2xs text-stone-500 dark:text-stone-400 font-mono truncate">
                {tOr('export_modal.subtitle', 'Standardized Academic Citations & Bibliographic Exports')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-touch-target p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500 transition-colors cursor-pointer shrink-0"
            aria-label={tOr('export_modal.close_aria', 'Close citation and export modal')}
            title={tOr('cite_modal.close', 'Close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Permanent DOI Banner */}
        <div className="px-4 sm:px-6 py-2.5 sm:py-3 bg-amber-500/[0.06] dark:bg-amber-500/[0.1] border-b border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <Fingerprint className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
            <span className="text-xs font-mono font-bold text-amber-900 dark:text-amber-200">
              DOI: {doi}
            </span>
            <span className="text-2xs font-mono text-amber-800 dark:text-amber-300">
              · {ed('export_modal.figshare_tag', 'Figshare / Open Science')}
            </span>
          </div>

          <a
            href={`https://doi.org/${doi}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-2xs font-mono font-semibold text-amber-800 dark:text-amber-300 hover:underline shrink-0"
          >
            <span>{tOr('export_modal.verify_figshare', 'Verify on Figshare')}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {exportError && (
          <div
            role="alert"
            aria-live="polite"
            className="mx-4 sm:mx-6 mt-3 px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-center justify-between gap-3 shrink-0"
          >
            <span className="font-medium">{exportError}</span>
            <button
              type="button"
              onClick={() => setExportError(null)}
              className="p-1 rounded-lg hover:bg-rose-200/60 dark:hover:bg-rose-900/60 cursor-pointer shrink-0"
              aria-label={tOr('export_modal.dismiss_error', 'Dismiss export error')}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Primary Mode Switcher (Citation vs Custom Dossier Builder) */}
        <AtlasTabList
          ariaLabel={tOr('export_modal.modes_aria', 'Export workspace modes')}
          value={activeMainTab}
          onChange={setActiveMainTab}
          className="px-4 sm:px-6 pt-3 bg-stone-50 dark:bg-stone-950 border-b border-stone-200 dark:border-stone-800 flex items-center gap-2 overflow-x-auto no-scrollbar scroll-shadow-x shrink-0"
          items={[
            {
              id: 'citation' as const,
              icon: <Quote className="w-3.5 h-3.5" />,
              label: tOr('export_modal.tab_citation', 'Citation & Bibliographic Indices'),
            },
            {
              id: 'dossier_builder' as const,
              icon: <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />,
              label: `${tOr('export_modal.tab_builder', 'Briefing Dossier Builder')} (${savedCountries.length}, ${savedPlates.length})`,
            },
          ]}
          getTabClassName={(item, isSelected) =>
            `pb-2.5 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              isSelected
                ? item.id === 'dossier_builder'
                  ? 'border-purple-600 text-purple-700 dark:text-purple-400'
                  : 'border-amber-600 text-amber-700 dark:text-amber-400'
                : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-300'
            }`
          }
        />

        {activeMainTab === 'citation' ? (
          <>
            {/* Tab Selectors & Quick Copy Bar */}
            <div className="px-4 sm:px-6 pt-3.5 pb-2.5 bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
              <AtlasTabList
                ariaLabel={tOr('export_modal.styles_aria', 'Citation styles')}
                value={citationTab}
                onChange={setCitationTab}
                className="p-1 rounded-2xl bg-stone-100 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 flex flex-nowrap items-center gap-1 overflow-x-auto no-scrollbar scroll-shadow-x"
                items={[
                  { id: 'apa' as const, label: 'APA 7th' },
                  { id: 'chicago' as const, label: 'Chicago' },
                  { id: 'mla' as const, label: 'MLA 9th' },
                  { id: 'harvard' as const, label: 'Harvard' },
                  { id: 'bibtex' as const, label: 'BibTeX' },
                  { id: 'ris' as const, label: 'RIS' },
                  { id: 'cff' as const, label: 'CFF (YAML)' },
                  { id: 'enw' as const, label: 'EndNote (.enw)' },
                ]}
                getTabClassName={(_item, isSelected) =>
                  `px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                    isSelected
                      ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-xs font-bold'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                  }`
                }
              />

          {/* Quick Copy Pills */}
          <div className="flex items-center gap-1.5 text-2xs font-mono shrink-0 overflow-x-auto no-scrollbar">
            <span className="text-stone-400 text-3xs">{tOr('export_modal.one_click', '1-click:')}</span>
            <button
              type="button"
              onClick={() => handleCopySpecific('bibtex')}
              className={`px-2 py-1 rounded-lg border font-bold transition-all cursor-pointer shrink-0 ${
                copiedFormat === 'bibtex'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-amber-500'
              }`}
            >
              {copiedFormat === 'bibtex' ? '✓ BibTeX' : '+ BibTeX'}
            </button>
            <button
              type="button"
              onClick={() => handleCopySpecific('ris')}
              className={`px-2 py-1 rounded-lg border font-bold transition-all cursor-pointer shrink-0 ${
                copiedFormat === 'ris'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-amber-500'
              }`}
            >
              {copiedFormat === 'ris' ? '✓ RIS' : '+ RIS'}
            </button>
            <button
              type="button"
              onClick={() => handleCopySpecific('cff')}
              className={`px-2 py-1 rounded-lg border font-bold transition-all cursor-pointer shrink-0 ${
                copiedFormat === 'cff'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-amber-500'
              }`}
            >
              {copiedFormat === 'cff' ? '✓ CFF' : '+ CFF'}
            </button>
          </div>
        </div>

        {/* Citation Display */}
        <div className="density-prose p-4 sm:p-6 space-y-4 flex-1 min-h-0 overflow-y-auto overscroll-contain sleek-scrollbar">
          <div className="density-card relative p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs">
            <pre className="font-mono text-xs text-stone-800 dark:text-stone-200 whitespace-pre-wrap leading-relaxed overflow-x-auto max-h-64 select-all">
              {getActiveCitation()}
            </pre>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-2xs font-mono text-stone-500 dark:text-stone-400 px-1">
            <span>{ed('export_modal.repo_author', 'Afriata Open Science Repository • Author: ZéLuis F. Correia')}</span>
            <span>{ed('export_modal.license_line', 'CC BY 4.0 (Assets) • MIT (Code)')}</span>
          </div>
        </div>

        {/* Footer Button Row: [Download / Export] [Copy Citation] [Close] */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 safe-pb bg-white dark:bg-stone-900 border-t border-stone-200 dark:border-stone-800 shrink-0">
          {/* Download Formats */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadBibtex}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-stone-500" />
              <span>.bib</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadRis}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-stone-500" />
              <span>.ris</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCff}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-stone-500" />
              <span>.cff</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadEnw}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-stone-500" />
              <span>.enw</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadZipBundle}
              disabled={isPackagingZip}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-600/30 text-emerald-800 dark:text-emerald-300 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
              title={tOr('export_modal.bundle_zip_title', 'Download citations, provenance & macro CSV (.zip)')}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isPackagingZip ? tOr('export_modal.bundling', 'Bundling...') : tOr('export_modal.bundle_zip', 'Bundle (.zip)')}</span>
            </button>
          </div>

          {/* Action Row: [Copy Citation] [Close] */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? tOr('cite_modal.copied', 'Copied to Clipboard') : tOr('cite_modal.copy_citation', 'Copy Citation')}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 hover:bg-stone-800 dark:hover:bg-white text-white dark:text-stone-900 text-xs font-bold transition-colors cursor-pointer active:scale-95"
            >
              {tOr('cite_modal.close', 'Close')}
            </button>
          </div>
        </div>
          </>
        ) : (
          /* Dossier Builder Notebook Tab */
          <div className="density-prose p-4 sm:p-6 space-y-5 flex-1 min-h-0 overflow-y-auto overscroll-contain sleek-scrollbar safe-pb">
            <div className="density-card p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200/80 dark:border-purple-800/60 space-y-2">
              <h4 className="text-sm font-bold text-purple-900 dark:text-purple-200 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span>{tOr('export_modal.builder_title', 'Custom Academic Briefing Dossier & Compilation Notebook')}</span>
              </h4>
              <p className="text-xs text-purple-800/80 dark:text-purple-300/80 leading-relaxed">
                {tOr('export_modal.builder_desc', 'Compile your bookmarked sovereign nations and archival cartographic plates into a formal, multi-asset executive research briefing PDF complete with macroeconomic summaries, institutional citations, and figure numbering.')}
              </p>
            </div>

            {/* Bookmarked Sovereign Countries Checklist */}
            <div className="space-y-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 block">
                1. {tOr('export_modal.bookmarked_nations', 'Bookmarked Sovereign Nations')} ({savedCountries.length})
              </span>
              <div className="flex flex-wrap gap-2">
                {savedCountries.length === 0 ? (
                  <span className="text-xs text-stone-400 italic">{tOr('export_modal.no_countries_saved', 'No countries saved yet. Click the star icon on any country dossier.')}</span>
                ) : (
                  savedCountries.map(id => (
                    <div 
                      key={id} 
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs font-semibold text-stone-800 dark:text-stone-200 shadow-xs"
                    >
                      <span>{id}</span>
                      <button 
                        type="button" 
                        onClick={() => toggleSaveCountry(id)}
                        className="text-stone-400 hover:text-red-500 cursor-pointer ml-1"
                        title={tOr('export_modal.remove_country', 'Remove from dossier')}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Bookmarked Archival Cartography Plates */}
            <div className="space-y-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 block">
                2. {tOr('export_modal.selected_plates', 'Selected Archival Map Plates')} ({savedPlates.length})
              </span>
              <div className="flex flex-wrap gap-2">
                {savedPlates.length === 0 ? (
                  <span className="text-xs text-stone-400 italic">{tOr('export_modal.no_plates_saved', 'No plates saved yet.')}</span>
                ) : (
                  savedPlates.map(pId => (
                    <div 
                      key={pId} 
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs font-semibold text-stone-800 dark:text-stone-200 shadow-xs"
                    >
                      <span className="font-mono">{pId}</span>
                      <button 
                        type="button" 
                        onClick={() => toggleSavePlate(pId)}
                        className="text-stone-400 hover:text-red-500 cursor-pointer ml-1"
                        title={tOr('export_modal.remove_plate', 'Remove plate from dossier')}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Compile Action Button */}
            <div className="pt-3 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between">
              <span className="text-xs text-stone-500 font-mono">
                {savedCountries.length + savedPlates.length} {tOr('export_modal.assets_selected', 'total research assets selected')}
              </span>

              <button
                type="button"
                disabled={isGeneratingDossier || (savedCountries.length === 0 && savedPlates.length === 0)}
                onClick={async () => {
                  setExportError(null);
                  setIsGeneratingDossier(true);
                  try {
                    await exportCustomBriefingDossierPDF(savedCountries, savedPlates);
                  } catch (err) {
                    setExportError(err instanceof Error ? err.message : ed('export_modal.err_pdf', 'Unable to compile academic dossier PDF.'));
                  } finally {
                    setIsGeneratingDossier(false);
                  }
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                <span>{isGeneratingDossier ? tOr('export_modal.generating_briefing', 'Generating PDF Briefing...') : tOr('export_modal.compile_pdf', 'Compile Academic Dossier (PDF)')}</span>
              </button>
            </div>
          </div>
        )}
    </AtlasDialog>
  );
};

export default AcademicExportModal;
