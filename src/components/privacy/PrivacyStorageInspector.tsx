import React, { useState, useEffect, useRef } from 'react';
import { CheckCheck, RefreshCw, Terminal, Trash2 } from 'lucide-react';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';
import { useOptionalSavedEntities } from '../../contexts/SavedEntitiesContext';
import { clearAllAtlasClientStorage, getSafeLocalStorage } from '../../utils/storageCache';
import { atlas } from '../../data/atlas-store';

interface LocalStorageEntry {
  key: string;
  value: string;
  category: 'preferences' | 'onboarding' | 'theme' | 'other';
  descKey: string;
  descFallback: string;
}

export const PrivacyStorageInspector: React.FC = () => {
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  const { resetSavedEntities } = useOptionalSavedEntities();
  const [localCacheCleared, setLocalCacheCleared] = useState<boolean>(false);
  const [storageItems, setStorageItems] = useState<LocalStorageEntry[]>([]);
  const clearNoticeTimerRef = useRef<number | null>(null);

  const refreshStorageInspector = () => {
    const storage = getSafeLocalStorage();
    if (!storage) {
      setStorageItems([]);
      return;
    }
    const items: LocalStorageEntry[] = [];
    try {
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (!key) continue;
        const val = storage.getItem(key) || '';
        let cat: LocalStorageEntry['category'] = 'other';
        let descKey = 'privacy.ls_desc_default';
        let descFallback = 'Client-side preference state';

        if (key.includes('theme')) {
          cat = 'theme';
          descKey = 'privacy.ls_desc_theme';
          descFallback = 'User interface dark/light theme preference';
        } else if (key.includes('language') || key.includes('lang')) {
          cat = 'preferences';
          descKey = 'privacy.ls_desc_lang';
          descFallback = 'Active UI multilingual locale code';
        } else if (key.includes('onboarding')) {
          cat = 'onboarding';
          descKey = 'privacy.ls_desc_onboarding';
          descFallback = 'Curated orientation completion flag';
        } else if (key.includes('density')) {
          cat = 'preferences';
          descKey = 'privacy.ls_desc_density';
          descFallback = 'Analytical information layout density setting';
        } else if (key.includes('saved') || key.includes('recent_searches')) {
          cat = 'preferences';
          descKey = 'privacy.ls_desc_saved';
          descFallback = 'Saved countries, plates, or recent workspace queries';
        } else if (key.includes('cache') || key.includes('crossref') || key.includes('wiki_summary') || key.includes('AFRICA_DATA_ATLAS')) {
          cat = 'other';
          descKey = 'privacy.ls_desc_cache';
          descFallback = 'Bounded client API or offline cache entry';
        } else if (key.includes('custom_') || key.includes('unesco_xml') || key.includes('doi_concordance')) {
          cat = 'other';
          descKey = 'privacy.ls_desc_custom';
          descFallback = 'User-imported research document or concordance entry';
        }

        items.push({
          key,
          value: val,
          category: cat,
          descKey,
          descFallback,
        });
      }
    } catch {
      // Safe fallback when storage access is restricted by sandbox policy
    }
    setStorageItems(items);
  };

  useEffect(() => {
    refreshStorageInspector();
    return () => {
      if (clearNoticeTimerRef.current !== null) {
        window.clearTimeout(clearNoticeTimerRef.current);
      }
    };
  }, []);

  const handleClearKey = (key: string) => {
    const storage = getSafeLocalStorage();
    if (!storage) return;
    try {
      storage.removeItem(key);
      refreshStorageInspector();
    } catch {
      // Safe fallback
    }
  };

  const handleClearAllStorage = () => {
    try {
      resetSavedEntities();
      atlas.clearLiveObservationOverrides();
      clearAllAtlasClientStorage({ clearCacheStorage: true });
      setLocalCacheCleared(true);
      refreshStorageInspector();
      if (clearNoticeTimerRef.current !== null) {
        window.clearTimeout(clearNoticeTimerRef.current);
      }
      clearNoticeTimerRef.current = window.setTimeout(() => {
        clearNoticeTimerRef.current = null;
        setLocalCacheCleared(false);
      }, 4000);
    } catch {
      // Safe fallback
    }
  };

  return (
    <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h3 className="text-lg font-serif font-bold text-zinc-900 dark:text-white">
              {tOr('privacy.inspector_title', 'Live Client Storage Inspector (GDPR Right to Erasure)')}
            </h3>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {e('privacy.inspector_desc')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={refreshStorageInspector}
            className="px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            title={tOr('privacy.refresh_btn', 'Refresh')}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{tOr('privacy.refresh_btn', 'Refresh')}</span>
          </button>

          <button
            type="button"
            onClick={handleClearAllStorage}
            className="px-4 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-mono font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{localCacheCleared ? tOr('privacy.cleared_label', 'Cleared!') : tOr('privacy.clear_all_btn', 'Clear All Local State')}</span>
          </button>
        </div>
      </div>

      {storageItems.length === 0 ? (
        <div className="p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 text-center space-y-1">
          <CheckCheck className="w-6 h-6 text-emerald-500 mx-auto" />
          <p className="text-xs font-mono font-medium text-zinc-700 dark:text-zinc-300">
            {tOr('privacy.empty_title', 'Zero Client State Detected')}
          </p>
          <p className="text-2xs text-zinc-500">
            {tOr('privacy.empty_desc', 'Your local storage is completely clean and empty.')}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-zinc-50 dark:bg-zinc-800/80 text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="p-3">{tOr('privacy.col_key', 'Key Identifier')}</th>
                <th className="p-3">{tOr('privacy.col_category', 'Category')}</th>
                <th className="p-3">{tOr('privacy.col_value', 'Stored Value')}</th>
                <th className="p-3">{tOr('privacy.col_desc', 'Description')}</th>
                <th className="p-3 text-right">{tOr('privacy.col_action', 'Action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {storageItems.map(item => (
                <tr key={item.key} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                  <td className="p-3 font-semibold text-amber-800 dark:text-amber-300">
                    {item.key}
                  </td>
                  <td className="p-3">
                    <span className="text-3xs font-mono uppercase tracking-wider font-bold text-zinc-600 dark:text-zinc-400">
                      {item.category}
                    </span>
                  </td>
                  <td className="p-3 max-w-[160px] truncate text-zinc-600 dark:text-zinc-300" title={item.value}>
                    {item.value}
                  </td>
                  <td className="p-3 text-zinc-500 font-sans text-xs">
                    {tOr(item.descKey, item.descFallback)}
                  </td>
                  <td className="p-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleClearKey(item.key)}
                      className="text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-200 transition-colors cursor-pointer"
                      title={tOr('privacy.erase_key_tpl', 'Erase key "{key}"').replace('{key}', item.key)}
                    >
                      {tOr('privacy.delete_btn', 'Delete')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PrivacyStorageInspector;
