import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  DollarSign,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import type {
  HsCommodity,
  SimulationResult,
  TradeCorridorPreset,
} from '../../data/afcftaSimulatorData';
import { useTOr, useFormatNumber } from '../../i18n/LanguageContext';

export interface AfcftaLogisticsTabProps {
  selectedCorridor: TradeCorridorPreset;
  useSingleWindow: boolean;
}

export const AfcftaLogisticsTab: React.FC<AfcftaLogisticsTabProps> = ({
  selectedCorridor,
  useSingleWindow,
}) => {
  const tOr = useTOr();
  const fmtNum = useFormatNumber();
  return (
  <div className="space-y-8">
    {/* Topographic Elevation Profile & Transit Cross-Section */}
    <div className="p-6 md:p-8 rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white/70 dark:bg-stone-900/50 space-y-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200/70 dark:border-stone-800 pb-4">
        <div>
          <h4 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            {tOr('afcfta.log_elev_title', 'Multimodal Corridor Topographic Cross-Section & Elevation Gradient')}
          </h4>
          <p className="text-xs text-stone-500 font-mono mt-0.5">
            {tOr('afcfta.log_elev_sub', 'Sea-Level to Interior Transit: {origin} ➔ {dest} ({km} km)')
              .replace('{origin}', selectedCorridor.originPort)
              .replace('{dest}', selectedCorridor.destinationHub)
              .replace('{km}', fmtNum(selectedCorridor.distanceKm))}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-emerald-700 dark:text-emerald-300 font-bold">
            {tOr('afcfta.log_max_incline', 'Max Incline: {profile}').replace(
              '{profile}',
              selectedCorridor.region === 'Eastern Africa'
                ? tOr('afcfta.log_incline_east', '2,200m (Rift Escarpment)')
                : tOr('afcfta.log_incline_sahel', '480m (Sahelian Plateau)')
            )}
          </span>
        </div>
      </div>

      {/* Procedural SVG Elevation Canvas */}
      <div className="h-44 sm:h-52 w-full relative bg-stone-50/80 dark:bg-stone-950/60 rounded-2xl p-4 border border-stone-200/70 dark:border-stone-800/70 overflow-hidden">
        <svg viewBox="0 0 800 120" className="w-full h-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id="corridorElevationGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
              <stop offset="60%" stopColor="#059669" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#047857" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid Lines */}
          <line x1="0" y1="30" x2="800" y2="30" stroke="#78716c" strokeWidth="0.5" strokeDasharray="4 4" opacity="0.3" />
          <line x1="0" y1="70" x2="800" y2="70" stroke="#78716c" strokeWidth="0.5" strokeDasharray="4 4" opacity="0.3" />
          <line x1="0" y1="110" x2="800" y2="110" stroke="#78716c" strokeWidth="0.8" opacity="0.4" />

          {/* Dynamic Terrain Profile Path based on selected corridor */}
          {selectedCorridor.region === 'Eastern Africa' ? (
            <>
              <path
                d="M 0,110 Q 150,105 240,45 T 450,20 T 600,65 T 750,38 L 800,42 L 800,110 L 0,110 Z"
                fill="url(#corridorElevationGrad)"
              />
              <path
                d="M 0,110 Q 150,105 240,45 T 450,20 T 600,65 T 750,38 L 800,42"
                fill="none"
                stroke="#059669"
                strokeWidth="2.5"
              />
            </>
          ) : selectedCorridor.region === 'Western Africa' ? (
            <>
              <path
                d="M 0,110 Q 200,95 400,75 T 650,55 L 800,50 L 800,110 L 0,110 Z"
                fill="url(#corridorElevationGrad)"
              />
              <path
                d="M 0,110 Q 200,95 400,75 T 650,55 L 800,50"
                fill="none"
                stroke="#0284c7"
                strokeWidth="2.5"
              />
            </>
          ) : (
            <>
              <path
                d="M 0,110 Q 220,80 420,40 T 700,50 L 800,45 L 800,110 L 0,110 Z"
                fill="url(#corridorElevationGrad)"
              />
              <path
                d="M 0,110 Q 220,80 420,40 T 700,50 L 800,45"
                fill="none"
                stroke="#7c3aed"
                strokeWidth="2.5"
              />
            </>
          )}

          {/* Waypoint Markers */}
          {selectedCorridor.borderPosts.map((bp, idx) => {
            const total = selectedCorridor.borderPosts.length;
            const posX = 150 + ((idx + 1) / (total + 1)) * 550;
            return (
              <g key={bp.id} transform={`translate(${posX}, 40)`}>
                <line x1="0" y1="0" x2="0" y2="70" stroke="#d97706" strokeWidth="1" strokeDasharray="2 2" opacity="0.6" />
                <circle cx="0" cy="0" r="4.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
                <text x="0" y="-8" textAnchor="middle" fill="#78716c" fontSize="8" fontFamily="monospace" fontWeight="bold">
                  {bp.name.split(' ')[0]}
                </text>
              </g>
            );
          })}

          {/* Origin Port & Destination Labels */}
          <text x="12" y="102" fill="#059669" fontSize="10" fontFamily="monospace" fontWeight="900">
            ⚓ {selectedCorridor.originPort} (0m)
          </text>
          <text x="788" y="32" textAnchor="end" fill="#047857" fontSize="10" fontFamily="monospace" fontWeight="900">
            📍 {selectedCorridor.destinationHub}
          </text>
        </svg>
      </div>
    </div>

    {/* Waypoint Breakdown & OSBP Inspection */}
    <div className="p-6 md:p-8 rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white/70 dark:bg-stone-900/50 space-y-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/70 dark:border-stone-800 pb-4">
        <div>
          <h4 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Compass className="w-4 h-4 text-emerald-600" />
            {tOr('afcfta.log_waypoints_title', 'Active Corridor Waypoints & One-Stop Border Posts (OSBP)')}
          </h4>
          <p className="text-xs text-stone-500 font-mono mt-0.5">
            {selectedCorridor.originPort} ➔ {selectedCorridor.destinationHub} ({selectedCorridor.distanceKm} km)
          </p>
        </div>
        <span className="text-xs font-mono text-stone-600 dark:text-stone-300 font-bold tabular-nums">
          {tOr('afcfta.log_inspections_count', '{count} Cross-Border Inspections').replace('{count}', String(selectedCorridor.borderPosts.length))}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {selectedCorridor.borderPosts.map((post) => (
          <div
            key={post.id}
            className="p-5 rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-white/90 dark:bg-stone-900/70 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-sm text-stone-900 dark:text-stone-100 font-serif">
                {post.name}
              </span>
              <span className={`text-3xs font-mono font-bold shrink-0 ${
                post.type === 'OSBP'
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-amber-700 dark:text-amber-300'
              }`}>
                {post.type}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-stone-500">{tOr('afcfta.log_border_crossing', 'Border Crossing:')}</span>
              <span className="font-semibold text-stone-800 dark:text-stone-200">
                {post.countryA} ↔ {post.countryB}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-stone-100 dark:border-stone-800/80">
              <span className="text-stone-500">{tOr('afcfta.log_clearance_timeline', 'Clearance Timeline:')}</span>
              <div className="flex items-center gap-2 font-mono">
                <span className="text-stone-400 line-through text-xs">{post.baselineHours}h</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {tOr('afcfta.log_hrs', '{hours} hrs').replace('{hours}', String(useSingleWindow ? post.afcftaSingleWindowHours : post.baselineHours))}
                </span>
              </div>
            </div>

            {/* Common Bottlenecks */}
            <div className="pt-1">
              <span className="text-2xs font-mono text-stone-400 block mb-1">{tOr('afcfta.log_friction_label', 'Documented Non-Tariff Friction:')}</span>
              <ul className="space-y-1">
                {post.commonBottlenecks.map((bottleneck, i) => (
                  <li key={i} className="text-xs text-stone-600 dark:text-stone-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                    <span>{bottleneck}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
  );
};

export interface AfcftaModalitiesTabProps {
  selectedCommodity: HsCommodity;
  simulation: SimulationResult;
  localContentPct: number;
  usePapss: boolean;
}

export const AfcftaModalitiesTab: React.FC<AfcftaModalitiesTabProps> = ({
  selectedCommodity,
  simulation,
  localContentPct,
  usePapss,
}) => {
  const tOr = useTOr();
  const fmtNum = useFormatNumber();
  return (
  <div className="space-y-8">
    {/* Rules of Origin (RoO) Compliance Certification Box */}
    <div className="p-6 md:p-8 rounded-3xl border border-stone-200/90 dark:border-stone-800 bg-white/70 dark:bg-stone-900/50 space-y-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200/70 dark:border-stone-800 pb-5">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
              {tOr('afcfta.mod_roo_title', 'AfCFTA Rules of Origin (RoO) Modalities Checklist')}
            </h4>
            <p className="text-stone-600 dark:text-stone-400 text-xs mt-0.5">
              {tOr('afcfta.mod_annex_prefix', 'Annex 2 Modalities Verification for')}{' '}
              <strong className="text-stone-800 dark:text-stone-200">{selectedCommodity.name} ({selectedCommodity.hsCode})</strong>
            </p>
          </div>
        </div>

        <span className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold shrink-0 ${simulation.rooCompliant ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
          {simulation.rooCompliant ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {simulation.rooCompliant
            ? tOr('afcfta.mod_verified', 'Origin Verified ({pct}% RVA)').replace('{pct}', String(localContentPct))
            : tOr('afcfta.mod_below', 'Below {pct}% RVA Threshold').replace('{pct}', String(selectedCommodity.minLocalContentPct))}
        </span>
      </div>

      {/* Criteria Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl border border-stone-200/70 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/60 space-y-2">
          <span className="text-3xs font-mono uppercase tracking-wider text-stone-500 font-bold block">
            {tOr('afcfta.mod_criterion_label', 'Originating Status Criterion')}
          </span>
          <div className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100">
            {selectedCommodity.rulesOfOriginCriteria}
          </div>
          <p className="text-xs text-stone-600 dark:text-stone-400">
            {tOr('afcfta.mod_criterion_desc', 'Requires substantial transformation or local value addition within the continental territory.')}
          </p>
        </div>

        <div className="p-4 rounded-2xl border border-stone-200/70 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/60 space-y-2">
          <span className="text-3xs font-mono uppercase tracking-wider text-stone-500 font-bold block">
            {tOr('afcfta.mod_rva_label', 'Regional Value Addition (RVA) Threshold')}
          </span>
          <div className="font-mono font-bold text-xl text-emerald-600 dark:text-emerald-400">
            {tOr('afcfta.mod_min_local', '{pct}% Minimum Local Content').replace('{pct}', String(selectedCommodity.minLocalContentPct))}
          </div>
          <p className="text-xs text-stone-600 dark:text-stone-400">
            {tOr('afcfta.mod_excludes', 'Excludes non-originating materials beyond {pct}% ex-works value.').replace('{pct}', String(100 - selectedCommodity.minLocalContentPct))}
          </p>
        </div>
      </div>

      {/* PAPSS Settlement Integration */}
      <div className="p-5 rounded-2xl border border-cyan-500/30 bg-cyan-50/40 dark:bg-cyan-950/20 space-y-3">
        <div className="flex items-center justify-between">
          <div className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-cyan-600" />
            {tOr('afcfta.mod_papss_title', 'Pan-African Payment and Settlement System (PAPSS) Integration')}
          </div>
          <span className="text-xs font-mono font-bold text-cyan-700 dark:text-cyan-300">
            {usePapss ? tOr('afcfta.mod_papss_on', 'Enabled (Instant Settlement)') : tOr('afcfta.mod_papss_off', 'Disabled')}
          </span>
        </div>
        <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
          {tOr('afcfta.mod_papss_desc', 'PAPSS enables instant cross-border settlement in local African currencies without routing through European or US correspondent banks. Estimated foreign exchange markup savings on this shipment:')}{' '}
          <strong className="font-mono text-cyan-700 dark:text-cyan-300">${fmtNum(simulation.papssFxSavingsUSD)} USD</strong>.
        </p>
      </div>
    </div>
  </div>
  );
};

export const AfcftaLogisticsAndModalitiesTabs = { AfcftaLogisticsTab, AfcftaModalitiesTab };
export default AfcftaLogisticsAndModalitiesTabs;
