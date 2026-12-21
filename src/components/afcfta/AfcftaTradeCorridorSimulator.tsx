import React, { useState, useMemo, useEffect } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { 
  SPRING_TACTILE, 
  SPRING_SNAPPY, 
  SlidingPill, 
  StaggerGrid, 
  StaggerGridItem, 
  usePrefersReducedMotion, 
  TACTILE_CARD_INTERACTIONS, 
  TACTILE_BUTTON_INTERACTIONS 
} from '../../utils/motion';
import { AtlasSelect } from '../common/AtlasSelect';
import { AtlasTabList } from '../common/AtlasTabList';
import { ChartAccessibleTable } from '../common/ChartAccessibleTable';
import { downloadFile, escapeCsvCell } from '../../utils/exportUtils';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard';
import { useTOr } from '../../i18n/LanguageContext';
import { 
  TrendingUp, 
  Truck, 
  ShieldCheck, 
  DollarSign, 
  Sparkles, 
  FileText, 
  Layers, 
  Download, 
  Check, 
  Sliders, 
  Compass, 
} from 'lucide-react';
import { AfcftaLogisticsTab, AfcftaModalitiesTab } from './AfcftaLogisticsAndModalitiesTabs';
import { 
  AFCFTA_CORRIDOR_PRESETS, 
  AFCFTA_COMMODITIES, 
  TradeCorridorPreset, 
  HsCommodity, 
  runAfcftaSimulation, 
  SimulationResult,
  useAfcftaSimulatorDataLoaded
} from '../../data/afcftaSimulatorData';
import { AfricanRegion } from '../../data/types';

interface AfcftaTradeCorridorSimulatorProps {
  initialRegion?: AfricanRegion;
  initialCorridorId?: string;
  onSelectCountry?: (countryId: string) => void;
  onClose?: () => void;
  isModal?: boolean;
}

