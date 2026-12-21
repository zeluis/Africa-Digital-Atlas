import React, { useState, useEffect } from 'react';
import { usePrefersReducedMotion } from '../utils/motion';
import { AtlasDialog } from './common/AtlasDialog';
import { AtlasTabList } from './common/AtlasTabList';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { useTOr, useLocaleNamespace } from '../i18n/LanguageContext';
import { 
  Compass, 
  Map as MapIcon, 
  ShieldCheck, 
  Award, 
  X, 
  Copy, 
  Check, 
  ExternalLink, 
  Sparkles,
  Fingerprint,
  Database,
  HardDrive,
  Cpu,
  CheckCircle2,
  RefreshCw,
  Zap,
  Gauge,
  Wifi,
  WifiOff
} from 'lucide-react';
import { AfricaUnLogo } from './AfricaUnLogo';
import { CartographicCartouche } from './CartographicCartouche';
import { prewarmAllArchivalCaches, checkArchivalCacheReadiness, type CacheReadinessReport } from '../utils/imagePrecache';
import {
  getExtendedArchivePinStatus,
  pinExtendedOfflineArchive,
  OFFLINE_PIN_CHANGED_EVENT,
  type ExtendedArchivePinStatus,
} from '../utils/offlineArchivePin';

interface CartographicColophonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenCitationModal?: () => void;
  onOpenMethodologyAudit?: () => void;
}

