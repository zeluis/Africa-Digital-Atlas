import React, { useState, useMemo } from 'react';
import { usePrefersReducedMotion } from '../utils/motion';
import { atlas } from '../data/atlas-store';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import {
  EXTERNAL_API_CONNECTORS,
  ExternalApiConnector,
  LiveApiTestResult,
  isCorsDirectConnector,
  syncAllCorsConnectorsForCountry,
  useExternalApisLoaded
} from '../data/externalApisIngestion';
import { isStaticOnlyDeployment } from '../utils/apiClient';
import { OrganizationLogo } from './OrganizationLogo';
import { AtlasSelect } from './common/AtlasSelect';
import { AtlasDialog } from './common/AtlasDialog';
import { downloadFile } from '../utils/exportUtils';
import { useTOr, useLocaleNamespace } from '../i18n/LanguageContext';
import { 
  Database, 
  X, 
  ExternalLink, 
  Play, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Zap, 
  ShieldCheck, 
  Search, 
  Layers, 
  Download,
  Check,
  ChevronRight,
  Info
} from 'lucide-react';

interface MultiSourceApiHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectIndicator?: (indicatorId: string) => void;
}

export const MultiSourceApiHubModal: React.FC<MultiSourceApiHubModalProps> = ({
  isOpen,
  onClose,
  onSelectIndicator
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [transportFilter, setTransportFilter] = useState<'all' | 'cors'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [testCountry, setTestCountry] = useState<string>('GHA');
  const [testingConnectorId, setTestingConnectorId] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, LiveApiTestResult>>({});
  const [syncedKeys, setSyncedKeys] = useState<Record<string, boolean>>({});
  const [isBatchSyncing, setIsBatchSyncing] = useState<boolean>(false);
  const [batchProgress, setBatchProgress] = useState<number>(0);
  const reducedMotion = usePrefersReducedMotion();
  const tOr = useTOr();
  const ed = useLocaleNamespace('editorial');

  const extendedLoaded = useAtlasExtendedLoaded();
  const obsRevision = useAtlasObservationRevision();
  const apisLoaded = useExternalApisLoaded();
  const liveOverridesCount = useMemo(
    () => atlas.getLiveObservationOverrides().length,
    [obsRevision]
  );
  const connectors = useMemo(() => {
    const storeConnectors = atlas.getApiConnectors();
    return storeConnectors.length > 0 ? storeConnectors : EXTERNAL_API_CONNECTORS;
  }, [apisLoaded, extendedLoaded]);
  const entities = useMemo(
    () =>
      atlas
        .getAllEntities()
        .filter((e) => e.sovereign)
        .sort((a, b) => a.name.localeCompare(b.name)),
    []
  );

  const categories = [
    { id: 'All', label: tOr('api_hub.cat_all', 'All') },
    { id: 'Governance & Rights', label: tOr('api_hub.cat_governance', 'Governance & Rights') },
    { id: 'Macro & Debt', label: tOr('api_hub.cat_macro', 'Macro & Debt') },
    { id: 'Social & Health', label: tOr('api_hub.cat_social', 'Social & Health') },
    { id: 'Education & Science', label: tOr('api_hub.cat_education', 'Education & Science') },
    { id: 'Climate & Environment', label: tOr('api_hub.cat_climate', 'Climate & Environment') },
    { id: 'Trade & Competitiveness', label: tOr('api_hub.cat_trade', 'Trade & Competitiveness') },
  ];

  const isStaticMode = isStaticOnlyDeployment();

  const corsDirectCount = useMemo(
    () => connectors.filter((c) => isCorsDirectConnector(c.id)).length,
    [connectors]
  );

  const filteredConnectors = useMemo(() => {
    return connectors.filter(c => {
      const matchCat = selectedCategory === 'All' || c.category === selectedCategory;
      const matchTransport = transportFilter === 'all' || isCorsDirectConnector(c.id);
      const query = searchQuery.trim().toLowerCase();
      if (!query) return matchCat && matchTransport;
      const matchSearch = 
        c.name.toLowerCase().includes(query) ||
        c.acronym.toLowerCase().includes(query) ||
        c.organization.toLowerCase().includes(query) ||
        c.coverageSummary.toLowerCase().includes(query) ||
        c.indicatorsProvided.some(i => i.toLowerCase().includes(query));
      return matchCat && matchTransport && matchSearch;
    });
  }, [connectors, selectedCategory, transportFilter, searchQuery]);

  const totalIndicatorsCount = useMemo(() => {
    return connectors.reduce((acc, c) => acc + c.indicatorsProvided.length, 0);
  }, [connectors]);

  const verifiedSuccessCount = useMemo(() => {
    return (Object.values(testResults) as LiveApiTestResult[]).filter(r => r.status === 'SUCCESS').length;
  }, [testResults]);

  const getObsSyncKey = (connectorId: string, obs?: LiveApiTestResult['extractedObservation']) =>
    obs ? `${connectorId}_${obs.entityId}_${obs.indicatorId}_${obs.period}` : connectorId;

  const handleApplyObservation = (connectorId: string, obs?: LiveApiTestResult['extractedObservation']) => {
    if (!obs) return;
    const saved = atlas.upsertLiveObservation({
      ...obs,
      status: 'observed',
    });
    if (saved) {
      setSyncedKeys((prev) => ({ ...prev, [getObsSyncKey(connectorId, obs)]: true }));
    }
  };

  const handleTestApi = async (connector: ExternalApiConnector) => {
    setTestingConnectorId(connector.id);
    try {
      const result = await atlas.testLiveApi(connector.id, testCountry);
      setTestResults(prev => ({ ...prev, [connector.id]: result }));
    } catch (e) {
      console.error('Test API error:', e);
    } finally {
      setTestingConnectorId(null);
    }
  };

  const handleBatchSync = async () => {
    if (connectors.length === 0) return;
    setIsBatchSyncing(true);
    setBatchProgress(0);
    for (let i = 0; i < connectors.length; i++) {
      const c = connectors[i];
      try {
        const res = await atlas.testLiveApi(c.id, testCountry);
        setTestResults(prev => ({ ...prev, [c.id]: res }));
      } catch (err) {
        console.error(err);
      }
      setBatchProgress(Math.round(((i + 1) / connectors.length) * 100));
    }
    setIsBatchSyncing(false);
  };

  const handleBatchCorsSync = async () => {
    setIsBatchSyncing(true);
    setBatchProgress(15);
    try {
      const results = await syncAllCorsConnectorsForCountry(testCountry);
      setBatchProgress(80);
      setTestResults(prev => {
        const next = { ...prev };
        for (const res of results) {
          next[res.connectorId] = res;
        }
        return next;
      });
      const newlySynced: Record<string, boolean> = {};
      for (const res of results) {
        if (res.status === 'SUCCESS' && res.extractedObservation) {
          const saved = atlas.upsertLiveObservation({
            ...res.extractedObservation,
            status: 'observed',
          });
          if (saved) {
            newlySynced[getObsSyncKey(res.connectorId, res.extractedObservation)] = true;
          }
        }
      }
      if (Object.keys(newlySynced).length > 0) {
        setSyncedKeys(prev => ({ ...prev, ...newlySynced }));
      }
    } finally {
      setBatchProgress(100);
      setIsBatchSyncing(false);
    }
  };

  const handleResetSessionOverrides = () => {
    atlas.clearLiveObservationOverrides();
    setSyncedKeys({});
  };

  const handleDownloadApiManifest = () => {
    const payload = {
      atlasApiIngestionEngine: 'v1.4.0',
      totalRegisteredApis: connectors.length,
      totalHarmonizedSeries: totalIndicatorsCount,
      connectors,
      diagnostics: testResults,
      exportedAt: new Date().toISOString()
    };
    downloadFile('africa_atlas_multilateral_apis_manifest.json', JSON.stringify(payload, null, 2), 'application/json');
  };

  if (!isOpen) return null;

  return (
    <AtlasDialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="api-hub-modal-title"
      overlayClassName="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 lg:p-6 bg-[#EEDBB8]/90 dark:bg-[#231C11]/90 backdrop-blur-md overflow-hidden"
      motionProps={{
        initial: reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.97, y: 12 },
        animate: reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 },
        transition: reducedMotion ? { duration: 0.01 } : { duration: 0.22, ease: [0.16, 1, 0.3, 1] }
      }}
      className="relative w-full max-w-[1440px] max-h-[92dvh] h-full flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#FCF9F2] dark:bg-[#181510] border border-parchment-tan dark:border-[#382F22] shadow-2xl text-stone-900 dark:text-stone-100 overflow-hidden"
    >
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {isBatchSyncing
            ? tOr('api_hub.sr_syncing', 'Synchronizing multilateral connectors: {pct}% complete.').replace('{pct}', String(batchProgress))
            : tOr('api_hub.sr_idle', '{shown} connectors shown in {cat}. {verified} verified online.')
                .replace('{shown}', String(filteredConnectors.length))
                .replace('{cat}', tOr(`api_hub.cat_${selectedCategory === 'All' ? 'all' : selectedCategory.split(' ')[0].toLowerCase()}`, selectedCategory))
                .replace('{verified}', String(verifiedSuccessCount))}
        </div>
        {/* Top Swiss Precision Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-600 via-amber-700 to-emerald-700 shrink-0" />

        {/* Modal Header */}
        <div className="px-4 py-3.5 sm:px-7 sm:py-5 border-b border-parchment-tan dark:border-[#382F22] flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 bg-[#FAF3E7]/95 dark:bg-[#1C1813]/95 shrink-0">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="p-2.5 sm:p-3 rounded-2xl bg-[#EFE3CF] dark:bg-[#2C2419] border border-parchment-tan dark:border-[#423624] text-amber-900 dark:text-amber-400 shadow-sm shrink-0">
              <Database className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                <h2 id="api-hub-modal-title" className="text-base sm:text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50 font-display">
                  {tOr('api_hub.title', 'Multilateral Data APIs & Ingestion Hub')}
                </h2>
                <span className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300">
                  · {tOr('api_hub.connectors_count', '{count} Connectors').replace('{count}', String(connectors.length))}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 mt-0.5 max-w-3xl leading-relaxed">
                {tOr('api_hub.subtitle', 'Aggregating curated macroeconomic, governance, health, trade, and climate series across 54 sovereign African states.')}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="md:hidden min-touch-target flex items-center justify-center p-2 rounded-xl bg-white dark:bg-stone-800 hover:bg-[#EFE5D3] dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 border border-parchment-tan dark:border-stone-700 transition-colors shadow-sm shrink-0 cursor-pointer"
              aria-label={tOr('api_hub.close_aria', 'Close modal')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Header Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleBatchCorsSync}
              disabled={isBatchSyncing || connectors.length === 0}
              className={`px-3 py-2 text-xs font-bold rounded-xl flex items-center gap-1.5 border transition-all shadow-sm cursor-pointer ${
                isBatchSyncing
                  ? 'bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border-stone-300 dark:border-stone-700 cursor-wait'
                  : 'bg-emerald-700 hover:bg-emerald-800 text-white border-emerald-700 hover:shadow'
              }`}
              title={tOr('api_hub.sync_cors_title', 'Fetch all browser-CORS feeds for {country} and hydrate session indicators').replace('{country}', testCountry)}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{tOr('api_hub.sync_cors_btn', 'Sync CORS Feeds ({country})').replace('{country}', testCountry)}</span>
            </button>
            <button
              type="button"
              onClick={handleBatchSync}
              disabled={isBatchSyncing || connectors.length === 0}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl flex items-center gap-2 border transition-all shadow-sm cursor-pointer ${
                isBatchSyncing 
                  ? 'bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border-stone-300 dark:border-stone-700 cursor-wait' 
                  : 'bg-stone-900 dark:bg-amber-500 text-stone-50 dark:text-stone-950 border-stone-900 dark:border-amber-400 hover:bg-stone-800 dark:hover:bg-amber-400 hover:shadow'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isBatchSyncing ? 'motion-safe:animate-spin' : ''}`} />
              <span>
                {isBatchSyncing
                  ? tOr('api_hub.testing_pct', 'Testing ({pct}%)').replace('{pct}', String(batchProgress))
                  : tOr('api_hub.test_all_btn', 'Live Test All {count} APIs').replace('{count}', String(connectors.length))}
              </span>
            </button>
            <button
              type="button"
              onClick={handleDownloadApiManifest}
              className="min-touch-target flex items-center justify-center p-2 sm:p-2.5 rounded-xl bg-white dark:bg-stone-800 hover:bg-[#EFE5D3] dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 border border-parchment-tan dark:border-stone-700 transition-colors shadow-sm cursor-pointer"
              title={tOr('api_hub.export_manifest', 'Export Full JSON API Ingestion Manifest')}
              aria-label={tOr('api_hub.export_manifest', 'Export Full JSON API Ingestion Manifest')}
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="hidden md:flex min-touch-target items-center justify-center p-2 sm:p-2.5 rounded-xl bg-white dark:bg-stone-800 hover:bg-[#EFE5D3] dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 border border-parchment-tan dark:border-stone-700 transition-colors shadow-sm cursor-pointer"
              aria-label={tOr('api_hub.close_aria', 'Close modal')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Swiss Precision Metrics & Telemetry Strip */}
        <div className="px-4 py-2 sm:px-7 border-b border-parchment-tan dark:border-[#382F22] bg-[#F4EADA]/80 dark:bg-[#14110C] flex flex-nowrap overflow-x-auto no-scrollbar scroll-shadow-x items-center justify-between gap-4 text-2xs sm:text-xs font-mono text-stone-800 dark:text-stone-300 shrink-0 tabular-nums">
          <div className="flex items-center gap-3 sm:gap-5 shrink-0 whitespace-nowrap">
            <span className="font-bold text-emerald-800 dark:text-emerald-300">
              {connectors.length}/{connectors.length} {tOr('api_hub.connectors_word', 'Connectors')}
            </span>
            <span className="text-stone-400">·</span>
            <span>
              <span className="text-stone-600 dark:text-stone-400">{tOr('api_hub.series_label', 'Series:')} </span>
              <strong className="text-stone-900 dark:text-stone-100">{tOr('api_hub.indicators_count', '{count}+ Indicators').replace('{count}', String(totalIndicatorsCount))}</strong>
            </span>
            <span className="text-stone-400">·</span>
            <span>
              <span className="text-stone-600 dark:text-stone-400">{tOr('api_hub.scope_label', 'Scope:')} </span>
              <strong className="text-stone-900 dark:text-stone-100">{tOr('api_hub.nations_count', '{count} Sovereign Nations').replace('{count}', String(entities.length))}</strong>
            </span>
            {verifiedSuccessCount > 0 && (
              <>
                <span className="text-stone-400">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-800 dark:text-emerald-300 font-bold">
                  <Check className="w-3.5 h-3.5" />
                  <span>{tOr('api_hub.verified_count', '{count} Verified').replace('{count}', String(verifiedSuccessCount))}</span>
                </span>
              </>
            )}
            {liveOverridesCount > 0 && (
              <>
                <span className="text-stone-400">·</span>
                <span className="inline-flex items-center gap-1.5 text-amber-800 dark:text-amber-300 font-bold">
                  <span>{tOr('api_hub.session_overrides', 'Session Overrides ({count})').replace('{count}', String(liveOverridesCount))}</span>
                  <button
                    type="button"
                    onClick={handleResetSessionOverrides}
                    className="underline hover:text-amber-950 dark:hover:text-amber-100 cursor-pointer"
                  >
                    {tOr('api_hub.reset', 'Reset')}
                  </button>
                </span>
              </>
            )}
            <span className="text-stone-400">·</span>
            <span>
              <strong className="text-emerald-800 dark:text-emerald-300">{tOr('api_hub.cors_direct_count', '{count} CORS Direct').replace('{count}', String(corsDirectCount))}</strong>
              {' · '}
              <span>{tOr('api_hub.server_proxy_count', '{count} Server Proxy').replace('{count}', String(connectors.length - corsDirectCount))}</span>
            </span>
          </div>

          <div className="text-2xs text-stone-600 dark:text-stone-400 hidden sm:flex items-center gap-1.5 shrink-0 whitespace-nowrap">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
            <span>
              {isStaticMode
                ? tOr('api_hub.static_mode', 'Static Browser Mode · Direct CORS Feeds Active')
                : tOr('api_hub.harmonized_mode', 'ISO-3166-1 / UN M49 Harmonized')}
            </span>
          </div>
        </div>

        {/* Filter Toolbar & Test Target Selector */}
        <div className="px-4 py-3 sm:px-7 border-b border-parchment-tan dark:border-[#382F22] bg-[#FAF3E7]/70 dark:bg-[#181510]/80 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 shrink-0">
          {/* Category Buttons */}
          <div className="flex flex-nowrap overflow-x-auto no-scrollbar scroll-shadow-x items-center gap-1.5 pb-0.5 lg:pb-0">
            <button
              type="button"
              onClick={() => setTransportFilter((prev) => (prev === 'cors' ? 'all' : 'cors'))}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all shrink-0 whitespace-nowrap cursor-pointer border ${
                transportFilter === 'cors'
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                  : 'bg-white dark:bg-stone-800 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700/70 hover:bg-emerald-50 dark:hover:bg-emerald-950/50'
              }`}
              title={tOr('api_hub.cors_only_title', 'Toggle browser-direct CORS connectors')}
            >
              {tOr('api_hub.cors_only_btn', 'CORS Direct Only ({count})').replace('{count}', String(corsDirectCount))}
            </button>
            <div className="w-px h-5 bg-parchment-tan dark:bg-stone-700 mx-0.5 shrink-0" aria-hidden="true" />
            {categories.map(cat => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all shrink-0 whitespace-nowrap cursor-pointer ${
                    isSelected 
                      ? 'bg-amber-700 text-white shadow-sm ring-1 ring-amber-700 dark:bg-amber-500 dark:text-stone-950 dark:ring-amber-400' 
                      : 'bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-200 hover:bg-[#EFE5D3] dark:hover:bg-stone-700 border border-parchment-tan dark:border-stone-700'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Search & Country Selector */}
          <div className="flex items-center gap-2 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-56">
              <Search className="w-3.5 h-3.5 absolute start-3 top-1/2 -translate-y-1/2 text-stone-600 dark:text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={tOr('api_hub.search_placeholder', 'Search APIs, tags, sources...')}
                aria-label={tOr('api_hub.search_placeholder', 'Search APIs, tags, sources...')}
                className="w-full ps-8 pe-3 py-1.5 text-xs bg-white dark:bg-stone-900 border border-parchment-tan dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100 placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-600"
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs text-stone-800 dark:text-stone-300 shrink-0">
              <span className="hidden sm:inline font-bold text-2xs uppercase tracking-wider text-stone-600 dark:text-stone-400">{tOr('api_hub.target_label', 'Target:')}</span>
              <AtlasSelect
                aria-label={tOr('api_hub.target_aria', 'Select target country for API probe')}
                value={testCountry}
                onChange={e => setTestCountry(e.target.value)}
                accent="amber"
                size="xs"
                className="font-bold py-1.5 max-w-[160px] sm:max-w-[200px]"
              >
                {entities.map(e => (
                  <option key={e.id} value={e.id}>{e.name} ({e.id})</option>
                ))}
              </AtlasSelect>
            </div>
          </div>
        </div>

        {/* Content Body: 3 in a row Grid of Connectors with clean scroll bounds */}
        <div className="flex-1 min-h-0 p-4 sm:p-6 overflow-y-auto overscroll-contain sleek-scrollbar bg-[#F7EFE1] dark:bg-[#12100C]">
          <div className="density-grid grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pb-6">
            {filteredConnectors.map(connector => {
              const result = testResults[connector.id];
              const isTesting = testingConnectorId === connector.id;

              return (
                <div 
                  key={connector.id}
                  className="density-card-sm flex flex-col justify-between p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#1E1B15] border border-[#E3D4BC] dark:border-[#352D21] hover:border-amber-600 dark:hover:border-amber-500 transition-all shadow-sm hover:shadow-md group"
                >
                  <div>
                    {/* Top Bar: Official Scalable Vector Logo + Acronym Badge + Protocol */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <div className="p-1 rounded-lg bg-[#FAF5EB] dark:bg-stone-800/80 border border-[#E3D4BC] dark:border-stone-700 shrink-0 shadow-2xs">
                          <OrganizationLogo org={connector.acronym} size={26} />
                        </div>
                        <span className="px-2 py-0.5 text-xs font-bold font-mono rounded-md bg-[#EFE3CF] dark:bg-[#2C2419] text-amber-950 dark:text-amber-300 border border-parchment-tan dark:border-[#423624]">
                          {connector.acronym}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-2xs font-mono font-bold text-stone-800 dark:text-stone-300 bg-[#FAF5EB] dark:bg-stone-800 px-2 py-0.5 rounded border border-[#E3D4BC] dark:border-stone-700">
                          {connector.format}
                        </span>
                        <span className="text-3xs font-semibold text-stone-600 dark:text-stone-400 bg-white dark:bg-stone-900 px-1.5 py-0.5 rounded border border-[#E3D4BC] dark:border-stone-800">
                          {connector.rateLimit}
                        </span>
                      </div>
                    </div>

                    {/* Title & Sponsoring Institution */}
                    <h3 className="text-sm sm:text-base font-bold text-stone-950 dark:text-stone-50 tracking-tight font-display line-clamp-1">
                      {connector.name}
                    </h3>
                    <p className="text-xs font-semibold text-stone-700 dark:text-stone-400 mb-2">
                      {connector.organization} • <span className="text-amber-800 dark:text-amber-400 font-bold">{connector.category}</span>
                      {' · '}
                      <span className={isCorsDirectConnector(connector.id) ? 'text-emerald-700 dark:text-emerald-400 font-mono text-3xs' : 'text-stone-500 dark:text-stone-400 font-mono text-3xs'}>
                        {isCorsDirectConnector(connector.id) ? tOr('api_hub.cors_direct', 'CORS Direct') : tOr('api_hub.server_proxy', 'Server Proxy')}
                      </span>
                    </p>
                    
                    {/* Abstract Summary */}
                    <p className="text-xs text-stone-700 dark:text-stone-300 line-clamp-2 mb-3 leading-relaxed">
                      {connector.coverageSummary}
                    </p>

                    {/* Harmonized Indicators Section */}
                    <div className="mb-3.5 pt-2 border-t border-[#F2E8D8] dark:border-[#2C251C]">
                      <div className="text-3xs font-bold text-stone-700 dark:text-stone-400 mb-1.5 uppercase tracking-wider flex items-center gap-1">
                        <Layers className="w-3 h-3 text-amber-700 dark:text-amber-400" />
                        {tOr('api_hub.harmonized_series', 'Harmonized Series ({count}):').replace('{count}', String(connector.indicatorsProvided.length))}
                      </div>
                      <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1">
                        {connector.indicatorsProvided.map(indId => {
                          const indDef = atlas.getIndicator(indId);
                          return (
                            <button
                              type="button"
                              key={indId}
                              onClick={() => {
                                if (onSelectIndicator) {
                                  onSelectIndicator(indId);
                                  onClose();
                                }
                              }}
                              className="px-2 py-0.5 text-3xs font-mono font-semibold rounded bg-[#F7EFE1] dark:bg-stone-800/90 hover:bg-[#EFE3CF] dark:hover:bg-amber-950/80 text-stone-900 dark:text-stone-200 hover:text-amber-950 dark:hover:text-amber-200 border border-parchment-tan dark:border-stone-700 hover:border-amber-600 transition-colors text-left flex items-center gap-0.5"
                              title={ed('api_hub.load_indicator_title', 'Load "{name}" into Analytics and Map View', { name: indDef?.name || indId })}
                            >
                              <span className="truncate max-w-[130px]">{indDef?.label || indId}</span>
                              <ChevronRight className="w-2.5 h-2.5 opacity-50 shrink-0" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Test & Diagnostic Bar */}
                  <div className="pt-2.5 border-t border-[#F2E8D8] dark:border-[#2C251C] flex flex-col gap-2">
                    {result && (
                      <div className={`p-2 rounded-xl text-2xs font-mono border transition-all ${
                        result.status === 'SUCCESS'
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700/60 text-emerald-950 dark:text-emerald-200'
                          : result.status === 'UPSTREAM_ERROR'
                          ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700/60 text-amber-950 dark:text-amber-200'
                          : 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-700/60 text-rose-950 dark:text-rose-200'
                      }`}>
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="flex items-center gap-1 font-bold min-w-0">
                            {result.status === 'SUCCESS' ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                            ) : (
                              <AlertCircle className={`w-3.5 h-3.5 shrink-0 ${result.status === 'UPSTREAM_ERROR' ? 'text-amber-700 dark:text-amber-400' : 'text-rose-700 dark:text-rose-400'}`} />
                            )}
                            <span className="truncate">
                              {result.status === 'SUCCESS'
                                ? result.transport === 'direct-cors'
                                  ? tOr('api_hub.direct_cors_verified', 'Direct CORS Verified')
                                  : tOr('api_hub.handshake_verified', 'Handshake Verified')
                                : result.status === 'UPSTREAM_ERROR'
                                ? tOr('api_hub.upstream_http', 'Upstream HTTP {code}').replace('{code}', String(result.statusCode))
                                : result.transport === 'proxy-required'
                                ? tOr('api_hub.requires_proxy', 'Requires Backend Proxy')
                                : tOr('api_hub.probe_unavailable', 'Probe Unavailable')}
                            </span>
                          </span>
                          <span className="text-3xs font-bold px-1 py-0.2 rounded bg-white/80 dark:bg-stone-900 border border-stone-300 dark:border-stone-700">
                            {result.latencyMs}ms
                          </span>
                        </div>
                        <div className="text-3xs text-stone-700 dark:text-stone-400 flex items-center justify-between gap-2">
                          <span>{result.payloadSize} B</span>
                          <span className="truncate">
                            {result.status === 'SUCCESS'
                              ? `HTTP ${result.statusCode} OK · ${result.transport === 'direct-cors' ? 'Browser CORS' : 'Server Proxy'}`
                              : result.errorMessage || (result.statusCode > 0 ? `HTTP ${result.statusCode}` : 'Network / CORS blocked')}
                          </span>
                        </div>
                        {result.status === 'SUCCESS' && result.extractedObservation && (
                          <div className="mt-1.5 pt-1.5 border-t border-emerald-200/70 dark:border-emerald-800/60 flex items-center justify-between gap-2">
                            <span className="truncate text-3xs text-emerald-900 dark:text-emerald-200">
                              <strong>{result.extractedObservation.indicatorId}</strong> ({result.extractedObservation.period}):{' '}
                              {result.extractedObservation.value}
                              {result.extractedObservation.unit ? ` ${result.extractedObservation.unit}` : ''}
                            </span>
                            {syncedKeys[getObsSyncKey(connector.id, result.extractedObservation)] ? (
                              <span className="inline-flex items-center gap-1 text-3xs font-bold text-emerald-800 dark:text-emerald-300 shrink-0">
                                <Check className="w-3 h-3" /> {tOr('api_hub.synced_session', 'Synced to Session')}
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleApplyObservation(connector.id, result.extractedObservation)}
                                className="px-2 py-0.5 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-3xs font-bold shrink-0 cursor-pointer transition-colors"
                              >
                                {tOr('api_hub.apply_session', 'Apply to Session Matrix')}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2">
                      <a
                        href={connector.docUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-2xs font-bold text-stone-700 dark:text-stone-300 hover:text-amber-800 dark:hover:text-amber-400 flex items-center gap-1 transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>{tOr('api_hub.api_specs', 'API Specs')}</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleTestApi(connector)}
                        disabled={isTesting}
                        className={`px-2.5 py-1 text-2xs font-bold rounded-lg flex items-center gap-1 border transition-all shadow-2xs ${
                          isTesting 
                            ? 'bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border-stone-300 dark:border-stone-700 cursor-wait' 
                            : 'bg-white dark:bg-stone-800 hover:bg-[#FAF5EB] dark:hover:bg-stone-700 text-stone-900 dark:text-stone-200 border-parchment-tan dark:border-stone-700 hover:border-amber-600'
                        }`}
                      >
                        <Play className={`w-3 h-3 text-amber-700 dark:text-amber-400 ${isTesting ? 'motion-safe:animate-spin' : ''}`} />
                        <span>{isTesting ? tOr('api_hub.testing', 'Testing...') : tOr('api_hub.test_btn', 'Test ({country})').replace('{country}', testCountry)}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-3 sm:px-7 safe-pb border-t border-parchment-tan dark:border-[#382F22] bg-[#FAF3E7]/95 dark:bg-[#1C1813] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-700 dark:text-stone-400 shrink-0">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 font-bold">
              <ShieldCheck className="w-4 h-4" />
              {tOr('api_hub.footer_synced', '{count} Multilateral & Specialized Connectors Synchronized').replace('{count}', String(connectors.length))}
            </span>
          </div>

          <div className="flex items-center gap-1 text-stone-800 dark:text-stone-300 font-medium text-center sm:text-left">
            <Info className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
            <span>{tOr('api_hub.footer_hint', 'Click any indicator badge to launch instant analytics.')}</span>
          </div>
        </div>
    </AtlasDialog>
  );
};

export default MultiSourceApiHubModal;
