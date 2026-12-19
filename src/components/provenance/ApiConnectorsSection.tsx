import React from 'react';
import {
  Database,
  ExternalLink,
  Globe2,
  Play,
  RefreshCw,
} from 'lucide-react';
import { atlas } from '../../data/atlas-store';
import {
  ExternalApiConnector,
  LiveApiTestResult,
} from '../../data/externalApisIngestion';
import { OrganizationLogo } from '../OrganizationLogo';
import { atlasModalStore } from '../../stores/useAtlasModalStore';
import { navigateToAtlasRoute } from '../../utils/urlRouting';

export interface ApiConnectorsSectionProps {
  apiConnectors: ExternalApiConnector[];
  apiTestResults: Record<string, LiveApiTestResult>;
  testingApiId: string | null;
  isSyncingBatchCors: boolean;
  batchSyncSummary: string | null;
  syncedObsKeys: Record<string, boolean>;
  setSyncedObsKeys: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  onTestApiConnector: (connectorId: string) => void;
  onSyncAllCorsFeeds: () => void;
  onOpenAkpModal: () => void;
  onSelectCountry?: (entityId: string) => void;
  onNavigateTab?: (tab: string) => void;
  tOr: (key: string, enExact: string) => string;
}

export const ApiConnectorsSection: React.FC<ApiConnectorsSectionProps> = ({
  apiConnectors,
  apiTestResults,
  testingApiId,
  isSyncingBatchCors,
  batchSyncSummary,
  syncedObsKeys,
  setSyncedObsKeys,
  onTestApiConnector,
  onSyncAllCorsFeeds,
  onOpenAkpModal,
  onSelectCountry,
  onNavigateTab,
  tOr,
}) => {
  const liveDiffs = atlas.getLiveObservationDiffs();

  return (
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
            onClick={onSyncAllCorsFeeds}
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
                      onClick={onOpenAkpModal}
                      className="px-2 py-0.5 rounded text-3xs font-bold font-mono bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800/60 hover:opacity-90 transition-opacity flex items-center gap-1 cursor-pointer"
                    >
                      <Database className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" /> Browse 241
                    </button>
                  )}
                </div>

                <button
                  onClick={() => onTestApiConnector(connector.id)}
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
      {liveDiffs.length > 0 && (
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
      )}
    </div>
  );
};

export default ApiConnectorsSection;
