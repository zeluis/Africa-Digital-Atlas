import React from 'react';
import { Anchor, X } from 'lucide-react';
import type { NauticalPortItem } from './nauticalPortsData';
import { useTOr } from '../../i18n/LanguageContext';

export interface OceanCurrentPortDossierProps {
  activePort: NauticalPortItem;
  isPinned: boolean;
  isLight: boolean;
  pctX: number;
  pctY: number;
  isLeftHalf: boolean;
  onUnpin: () => void;
}

const PORT_LABEL_COLOR_CLASS: Record<string, { light: string; dark: string }> = {
  '#064E3B': { light: 'text-emerald-950', dark: 'text-emerald-200' },
  '#134E4A': { light: 'text-teal-950', dark: 'text-teal-200' },
  '#14532D': { light: 'text-green-950', dark: 'text-green-200' },
  '#581C87': { light: 'text-purple-950', dark: 'text-purple-200' },
  '#701A75': { light: 'text-fuchsia-950', dark: 'text-fuchsia-200' },
  '#7C2D12': { light: 'text-orange-950', dark: 'text-orange-200' },
  '#7F1D1D': { light: 'text-red-950', dark: 'text-red-200' },
  '#831843': { light: 'text-pink-950', dark: 'text-pink-200' },
  '#991B1B': { light: 'text-red-900', dark: 'text-red-200' },
};

const PORT_DARK_LABEL_CLASS: Record<string, string> = {
  '#86EFAC': 'text-green-300',
  '#99F6E4': 'text-teal-200',
  '#A7F3D0': 'text-emerald-200',
  '#BBF7D0': 'text-green-200',
  '#E9D5FF': 'text-purple-200',
  '#F5D0FE': 'text-fuchsia-200',
  '#FBCFE8': 'text-pink-200',
  '#FCA5A5': 'text-red-300',
  '#FECACA': 'text-red-200',
  '#FED7AA': 'text-orange-200',
};

const PORT_DOT_BG_CLASS: Record<string, string> = {
  '#059669': 'bg-emerald-600',
  '#0D9488': 'bg-teal-600',
  '#0F766E': 'bg-teal-700',
  '#10B981': 'bg-emerald-500',
  '#15803D': 'bg-green-700',
  '#16A34A': 'bg-green-600',
  '#9333EA': 'bg-purple-600',
  '#C026D3': 'bg-fuchsia-600',
  '#D900D8': 'bg-fuchsia-600',
  '#DB2777': 'bg-pink-600',
  '#DC2626': 'bg-red-600',
  '#EA580C': 'bg-orange-600',
  '#EF4444': 'bg-red-500',
};

