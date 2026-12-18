import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { readStorageJson, writeStorageJson, removeStorageKey } from '../utils/storageCache';

export interface ActiveFocusState {
  countryId?: string;
  region?: string;
  label?: string;
  sourceView?: string;
}

export interface ActiveFocusContextValue {
  focus: ActiveFocusState | null;
  setFocusCountry: (countryId: string, sourceView?: string, label?: string) => void;
  setFocusRegion: (region: string, sourceView?: string) => void;
  clearFocus: () => void;
}

const STORAGE_KEY = 'atlas_active_focus';

const ActiveFocusContext = createContext<ActiveFocusContextValue | undefined>(undefined);

function isValidFocusState(value: unknown): value is ActiveFocusState {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  const hasCountry = typeof candidate.countryId === 'string' && candidate.countryId.trim().length > 0;
  const hasRegion = typeof candidate.region === 'string' && candidate.region.trim().length > 0;
  return hasCountry || hasRegion;
}

export const ActiveFocusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [focus, setFocus] = useState<ActiveFocusState | null>(() => {
    const saved = readStorageJson<unknown>(STORAGE_KEY, null);
    return isValidFocusState(saved) ? saved : null;
  });

  const setFocusCountry = useCallback((countryId: string, sourceView?: string, label?: string) => {
    const normalized = countryId.trim().toUpperCase();
    if (!normalized) return;
    const next: ActiveFocusState = {
      countryId: normalized,
      ...(label ? { label: label.trim() } : {}),
      ...(sourceView ? { sourceView } : {}),
    };
    setFocus(next);
    writeStorageJson(STORAGE_KEY, next);
  }, []);

  const setFocusRegion = useCallback((region: string, sourceView?: string) => {
    const normalized = region.trim();
    if (!normalized) return;
    const next: ActiveFocusState = {
      region: normalized,
      ...(sourceView ? { sourceView } : {}),
    };
    setFocus(next);
    writeStorageJson(STORAGE_KEY, next);
  }, []);

  const clearFocus = useCallback(() => {
    setFocus(null);
    removeStorageKey(STORAGE_KEY);
  }, []);

  const value = useMemo<ActiveFocusContextValue>(
    () => ({ focus, setFocusCountry, setFocusRegion, clearFocus }),
    [focus, setFocusCountry, setFocusRegion, clearFocus]
  );

  return <ActiveFocusContext.Provider value={value}>{children}</ActiveFocusContext.Provider>;
};

export function useActiveFocus(): ActiveFocusContextValue {
  const ctx = useContext(ActiveFocusContext);
  if (!ctx) {
    throw new Error('useActiveFocus must be used within an ActiveFocusProvider');
  }
  return ctx;
}

export function useOptionalActiveFocus(): ActiveFocusContextValue | undefined {
  return useContext(ActiveFocusContext);
}
