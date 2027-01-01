import type { AtlasEntity } from '../../data/types';
import type { CountryHeaderMetadata } from '../../data/countryHeaderData';
import type { CountrySilhouetteData } from '../../data/countrySilhouettes';

export interface PillarSectionCommonProps {
  currentEntity: AtlasEntity;
  headerData?: CountryHeaderMetadata;
  silhouette?: CountrySilhouetteData;
  tonalBadgeText: string;
  calmClass: string;
  continentalHeritageCount?: number;
  onSelectCountry: (countryId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

export const C_AMBER_BTN = 'p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 hover:bg-amber-100/50 dark:hover:bg-zinc-800 border border-amber-200/70 dark:border-amber-900/40 text-left transition-all group cursor-pointer';
export const C_LBL_500 = 'text-3xs font-mono text-zinc-500 dark:text-zinc-400 uppercase';
export const C_LBL_600 = 'text-3xs font-mono text-zinc-600 dark:text-zinc-400 uppercase';
export const C_ROW_B = 'flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3';
export const C_TILE_2XL = 'p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800';
export const C_TILE_XL = 'p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800';
export const C_FOOT_ROW = 'flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60 text-xs font-mono font-bold';
export const C_TITLE_2XS = 'text-2xs font-bold text-zinc-900 dark:text-zinc-100 font-display truncate';
export const C_HDR_WRAP = 'flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-3';
export const C_CARD = 'rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 space-y-4 shadow-sm';
export const C_H3_XL = 'text-lg md:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2';
export const C_EM_BOX = 'p-2 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-emerald-200/70 dark:border-emerald-900/40';
export const C_IN_BOX = 'p-2 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-indigo-200/70 dark:border-indigo-900/40';
export const C_NOTE = 'text-2xs text-zinc-500 leading-relaxed pt-2 border-t border-zinc-100 dark:border-zinc-800';
export const C_H4_ICO = 'font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2';
export const C_H4_MD = 'font-bold text-sm md:text-base text-zinc-900 dark:text-zinc-100 font-display';
export const C_VAL_SM = 'text-sm font-extrabold font-display text-zinc-900 dark:text-zinc-100 mt-1';
export const C_VAL_BASE = 'text-base font-extrabold font-mono text-zinc-900 dark:text-zinc-100 mt-1';
export const C_BAR_BG = 'w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden';
export const C_BODY = 'text-xs md:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed';
export const C_VAL_MONO = 'text-sm font-bold font-mono text-zinc-900 dark:text-zinc-100 mt-0.5';
export const C_H4_SM = 'font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display';

export function formatPctMetric(rawFact: string | undefined, indicatorValue: number | null): string {
  if (rawFact && rawFact.trim().length > 0) return rawFact;
  if (indicatorValue !== null && Number.isFinite(indicatorValue)) {
    return `${indicatorValue.toFixed(1)}%`;
  }
  return '—';
}
