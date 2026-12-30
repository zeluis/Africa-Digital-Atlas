import React, { useState, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { atlas } from '../data/atlas-store';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { runAtlasIntegrityAudit, IntegrityAuditResult } from '../data/atlas-diagnostics';
import { INITIAL_PIPELINE_STEPS, PipelineStep } from '../data/atlas-pipeline';
import { refreshLocalCache } from '../data/atlas-cache';
import { getSvgGeographySystemStats, useM49EntitiesLoaded } from '../data/svgGeographySystem';
import {
  downloadFile
} from '../utils/exportUtils';
import {
  LiveApiTestResult,
  useExternalApisLoaded,
  syncAllCorsConnectorsForCountry
} from '../data/externalApisIngestion';
import { atlasModalStore } from '../stores/useAtlasModalStore';
import { useDensity } from '../contexts/DensityContext';
import { useTOr, useLocaleNamespace, useFormatNumber } from '../i18n/LanguageContext';
import { ApiConnectorsSection } from '../components/provenance/ApiConnectorsSection';
import { ResearchExportWorkbench } from '../components/provenance/ResearchExportWorkbench';
import { AtlasTabList } from '../components/common/AtlasTabList';

const AkpCatalogueModal = lazyWithRetry(() => import('../components/AkpCatalogueModal').then(m => ({ default: m.AkpCatalogueModal })), 'AkpCatalogueModal');
import { 
  Database, 
  ShieldCheck, 
  AlertCircle, 
  Play, 
  RefreshCw, 
  Download, 
  CheckCircle2, 
  Layers,
  FileCode,
  Crosshair,
  Cpu,
  Award,
  Quote,
  Scale,
} from 'lucide-react';
import { navigateToAtlasRoute } from '../utils/urlRouting';

export type ProvenanceSectionId = 'all' | 'pipeline' | 'connectors' | 'export' | 'flags';

export interface ProvenanceQualityViewProps {
  initialSection?: ProvenanceSectionId;
  onSectionChange?: (section: ProvenanceSectionId) => void;
  onSelectCountry?: (entityId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

export const ProvenanceQualityView: React.FC<ProvenanceQualityViewProps> = ({
  initialSection,
  onSectionChange,
  onSelectCountry,
  onNavigateTab,
}) => {
  const [activeSection, setActiveSection] = useState<ProvenanceSectionId>(initialSection ?? 'all');
  React.useEffect(() => {
    const next = initialSection ?? 'all';
    setActiveSection((prev) => (prev === next ? prev : next));
  }, [initialSection]);
  const handleSectionChange = (section: ProvenanceSectionId) => {
    setActiveSection(section);
    onSectionChange?.(section);
  };
  const showSection = (id: Exclude<ProvenanceSectionId, 'all'>) =>
    activeSection === 'all' || activeSection === id;
  const [pipelineSteps, setPipelineSteps] = useState<PipelineStep[]>(INITIAL_PIPELINE_STEPS);
  const [isRunningPipeline, setIsRunningPipeline] = useState(false);
  const pipelineIntervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const [auditResult, setAuditResult] = useState<IntegrityAuditResult>(() => runAtlasIntegrityAudit());
  const [testingApiId, setTestingApiId] = useState<string | null>(null);
  const [isSyncingBatchCors, setIsSyncingBatchCors] = useState(false);
  const [batchSyncSummary, setBatchSyncSummary] = useState<string | null>(null);
  const [apiTestResults, setApiTestResults] = useState<Record<string, LiveApiTestResult>>({});
  const [syncedObsKeys, setSyncedObsKeys] = useState<Record<string, boolean>>({});
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  const fmtNum = useFormatNumber();
  const [isAkpModalOpen, setIsAkpModalOpen] = useState(false);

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
      setBatchSyncSummary(
        tOr('quality.batch_summary', '{ok}/{total} ok • {applied} applied')
          .replace('{ok}', String(okCount))
          .replace('{total}', String(results.length))
          .replace('{applied}', String(appliedCount))
      );
    } catch (e) {
      console.error(e);
      setBatchSyncSummary(tOr('quality.sync_failed', 'Sync failed'));
    } finally {
      setIsSyncingBatchCors(false);
    }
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
    { title: e('quality.stage1_title'), desc: e('quality.stage1_desc'), tech: 'EPSG:4326 WGS84' },
    { title: e('quality.stage2_title'), desc: e('quality.stage2_desc'), tech: 'ISO 3166-1' },
    { title: e('quality.stage3_title'), desc: e('quality.stage3_desc'), tech: 'UN M49 Numeric' },
    { title: e('quality.stage4_title'), desc: e('quality.stage4_desc'), tech: e('quality.stage4_tech') },
    { title: e('quality.stage5_title'), desc: e('quality.stage5_desc'), tech: 'UN Geoscheme' },
    { title: e('quality.stage6_title'), desc: e('quality.stage6_desc'), tech: e('quality.stage6_tech') },
    { title: e('quality.stage7_title'), desc: e('quality.stage7_desc'), tech: 'W3C Scalable Vector' },
    { title: e('quality.stage8_title'), desc: e('quality.stage8_desc'), tech: e('quality.stage8_tech') },
    { title: e('quality.stage9_title'), desc: e('quality.stage9_desc'), tech: e('quality.stage9_tech') }
  ];

  const { density } = useDensity();

  return (
    <section aria-label={tOr('quality.aria_label', 'Data Pipeline Provenance and Methodology Subsystem')} className="density-section space-y-8" data-density={density}>
      {/* Header Banner */}
      <div className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-8 shadow-2xl transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300 mb-2">
              <ShieldCheck className="w-3.5 h-3.5" /> {tOr('quality.eyebrow', 'Provenance & Quality Assurance Subsystem')}
            </div>
            <h1 className="text-2xl md:text-4xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display">
              {tOr('quality.title', 'Data Pipeline & Geography System')}
            </h1>
            <p className="text-xs md:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              {tOr('quality.subtitle', 'Inspection console for ingestion pipelines, build-phase SVG geography systems, conflict resolution flags, and raw canonical artifacts.')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => atlasModalStore.openMethodologyAudit()}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-xs md:text-sm font-semibold transition-colors cursor-pointer"
            >
              <Scale className="w-4 h-4 text-amber-600" />
              <span>{tOr('quality.audit_dossier', 'Harmonization & Audit Dossier')}</span>
            </button>
            <button
              type="button"
              onClick={() => atlasModalStore.openColophon()}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs md:text-sm font-semibold border border-stone-200 dark:border-stone-700 transition-colors cursor-pointer"
            >
              <Award className="w-4 h-4 text-amber-600" />
              <span>{tOr('quality.colophon', 'Colophon')}</span>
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
              <span>{tOr('quality.cite_doi', 'Cite (DOI)')}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCanonicalJson}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs md:text-sm font-semibold border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" /> {tOr('quality.json_artifact', 'JSON Artifact')}
            </button>
            <button
              type="button"
              onClick={handleExecutePipeline}
              disabled={isRunningPipeline}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 text-xs md:text-sm font-bold shadow-lg transition-all cursor-pointer"
            >
              {isRunningPipeline ? (
                <>
                  <RefreshCw className="w-4 h-4 motion-safe:animate-spin" /> {tOr('quality.ingesting', 'Ingesting...')}
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" /> {tOr('quality.run_engine', 'Run Ingestion Engine')}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Section Filter Tabs (URL-synced) */}
      <AtlasTabList<ProvenanceSectionId>
        ariaLabel={tOr('quality.section_tabs_aria', 'Filter provenance console sections')}
        value={activeSection}
        onChange={handleSectionChange}
        className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-fit max-w-full overflow-x-auto scroll-shadow-x no-scrollbar"
        items={[
          { id: 'all', label: tOr('quality.sec_all', 'All Sections') },
          { id: 'pipeline', label: tOr('quality.sec_pipeline', 'SVG Pipeline') },
          { id: 'connectors', label: tOr('quality.sec_connectors', 'API Connectors') },
          { id: 'export', label: tOr('quality.sec_export', 'Export Workbench') },
          { id: 'flags', label: `${tOr('quality.sec_flags', 'Quality Flags')} (${qualityFlags.length})` },
        ]}
        getTabClassName={(_item, isActive) =>
          `px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
            isActive
              ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
          }`
        }
        renderItem={({ item }) => <span>{item.label}</span>}
      />

      {/* SVG Geography System Architecture Section */}
      {showSection('pipeline') && (
      <div className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-8 shadow-xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Crosshair className="w-5 h-5 text-emerald-500" />
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
                {tOr('quality.svg_pipeline_title', 'The SVG Geography System Pipeline')}
              </h2>
            </div>
            <p className="density-prose text-xs text-zinc-500 dark:text-zinc-400">
              {tOr('quality.svg_pipeline_desc', 'Build-phase generation architecture: Geography is compiled at build time rather than assembled dynamically in the browser.')}
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
            <span>{tOr('quality.states_verified', '54 Sovereign States + 4 Territories Verified')}</span>
          </div>
        </div>

        {/* Benefits Grid */}
        <div className="density-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-mono text-xs">
          {[
            { k: tOr('quality.benefit_predictability', 'Predictability'), v: tOr('quality.benefit_deterministic', 'Deterministic'), cls: 'text-zinc-900 dark:text-zinc-100' },
            { k: tOr('quality.benefit_latency', 'Runtime Delay'), v: tOr('quality.benefit_overhead', '0ms Overhead'), cls: 'text-emerald-700 dark:text-emerald-400' },
            { k: tOr('quality.benefit_connectivity', 'Connectivity'), v: tOr('quality.benefit_offline', '100% Offline'), cls: 'text-cyan-700 dark:text-cyan-400' },
            { k: tOr('quality.benefit_rendering', 'Rendering'), v: tOr('quality.benefit_unified', 'Unified 1000px'), cls: 'text-amber-800 dark:text-amber-300' },
            { k: tOr('quality.benefit_countries', 'Country Silhouettes'), v: tOr('quality.benefit_reusable', '54 Reusable'), cls: 'text-zinc-900 dark:text-zinc-100' },
            { k: tOr('quality.benefit_regions', 'Regional Silhouettes'), v: tOr('quality.benefit_geoscheme', '5 UN Geoscheme'), cls: 'text-zinc-900 dark:text-zinc-100' },
          ].map((b) => (
            <div key={b.k} className="density-kpi border border-zinc-200/80 dark:border-zinc-800/80 p-3 rounded-2xl shadow-xs transition-colors bg-[var(--region-pan-african-calm)]">
              <span className="text-3xs uppercase text-zinc-600 dark:text-zinc-400 block font-bold">{b.k}</span>
              <span className={`font-bold text-xs ${b.cls}`}>{b.v}</span>
            </div>
          ))}
        </div>

        {/* 9-Stage Pipeline Flow */}
        <div className="space-y-3 pt-2">
          <h3 className="font-bold text-xs text-zinc-500 uppercase tracking-wider font-mono">
            {tOr('quality.stage_heading', '9-Stage Build-Phase Compilation Pipeline')}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {geoPipelineStages.map((st, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-800/40">
                    {tOr('quality.stage_badge', 'STAGE')} 0{idx + 1}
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
      )}

      {/* Quality Overview Cards */}
      {showSection('pipeline') && (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          {
            key: 'entities',
            label: tOr('quality.kpi_entities', 'Entities Monitored'),
            icon: <Database className="w-4 h-4 text-emerald-500" />,
            val: auditResult.totalEntitiesChecked,
            valCls: 'text-zinc-900 dark:text-zinc-100',
            sub: tOr('quality.kpi_entities_sub', '54 sovereign nations + territories'),
          },
          {
            key: 'obs',
            label: tOr('quality.kpi_obs', 'Statistical Observations'),
            icon: <Layers className="w-4 h-4 text-cyan-500" />,
            val: fmtNum(auditResult?.totalObservationsChecked ?? 0),
            valCls: 'text-cyan-700 dark:text-cyan-400',
            sub: tOr('quality.kpi_obs_sub', 'Canonical data points ingested'),
          },
          {
            key: 'sources',
            label: tOr('quality.kpi_sources', 'Curated Sources'),
            icon: <FileCode className="w-4 h-4 text-amber-500" />,
            val: sources.length,
            valCls: 'text-amber-700 dark:text-amber-400',
            sub: tOr('quality.kpi_sources_sub', 'World Bank, IMF, UN DESA, UNESCO'),
          },
          {
            key: 'integrity',
            label: tOr('quality.kpi_integrity', 'Integrity Score'),
            icon: <CheckCircle2 className="w-4 h-4 text-emerald-500" />,
            val: `${auditResult.coveragePercentage}%`,
            valCls: 'text-emerald-700 dark:text-emerald-400',
            sub: tOr('quality.kpi_integrity_sub', 'Zero orphaned observations'),
          },
        ].map((kpi) => (
          <div
            key={kpi.key}
            className="density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-sm transition-colors bg-[var(--region-pan-african-calm)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium">{kpi.label}</span>
              {kpi.icon}
            </div>
            <div className={`text-2xl font-extrabold font-mono ${kpi.valCls}`}>{kpi.val}</div>
            <p className="text-2xs text-zinc-600 dark:text-zinc-400">{kpi.sub}</p>
          </div>
        ))}
      </div>
      )}

      {/* Pipeline Stages Execution Trace */}
      {showSection('pipeline') && (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-500" /> {tOr('quality.execution_heading', 'Data Ingestion Pipeline Execution')}
          </h3>
          <span className="text-xs font-mono text-zinc-500">{pipelineSteps.length} {tOr('quality.stages_suffix', 'Stages')}</span>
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
      )}

      {showSection('connectors') && (
        <ApiConnectorsSection
          apiConnectors={apiConnectors}
          apiTestResults={apiTestResults}
          testingApiId={testingApiId}
          isSyncingBatchCors={isSyncingBatchCors}
          batchSyncSummary={batchSyncSummary}
          syncedObsKeys={syncedObsKeys}
          setSyncedObsKeys={setSyncedObsKeys}
          onTestApiConnector={handleTestApiConnector}
          onSyncAllCorsFeeds={handleSyncAllCorsFeeds}
          onOpenAkpModal={() => setIsAkpModalOpen(true)}
          onSelectCountry={onSelectCountry}
          onNavigateTab={onNavigateTab}
          tOr={tOr}
        />
      )}

      {showSection('export') && <ResearchExportWorkbench />}

      {/* Quality Flags & Reconciliation Table */}
      {showSection('flags') && (
      <div className="space-y-4">
        <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-amber-500" /> {tOr('quality.flags_heading', 'Quality Flags & Cross-Source Conflict Reconciliation')}
        </h3>

        <div className="overflow-x-auto rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-md transition-colors bg-[var(--region-pan-african-calm)]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/80 font-mono text-zinc-500 dark:text-zinc-400">
              <tr>
                <th className="py-3 px-4">{tOr('quality.col_entity', 'Entity')}</th>
                <th className="py-3 px-4">{tOr('quality.col_category', 'Category')}</th>
                <th className="py-3 px-4">{tOr('quality.col_severity', 'Severity')}</th>
                <th className="py-3 px-4">{tOr('quality.col_variance', 'Description of Variance')}</th>
                <th className="py-3 px-4">{tOr('quality.col_resolution', 'Canonical Resolution')}</th>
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
                      title={tOr('quality.inspect_flag_title', 'Inspect {id} provenance audit').replace('{id}', flag.entityId)}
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
                  <td className="py-3 px-4 text-emerald-800 dark:text-emerald-400 font-medium">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span>{flag.resolution || tOr('quality.resolved', 'Resolved')}</span>
                      <span className="inline-flex items-center gap-2 shrink-0 text-3xs font-mono">
                        <button
                          type="button"
                          onClick={() => navigateToAtlasRoute(`map?country=${encodeURIComponent(flag.entityId)}`, onNavigateTab)}
                          className="text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
                        >
                          {tOr('quality.view_on_map', 'Map ↗')}
                        </button>
                        <button
                          type="button"
                          onClick={() => atlasModalStore.openApiHub()}
                          className="text-amber-700 dark:text-amber-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                        >
                          {tOr('quality.api_hub_short', 'Live Hub')}
                        </button>
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      )}

      <Suspense fallback={null}>
        {isAkpModalOpen && (
          <AkpCatalogueModal isOpen={isAkpModalOpen} onClose={() => setIsAkpModalOpen(false)} />
        )}
      </Suspense>
    </section>
  );
};

export default ProvenanceQualityView;
