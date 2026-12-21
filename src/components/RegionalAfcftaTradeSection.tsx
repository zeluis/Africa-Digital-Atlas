import React, { useState } from 'react';
import { useLocaleNamespace } from '../i18n/LanguageContext';
import { AfricanRegion } from '../data/types';
import { REGIONAL_TRADE_PROFILES, RegionalTradeCorridor, useRegionalSpecializedAtlasLoaded } from '../data/regionalSpecializedAtlas';
import { getRegionTonalPalette, getRegionCalmClass } from '../data/unGeoschemeColors';
import { 
  TrendingUp, 
  ArrowRight, 
  Clock, 
  ShieldCheck, 
  Truck, 
  CheckCircle2, 
  FileText, 
  Layers, 
  Sparkles, 
  AlertCircle,
  Sliders,
  Compass
} from 'lucide-react';
import { AfcftaTradeCorridorSimulator } from './afcfta/AfcftaTradeCorridorSimulator';

interface RegionalAfcftaTradeSectionProps {
  region: AfricanRegion;
  onSelectCountry?: (countryId: string) => void;
}

export const RegionalAfcftaTradeSection: React.FC<RegionalAfcftaTradeSectionProps> = ({
  region,
  onSelectCountry
}) => {
  useRegionalSpecializedAtlasLoaded();
  const ed = useLocaleNamespace('editorial');
  const profile = REGIONAL_TRADE_PROFILES[region];
  const tonal = getRegionTonalPalette(region);
  const calmClass = getRegionCalmClass(region);
  const [selectedCorridorId, setSelectedCorridorId] = useState<string>(
    profile?.corridors[0]?.id || ''
  );
  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'simulator'>('profile');

  if (!profile) return null;

  const activeCorridor: RegionalTradeCorridor | undefined = 
    profile.corridors.find(c => c.id === selectedCorridorId) || profile.corridors[0];

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Top View Mode Switcher Pill */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-2 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl">
        <div className="flex items-center gap-1.5 p-1 bg-white dark:bg-zinc-950 rounded-xl border border-zinc-200/60 dark:border-zinc-800/80 shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveSubTab('profile')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'profile'
                ? 'bg-emerald-700 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{ed('rafc.tab_profile')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('simulator')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'simulator'
                ? 'bg-emerald-700 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-amber-500" />
            <span>{ed('rafc.tab_simulator')}</span>
            <span className="text-3xs font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold ml-1">
              {ed('rafc.badge_new')}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 pr-2 text-xs font-mono text-zinc-500">
          <span>{ed('rafc.gti_active')}</span>
        </div>
      </div>

      {/* When Simulator tab is chosen */}
      {activeSubTab === 'simulator' ? (
        <AfcftaTradeCorridorSimulator
          initialRegion={region}
          initialCorridorId={selectedCorridorId}
          onSelectCountry={onSelectCountry}
        />
      ) : (
        <>
          {/* 1. AfCFTA Macro Regional Trade Overview Hero Card */}
          <div 
            className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-8 space-y-6 shadow-sm transition-colors ${calmClass}`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-5">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-2xs font-mono font-bold uppercase tracking-wider ${tonal.card.accentText}`}>
                    {ed('rafc.eyebrow')}
                  </span>
                </div>
                <h3 className="font-extrabold text-xl md:text-2xl text-zinc-900 dark:text-zinc-100 font-display mt-1.5 flex items-center gap-2">
                  <TrendingUp className={`w-5 h-5 ${tonal.card.accentText}`} />
                  {ed('rafc.title', { region })}
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                  {ed('rafc.subtitle')}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveSubTab('simulator')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>{ed('rafc.launch_sim')}</span>
                </button>

                <div className="px-4 py-2 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/70 dark:bg-black/20 text-center shadow-xs">
                  <span className="text-3xs uppercase font-mono font-bold text-zinc-500 dark:text-zinc-400 block">
                    {ed('rafc.intra_share')}
                  </span>
                  <span className={`text-xl font-black font-mono ${tonal.card.accentText}`}>
                    {profile.intraRegionalTradePct}%
                  </span>
                </div>
              </div>
            </div>

        {/* Trade Partners & GTI Status Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Leading Trade Partners */}
          <div className="p-5 rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white/60 dark:bg-black/20 space-y-3">
            <span className="text-2xs font-mono font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
              <Layers className={`w-3.5 h-3.5 ${tonal.card.accentText}`} />
              {ed('rafc.leading_flows')}
            </span>
            <div className="space-y-2.5 pt-1">
              {profile.leadingTradePartners.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">{item.partner}</span>
                    <span className="font-mono font-bold text-zinc-600 dark:text-zinc-400">{item.sharePct}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-zinc-200/60 dark:bg-zinc-800/60 rounded-full overflow-hidden">
                    <svg viewBox="0 0 100 6" preserveAspectRatio="none" className="w-full h-full block" aria-hidden="true">
                      <rect x="0" y="0" width={Math.max(0, Math.min(100, item.sharePct))} height="6" rx="3" fill={tonal.svgStroke} />
                    </svg>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AfCFTA Guided Trade Initiative Status */}
          <div className="p-5 rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white/60 dark:bg-black/20 space-y-2.5">
            <span className="text-2xs font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              {ed('rafc.gti_status')}
            </span>
            <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
              {profile.gtiStatus}
            </p>
            <div className="pt-1">
              <span className="text-3xs font-mono text-zinc-500 uppercase block mb-1">{ed('rafc.value_chains')}</span>
              <div className="flex flex-wrap gap-1.5">
                {profile.keyManufacturedGoods.map((good, idx) => (
                  <span 
                    key={idx}
                    className="px-2 py-0.5 rounded-lg text-2xs font-medium bg-zinc-100 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200 border border-zinc-200/60 dark:border-zinc-700/60"
                  >
                    {good}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Cross-Border Trade Challenges */}
          <div className="p-5 rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white/60 dark:bg-black/20 space-y-2.5">
            <span className="text-2xs font-mono font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              {ed('rafc.bottlenecks')}
            </span>
            <ul className="space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
              {profile.challenges.map((chal, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                  <span>{chal}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* 2. Flagship Trade Corridors Selector Ribbon */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mr-2 flex items-center gap-1">
            <Truck className={`w-3.5 h-3.5 ${tonal.card.accentText}`} />
            {ed('rafc.select_corridor')}
          </span>
          {profile.corridors.map(c => {
            const isSelected = c.id === activeCorridor?.id;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedCorridorId(c.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                  isSelected
                    ? `${tonal.badge.bg} ${tonal.badge.border} ${tonal.badge.text} font-bold shadow-xs scale-[1.02]`
                    : 'bg-white/80 dark:bg-zinc-900/80 border-zinc-200/80 dark:border-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <span>{c.name}</span>
                <span className="text-3xs font-mono opacity-70 font-normal">
                  ({ed('rafc.km_fmt', { km: c.distanceKm })})
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Corridor Deep-Dive Card */}
        {activeCorridor && (
          <div 
            className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-8 space-y-6 shadow-sm transition-colors ${calmClass}`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-4">
              <div>
                <h4 className="font-extrabold text-lg text-zinc-900 dark:text-zinc-100 font-display">
                  {activeCorridor.name}
                </h4>
                <div className="flex flex-wrap items-center gap-1.5 mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                  <span className="font-mono font-semibold">{ed('rafc.connecting_nations')}</span>
                  {activeCorridor.connectingNations.map((nat, i) => (
                    <span 
                      key={i} 
                      className="px-2 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200 font-medium"
                    >
                      {nat}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono">
                <div className="text-right">
                  <span className="text-zinc-500 block text-3xs uppercase">{ed('rafc.annual_flow')}</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                    {activeCorridor.tradeVolumeAnnualUSD}
                  </span>
                </div>
                <div className="text-right border-l border-zinc-200 dark:border-zinc-800 pl-4">
                  <span className="text-zinc-500 block text-3xs uppercase">{ed('rafc.route_length')}</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200 text-sm">
                    {ed('rafc.km_fmt', { km: activeCorridor.distanceKm })}
                  </span>
                </div>
              </div>
            </div>

            {/* Strategic Notes & Tariff Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white/60 dark:bg-black/20 space-y-1.5 text-xs">
                <strong className="text-zinc-900 dark:text-zinc-100 font-bold flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                  {ed('rafc.tariff_status')}
                </strong>
                <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {activeCorridor.afcftaTariffStatus}
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white/60 dark:bg-black/20 space-y-1.5 text-xs">
                <strong className="text-zinc-900 dark:text-zinc-100 font-bold flex items-center gap-1.5">
                  <Sparkles className={`w-3.5 h-3.5 ${tonal.card.accentText}`} />
                  {ed('rafc.strategic_impact')}
                </strong>
                <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {activeCorridor.strategicNote}
                </p>
              </div>
            </div>

            {/* Key One-Stop Border Posts (OSBP) */}
            <div className="space-y-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-500" />
                {ed('rafc.osbp_heading')}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {activeCorridor.keyBorderPosts.map((post, idx) => (
                  <div 
                    key={idx}
                    className="p-3.5 rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white/70 dark:bg-black/20 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-zinc-900 dark:text-zinc-100">
                        {post.name}
                      </span>
                      <span className="text-3xs font-mono px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                        {post.type}
                      </span>
                    </div>
                    <div className="text-2xs text-zinc-500 font-mono">
                      {post.countries[0]} ↔ {post.countries[1]}
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-zinc-100 dark:border-zinc-800 text-2xs">
                      <span className="text-zinc-500">{ed('rafc.avg_clearance')}</span>
                      <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200">
                        {ed('rafc.hrs_fmt', { hrs: post.avgCrossingHours })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )}
</div>
);
};

export default RegionalAfcftaTradeSection;
