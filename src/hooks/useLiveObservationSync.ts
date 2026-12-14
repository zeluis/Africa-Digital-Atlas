import { useCallback, useEffect, useState } from 'react';
import { atlas } from '../data/atlas-store';
import type { Observation } from '../data/types';

export interface LiveSyncStatus {
  state: 'idle' | 'syncing' | 'done' | 'error';
  message: string | null;
}

export interface LiveObservationDiff {
  override: Observation;
  baseline: Observation | null;
}

export function useLiveObservationSync(resetKey?: string) {
  const [status, setStatus] = useState<LiveSyncStatus>({ state: 'idle', message: null });

  useEffect(() => {
    setStatus({ state: 'idle', message: null });
  }, [resetKey]);

  const dismissMessage = useCallback(() => {
    setStatus((prev) => ({ ...prev, message: null }));
  }, []);

  const syncCountry = useCallback(
    async (entityId: string, entityName?: string, connectorLimit: number = 3) => {
      if (status.state === 'syncing') return;
      const label = entityName || entityId;
      setStatus({ state: 'syncing', message: null });
      try {
        const { syncAllCorsConnectorsForCountry } = await import('../data/externalApisIngestion');
        const results = await syncAllCorsConnectorsForCountry(entityId, connectorLimit);
        let applied = 0;
        for (const res of results) {
          if (res.status === 'SUCCESS' && res.extractedObservation) {
            const saved = atlas.upsertLiveObservation({
              ...res.extractedObservation,
              status: 'observed',
            });
            if (saved) applied += 1;
          }
        }
        setStatus({
          state: 'done',
          message:
            applied > 0
              ? `Synced ${applied} live indicator${applied === 1 ? '' : 's'} for ${label}.`
              : `All reachable direct feeds checked for ${label}; no newer values reported.`,
        });
      } catch (err) {
        setStatus({
          state: 'error',
          message: err instanceof Error ? err.message : 'Unable to reach live CORS feeds.',
        });
      }
    },
    [status.state]
  );

  const syncCountries = useCallback(
    async (
      countries: Array<{ id: string; name?: string }>,
      scopeLabel?: string,
      connectorLimitPerCountry: number = 2
    ) => {
      if (status.state === 'syncing' || countries.length === 0) return;
      const targetList = countries.slice(0, 6);
      const label = scopeLabel || `${targetList.length} selected nation${targetList.length === 1 ? '' : 's'}`;
      setStatus({ state: 'syncing', message: null });
      try {
        const { syncAllCorsConnectorsForCountry } = await import('../data/externalApisIngestion');
        const batchResults = await Promise.all(
          targetList.map((c) => syncAllCorsConnectorsForCountry(c.id, connectorLimitPerCountry))
        );
        let applied = 0;
        for (const results of batchResults) {
          for (const res of results) {
            if (res.status === 'SUCCESS' && res.extractedObservation) {
              const saved = atlas.upsertLiveObservation({
                ...res.extractedObservation,
                status: 'observed',
              });
              if (saved) applied += 1;
            }
          }
        }
        setStatus({
          state: 'done',
          message:
            applied > 0
              ? `Synced ${applied} live indicator${applied === 1 ? '' : 's'} across ${label}.`
              : `Direct feeds checked across ${label}; no newer values reported.`,
        });
      } catch (err) {
        setStatus({
          state: 'error',
          message: err instanceof Error ? err.message : 'Unable to reach live CORS feeds.',
        });
      }
    },
    [status.state]
  );

  const revertDiffs = useCallback((diffs: LiveObservationDiff[]) => {
    for (const diff of diffs) {
      atlas.revertLiveObservation(
        diff.override.entityId,
        diff.override.indicatorId,
        diff.override.period
      );
    }
  }, []);

  return {
    status,
    syncCountry,
    syncCountries,
    revertDiffs,
    dismissMessage,
  };
}

export default useLiveObservationSync;