export const CartographicColophonModal: React.FC<CartographicColophonModalProps> = ({
  isOpen,
  onClose,
  onOpenCitationModal,
  onOpenMethodologyAudit
}) => {
  const [activeTab, setActiveTab] = useState<'cartouche' | 'narrative' | 'expedition'>('cartouche');
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  const { copiedKey, liveAnnouncement, copyToClipboard } = useCopyToClipboard();
  const [isPrewarming, setIsPrewarming] = useState(false);
  const [prewarmResult, setPrewarmResult] = useState<{ cached: number; total: number } | null>(null);
  const [readinessScore, setReadinessScore] = useState(96);
  const [cacheStats, setCacheStats] = useState<CacheReadinessReport | null>(null);
  const [pinStatus, setPinStatus] = useState<ExtendedArchivePinStatus | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const refreshDiagnostics = () => {
      void checkArchivalCacheReadiness().then(stats => {
        if (!active) return;
        setCacheStats(stats);
        setReadinessScore(stats.score);
      });
      void getExtendedArchivePinStatus().then(status => {
        if (active) setPinStatus(status);
      }).catch(() => {});
    };
    refreshDiagnostics();
    window.addEventListener(OFFLINE_PIN_CHANGED_EVENT, refreshDiagnostics);
    return () => {
      active = false;
      window.removeEventListener(OFFLINE_PIN_CHANGED_EVENT, refreshDiagnostics);
    };
  }, [isOpen, activeTab]);

  const handleCopy = (text: string, key: string) => {
    void copyToClipboard(text, key, tOr('colophon.copied_ref', 'Copied colophon reference to clipboard'));
  };

  const handleTriggerPrewarm = async () => {
    setIsPrewarming(true);
    try {
      const [res] = await Promise.all([
        prewarmAllArchivalCaches(),
        pinExtendedOfflineArchive().catch(() => ({ pinnedCount: 0, totalCount: 0 })),
      ]);
      setPrewarmResult(res);
      const [updated, updatedPins] = await Promise.all([
        checkArchivalCacheReadiness(),
        getExtendedArchivePinStatus().catch(() => null),
      ]);
      setCacheStats(updated);
      setReadinessScore(updated.score);
      if (updatedPins) setPinStatus(updatedPins);
    } catch {
      // Graceful fallback
    } finally {
      setIsPrewarming(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AtlasDialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="colophon-modal-title"
      overlayClassName="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 bg-stone-950/85 backdrop-blur-md overflow-hidden"
      motionProps={{
        initial: reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 20 },
        animate: reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 },
        transition: reducedMotion ? { duration: 0.01 } : { duration: 0.25, ease: [0.16, 1, 0.3, 1] }
      }}
      className="relative w-full max-w-5xl max-h-[92dvh] bg-parchment dark:bg-stone-950 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 overflow-hidden flex flex-col z-10"
    >
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            {isPrewarming
              ? tOr('colophon.prewarm_sr_busy', 'Pre-warming offline archival image and UNESCO cache.')
              : prewarmResult
                ? tOr('colophon.prewarm_sr_done', 'Cache warm complete: {cached} of {total} assets primed.')
                    .replace('{cached}', String(prewarmResult.cached))
                    .replace('{total}', String(prewarmResult.total))
                : ''}
          </div>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-7 py-3.5 sm:py-4 bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 shrink-0">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 sm:p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-400 shrink-0">
                  <Compass className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 id="colophon-modal-title" className="text-sm sm:text-base font-extrabold text-stone-900 dark:text-stone-100 font-serif tracking-tight truncate">
                    {tOr('colophon.title', 'Official Cartographic Cartouche & Imprint')}
                  </h2>
                  <p className="text-2xs text-stone-500 dark:text-stone-400 font-mono truncate">
                    {tOr('colophon.subtitle', 'Afriata Cartographic Observatory · Geodesy Engine')}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="sm:hidden min-touch-target flex items-center justify-center p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500 transition-colors cursor-pointer shrink-0"
                title={tOr('colophon.close_title', 'Close Modal')}
                aria-label={tOr('colophon.close_aria', 'Close Cartographic Colophon modal')}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tab Switcher & Desktop Close */}
            <div className="flex items-center gap-2 min-w-0">
              <AtlasTabList
                ariaLabel={tOr('colophon.tabs_aria', 'Cartographic Colophon Sections')}
                value={activeTab}
                onChange={setActiveTab}
                className="flex items-center flex-nowrap overflow-x-auto no-scrollbar scroll-shadow-x bg-stone-100 dark:bg-stone-800 p-1 rounded-xl border border-stone-200/80 dark:border-stone-700/80 w-full sm:w-auto gap-1"
                items={[
                  { id: 'cartouche' as const, icon: <Compass className="w-3.5 h-3.5" />, label: tOr('colophon.tab_cartouche', 'Cartouche') },
                  { id: 'narrative' as const, icon: <Award className="w-3.5 h-3.5" />, label: tOr('colophon.tab_full', 'Full Colophon') },
                  {
                    id: 'expedition' as const,
                    icon: <Gauge className="w-3.5 h-3.5 text-emerald-500" />,
                    label: tOr('colophon.tab_expedition', 'Expedition Cache'),
                    title: tOr('colophon.tab_expedition_title', 'Offline Field Expedition Cache Readiness & Diagnostics'),
                  },
                ]}
                getTabClassName={(item, isActive) =>
                  `flex items-center gap-1.5 px-3 py-1.5 sm:py-1 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                    isActive
                      ? item.id === 'expedition'
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'bg-white dark:bg-stone-900 text-amber-800 dark:text-amber-300 shadow-xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                  }`
                }
              />

              <button
                type="button"
                onClick={onClose}
                className="hidden sm:flex min-touch-target items-center justify-center p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500 transition-colors cursor-pointer shrink-0"
                title={tOr('colophon.close_title', 'Close Modal')}
                aria-label={tOr('colophon.close_aria', 'Close Cartographic Colophon modal')}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Body Content */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain sleek-scrollbar p-4 sm:p-7 space-y-6 text-stone-800 dark:text-stone-200">
            {activeTab === 'cartouche' ? (
              /* ========================================================================= */
              /* 1. HIGH-RESOLUTION VECTOR CARTOUCHE DISPLAY (CLEAN, NO LOUPE OVERLAY)     */
              /* ========================================================================= */
              <div className="space-y-4">
                {/* Title & Canvas Banner */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-amber-500/[0.08] dark:bg-amber-500/[0.12] border border-amber-500/25">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-amber-500/20 text-amber-800 dark:text-amber-300">
                      <Compass className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-amber-950 dark:text-amber-200">
                        {tOr('colophon.plaque_heading', 'Official Continental Cartouche Plaque')}
                      </h4>
                      <p className="text-2xs text-stone-600 dark:text-stone-400 font-sans">
                        {e('colophon.plaque_desc')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                      <span className="text-3xs font-mono font-bold px-2.5 py-1 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 shadow-2xs">
                        {e('colophon.plaque_dim')}
                      </span>
                    </div>
                  </div>

                  {/* High-Resolution SVG Cartouche Container */}
                  <div className="w-full rounded-3xl bg-white dark:bg-stone-900 border-2 border-amber-500/30 dark:border-amber-500/20 shadow-xl overflow-hidden p-4 sm:p-6 flex items-center justify-center">
                    <div className="w-full max-w-4xl flex items-center justify-center">
                      <svg
                        viewBox="0 0 1760 880"
                        className="w-full h-auto max-h-[60vh] drop-shadow-md select-none"
                      >
                        <CartographicCartouche
                          x={0}
                          y={0}
                          scale={1.0}
                          theme="light"
                          activeMetricName={e('colophon.sample_metric')}
                        />
                      </svg>
                  </div>
                </div>

                {/* Key Technical Geodetic Metrics Summary */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                    <span className="text-3xs font-mono text-stone-500 block">{tOr('colophon.primary_grid', 'Primary Grid Space')}</span>
                    <span className="font-bold text-stone-900 dark:text-stone-100 text-sm font-mono">5,796 × 5,867 px</span>
                    <span className="text-3xs text-emerald-600 dark:text-emerald-400 block mt-0.5">{tOr('colophon.metric_vector', 'High-Precision Vector')}</span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                    <span className="text-3xs font-mono text-stone-500 block">{tOr('colophon.admin1_topo', 'Admin-1 Topology')}</span>
                    <span className="font-bold text-stone-900 dark:text-stone-100 text-sm font-mono">1,017 {tOr('colophon.subdivisions_unit', 'Subdivisions')}</span>
                    <span className="text-3xs text-amber-600 dark:text-amber-400 block mt-0.5">{tOr('colophon.metric_polygons', 'Provincial Polygons')}</span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                    <span className="text-3xs font-mono text-stone-500 block">{tOr('colophon.projection_std', 'Projection Standard')}</span>
                    <span className="font-bold text-stone-900 dark:text-stone-100 text-sm font-mono">WGS-84 Planar</span>
                    <span className="text-3xs text-stone-400 block mt-0.5">{tOr('colophon.metric_geodesic', 'Geodesic Calibration')}</span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                    <span className="text-3xs font-mono text-stone-500 block">{tOr('colophon.permanent_doi', 'Permanent DOI')}</span>
                    <span className="font-bold text-stone-900 dark:text-stone-100 text-2xs font-mono">10.6084/m9.figshare.34065711</span>
                    <span className="text-3xs text-indigo-600 dark:text-indigo-400 block mt-0.5">Figshare / OpenAIRE</span>
                  </div>
                </div>
              </div>
            ) : activeTab === 'narrative' ? (
              /* ========================================================================= */
              /* 2. SCHOLARLY NARRATIVE COLOPHON & CURATED STATEMENT                 */
              /* ========================================================================= */
              <div className="space-y-6">
                {/* Masthead Banner */}
                <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm relative overflow-hidden">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-amber-800 dark:text-amber-300 text-3xs font-mono font-bold uppercase tracking-wider">
                        <Sparkles className="w-3 h-3 text-amber-600" />
                        <span>{tOr('colophon.masthead_eyebrow', 'Permanent Scholarly Colophon · Observatory Edition 2026.1')}</span>
                      </div>
                      <h1 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 font-serif">
                        {tOr('colophon.masthead_h1', 'AFRICA CONTINENTAL DATA ATLAS')}
                      </h1>
                      <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 font-sans leading-relaxed">
                        {e('colophon.masthead_bio')}
                      </p>
                    </div>
                    <div className="shrink-0 flex items-center justify-center p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50">
                      <AfricaUnLogo size={52} variant="warm-tonal" interactive={false} />
                    </div>
                  </div>
                </div>

                {/* 1. Principal Authorship & Direction */}
                <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3">
                  <div className="flex items-center gap-2 border-b border-stone-100 dark:border-stone-800 pb-2.5">
                    <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100">
                      {tOr('colophon.s1_heading', '1. Principal Cartographer & Software Architect')}
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                    <div>
                      <span className="text-stone-500 dark:text-stone-400 block font-mono text-2xs">{tOr('colophon.author_role', 'Author & Principal Cartographer:')}</span>
                      <span className="font-bold text-stone-900 dark:text-stone-100 text-sm">ZéLuis F. Correia</span>
                      <p className="text-stone-600 dark:text-stone-400 text-2xs mt-0.5 leading-relaxed">
                        {e('colophon.author_bio')}
                      </p>
                    </div>
                    <div>
                      <span className="text-stone-500 dark:text-stone-400 block font-mono text-2xs">{tOr('colophon.observatory_label', 'Institutional Observatory:')}</span>
                      <span className="font-bold text-stone-900 dark:text-stone-100 text-sm">Afriata Open Science Repository</span>
                      <p className="text-stone-600 dark:text-stone-400 text-2xs mt-0.5 leading-relaxed">
                        {e('colophon.observatory_desc')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 2. Technical Geodesy & Cartographic Specifications */}
                <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3">
                  <div className="flex items-center gap-2 border-b border-stone-100 dark:border-stone-800 pb-2.5">
                    <MapIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100">
                      {tOr('colophon.s2_heading', '2. Technical Geodesy & Coordinate Engine')}
                    </h3>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                    <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800">
                      <span className="text-stone-500 text-3xs block">{tOr('colophon.coord_space', 'Coordinate Space')}</span>
                      <span className="font-bold text-stone-900 dark:text-stone-100">5,796 × 5,867 px</span>
                      <span className="text-3xs text-stone-400 block mt-0.5">{tOr('colophon.high_precision_cartesian', 'High-Precision Cartesian')}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800">
                      <span className="text-stone-500 text-3xs block">{tOr('colophon.subnational_detail', 'Sub-National Detail')}</span>
                      <span className="font-bold text-stone-900 dark:text-stone-100">1,017 Admin-1</span>
                      <span className="text-3xs text-stone-400 block mt-0.5">{tOr('colophon.metric_polygons', 'Provincial Polygons')}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800">
                      <span className="text-stone-500 text-3xs block">{tOr('colophon.sovereignty_scope', 'Sovereignty Scope')}</span>
                      <span className="font-bold text-stone-900 dark:text-stone-100">54 {tOr('colophon.nations_unit', 'Nations')}</span>
                      <span className="text-3xs text-stone-400 block mt-0.5">{e('colophon.au_un_compliant')}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800">
                      <span className="text-stone-500 text-3xs block">{tOr('colophon.graticule_precision', 'Graticule Precision')}</span>
                      <span className="font-bold text-stone-900 dark:text-stone-100">0.5px – 1.6px</span>
                      <span className="text-3xs text-stone-400 block mt-0.5">{tOr('colophon.hairline_strokes', 'Hairline Vector Strokes')}</span>
                    </div>
                  </div>
                </div>

                {/* 3. Canonical Legal Notice & Dual-Licensing Standard */}
                <div className="p-5 rounded-2xl bg-amber-500/[0.06] dark:bg-amber-500/[0.1] border border-amber-500/25 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-900 dark:text-amber-200">
                        {tOr('colophon.s3_heading', '3. Dual-Licensing Standard (LICENSE-ASSETS & LICENSE-CODE)')}
                      </h3>
                    </div>
                    <button
                      onClick={() => handleCopy(
                        `ZéLuis F. Correia is the author of all SVG maps and the Ethnic Tree Visualization and SVG. Unless stated otherwise, all graphics and visualizations have the same author.\nCreative Assets License (LICENSE-ASSETS): Creative Commons Attribution 4.0 International (CC BY 4.0).\nSource Code License (LICENSE-CODE): MIT License.\nDOI: https://doi.org/10.6084/m9.figshare.34065711`,
                        'colophon-legal'
                      )}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-900 dark:text-amber-200 text-2xs font-mono font-semibold transition-colors cursor-pointer"
                    >
                      {copiedKey === 'colophon-legal' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === 'colophon-legal' ? tOr('slave_trade.qb_copied', 'Copied') : tOr('colophon.copy_notice', 'Copy Notice')}</span>
                    </button>
                  </div>

                  <blockquote className="text-xs font-serif leading-relaxed text-stone-800 dark:text-stone-200 pl-3 border-l-2 border-amber-600 dark:border-amber-400">
                    &ldquo;{e('colophon.legal_quote')}&rdquo;
                  </blockquote>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                    <div className="p-3 rounded-xl bg-white/80 dark:bg-stone-900/80 border border-stone-200/80 dark:border-stone-800">
                      <span className="font-bold text-emerald-800 dark:text-emerald-300 block mb-1">
                        ✓ {tOr('colophon.cc_badge', 'Creative Assets: CC BY 4.0 (LICENSE-ASSETS)')}
                      </span>
                      <p className="text-stone-600 dark:text-stone-400 text-2xs leading-relaxed">
                        {e('colophon.cc_box')}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-white/80 dark:bg-stone-900/80 border border-stone-200/80 dark:border-stone-800">
                      <span className="font-bold text-amber-800 dark:text-amber-300 block mb-1">
                        ⚖ {tOr('colophon.mit_badge', 'Source Code: MIT License (LICENSE-CODE)')}
                      </span>
                      <p className="text-stone-600 dark:text-stone-400 text-2xs leading-relaxed">
                        {e('colophon.mit_box')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 5. Field Expedition Architecture & Offline Caching */}
                <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3">
                  <div className="flex items-center gap-2 border-b border-stone-100 dark:border-stone-800 pb-2.5">
                    <Gauge className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100">
                      {tOr('colophon.s5_heading', '5. Field Expedition Architecture & Offline Autonomous Caching')}
                    </h3>
                  </div>
                  <p className="text-xs font-serif leading-relaxed text-stone-700 dark:text-stone-300">
                    {e('colophon.expedition_arch_body')}
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab('expedition')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-300/60 dark:border-emerald-700/60 text-xs font-mono font-bold hover:bg-emerald-100 transition-colors cursor-pointer"
                    >
                      <Gauge className="w-3.5 h-3.5" />
                      <span>{tOr('colophon.inspect_gauge', 'Inspect Offline Readiness Gauge')}</span>
                      <span>→</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* ========================================================================= */
              /* 3. FIELD EXPEDITION CACHE READINESS GAUGE & OFFLINE DIAGNOSTICS VIEW     */
              /* ========================================================================= */
              <div className="space-y-6 text-left">
                {/* Hero Cache Readiness Banner */}
                <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-950/20 via-white dark:via-stone-900 to-amber-950/10 border border-emerald-500/30 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-xl">
                    <div className="inline-flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 text-xs font-mono font-bold uppercase tracking-wider">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{tOr('colophon.expedition_ready', 'Field Expedition Ready · Offline Operational')}</span>
                    </div>
                    <h3 className="text-2xl font-serif font-black text-stone-900 dark:text-stone-100">
                      {tOr('colophon.gauge_title', 'Offline Cartographic Readiness Gauge')}
                    </h3>
                    <p className="text-xs font-serif leading-relaxed text-stone-600 dark:text-stone-300">
                      {e('colophon.gauge_hero_body')}
                    </p>
                  </div>

                  {/* Circular/Percentage Gauge */}
                  <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-white dark:bg-stone-950 border border-emerald-500/40 shadow-xl shrink-0 text-center w-full md:w-48">
                    <div className="relative w-20 h-20 flex items-center justify-center">
                      <svg className="w-20 h-20 -rotate-90" viewBox="0 0 36 36">
                        <path
                          className="text-stone-200 dark:text-stone-800"
                          strokeWidth="3"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        <path
                          className="text-emerald-500 transition-all duration-1000 ease-out"
                          strokeDasharray={`${readinessScore}, 100`}
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                      </svg>
                      <div className="absolute flex flex-col items-center">
                        <span className="text-xl font-mono font-black text-stone-900 dark:text-stone-100">
                          {readinessScore}%
                        </span>
                      </div>
                    </div>
                    <span className="text-3xs font-mono uppercase font-bold text-emerald-700 dark:text-emerald-400 mt-2">
                      {tOr('colophon.expedition_primed', 'Expedition Primed')}
                    </span>
                  </div>
                </div>

                {/* Subsystem Health Matrix */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Subsystem 1: Vector Geodesy */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="p-2 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-400">
                        <MapIcon className="w-4 h-4" />
                      </div>
                      <span className="text-emerald-800 dark:text-emerald-300 font-mono text-3xs font-bold">
                        ✓ {e('colophon.in_memory_badge')}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-xs text-stone-900 dark:text-stone-100">
                        {tOr('colophon.sub1_title', 'Continental Vector Topology')}
                      </h4>
                      <p className="text-2xs font-mono text-stone-500 dark:text-stone-400 pt-0.5">
                        5,796 × 5,867 {tOr('colophon.coord_space', 'Coordinate Space')}
                      </p>
                    </div>
                    <p className="text-2xs text-stone-600 dark:text-stone-400 leading-snug">
                      {e('colophon.sub1_desc')}
                    </p>
                  </div>

                  {/* Subsystem 2: Trade Corridors */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="p-2 rounded-xl bg-purple-500/10 text-purple-700 dark:text-purple-400">
                        <Compass className="w-4 h-4" />
                      </div>
                      <span className="text-emerald-800 dark:text-emerald-300 font-mono text-3xs font-bold">
                        ✓ {tOr('colophon.status_ready', 'Ready')}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-xs text-stone-900 dark:text-stone-100">
                        {tOr('colophon.sub2_title', 'Pre-Colonial Corridors & Dynasties')}
                      </h4>
                      <p className="text-2xs font-mono text-stone-500 dark:text-stone-400 pt-0.5">
                        18 {tOr('colophon.conduits_unit', 'Conduits')} • 10 {tOr('colophon.kingdoms_unit', 'Kingdoms')}
                      </p>
                    </div>
                    <p className="text-2xs text-stone-600 dark:text-stone-400 leading-snug">
                      {e('colophon.sub2_desc')}
                    </p>
                  </div>

                  {/* Subsystem 3: Archival Image Precache */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-700 dark:text-cyan-400">
                        <HardDrive className="w-4 h-4" />
                      </div>
                      <span className="text-emerald-800 dark:text-emerald-300 font-mono text-3xs font-bold">
                        {cacheStats?.isStorageAvailable ? '✓ CacheStorage' : `✓ ${tOr('colophon.in_memory_bundle', 'In-Memory Bundle')}`}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-xs text-stone-900 dark:text-stone-100">
                        {tOr('colophon.sub3_title', 'Archival Engravings & Castas')}
                      </h4>
                      <p className="text-2xs font-mono text-stone-500 dark:text-stone-400 pt-0.5">
                        {cacheStats
                          ? tOr('colophon.plates_verified', '{cached} of {total} Plates Verified')
                              .replace('{cached}', String(cacheStats.cachedCount))
                              .replace('{total}', String(cacheStats.totalCount))
                          : e('colophon.plates_fallback')}
                      </p>
                    </div>
                    <p className="text-2xs text-stone-600 dark:text-stone-400 leading-snug">
                      {e('colophon.sub3_desc')}
                    </p>
                  </div>

                  {/* Subsystem 4: Multilateral Indicators */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                        <Database className="w-4 h-4" />
                      </div>
                      <span className="text-emerald-800 dark:text-emerald-300 font-mono text-3xs font-bold">
                        ✓ {tOr('colophon.local_store', 'Local Store')}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-xs text-stone-900 dark:text-stone-100">
                        {tOr('colophon.sub4_title', '54 Sovereign Indicator & Corpus Packs')}
                      </h4>
                      <p className="text-2xs font-mono text-stone-500 dark:text-stone-400 pt-0.5">
                        {pinStatus
                          ? e('colophon.tiers_corpora_fmt')
                              .replace('{pt}', String(pinStatus.pinnedTierCount))
                              .replace('{tt}', String(pinStatus.totalTierCount))
                              .replace('{pu}', String(pinStatus.unifiedPinnedCount))
                              .replace('{tu}', String(pinStatus.unifiedTotalCount))
                          : e('colophon.macro_ind_fallback')}
                      </p>
                    </div>
                    <p className="text-2xs text-stone-600 dark:text-stone-400 leading-snug">
                      {e('colophon.sub4_desc')}
                    </p>
                  </div>
                </div>

                {/* Pre-warming Action Bar */}
                <div className="p-4 sm:p-5 rounded-2xl bg-parchment dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-0.5 text-center sm:text-left">
                    <span className="text-xs font-mono font-bold text-stone-900 dark:text-stone-100 block">
                      {tOr('colophon.prewarm_heading', 'Cache Synchronization & Pre-warming Control')}
                    </span>
                    <span className="text-2xs font-serif text-stone-500 dark:text-stone-400">
                      {tOr('colophon.prewarm_sub', 'Pins all {count} offline dataset packs and pre-warms antique archival plates into CacheStorage.')
                        .replace('{count}', String(pinStatus?.totalTierCount ?? 3))}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    {prewarmResult && (
                      <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-bold">
                        ✓ {prewarmResult.cached} {tOr('colophon.assets_primed', 'Assets Primed')}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={handleTriggerPrewarm}
                      disabled={isPrewarming}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-mono font-bold transition-all shadow-sm cursor-pointer active:scale-95"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isPrewarming ? 'motion-safe:animate-spin' : ''}`} />
                      <span>{isPrewarming ? tOr('colophon.prewarm_busy', 'Pre-warming Cache...') : tOr('colophon.prewarm_cta', 'Verify & Pre-warm Cache')}</span>
                    </button>
                  </div>
                </div>

                {/* Field Expedition Researcher Protocol */}
                <div className="p-4 rounded-2xl bg-amber-500/[0.07] border border-amber-500/25 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-900 dark:text-amber-200">
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    <span>{tOr('colophon.protocol_title', 'Field Expedition Researcher Protocol')}</span>
                  </div>
                  <p className="text-xs font-serif leading-relaxed text-stone-700 dark:text-stone-300">
                    {e('colophon.protocol_body')}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 safe-pb bg-white dark:bg-stone-900 border-t border-stone-200 dark:border-stone-800 shrink-0">
            <span className="text-xs text-stone-500 dark:text-stone-400 font-mono text-center sm:text-left">
              {tOr('colophon.footer_spec', 'Colophon Spec v2.4 · Authored by ZéLuis F. Correia')}
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {onOpenMethodologyAudit && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenMethodologyAudit();
                  }}
                  className="px-3.5 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-semibold transition-colors cursor-pointer"
                >
                  {tOr('colophon.methodology_btn', 'Methodology & Audit')}
                </button>
              )}
              {onOpenCitationModal && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCitationModal();
                  }}
                  className="px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {tOr('colophon.cite_platform', 'Cite this Platform')}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 hover:bg-stone-800 text-white dark:text-stone-900 text-xs font-bold transition-colors cursor-pointer"
              >
                {tOr('cite_modal.close', 'Close')}
              </button>
            </div>
          </div>
    </AtlasDialog>
  );
};

export default CartographicColophonModal;
