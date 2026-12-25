import React from 'react';
import { atlas } from '../data/atlas-store';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { CountryFlag } from './CountryFlag';
import { ExternalLink, ShieldCheck, AlertCircle, Info, Database, Calendar, Layers, X } from 'lucide-react';
import { SAFE_EXTERNAL_LINK_PROPS } from '../data/externalLinksRegistry';
import { formatCompactOrgName } from '../data/atlas-formatters';
import { ATLAS_DISPLAY_VERSION, ATLAS_SCHEMA_VERSION } from '../data/platformMetadata';
import { AtlasDialog } from './common/AtlasDialog';
import { useTOr, useLocaleNamespace, useFormatNumber } from '../i18n/LanguageContext';

const RELIABILITY_TIER_KEY: Record<string, string> = {
  'Tier 1 (Institutional/Multilateral)': 'tier_1',
  'Tier 2 (Specialized Index)': 'tier_2',
  'Tier 3 (Derived/Aggregated)': 'tier_3',
};

const OBSERVATION_STATUS_KEY: Record<string, string> = {
  observed: 'obs_observed',
  estimated: 'obs_estimated',
  forecast: 'obs_forecast',
  derived: 'obs_derived',
  imputed: 'obs_imputed',
  not_available: 'obs_not_available',
  not_covered: 'obs_not_covered',
  suppressed: 'obs_suppressed',
  disputed: 'obs_disputed',
  conflicting: 'obs_conflicting',
};

interface DataProvenanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityId: string;
  indicatorId: string;
}

