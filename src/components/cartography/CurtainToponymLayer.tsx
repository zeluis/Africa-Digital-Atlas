import React from 'react';
import { m, AnimatePresence } from 'motion/react';
import { BookOpen, ChevronLeft, ChevronRight, Crosshair, X } from 'lucide-react';
import { AFRICA_FINAL_TRANSFORM } from '../../data/africaFinalGeometry';
import {
  TOPONYM_CONCORDANCE_INDEX,
  ToponymConcordanceItem,
} from '../../data/preColonialKingdomsDetailed';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';

export interface CurtainToponymCrosshairsSvgProps {
  selectedToponymPin: ToponymConcordanceItem | null;
  onSelectToponymPin: (item: ToponymConcordanceItem) => void;
}

export const CurtainToponymCrosshairsSvg: React.FC<CurtainToponymCrosshairsSvgProps> = ({
  selectedToponymPin,
  onSelectToponymPin,
}) => {
  const e = useLocaleNamespace('editorial');
  return (
    <g id="toponymConcordanceCrosshairs" transform={AFRICA_FINAL_TRANSFORM} className="pointer-events-auto">
      {TOPONYM_CONCORDANCE_INDEX.map((item, idx) => {
        const [x, y] = item.svgCoordinates;
        const isSelected = selectedToponymPin?.antiqueName === item.antiqueName;

        return (
          <g
            key={`toponym-pin-${idx}-${item.antiqueName}`}
            data-pan-ignore="true"
            transform={`translate(${x}, ${y})`}
            tabIndex={0}
            role="button"
            aria-pressed={isSelected}
            aria-label={e('top_pin.pin_aria', { antique: item.antiqueName, modern: item.modernName, country: item.modernCountry })}
            className="cursor-pointer group pointer-events-auto focus:outline-none focus-visible:outline-none"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onSelectToponymPin(item);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                onSelectToponymPin(item);
              }
            }}
          >
            {/* Pulse beacon for selected */}
            {isSelected && (
              <circle cx="0" cy="0" r="140" fill="#f43f5e" opacity="0.3">
                <animate attributeName="r" values="100;320;100" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.45;0.05;0.45" dur="2s" repeatCount="indefinite" />
              </circle>
            )}

            {/* Outer crosshair reticle ring */}
            <circle
              cx="0"
              cy="0"
              r="120"
              stroke={isSelected ? '#f43f5e' : '#e11d48'}
              strokeWidth="16"
              strokeDasharray="32 20"
              fill="none"
              opacity={isSelected ? 1.0 : 0.85}
              className="group-hover:stroke-rose-400 group-focus-visible:stroke-amber-400 transition-colors"
            />

            {/* Crosshair reticle lines */}
            <line x1="-180" y1="0" x2="-80" y2="0" stroke={isSelected ? '#f43f5e' : '#e11d48'} strokeWidth="14" />
            <line x1="80" y1="0" x2="180" y2="0" stroke={isSelected ? '#f43f5e' : '#e11d48'} strokeWidth="14" />
            <line x1="0" y1="-180" x2="0" y2="-80" stroke={isSelected ? '#f43f5e' : '#e11d48'} strokeWidth="14" />
            <line x1="0" y1="80" x2="0" y2="180" stroke={isSelected ? '#f43f5e' : '#e11d48'} strokeWidth="14" />

            {/* Center Ruby Jewel Core */}
            <circle
              cx="0"
              cy="0"
              r="55"
              fill={isSelected ? '#e11d48' : '#be123c'}
              stroke="#ffffff"
              strokeWidth="14"
              className="drop-shadow-lg"
            />
            <circle cx="0" cy="0" r="18" fill="#ffffff" />

            {/* Toponym Label Tag */}
            <g transform="translate(0, 160)" className="pointer-events-none">
              <rect
                x={-(item.antiqueName.length * 28 + 140) / 2}
                y="-60"
                width={item.antiqueName.length * 28 + 140}
                height="120"
                rx="60"
                fill={isSelected ? '#881337' : '#0c0a09'}
                stroke={isSelected ? '#fb7185' : '#e11d48'}
                strokeWidth="10"
                opacity="0.94"
              />
              <text
                x="0"
                y="6"
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#ffffff"
                fontFamily="'Plus Jakarta Sans Variable', system-ui, sans-serif"
                fontSize="46"
                fontWeight="800"
              >
                {item.antiqueName}
              </text>
            </g>
          </g>
        );
      })}
    </g>
  );
};

