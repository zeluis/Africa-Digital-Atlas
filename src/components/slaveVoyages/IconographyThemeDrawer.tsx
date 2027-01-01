import React from 'react';
import { m, AnimatePresence } from 'motion/react';
import { Tag, X, Search, Check } from 'lucide-react';

export interface IconographyThemeDrawerProps {
  isOpen: boolean;
  collections: string[];
  filteredCollections: string[];
  categoryCounts: Record<string, number>;
  selectedCollection: string;
  themeSearchQuery: string;
  onThemeSearchQueryChange: (value: string) => void;
  onSelectCollection: (collection: string) => void;
  onResetCollection: () => void;
  onClose: () => void;
  ed: (key: string, fallback?: string) => string;
  clearSearchLabel: string;
}

export const IconographyThemeDrawer: React.FC<IconographyThemeDrawerProps> = ({
  isOpen,
  collections,
  filteredCollections,
  categoryCounts,
  selectedCollection,
  themeSearchQuery,
  onThemeSearchQueryChange,
  onSelectCollection,
  onResetCollection,
  onClose,
  ed,
  clearSearchLabel,
}) => (
  <AnimatePresence>
    {isOpen && (
      <m.div
        initial={{ opacity: 0, y: -8, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.985 }}
        transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
        className="absolute left-0 right-0 sm:right-auto sm:w-[580px] lg:w-[680px] mt-2.5 z-50 p-4 sm:p-5 rounded-2xl bg-parchment/98 dark:bg-stone-950/98 backdrop-blur-md border border-stone-300/90 dark:border-stone-700/90 shadow-2xl space-y-3.5"
      >
        {/* Panel Top Header */}
        <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-stone-800/80">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-amber-700 dark:text-amber-400" />
            <h3 className="text-xs font-mono uppercase font-bold tracking-wider text-stone-900 dark:text-stone-100">
              {ed('reg_drawer_title').replace('{count}', String(collections.length))}
            </h3>
          </div>
          <button
            type="button"
            aria-label={ed('reg_drawer_close')}
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-800 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter within themes search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
          <input
            type="text"
            aria-label={ed('reg_theme_search_ph')}
            value={themeSearchQuery}
            onChange={(e) => onThemeSearchQueryChange(e.target.value)}
            placeholder={ed('reg_theme_search_ph')}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 text-xs font-sans focus:outline-none focus:ring-2 focus:ring-amber-500/35 transition-all"
          />
          {themeSearchQuery && (
            <button
              type="button"
              aria-label={clearSearchLabel}
              onClick={() => onThemeSearchQueryChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Themes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[340px] overflow-y-auto p-1 scrollbar-thin scrollbar-thumb-stone-300 dark:scrollbar-thumb-stone-800">
          {filteredCollections.map((name) => {
            const count = categoryCounts[name] || 0;
            const isSelected = selectedCollection === name;
            return (
              <button
                type="button"
                key={name}
                onClick={() => {
                  onSelectCollection(name);
                  onClose();
                  onThemeSearchQueryChange('');
                }}
                className={`p-2.5 rounded-xl text-left text-xs font-sans transition-all cursor-pointer flex items-center justify-between border ${
                  isSelected
                    ? 'bg-amber-900 text-amber-50 dark:bg-amber-500 dark:text-stone-950 font-bold border-amber-800 dark:border-amber-400 shadow-xs'
                    : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:bg-amber-50/60 dark:hover:bg-amber-950/20 hover:border-amber-400/50 border-stone-200 dark:border-stone-800'
                }`}
              >
                <span className="truncate pr-2">{name}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-3xs font-mono font-bold ${
                      isSelected
                        ? 'bg-amber-950 text-amber-200 dark:bg-stone-900 dark:text-amber-300'
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400'
                    }`}
                  >
                    {count}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Panel Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-stone-200 dark:border-stone-800/80 text-2xs font-mono text-stone-500">
          <span>{ed('reg_drawer_hint')}</span>
          <button
            type="button"
            onClick={() => {
              onResetCollection();
              onClose();
              onThemeSearchQueryChange('');
            }}
            className="text-amber-800 hover:text-amber-900 dark:text-amber-400 font-bold cursor-pointer"
          >
            {ed('reg_reset_all_cats')}
          </button>
        </div>
      </m.div>
    )}
  </AnimatePresence>
);

export default IconographyThemeDrawer;
