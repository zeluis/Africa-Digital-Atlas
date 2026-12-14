import { useMemo, useCallback } from 'react';
import { atlas } from '../../data/atlas-store';
import { AfricanRegion } from '../../data/types';
import { AFRICA_SVG_MAP } from '../../data/svgMaps';
import { AFRICA_FINAL_MAP } from '../../data/africaFinalGeometry';
import { UN_GEOSCHEME_REGIONS } from '../../data/africaData';
import { getCanonicalCountryColor } from '../../data/africaCanonicalColorPalette';
import {
  BIVARIATE_PRESETS,
  BIVARIATE_INDICATORS,
  BIVARIATE_MATRIX_COLORS,
  BivariateThresholds,
  BivariateCountryRow,
} from '../../data/bivariateConstants';
import { AKP_CHOROPLETH_METRICS, getAkpCountryValue } from '../../data/akpDatasets';
import { getMetricChoroplethColor } from '../../data/akpThematicOverlays';
import type { MapDisplayMode } from '../AfricaMap';

export interface UseAfricaMapAnalyticsParams {
  mapMode: MapDisplayMode;
  cartographySource: 'authentic_final' | 'schematic';
  activeMetric: string;
  choroplethYear: number;
  selectedBivariatePresetId: string;
  customBivariateVars: { varX: string; varY: string } | null;
  bivariateThresholds: BivariateThresholds;
  hoveredBivariateCell: { x: number; y: number } | null;
  lockedBivariateCell: { x: number; y: number } | null;
  activeRegionHover: AfricanRegion | null;
  svgMapLoaded: boolean;
  akpDatasetsLoaded: boolean;
  extendedCatalogLoaded: boolean;
  obsRevision: number;
}