export const OceanCurrentPortDossier: React.FC<OceanCurrentPortDossierProps> = ({
  activePort,
  isPinned,
  isLight,
  pctX,
  pctY,
  isLeftHalf,
  onUnpin,
}) => {
  const tOr = useTOr();
  const labelColorClass = isLight
    ? PORT_LABEL_COLOR_CLASS[activePort.labelColorLight]?.light || 'text-slate-900'
    : PORT_DARK_LABEL_CLASS[activePort.labelColorDark] || 'text-slate-50';

  const dotBgClass = PORT_DOT_BG_CLASS[activePort.dotColor] || 'bg-cyan-500';

  return (
    <div
      style={{
        left: isLeftHalf ? `clamp(14px, calc(${pctX}% + 22px), calc(100% - 370px))` : undefined,
        right: !isLeftHalf ? `clamp(14px, calc(${100 - pctX}% + 22px), calc(100% - 370px))` : undefined,
        top: `clamp(84px, calc(${pctY}% - 70px), calc(100% - 320px))`,
      }}
      className={`absolute z-30 pointer-events-auto p-4 rounded-2xl border-2 shadow-2xl text-left w-80 sm:w-92 font-sans text-xs transition-all duration-300 ease-out animate-in fade-in duration-200 ${
        isLight
          ? 'bg-white border-stone-400 text-stone-950 shadow-2xl'
          : 'bg-[#060D1A] border-cyan-500/60 text-white shadow-2xl'
      }`}
    >
      {/* Card Header */}
      <div
        className={`flex items-center justify-between gap-2 pb-2.5 border-b ${
          isLight ? 'border-stone-200' : 'border-slate-800'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
              isLight ? 'bg-cyan-50 border-cyan-300 text-cyan-800' : 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300'
            }`}
          >
            <Anchor className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </div>
          <svg width="8" height="8" viewBox="0 0 8 8" className="shrink-0" aria-hidden="true">
            <circle cx="4" cy="4" r="4" fill={activePort.dotColor} />
          </svg>
          <span
            className={`font-serif font-black text-sm sm:text-base tracking-tight truncate ${
              isLight ? 'text-stone-950' : 'text-slate-50'
            }`}
          >
            {activePort.name}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {isPinned && (
            <button
              type="button"
              onClick={onUnpin}
              className={`p-1 rounded-lg transition-colors cursor-pointer ${
                isLight
                  ? 'hover:bg-stone-200 text-stone-700 hover:text-stone-950'
                  : 'hover:bg-white/10 text-slate-400 hover:text-white'
              }`}
              title={tOr('cartography.unpin_port', 'Unpin Port Dossier')}
              aria-label={tOr('cartography.unpin_port', 'Unpin Port Dossier')}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Classification & Role Metadata */}
      <div className="mt-2.5 flex items-center justify-between gap-2 text-3xs font-mono">
        <span
          className={`inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-3xs font-mono ${labelColorClass}`}
        >
          <span className={`w-2 h-2 rounded-xs shrink-0 ${dotBgClass}`} aria-hidden="true" />
          {activePort.regionLabel}
        </span>

        <span className={`font-mono font-bold text-3xs ${isLight ? 'text-stone-700' : 'text-slate-400'}`}>
          {isPinned ? tOr('cartography.pinned_caps', 'PINNED') : tOr('cartography.click_to_pin', 'CLICK TO PIN')}
        </span>
      </div>

      {/* Historical Description */}
      <p className={`text-xs mt-2.5 leading-relaxed font-sans font-medium ${isLight ? 'text-stone-900' : 'text-slate-200'}`}>
        {activePort.note}
      </p>

      {/* Middle Passage Key Statistics */}
      <div
        className={`mt-3 pt-2.5 border-t space-y-1.5 font-mono text-2xs ${
          isLight ? 'border-stone-200' : 'border-slate-800'
        }`}
      >
        {activePort.middlePassageDuration && (
          <div className="flex items-center justify-between gap-2">
            <span className={`text-3xs uppercase font-black ${isLight ? 'text-stone-900' : 'text-slate-300'}`}>
              {tOr('cartography.transit_window', 'Transit Window')}:
            </span>
            <span className={`font-black text-right ${isLight ? 'text-amber-800' : 'text-amber-300'}`}>
              {activePort.middlePassageDuration}
            </span>
          </div>
        )}

        {activePort.primaryDestination && (
          <div className="flex items-baseline justify-between gap-2">
            <span className={`text-3xs uppercase font-black shrink-0 ${isLight ? 'text-stone-900' : 'text-slate-300'}`}>
              {tOr('cartography.corridor_target', 'Corridor / Target')}:
            </span>
            <span className={`font-bold text-right truncate ${isLight ? 'text-cyan-900' : 'text-cyan-300'}`}>
              {activePort.primaryDestination}
            </span>
          </div>
        )}

        {activePort.historicalEmbarkations && (
          <div className="flex items-center justify-between gap-2">
            <span className={`text-3xs uppercase font-black ${isLight ? 'text-stone-900' : 'text-slate-300'}`}>
              {tOr('cartography.historical_volume', 'Historical Volume')}:
            </span>
            <span className={`font-black text-right ${isLight ? 'text-rose-800' : 'text-rose-300'}`}>
              {activePort.historicalEmbarkations}
            </span>
          </div>
        )}

        <div
          className={`flex items-center justify-between gap-2 pt-1.5 border-t text-3xs font-bold ${
            isLight ? 'border-stone-200 text-stone-800' : 'border-slate-800 text-slate-400'
          }`}
        >
          <span>{tOr('cartography.lat_short', 'Lat')}: {activePort.lat.toFixed(2)}°</span>
          <span>{tOr('cartography.lng_short', 'Lng')}: {activePort.lng.toFixed(2)}°</span>
        </div>
      </div>
    </div>
  );
};

export default OceanCurrentPortDossier;
