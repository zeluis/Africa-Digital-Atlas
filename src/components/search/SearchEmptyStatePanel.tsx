import React from 'react';
import { Search } from 'lucide-react';
import { useOptionalTranslation } from '../../i18n/LanguageContext';

interface SearchEmptyStatePanelProps {
  query: string;
  onSelectSuggestion?: (suggestion: string) => void;
}

const SUGGESTED_QUERIES = ['Nigeria', 'Ashanti', 'Yorùbá', 'Lalibela', 'GDP'] as const;

export const SearchEmptyStatePanel: React.FC<SearchEmptyStatePanelProps> = ({
  query,
  onSelectSuggestion,
}) => {
  const i18n = useOptionalTranslation();
  const tOr = (key: string, enExact: string) =>
    i18n && i18n.language !== 'en' ? i18n.t(key, enExact) : enExact;

  return (
  <div className="p-8 text-center space-y-3">
    <Search className="w-8 h-8 text-zinc-400 mx-auto opacity-50" aria-hidden="true" />
    <p className="text-sm font-sans text-zinc-600 dark:text-zinc-400">
      {tOr('search.empty_prefix', 'No matching records found for')} &ldquo;{query}&rdquo;
    </p>
    <p className="text-xs font-mono text-zinc-500">
      {tOr('search.empty_hint', 'Try searching for “Nigeria”, “Ashanti”, “Yorùbá”, “Lalibela”, or “GDP”')}
    </p>
    {onSelectSuggestion && (
      <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
        {SUGGESTED_QUERIES.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => onSelectSuggestion(term)}
            className="px-2.5 py-1 rounded-full text-3xs font-mono bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            {term}
          </button>
        ))}
      </div>
    )}
  </div>
  );
};

export default SearchEmptyStatePanel;
