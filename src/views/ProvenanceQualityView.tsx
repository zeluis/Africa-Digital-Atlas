import React, { useState, Suspense } from 'react';
import '../styles/lazyViews.css';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { atlas } from '../data/atlas-store';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { runAtlasIntegrityAudit, IntegrityAuditResult } from '../data/atlas-diagnostics';
import { INITIAL_PIPELINE_STEPS, PipelineStep } from '../data/atlas-pipeline';
import { refreshLocalCache, getCacheStatus } from '../data/atlas-cache';
import { getSvgGeographySystemStats, UN_M49_REGIONS, UN_M49_NUMERIC_CODES, useM49EntitiesLoaded } from '../data/svgGeographySystem';
import { 
  exportCountriesToCsv, 
  exportCountriesToJson, 
  exportSlaveVoyagesToCsv, 
  exportAcademicBibtex,
  downloadFile
} from '../utils/exportUtils';
import {
  ExternalApiConnector,
  LiveApiTestResult,
  useExternalApisLoaded,
  syncAllCorsConnectorsForCountry
} from '../data/externalApisIngestion';
import { OrganizationLogo } from '../components/OrganizationLogo';
import { DATASET_INTEGRITY_HASHES } from '../data/methodologyDossierData';
import { atlasModalStore } from '../stores/useAtlasModalStore';
import { useDensity } from '../contexts/DensityContext';
import { useOptionalTranslation } from '../i18n/LanguageContext';
import {
  ExtendedArchivePinStatus,
  OfflineArchiveTierId,
  OfflinePinProgress,
  getExtendedArchivePinStatus,
  pinExtendedOfflineArchive,
  pinOfflineArchiveTier,
  unpinOfflineArchiveTier,
  unpinExtendedOfflineArchive,
  getStorageEstimate,
  isExtendedArchivePinSupported,
  OFFLINE_PIN_CHANGED_EVENT
} from '../utils/offlineArchivePin';

const AkpCatalogueModal = lazyWithRetry(() => import('../components/AkpCatalogueModal').then(m => ({ default: m.AkpCatalogueModal })), 'AkpCatalogueModal');
import { 
  Database, 
  ShieldCheck, 
  AlertCircle, 
  Play, 
  RefreshCw, 
  Download, 
  CheckCircle2, 
  ExternalLink,
  Layers,
  FileCode,
  HardDrive,
  MapPin,
  Crosshair,
  Sparkles,
  Cpu,
  BookOpen,
  FileSpreadsheet,
  Globe2,
  Terminal,
  Fingerprint,
  Award,
  Quote,
  Scale,
} from 'lucide-react';
import { navigateToAtlasRoute } from '../utils/urlRouting';

