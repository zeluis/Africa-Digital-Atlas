import React, { useEffect, useRef } from 'react';
import { Compass, Sparkles, Dna, Landmark } from 'lucide-react';
import { SelectedEntityData } from './afriataExplorerMaps';
import { useTOr } from '../../i18n/LanguageContext';

export interface ExplorerDockCohortsPanelProps {
  activeTastLayer: 'all' | 'first' | 'second' | 'third';
  setActiveTastLayer: React.Dispatch<React.SetStateAction<'all' | 'first' | 'second' | 'third'>>;
  silhouetteGlowEnabled: boolean;
  setSilhouetteGlowEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  isTerritoryAlignmentEnabled: boolean;
  setIsTerritoryAlignmentEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  selectedEntity: SelectedEntityData | null;
  panToCoordinates: (x: number, y: number, zoom?: number, options?: { xOffset?: number }) => void;
  resetTerritoryDisplacements: () => void;
  alignCountryGeometryUnderLabel: (countryName: string) => void;
  onNavigateToMolecular?: () => void;
  onNavigateToFoundations?: () => void;
  onSelectReport?: (reportId: string) => void;
  tOr: ReturnType<typeof useTOr>;
  ed: (k: string, f?: string) => string;
}

export const ExplorerDockCohortsPanel: React.FC<ExplorerDockCohortsPanelProps> = ({
  activeTastLayer,
  setActiveTastLayer,
  silhouetteGlowEnabled,
  setSilhouetteGlowEnabled,
  isTerritoryAlignmentEnabled,
  setIsTerritoryAlignmentEnabled,
  selectedEntity,
  panToCoordinates,
  resetTerritoryDisplacements,
  alignCountryGeometryUnderLabel,
  onNavigateToMolecular,
  onNavigateToFoundations,
  onSelectReport,
  tOr,
  ed,
}) => {
  const alignTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (alignTimerRef.current !== null) {
        window.clearTimeout(alignTimerRef.current);
      }
    };
  }, []);

  return (
    <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-3">
      <div className="space-y-1.5">
        <span className="text-3xs font-bold uppercase tracking-wider font-mono text-stone-600 dark:text-stone-400 block">
          {ed('dock_cohorts_heading')}
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTastLayer('all')}
            className={`px-2 py-1.5 rounded-xl text-3xs font-mono font-bold transition-all cursor-pointer text-center ${
              activeTastLayer === 'all'
                ? 'bg-purple-700 text-white shadow-2xs'
                : 'bg-purple-500/15 hover:bg-purple-500/25 text-purple-900 dark:text-purple-200 border border-purple-500/35'
            }`}
          >
            {ed('dock_all_cohorts')}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTastLayer('first');
              panToCoordinates(2011.6, 2397.0, 2.0);
            }}
            className={`px-2 py-1.5 rounded-xl text-3xs font-mono font-bold transition-all cursor-pointer text-center truncate ${
              activeTastLayer === 'first'
                ? 'bg-[#04783B] text-white shadow-2xs'
                : 'bg-[#049B4D]/15 hover:bg-[#049B4D]/25 text-[#046431] dark:text-[#7CE0A6] border border-[#049B4D]/35'
            }`}
            title={ed('dock_cohort1_title')}
          >
            {ed('dock_cohort1_short')}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTastLayer('second');
              panToCoordinates(2110.1, 2085.3, 2.0);
            }}
            className={`px-2 py-1.5 rounded-xl text-3xs font-mono font-bold transition-all cursor-pointer text-center truncate ${
              activeTastLayer === 'second'
                ? 'bg-[#B0346D] text-white shadow-2xs'
                : 'bg-[#E06BA1]/15 hover:bg-[#E06BA1]/25 text-[#9B295D] dark:text-[#F6B3D2] border border-[#E06BA1]/35'
            }`}
            title={ed('dock_cohort2_title')}
          >
            {ed('dock_cohort2_short')}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTastLayer('third');
              panToCoordinates(2045.5, 1950.1, 2.0);
            }}
            className={`px-2 py-1.5 rounded-xl text-3xs font-mono font-bold transition-all cursor-pointer text-center truncate ${
              activeTastLayer === 'third'
                ? 'bg-[#8E5F10] text-white shadow-2xs'
                : 'bg-[#C68B29]/15 hover:bg-[#C68B29]/25 text-[#7A500B] dark:text-[#FCE19B] border border-[#C68B29]/35'
            }`}
            title={ed('dock_cohort3_title')}
          >
            {ed('dock_cohort3_short')}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
          <span className="text-3xs font-medium text-stone-800 dark:text-stone-200">
            {ed('dock_spotlight_label')}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setSilhouetteGlowEnabled(prev => !prev)}
          aria-pressed={silhouetteGlowEnabled}
          className={`px-2.5 py-0.5 rounded-lg text-4xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
            silhouetteGlowEnabled
              ? 'bg-amber-700 text-white shadow-2xs'
              : 'bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
          }`}
        >
          {silhouetteGlowEnabled ? ed('dock_active', 'Active') : tOr('map.off_label', 'Off')}
        </button>
      </div>

      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
          <div>
            <span className="block text-3xs font-medium text-stone-800 dark:text-stone-200">
              {ed('dock_align_label')}
            </span>
            <span className="block text-[9px] text-stone-600 dark:text-stone-400">
              {ed('dock_align_sub')}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            const next = !isTerritoryAlignmentEnabled;
            setIsTerritoryAlignmentEnabled(next);
            if (alignTimerRef.current !== null) {
              window.clearTimeout(alignTimerRef.current);
              alignTimerRef.current = null;
            }
            if (!next) {
              resetTerritoryDisplacements();
            } else if (selectedEntity?.country || (selectedEntity && selectedEntity.type === 'country')) {
              const countryToAlign = selectedEntity.country || selectedEntity.name;
              alignTimerRef.current = window.setTimeout(() => {
                alignTimerRef.current = null;
                alignCountryGeometryUnderLabel(countryToAlign);
              }, 50);
            }
          }}
          aria-pressed={isTerritoryAlignmentEnabled}
          className={`px-2.5 py-0.5 rounded-lg text-4xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
            isTerritoryAlignmentEnabled
              ? 'bg-amber-700 text-white shadow-2xs'
              : 'bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
          }`}
        >
          {isTerritoryAlignmentEnabled ? ed('dock_active', 'Active') : tOr('map.off_label', 'Off')}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-1.5 pt-1">
        <button
          type="button"
          onClick={() => {
            if (onNavigateToMolecular) onNavigateToMolecular();
            else if (onSelectReport) onSelectReport('molecular-legacies');
          }}
          className="p-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-left transition-all cursor-pointer flex items-center justify-between group/mono active:scale-98"
          title={ed('dock_mol_title')}
        >
          <div className="min-w-0 pr-1">
            <span className="block text-3xs font-bold text-indigo-900 dark:text-indigo-200 group-hover/mono:text-indigo-700 truncate">
              {ed('dock_mol_label')}
            </span>
            <span className="block text-[9px] text-stone-600 dark:text-stone-400 truncate">
              {ed('dock_mol_sub')}
            </span>
          </div>
          <Dna className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 group-hover/mono:translate-x-0.5 transition-transform" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => {
            if (onNavigateToFoundations) onNavigateToFoundations();
            else if (onSelectReport) onSelectReport('african-development-foundations');
          }}
          className="p-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-left transition-all cursor-pointer flex items-center justify-between group/found active:scale-98"
          title={ed('dock_found_title')}
        >
          <div className="min-w-0 pr-1">
            <span className="block text-3xs font-bold text-emerald-900 dark:text-emerald-200 group-hover/found:text-emerald-700 truncate">
              {ed('dock_found_label')}
            </span>
            <span className="block text-[9px] text-stone-600 dark:text-stone-400 truncate">
              {ed('dock_found_sub')}
            </span>
          </div>
          <Landmark className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 group-hover/found:translate-x-0.5 transition-transform" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default ExplorerDockCohortsPanel;
