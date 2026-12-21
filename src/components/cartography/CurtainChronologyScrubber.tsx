import React from 'react';
import { m, AnimatePresence } from 'motion/react';
import { History } from 'lucide-react';
import { PRE_COLONIAL_ENTITIES } from '../../data/archivalCartographyData';
import { CHRONOLOGY_MILESTONES } from '../../data/historicalToponymsData';
import { useTOr } from '../../i18n/LanguageContext';

export interface CurtainChronologyScrubberProps {
  isOpen: boolean;
  selectedYear: number | null;
  onSelectYear: (year: number | null) => void;
  dimInactiveKingdoms: boolean;
  onToggleDimInactive: () => void;
  isEntityActiveInChronology: (entityId: string) => boolean;
}

const ERA_PRESETS: Array<{ year: number; label: string }> = [
  { year: 350, label: '350 CE (Aksum)' },
  { year: 800, label: '800 CE (Kanem)' },
  { year: 1250, label: '1250 CE (Mali)' },
  { year: 1350, label: '1350 CE (Zimbabwe)' },
  { year: 1500, label: '1500 CE (Songhai/Kongo)' },
  { year: 1650, label: '1650 CE (Oyo/Benin)' },
  { year: 1750, label: '1750 CE (Ashanti/Dahomey)' },
];

export const CurtainChronologyScrubber: React.FC<CurtainChronologyScrubberProps> = ({
  isOpen,
  selectedYear,
  onSelectYear,
  dimInactiveKingdoms,
  onToggleDimInactive,
  isEntityActiveInChronology,
}) => {
  const tOr = useTOr();

  return (
    <AnimatePresence>
      {isOpen && (
        <m.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="w-full pt-1.5 pb-1 border-t border-purple-500/25 bg-purple-500/10 dark:bg-purple-950/30 px-3 rounded-xl flex flex-col gap-1.5 overflow-hidden"
        >
          <div className="flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <History className="w-3.5 h-3.5 text-purple-700 dark:text-purple-300" aria-hidden="true" />
              <span className="text-3xs font-mono font-bold text-purple-950 dark:text-purple-200">
                {tOr('cartography.chron_heading', 'Dynastic Chronology Scrubber')} · {selectedYear ? `${selectedYear} CE` : tOr('cartography.chron_all_long', 'All Eras (100–1900 CE)')}
              </span>
            </div>

            {/* Quick Era Presets */}
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
              <button
                type="button"
                onClick={() => onSelectYear(null)}
                className={`px-2 py-0.5 rounded-lg text-4xs font-mono font-bold transition-all cursor-pointer ${
                  selectedYear === null
                    ? 'bg-purple-700 text-white shadow-2xs'
                    : 'bg-white/80 dark:bg-stone-900/80 text-stone-700 dark:text-stone-300 hover:bg-purple-100 dark:hover:bg-purple-900/50'
                }`}
              >
                {tOr('cartography.chron_all_eras', 'All Eras')}
              </button>
              {ERA_PRESETS.map((p) => (
                <button
                  key={p.year}
                  type="button"
                  onClick={() => onSelectYear(p.year)}
                  className={`px-2 py-0.5 rounded-lg text-4xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap ${
                    selectedYear === p.year
                      ? 'bg-purple-700 text-white shadow-2xs'
                      : 'bg-white/80 dark:bg-stone-900/80 text-stone-700 dark:text-stone-300 hover:bg-purple-100 dark:hover:bg-purple-900/50'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleDimInactive}
              className="text-4xs font-mono text-purple-700 dark:text-purple-300 hover:underline cursor-pointer hidden lg:inline"
            >
              {dimInactiveKingdoms
                ? tOr('cartography.chron_mode_dim', 'Mode: Dim Inactive')
                : tOr('cartography.chron_mode_hide', 'Mode: Hide Inactive')}
            </button>
          </div>

          {/* Slider Bar */}
          <div className="flex items-center gap-3 w-full">
            <span className="text-4xs font-mono font-bold text-stone-500">100 CE</span>
            <input
              type="range"
              min="100"
              max="1900"
              step="25"
              aria-label={tOr('cartography.chron_slider_aria', 'Dynastic chronology year slider')}
              value={selectedYear ?? 1350}
              onChange={(e) => onSelectYear(Number(e.target.value))}
              className="flex-1 accent-purple-600 h-1.5 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
            />
            <span className="text-4xs font-mono font-bold text-stone-500">1900 CE</span>
          </div>

          {/* Contextual Milestone Banner */}
          {selectedYear && (
            <div className="text-3xs font-serif text-purple-950 dark:text-purple-100 bg-white/80 dark:bg-stone-900/80 px-2.5 py-1 rounded-lg border border-purple-200/60 dark:border-purple-800/50 flex items-center justify-between">
              <span>
                {(() => {
                  const activeCount = PRE_COLONIAL_ENTITIES.filter((e) => isEntityActiveInChronology(e.id)).length;
                  const activeLabel = `${activeCount} ${tOr('cartography.chron_kingdoms_active', 'kingdoms active in')} ${selectedYear} CE`;
                  if (CHRONOLOGY_MILESTONES.length === 0) {
                    return activeLabel;
                  }
                  const closestMilestone = CHRONOLOGY_MILESTONES.reduce((prev, curr) =>
                    Math.abs(curr.year - selectedYear) < Math.abs(prev.year - selectedYear) ? curr : prev
                  );
                  return `${activeLabel} • ${closestMilestone.title}: ${closestMilestone.desc}`;
                })()}
              </span>
              <button
                type="button"
                onClick={() => onSelectYear(null)}
                className="text-4xs font-mono text-purple-700 dark:text-purple-300 hover:underline ml-2 cursor-pointer"
              >
                {tOr('mosaic.clear_filter', 'Clear Filter')}
              </button>
            </div>
          )}
        </m.div>
      )}
    </AnimatePresence>
  );
};

export default CurtainChronologyScrubber;
