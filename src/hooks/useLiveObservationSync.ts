import { useCallback, useEffect, useRef, useState } from 'react';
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

const loadExternalApis = () => import('../data/externalApisIngestion');

export function useLiveObservationSync(resetKey?: string) {
  const [status, setStatus] = useState<LiveSyncStatus>({ state: 'idle', message: null });
  const isSyncingRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    setStatus({ state: 'idle', message: null });
  }, [resetKey]);

  const dismissMessage = useCallback(() => {
    setStatus((prev) => ({ ...prev, message: null }));
  }, []);

  const syncCountry = useCallback(
    async (entityId: string, entityName?: string, connectorLimit: number = 3) => {
      if (isSyncingRef.current) return;
      isSyncingRef.current = true;
      const label = entityName || entityId;
      setStatus({ state: 'syncing', message: null });
      try {
        const { syncAllCorsConnectorsForCountry } = await loadExternalApis();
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
        if (isMountedRef.current) {
          setStatus({
            state: 'done',
            message:
              applied > 0
                ? `Synced ${applied} live indicator${applied === 1 ? '' : 's'} for ${label}.`
                : `All reachable direct feeds checked for ${label}; no newer values reported.`,
          });
        }
      } catch (err) {
        if (isMountedRef.current) {
          setStatus({
            state: 'error',
            message: err instanceof Error ? err.message : 'Unable to reach live CORS feeds.',
          });
        }
      } finally {
        isSyncingRef.current = false;
      }
    },
    []
  );

  const syncCountries = useCallback(
    async (
      countries: Array<{ id: string; name?: string }>,
      scopeLabel?: string,
      connectorLimitPerCountry: number = 2
    ) => {
      if (isSyncingRef.current || countries.length === 0) return;
      isSyncingRef.current = true;
      const targetList = countries.slice(0, 6);
      const label = scopeLabel || `${targetList.length} selected nation${targetList.length === 1 ? '' : 's'}`;
      setStatus({ state: 'syncing', message: null });
      try {
        const { syncAllCorsConnectorsForCountry } = await loadExternalApis();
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
        if (isMountedRef.current) {
          setStatus({
            state: 'done',
            message:
              applied > 0
                ? `Synced ${applied} live indicator${applied === 1 ? '' : 's'} across ${label}.`
                : `Direct feeds checked across ${label}; no newer values reported.`,
          });
        }
      } catch (err) {
        if (isMountedRef.current) {
          setStatus({
            state: 'error',
            message: err instanceof Error ? err.message : 'Unable to reach live CORS feeds.',
          });
        }
      } finally {
        isSyncingRef.current = false;
      }
    },
    []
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
