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
  Compass,
  Camera
} from 'lucide-react';
import { DynamicIcon } from '../DynamicIcon';
import { AtlasDialog } from './AtlasDialog';
import { SplitViewerShell } from './SplitViewerShell';
import {
  ArchivalPlateInspector,
  ArchivalAcademiaVariant,
  ArchivalCitationStyle,
  ArchivalInspectorTab,
} from './ArchivalPlateInspector';
import { useFullscreenContainer } from '../../hooks/useFullscreenContainer';
import { useTransformPanZoom, dispatchViewportKeyboardShortcut } from '../../hooks/usePanZoomViewport';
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
  // Archival Scrutiny Filters & Layout Controls
  const [rotation, setRotation] = useState<number>(0);
  const [isHighContrast, setIsHighContrast] = useState<boolean>(false);
  const [isInverted, setIsInverted] = useState<boolean>(false);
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
    setIsInverted(false);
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
    setIsInverted(false);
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
    await copyToClipboard(text, 'citation', 'Copied archival plate citation to clipboard');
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
  const resolvedInstitution = illustration.institution || meta?.institution || meta?.copyright || (isUnesco ? 'UNESCO World Heritage Centre' : undefined);
  const resolvedCreator = illustration.creator || meta?.creator || (isUnesco && meta ? `UNESCO / State Party of ${meta.states}` : undefined);
  const resolvedPhotographer = illustration.photographer || illustration.author || meta?.photographer || meta?.author || (isUnesco ? 'UNESCO Photobank / Official Inscription Archives' : undefined);
  const resolvedAuthorRole = illustration.authorRole || meta?.authorRole || (isUnesco ? 'Official UNESCO Documentation & Inscription Registry' : undefined);
  const resolvedRegistryId = illustration.collectionOrRegistryId || meta?.collectionOrRegistryId || (isUnesco && meta ? `WHC-${meta.idNumber}` : illustration.regId);
  const resolvedPrimaryUrl = illustration.primaryUrl || meta?.primaryUrl || meta?.fileUrl || meta?.httpUrl || illustration.slaveryImagesPage || (isUnesco && meta ? `https://whc.unesco.org/en/list/${meta.idNumber}` : undefined);
  const resolvedHighResDownloadUrl = illustration.highResDownloadUrl || meta?.highResDownloadUrl || meta?.fileUrl || meta?.imageUrl || imageUrl;

  const copyAttribution = async () => {
    if (!resolvedAttributionText) return;
    await copyToClipboard(resolvedAttributionText, 'attribution', 'Copied attribution notice to clipboard');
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
            Plate {illustration.regId}
          </span>
          <h2 className="text-xs sm:text-sm md:text-base font-serif font-bold text-stone-900 dark:text-stone-100 truncate">
            {illustration.title}
          </h2>
          {currentIndex !== -1 && illustrationsList.length > 0 && (
            <span className="hidden md:inline-flex text-2xs font-mono text-stone-700 dark:text-stone-300">
              ({currentIndex + 1} of {illustrationsList.length})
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
                aria-label="Previous Plate"
                className="p-1.5 rounded-lg hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
                title="Previous Plate (Alt + ←)"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleNextIllustration}
                aria-label="Next Plate"
                className="p-1.5 rounded-lg hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
                title="Next Plate (Alt + →)"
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
              aria-label="Zoom In"
              className="p-1.5 rounded-lg hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
              title="Zoom In (+)"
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
              aria-label="Zoom Out"
              className="p-1.5 rounded-lg hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
              title="Zoom Out (-)"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>

            <div className="w-px h-3.5 bg-stone-300 dark:bg-white/20 mx-0.5" />

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isFullscreen 
                  ? 'bg-amber-900 text-amber-50 font-bold dark:bg-amber-500 dark:text-stone-950' 
                  : 'hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300'
              }`}
              title={isFullscreen ? "Exit Fullscreen (F)" : "Enter Fullscreen (F)"}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={resetViewport}
              aria-label="Reset Viewport"
              className="p-1.5 rounded-lg hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
              title="Reset Viewport"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setIsHighContrast(!isHighContrast)}
              aria-label="Toggle High Contrast Filter"
              aria-pressed={isHighContrast}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isHighContrast 
                  ? 'bg-amber-900 text-amber-50 font-bold dark:bg-amber-500 dark:text-stone-950' 
                  : 'hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300'
              }`}
              title="High Contrast Filter"
            >
              <Contrast className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Sleek Unified Pill containing Modal button */}
          {onOpenModal && (
            <div className="flex items-center bg-stone-200/70 dark:bg-stone-900 border border-stone-300/80 dark:border-stone-700/80 rounded-xl p-0.5">
              <button
                onClick={onOpenModal}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300"
                title="Open in Modal (Fullscreen Loupe)"
              >
                <DynamicIcon icon="carbon:expand-screen" className="w-3.5 h-3.5 text-amber-800 dark:text-amber-400" />
                <span className="hidden md:inline">Modal</span>
              </button>
            </div>
          )}

          {/* Toggle Thumbnails Strip */}
          {illustrationsList.length > 0 && (
            <button
              onClick={() => setIsThumbnailsOpen(!isThumbnailsOpen)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                isThumbnailsOpen 
                  ? 'bg-amber-900 text-amber-50 dark:bg-amber-500/20 dark:text-amber-300 shadow-2xs' 
                  : 'bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-300/80 border border-stone-300/70 dark:border-stone-700'
              }`}
              title="Toggle Filmstrip Tray"
            >
              <Grid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Filmstrip ({illustrationsList.length})</span>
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
                title="Hide Details Drawer"
              >
                <DynamicIcon icon="codicon:layout-sidebar-right-off" className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                <span className="hidden sm:inline">Hide Details</span>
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
                title="Show Details Drawer"
              >
                <DynamicIcon icon="codicon:layout-sidebar-right" className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                <span className="hidden sm:inline">Show Details</span>
              </m.button>
            )}
          </AnimatePresence>

          {mode === 'modal' && onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-stone-200/70 hover:bg-red-100 hover:text-red-900 dark:bg-stone-800 dark:hover:bg-red-950/60 dark:hover:text-red-300 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer border border-stone-300/70 dark:border-stone-700"
              aria-label="Close Archival Inspection"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Split Body: Interactive Viewport & Academic Dossier / Tray */}
      <SplitViewerShell
        isInspectorOpen={isMetadataOpen}
        inspectorAriaLabel="Archival Plate Dossier and Scholarly Metadata"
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
                      Archival Plate {illustration.regId}
                    </span>
                    <h4 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
                      {illustration.title}
                    </h4>
                    {illustration.date && (
                      <p className="text-xs text-stone-500 dark:text-stone-400 font-mono">
                        Date: {illustration.date}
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
                      <span>View at Primary Archival Repository</span>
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

          {/* Caption & Navigation Guidance Bar — Positioned OUTSIDE the image/zoom container */}
          <div className="w-full max-w-full overflow-hidden shrink-0 px-3 sm:px-4 py-2.5 bg-parchment-muted/95 dark:bg-stone-900/95 backdrop-blur-md border-t border-stone-200/90 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2 sm:gap-3 text-xs z-10">
            {/* Archival Plate Caption */}
            <div className="flex items-center gap-2 min-w-0 max-w-full sm:max-w-xl text-stone-700 dark:text-stone-300">
              <span className="font-serif font-semibold text-stone-900 dark:text-stone-100 truncate">
                {illustration.title}
              </span>
              {illustration.date && (
                <span className="text-stone-600 dark:text-stone-400 font-mono text-2xs shrink-0">
                  ({illustration.date})
                </span>
              )}
            </div>

            {/* Navigation Information Label / Pill & Photographer / License Pill */}
            <div className="flex items-center gap-2 min-w-0 max-w-full text-3xs font-mono text-stone-600 dark:text-stone-400 flex-wrap">
              {(resolvedPhotographer || resolvedLicense) && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMetadataOpen(true);
                    setActiveTab('metadata');
                  }}
                  className="inline-flex items-center gap-1.5 max-w-full min-w-0 px-3 py-1 rounded-full bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/20 dark:border-amber-400/20 text-amber-950 dark:text-amber-200 shadow-2xs hover:bg-amber-900/15 dark:hover:bg-amber-400/20 transition-all cursor-pointer"
                  title="View complete attribution and rights metadata card"
                >
                  <Camera className="w-3 h-3 text-amber-700 dark:text-amber-400 shrink-0" />
                  <span className="font-semibold truncate max-w-[140px] sm:max-w-[180px]">{resolvedPhotographer}</span>
                  <span className="w-1 h-1 rounded-full bg-amber-400/60 shrink-0" />
                  <span className="text-4xs px-1.5 py-0.5 rounded bg-amber-900/15 dark:bg-amber-400/20 font-bold shrink-0">
                    {resolvedLicense}
                  </span>
                </button>
              )}

              <span className="hidden md:inline-flex items-center gap-1.5 text-2xs font-mono text-stone-600 dark:text-stone-400">
                <Compass className="w-3 h-3 text-amber-700 dark:text-amber-400" />
                <span>Scroll wheel: Zoom · Drag: Pan · Alt + ← / →: Step plates</span>
              </span>
            </div>
          </div>

          {/* Bottom Complete Filmstrip Drawer — Positioned in flex flow so it never obscures image bottom/legend */}
          {isThumbnailsOpen && illustrationsList.length > 0 && (
            <div className="w-full shrink-0 bg-parchment/95 dark:bg-stone-950/95 backdrop-blur-md border-t border-stone-200/90 dark:border-stone-800 p-2.5 z-20 flex items-center gap-2 shadow-md">
              <div className="flex items-center gap-1 shrink-0 px-2 text-2xs font-mono text-stone-600 dark:text-stone-400">
                <span className="font-bold text-amber-900 dark:text-amber-400 uppercase tracking-wider">All Plates ({illustrationsList.length}):</span>
              </div>

              {/* Left Scroll Trigger */}
              <button
                type="button"
                onClick={() => scrollFilmstrip('left')}
                aria-label="Scroll Left"
                className="p-1.5 rounded-lg bg-stone-200/80 hover:bg-stone-300 text-stone-700 dark:bg-stone-900 dark:hover:bg-stone-800 dark:text-stone-300 border border-stone-300 dark:border-stone-700/60 transition-colors cursor-pointer shrink-0"
                title="Scroll Left"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>

              {/* Scrollable Container with all images */}
              <div 
                ref={filmstripRef}
                className="flex items-center gap-2.5 overflow-x-auto py-1 scroll-smooth sleek-scrollbar flex-1 min-w-0 overscroll-contain"
              >
                {illustrationsList.map((item, idx) => {
                  const isCurrent = item.objectId === illustration.objectId;
                  const rawThumb = item.imageUrls?.[0] || '';
                  const thumb = resolveAssetPath(rawThumb);
                  return (
                    <button
                      key={item.objectId}
                      data-thumb-id={item.objectId}
                      onClick={() => onSelectIllustration?.(item)}
                      className={`group relative w-16 sm:w-20 h-14 sm:h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer flex flex-col justify-end bg-stone-100 dark:bg-stone-900 ${
                        isCurrent 
                          ? 'border-amber-900 dark:border-amber-400 ring-2 ring-amber-900/30 dark:ring-amber-400/50 scale-105 shadow-md' 
                          : 'border-stone-300/80 dark:border-stone-800 opacity-75 hover:opacity-100 hover:border-amber-800/60 dark:hover:border-amber-500/50'
                      }`}
                      title={`${item.regId}: ${item.title}`}
                    >
                      {thumb ? (
                        <img 
                          src={thumb} 
                          alt={item.title} 
                          width={80}
                          height={64}
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          onError={(e) => {
                            const el = e.currentTarget;
                            const currentIdx = parseInt(el.getAttribute('data-candidate-idx') || '0', 10);
                            const candidateList = getAssetCandidateUrls(rawThumb);
                            if (currentIdx + 1 < candidateList.length) {
                              const nextIdx = currentIdx + 1;
                              el.setAttribute('data-candidate-idx', String(nextIdx));
                              el.src = candidateList[nextIdx];
                            } else {
                              // Hide broken img so backdrop and regId remain pristine
                              el.classList.add('hidden');
                            }
                          }}
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-stone-200 dark:bg-stone-800 text-stone-400">
                          <FileText className="w-5 h-5" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/10" />
                      <div className="relative z-10 px-1 py-0.5 text-4xs font-mono font-bold text-amber-200 dark:text-amber-300 truncate w-full bg-black/60 backdrop-blur-xs text-center">
                        {item.regId || `#${idx + 1}`}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Scroll Trigger */}
              <button
                type="button"
                onClick={() => scrollFilmstrip('right')}
                aria-label="Scroll Right"
                className="p-1.5 rounded-lg bg-stone-200/80 hover:bg-stone-300 text-stone-700 dark:bg-stone-900 dark:hover:bg-stone-800 dark:text-stone-300 border border-stone-300 dark:border-stone-700/60 transition-colors cursor-pointer shrink-0"
                title="Scroll Right"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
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
