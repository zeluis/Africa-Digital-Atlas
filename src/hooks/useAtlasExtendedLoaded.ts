import { useEffect, useState, useSyncExternalStore } from 'react';
import { atlas } from '../data/atlas-store';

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
