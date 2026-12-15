import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { atlas } from '../data/atlas-store';
import type { AtlasEntity, IndicatorDefinition } from '../data/types';

export function useAtlasExtendedLoaded(): boolean {
  const [loaded, setLoaded] = useState<boolean>(() => atlas.isExtendedCatalogLoaded());

  useEffect(() => {
    if (atlas.isExtendedCatalogLoaded()) {
      setLoaded(true);
      return;
    }
    const unsub = atlas.subscribeExtendedCatalog(() => {
      setLoaded(atlas.isExtendedCatalogLoaded());
    });
    void atlas.ensureExtendedCatalogLoaded();
    return unsub;
  }, []);

  return loaded;
}

export function useAtlasObservationRevision(): number {
  return useSyncExternalStore(
    (onStoreChange) => atlas.subscribeObservations(onStoreChange),
    () => atlas.getObservationRevision(),
    () => atlas.getObservationRevision()
  );
}

export function useAtlasEntities(): AtlasEntity[] {
  const extendedLoaded = useAtlasExtendedLoaded();
  return useMemo(() => atlas.getAllEntities(), [extendedLoaded]);
}

export function useAtlasIndicators(): IndicatorDefinition[] {
  const extendedLoaded = useAtlasExtendedLoaded();
  const obsRevision = useAtlasObservationRevision();
  return useMemo(() => atlas.getAllIndicators(), [extendedLoaded, obsRevision]);
}
