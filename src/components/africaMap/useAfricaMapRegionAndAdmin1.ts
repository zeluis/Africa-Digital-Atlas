import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { AfricanRegion, AfriataAdmin1 } from '../../data/types';
import { ALL_AFRICAN_REGIONS } from '../../utils/countryClassification';
import { AFRICA_FINAL_MAP } from '../../data/africaFinalGeometry';
import {
  getAdmin1ForCountry,
  searchAdmin1Subdivisions,
  ALL_ADMIN1_SUBDIVISIONS,
} from '../../data/afriataGeographyData';
import { REGIONAL_ZOOM_PRESETS } from './africaMapPresets';

export interface UseAfricaMapRegionAndAdmin1Params {
  activeRegionFilter: AfricanRegion | 'All';
  handleRegionTabSelect: (region: AfricanRegion | 'All') => void;
  visibleRegions: Set<AfricanRegion>;
  setVisibleRegions: React.Dispatch<React.SetStateAction<Set<AfricanRegion>>>;
  setZoomLevel: React.Dispatch<React.SetStateAction<number>>;
  setPanOffset: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>;
  selectedEntityId?: string;
  geographyLoaded: boolean;
}

export function useAfricaMapRegionAndAdmin1({
  activeRegionFilter,
  handleRegionTabSelect,
  visibleRegions,
  setVisibleRegions,
  setZoomLevel,
  setPanOffset,
  selectedEntityId,
  geographyLoaded,
}: UseAfricaMapRegionAndAdmin1Params) {
  const [hoveredAdmin1, setHoveredAdmin1] = useState<{ id: string; name: string; countryId: string } | null>(null);
  const [admin1SearchQuery, setAdmin1SearchQuery] = useState<string>('');
  const [selectedAdmin1, setSelectedAdmin1] = useState<AfriataAdmin1 | null>(null);

  const currentCountryAdmin1 = useMemo(() => {
    if (!selectedEntityId) return [];
    return getAdmin1ForCountry(selectedEntityId);
  }, [selectedEntityId, geographyLoaded]);

  const filteredAdmin1List = useMemo(() => {
    if (admin1SearchQuery.trim()) {
      return searchAdmin1Subdivisions(admin1SearchQuery.trim());
    }
    if (currentCountryAdmin1.length > 0) {
      return currentCountryAdmin1;
    }
    return ALL_ADMIN1_SUBDIVISIONS.slice(0, 80);
  }, [admin1SearchQuery, currentCountryAdmin1, geographyLoaded]);

  const handleToggleRegion = useCallback((region: AfricanRegion) => {
    setVisibleRegions(prev => {
      const next = new Set(prev);
      if (next.has(region)) {
        if (next.size > 1) {
          next.delete(region);
        }
      } else {
        next.add(region);
      }
      return next;
    });
  }, [setVisibleRegions]);

  const handleShowAllRegions = useCallback(() => {
    setVisibleRegions(new Set<AfricanRegion>(ALL_AFRICAN_REGIONS));
    handleRegionTabSelect('All');
  }, [handleRegionTabSelect, setVisibleRegions]);

  useEffect(() => {
    if (activeRegionFilter && activeRegionFilter !== 'All') {
      const region = activeRegionFilter as AfricanRegion;
      const preset = REGIONAL_ZOOM_PRESETS[region];
      if (preset) {
        setZoomLevel(preset.zoom);
        setPanOffset({ x: preset.x, y: preset.y });
      }
      setVisibleRegions(new Set<AfricanRegion>([region]));
    } else if (activeRegionFilter === 'All') {
      setVisibleRegions(new Set<AfricanRegion>(ALL_AFRICAN_REGIONS));
    }
  }, [activeRegionFilter, setPanOffset, setVisibleRegions, setZoomLevel]);

  const handleIsolateRegion = useCallback((region: AfricanRegion) => {
    setVisibleRegions(new Set<AfricanRegion>([region]));
    handleRegionTabSelect(region);
    const preset = REGIONAL_ZOOM_PRESETS[region];
    if (preset) {
      setZoomLevel(preset.zoom);
      setPanOffset({ x: preset.x, y: preset.y });
    }
  }, [handleRegionTabSelect, setPanOffset, setVisibleRegions, setZoomLevel]);

  const handleFocusRegion = useCallback((region: AfricanRegion) => {
    const preset = REGIONAL_ZOOM_PRESETS[region];
    if (preset) {
      setZoomLevel(preset.zoom);
      setPanOffset({ x: preset.x, y: preset.y });
    }
    if (!visibleRegions.has(region)) {
      handleToggleRegion(region);
    }
  }, [handleToggleRegion, setPanOffset, setZoomLevel, visibleRegions]);

  const resolveAdmin1Record = useCallback((sub: { id: string; name: string; countryId: string }): AfriataAdmin1 => {
    return (
      ALL_ADMIN1_SUBDIVISIONS.find(
        a => a.id === sub.id || (a.name.toLowerCase() === sub.name.toLowerCase() && a.iso3 === sub.countryId)
      ) ||
      ({
        id: sub.id,
        name: sub.name,
        level: 'admin1',
        parent: sub.countryId,
        iso3: sub.countryId,
        countryName: AFRICA_FINAL_MAP[sub.countryId]?.name || sub.countryId,
        regionName: AFRICA_FINAL_MAP[sub.countryId]?.unRegion || 'Western Africa',
        admin1Code: sub.id,
      } as AfriataAdmin1)
    );
  }, []);

  return {
    hoveredAdmin1,
    setHoveredAdmin1,
    admin1SearchQuery,
    setAdmin1SearchQuery,
    selectedAdmin1,
    setSelectedAdmin1,
    currentCountryAdmin1,
    filteredAdmin1List,
    handleToggleRegion,
    handleShowAllRegions,
    handleIsolateRegion,
    handleFocusRegion,
    resolveAdmin1Record,
  };
}
