import { useEffect, useCallback } from 'react';
import { atlas } from '../../data/atlas-store';
import { AfriataAdmin1 } from '../../data/types';
import { AFRICA_SVG_MAP } from '../../data/svgMaps';
import { AFRICA_FINAL_MAP, AfricaFinalCountryPath } from '../../data/africaFinalGeometry';
import { ALL_ADMIN1_SUBDIVISIONS } from '../../data/afriataGeographyData';
import {
  SPATIAL_MINERAL_NODES,
  ensureSpatialMineralNodesLoaded,
  useSpatialMineralNodesLoaded,
  type SpatialMineralNode,
} from '../../data/spatialMineralNodes';
import type { MapDisplayMode } from './useAfricaMapLayerState';

export interface UseAfricaMapFocusEffectsParams {
  containerRef: React.RefObject<HTMLDivElement | null>;
  focusCountryId?: string;
  initialAdmin1Name?: string;
  finalMapData: Record<string, AfricaFinalCountryPath>;
  svgMapLoaded: boolean;
  geographyLoaded: boolean;
  showCriticalMinerals: boolean;
  mapMode: MapDisplayMode;
  activeTooltipEntityId: string | null;
  zoomToCountry: (countryId: string) => void;
  setActiveTooltipEntityId: (id: string | null) => void;
  setHoveredEntityId: (id: string | null) => void;
  setShowAdmin1Borders: (show: boolean) => void;
  setSelectedAdmin1: (admin1: AfriataAdmin1 | null) => void;
  setHoveredAdmin1: (sub: { id: string; name: string; countryId: string } | null) => void;
  setSelectedMineralNode: (node: SpatialMineralNode | null) => void;
  setFixedTooltipCoords: (coords: { x: number; y: number } | null) => void;
  resolveAdmin1Record: (sub: { id: string; name: string; countryId: string }) => AfriataAdmin1;
}

export function useAfricaMapFocusEffects({
  containerRef,
  focusCountryId,
  initialAdmin1Name,
  finalMapData,
  svgMapLoaded,
  geographyLoaded,
  showCriticalMinerals,
  mapMode,
  activeTooltipEntityId,
  zoomToCountry,
  setActiveTooltipEntityId,
  setHoveredEntityId,
  setShowAdmin1Borders,
  setSelectedAdmin1,
  setHoveredAdmin1,
  setSelectedMineralNode,
  setFixedTooltipCoords,
  resolveAdmin1Record,
}: UseAfricaMapFocusEffectsParams) {
  useEffect(() => {
    if (!focusCountryId && !initialAdmin1Name) return;
    const targetIso = focusCountryId?.toUpperCase();
    if (targetIso && (AFRICA_FINAL_MAP[targetIso] || AFRICA_SVG_MAP[targetIso])) {
      zoomToCountry(targetIso);
      setActiveTooltipEntityId(targetIso);
      setHoveredEntityId(targetIso);
    }
    if (initialAdmin1Name) {
      setShowAdmin1Borders(true);
      const qLower = initialAdmin1Name.trim().toLowerCase();
      const match = ALL_ADMIN1_SUBDIVISIONS.find(
        (a) => (!targetIso || a.iso3 === targetIso) && a.name.toLowerCase() === qLower
      );
      if (match) {
        setSelectedAdmin1(match);
        setHoveredAdmin1({ id: match.id, name: match.name, countryId: match.iso3 || targetIso || '' });
      }
    }
  }, [focusCountryId, initialAdmin1Name, finalMapData, svgMapLoaded, geographyLoaded, zoomToCountry]);

  const mineralNodesLoaded = useSpatialMineralNodesLoaded();

  useEffect(() => {
    if (!showCriticalMinerals || !focusCountryId) return;
    const targetIso = focusCountryId.toUpperCase();
    const selectMatch = () => {
      const mineralMatch = SPATIAL_MINERAL_NODES.find((node) => node.countryCode === targetIso);
      if (mineralMatch) {
        setSelectedMineralNode(mineralMatch);
      }
    };
    if (mineralNodesLoaded || SPATIAL_MINERAL_NODES.length > 0) {
      selectMatch();
      return;
    }
    let cancelled = false;
    void ensureSpatialMineralNodesLoaded().then(() => {
      if (!cancelled) selectMatch();
    });
    return () => {
      cancelled = true;
    };
  }, [focusCountryId, showCriticalMinerals, mineralNodesLoaded, setSelectedMineralNode]);

  useEffect(() => {
    if (mapMode === 'choropleth' || mapMode === 'bivariate' || Boolean(activeTooltipEntityId)) {
      void atlas.ensureExtendedCatalogLoaded();
    }
  }, [mapMode, activeTooltipEntityId]);

  const handleAdmin1Focus = useCallback((admin1: AfriataAdmin1) => {
    setSelectedAdmin1(admin1);
    if (admin1.iso3) {
      zoomToCountry(admin1.iso3);
      setActiveTooltipEntityId(admin1.iso3);
      setHoveredEntityId(admin1.iso3);
      setHoveredAdmin1({ id: admin1.id, name: admin1.name, countryId: admin1.iso3 });
    }
  }, [setActiveTooltipEntityId, setHoveredAdmin1, setHoveredEntityId, setSelectedAdmin1, zoomToCountry]);

  const handleAdmin1Click = useCallback((sub: { id: string; name: string; countryId: string }, e: React.MouseEvent) => {
    e.stopPropagation();
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setFixedTooltipCoords({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
    const matchingAdmin1 = resolveAdmin1Record(sub);
    setSelectedAdmin1(matchingAdmin1);
    setHoveredAdmin1({ id: sub.id, name: sub.name, countryId: sub.countryId });
    setActiveTooltipEntityId(sub.countryId);
    setHoveredEntityId(sub.countryId);
    zoomToCountry(sub.countryId);
  }, [containerRef, resolveAdmin1Record, setActiveTooltipEntityId, setFixedTooltipCoords, setHoveredAdmin1, setHoveredEntityId, setSelectedAdmin1, zoomToCountry]);

  return { handleAdmin1Focus, handleAdmin1Click };
}
