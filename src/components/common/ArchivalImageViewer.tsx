import React, { useState, useRef, useEffect, useCallback } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Contrast, 
  ExternalLink, 
  X,
  Maximize2,
  Minimize2,
  FileText,
  Grid,
  ChevronLeft,
  ChevronRight,
  Star,
} from 'lucide-react';
import { DynamicIcon } from '../DynamicIcon';
import { AtlasDialog } from './AtlasDialog';
import { SplitViewerShell } from './SplitViewerShell';
import { ArchivalCaptionBar, ArchivalFilmstripBar } from './ArchivalViewerBars';
import {
  ArchivalPlateInspector,
  ArchivalAcademiaVariant,
  ArchivalCitationStyle,
  ArchivalInspectorTab,
} from './ArchivalPlateInspector';
import { useFullscreenContainer } from '../../hooks/useFullscreenContainer';
import { useTransformPanZoom, dispatchViewportKeyboardShortcut } from '../../hooks/usePanZoomViewport';
import { useOptionalSavedEntities } from '../../contexts/SavedEntitiesContext';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';
import { SlaveTradeIllustration } from '../../data/slaveTradeIllustrations';
import { 
  exportHighDpiPlatePDF, 
  exportBibTeXFile, 
  exportRISFile, 
  exportCSLJSONFile 
} from '../../utils/academicExport';
import { resolveAssetPath, getAssetCandidateUrls } from '../../utils/assetPath';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard';
import { AFRIATA_SITE_URL, escapeBibtexValue } from '../../utils/citationFormatter';

export type AcademiaVariant = ArchivalAcademiaVariant;

interface ArchivalImageViewerProps {
  illustration: SlaveTradeIllustration | null;
  illustrationsList?: SlaveTradeIllustration[];
  onSelectIllustration?: (item: SlaveTradeIllustration) => void;
  onClose?: () => void;
  mode?: 'modal' | 'embedded' | 'fullscreen';
  showThumbnails?: boolean;
  onOpenModal?: () => void;
  academiaVariant?: AcademiaVariant;
}

type CitationStyle = ArchivalCitationStyle;
type TabType = ArchivalInspectorTab;