export function useAfricaMapAnalytics({
  mapMode,
  cartographySource,
  activeMetric,
  choroplethYear,
  selectedBivariatePresetId,
  customBivariateVars,
  bivariateThresholds,
  hoveredBivariateCell,
  lockedBivariateCell,
  activeRegionHover,
  svgMapLoaded,
  akpDatasetsLoaded,
  extendedCatalogLoaded,
  obsRevision,
}: UseAfricaMapAnalyticsParams) {
  const activeBivariateMeta = useMemo(() => {
    const preset = BIVARIATE_PRESETS.find(p => p.id === selectedBivariatePresetId) || BIVARIATE_PRESETS[0];
    if (!customBivariateVars) return preset;
    const metaX = BIVARIATE_INDICATORS.find(i => i.id === customBivariateVars.varX);
    const metaY = BIVARIATE_INDICATORS.find(i => i.id === customBivariateVars.varY);
    return {
      ...preset,
      varX: customBivariateVars.varX,
      varY: customBivariateVars.varY,
      labelX: metaX?.label || preset.labelX,
      labelY: metaY?.label || preset.labelY,
      unitX: metaX?.unit || preset.unitX,
      unitY: metaY?.unit || preset.unitY,
    };
  }, [selectedBivariatePresetId, customBivariateVars]);

  const resolveBivariateIndicator = useCallback((id: string, metricId: string): number | null => {
    const akpVal = getAkpCountryValue(id, metricId);
    if (akpVal !== null && !isNaN(akpVal)) return akpVal;
    if (metricId === 'NY.GDP.PCAP.CD') {
      const gdp = atlas.getIndicatorValue(id, 'NY.GDP.MKTP.CD');
      const pop = atlas.getIndicatorValue(id, 'SP.POP.TOTL');
      if (gdp && pop) return Math.round((gdp * 1e9) / (pop * 1e6));
    }
    if (metricId === 'COMTRADE.EXP.TOTL') {
      const direct = atlas.getIndicatorValue(id, 'COMTRADE.EXP.TOTL');
      if (direct !== null && !isNaN(direct)) return direct;
      const gdp = atlas.getIndicatorValue(id, 'NY.GDP.MKTP.CD');
      if (gdp) return Math.round(gdp * 0.28 * 10) / 10;
    }
    const atlasVal = atlas.getIndicatorValue(id, metricId);
    return atlasVal !== null && !isNaN(atlasVal) ? atlasVal : null;
  }, [akpDatasetsLoaded, extendedCatalogLoaded, obsRevision]);

  const bivariateData = useMemo(() => {
    const entities = atlas.getAllEntities();
    const valuesX: Record<string, number> = {};
    const valuesY: Record<string, number> = {};
    const arrX: number[] = [];
    const arrY: number[] = [];
    const pairedSamples: Array<{ vx: number; vy: number }> = [];

    for (const e of entities) {
      const vx = resolveBivariateIndicator(e.id, activeBivariateMeta.varX);
      const vy = resolveBivariateIndicator(e.id, activeBivariateMeta.varY);
      if (vx !== null) {
        valuesX[e.id] = vx;
        arrX.push(vx);
      }
      if (vy !== null) {
        valuesY[e.id] = vy;
        arrY.push(vy);
      }
      if (vx !== null && vy !== null) {
        pairedSamples.push({ vx, vy });
      }
    }

    arrX.sort((a, b) => a - b);
    arrY.sort((a, b) => a - b);

    const idxX1 = Math.min(arrX.length - 1, Math.max(0, Math.floor((arrX.length * bivariateThresholds.pX1) / 100)));
    const idxX2 = Math.min(arrX.length - 1, Math.max(0, Math.floor((arrX.length * bivariateThresholds.pX2) / 100)));
    const idxY1 = Math.min(arrY.length - 1, Math.max(0, Math.floor((arrY.length * bivariateThresholds.pY1) / 100)));
    const idxY2 = Math.min(arrY.length - 1, Math.max(0, Math.floor((arrY.length * bivariateThresholds.pY2) / 100)));

    const tX1 = arrX[idxX1] ?? 0;
    const tX2 = arrX[idxX2] ?? 0;
    const tY1 = arrY[idxY1] ?? 0;
    const tY2 = arrY[idxY2] ?? 0;

    const countryCoords: Record<string, { x: number; y: number; valX: number; valY: number }> = {};
    const countryRows: BivariateCountryRow[] = [];
    const cellCounts: number[][] = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ];

    for (const e of entities) {
      const vx = valuesX[e.id] ?? arrX[0] ?? 0;
      const vy = valuesY[e.id] ?? arrY[0] ?? 0;

      let x = 0;
      if (vx > tX2) x = 2;
      else if (vx > tX1) x = 1;

      let y = 0;
      if (vy > tY2) y = 2;
      else if (vy > tY1) y = 1;

      countryCoords[e.id] = { x, y, valX: vx, valY: vy };
      if (valuesX[e.id] !== undefined && valuesY[e.id] !== undefined) {
        countryRows.push({
          id: e.id,
          name: e.name,
          region: e.region,
          x,
          y,
          valX: vx,
          valY: vy,
        });
      }
      cellCounts[y][x]++;
    }

    countryRows.sort((a, b) => a.name.localeCompare(b.name));

    let pearsonR: number | null = null;
    if (pairedSamples.length >= 3) {
      const n = pairedSamples.length;
      const meanX = pairedSamples.reduce((acc, s) => acc + s.vx, 0) / n;
      const meanY = pairedSamples.reduce((acc, s) => acc + s.vy, 0) / n;
      let num = 0;
      let denX = 0;
      let denY = 0;
      for (const s of pairedSamples) {
        const dx = s.vx - meanX;
        const dy = s.vy - meanY;
        num += dx * dy;
        denX += dx * dx;
        denY += dy * dy;
      }
      const den = Math.sqrt(denX * denY);
      if (den > 0) pearsonR = num / den;
    }

    const cutoffs = { x1: tX1, x2: tX2, y1: tY1, y2: tY2 };

    return {
      valuesX,
      valuesY,
      tX1,
      tX2,
      tY1,
      tY2,
      countryCoords,
      countryRows,
      cellCounts,
      cutoffs,
      pearsonR,
      sampleSize: pairedSamples.length,
    };
  }, [activeBivariateMeta, bivariateThresholds, resolveBivariateIndicator]);

  const currentMetricDef = useMemo(() => {
    return AKP_CHOROPLETH_METRICS.find(m => m.id === activeMetric) || AKP_CHOROPLETH_METRICS[0];
  }, [activeMetric]);

  const { metricValues, minVal, maxVal, continentalMean, modeledEntityIds, totalMappedCount } = useMemo(() => {
    const values: Record<string, number> = {};
    const modeledIds = new Set<string>();
    let min = Infinity;
    let max = -Infinity;
    let sum = 0;
    let count = 0;

    const allMapIds = new Set([...Object.keys(AFRICA_SVG_MAP), ...Object.keys(AFRICA_FINAL_MAP)]);
    for (const id of allMapIds) {
      let val: number | null = null;
      let isModeled = false;

      if (choroplethYear === 2024) {
        val = getAkpCountryValue(id, activeMetric);
        if (val === null) {
          if (activeMetric === 'NY.GDP.PCAP.CD') {
            const gdp = atlas.getIndicatorValue(id, 'NY.GDP.MKTP.CD');
            const pop = atlas.getIndicatorValue(id, 'SP.POP.TOTL');
            if (gdp && pop) val = Math.round((gdp * 1e9) / (pop * 1e6));
          } else if (activeMetric === 'COMTRADE.EXP.TOTL') {
            val = atlas.getIndicatorValue(id, 'COMTRADE.EXP.TOTL');
            if (val === null) {
              const gdp = atlas.getIndicatorValue(id, 'NY.GDP.MKTP.CD');
              if (gdp) {
                val = Math.round(gdp * 0.28 * 10) / 10;
                isModeled = true;
              }
            }
          } else if (activeMetric === 'EG.ELC.RNWX.ZS') {
            val = atlas.getIndicatorValue(id, 'EG.ELC.RNWX.ZS');
            if (val === null) {
              const hdi = atlas.getIndicatorValue(id, 'UNDP.HDI.INDEX');
              if (hdi !== null) {
                val = Math.round((25 + (1 - hdi) * 45) * 10) / 10;
                isModeled = true;
              }
            }
          } else {
            val = atlas.getIndicatorValue(id, activeMetric);
          }
        }
      } else {
        const obs = atlas.getObservations(id, activeMetric);
        const match = obs.find(o => o.period === choroplethYear);
        if (match && match.value !== null && !isNaN(match.value)) {
          val = match.value;
        } else {
          const val2024 = getAkpCountryValue(id, activeMetric) ?? atlas.getIndicatorValue(id, activeMetric);
          if (val2024 !== null && !isNaN(val2024)) {
            isModeled = true;
            const yearDiff = 2024 - choroplethYear;
            const t = (choroplethYear - 1990) / 34;

            if (activeMetric === 'SP.POP.TOTL') {
              val = Math.round(val2024 * Math.pow(1 - 0.0245, yearDiff) * 100) / 100;
            } else if (activeMetric === 'NY.GDP.MKTP.CD' || activeMetric === 'NY.GDP.PCAP.CD') {
              const gdpScale = 0.22 + 0.78 * Math.pow(t, 1.4);
              val = Math.round(val2024 * gdpScale * 10) / 10;
            } else if (activeMetric === 'EG.ELC.ACCS.ZS') {
              const elecScale = 0.35 + 0.65 * t;
              val = Math.round(Math.max(2, val2024 * elecScale) * 10) / 10;
            } else if (activeMetric === 'IT.NET.USER.ZS') {
              const netScale = Math.max(0, (choroplethYear - 1995) / 29);
              val = Math.round(val2024 * Math.pow(netScale, 2.8) * 10) / 10;
            } else if (activeMetric === 'SP.DYN.LE00.IN') {
              const leDelta = (1 - t) * 8.5;
              val = Math.round((val2024 - leDelta) * 10) / 10;
            } else if (activeMetric === 'UNDP.HDI.INDEX') {
              val = Math.round(Math.max(0.2, val2024 - (1 - t) * 0.14) * 1000) / 1000;
            } else if (activeMetric === 'AG.LND.FRST.ZS') {
              val = Math.round(Math.min(95, val2024 * (1 + (1 - t) * 0.18)) * 10) / 10;
            } else {
              val = Math.round(val2024 * (0.6 + 0.4 * t) * 10) / 10;
            }
          }
        }
      }

      if (val !== null && !isNaN(val)) {
        values[id] = val;
        if (isModeled) modeledIds.add(id);
        if (val < min) min = val;
        if (val > max) max = val;
        sum += val;
        count++;
      }
    }

    if (min === Infinity) min = 0;
    if (max === -Infinity) max = 100;
    const mean = count > 0 ? sum / count : 0;

    return {
      metricValues: values,
      minVal: min,
      maxVal: max,
      continentalMean: mean,
      modeledEntityIds: modeledIds,
      totalMappedCount: count,
    };
  }, [activeMetric, choroplethYear, svgMapLoaded, akpDatasetsLoaded, extendedCatalogLoaded, obsRevision]);

  const getCountryFill = useCallback(
    (country: { id: string; unRegion: AfricanRegion; originalColor?: string }, isSelected: boolean, isHovered: boolean): string => {
      if (isSelected) {
        return '#10b981';
      }

      if (mapMode === 'choropleth') {
        const val = metricValues[country.id];
        if (val === undefined || isNaN(val)) {
          return '#cbd5e1';
        }
        const norm = Math.max(0, Math.min(1, (val - minVal) / (maxVal - minVal || 1)));
        if (isHovered) {
          return '#0284c7';
        }
        const metricColorResult = getMetricChoroplethColor(
          activeMetric,
          norm,
          Boolean(currentMetricDef.reverseScale)
        );
        return metricColorResult.color;
      }

      if (mapMode === 'bivariate') {
        const coord = bivariateData.countryCoords[country.id];
        if (!coord) return '#cbd5e1';

        const activeBivCell = hoveredBivariateCell || lockedBivariateCell;
        if (activeBivCell) {
          if (coord.x === activeBivCell.x && coord.y === activeBivCell.y) {
            return '#f59e0b';
          }
          return '#d1d5db';
        }

        if (isHovered) {
          return '#f59e0b';
        }

        return BIVARIATE_MATRIX_COLORS[coord.y]?.[coord.x] || '#a5add3';
      }

      if (mapMode === 'un_geoscheme' || (cartographySource === 'schematic' && mapMode !== 'authentic_palette')) {
        const regionData = UN_GEOSCHEME_REGIONS[country.unRegion];
        const baseColor = regionData ? regionData.palette.primary : '#10b981';
        if (activeRegionHover && country.unRegion === activeRegionHover) {
          return regionData?.palette?.light || '#34d399';
        }
        if (isHovered) {
          return regionData ? regionData.palette.light : '#6ee7b7';
        }
        return baseColor;
      }

      if (mapMode === 'antique_parchment') {
        const canonicalColor = getCanonicalCountryColor(country.id);
        if (isHovered || isSelected) return '#b45309';
        return canonicalColor || '#EFE4CD';
      }

      const canonicalColor = getCanonicalCountryColor(country.id);
      return canonicalColor || AFRICA_FINAL_MAP[country.id]?.originalColor || country.originalColor || '#0a9bc3';
    },
    [
      mapMode,
      metricValues,
      minVal,
      maxVal,
      activeMetric,
      currentMetricDef,
      bivariateData,
      hoveredBivariateCell,
      lockedBivariateCell,
      cartographySource,
      activeRegionHover,
    ]
  );

  return {
    activeBivariateMeta,
    bivariateData,
    currentMetricDef,
    metricValues,
    minVal,
    maxVal,
    continentalMean,
    modeledEntityIds,
    totalMappedCount,
    getCountryFill,
  };
}

export default useAfricaMapAnalytics;
