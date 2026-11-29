import { useEffect, useState } from 'react';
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
