import React, { createContext, useContext, useState, useEffect } from 'react';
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

  const setDensity = (mode: DensityMode) => {
    setDensityState(mode);
    writeStorageString('atlas_density', mode);
  };

  const cycleDensity = () => {
    if (density === 'standard') setDensity('analytical');
    else if (density === 'analytical') setDensity('editorial');
    else setDensity('standard');
  };

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('density-standard', 'density-analytical', 'density-editorial');
    root.classList.add(`density-${density}`);
    root.dataset.density = density;
  }, [density]);

  return (
    <DensityContext.Provider value={{ density, setDensity, cycleDensity }}>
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