export interface CurtainToponymPlacardProps {
  selectedToponymPin: ToponymConcordanceItem | null;
  onSelectToponymPin: (item: ToponymConcordanceItem | null) => void;
  onOpenConcordance: (antiqueName: string) => void;
}

export const CurtainToponymPlacard: React.FC<CurtainToponymPlacardProps> = ({
  selectedToponymPin,
  onSelectToponymPin,
  onOpenConcordance,
}) => {
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  const activeIdx = selectedToponymPin
    ? TOPONYM_CONCORDANCE_INDEX.findIndex((i) => i.antiqueName === selectedToponymPin.antiqueName)
    : -1;

  const handleStep = (delta: number) => {
    if (TOPONYM_CONCORDANCE_INDEX.length === 0) return;
    const base = activeIdx >= 0 ? activeIdx : 0;
    const nextIdx = (base + delta + TOPONYM_CONCORDANCE_INDEX.length) % TOPONYM_CONCORDANCE_INDEX.length;
    onSelectToponymPin(TOPONYM_CONCORDANCE_INDEX[nextIdx]);
  };

  return (
    <AnimatePresence>
      {selectedToponymPin && (
        <m.div
          data-pan-ignore="true"
          role="region"
          aria-label={e('top_pin.placard_aria', { antique: selectedToponymPin.antiqueName })}
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          onMouseDown={(e) => e.stopPropagation()}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 w-[92vw] max-w-xl p-4 rounded-2xl bg-stone-900 dark:bg-zinc-950 text-stone-100 border border-rose-500/50 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3 border-b border-stone-800 pb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0">
                <Crosshair className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-3xs font-mono uppercase tracking-wider text-rose-400 font-bold">
                  {e('top_pin.title')}
                  {activeIdx >= 0 ? ` · ${activeIdx + 1}/${TOPONYM_CONCORDANCE_INDEX.length}` : ''}
                </div>
                <h2 className="text-base font-serif font-bold text-stone-50 truncate">
                  {selectedToponymPin.antiqueName}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {TOPONYM_CONCORDANCE_INDEX.length > 1 && (
                <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-stone-800/80 border border-stone-700">
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    aria-label={e('top_pin.prev_aria')}
                    title={e('top_pin.prev_title')}
                    className="p-1 rounded hover:bg-stone-700 text-stone-300 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    aria-label={e('top_pin.next_aria')}
                    title={e('top_pin.next_title')}
                    className="p-1 rounded hover:bg-stone-700 text-stone-300 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                  >
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => onOpenConcordance(selectedToponymPin.antiqueName)}
                className="px-2.5 py-1 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/40 font-mono text-3xs font-bold transition-colors cursor-pointer flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <BookOpen className="w-3 h-3" aria-hidden="true" />
                <span>{tOr('cartography.concordance', 'Concordance')}</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectToponymPin(null)}
                aria-label={e('top_pin.close_aria')}
                className="p-1 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 py-3 text-xs">
            <div className="p-2.5 rounded-xl bg-stone-800/60 border border-stone-700/60">
              <div className="text-4xs font-mono uppercase text-stone-400 font-bold">{e('top_pin.modern_label')}</div>
              <div className="text-sm font-semibold text-emerald-300 mt-0.5">{selectedToponymPin.modernName}</div>
              <div className="text-2xs text-stone-300">{selectedToponymPin.modernCountry}</div>
            </div>

            <div className="p-2.5 rounded-xl bg-stone-800/60 border border-stone-700/60">
              <div className="text-4xs font-mono uppercase text-stone-400 font-bold">{e('top_pin.indigenous_label')}</div>
              <div className="text-sm font-semibold text-amber-300 mt-0.5">{selectedToponymPin.indigenousName}</div>
              <div className="text-3xs font-mono text-stone-400 mt-0.5">
                {selectedToponymPin.coordinates[0].toFixed(2)}°N, {selectedToponymPin.coordinates[1].toFixed(2)}°E
              </div>
            </div>
          </div>

          <p className="text-xs text-stone-300 leading-relaxed font-sans bg-black/30 p-2.5 rounded-xl border border-stone-800/80">
            {selectedToponymPin.note}
          </p>

          <div className="mt-2 text-3xs font-mono text-stone-400 flex items-center justify-between">
            <span className="truncate">{tOr('slave_trade.source_label', 'Source:')} {selectedToponymPin.plateSource}</span>
            <span className="uppercase tracking-wider px-1.5 py-0.5 rounded bg-stone-800 text-stone-300 font-bold">
              {selectedToponymPin.category}
            </span>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
};

export const CurtainToponymLayer = CurtainToponymPlacard;
export default CurtainToponymPlacard;
