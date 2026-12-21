import React, { useMemo, useState } from 'react';
import { m, AnimatePresence } from 'motion/react';
import {
  Grid,
  Sparkles,
  ArrowRight,
  ArrowUp,
  ArrowLeftRight,
  Sliders,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Download
} from 'lucide-react';
import { AtlasSelect } from './common/AtlasSelect';
import { ChartAccessibleTable } from './common/ChartAccessibleTable';
import { downloadFile } from '../utils/exportUtils';
import { navigateToAtlasRoute } from '../utils/urlRouting';
import { useLocaleNamespace } from '../i18n/LanguageContext';

import {
  BivariatePreset,
  BivariateIndicatorOption,
  BIVARIATE_INDICATORS,
  BIVARIATE_PRESETS,
  BIVARIATE_MATRIX_COLORS,
  BivariateThresholds,
  BivariateCutoffs,
  BivariateCountryRow,
  formatBivariateValue
} from '../data/bivariateConstants';

export {
  type BivariatePreset,
  type BivariateIndicatorOption,
  BIVARIATE_INDICATORS,
  BIVARIATE_PRESETS,
  BIVARIATE_MATRIX_COLORS,
  type BivariateThresholds,
  type BivariateCutoffs,
  type BivariateCountryRow,
  formatBivariateValue
};

interface BivariateMapTrayProps {
  activePresetId: string;
  onSelectPreset: (presetId: string) => void;
  customVarX?: string | null;
  customVarY?: string | null;
  onCustomAxesChange?: (varX: string, varY: string) => void;
  hoveredCell: { x: number; y: number } | null;
  onHoverCell: (cell: { x: number; y: number } | null) => void;
  lockedCell?: { x: number; y: number } | null;
  onSelectCell?: (cell: { x: number; y: number } | null) => void;
  cellCounts: number[][];
  thresholds?: BivariateThresholds;
  onThresholdsChange?: (thresholds: BivariateThresholds) => void;
  cutoffs?: BivariateCutoffs;
  pearsonR?: number | null;
  sampleSize?: number;
  countryRows?: BivariateCountryRow[];
  onOpenAnalyticsCorrelation?: (varX: string, varY: string) => void;
}