export const DataProvenanceModal: React.FC<DataProvenanceModalProps> = ({
  isOpen,
  onClose,
  entityId,
  indicatorId
}) => {
  useAtlasExtendedLoaded();
  useAtlasObservationRevision();
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  const indNs = useLocaleNamespace('indicators');
  const e = (k: string) => _er(`provenance_ui.${k}`);
  const fmtNum = useFormatNumber();
  if (!isOpen) return null;

  const entity = atlas.getEntity(entityId);
  const indicator = atlas.getIndicator(indicatorId);
  const observations = atlas.getObservations(entityId, indicatorId);
  const latestObs = observations[observations.length - 1];
  const source = latestObs ? atlas.getSource(latestObs.sourceId) : undefined;
  const isSessionOverride = atlas.isLiveObservationOverride(entityId, indicatorId, latestObs?.period);
  const qualityFlags = atlas.getQualityFlags(entityId).filter(q => !q.indicatorId || q.indicatorId === indicatorId);

  return (
    <AtlasDialog
      isOpen={isOpen}
      onClose={onClose}
      label={`${entity?.name || entityId} — ${indicator?.name || indicatorId}`}
      overlayClassName="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
      className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-2xl text-zinc-900 dark:text-zinc-100"
    >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 px-6 py-4">
          <div className="flex items-center gap-3">
            <CountryFlag entityId={entityId} size="md" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-lg text-zinc-900 dark:text-zinc-100">{entity?.name || entityId}</h3>
                <span className="rounded bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700/60 px-2 py-0.5 text-xs font-mono text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> {e('verified_badge').replace('{version}', ATLAS_DISPLAY_VERSION)}
                </span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">{indicator?.name || indicatorId}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={e('close_aria')}
            className="rounded-lg p-1.5 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="max-h-[75vh] overflow-y-auto p-6 space-y-6">
          {/* Current Canonical Observation */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/40 p-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {e('canonical_obs')}
            </span>
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
              <div className="text-3xl font-bold font-mono text-zinc-900 dark:text-zinc-50 tabular-nums">
                {latestObs?.value !== null && latestObs?.value !== undefined ? fmtNum(latestObs.value) : '—'}
                <span className="ml-2 text-sm font-normal text-zinc-500 dark:text-zinc-400">{latestObs?.unit}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400 bg-white dark:bg-zinc-800/60 px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-700/50">
                <Calendar className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                <span>{e('ref_period')} <strong className="text-zinc-900 dark:text-zinc-200">{latestObs?.period || e('latest')}</strong></span>
                <span aria-hidden="true" className="mx-1">·</span>
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  {e('status_label')}{' '}
                  {latestObs?.status && OBSERVATION_STATUS_KEY[latestObs.status]
                    ? e(OBSERVATION_STATUS_KEY[latestObs.status])
                    : latestObs?.status}
                </span>
                {isSessionOverride && (
                  <>
                    <span aria-hidden="true" className="mx-1">·</span>
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-300">{e('session_override')}</span>
                    {latestObs?.period !== undefined && (
                      <button
                        type="button"
                        onClick={() => {
                          atlas.revertLiveObservation(entityId, indicatorId, latestObs.period);
                        }}
                        className="ms-1.5 px-2 py-0.5 rounded bg-amber-100 hover:bg-amber-200 dark:bg-amber-950/60 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700 font-mono text-3xs font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                        title={e('revert_tip')}
                      >
                        {tOr('provenance.revert_baseline', 'Revert to Baseline')}
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
            {latestObs?.notes && (
              <p className="mt-2 text-xs bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 rounded p-2 text-amber-900 dark:text-amber-200/90">
                <strong>{e('methodology_note')}</strong> {latestObs.notes}
              </p>
            )}
          </div>

          {/* Source Attribution & Provenance */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-zinc-800 dark:text-zinc-300 flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> {e('curated_source')}
            </h4>
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-800/30 p-4 space-y-2.5 text-sm">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <div className="font-semibold text-zinc-900 dark:text-zinc-100">{source?.name || 'World Development Indicators'}</div>
                  <div className="text-xs text-zinc-600 dark:text-zinc-400">{source?.organization}</div>
                </div>
                <span className="text-xs bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-700/50 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded">
                  {source?.reliabilityTier && RELIABILITY_TIER_KEY[source.reliabilityTier]
                    ? e(RELIABILITY_TIER_KEY[source.reliabilityTier])
                    : source?.reliabilityTier}
                </span>
              </div>
              {(() => {
                const coverageText = source?.id
                  ? indNs(`src.${source.id}.coverage`, source.coverageSummary)
                  : source?.coverageSummary;
                return coverageText ? (
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {coverageText}
                  </p>
                ) : null;
              })()}
              <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                <span className="text-zinc-500 font-mono">{e('dataset_id')} {latestObs?.datasetId || 'WDI_2024'}</span>
                {source?.url && (
                  <a
                    href={source.url}
                    {...SAFE_EXTERNAL_LINK_PROPS}
                    className="text-emerald-700 dark:text-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-300 flex items-center gap-1 font-medium underline-offset-2 hover:underline"
                  >
                    {e('source_portal')} <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Multi-Year Time Series Trace */}
          {observations.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-zinc-800 dark:text-zinc-300 flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-600 dark:text-cyan-400" /> {e('obs_history')}
              </h4>
              <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/30">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/80 font-mono text-zinc-600 dark:text-zinc-400">
                    <tr>
                      <th className="py-2.5 px-3">{e('col_year')}</th>
                      <th className="py-2.5 px-3">{e('col_value')}</th>
                      <th className="py-2.5 px-3">{e('col_unit')}</th>
                      <th className="py-2.5 px-3">{e('col_status')}</th>
                      <th className="py-2.5 px-3">{e('col_dataset')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200/80 dark:divide-zinc-800/60 font-mono">
                    {observations.map((obs, idx) => (
                      <tr key={idx} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/20">
                        <td className="py-2 px-3 font-semibold text-zinc-900 dark:text-zinc-200">{obs.period}</td>
                        <td className="py-2 px-3 text-emerald-700 dark:text-emerald-300 font-semibold">{obs.value != null ? fmtNum(obs.value) : ''}</td>
                        <td className="py-2 px-3 text-zinc-600 dark:text-zinc-400">{obs.unit}</td>
                        <td className="py-2 px-3">
                          <span className={`px-1.5 py-0.5 rounded text-3xs font-sans ${
                            obs.status === 'observed' ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40' :
                            obs.status === 'estimated' ? 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40' :
                            'bg-cyan-50 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-800/40'
                          }`}>
                            {OBSERVATION_STATUS_KEY[obs.status]
                              ? e(OBSERVATION_STATUS_KEY[obs.status])
                              : obs.status}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-zinc-500">{obs.datasetId}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Quality Flags if any */}
          {qualityFlags.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-amber-700 dark:text-amber-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> {e('quality_notice')}
              </h4>
              {qualityFlags.map((qf, i) => (
                <div key={i} className="rounded-lg border border-amber-200 dark:border-amber-800/40 bg-amber-50/70 dark:bg-amber-950/20 p-3 text-xs text-zinc-700 dark:text-zinc-300 space-y-1">
                  <div className="font-semibold text-amber-900 dark:text-amber-300">{qf.category}</div>
                  <p>{qf.description}</p>
                  {qf.resolution && (
                    <div className="pt-1 text-emerald-700 dark:text-emerald-400 font-medium">
                      <strong>{e('resolution_label')}</strong> {qf.resolution}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 px-6 py-3 flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
          <span>{e('footer_schema').replace('{schema}', ATLAS_SCHEMA_VERSION)}</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-800 dark:hover:bg-zinc-700 text-white dark:text-zinc-200 px-4 py-1.5 font-medium transition-colors cursor-pointer"
          >
            {e('close_inspector')}
          </button>
        </div>
    </AtlasDialog>
  );
};

interface DataSourceBadgeProps {
  entityId: string;
  indicatorId: string;
  className?: string;
  showDetails?: boolean;
}

export const DataSourceBadge: React.FC<DataSourceBadgeProps> = ({
  entityId,
  indicatorId,
  className = '',
  showDetails = false
}) => {
  useAtlasExtendedLoaded();
  useAtlasObservationRevision();
  const [modalOpen, setModalOpen] = React.useState(false);
  const _er = useLocaleNamespace('editorial');
  const e = (k: string) => _er(`provenance_ui.${k}`);
  const obs = atlas.getLatestObservation(entityId, indicatorId);
  const source = obs ? atlas.getSource(obs.sourceId) : undefined;
  const isSessionOverride = obs ? atlas.isLiveObservationOverride(entityId, indicatorId, obs.period) : false;
  const flags = atlas.getQualityFlags(entityId).filter(q => !q.indicatorId || q.indicatorId === indicatorId);
  const hasConflict = flags.some(f => f.severity === 'conflict');

  if (!obs) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className={`inline-flex items-center gap-1.5 text-2xs font-sans font-medium px-2 py-0.5 rounded-full border transition-all hover:scale-105 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
          hasConflict 
            ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700/60 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60' 
            : isSessionOverride
            ? 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-300/80 dark:border-amber-700/60 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50'
            : 'bg-zinc-100 dark:bg-zinc-800/80 border-zinc-200 dark:border-zinc-700/60 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/80 dark:hover:bg-zinc-700/80 hover:text-zinc-900 dark:hover:text-zinc-100'
        } ${className}`}
        title={e(isSessionOverride ? 'badge_override_tip' : 'badge_tip')}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${isSessionOverride ? 'bg-amber-500 dark:bg-amber-400' : 'bg-emerald-500 dark:bg-emerald-400'}`} />
        <span className="font-semibold">{formatCompactOrgName(source?.organization || source?.name)}</span>
        <span className="text-zinc-700 dark:text-zinc-400">({obs.period})</span>
        {isSessionOverride && <span className="font-mono text-3xs font-bold text-amber-800 dark:text-amber-300">· {e('live_tag')}</span>}
        {hasConflict && <AlertCircle className="w-3 h-3 text-amber-700 dark:text-amber-400" />}
        {showDetails && <Info className="w-3 h-3 text-zinc-600 dark:text-zinc-400" />}
      </button>

      <DataProvenanceModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        entityId={entityId}
        indicatorId={indicatorId}
      />
    </>
  );
};