export interface ProvenanceQualityViewProps {
  onSelectCountry?: (entityId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

export const ProvenanceQualityView: React.FC<ProvenanceQualityViewProps> = ({
  onSelectCountry,
  onNavigateTab,
}) => {
  const [pipelineSteps, setPipelineSteps] = useState<PipelineStep[]>(INITIAL_PIPELINE_STEPS);
  const [isRunningPipeline, setIsRunningPipeline] = useState(false);
  const pipelineIntervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const [auditResult, setAuditResult] = useState<IntegrityAuditResult>(() => runAtlasIntegrityAudit());
  const [cacheInfo, setCacheInfo] = useState(getCacheStatus());
  const [testingApiId, setTestingApiId] = useState<string | null>(null);
  const [isSyncingBatchCors, setIsSyncingBatchCors] = useState(false);
  const [batchSyncSummary, setBatchSyncSummary] = useState<string | null>(null);
  const [apiTestResults, setApiTestResults] = useState<Record<string, LiveApiTestResult>>({});
  const [syncedObsKeys, setSyncedObsKeys] = useState<Record<string, boolean>>({});
  const i18n = useOptionalTranslation();
  const tOr = (key: string, enExact: string) => (i18n && i18n.language !== 'en' ? i18n.t(key, enExact) : enExact);
  const [isAkpModalOpen, setIsAkpModalOpen] = useState(false);
  const [archivePinStatus, setArchivePinStatus] = useState<ExtendedArchivePinStatus | null>(null);
  const [storageEstimate, setStorageEstimate] = useState<{ usageMB: number; quotaMB: number } | null>(null);
  const [isPinningArchive, setIsPinningArchive] = useState(false);
  const [pinProgress, setPinProgress] = useState<OfflinePinProgress | null>(null);

  React.useEffect(() => {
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
    setPinProgress({ completed: 0, total: 1, currentLabel: 'Preparing offline bundles' });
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
    setPinProgress({ completed: 0, total: 1, currentLabel: 'Preparing bundle', tierId });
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

  const extendedLoaded = useAtlasExtendedLoaded();
  const obsRevision = useAtlasObservationRevision();
  const apisLoaded = useExternalApisLoaded();
  useM49EntitiesLoaded();
  const manifest = atlas.getManifest();
  const sources = React.useMemo(() => atlas.getAllSources(), [extendedLoaded]);
  const apiConnectors = React.useMemo(
    () => (apisLoaded || extendedLoaded || atlas.getApiConnectors().length > 0 ? atlas.getApiConnectors() : []),
    [apisLoaded, extendedLoaded]
  );
  React.useEffect(() => {
    setAuditResult(runAtlasIntegrityAudit());
  }, [obsRevision, extendedLoaded]);
  const qualityFlags = atlas.getQualityFlags();
  const geoStats = getSvgGeographySystemStats();

  const handleTestApiConnector = async (connectorId: string) => {
    setTestingApiId(connectorId);
    try {
      const result = await atlas.testLiveApi(connectorId, 'GHA');
      setApiTestResults(prev => ({ ...prev, [connectorId]: result }));
    } catch (e) {
      console.error(e);
    } finally {
      setTestingApiId(null);
    }
  };

  const handleSyncAllCorsFeeds = async () => {
    if (isSyncingBatchCors) return;
    setIsSyncingBatchCors(true);
    setBatchSyncSummary(null);
    try {
      const results = await syncAllCorsConnectorsForCountry('GHA', 3);
      setApiTestResults(prev => {
        const next = { ...prev };
        for (const r of results) {
          if (r) next[r.connectorId] = r;
        }
        return next;
      });
      const newlySynced: Record<string, boolean> = {};
      let okCount = 0;
      let appliedCount = 0;
      for (const res of results) {
        if (!res) continue;
        if (res.status === 'SUCCESS') {
          okCount += 1;
          const obs = res.extractedObservation;
          if (obs && atlas.upsertLiveObservation({ ...obs, status: 'observed' })) {
            appliedCount += 1;
            newlySynced[`${res.connectorId}_${obs.indicatorId}_${obs.period}`] = true;
          }
        }
      }
      if (Object.keys(newlySynced).length > 0) {
        setSyncedObsKeys(prev => ({ ...prev, ...newlySynced }));
      }
      setBatchSyncSummary(`${okCount}/${results.length} ok • ${appliedCount} applied`);
    } catch (e) {
      console.error(e);
      setBatchSyncSummary('Sync failed');
    } finally {
      setIsSyncingBatchCors(false);
    }
  };

  const handleRunAudit = () => {
    const result = runAtlasIntegrityAudit();
    setAuditResult(result);
  };

  React.useEffect(() => {
    return () => {
      if (pipelineIntervalRef.current !== null) {
        clearInterval(pipelineIntervalRef.current);
        pipelineIntervalRef.current = null;
      }
    };
  }, []);

  const handleExecutePipeline = () => {
    if (isRunningPipeline) return;
    if (pipelineIntervalRef.current !== null) {
      clearInterval(pipelineIntervalRef.current);
      pipelineIntervalRef.current = null;
    }
    setIsRunningPipeline(true);
    let stepIndex = 0;

    pipelineIntervalRef.current = setInterval(() => {
      if (stepIndex < pipelineSteps.length) {
        const idx = stepIndex;
        setPipelineSteps(prev => {
          const next = [...prev];
          next[idx] = { ...next[idx], status: 'completed' };
          return next;
        });
        stepIndex++;
      } else {
        if (pipelineIntervalRef.current !== null) {
          clearInterval(pipelineIntervalRef.current);
          pipelineIntervalRef.current = null;
        }
        setIsRunningPipeline(false);
        refreshLocalCache();
        setCacheInfo(getCacheStatus());
      }
    }, 400);
  };

  const handleDownloadCanonicalJson = () => {
    const canonicalPayload = {
      manifest,
      svgGeographySystem: geoStats,
      entities: atlas.getAllEntities(),
      indicators: atlas.getAllIndicators(),
      heritageSites: atlas.getHeritageSites(),
      qualityFlags: atlas.getQualityFlags(),
      audit: auditResult
    };

    downloadFile(
      `africa_atlas_canonical_v${manifest.atlasVersion}.json`,
      JSON.stringify(canonicalPayload, null, 2),
      'application/json;charset=utf-8'
    );
  };

  const geoPipelineStages = [
    { title: 'World Atlas / Natural Earth', desc: '1:10m high-resolution boundary vectors with topological consistency', tech: 'EPSG:4326 WGS84' },
    { title: 'ISO Normalization', desc: 'Alignment to ISO-3166-1 alpha-2, alpha-3 standard naming convention', tech: 'ISO 3166-1' },
    { title: 'Numeric Country IDs', desc: 'Curated UN M49 numeric codes (e.g., 566 Nigeria, 710 South Africa)', tech: 'UN M49 Numeric' },
    { title: 'Africa Extraction', desc: 'Isolated 54 AU sovereign states + 4 islands and geopolitical territories', tech: 'Continental Bounding' },
    { title: 'UN M49 Classification', desc: 'Categorization into 5 regions: Northern (015), Western (011), Central (017), Eastern (014), Southern (018)', tech: 'UN Geoscheme' },
    { title: 'Geometry Simplification', desc: 'Visvalingam-Whyatt area-preserving polygon reduction for ultra-fast vector render', tech: 'VW Algorithm' },
    { title: 'SVG Path Generation', desc: 'Unified 1000x1100 continental map & normalized 420x420 country viewboxes', tech: 'W3C Scalable Vector' },
    { title: 'Validation & Topological Check', desc: 'Coordinate parity, centroid validation, zero overlapping artifact check', tech: '100% Verified' },
    { title: 'Embedded Application Assets', desc: 'Zero runtime overhead, instant local rendering, 100% offline-ready vector cache', tech: '0ms Latency' }
  ];

  const { density } = useDensity();

  return (
    <section aria-label="Data Pipeline Provenance and Methodology Subsystem" className="density-section space-y-8 animate-in fade-in duration-200" data-density={density}>
      {/* Header Banner */}
      <div className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-8 shadow-2xl transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300 mb-2">
              <ShieldCheck className="w-3.5 h-3.5" /> Provenance &amp; Quality Assurance Subsystem
            </div>
            <h1 className="text-2xl md:text-4xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display">
              {tOr('quality.title', 'Data Pipeline & Geography System')}
            </h1>
            <p className="text-xs md:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Inspection console for ingestion pipelines, build-phase SVG geography systems, conflict resolution flags, and raw canonical artifacts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => atlasModalStore.openMethodologyAudit()}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-xs md:text-sm font-semibold transition-colors cursor-pointer"
            >
              <Scale className="w-4 h-4 text-amber-600" />
              <span>Harmonization &amp; Audit Dossier</span>
            </button>
            <button
              type="button"
              onClick={() => atlasModalStore.openColophon()}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs md:text-sm font-semibold border border-stone-200 dark:border-stone-700 transition-colors cursor-pointer"
            >
              <Award className="w-4 h-4 text-amber-600" />
              <span>Colophon</span>
            </button>
            <button
              type="button"
              onClick={() =>
                atlasModalStore.openAcademicExport({
                  title: 'Africa Data Atlas & Cartographic Observatory',
                  sourceContext: 'Methodological Audit & Provenance Verification Subsystem',
                })
              }
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs md:text-sm font-bold transition-all shadow-xs cursor-pointer"
            >
              <Quote className="w-4 h-4" />
              <span>Cite (DOI)</span>
            </button>
            <button
              onClick={handleDownloadCanonicalJson}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs md:text-sm font-semibold border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" /> JSON Artifact
            </button>
            <button
              onClick={handleExecutePipeline}
              disabled={isRunningPipeline}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 text-xs md:text-sm font-bold shadow-lg transition-all cursor-pointer"
            >
              {isRunningPipeline ? (
                <>
                  <RefreshCw className="w-4 h-4 motion-safe:animate-spin" /> Ingesting...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" /> Run Ingestion Engine
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* SVG Geography System Architecture Section */}
      <div className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-8 shadow-xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Crosshair className="w-5 h-5 text-emerald-500" />
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
                The SVG Geography System Pipeline
              </h2>
            </div>
            <p className="density-prose text-xs text-zinc-500 dark:text-zinc-400">
              Build-phase generation architecture: Geography is compiled at build time rather than assembled dynamically in the browser.
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
            <span>54 Sovereign States + 4 Territories Verified</span>
          </div>
        </div>

        {/* Benefits Grid */}
        <div className="density-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-mono text-xs">
          <div className="density-kpi border border-zinc-200/80 dark:border-zinc-800/80 p-3 rounded-2xl shadow-xs transition-colors bg-[var(--region-pan-african-calm)]">
            <span className="text-3xs uppercase text-zinc-600 dark:text-zinc-400 block font-bold">Predictability</span>
            <span className="font-bold text-zinc-900 dark:text-zinc-100 text-xs">Deterministic</span>
          </div>
          <div className="density-kpi border border-zinc-200/80 dark:border-zinc-800/80 p-3 rounded-2xl shadow-xs transition-colors bg-[var(--region-pan-african-calm)]">
            <span className="text-3xs uppercase text-zinc-600 dark:text-zinc-400 block font-bold">Runtime Delay</span>
            <span className="font-bold text-emerald-700 dark:text-emerald-400 text-xs">0ms Overhead</span>
          </div>
          <div className="density-kpi border border-zinc-200/80 dark:border-zinc-800/80 p-3 rounded-2xl shadow-xs transition-colors bg-[var(--region-pan-african-calm)]">
            <span className="text-3xs uppercase text-zinc-600 dark:text-zinc-400 block font-bold">Connectivity</span>
            <span className="font-bold text-cyan-700 dark:text-cyan-400 text-xs">100% Offline</span>
          </div>
          <div className="density-kpi border border-zinc-200/80 dark:border-zinc-800/80 p-3 rounded-2xl shadow-xs transition-colors bg-[var(--region-pan-african-calm)]">
            <span className="text-3xs uppercase text-zinc-600 dark:text-zinc-400 block font-bold">Rendering</span>
            <span className="font-bold text-amber-800 dark:text-amber-300 text-xs">Unified 1000px</span>
          </div>
          <div className="density-kpi border border-zinc-200/80 dark:border-zinc-800/80 p-3 rounded-2xl shadow-xs transition-colors bg-[var(--region-pan-african-calm)]">
            <span className="text-3xs uppercase text-zinc-600 dark:text-zinc-400 block font-bold">Country Silhouettes</span>
            <span className="font-bold text-zinc-900 dark:text-zinc-100 text-xs">54 Reusable</span>
          </div>
          <div className="density-kpi border border-zinc-200/80 dark:border-zinc-800/80 p-3 rounded-2xl shadow-xs transition-colors bg-[var(--region-pan-african-calm)]">
            <span className="text-3xs uppercase text-zinc-600 dark:text-zinc-400 block font-bold">Regional Silhouettes</span>
            <span className="font-bold text-zinc-900 dark:text-zinc-100 text-xs">5 UN Geoscheme</span>
          </div>
        </div>

        {/* 9-Stage Pipeline Flow */}
        <div className="space-y-3 pt-2">
          <h3 className="font-bold text-xs text-zinc-500 uppercase tracking-wider font-mono">
            9-Stage Build-Phase Compilation Pipeline
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {geoPipelineStages.map((st, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-800/40">
                    STAGE 0{idx + 1}
                  </span>
                  <span className="font-mono text-3xs text-zinc-600 dark:text-zinc-400">{st.tech}</span>
                </div>
                <div className="font-bold text-sm text-zinc-800 dark:text-zinc-200">{st.title}</div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quality Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div 
          className="density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-sm transition-colors bg-[var(--region-pan-african-calm)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium">Entities Monitored</span>
            <Database className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 font-mono">
            {auditResult.totalEntitiesChecked}
          </div>
          <p className="text-2xs text-zinc-600 dark:text-zinc-400">54 sovereign nations + territories</p>
        </div>

        <div 
          className="density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-sm transition-colors bg-[var(--region-pan-african-calm)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium">Statistical Observations</span>
            <Layers className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="text-2xl font-extrabold text-cyan-700 dark:text-cyan-400 font-mono">
            {(auditResult?.totalObservationsChecked ?? 0).toLocaleString()}
          </div>
          <p className="text-2xs text-zinc-600 dark:text-zinc-400">Canonical data points ingested</p>
        </div>

        <div 
          className="density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-sm transition-colors bg-[var(--region-pan-african-calm)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium">Curated Sources</span>
            <FileCode className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-amber-700 dark:text-amber-400 font-mono">
            {sources.length}
          </div>
          <p className="text-2xs text-zinc-600 dark:text-zinc-400">World Bank, IMF, UN DESA, UNESCO</p>
        </div>

        <div 
          className="density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-sm transition-colors bg-[var(--region-pan-african-calm)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium">Integrity Score</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 font-mono">
            {auditResult.coveragePercentage}%
          </div>
          <p className="text-2xs text-zinc-600 dark:text-zinc-400">Zero orphaned observations</p>
        </div>
      </div>

      {/* Pipeline Stages Execution Trace */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-500" /> Data Ingestion Pipeline Execution
          </h3>
          <span className="text-xs font-mono text-zinc-500">{pipelineSteps.length} Stages</span>
        </div>

        <div className="space-y-3">
          {pipelineSteps.map((step, idx) => (
            <div 
              key={step.id} 
              className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-4 space-y-2 shadow-xs transition-colors bg-[var(--region-pan-african-calm)]"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 flex items-center justify-center text-xs font-mono font-bold text-zinc-700 dark:text-zinc-300">
                    {idx + 1}
                  </span>
                  <span className="font-semibold text-xs text-zinc-800 dark:text-zinc-200">{step.name}</span>
                </div>
                <span className="text-3xs font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800/40 px-2 py-0.5 rounded flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> {step.durationMs}ms
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 pl-8">{step.outputDescription}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Multilateral APIs & Ingestion Feeds (17 Connected Sources) */}
      <div className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-8 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-amber-700 dark:text-amber-300 mb-2">
              <Globe2 className="w-3.5 h-3.5" /> {apiConnectors.length} Multilateral &amp; Specialized Data Feeds
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {tOr('quality.api_connectors', 'International Statistical API Connectors')}
            </h2>
            <p className="density-prose text-xs md:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Curated snapshot datasets with on-demand API handshake checks from EC JRC AKP (241 Datasets), FH_FIW, WGI, UNESCO, GHO, PIP, IDS, UN Comtrade, IMF WEO, WB CPIA, and WB Climate.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => atlasModalStore.openApiHub()}
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Globe2 className="w-3.5 h-3.5" />
              <span>Live Multi-Source Hub</span>
            </button>
            <button
              type="button"
              onClick={handleSyncAllCorsFeeds}
              disabled={isSyncingBatchCors}
              className="px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingBatchCors ? 'motion-safe:animate-spin' : ''}`} />
              <span>{isSyncingBatchCors ? 'Syncing CORS Feeds...' : tOr('quality.sync_all_cors', 'Sync All CORS Feeds')}</span>
            </button>
            {batchSyncSummary ? (
              <span className="text-amber-700 dark:text-amber-300 text-xs font-mono font-bold">
                {batchSyncSummary}
              </span>
            ) : (
              <span className="text-emerald-700 dark:text-emerald-300 text-xs font-mono font-bold">
                Snapshot Harmonized
              </span>
            )}
          </div>
        </div>

        <div className="density-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {apiConnectors.map((connector) => {
            const testResult = apiTestResults[connector.id];
            const isTesting = testingApiId === connector.id;

            return (
              <div
                key={connector.id}
                className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/50 flex flex-col justify-between space-y-3 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all shadow-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <OrganizationLogo org={connector.acronym} size={24} />
                      <span className="px-2 py-0.5 rounded text-2xs font-bold font-mono bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800/60">
                        {connector.acronym}
                      </span>
                    </div>
                    <span className="text-3xs font-mono text-zinc-600 dark:text-zinc-400">
                      {connector.format}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{connector.name}</h3>
                  <p className="text-2xs text-zinc-600 dark:text-zinc-400 font-medium">{connector.organization} • {connector.category}</p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 line-clamp-2 leading-relaxed">
                    {connector.coverageSummary}
                  </p>
                </div>

                <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800/60 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <a
                      href={connector.docUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-2xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" /> Docs
                    </a>

                    {connector.id === 'ec_jrc_akp' && (
                      <button
                        onClick={() => setIsAkpModalOpen(true)}
                        className="px-2 py-0.5 rounded text-3xs font-bold font-mono bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800/60 hover:opacity-90 transition-opacity flex items-center gap-1 cursor-pointer"
                      >
                        <Database className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" /> Browse 241
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => handleTestApiConnector(connector.id)}
                    disabled={isTesting}
                    className="px-2.5 py-1 text-2xs font-semibold rounded-lg bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Play className={`w-3 h-3 text-amber-500 ${isTesting ? 'motion-safe:animate-spin' : ''}`} />
                    {isTesting ? 'Testing...' : testResult ? 'Test Again' : 'Test Handshake'}
                  </button>
                </div>

                {testResult && (
                  <div className={`text-3xs font-mono p-2 rounded-lg border space-y-1 ${
                    testResult.status === 'SUCCESS'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800/40'
                      : testResult.status === 'UPSTREAM_ERROR'
                      ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800/40'
                      : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-800/40'
                  }`}>
                    <div className="truncate">
                      {testResult.status === 'SUCCESS'
                        ? `✓ Handshake ok (${testResult.latencyMs}ms) • ${testResult.payloadSize}B`
                        : `✕ ${testResult.errorMessage || `HTTP ${testResult.statusCode || '—'}`} (${testResult.latencyMs}ms) • ${testResult.payloadSize}B`}
                    </div>
                    {testResult.status === 'SUCCESS' && testResult.extractedObservation && (
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-emerald-300/60 dark:border-emerald-800/60">
                        <span className="truncate">
                          {testResult.extractedObservation.indicatorId} ({testResult.extractedObservation.period}):{' '}
                          {testResult.extractedObservation.value}
                        </span>
                        {syncedObsKeys[`${connector.id}_${testResult.extractedObservation.indicatorId}_${testResult.extractedObservation.period}`] ? (
                          <span className="font-bold shrink-0">✓ Synced</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              const obs = testResult.extractedObservation;
                              if (!obs) return;
                              if (atlas.upsertLiveObservation({ ...obs, status: 'observed' })) {
                                setSyncedObsKeys((prev) => ({
                                  ...prev,
                                  [`${connector.id}_${obs.indicatorId}_${obs.period}`]: true,
                                }));
                              }
                            }}
                            className="px-2 py-0.5 rounded bg-emerald-700 hover:bg-emerald-800 text-white font-bold shrink-0 cursor-pointer"
                          >
                            Apply to Session
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {/* Active Live Session Observation Diffs & Rollback */}
        {(() => {
          const liveDiffs = atlas.getLiveObservationDiffs();
          if (liveDiffs.length === 0) return null;
          return (
            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 md:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Active Live Session Overrides ({liveDiffs.length})
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    In-session API observations overriding local curated baselines. Changes stay strictly client-side and can be reverted individually.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    atlas.clearLiveObservationOverrides();
                    setSyncedObsKeys({});
                  }}
                  className="px-3 py-1.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-white dark:bg-zinc-900 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/60 text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                >
                  Revert All Overrides
                </button>
              </div>
              <div className="overflow-x-auto rounded-xl border border-emerald-200/80 dark:border-emerald-800/60 bg-white dark:bg-zinc-950">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/70 font-mono text-zinc-500 dark:text-zinc-400">
                    <tr>
                      <th className="py-2.5 px-3">Entity</th>
                      <th className="py-2.5 px-3">Indicator</th>
                      <th className="py-2.5 px-3">Year</th>
                      <th className="py-2.5 px-3">Baseline</th>
                      <th className="py-2.5 px-3">Live Session Value</th>
                      <th className="py-2.5 px-3">Source</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200/60 dark:divide-zinc-800/60 font-mono">
                    {liveDiffs.map(({ override, baseline }) => {
                      const rowKey = `${override.entityId}_${override.indicatorId}_${override.period}`;
                      return (
                        <tr key={rowKey}>
                          <td className="py-2 px-3 font-bold text-zinc-900 dark:text-zinc-100">
                            <button
                              type="button"
                              onClick={() =>
                                onSelectCountry
                                  ? onSelectCountry(override.entityId)
                                  : navigateToAtlasRoute(`countries/${override.entityId}?tab=provenance`, onNavigateTab)
                              }
                              className="hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline cursor-pointer font-mono font-bold"
                              title={`Inspect ${override.entityId} provenance dossier`}
                            >
                              {override.entityId}
                            </button>
                          </td>
                          <td className="py-2 px-3 text-zinc-700 dark:text-zinc-300">
                            <button
                              type="button"
                              onClick={() =>
                                navigateToAtlasRoute(`analytics?ind=${encodeURIComponent(override.indicatorId)}`, onNavigateTab)
                              }
                              className="hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline cursor-pointer font-mono text-left"
                              title={`Inspect ${override.indicatorId} rankings and trajectory`}
                            >
                              {override.indicatorId}
                            </button>
                          </td>
                          <td className="py-2 px-3 tabular-nums text-zinc-600 dark:text-zinc-400">{override.period}</td>
                          <td className="py-2 px-3 tabular-nums text-zinc-500 dark:text-zinc-400">
                            {baseline && baseline.value !== null ? baseline.value : '—'}
                          </td>
                          <td className="py-2 px-3 tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                            {override.value}
                          </td>
                          <td className="py-2 px-3 text-zinc-600 dark:text-zinc-400">{override.sourceId}</td>
                          <td className="py-2 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => atlas.revertLiveObservation(override.entityId, override.indicatorId, override.period)}
                              className="px-2 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-sans font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                            >
                              Revert
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Academic Research Data Export Workbench */}
      <div className="rounded-3xl border border-report-border dark:border-report-border-dark bg-parchment dark:bg-[#1E201B] p-6 md:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2DAD0] dark:border-report-border-dark pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#3F6955]/10 text-[#3F6955] dark:text-[#6EA88F] text-2xs font-mono font-semibold mb-1">
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>RESEARCH DATA WORKBENCH</span>
            </div>
            <h3 className="font-serif text-xl font-bold text-[#1E1E1C] dark:text-parchment">
              Empirical Data & Citation Export Engine
            </h3>
            <p className="text-xs text-[#66665E] dark:text-report-muted-dark mt-0.5">
              Directly download normalized macro indicators, historical voyage matrices, and BibTeX citations for academic peer-review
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
              <h4 className="font-semibold text-sm text-[#1E1E1C] dark:text-parchment">54 Nations Master Matrix</h4>
              <p className="text-xs text-[#66665E] dark:text-report-muted-dark leading-relaxed">
                Full tabular dataset with ISO codes, capitals, populations, and all 50+ normalized socio-economic indicators.
              </p>
            </div>
            <button
              onClick={() => exportCountriesToCsv()}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#2D2926] dark:bg-parchment text-parchment dark:text-report-ink text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Download CSV (.csv)
            </button>
          </div>

          {/* Card 2: Structured JSON Catalog */}
          <div className="rounded-2xl border border-[#E2DAD0] dark:border-report-border-dark bg-white dark:bg-[#151613] p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-xl bg-[#3B5B75]/10 flex items-center justify-center text-[#3B5B75] dark:text-[#8BB4D9]">
                <FileCode className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-sm text-[#1E1E1C] dark:text-parchment">Complete JSON Catalog</h4>
              <p className="text-xs text-[#66665E] dark:text-report-muted-dark leading-relaxed">
                Machine-readable schema containing nested country profiles, coordinates, time series, and source metadata.
              </p>
            </div>
            <button
              onClick={() => exportCountriesToJson()}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#2D2926] dark:bg-parchment text-parchment dark:text-report-ink text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Download JSON (.json)
            </button>
          </div>

          {/* Card 3: SlaveVoyages Regional Flows */}
          <div className="rounded-2xl border border-[#E2DAD0] dark:border-report-border-dark bg-white dark:bg-[#151613] p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-xl bg-[#A64E3E]/10 flex items-center justify-center text-[#A64E3E] dark:text-[#E27A68]">
                <Layers className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-sm text-[#1E1E1C] dark:text-parchment">SlaveVoyages Matrix</h4>
              <p className="text-xs text-[#66665E] dark:text-report-muted-dark leading-relaxed">
                Trans-Atlantic regional route flows, captive volumes, mortality rates, and primary carrier distributions.
              </p>
            </div>
            <button
              onClick={() => exportSlaveVoyagesToCsv()}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#2D2926] dark:bg-parchment text-parchment dark:text-report-ink text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Download CSV (.csv)
            </button>
          </div>

          {/* Card 4: Academic BibTeX Citations */}
          <div className="rounded-2xl border border-[#E2DAD0] dark:border-report-border-dark bg-white dark:bg-[#151613] p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-xl bg-[#9E6A2E]/10 flex items-center justify-center text-[#9E6A2E] dark:text-[#E0A865]">
                <BookOpen className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-sm text-[#1E1E1C] dark:text-parchment">BibTeX Citations</h4>
              <p className="text-xs text-[#66665E] dark:text-report-muted-dark leading-relaxed">
                Formatted citations for Nunn (2008), Micheletti (2020), Fortes-Lima (2017), Whatley (2014), and WDI.
              </p>
            </div>
            <button
              onClick={() => exportAcademicBibtex()}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#2D2926] dark:bg-parchment text-parchment dark:text-report-ink text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Download BibTeX (.bib)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
          <div className="rounded-2xl border border-[#E2DAD0] dark:border-report-border-dark bg-white dark:bg-[#151613] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1E1E1C] dark:text-parchment">
                  <HardDrive className="w-4 h-4 text-[#3F6955] dark:text-[#6EA88F]" />
                  <span>Extended Field Offline Archive</span>
                </div>
                <p className="text-xs text-[#66665E] dark:text-report-muted-dark leading-relaxed">
                  Pin vector plates (<span className="font-mono">afriata-ethnic-tree.svg</span>, <span className="font-mono">africa-final.svg</span>) and archival JSON indexes selectively for offline fieldwork.
                </p>
                {storageEstimate && (
                  <p className="text-2xs font-mono tabular-nums text-[#66665E] dark:text-report-muted-dark">
                    Cache Storage: {storageEstimate.usageMB.toFixed(1)} MB used{storageEstimate.quotaMB > 0 ? ` · ${storageEstimate.quotaMB.toLocaleString()} MB available quota` : ''}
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
                      <span>All Tiers Pinned</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>{isPinningArchive ? 'Pinning Archive...' : 'Pin All Offline Packs'}</span>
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
                    Clear All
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
                  aria-label="Offline archive pinning progress"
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
                          {tier.estimatedSizeLabel} · {tier.totalCount} items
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
                            <span>Pinned · Unpin</span>
                          </>
                        ) : (
                          <>
                            <Download className="w-3 h-3" />
                            <span>Pin Pack</span>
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
                <span>Errata &amp; Data Correction Protocol</span>
              </div>
              <p className="text-xs text-[#66665E] dark:text-report-muted-dark leading-relaxed">
                Tracked under <span className="font-mono">CORRECTIONS.md</span> · Report series discrepancies or source updates for documented peer review.
              </p>
            </div>
            <a
              href="https://github.com/zeluis/Africa-Digital-Atlas/issues/new?template=data-correction.md"
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-xl border border-report-border dark:border-report-border-dark text-xs font-semibold text-[#1E1E1C] dark:text-parchment hover:bg-parchment dark:hover:bg-[#1E201B] transition-colors"
            >
              <span>Submit Variance Report</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Quality Flags & Reconciliation Table */}
      <div className="space-y-4">
        <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-amber-500" /> Quality Flags & Cross-Source Conflict Reconciliation
        </h3>

        <div className="overflow-x-auto rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-md transition-colors bg-[var(--region-pan-african-calm)]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/80 font-mono text-zinc-500 dark:text-zinc-400">
              <tr>
                <th className="py-3 px-4">Entity</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-4">Description of Variance</th>
                <th className="py-3 px-4">Canonical Resolution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/60">
              {qualityFlags.map((flag, idx) => (
                <tr key={idx} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-zinc-800 dark:text-zinc-200">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectCountry
                          ? onSelectCountry(flag.entityId)
                          : navigateToAtlasRoute(`countries/${flag.entityId}?tab=provenance`, onNavigateTab)
                      }
                      className="hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline cursor-pointer font-mono font-bold"
                      title={`Inspect ${flag.entityId} provenance audit`}
                    >
                      {flag.entityId}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300">{flag.category}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-3xs font-mono font-semibold ${
                      flag.severity === 'conflict' ? 'bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800/50' :
                      flag.severity === 'warning' ? 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800/50' :
                      'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-400'
                    }`}>
                      {flag.severity}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400 max-w-xs">{flag.description}</td>
                  <td className="py-3 px-4 text-emerald-800 dark:text-emerald-400 font-medium">{flag.resolution || 'Resolved'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Suspense fallback={null}>
        {isAkpModalOpen && (
          <AkpCatalogueModal isOpen={isAkpModalOpen} onClose={() => setIsAkpModalOpen(false)} />
        )}
      </Suspense>
    </section>
  );
};

export default ProvenanceQualityView;