export const AfcftaTradeCorridorSimulator: React.FC<AfcftaTradeCorridorSimulatorProps> = ({
  initialRegion,
  initialCorridorId,
  onSelectCountry,
  onClose,
  isModal = false
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const simulatorDataLoaded = useAfcftaSimulatorDataLoaded();
  const tOr = useTOr();

  // Perspective Tab Switcher: Tariff & Financial Simulation vs Logistics & Topography vs Rules of Origin
  const [activeSimulatorTab, setActiveSimulatorTab] = useState<'simulation' | 'logistics' | 'modalities'>('simulation');

  // 1. Selected Corridor
  const defaultCorridor = useMemo(() => {
    if (initialCorridorId) {
      const match = AFCFTA_CORRIDOR_PRESETS.find(c => c.id === initialCorridorId);
      if (match) return match;
    }
    if (initialRegion) {
      const matchRegion = AFCFTA_CORRIDOR_PRESETS.find(c => c.region === initialRegion);
      if (matchRegion) return matchRegion;
    }
    return AFCFTA_CORRIDOR_PRESETS[0] ?? null;
  }, [initialCorridorId, initialRegion, simulatorDataLoaded]);

  const [selectedCorridor, setSelectedCorridor] = useState<TradeCorridorPreset | null>(defaultCorridor);

  // 2. Selected Commodity
  const [selectedCommodity, setSelectedCommodity] = useState<HsCommodity | null>(() => AFCFTA_COMMODITIES[0] ?? null);

  // 3. Shipment Inputs
  const [consignmentValue, setConsignmentValue] = useState<number>(() => AFCFTA_COMMODITIES[0]?.typicalContainerValueUSD ?? 120000);
  const [containerCount, setContainerCount] = useState<number>(2);

  useEffect(() => {
    if (!selectedCorridor && defaultCorridor) {
      setSelectedCorridor(defaultCorridor);
    }
    if (!selectedCommodity && AFCFTA_COMMODITIES.length > 0) {
      setSelectedCommodity(AFCFTA_COMMODITIES[0]);
      setConsignmentValue(AFCFTA_COMMODITIES[0].typicalContainerValueUSD);
    }
  }, [simulatorDataLoaded, defaultCorridor, selectedCorridor, selectedCommodity]);

  // 4. Policy Regime & Fast-Track Toggles
  const [regime, setRegime] = useState<'mfn' | 'rec' | 'afcfta_cat_a' | 'afcfta_cat_b'>('afcfta_cat_a');
  const [usePapss, setUsePapss] = useState<boolean>(true);
  const [useSingleWindow, setUseSingleWindow] = useState<boolean>(true);
  const [useGreenLane, setUseGreenLane] = useState<boolean>(true);
  const [localContentPct, setLocalContentPct] = useState<number>(45);

  // 5. Export state
  const { copied: copiedDossier, copyToClipboard } = useCopyToClipboard({ resetMs: 2500 });
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Synchronize typical consignment value when commodity changes
  const handleSelectCommodity = (hs: HsCommodity) => {
    setSelectedCommodity(hs);
    setConsignmentValue(hs.typicalContainerValueUSD);
    setLocalContentPct(Math.max(hs.minLocalContentPct + 5, 45));
  };

  // Run calculation
  const simulation: SimulationResult | null = useMemo(() => {
    if (!selectedCorridor || !selectedCommodity) return null;
    return runAfcftaSimulation({
      corridor: selectedCorridor,
      commodity: selectedCommodity,
      consignmentValueUSD: consignmentValue * containerCount,
      containerCount,
      regime,
      usePapss,
      useSingleWindow,
      useGreenLane,
      localContentPct
    });
  }, [selectedCorridor, selectedCommodity, consignmentValue, containerCount, regime, usePapss, useSingleWindow, useGreenLane, localContentPct]);

  const regimeComparisonRows = useMemo(() => {
    if (!selectedCorridor || !selectedCommodity) return [];
    const regimes: Array<{ id: 'mfn' | 'rec' | 'afcfta_cat_a' | 'afcfta_cat_b'; label: string }> = [
      { id: 'mfn', label: 'Pre-AfCFTA MFN' },
      { id: 'rec', label: 'REC Protocol' },
      { id: 'afcfta_cat_a', label: 'AfCFTA Category A' },
      { id: 'afcfta_cat_b', label: 'AfCFTA Sensitive Cat B' },
    ];
    return regimes.map((r) => {
      const sim = runAfcftaSimulation({
        corridor: selectedCorridor,
        commodity: selectedCommodity,
        consignmentValueUSD: consignmentValue * containerCount,
        containerCount,
        regime: r.id,
        usePapss,
        useSingleWindow,
        useGreenLane,
        localContentPct,
      });
      return [
        r.label,
        `${sim.simulatedDutyPct.toFixed(1)}%`,
        `$${sim.simulatedDutyUSD.toLocaleString()}`,
        `$${sim.totalLandedSavingsUSD.toLocaleString()}`,
        `${sim.simulatedTransitDays} d`,
        `${sim.borderClearanceHoursTotal} h`,
        sim.rooCompliant ? 'Compliant' : 'Below RoO Threshold (MFN Fallback)',
      ];
    });
  }, [selectedCorridor, selectedCommodity, consignmentValue, containerCount, usePapss, useSingleWindow, useGreenLane, localContentPct]);

  if (!selectedCorridor || !selectedCommodity || !simulation) {
    return (
      <div
        aria-busy="true"
        className={`w-full bg-parchment dark:bg-stone-950 text-stone-900 dark:text-stone-100 rounded-t-3xl sm:rounded-3xl border border-stone-200/90 dark:border-stone-800 shadow-xl p-8 flex items-center justify-center min-h-[320px] ${classNameFallbackPlaceholder()}`}
      >
        <p className="text-xs font-mono text-stone-500 dark:text-stone-400">
          {tOr('afcfta.loading', 'Loading AfCFTA trade corridors and HS commodity schedules…')}
        </p>
      </div>
    );
  }

  function classNameFallbackPlaceholder() {
    return isModal ? 'max-h-[92dvh]' : '';
  }

  // Handle Export / Copy Simulation Summary
  const handleCopySummary = () => {
    const text = `======================================================
AFRICAN CONTINENTAL FREE TRADE AREA (AfCFTA)
TRADE CORRIDOR SIMULATION DOSSIER
======================================================
Corridor: ${selectedCorridor.name} (${selectedCorridor.rec})
Distance: ${selectedCorridor.distanceKm} km
Origin: ${selectedCorridor.originPort} (${selectedCorridor.originCountry})
Destination: ${selectedCorridor.destinationHub} (${selectedCorridor.destinationCountry})

Commodity: ${selectedCommodity.name} (${selectedCommodity.hsCode})
Shipment Value: $${(consignmentValue * containerCount).toLocaleString()} USD (${containerCount} TEUs)
Regime Applied: ${regime.toUpperCase()} | PAPSS: ${usePapss ? 'Enabled' : 'Disabled'} | Single Window: ${useSingleWindow ? 'Enabled' : 'Disabled'}

RESULTS:
- Baseline MFN Duty: $${simulation.mfnDutyUSD.toLocaleString()} (${simulation.mfnDutyPct}%)
- Preferential Duty: $${simulation.simulatedDutyUSD.toLocaleString()} (${simulation.simulatedDutyPct}%)
- Direct Tariff Savings: $${simulation.directTariffSavingsUSD.toLocaleString()} (${simulation.directTariffSavingsPct.toFixed(1)}%)
- PAPSS Currency Settlement Savings: $${simulation.papssFxSavingsUSD.toLocaleString()}
- Total Landed Savings: $${simulation.totalLandedSavingsUSD.toLocaleString()}
- Transit Time: ${simulation.simulatedTransitDays} Days (vs ${simulation.baselineTransitDays} Days baseline; Saved: ${simulation.daysSaved} Days)
- Total Border Clearance: ${simulation.borderClearanceHoursTotal} Hours (vs ${simulation.borderClearanceHoursBaseline} Hours)

Rules of Origin Compliance: ${simulation.rooCompliant ? 'VALIDATED' : 'NON-COMPLIANT (MFN Fallback)'} (${localContentPct}% local content vs ${selectedCommodity.minLocalContentPct}% min; ${selectedCommodity.rulesOfOriginCriteria})
Audit Reference: AfCFTA Secretariat Modalities Annex 2
======================================================`;

    void copyToClipboard(text, 'dossier').then((ok) => {
      if (ok) {
        setStatusMessage(`Copied AfCFTA simulation dossier for ${selectedCorridor.name} to clipboard.`);
      }
    });
  };

  const handleDownloadCsv = () => {
    const headers = ['Regime', 'Applied Duty Rate', 'Customs Duty (USD)', 'Total Landed Savings (USD)', 'Transit Days', 'Border Clearance Hours', 'Rules of Origin Status'];
    const csvLines = [
      `# Afriata AfCFTA Trade Corridor Simulation · ${selectedCorridor.name} (${selectedCorridor.rec}) · ${selectedCommodity.hsCode} ${selectedCommodity.name}`,
      headers.map((h) => escapeCsvCell(h, { quoteAllStrings: true })).join(','),
      ...regimeComparisonRows.map((row) => row.map((v) => escapeCsvCell(v, { quoteAllStrings: true })).join(',')),
    ];
    downloadFile(
      `afriata-afcfta-${selectedCorridor.id}-${selectedCommodity.hsCode.replace(/\s+/g, '')}.csv`,
      '\uFEFF' + csvLines.join('\r\n'),
      'text/csv;charset=utf-8;'
    );
    setStatusMessage(`Downloaded CSV regime comparison for ${selectedCorridor.name}.`);
  };

  return (
    <div className={`w-full bg-parchment dark:bg-stone-950 text-stone-900 dark:text-stone-100 rounded-t-3xl sm:rounded-3xl border border-stone-200/90 dark:border-stone-800 shadow-xl overflow-hidden transition-all ${
      isModal ? 'max-h-[92dvh] flex flex-col' : 'p-4 sm:p-8 space-y-8'
    }`}>
      <div className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </div>
      {/* Simulator Masthead */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 p-4 sm:p-6 border-b border-stone-200/90 dark:border-stone-800 bg-white/60 dark:bg-stone-900/40 shrink-0">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-3xs font-mono">
            <span className="font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
              {tOr('afcfta.eyebrow', 'AfCFTA Trade & Customs Simulator')}
            </span>
            <span className="text-stone-400">·</span>
            <span className="text-stone-500 dark:text-stone-400">
              JEL Codes: F13 · F15 · R41
            </span>
          </div>
          <h2 id="afcfta-simulator-modal-title" className="text-lg sm:text-2xl font-serif font-bold text-stone-900 dark:text-stone-100 mt-1 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{tOr('afcfta.title', 'AfCFTA Trade Corridor & Tariff Impact Simulator')}</span>
          </h2>
          <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5 max-w-3xl">
            {tOr('afcfta.subtitle', 'Simulate bilateral tariff phase-downs, One-Stop Border Post (OSBP) clearance bottlenecks, PAPSS currency conversion savings, and Rules of Origin compliance across continental trade corridors.')}
          </p>
        </div>

        {/* Top Actions: Download CSV, Copy Dossier & Close if modal */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold transition-all shadow-xs cursor-pointer whitespace-nowrap"
            title={tOr('afcfta.csv_title', 'Download regime comparison as CSV')}
          >
            <FileText className="w-3.5 h-3.5 text-emerald-600" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={handleCopySummary}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-600/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/20 text-xs font-semibold transition-all shadow-xs cursor-pointer whitespace-nowrap"
            title={tOr('afcfta.copy_title', 'Copy structured simulation results to clipboard')}
          >
            {copiedDossier ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>{tOr('afcfta.dossier_copied', 'Dossier Copied!')}</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>{tOr('afcfta.export_dossier', 'Export Dossier')}</span>
              </>
            )}
          </button>

          {isModal && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="min-touch-target flex items-center justify-center p-2 rounded-xl border border-stone-200 dark:border-stone-800 hover:bg-stone-200/50 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 transition-colors cursor-pointer"
              aria-label={tOr('afcfta.close_aria', 'Close Simulator')}
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Simulator Perspective Navigation Tabs with SlidingPill */}
      <div className="px-4 sm:px-6 pt-3 sm:pt-4 pb-2 border-b border-stone-200/60 dark:border-stone-800/60 shrink-0 bg-stone-50/50 dark:bg-stone-950/50">
        <AtlasTabList
          ariaLabel={tOr('afcfta.tabs_aria', 'Simulator Perspective')}
          value={activeSimulatorTab}
          onChange={setActiveSimulatorTab}
          className="flex items-center flex-nowrap overflow-x-auto no-scrollbar scroll-shadow-x gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-stone-200/60 dark:bg-stone-900 border border-stone-300/60 dark:border-stone-800 w-full sm:w-fit shrink-0"
          items={[
            {
              id: 'simulation' as const,
              icon: <DollarSign className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
              label: tOr('afcfta.tab_simulation', 'Tariff & Financial Simulation'),
            },
            {
              id: 'logistics' as const,
              icon: <Compass className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
              label: tOr('afcfta.tab_logistics', 'Corridor Logistics & OSBPs'),
            },
            {
              id: 'modalities' as const,
              icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
              label: tOr('afcfta.tab_modalities', 'Rules of Origin & Compliance'),
            },
          ]}
          getTabClassName={(_item, isSelected) =>
            `relative flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              isSelected
                ? 'text-stone-900 dark:text-stone-100'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`
          }
          renderActiveIndicator={() => (
            <SlidingPill layoutId="simulatorActiveTabPill" className="absolute inset-0 rounded-xl bg-white dark:bg-stone-800 shadow-xs" />
          )}
          renderItem={({ item, activeIndicator }) => (
            <>
              {activeIndicator}
              <span className="relative z-10 flex items-center gap-1.5">
                {item.icon}
                <span>{item.label}</span>
              </span>
            </>
          )}
        />
      </div>

      {/* Main Content Area */}
      <div className={`space-y-8 ${isModal ? 'overflow-y-auto p-5 sm:p-7 md:p-8 flex-1' : 'p-6 md:p-8'}`}>
        {/* TAB 1: TARIFF & FINANCIAL SIMULATION */}
        {activeSimulatorTab === 'simulation' && (
          <div className="space-y-8">
            {/* Step 1: Corridor Selection Ribbon */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-emerald-600" />
                  {tOr('afcfta.step1_corridor', '1. Continental Trade Corridor:')}
                </label>
                <span className="text-2xs font-mono text-stone-500">
                  {selectedCorridor.name} ({selectedCorridor.region})
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {AFCFTA_CORRIDOR_PRESETS.map((corridor) => {
                  const isSelected = corridor.id === selectedCorridor.id;
                  return (
                    <m.button
                      key={corridor.id}
                      type="button"
                      onClick={() => setSelectedCorridor(corridor)}
                      whileHover={reducedMotion ? {} : { y: -2 }}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                        isSelected
                          ? 'border-emerald-600 dark:border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40 ring-1 ring-emerald-500 shadow-sm'
                          : 'border-stone-200/90 dark:border-stone-800 bg-white/80 dark:bg-stone-900/60 hover:border-emerald-400 dark:hover:border-emerald-700 shadow-2xs'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-3xs font-mono font-bold px-2 py-0.5 rounded-md bg-stone-200/80 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                            {corridor.rec}
                          </span>
                          <span className="text-2xs font-mono text-stone-500">
                            {corridor.distanceKm.toLocaleString()} km
                          </span>
                        </div>
                        <div className="font-bold text-sm text-stone-900 dark:text-stone-100 mt-2 font-serif leading-snug">
                          {corridor.name}
                        </div>
                        <div className="text-2xs text-stone-500 dark:text-stone-400 mt-1">
                          {corridor.originPort} ➔ {corridor.destinationHub}
                        </div>
                      </div>
                      <div className="text-2xs font-mono text-stone-500 flex items-center justify-between border-t border-stone-200/60 dark:border-stone-800/80 pt-2.5">
                        <span>{tOr('afcfta.trade_label', 'Trade: {vol}').replace('{vol}', corridor.annualTradeVolumeUSD)}</span>
                        <span className="text-emerald-700 dark:text-emerald-400 font-bold">{corridor.borderPosts.length} OSBPs</span>
                      </div>
                    </m.button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Commodity & Consignment Inputs */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white/70 dark:bg-stone-900/50 backdrop-blur-xs shadow-sm">
              {/* Commodity Selector (5 cols) */}
              <div className="lg:col-span-5 space-y-4">
                <label className="text-xs font-mono font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-amber-600" />
                  {tOr('afcfta.step2_commodity', '2. Harmonized Commodity (HS Code):')}
                </label>

                {/* Dropdown Selector */}
                <div className="relative">
                  <AtlasSelect
                    aria-label={tOr('afcfta.commodity_aria', 'Select harmonized commodity HS code')}
                    value={selectedCommodity.hsCode}
                    onChange={(e) => {
                      const match = AFCFTA_COMMODITIES.find(c => c.hsCode === e.target.value);
                      if (match) handleSelectCommodity(match);
                    }}
                    accent="amber"
                    size="md"
                    className="w-full font-semibold"
                  >
                    {AFCFTA_COMMODITIES.map(c => (
                      <option key={c.hsCode} value={c.hsCode}>
                        {c.hsCode} — {c.name} ({c.category})
                      </option>
                    ))}
                  </AtlasSelect>
                </div>

                {/* Selected Commodity Dossier Card */}
                <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-50/40 dark:bg-amber-950/20 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-3xs font-mono font-bold px-2 py-0.5 rounded-md bg-amber-200/60 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200">
                      {selectedCommodity.hsCode}
                    </span>
                    <span className="text-xs font-mono font-bold text-red-600 dark:text-red-400">
                      {tOr('afcfta.baseline_mfn', 'Baseline MFN: {rate}%').replace('{rate}', String(selectedCommodity.defaultMfnTariffRate))}
                    </span>
                  </div>

                  <h3 className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100">
                    {selectedCommodity.name}
                  </h3>

                  <div className="text-2xs text-stone-600 dark:text-stone-400 space-y-1 pt-1 border-t border-amber-200/50 dark:border-amber-800/40">
                    <div className="flex items-center justify-between font-mono">
                      <span>{tOr('afcfta.pref_duty', 'AfCFTA Preferential Duty:')}</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        {tOr('afcfta.cat_a_rate', '{rate}% (Cat A)').replace('{rate}', String(selectedCommodity.afcftaCatATariffRate))}
                      </span>
                    </div>
                    <div className="flex items-center justify-between font-mono">
                      <span>{tOr('afcfta.rva_req', 'Regional Value-Add Req.:')}</span>
                      <span className="font-bold text-stone-800 dark:text-stone-200">
                        {tOr('afcfta.local_content_pct', '{pct}% Local Content').replace('{pct}', String(selectedCommodity.minLocalContentPct))}
                      </span>
                    </div>
                    <p className="text-3xs text-stone-500 italic pt-1">
                      {selectedCommodity.rulesOfOriginCriteria}
                    </p>
                  </div>
                </div>
              </div>

              {/* Shipment Parameters & Regimes (7 cols) */}
              <div className="lg:col-span-7 space-y-5">
                <label className="text-xs font-mono font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-cyan-600" />
                  {tOr('afcfta.step3_sizing', '3. Consignment Sizing & Policy Architecture:')}
                </label>

                {/* Consignment Sizing Sliders */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/60">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-stone-600 dark:text-stone-400 font-medium">{tOr('afcfta.container_value', 'Container Value:')}</span>
                      <span className="font-mono font-bold text-stone-900 dark:text-stone-100">
                        ${consignmentValue.toLocaleString()}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="20000"
                      max="500000"
                      step="5000"
                      aria-label={tOr('afcfta.container_value_aria', 'Container value in USD')}
                      value={consignmentValue}
                      onChange={(e) => setConsignmentValue(Number(e.target.value))}
                      className="w-full accent-emerald-600 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-stone-600 dark:text-stone-400 font-medium">{tOr('afcfta.shipment_volume', 'Shipment Volume:')}</span>
                      <span className="font-mono font-bold text-stone-900 dark:text-stone-100">
                        {containerCount} TEUs (${(consignmentValue * containerCount).toLocaleString()})
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="15"
                      step="1"
                      aria-label={tOr('afcfta.shipment_volume_aria', 'Shipment volume in TEUs')}
                      value={containerCount}
                      onChange={(e) => setContainerCount(Number(e.target.value))}
                      className="w-full accent-emerald-600 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-2 sm:col-span-2 pt-1 border-t border-stone-200/70 dark:border-stone-800/70">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-stone-600 dark:text-stone-400 font-medium">
                        {tOr('afcfta.rva_threshold_label', 'Regional Value Addition (Rules of Origin threshold: {pct}%):').replace('{pct}', String(selectedCommodity.minLocalContentPct))}
                      </span>
                      <span className={`font-mono font-bold tabular-nums ${simulation.rooCompliant ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                        {localContentPct}% · {simulation.rooCompliant ? tOr('afcfta.roo_originating', 'Originating (Preferential)') : tOr('afcfta.roo_below', 'Below Threshold (MFN Fallback)')}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="15"
                      max="85"
                      step="5"
                      aria-label={tOr('afcfta.rva_aria', 'Regional value addition percentage')}
                      value={localContentPct}
                      onChange={(e) => setLocalContentPct(Number(e.target.value))}
                      className="w-full accent-emerald-600 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Policy Regime Selection with SlidingPill */}
                <div className="space-y-2">
                  <span className="text-xs font-mono text-stone-500 block font-semibold">{tOr('afcfta.regime_heading', 'Tariff Protocol Regime:')}</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-2xl bg-stone-100 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700">
                    <button
                      type="button"
                      onClick={() => setRegime('mfn')}
                      className={`relative px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer select-none text-center ${
                        regime === 'mfn'
                          ? 'text-red-700 dark:text-red-300 font-bold'
                          : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                      }`}
                    >
                      {regime === 'mfn' && (
                        <SlidingPill layoutId="simulatorRegimePill" className="absolute inset-0 rounded-xl bg-white dark:bg-stone-950 shadow-xs" />
                      )}
                      <span className="relative z-10 block">{tOr('afcfta.regime_mfn', 'Pre-AfCFTA MFN')}</span>
                      <span className="relative z-10 text-3xs font-mono text-stone-400 block">{selectedCommodity.defaultMfnTariffRate}%</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRegime('rec')}
                      className={`relative px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer select-none text-center ${
                        regime === 'rec'
                          ? 'text-blue-700 dark:text-blue-300 font-bold'
                          : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                      }`}
                    >
                      {regime === 'rec' && (
                        <SlidingPill layoutId="simulatorRegimePill" className="absolute inset-0 rounded-xl bg-white dark:bg-stone-950 shadow-xs" />
                      )}
                      <span className="relative z-10 block">{tOr('afcfta.regime_rec', 'REC Protocol')}</span>
                      <span className="relative z-10 text-3xs font-mono text-stone-400 block">{selectedCommodity.recTariffRate}%</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRegime('afcfta_cat_a')}
                      className={`relative px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer select-none text-center ${
                        regime === 'afcfta_cat_a'
                          ? 'text-emerald-700 dark:text-emerald-300 font-bold'
                          : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                      }`}
                    >
                      {regime === 'afcfta_cat_a' && (
                        <SlidingPill layoutId="simulatorRegimePill" className="absolute inset-0 rounded-xl bg-white dark:bg-stone-950 shadow-xs" />
                      )}
                      <span className="relative z-10 block">{tOr('afcfta.regime_cat_a', 'AfCFTA Cat A')}</span>
                      <span className="relative z-10 text-3xs font-mono text-emerald-600 dark:text-emerald-400 font-bold block">{tOr('afcfta.zero_duty', '0% Duty')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRegime('afcfta_cat_b')}
                      className={`relative px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer select-none text-center ${
                        regime === 'afcfta_cat_b'
                          ? 'text-amber-700 dark:text-amber-300 font-bold'
                          : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                      }`}
                    >
                      {regime === 'afcfta_cat_b' && (
                        <SlidingPill layoutId="simulatorRegimePill" className="absolute inset-0 rounded-xl bg-white dark:bg-stone-950 shadow-xs" />
                      )}
                      <span className="relative z-10 block">{tOr('afcfta.regime_cat_b', 'Sensitive Cat B')}</span>
                      <span className="relative z-10 text-3xs font-mono text-stone-400 block">{selectedCommodity.afcftaCatBTariffRate}%</span>
                    </button>
                  </div>
                </div>

                {/* Fast-Track Modernization Toggles */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <label className="flex items-center gap-3 p-3 rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white/80 dark:bg-stone-900/60 cursor-pointer text-xs transition-colors hover:border-emerald-400">
                    <input
                      type="checkbox"
                      checked={usePapss}
                      onChange={(e) => setUsePapss(e.target.checked)}
                      className="w-4 h-4 rounded text-emerald-600 accent-emerald-600"
                    />
                    <div>
                      <span className="font-bold text-stone-900 dark:text-stone-100 block">{tOr('afcfta.toggle_papss', 'PAPSS Clearing')}</span>
                      <span className="text-2xs text-stone-500 font-mono">{tOr('afcfta.toggle_papss_sub', 'Instant FX (saves 3.8%)')}</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white/80 dark:bg-stone-900/60 cursor-pointer text-xs transition-colors hover:border-emerald-400">
                    <input
                      type="checkbox"
                      checked={useSingleWindow}
                      onChange={(e) => setUseSingleWindow(e.target.checked)}
                      className="w-4 h-4 rounded text-emerald-600 accent-emerald-600"
                    />
                    <div>
                      <span className="font-bold text-stone-900 dark:text-stone-100 block">{tOr('afcfta.toggle_sw', 'Single Window')}</span>
                      <span className="text-2xs text-stone-500 font-mono">{tOr('afcfta.toggle_sw_sub', 'Digital OSBP clearance')}</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white/80 dark:bg-stone-900/60 cursor-pointer text-xs transition-colors hover:border-emerald-400">
                    <input
                      type="checkbox"
                      checked={useGreenLane}
                      onChange={(e) => setUseGreenLane(e.target.checked)}
                      className="w-4 h-4 rounded text-emerald-600 accent-emerald-600"
                    />
                    <div>
                      <span className="font-bold text-stone-900 dark:text-stone-100 block">{tOr('afcfta.toggle_aeo', 'AEO Green Lane')}</span>
                      <span className="text-2xs text-stone-500 font-mono">{tOr('afcfta.toggle_aeo_sub', 'Fast-track inspection')}</span>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Step 3: Simulation Results Dashboard */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  {tOr('afcfta.step4_outcomes', '4. Simulated Economic & Logistics Outcomes:')}
                </h3>
                <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-bold tabular-nums">
                  {tOr('afcfta.total_savings', 'Total Landed Savings: ${amount} USD').replace('{amount}', simulation.totalLandedSavingsUSD.toLocaleString())}
                </span>
              </div>

              {/* 4 Metric KPI Cards with StaggerGrid */}
              <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Tariff Savings Card */}
                <StaggerGridItem>
                  <div className="p-5 rounded-2xl border border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-2 h-full flex flex-col justify-between">
                    <div>
                      <span className="text-3xs uppercase font-mono font-bold text-emerald-800 dark:text-emerald-400 block">
                        {tOr('afcfta.kpi_duty_label', 'Customs Duty Savings')}
                      </span>
                      <div className="text-2xl sm:text-3xl font-black font-mono text-emerald-700 dark:text-emerald-300 mt-1">
                        ${simulation.directTariffSavingsUSD.toLocaleString()}
                      </div>
                    </div>
                    <p className="text-2xs text-stone-600 dark:text-stone-400 pt-1 border-t border-emerald-200/50 dark:border-emerald-800/40">
                      {tOr('afcfta.kpi_duty_sub', 'Reduced from ${mfnUsd} ({mfnPct}%) to ${simUsd} ({simPct}%)')
                        .replace('{mfnUsd}', simulation.mfnDutyUSD.toLocaleString())
                        .replace('{mfnPct}', String(simulation.mfnDutyPct))
                        .replace('{simUsd}', simulation.simulatedDutyUSD.toLocaleString())
                        .replace('{simPct}', String(simulation.simulatedDutyPct))}
                    </p>
                  </div>
                </StaggerGridItem>

                {/* PAPSS FX Clearing Savings */}
                <StaggerGridItem>
                  <div className="p-5 rounded-2xl border border-cyan-500/30 bg-cyan-50/50 dark:bg-cyan-950/20 space-y-2 h-full flex flex-col justify-between">
                    <div>
                      <span className="text-3xs uppercase font-mono font-bold text-cyan-800 dark:text-cyan-400 block">
                        {tOr('afcfta.kpi_papss_label', 'PAPSS FX Elimination Gain')}
                      </span>
                      <div className="text-2xl sm:text-3xl font-black font-mono text-cyan-700 dark:text-cyan-300 mt-1">
                        ${simulation.papssFxSavingsUSD.toLocaleString()}
                      </div>
                    </div>
                    <p className="text-2xs text-stone-600 dark:text-stone-400 pt-1 border-t border-cyan-200/50 dark:border-cyan-800/40">
                      {tOr('afcfta.kpi_papss_sub', 'Zero 3rd-party USD correspondent banking fees on bilateral trade settlement')}
                    </p>
                  </div>
                </StaggerGridItem>

                {/* Transit Lead Time Card */}
                <StaggerGridItem>
                  <div className="p-5 rounded-2xl border border-amber-500/30 bg-amber-50/50 dark:bg-amber-950/20 space-y-2 h-full flex flex-col justify-between">
                    <div>
                      <span className="text-3xs uppercase font-mono font-bold text-amber-800 dark:text-amber-400 block">
                        {tOr('afcfta.kpi_transit_label', 'Corridor Transit Time')}
                      </span>
                      <div className="text-2xl sm:text-3xl font-black font-mono text-amber-700 dark:text-amber-300 flex items-center gap-2 mt-1">
                        <span>{tOr('afcfta.days_value', '{days} Days').replace('{days}', String(simulation.simulatedTransitDays))}</span>
                        <span className="text-xs font-sans text-stone-500 line-through">
                          {simulation.baselineTransitDays}d
                        </span>
                      </div>
                    </div>
                    <p className="text-2xs text-stone-600 dark:text-stone-400 pt-1 border-t border-amber-200/50 dark:border-amber-800/40">
                      {tOr('afcfta.kpi_transit_sub', 'Saved {days} days of idle transit demurrage and driver per-diem').replace('{days}', String(simulation.daysSaved))}
                    </p>
                  </div>
                </StaggerGridItem>

                {/* Border Clearance Hours */}
                <StaggerGridItem>
                  <div className="p-5 rounded-2xl border border-indigo-500/30 bg-indigo-50/50 dark:bg-indigo-950/20 space-y-2 h-full flex flex-col justify-between">
                    <div>
                      <span className="text-3xs uppercase font-mono font-bold text-indigo-800 dark:text-indigo-400 block">
                        {tOr('afcfta.kpi_border_label', 'Total Border Clearance')}
                      </span>
                      <div className="text-2xl sm:text-3xl font-black font-mono text-indigo-700 dark:text-indigo-300 mt-1">
                        {tOr('afcfta.hours_value', '{hours} Hours').replace('{hours}', String(simulation.borderClearanceHoursTotal))}
                      </div>
                    </div>
                    <p className="text-2xs text-stone-600 dark:text-stone-400 pt-1 border-t border-indigo-200/50 dark:border-indigo-800/40">
                      {tOr('afcfta.kpi_border_sub', 'Down from {base}h across {count} international border crossings')
                        .replace('{base}', String(simulation.borderClearanceHoursBaseline))
                        .replace('{count}', String(selectedCorridor.borderPosts.length))}
                    </p>
                  </div>
                </StaggerGridItem>
              </StaggerGrid>

              <ChartAccessibleTable
                caption={tOr('afcfta.table_caption', 'AfCFTA Regime Comparison for {corridor} carrying {commodity}')
                  .replace('{corridor}', selectedCorridor.name)
                  .replace('{commodity}', selectedCommodity.name)}
                summaryLabel={tOr('afcfta.table_summary', 'Inspect full tariff regime & landed cost comparison')}
                headers={[
                  tOr('afcfta.col_regime', 'Regime'),
                  tOr('afcfta.col_duty_rate', 'Duty Rate'),
                  tOr('afcfta.col_customs_duty', 'Customs Duty'),
                  tOr('afcfta.col_savings', 'Total Landed Savings'),
                  tOr('afcfta.col_transit', 'Transit'),
                  tOr('afcfta.col_border_hours', 'Border Hours'),
                  tOr('afcfta.col_roo_status', 'RoO Status'),
                ]}
                rows={regimeComparisonRows}
              />
            </div>
          </div>
        )}

        {/* TAB 2: CORRIDOR LOGISTICS & TOPOGRAPHY */}
        {activeSimulatorTab === 'logistics' && (
          <AfcftaLogisticsTab
            selectedCorridor={selectedCorridor}
            useSingleWindow={useSingleWindow}
          />
        )}

        {/* TAB 3: RULES OF ORIGIN & COMPLIANCE */}
        {activeSimulatorTab === 'modalities' && (
          <AfcftaModalitiesTab
            selectedCommodity={selectedCommodity}
            simulation={simulation}
            localContentPct={localContentPct}
            usePapss={usePapss}
          />
        )}
      </div>
    </div>
  );
};

export default AfcftaTradeCorridorSimulator;