export const BivariateMapTray: React.FC<BivariateMapTrayProps> = ({
  activePresetId,
  onSelectPreset,
  customVarX = null,
  customVarY = null,
  onCustomAxesChange,
  hoveredCell,
  onHoverCell,
  lockedCell = null,
  onSelectCell,
  cellCounts,
  thresholds = { pX1: 33, pX2: 66, pY1: 33, pY2: 66 },
  onThresholdsChange,
  cutoffs,
  pearsonR = null,
  sampleSize = 0,
  countryRows = [],
  onOpenAnalyticsCorrelation,
}) => {
  const [showBracketControls, setShowBracketControls] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const e = useLocaleNamespace('editorial');

  const tierLabel = (val: number) => (val === 0 ? e('biv.low') : val === 1 ? e('biv.mid') : e('biv.high'));

  const activePreset = BIVARIATE_PRESETS.find(p => p.id === activePresetId) || BIVARIATE_PRESETS[0];
  const isCustomPair = Boolean(customVarX && customVarY && (customVarX !== activePreset.varX || customVarY !== activePreset.varY));

  const resolvedX = useMemo(() => {
    const id = customVarX || activePreset.varX;
    const found = BIVARIATE_INDICATORS.find(ind => ind.id === id);
    return found || {
      id,
      label: activePreset.labelX,
      shortLabel: activePreset.labelX,
      unit: activePreset.unitX,
      pillar: 'Cross-Pillar'
    };
  }, [customVarX, activePreset]);

  const resolvedY = useMemo(() => {
    const id = customVarY || activePreset.varY;
    const found = BIVARIATE_INDICATORS.find(ind => ind.id === id);
    return found || {
      id,
      label: activePreset.labelY,
      shortLabel: activePreset.labelY,
      unit: activePreset.unitY,
      pillar: 'Cross-Pillar'
    };
  }, [customVarY, activePreset]);

  const indicatorSelectOptions = useMemo(() => {
    return BIVARIATE_INDICATORS.map(ind => ({
      value: ind.id,
      label: `${ind.label} (${ind.unit})`,
      group: ind.pillar
    }));
  }, []);

  const handleUpdateThreshold = (key: keyof BivariateThresholds, value: number) => {
    if (!onThresholdsChange) return;
    const next = { ...thresholds, [key]: value };
    // Maintain minimum 5% gap between brackets
    if (key === 'pX1' && next.pX1 >= next.pX2) {
      next.pX2 = Math.min(95, next.pX1 + 5);
    } else if (key === 'pX2' && next.pX2 <= next.pX1) {
      next.pX1 = Math.max(5, next.pX2 - 5);
    } else if (key === 'pY1' && next.pY1 >= next.pY2) {
      next.pY2 = Math.min(95, next.pY1 + 5);
    } else if (key === 'pY2' && next.pY2 <= next.pY1) {
      next.pY1 = Math.max(5, next.pY2 - 5);
    }
    onThresholdsChange(next);
  };

  const applyPresetBracket = (p1: number, p2: number) => {
    if (!onThresholdsChange) return;
    onThresholdsChange({
      pX1: p1,
      pX2: p2,
      pY1: p1,
      pY2: p2
    });
    setStatusMessage(e('biv.applied_brackets', { p1, p2 }));
  };

  const handleSwapAxes = () => {
    if (!onCustomAxesChange) return;
    onCustomAxesChange(resolvedY.id, resolvedX.id);
    setStatusMessage(e('biv.swapped_status', { x: resolvedY.label, y: resolvedX.label }));
  };

  const filteredTableRows = useMemo(() => {
    const activeCell = lockedCell || hoveredCell;
    const base = activeCell
      ? countryRows.filter(r => r.x === activeCell.x && r.y === activeCell.y)
      : countryRows;
    return base.map(r => {
      const xTier = tierLabel(r.x);
      const yTier = tierLabel(r.y);
      return [
        r.name,
        r.region,
        formatBivariateValue(r.valX, resolvedX.unit),
        formatBivariateValue(r.valY, resolvedY.unit),
        e('biv.tier_xy', { xTier, yTier })
      ];
    });
  }, [countryRows, lockedCell, hoveredCell, resolvedX.unit, resolvedY.unit, e]);

  const handleDownloadCsv = () => {
    if (countryRows.length === 0) return;
    const activeCell = lockedCell;
    const rowsToExport = activeCell
      ? countryRows.filter(r => r.x === activeCell.x && r.y === activeCell.y)
      : countryRows;
    const escapeCell = (val: string | number) => {
      const str = String(val);
      return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
    };
    const header = [
      'ISO3',
      e('biv.col_nation'),
      e('biv.col_region'),
      `${resolvedX.label} (${resolvedX.unit})`,
      `${resolvedY.label} (${resolvedY.unit})`,
      'X Tier',
      'Y Tier'
    ];
    const lines = [
      header.map(escapeCell).join(','),
      ...rowsToExport.map(r => {
        const xTier = r.x === 0 ? 'Low' : r.x === 1 ? 'Mid' : 'High';
        const yTier = r.y === 0 ? 'Low' : r.y === 1 ? 'Mid' : 'High';
        return [r.id, r.name, r.region, r.valX, r.valY, xTier, yTier].map(escapeCell).join(',');
      })
    ];
    downloadFile(`afriata-bivariate-${resolvedX.id}-vs-${resolvedY.id}.csv`, lines.join('\n'), 'text/csv;charset=utf-8;');
    setStatusMessage(e('biv.exported_csv', { count: rowsToExport.length }));
  };

  const correlationSummary = useMemo(() => {
    if (pearsonR === null || isNaN(pearsonR)) return null;
    const absR = Math.abs(pearsonR);
    if (absR < 0.2) return e('biv.corr_weak');
    if (pearsonR >= 0.5) return e('biv.corr_strong_pos');
    if (pearsonR >= 0.2) return e('biv.corr_mod_pos');
    if (pearsonR <= -0.5) return e('biv.corr_strong_inv');
    return e('biv.corr_mod_inv');
  }, [pearsonR, e]);

  return (
    <m.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.2 }}
      className="border-b border-purple-500/20 bg-purple-50/80 dark:bg-purple-950/35 px-3 sm:px-4 py-2.5"
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Preset & Custom Pair Selection */}
        <div className="space-y-2 min-w-0 flex-1">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            <span className="text-3xs font-bold uppercase tracking-wider text-purple-800 dark:text-purple-300 shrink-0 mr-1 flex items-center gap-1">
              <Grid className="w-3 h-3 text-purple-600 dark:text-purple-400" aria-hidden="true" />
              {e('biv.pair_label')}
            </span>
            {BIVARIATE_PRESETS.map(preset => {
              const isSelected = !isCustomPair && preset.id === activePreset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    onSelectPreset(preset.id);
                    setStatusMessage(e('biv.preset_selected', { name: preset.name }));
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                    isSelected
                      ? 'bg-purple-600 text-white shadow-xs font-bold ring-2 ring-purple-500/30'
                      : 'bg-white dark:bg-zinc-900/90 text-zinc-700 dark:text-zinc-300 hover:bg-purple-50 dark:hover:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-800'
                  }`}
                >
                  <span>{preset.name}</span>
                </button>
              );
            })}
          </div>

          {/* Custom Cross-Pillar Axis Selectors */}
          {onCustomAxesChange && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-3xs font-mono font-bold uppercase tracking-wider text-purple-800 dark:text-purple-300 shrink-0">
                  X:
                </span>
                <AtlasSelect
                  value={resolvedX.id}
                  onChange={(ev) => {
                    onCustomAxesChange(ev.target.value, resolvedY.id);
                    setStatusMessage(e('biv.updated_x_status', { id: ev.target.value }));
                  }}
                  options={indicatorSelectOptions}
                  size="xs"
                  accent="indigo"
                  aria-label={e('biv.select_x_aria')}
                  className="max-w-[205px]"
                />
              </div>

              <button
                type="button"
                onClick={handleSwapAxes}
                title={e('biv.swap_title')}
                aria-label={e('biv.swap_title')}
                className="p-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-purple-600 dark:hover:text-purple-300 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-3xs font-mono font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300 shrink-0">
                  Y:
                </span>
                <AtlasSelect
                  value={resolvedY.id}
                  onChange={(ev) => {
                    onCustomAxesChange(resolvedX.id, ev.target.value);
                    setStatusMessage(e('biv.updated_y_status', { id: ev.target.value }));
                  }}
                  options={indicatorSelectOptions}
                  size="xs"
                  accent="emerald"
                  aria-label={e('biv.select_y_aria')}
                  className="max-w-[205px]"
                />
              </div>
            </div>
          )}

          {/* Description, Live Pearson r, Brackets & CSV Export */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <p className="text-2xs text-purple-950/80 dark:text-purple-200/85 flex items-center gap-1.5 font-medium">
              <Sparkles className="w-3 h-3 text-purple-600 dark:text-purple-400 shrink-0" aria-hidden="true" />
              <span>
                {isCustomPair
                  ? e('biv.plotted_against', { xLabel: resolvedX.label, xPillar: resolvedX.pillar, yLabel: resolvedY.label, yPillar: resolvedY.pillar })
                  : activePreset.desc}
              </span>
            </p>

            {pearsonR !== null && !isNaN(pearsonR) && (
              <span className="text-2xs font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
                r = {pearsonR >= 0 ? '+' : ''}{pearsonR.toFixed(2)} · n = {sampleSize} · {correlationSummary}
              </span>
            )}

            {onThresholdsChange && (
              <button
                type="button"
                aria-expanded={showBracketControls}
                onClick={() => setShowBracketControls(!showBracketControls)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-3xs font-mono font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                  showBracketControls || thresholds.pX1 !== 33 || thresholds.pX2 !== 66 || thresholds.pY1 !== 33 || thresholds.pY2 !== 66
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800 hover:bg-purple-200'
                }`}
              >
                <Sliders className="w-2.5 h-2.5" aria-hidden="true" />
                <span>{e('biv.brackets_btn', { p1: thresholds.pX1, p2: thresholds.pX2 })}</span>
                {showBracketControls ? <ChevronUp className="w-2.5 h-2.5" aria-hidden="true" /> : <ChevronDown className="w-2.5 h-2.5" aria-hidden="true" />}
              </button>
            )}

            {countryRows.length > 0 && (
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-3xs font-mono font-semibold bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 hover:border-purple-400 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
              >
                <Download className="w-2.5 h-2.5" aria-hidden="true" />
                <span>{e('biv.export_csv')}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (onOpenAnalyticsCorrelation) {
                  onOpenAnalyticsCorrelation(resolvedX.id, resolvedY.id);
                } else {
                  navigateToAtlasRoute(
                    `analytics?tab=correlation&x=${encodeURIComponent(resolvedX.id)}&y=${encodeURIComponent(resolvedY.id)}`
                  );
                }
              }}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-3xs font-mono font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              title={e('biv.correlate_title')}
            >
              <span>{e('biv.correlate_analytics')}</span>
            </button>
          </div>
        </div>

        {/* 2D 3x3 Bivariate Matrix Visual Legend */}
        <div className="flex items-center gap-3 shrink-0 self-end md:self-auto bg-white/95 dark:bg-zinc-900/95 p-2 rounded-2xl border border-purple-200 dark:border-purple-900/60 shadow-xs">
          {/* Y Axis Label */}
          <div className="flex flex-col items-center justify-between h-16 text-4xs font-bold text-zinc-500 font-mono">
            <span className="flex items-center text-purple-700 dark:text-purple-300">
              <ArrowUp className="w-2.5 h-2.5" aria-hidden="true" /> {e('biv.high')}
            </span>
            <span className="text-[8px] transform -rotate-90 origin-center whitespace-nowrap uppercase tracking-wider text-zinc-500 dark:text-zinc-400 max-w-[44px] truncate">
              {resolvedY.shortLabel}
            </span>
            <span className="text-zinc-500 dark:text-zinc-400">{e('biv.low')}</span>
          </div>

          {/* 3x3 Grid of Tiles */}
          <div className="flex flex-col">
            <div className="grid grid-cols-3 gap-1" role="group" aria-label={e('biv.matrix_aria')}>
              {[2, 1, 0].map(y => (
                <React.Fragment key={y}>
                  {[0, 1, 2].map(x => {
                    const color = BIVARIATE_MATRIX_COLORS[y][x];
                    const isHovered = hoveredCell?.x === x && hoveredCell?.y === y;
                    const isLocked = lockedCell?.x === x && lockedCell?.y === y;
                    const count = cellCounts?.[y]?.[x] ?? 0;
                    const xLabel = tierLabel(x);
                    const yLabel = tierLabel(y);

                    return (
                      <button
                        key={`${y}-${x}`}
                        type="button"
                        aria-pressed={isLocked}
                        aria-label={e('biv.cell_aria', { yTier: yLabel, yLabel: resolvedY.label, xTier: xLabel, xLabel: resolvedX.label, count })}
                        onClick={() => {
                          if (onSelectCell) {
                            const nextCell = isLocked ? null : { x, y };
                            onSelectCell(nextCell);
                            setStatusMessage(
                              nextCell
                                ? e('biv.filtered_quadrant', { yTier: yLabel, yLabel: resolvedY.label, xTier: xLabel, xLabel: resolvedX.label, count })
                                : e('biv.cleared_filter')
                            );
                          }
                        }}
                        onMouseEnter={() => onHoverCell({ x, y })}
                        onMouseLeave={() => onHoverCell(null)}
                        title={e('biv.cell_title', { yTier: yLabel, yLabel: resolvedY.label, xTier: xLabel, xLabel: resolvedX.label, count, action: isLocked ? e('biv.click_clear') : e('biv.click_lock') })}
                        className={`w-6 h-6 rounded-md transition-all cursor-pointer relative overflow-hidden flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                          isLocked
                            ? 'ring-2 ring-amber-500 scale-115 z-20 shadow-lg'
                            : isHovered
                            ? 'ring-2 ring-purple-600 scale-110 z-10 shadow-md'
                            : 'hover:scale-105'
                        }`}
                      >
                        <svg viewBox="0 0 24 24" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
                          <rect x="0" y="0" width="24" height="24" rx="6" fill={color} />
                        </svg>
                        <span className={`relative z-10 text-4xs font-mono font-bold tabular-nums ${y >= 1 && x >= 1 ? 'text-white' : 'text-zinc-900'}`}>
                          {count}
                        </span>
                        {isLocked && (
                          <span className="relative z-10 absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-500 border border-white" />
                        )}
                      </button>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>

            {/* X Axis Label */}
            <div className="flex items-center justify-between text-4xs font-bold text-zinc-500 font-mono pt-1">
              <span className="text-zinc-500 dark:text-zinc-400">{e('biv.low')}</span>
              <span className="text-[8px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-0.5 max-w-[72px] truncate">
                {resolvedX.shortLabel} <ArrowRight className="w-2.5 h-2.5 text-purple-700 dark:text-purple-300 shrink-0" aria-hidden="true" />
              </span>
              <span className="text-purple-700 dark:text-purple-300">{e('biv.high')}</span>
            </div>
          </div>

          {/* Quick info note */}
          <div className="hidden lg:flex flex-col text-3xs text-zinc-600 dark:text-zinc-400 pl-2 border-l border-zinc-200 dark:border-zinc-800 max-w-[140px] leading-tight">
            <span className="font-bold text-zinc-800 dark:text-zinc-200">{e('biv.interactive_3x3')}</span>
            <span className="text-4xs">{e('biv.interactive_hint')}</span>
          </div>
        </div>
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {statusMessage}
      </div>

      {/* Interactive Custom Range Brackets & Accessible Table */}
      <AnimatePresence>
        {showBracketControls && onThresholdsChange && (
          <m.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            className="mt-3 pt-3 border-t border-purple-200 dark:border-purple-900/60 max-w-7xl mx-auto"
          >
            <div className="bg-white/95 dark:bg-zinc-900/95 p-3 rounded-2xl border border-purple-200/80 dark:border-purple-800/60 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-100 dark:border-purple-900/40 pb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold font-mono text-purple-900 dark:text-purple-200 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" aria-hidden="true" />
                    {e('biv.custom_brackets')}
                  </span>
                  <span className="text-3xs text-zinc-500 font-sans hidden sm:inline">
                    {e('biv.tune_hint')}
                  </span>
                </div>

                {/* Preset Bracket Selectors */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-3xs font-mono text-zinc-500 mr-1">{e('biv.presets_label')}</span>
                  {[
                    { p1: 33, p2: 66, label: e('biv.preset_terciles') },
                    { p1: 25, p2: 75, label: e('biv.preset_quartiles') },
                    { p1: 20, p2: 80, label: e('biv.preset_pareto') },
                    { p1: 10, p2: 90, label: e('biv.preset_outliers') }
                  ].map(item => {
                    const active = thresholds.pX1 === item.p1 && thresholds.pX2 === item.p2 && thresholds.pY1 === item.p1 && thresholds.pY2 === item.p2;
                    return (
                      <button
                        key={item.p1}
                        type="button"
                        aria-pressed={active}
                        onClick={() => applyPresetBracket(item.p1, item.p2)}
                        className={`px-2 py-0.5 rounded text-3xs font-mono font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                          active
                            ? 'bg-purple-600 text-white font-bold'
                            : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-purple-100 text-zinc-700 dark:text-zinc-300'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => applyPresetBracket(33, 66)}
                    title={e('biv.reset_title')}
                    aria-label={e('biv.reset_aria')}
                    className="p-1 rounded text-zinc-500 hover:text-purple-600 transition-colors cursor-pointer ml-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Sliders Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                {/* X-Axis Threshold Sliders & Visual Dual-Bracket Track */}
                <div className="space-y-2.5 p-3 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/30">
                  <div className="flex items-center justify-between text-2xs font-bold text-purple-950 dark:text-purple-200 gap-2">
                    <span className="truncate">
                      {e('biv.x_axis')} {resolvedX.label} <span className="text-3xs text-zinc-500 font-normal">({resolvedX.unit})</span>
                    </span>
                    <span className="text-3xs font-bold font-mono tabular-nums text-purple-800 dark:text-purple-300 shrink-0">
                      T1 {thresholds.pX1}% · T2 {thresholds.pX2}%
                    </span>
                  </div>

                  {/* Continuous Visual Range Track Bar with Color Zones */}
                  <div className="space-y-1">
                    <div className="relative h-4 w-full rounded-md overflow-hidden border border-purple-200/80 dark:border-purple-800/80 shadow-2xs">
                      <svg viewBox="0 0 100 16" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
                        <rect x="0" y="0" width={thresholds.pX1} height="16" className="fill-slate-200 dark:fill-zinc-700" />
                        <rect x={thresholds.pX1} y="0" width={Math.max(0, thresholds.pX2 - thresholds.pX1)} height="16" className="fill-purple-200 dark:fill-purple-800/60" />
                        <rect x={thresholds.pX2} y="0" width={Math.max(0, 100 - thresholds.pX2)} height="16" className="fill-purple-500 dark:fill-purple-600" />
                      </svg>
                      <div className="relative z-10 h-full grid grid-cols-3 text-4xs font-bold px-1.5 items-center">
                        <span className="text-zinc-800 dark:text-zinc-200 truncate">{e('biv.low')} ({thresholds.pX1}%)</span>
                        <span className="text-purple-950 dark:text-purple-100 text-center truncate">{e('biv.mid')}</span>
                        <span className="text-white text-right truncate">{e('biv.high')} ({100 - thresholds.pX2}%)</span>
                      </div>
                    </div>
                  </div>

                  {/* Dual Precision Range Inputs */}
                  <div className="space-y-1.5 pt-1">
                    <label className="flex items-center gap-2">
                      <span className="text-3xs text-zinc-600 dark:text-zinc-400 w-28 shrink-0 font-medium">{e('biv.bracket1')}</span>
                      <input
                        type="range"
                        min="5"
                        max="60"
                        step="1"
                        aria-label={e('biv.x_b1_aria', { label: resolvedX.label })}
                        value={thresholds.pX1}
                        onChange={(ev) => handleUpdateThreshold('pX1', Number(ev.target.value))}
                        className="w-full accent-purple-600 cursor-pointer h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg"
                      />
                      <span className="text-3xs font-bold w-12 text-right tabular-nums">{thresholds.pX1}%</span>
                    </label>

                    <label className="flex items-center gap-2">
                      <span className="text-3xs text-zinc-600 dark:text-zinc-400 w-28 shrink-0 font-medium">{e('biv.bracket2')}</span>
                      <input
                        type="range"
                        min="40"
                        max="95"
                        step="1"
                        aria-label={e('biv.x_b2_aria', { label: resolvedX.label })}
                        value={thresholds.pX2}
                        onChange={(ev) => handleUpdateThreshold('pX2', Number(ev.target.value))}
                        className="w-full accent-purple-600 cursor-pointer h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg"
                      />
                      <span className="text-3xs font-bold w-12 text-right tabular-nums">{thresholds.pX2}%</span>
                    </label>
                  </div>

                  {cutoffs && (
                    <div className="pt-2 border-t border-purple-200/50 dark:border-purple-900/30 flex items-center justify-between text-3xs text-zinc-600 dark:text-zinc-400 tabular-nums">
                      <span>{e('biv.low')}: &lt; {formatBivariateValue(cutoffs.x1, resolvedX.unit)}</span>
                      <span>{e('biv.mid')}: {formatBivariateValue(cutoffs.x1, resolvedX.unit)}–{formatBivariateValue(cutoffs.x2, resolvedX.unit)}</span>
                      <span>{e('biv.high')}: &gt; {formatBivariateValue(cutoffs.x2, resolvedX.unit)}</span>
                    </div>
                  )}
                </div>

                {/* Y-Axis Threshold Sliders & Visual Dual-Bracket Track */}
                <div className="space-y-2.5 p-3 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/30">
                  <div className="flex items-center justify-between text-2xs font-bold text-purple-950 dark:text-purple-200 gap-2">
                    <span className="truncate">
                      {e('biv.y_axis')} {resolvedY.label} <span className="text-3xs text-zinc-500 font-normal">({resolvedY.unit})</span>
                    </span>
                    <span className="text-3xs font-bold font-mono tabular-nums text-teal-800 dark:text-teal-300 shrink-0">
                      T1 {thresholds.pY1}% · T2 {thresholds.pY2}%
                    </span>
                  </div>

                  {/* Continuous Visual Range Track Bar with Color Zones */}
                  <div className="space-y-1">
                    <div className="relative h-4 w-full rounded-md overflow-hidden border border-purple-200/80 dark:border-purple-800/80 shadow-2xs">
                      <svg viewBox="0 0 100 16" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
                        <rect x="0" y="0" width={thresholds.pY1} height="16" className="fill-slate-200 dark:fill-zinc-700" />
                        <rect x={thresholds.pY1} y="0" width={Math.max(0, thresholds.pY2 - thresholds.pY1)} height="16" className="fill-teal-200 dark:fill-teal-800/60" />
                        <rect x={thresholds.pY2} y="0" width={Math.max(0, 100 - thresholds.pY2)} height="16" className="fill-teal-600 dark:fill-teal-500" />
                      </svg>
                      <div className="relative z-10 h-full grid grid-cols-3 text-4xs font-bold px-1.5 items-center">
                        <span className="text-zinc-800 dark:text-zinc-200 truncate">{e('biv.low')} ({thresholds.pY1}%)</span>
                        <span className="text-teal-950 dark:text-teal-100 text-center truncate">{e('biv.mid')}</span>
                        <span className="text-white text-right truncate">{e('biv.high')} ({100 - thresholds.pY2}%)</span>
                      </div>
                    </div>
                  </div>

                  {/* Dual Precision Range Inputs */}
                  <div className="space-y-1.5 pt-1">
                    <label className="flex items-center gap-2">
                      <span className="text-3xs text-zinc-600 dark:text-zinc-400 w-28 shrink-0 font-medium">{e('biv.bracket1')}</span>
                      <input
                        type="range"
                        min="5"
                        max="60"
                        step="1"
                        aria-label={e('biv.y_b1_aria', { label: resolvedY.label })}
                        value={thresholds.pY1}
                        onChange={(ev) => handleUpdateThreshold('pY1', Number(ev.target.value))}
                        className="w-full accent-teal-600 cursor-pointer h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg"
                      />
                      <span className="text-3xs font-bold w-12 text-right tabular-nums">{thresholds.pY1}%</span>
                    </label>

                    <label className="flex items-center gap-2">
                      <span className="text-3xs text-zinc-600 dark:text-zinc-400 w-28 shrink-0 font-medium">{e('biv.bracket2')}</span>
                      <input
                        type="range"
                        min="40"
                        max="95"
                        step="1"
                        aria-label={e('biv.y_b2_aria', { label: resolvedY.label })}
                        value={thresholds.pY2}
                        onChange={(ev) => handleUpdateThreshold('pY2', Number(ev.target.value))}
                        className="w-full accent-teal-600 cursor-pointer h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg"
                      />
                      <span className="text-3xs font-bold w-12 text-right tabular-nums">{thresholds.pY2}%</span>
                    </label>
                  </div>

                  {cutoffs && (
                    <div className="pt-2 border-t border-purple-200/50 dark:border-purple-900/30 flex items-center justify-between text-3xs text-zinc-600 dark:text-zinc-400 tabular-nums">
                      <span>{e('biv.low')}: &lt; {formatBivariateValue(cutoffs.y1, resolvedY.unit)}</span>
                      <span>{e('biv.mid')}: {formatBivariateValue(cutoffs.y1, resolvedY.unit)}–{formatBivariateValue(cutoffs.y2, resolvedY.unit)}</span>
                      <span>{e('biv.high')}: &gt; {formatBivariateValue(cutoffs.y2, resolvedY.unit)}</span>
                    </div>
                  )}
                </div>
              </div>

              {filteredTableRows.length > 0 && (
                <ChartAccessibleTable
                  caption={e('biv.table_caption', { xLabel: resolvedX.label, yLabel: resolvedY.label })}
                  summaryLabel={lockedCell || hoveredCell ? e('biv.table_sum_sel') : e('biv.table_sum_all')}
                  headers={[e('biv.col_nation'), e('biv.col_region'), `${resolvedX.shortLabel} (${resolvedX.unit})`, `${resolvedY.shortLabel} (${resolvedY.unit})`, e('biv.col_quadrant')]}
                  rows={filteredTableRows}
                />
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </m.div>
  );
};

export default BivariateMapTray;
