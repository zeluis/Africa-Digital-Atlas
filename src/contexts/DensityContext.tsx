import React, { createContext, useCallback, useContext, useState, useEffect, useMemo } from 'react';
import { readStorageString, writeStorageString } from '../utils/storageCache';

export type DensityMode = 'standard' | 'analytical' | 'editorial';

interface DensityContextType {
  density: DensityMode;
  setDensity: (mode: DensityMode) => void;
  cycleDensity: () => void;
}

const DensityContext = createContext<DensityContextType | undefined>(undefined);

export const DensityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [density, setDensityState] = useState<DensityMode>(() => {
    const saved = readStorageString('atlas_density');
    if (saved === 'analytical' || saved === 'editorial' || saved === 'standard') {
      return saved;
    }
    return 'standard';
  });

  const setDensity = useCallback((mode: DensityMode) => {
    setDensityState(mode);
    writeStorageString('atlas_density', mode);
  }, []);

  const cycleDensity = useCallback(() => {
    if (density === 'standard') setDensity('analytical');
    else if (density === 'analytical') setDensity('editorial');
    else setDensity('standard');
  }, [density, setDensity]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('density-standard', 'density-analytical', 'density-editorial');
    root.classList.add(`density-${density}`);
    root.dataset.density = density;
  }, [density]);

  const contextValue = useMemo<DensityContextType>(
    () => ({ density, setDensity, cycleDensity }),
    [density, setDensity, cycleDensity]
  );

  return (
    <DensityContext.Provider value={contextValue}>
      {children}
    </DensityContext.Provider>
  );
};

const DEFAULT_DENSITY_CONTEXT: DensityContextType = {
  density: 'standard',
  setDensity: () => {},
  cycleDensity: () => {},
};

export const useDensity = (): DensityContextType => {
  const context = useContext(DensityContext);
  return context ?? DEFAULT_DENSITY_CONTEXT;
};
