import React, { useState, useEffect } from 'react';
import { m } from 'motion/react';
import { TradeCorridorPath } from '../../data/preColonialKingdomsDetailed';
import { speakAcademicNarration, stopAfriataSpeech } from '../../utils/afriataVoiceEngine';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard';
import { useLocaleNamespace } from '../../i18n/LanguageContext';
import { 
  Compass, 
  MapPin, 
  Coins, 
  Sparkles, 
  Quote, 
  Check, 
  Copy, 
  Volume2, 
  VolumeX, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  ArrowRight, 
  TrendingUp, 
  Ship, 
  Wind, 
  Anchor,
  Milestone,
  Crosshair
} from 'lucide-react';

export interface TradeCorridorDetailPanelProps {
  corridor: TradeCorridorPath;
  allCorridors?: TradeCorridorPath[];
  isFilmstripOpen?: boolean;
  onClose: () => void;
  onSelectCorridor?: (corridor: TradeCorridorPath) => void;
  onRecenterMap?: (corridor: TradeCorridorPath) => void;
  onNavigateToKingdom?: (kingdomId: string) => void;
}

type CorridorTabKey = 'overview' | 'waypoints' | 'archival' | 'modern';

export const TradeCorridorDetailPanel: React.FC<TradeCorridorDetailPanelProps> = ({
  corridor,
  allCorridors = [],
  isFilmstripOpen = false,
  onClose,
  onSelectCorridor,
  onRecenterMap,
  onNavigateToKingdom
}) => {
  const _er = useLocaleNamespace('editorial');
  const e = (k: string, f?: string) => _er(`cartography.${k}`, f);
  const [activeTab, setActiveTab] = useState<CorridorTabKey>('overview');
  const { copied: copiedCitation, liveAnnouncement, copyToClipboard } = useCopyToClipboard({ resetMs: 2400 });
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const currentIndex = allCorridors.findIndex(c => c.id === corridor.id);
  const totalCount = allCorridors.length;

  // Stop audio playback on unmount or corridor change
  useEffect(() => {
    return () => {
      stopAfriataSpeech();
    };
  }, [corridor.id]);

  const handlePrev = () => {
    if (totalCount === 0 || !onSelectCorridor) return;
    const nextIdx = (currentIndex - 1 + totalCount) % totalCount;
    onSelectCorridor(allCorridors[nextIdx]);
  };

  const handleNext = () => {
    if (totalCount === 0 || !onSelectCorridor) return;
    const nextIdx = (currentIndex + 1) % totalCount;
    onSelectCorridor(allCorridors[nextIdx]);
  };

  const handleSpeak = () => {
    if (isSpeaking) {
      stopAfriataSpeech();
      setIsSpeaking(false);
      return;
    }

    const narration = `${corridor.name}. Major trade corridor of the ${corridor.kingdomName || 'pre-colonial era'}. Primary commodity: ${corridor.commodity}. Active during centuries ${corridor.activeCenturies.join(', ')}. ${corridor.volumeDescription || ''}`;
    speakAcademicNarration({
      text: narration,
      playChime: true,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false)
    });
  };

  const handleCopyCitation = async () => {
    const text = `Archival Cartography Record: ${corridor.name} (${corridor.historicalPeriod || corridor.activeCenturies.map(c => `${c}th c.`).join(', ')}). Commodity: ${corridor.commodity}. Trajectory: ${corridor.startName} to ${corridor.endName}. Africa Data Atlas Cartographic Corpus.`;
    await copyToClipboard(text, 'citation', e('corridor_copied_announce'));
  };

  const getTransportBadge = (mode?: string) => {
    switch (mode) {
      case 'maritime_dhow':
        return { label: e('corridor_mode_dhow'), icon: Ship, color: 'text-cyan-700 dark:text-cyan-400 bg-cyan-100 dark:bg-cyan-950/80 border-cyan-300 dark:border-cyan-800/60' };
      case 'camel_caravan':
        return { label: e('corridor_mode_camel'), icon: Wind, color: 'text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/80 border-amber-300 dark:border-amber-800/60' };
      case 'riverine_flotilla':
        return { label: e('corridor_mode_river'), icon: Anchor, color: 'text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/80 border-emerald-300 dark:border-emerald-800/60' };
      case 'cavalry_corridor':
        return { label: e('corridor_mode_cavalry'), icon: Milestone, color: 'text-purple-700 dark:text-purple-400 bg-purple-100 dark:bg-purple-950/80 border-purple-300 dark:border-purple-800/60' };
      default:
        return { label: e('corridor_mode_porter'), icon: MapPin, color: 'text-amber-800 dark:text-amber-300 bg-stone-100 dark:bg-stone-900 border-stone-300 dark:border-stone-700' };
    }
  };

  const transportInfo = getTransportBadge(corridor.transportMode);
  const TransportIcon = transportInfo.icon;

  // Filmstrip responsive offset: right at the edge of the thumbnail filmstrip (230px + 16px) or at left edge
  const filmstripOffsetClass = isFilmstripOpen
    ? 'left-[246px]'
    : 'left-4 sm:left-6';

  return (
    <m.div
      initial={{ opacity: 0, y: 35, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 35, scale: 0.96 }}
      transition={{ type: 'spring', damping: 28, stiffness: 320 }}
      className={`absolute bottom-4 ${filmstripOffsetClass} z-30 w-[360px] sm:w-[420px] md:w-[450px] max-w-[calc(100vw-32px)] max-h-[min(72vh,560px)] rounded-3xl bg-parchment-cream dark:bg-[#181614] text-stone-900 dark:text-stone-100 border border-parchment-border dark:border-parchment-border-dark shadow-2xl overflow-hidden flex flex-col font-sans select-none transition-[left,width,max-width] duration-300 ease-out`}
      style={{
        boxShadow: `0 20px 50px -10px ${corridor.color}33, 0 0 0 1px ${corridor.color}40`
      }}
    >
      {/* Top Ambient Glow Header */}
      <svg className="h-1.5 w-full block shrink-0" viewBox="0 0 100 4" preserveAspectRatio="none" aria-hidden="true">
        <rect width="100" height="4" fill={corridor.color} />
      </svg>

      {/* Main Header */}
      <div className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-parchment-border dark:border-parchment-border-dark flex items-start justify-between gap-3 bg-white/[0.02]">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap text-3xs font-mono">
            <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              <svg width="8" height="8" viewBox="0 0 8 8" className="shrink-0" aria-hidden="true">
                <circle cx="4" cy="4" r="4" fill={corridor.color} />
              </svg>
              <Coins className="w-3 h-3" aria-hidden="true" />
              <span>{e('corridor_commodity_badge').replace('{commodity}', corridor.commodity.toUpperCase())}</span>
            </span>
            <span className="text-stone-400" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-bold text-stone-700 dark:text-stone-300">
              <TransportIcon className="w-3 h-3" />
              <span>{transportInfo.label}</span>
            </span>

            {corridor.activeCenturies && (
              <span className="text-stone-500 dark:text-stone-400">
                · {e('corridor_centuries').replace('{centuries}', corridor.activeCenturies.map(c => `${c}th`).join(', '))}
              </span>
            )}
          </div>

          <h3 className="text-base sm:text-lg font-serif font-bold text-stone-900 dark:text-white tracking-tight leading-snug">
            {corridor.name}
          </h3>

          <div className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
            <span className="text-stone-600 dark:text-stone-300 font-medium">{e('corridor_origin', 'Origin')}:</span>
            <span className="text-amber-700 dark:text-amber-300 font-semibold">{corridor.startName}</span>
            <ArrowRight className="w-3 h-3 text-stone-400" />
            <span className="text-stone-600 dark:text-stone-300 font-medium">{e('corridor_terminus', 'Terminus')}:</span>
            <span className="text-cyan-700 dark:text-cyan-300 font-semibold">{corridor.endName}</span>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="flex items-center gap-1 shrink-0 pt-0.5">
          <span className="sr-only" role="status" aria-live="polite">{liveAnnouncement}</span>
          {totalCount > 1 && (
            <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-stone-100 dark:bg-white/5 border border-stone-200 dark:border-stone-800">
              <button
                type="button"
                onClick={handlePrev}
                className="p-1 rounded-lg text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200 dark:hover:bg-white/10 transition-colors cursor-pointer"
                title={e('corridor_prev')}
                aria-label={e('corridor_prev')}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-3xs font-mono font-bold text-stone-700 dark:text-stone-300 px-1 font-tabular">
                {currentIndex + 1}/{totalCount}
              </span>
              <button
                type="button"
                onClick={handleNext}
                className="p-1 rounded-lg text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200 dark:hover:bg-white/10 transition-colors cursor-pointer"
                title={e('corridor_next')}
                aria-label={e('corridor_next')}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {onRecenterMap && (
            <button
              type="button"
              onClick={() => onRecenterMap(corridor)}
              className="p-1.5 rounded-xl bg-stone-100 dark:bg-white/5 border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200 dark:hover:bg-white/10 transition-colors cursor-pointer"
              title={e('corridor_recenter')}
              aria-label={e('corridor_recenter')}
            >
              <Crosshair className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={handleSpeak}
            className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
              isSpeaking 
                ? 'bg-amber-500/20 border-amber-500/60 text-amber-600 dark:text-amber-300 motion-safe:animate-pulse' 
                : 'bg-stone-100 dark:bg-white/5 border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200 dark:hover:bg-white/10'
            }`}
            title={isSpeaking ? e('corridor_stop_audio') : e('corridor_play_audio')}
            aria-label={isSpeaking ? e('corridor_stop_audio') : e('corridor_play_audio')}
          >
            {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={handleCopyCitation}
            className="p-1.5 rounded-xl bg-stone-100 dark:bg-white/5 border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title={e('copy_citation')}
            aria-label={e('copy_citation')}
          >
            {copiedCitation ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-stone-100 dark:bg-white/5 border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title={e('corridor_close_title')}
            aria-label={e('corridor_close_title')}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tabs Row */}
      <div className="px-4 pt-2 border-b border-parchment-border dark:border-parchment-border-dark flex items-center gap-1 overflow-x-auto custom-scrollbar bg-black/5 dark:bg-black/20">
        {[
          { key: 'overview', label: e('corridor_tab_overview', 'Route Overview'), icon: Compass },
          { key: 'waypoints', label: e('corridor_tab_waypoints', 'Waypoints ({count})').replace('{count}', String(corridor.keyStops?.length || corridor.points.length)), icon: MapPin },
          { key: 'archival', label: e('corridor_tab_archival', 'Archival Account'), icon: Quote },
          { key: 'modern', label: e('corridor_tab_modern', 'Modern Legacy'), icon: TrendingUp }
        ].map(tab => {
          const TabIcon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as CorridorTabKey)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-bold rounded-t-xl transition-all cursor-pointer whitespace-nowrap border-b-2 ${
                isActive
                  ? 'border-amber-600 dark:border-amber-400 text-amber-700 dark:text-amber-300 bg-white/40 dark:bg-white/5'
                  : 'border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-white/20'
              }`}
            >
              <TabIcon className="w-3 h-3" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      <div className="p-4 sm:p-5 max-h-[46vh] sm:max-h-[50vh] overflow-y-auto custom-scrollbar text-xs leading-relaxed space-y-4">
        {/* 1. OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-3.5">
            <div className="p-3 rounded-2xl bg-stone-100/80 dark:bg-white/[0.03] border border-stone-200 dark:border-stone-800/80 space-y-2">
              <span className="text-3xs font-mono uppercase font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>{e('corridor_econ_heading')}</span>
              </span>
              <p className="text-stone-800 dark:text-stone-300 font-serif text-[12.5px] leading-relaxed">
                {corridor.volumeDescription}
              </p>
              {corridor.economicSignificance && (
                <p className="text-stone-600 dark:text-stone-400 text-2xs border-t border-stone-200 dark:border-stone-800/60 pt-2">
                  <strong className="text-stone-800 dark:text-stone-300">{e('corridor_imperial_sig')}</strong> {corridor.economicSignificance}
                </p>
              )}
            </div>

            {/* Cargo Goods Badges */}
            {corridor.cargoTypes && corridor.cargoTypes.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-3xs font-mono uppercase font-bold text-stone-500 dark:text-stone-400">
                  {e('corridor_cargo_heading')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {corridor.cargoTypes.map((cargo, idx) => (
                    <span 
                      key={idx}
                      className="px-2.5 py-1 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-800 dark:text-amber-200/90 text-2xs font-medium shadow-2xs"
                    >
                      ● {cargo}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Associated Empire CTA */}
            {corridor.kingdomName && (
              <div className="p-3 rounded-2xl bg-purple-500/10 dark:bg-gradient-to-r dark:from-purple-950/40 dark:to-stone-900/40 border border-purple-500/30 dark:border-purple-900/40 flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="text-3xs font-mono text-purple-700 dark:text-purple-300 font-bold uppercase">{e('corridor_associated_realm')}</span>
                  <div className="text-xs font-serif font-bold text-purple-900 dark:text-purple-100">{corridor.kingdomName}</div>
                </div>
                {onNavigateToKingdom && corridor.kingdomId && (
                  <button
                    type="button"
                    onClick={() => onNavigateToKingdom(corridor.kingdomId!)}
                    className="px-3 py-1.5 rounded-xl bg-purple-700 hover:bg-purple-600 text-white font-mono text-2xs font-bold transition-all flex items-center gap-1 cursor-pointer active:scale-95 shadow-xs"
                  >
                    <span>{e('corridor_inspect_realm', 'Inspect Realm')}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* 2. WAYPOINTS & ROUTE TAB */}
        {activeTab === 'waypoints' && (
          <div className="space-y-3">
            <div className="text-2xs font-mono text-stone-500 dark:text-stone-400">
              {e('corridor_waypoints_intro').replace('{name}', corridor.name)}
            </div>

            <div className="space-y-2 relative before:absolute before:left-3.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-stone-200 dark:before:bg-stone-800">
              {corridor.keyStops && corridor.keyStops.length > 0 ? (
                corridor.keyStops.map((stop, idx) => (
                  <div key={idx} className="relative flex items-start gap-3 pl-1 group">
                    <div className="w-6 h-6 rounded-full bg-stone-100 dark:bg-stone-900 border-2 border-amber-500 text-amber-700 dark:text-amber-400 text-3xs font-mono font-bold flex items-center justify-center shrink-0 z-10 group-hover:scale-110 transition-transform">
                      {idx + 1}
                    </div>
                    <div className="flex-1 p-2.5 rounded-xl bg-stone-100/70 dark:bg-white/[0.02] border border-stone-200 dark:border-stone-800/70 space-y-0.5 hover:border-amber-500/40 transition-colors">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif font-bold text-stone-900 dark:text-stone-100 text-xs">{stop.name}</span>
                        {stop.modernCountry && (
                          <span className="text-4xs font-mono px-2 py-0.5 rounded-md bg-stone-200/80 dark:bg-stone-900 text-amber-800 dark:text-amber-400 border border-stone-300 dark:border-stone-800">
                            {stop.modernCountry}
                          </span>
                        )}
                      </div>
                      <p className="text-2xs text-stone-600 dark:text-stone-400">{stop.role}</p>
                    </div>
                  </div>
                ))
              ) : (
                corridor.points.map((pt, idx) => (
                  <div key={idx} className="relative flex items-start gap-3 pl-1">
                    <div className="w-6 h-6 rounded-full bg-stone-100 dark:bg-stone-900 border-2 border-stone-400 dark:border-stone-700 text-stone-700 dark:text-stone-300 text-3xs font-mono font-bold flex items-center justify-center shrink-0 z-10">
                      {idx + 1}
                    </div>
                    <div className="flex-1 p-2 rounded-xl bg-stone-100/70 dark:bg-white/[0.02] border border-stone-200 dark:border-stone-800 font-mono text-2xs text-stone-700 dark:text-stone-300">
                      {e('corridor_waypoint_seg').replace('{idx}', String(idx + 1)).replace('{x}', String(pt[0])).replace('{y}', String(pt[1]))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 3. ARCHIVAL ACCOUNT TAB */}
        {activeTab === 'archival' && (
          <div className="space-y-3.5">
            {corridor.historicalQuote ? (
              <div className="p-4 rounded-2xl bg-amber-500/10 dark:bg-amber-950/20 border border-amber-500/30 dark:border-amber-800/40 space-y-2">
                <Quote className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <blockquote className="font-serif italic text-amber-950 dark:text-amber-100 text-[13px] leading-relaxed">
                  "{corridor.historicalQuote.text}"
                </blockquote>
                <div className="text-2xs font-mono text-amber-800 dark:text-amber-400/90 pt-1 border-t border-amber-500/20 dark:border-amber-800/30 flex items-center justify-between">
                  <span>— {corridor.historicalQuote.author}</span>
                  <span>{corridor.historicalQuote.source} ({corridor.historicalQuote.year})</span>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-stone-100 dark:bg-white/[0.02] border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400">
                {e('corridor_archival_fallback')}
              </div>
            )}

            <div className="p-3 rounded-xl bg-stone-100/70 dark:bg-white/[0.02] border border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 space-y-1">
              <span className="text-3xs font-mono uppercase font-bold text-stone-500 dark:text-stone-400">{e('corridor_grounding_heading')}</span>
              <p className="text-2xs text-stone-600 dark:text-stone-400 font-serif">
                {e('corridor_grounding_body')}
              </p>
            </div>
          </div>
        )}

        {/* 4. MODERN ECONOMIC LEGACY TAB */}
        {activeTab === 'modern' && (
          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 dark:bg-emerald-950/20 border border-emerald-500/30 dark:border-emerald-800/40 space-y-1.5">
              <span className="text-3xs font-mono uppercase font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                <span>{e('corridor_modern_heading')}</span>
              </span>
              <p className="text-[12.5px] font-serif text-emerald-950 dark:text-emerald-100 leading-relaxed">
                {corridor.modernLegacy || e('corridor_modern_fallback')}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-stone-100/70 dark:bg-white/[0.02] border border-stone-200 dark:border-stone-800 text-2xs text-stone-600 dark:text-stone-400 space-y-1">
              <span className="text-3xs font-mono text-stone-700 dark:text-stone-300 font-bold uppercase">{e('corridor_afcfta_heading')}</span>
              <p>
                {e('corridor_afcfta_body')}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer Status Bar */}
      <div className="px-4 py-2.5 sm:px-5 bg-stone-100 dark:bg-black/40 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between text-3xs font-mono text-stone-500 dark:text-stone-400">
        <span>{e('corridor_footer_space')}</span>
        <span className="text-amber-600 dark:text-amber-400 font-bold">{e('corridor_flow_badge').replace('{dir}', corridor.flowDirection.toUpperCase())}</span>
      </div>
    </m.div>
  );
};

export default TradeCorridorDetailPanel;