export const ArchivalImageViewer: React.FC<ArchivalImageViewerProps> = ({
  illustration,
  illustrationsList = [],
  onSelectIllustration,
  onClose,
  mode = 'modal',
  showThumbnails = true,
  onOpenModal,
  academiaVariant
}) => {
  const tOr = useTOr();
  const ed = useLocaleNamespace('editorial');
  const e = (k: string) => ed(`aiv.${k}`);
  const savedCtx = useOptionalSavedEntities();
  const resolvedAcademiaVariant: AcademiaVariant =
    academiaVariant ||
    (illustration?.unescoMeta ||
    illustration?.regId?.startsWith('WHC-') ||
    illustration?.itemSets?.includes('UNESCO World Heritage Registry')
      ? 'unesco'
      : illustration?.regId?.startsWith('C-') ||
        illustration?.itemSets?.includes('Castas & Colonial Visual Archive')
      ? 'castas'
      : 'slavery-images');
  const canonicalPlateId = illustration
    ? resolvedAcademiaVariant === 'unesco' && illustration.unescoMeta
      ? `WHC-${illustration.unescoMeta.idNumber}`
      : illustration.regId || String(illustration.objectId)
    : null;
  const isPlateSaved = canonicalPlateId ? savedCtx.isPlateSaved(canonicalPlateId) : false;
  // Archival Scrutiny Filters & Layout Controls
  const [rotation, setRotation] = useState<number>(0);
  const [isHighContrast, setIsHighContrast] = useState<boolean>(false);
  const [isThumbnailsOpen, setIsThumbnailsOpen] = useState<boolean>(showThumbnails);
  
  // Collapsible Right Metadata Drawer state
  const [isMetadataOpen, setIsMetadataOpen] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<TabType>('metadata');

  // Citation Generator state
  const [activeCitationStyle, setActiveCitationStyle] = useState<CitationStyle>('chicago');
  const { copiedKey, liveAnnouncement, copyToClipboard } = useCopyToClipboard({ resetMs: 2500 });
  const hasCopied = copiedKey === 'citation';
  const hasCopiedAttribution = copiedKey === 'attribution';
  const [isExportingPDF, setIsExportingPDF] = useState<boolean>(false);
  const [imageLoadError, setImageLoadError] = useState<boolean>(false);
  const [candidateIndex, setCandidateIndex] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const filmstripRef = useRef<HTMLDivElement>(null);
  const metadataScrollRef = useRef<HTMLDivElement>(null);

  const {
    zoomLevel,
    setZoomLevel,
    panOffset,
    setPanOffset,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    zoomIn,
    zoomOut,
    panBy,
    reset: resetPanZoom,
  } = useTransformPanZoom(containerRef, {
    minZoom: 1,
    maxZoom: 5,
    wheelStep: 0.25,
    zoomStep: 0.5,
    resetKey: illustration?.objectId,
  });

  // Prevent background page scrolling when viewer is in modal mode
  useEffect(() => {
    if (mode !== 'modal' || typeof document === 'undefined') return;
    const root = document.documentElement;
    const hadScrollLock = root.hasAttribute('data-scroll-lock');
    root.setAttribute('data-scroll-lock', 'true');
    return () => {
      if (!hadScrollLock) {
        root.removeAttribute('data-scroll-lock');
      }
    };
  }, [mode]);

  const { isFullscreen, toggleFullscreen } = useFullscreenContainer({
    targetRef: rootRef,
    fallbackSelector: '.archival-viewer-root',
    initialFullscreen: mode === 'fullscreen',
    useNative: mode === 'embedded',
  });

  // Reset filters upon new illustration
  useEffect(() => {
    setRotation(0);
    setIsHighContrast(false);
    setImageLoadError(false);
    setCandidateIndex(0);
  }, [illustration?.objectId]);

  // Scroll current thumbnail into view when illustration changes
  useEffect(() => {
    if (!illustration || !filmstripRef.current) return;
    const activeThumb = filmstripRef.current.querySelector(`[data-thumb-id="${illustration.objectId}"]`);
    if (activeThumb && typeof (activeThumb as HTMLElement).scrollIntoView === 'function') {
      (activeThumb as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [illustration?.objectId]);

  // Step to Next/Prev in illustrationsList
  const currentIndex = illustrationsList.findIndex(item => item.objectId === illustration?.objectId);
  
  const handlePrevIllustration = useCallback(() => {
    if (illustrationsList.length === 0 || currentIndex === -1) return;
    const prevIdx = (currentIndex - 1 + illustrationsList.length) % illustrationsList.length;
    onSelectIllustration?.(illustrationsList[prevIdx]);
  }, [currentIndex, illustrationsList, onSelectIllustration]);

  const handleNextIllustration = useCallback(() => {
    if (illustrationsList.length === 0 || currentIndex === -1) return;
    const nextIdx = (currentIndex + 1) % illustrationsList.length;
    onSelectIllustration?.(illustrationsList[nextIdx]);
  }, [currentIndex, illustrationsList, onSelectIllustration]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!illustration) return;
      dispatchViewportKeyboardShortcut(e, {
        containerRef,
        panStep: 50,
        onEscape: mode === 'embedded' && onClose ? onClose : undefined,
        onZoomIn: zoomIn,
        onZoomOut: zoomOut,
        onReset: resetPanZoom,
        onToggleFullscreen: toggleFullscreen,
        onPrev: handlePrevIllustration,
        onNext: handleNextIllustration,
        onPan: panBy,
      });
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [illustration, mode, onClose, handlePrevIllustration, handleNextIllustration, toggleFullscreen, zoomIn, zoomOut, resetPanZoom, panBy]);

  // Isolate wheel scrolling inside the academic citation metadata drawer so reaching edges never scrolls the main page
  useEffect(() => {
    const metaEl = metadataScrollRef.current;
    if (!metaEl) return;

    const handleMetaWheel = (e: WheelEvent) => {
      e.stopPropagation();
      const { scrollTop, scrollHeight, clientHeight } = metaEl;
      const isAtTop = scrollTop <= 0;
      const isAtBottom = scrollTop + clientHeight >= scrollHeight - 1;

      // Prevent scroll chaining to parent window when hitting the top or bottom of citation content
      if ((e.deltaY < 0 && isAtTop) || (e.deltaY > 0 && isAtBottom)) {
        e.preventDefault();
      }
    };

    metaEl.addEventListener('wheel', handleMetaWheel, { passive: false });
    return () => {
      metaEl.removeEventListener('wheel', handleMetaWheel);
    };
  }, [isMetadataOpen, activeTab]);

  // Convert vertical wheel on the filmstrip carousel to horizontal scrolling and prevent page scrolling
  useEffect(() => {
    const filmstrip = filmstripRef.current;
    if (!filmstrip) return;

    const handleFilmstripWheel = (e: WheelEvent) => {
      if (e.deltaY !== 0 || e.deltaX !== 0) {
        e.preventDefault();
        e.stopPropagation();
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        filmstrip.scrollBy({ left: delta, behavior: 'auto' });
      }
    };

    filmstrip.addEventListener('wheel', handleFilmstripWheel, { passive: false });
    return () => {
      filmstrip.removeEventListener('wheel', handleFilmstripWheel);
    };
  }, [isThumbnailsOpen, illustrationsList.length]);

  const resetViewport = () => {
    resetPanZoom();
    setRotation(0);
    setIsHighContrast(false);
  };

  const scrollFilmstrip = (direction: 'left' | 'right') => {
    if (!filmstripRef.current) return;
    const scrollAmount = direction === 'left' ? -280 : 280;
    filmstripRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  // Academic Citation Formatting Engine
  const generateCitation = useCallback((style: CitationStyle): string => {
    if (!illustration) return '';
    
    const year = illustration.date ? illustration.date.replace(/[^0-9]/g, '').slice(0, 4) || 'n.d.' : 'n.d.';
    const accessDate = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    // Tailored citation generator for UNESCO World Heritage properties
    if (illustration.unescoMeta) {
      const u = illustration.unescoMeta;
      const stateParty = u.states;
      const idNum = u.idNumber;
      const inscriptYear = u.dateInscribed || year;
      const title = illustration.title;
      const unescoUrl = u.httpUrl || `https://whc.unesco.org/en/list/${idNum}`;
      const licenseNotice = u.license || illustration.license || 'CC BY-SA 3.0 IGO';

      switch (style) {
        case 'chicago':
          return `UNESCO World Heritage Centre. "${title}." State Party: ${stateParty} (Inscribed ${inscriptYear}). UNESCO World Heritage List, Reference No. WHC-${idNum}. Open License: ${licenseNotice}, accessed ${accessDate}, ${unescoUrl}.`;
        case 'apa':
          return `UNESCO World Heritage Centre (${inscriptYear}). ${title} [World Heritage Property WHC #${idNum}]. State Party: ${stateParty}. Retrieved ${accessDate}, from UNESCO World Heritage List: ${unescoUrl}`;
        case 'harvard':
          return `UNESCO World Heritage Centre (${inscriptYear}) '${title}', World Heritage Property WHC #${idNum}. State Party: ${stateParty}. Available at: ${unescoUrl} (Accessed: ${accessDate}).`;
        case 'bibtex':
          return `@misc{UNESCO_WHC_${idNum},
  author = {{UNESCO World Heritage Centre}},
  title = {${escapeBibtexValue(title)}},
  year = {${escapeBibtexValue(String(inscriptYear))}},
  howpublished = {${escapeBibtexValue(`UNESCO World Heritage Centre (${stateParty})`)}},
  note = {${escapeBibtexValue(`Category: ${u.category}, Criteria: ${u.criteriaTxt}, License: ${licenseNotice}`)}},
  url = {${escapeBibtexValue(unescoUrl)}}
}`;
        default:
          return '';
      }
    }

    const authors = illustration.researchers && illustration.researchers.length > 0
      ? illustration.researchers.join(', ')
      : 'Handler, Jerome & Tuite, Michael';
    const title = illustration.title;
    const source = illustration.source;
    const regId = illustration.regId;
    const ideId = illustration.identifier;
    const url = illustration.slaveryImagesPage || `${AFRIATA_SITE_URL}/?tab=iconography&plate=${encodeURIComponent(ideId || regId)}`;
    const safeBibtexKey = `Archival_Iconography_${String(regId || ideId || 'plate').replace(/[^A-Za-z0-9_-]/g, '_')}`;

    switch (style) {
      case 'chicago':
        return `${authors}. "${title}." ${source} (${illustration.date || 'n.d.'}). Historical engraving, Plate ID: ${regId}. Archival Iconography: A Visual Record of the Castas & Colonial Archive, accessed ${accessDate}, ${url}.`;
      case 'apa':
        return `${authors} (${year}). ${title} [Historical plate ${regId}]. In ${source}. Retrieved ${accessDate}, from Archival Iconography Database: ${url}`;
      case 'harvard':
        return `${authors} (${year}) '${title}', Plate ${regId}. In ${source}. Available at: ${url} (Accessed: ${accessDate}).`;
      case 'bibtex':
        return `@misc{${safeBibtexKey},
  author = {${escapeBibtexValue(authors)}},
  title = {${escapeBibtexValue(title)}},
  year = {${escapeBibtexValue(year)}},
  howpublished = {Archival Iconography: A Visual Record of Castas \\& Colonial Archive},
  note = {${escapeBibtexValue(`Plate ID: ${regId}, Identifier: ${illustration.identifier || ideId}`)}},
  url = {${escapeBibtexValue(url)}}
}`;
      default:
        return '';
    }
  }, [illustration]);

  const copyCitation = async () => {
    const text = generateCitation(activeCitationStyle);
    if (!text) return;
    await copyToClipboard(text, 'citation', e('copied_citation'));
  };

  const handleExportPDF = async () => {
    if (!illustration || isExportingPDF) return;
    setIsExportingPDF(true);
    try {
      const citation = generateCitation(activeCitationStyle);
      const rawUrl = illustration.imageUrls?.[0] || '';
      const localCandidates = getAssetCandidateUrls(rawUrl);
      await exportHighDpiPlatePDF(illustration, citation, { candidateUrls: localCandidates });
    } catch {
      // PDF export fallback
    } finally {
      setIsExportingPDF(false);
    }
  };

  const handleExportBibTeX = () => {
    if (illustration) exportBibTeXFile(illustration);
  };

  const handleExportRIS = () => {
    if (illustration) exportRISFile(illustration);
  };

  const handleExportCSL = () => {
    if (illustration) exportCSLJSONFile(illustration);
  };

  if (!illustration) return null;

  const rawImageUrl = illustration.imageUrls?.[0] || 'castas/castaS1o-a.webp';
  const candidates = getAssetCandidateUrls(rawImageUrl);
  const imageUrl = candidates[candidateIndex] || resolveAssetPath(rawImageUrl);

  const handleMainImageError = () => {
    if (candidateIndex + 1 < candidates.length) {
      setCandidateIndex(prev => prev + 1);
    } else {
      setImageLoadError(true);
    }
  };

  const isUnesco = Boolean(
    illustration.unescoMeta ||
    illustration.regId?.startsWith('WHC-') ||
    illustration.itemSets?.includes('UNESCO World Heritage Registry')
  );

  const meta = illustration.unescoMeta;
  const resolvedLicense = illustration.license || meta?.license || meta?.licenseShort || (isUnesco ? 'CC BY-SA 3.0 IGO' : undefined);
  const resolvedLicenseUrl = illustration.licenseUrl || meta?.licenseUrl || (isUnesco ? 'https://creativecommons.org/licenses/by-sa/3.0/igo/' : undefined);
  const resolvedRightsStatement = illustration.rightsStatement || meta?.rightsStatement || (isUnesco ? 'https://rightsstatements.org/vocab/InC-EDU/1.0/' : undefined);
  const resolvedAttributionText = illustration.attributionText || meta?.attributionText || meta?.attribution || (isUnesco && meta ? `Photo © UNESCO / WHC (${meta.states}) • WHC #${meta.idNumber} (CC BY-SA 3.0 IGO)` : undefined);
  const resolvedInstitution = illustration.institution || meta?.institution || meta?.copyright || (isUnesco ? ed('cartography.unesco_institution') : undefined);
  const resolvedCreator = illustration.creator || meta?.creator || (isUnesco && meta ? `UNESCO / State Party of ${meta.states}` : undefined);
  const resolvedPhotographer = illustration.photographer || illustration.author || meta?.photographer || meta?.author || (isUnesco ? 'UNESCO Photobank / Official Inscription Archives' : undefined);
  const resolvedAuthorRole = illustration.authorRole || meta?.authorRole || (isUnesco ? 'Official UNESCO Documentation & Inscription Registry' : undefined);
  const resolvedRegistryId = illustration.collectionOrRegistryId || meta?.collectionOrRegistryId || (isUnesco && meta ? `WHC-${meta.idNumber}` : illustration.regId);
  const resolvedPrimaryUrl = illustration.primaryUrl || meta?.primaryUrl || meta?.fileUrl || meta?.httpUrl || illustration.slaveryImagesPage || (isUnesco && meta ? `https://whc.unesco.org/en/list/${meta.idNumber}` : undefined);
  const resolvedHighResDownloadUrl = illustration.highResDownloadUrl || meta?.highResDownloadUrl || meta?.fileUrl || meta?.imageUrl || imageUrl;

  const copyAttribution = async () => {
    if (!resolvedAttributionText) return;
    await copyToClipboard(resolvedAttributionText, 'attribution', ed('cartography.unesco_copied_announce'));
  };

  const contentUI = (
    <div 
      ref={rootRef}
      className={`archival-viewer-root bg-parchment dark:bg-stone-950 text-stone-900 dark:text-stone-100 border border-stone-200/90 dark:border-stone-800 rounded-3xl w-full shadow-2xl relative text-left overflow-hidden flex flex-col transition-all duration-300 ${
        mode === 'embedded' ? 'h-full border-none rounded-none shadow-none' : 'h-full'
      }`}
      onClick={e => e.stopPropagation()}
    >
      <span className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </span>
      {/* Top Header Bar — Polished Light Editorial Palette */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-stone-200/90 dark:border-stone-800 bg-parchment-muted/90 dark:bg-stone-900/90 backdrop-blur-md shrink-0 z-20">
        <div className="flex items-center gap-3 min-w-0 pr-4">
          <span className="px-2 py-0.5 rounded-md bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/15 dark:border-amber-400/20 text-amber-900 dark:text-amber-300 text-3xs font-mono font-bold uppercase tracking-wider shrink-0">
            {tOr('iconography.plate_prefix', 'Plate')} {illustration.regId}
          </span>
          <h2 className="text-xs sm:text-sm md:text-base font-serif font-bold text-stone-900 dark:text-stone-100 truncate">
            {illustration.title}
          </h2>
          {currentIndex !== -1 && illustrationsList.length > 0 && (
            <span className="hidden md:inline-flex text-2xs font-mono text-stone-700 dark:text-stone-300">
              ({currentIndex + 1} {tOr('common.of_word', 'of')} {illustrationsList.length})
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Previous / Next Quick Stepper */}
          {illustrationsList.length > 1 && (
            <div className="flex items-center gap-0.5 bg-stone-200/70 dark:bg-stone-900 border border-stone-300/80 dark:border-stone-700/80 rounded-xl p-0.5 mr-1">
              <button
                type="button"
                onClick={handlePrevIllustration}
                aria-label={ed('cartography.prev_plate')}
                className="p-1.5 rounded-lg hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
                title={e('prev_plate_tip')}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleNextIllustration}
                aria-label={tOr('iconography.next_plate', 'Next Plate')}
                className="p-1.5 rounded-lg hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
                title={e('next_plate_tip')}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Integrated Zoom, Full-Screen, Reset & Contrast Pill */}
          <div className="hidden sm:flex items-center bg-stone-200/70 dark:bg-stone-900 border border-stone-300/80 dark:border-stone-700/80 rounded-xl p-0.5 gap-0.5">
            <button
              type="button"
              onClick={() => setZoomLevel(z => Math.min(z + 0.5, 5))}
              aria-label={tOr('map.zoom_in', 'Zoom In')}
              className="p-1.5 rounded-lg hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
              title={e('zoom_in_tip')}
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <span className="text-2xs font-mono px-1.5 text-stone-700 dark:text-stone-300 select-none font-semibold">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              type="button"
              onClick={() => {
                setZoomLevel(z => {
                  const next = Math.max(z - 0.5, 1);
                  if (next === 1) setPanOffset({ x: 0, y: 0 });
                  return next;
                });
              }}
              aria-label={tOr('map.zoom_out', 'Zoom Out')}
              className="p-1.5 rounded-lg hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
              title={e('zoom_out_tip')}
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>

            <div className="w-px h-3.5 bg-stone-300 dark:bg-white/20 mx-0.5" />

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? e('exit_fullscreen') : e('enter_fullscreen')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isFullscreen 
                  ? 'bg-amber-900 text-amber-50 font-bold dark:bg-amber-500 dark:text-stone-950' 
                  : 'hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300'
              }`}
              title={isFullscreen ? e('exit_fullscreen_tip') : e('enter_fullscreen_tip')}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={resetViewport}
              aria-label={e('reset_viewport')}
              className="p-1.5 rounded-lg hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
              title={e('reset_viewport')}
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setIsHighContrast(!isHighContrast)}
              aria-label={e('toggle_contrast')}
              aria-pressed={isHighContrast}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isHighContrast 
                  ? 'bg-amber-900 text-amber-50 font-bold dark:bg-amber-500 dark:text-stone-950' 
                  : 'hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300'
              }`}
              title={e('high_contrast_tip')}
            >
              <Contrast className="w-3.5 h-3.5" />
            </button>
          </div>

          {canonicalPlateId && (
            <button
              type="button"
              onClick={() => savedCtx.toggleSavePlate(canonicalPlateId)}
              aria-pressed={isPlateSaved}
              aria-label={isPlateSaved
                ? `${tOr('inspector.remove_saved', 'Remove from Saved Workspace')}: ${illustration?.title || canonicalPlateId}`
                : `${tOr('inspector.save_workspace', 'Pin to Saved Workspace')}: ${illustration?.title || canonicalPlateId}`}
              title={isPlateSaved
                ? tOr('inspector.remove_saved', 'Remove from Saved Workspace')
                : tOr('inspector.save_workspace', 'Pin to Saved Workspace')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer border ${
                isPlateSaved
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-800 dark:text-amber-300 shadow-2xs'
                  : 'bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-300/80 border-stone-300/70 dark:border-stone-700'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isPlateSaved ? 'fill-amber-500 text-amber-500' : ''}`} />
              <span className="hidden md:inline">{isPlateSaved ? tOr('explore.saved_label', 'Saved') : tOr('country.save_quick', 'Save')}</span>
            </button>
          )}

          {/* Sleek Unified Pill containing Modal button */}
          {onOpenModal && (
            <div className="flex items-center bg-stone-200/70 dark:bg-stone-900 border border-stone-300/80 dark:border-stone-700/80 rounded-xl p-0.5">
              <button
                type="button"
                onClick={onOpenModal}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300"
                title={e('open_modal_tip')}
              >
                <DynamicIcon icon="carbon:expand-screen" className="w-3.5 h-3.5 text-amber-800 dark:text-amber-400" />
                <span className="hidden md:inline">{e('modal_btn')}</span>
              </button>
            </div>
          )}

          {/* Toggle Thumbnails Strip */}
          {illustrationsList.length > 0 && (
            <button
              type="button"
              onClick={() => setIsThumbnailsOpen(!isThumbnailsOpen)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                isThumbnailsOpen 
                  ? 'bg-amber-900 text-amber-50 dark:bg-amber-500/20 dark:text-amber-300 shadow-2xs' 
                  : 'bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-300/80 border border-stone-300/70 dark:border-stone-700'
              }`}
              title={e('toggle_filmstrip')}
            >
              <Grid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{e('filmstrip_count').replace('{count}', String(illustrationsList.length))}</span>
            </button>
          )}

          {/* Collapsible Metadata Drawer Toggle with spring pop-up animation */}
          <AnimatePresence mode="wait">
            {isMetadataOpen ? (
              <m.button
                key="hide-details-btn"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                onClick={() => setIsMetadataOpen(false)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer bg-stone-200/70 hover:bg-stone-300 text-stone-800 dark:bg-stone-800 dark:hover:bg-stone-700 dark:text-stone-200 border border-stone-300/70 dark:border-stone-700 shadow-2xs"
                title={e('hide_details_tip')}
              >
                <DynamicIcon icon="codicon:layout-sidebar-right-off" className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                <span className="hidden sm:inline">{e('hide_details')}</span>
              </m.button>
            ) : (
              <m.button
                key="show-details-btn"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                onClick={() => setIsMetadataOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer bg-amber-900/10 hover:bg-amber-900/20 text-amber-900 border border-amber-900/25 dark:bg-amber-500/20 dark:text-amber-300 shadow-2xs"
                title={e('show_details_tip')}
              >
                <DynamicIcon icon="codicon:layout-sidebar-right" className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                <span className="hidden sm:inline">{e('show_details')}</span>
              </m.button>
            )}
          </AnimatePresence>

          {mode === 'modal' && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-stone-200/70 hover:bg-red-100 hover:text-red-900 dark:bg-stone-800 dark:hover:bg-red-950/60 dark:hover:text-red-300 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer border border-stone-300/70 dark:border-stone-700"
              aria-label={e('close_aria')}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Split Body: Interactive Viewport & Academic Dossier / Tray */}
      <SplitViewerShell
        isInspectorOpen={isMetadataOpen}
        inspectorAriaLabel={e('inspector_aria')}
        canvas={
          <>
          
          {/* Subtle Archival Matting Background Pattern */}
          <div className="absolute inset-0 opacity-[0.035] dark:opacity-[0.06] pointer-events-none archival-dot-matting" />



          {/* Interactive Zoomable Viewport — Occupies Full Available Area Above Caption Bar & Filmstrip */}
          <div 
            ref={containerRef}
            className="w-full flex-1 min-h-0 flex items-center justify-center relative overflow-hidden cursor-grab active:cursor-grabbing p-2 sm:p-4 touch-none overscroll-contain select-none"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <div 
              className="transition-transform duration-75 ease-out flex items-center justify-center w-full h-full"
              style={{
                transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomLevel}) rotate(${rotation}deg)`
              }}
            >
              {imageLoadError ? (
                <div className="flex flex-col items-center justify-center p-8 text-center max-w-md bg-parchment-muted/90 dark:bg-stone-900/90 rounded-2xl border border-amber-900/20 dark:border-stone-800 space-y-3 shadow-xl backdrop-blur-md">
                  <div className="w-14 h-14 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-700 dark:text-amber-400 ring-1 ring-amber-500/20">
                    <FileText className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-3xs font-mono font-bold uppercase tracking-wider text-amber-900 dark:text-amber-400 block">
                      {e('archival_plate').replace('{id}', illustration.regId)}
                    </span>
                    <h4 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
                      {illustration.title}
                    </h4>
                    {illustration.date && (
                      <p className="text-xs text-stone-500 dark:text-stone-400 font-mono">
                        {e('date_label')} {illustration.date}
                      </p>
                    )}
                  </div>
                  <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed font-sans px-2">
                    {illustration.source}
                  </p>
                  {illustration.slaveryImagesPage && (
                    <a
                      href={illustration.slaveryImagesPage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-900 text-white dark:bg-amber-500 dark:text-stone-950 text-xs font-semibold shadow-xs hover:opacity-90 transition-opacity"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{e('view_repo')}</span>
                    </a>
                  )}
                </div>
              ) : (
                <img
                  src={imageUrl}
                  alt={illustration.title}
                  width={1200}
                  height={900}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  draggable={false}
                  onError={handleMainImageError}
                  className={`max-w-full max-h-full object-contain shadow-2xl rounded-md ring-1 ring-stone-900/10 dark:ring-white/10 transition-all duration-300 ${
                    isHighContrast ? 'contrast-150 brightness-110 grayscale' : 'contrast-105'
                  }`}
                />
              )}
            </div>
          </div>

          <ArchivalCaptionBar
            illustration={illustration}
            resolvedPhotographer={resolvedPhotographer}
            resolvedLicense={resolvedLicense}
            onOpenRightsMetadata={() => {
              setIsMetadataOpen(true);
              setActiveTab('metadata');
            }}
          />

          {/* Bottom Complete Filmstrip Drawer — Positioned in flex flow so it never obscures image bottom/legend */}
          {isThumbnailsOpen && illustrationsList.length > 0 && (
            <ArchivalFilmstripBar
              illustration={illustration}
              illustrationsList={illustrationsList}
              filmstripRef={filmstripRef}
              onScrollFilmstrip={scrollFilmstrip}
              onSelectIllustration={onSelectIllustration}
            />
          )}
          </>
        }
        inspector={
          <ArchivalPlateInspector
            illustration={illustration}
            resolvedAcademiaVariant={resolvedAcademiaVariant}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onCloseInspector={() => setIsMetadataOpen(false)}
            metadataScrollRef={metadataScrollRef}
            resolvedLicense={resolvedLicense}
            resolvedLicenseUrl={resolvedLicenseUrl}
            resolvedRightsStatement={resolvedRightsStatement}
            resolvedAttributionText={resolvedAttributionText}
            resolvedInstitution={resolvedInstitution}
            resolvedCreator={resolvedCreator}
            resolvedPhotographer={resolvedPhotographer}
            resolvedAuthorRole={resolvedAuthorRole}
            resolvedRegistryId={resolvedRegistryId}
            resolvedPrimaryUrl={resolvedPrimaryUrl}
            resolvedHighResDownloadUrl={resolvedHighResDownloadUrl}
            hasCopiedAttribution={hasCopiedAttribution}
            onCopyAttribution={copyAttribution}
            activeCitationStyle={activeCitationStyle}
            onCitationStyleChange={setActiveCitationStyle}
            generateCitation={generateCitation}
            hasCopiedCitation={hasCopied}
            onCopyCitation={copyCitation}
            onExportBibTeX={handleExportBibTeX}
            onExportRIS={handleExportRIS}
            onExportCSL={handleExportCSL}
            onExportPDF={handleExportPDF}
            isExportingPDF={isExportingPDF}
          />
        }
      />
    </div>
  );

  if (mode === 'embedded') {
    return contentUI;
  }

  return (
    <AtlasDialog
      isOpen={Boolean(illustration)}
      onClose={onClose || (() => {})}
      label={illustration.title}
      overlayClassName="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-200"
      className={isFullscreen ? 'w-full h-full max-w-[98vw] max-h-[98vh]' : 'w-full max-w-7xl h-[92vh] max-h-[95vh]'}
    >
      {contentUI}
    </AtlasDialog>
  );
};

export default ArchivalImageViewer;
