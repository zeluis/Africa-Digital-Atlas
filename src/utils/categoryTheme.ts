/**
 * Maps scholarly category hex tokens to static Tailwind classes so report views
 * and modals preserve exact category color coding under strict style-src-attr CSP.
 */

const CATEGORY_TEXT_CLASS_MAP: Record<string, string> = {
  '#6366f1': 'text-indigo-700 dark:text-indigo-400',
  '#f59e0b': 'text-amber-700 dark:text-amber-400',
  '#10b981': 'text-emerald-700 dark:text-emerald-400',
  '#06b6d4': 'text-cyan-700 dark:text-cyan-400',
  '#8b5cf6': 'text-violet-700 dark:text-violet-400',
  '#ec4899': 'text-rose-700 dark:text-rose-400',
  '#f97316': 'text-orange-700 dark:text-orange-400',
  '#3b82f6': 'text-blue-700 dark:text-blue-400',
  '#a855f7': 'text-purple-700 dark:text-purple-400',
  '#14b8a6': 'text-teal-700 dark:text-teal-400',
  '#f43f5e': 'text-rose-700 dark:text-rose-400',
};

const CATEGORY_ORB_BG_CLASS_MAP: Record<string, string> = {
  '#6366f1': 'bg-indigo-500',
  '#f59e0b': 'bg-amber-500',
  '#10b981': 'bg-emerald-500',
  '#06b6d4': 'bg-cyan-500',
  '#8b5cf6': 'bg-violet-500',
  '#ec4899': 'bg-rose-500',
  '#f97316': 'bg-orange-500',
  '#3b82f6': 'bg-blue-500',
  '#a855f7': 'bg-purple-500',
  '#14b8a6': 'bg-teal-500',
  '#f43f5e': 'bg-rose-500',
};

export function getCategoryTextClass(colorHex?: string): string {
  if (!colorHex) return 'text-amber-700 dark:text-amber-400';
  return CATEGORY_TEXT_CLASS_MAP[colorHex.trim().toLowerCase()] || 'text-amber-700 dark:text-amber-400';
}

export function getCategoryOrbBgClass(colorHex?: string): string {
  if (!colorHex) return 'bg-amber-500';
  return CATEGORY_ORB_BG_CLASS_MAP[colorHex.trim().toLowerCase()] || 'bg-amber-500';
}
