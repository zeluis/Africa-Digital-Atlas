import React, { useState } from 'react';
import { ChevronDown, ChevronRight, GitCompare, Star, Trash2 } from 'lucide-react';
import { useTranslation } from '../../i18n/LanguageContext';
import { useOptionalSavedEntities } from '../../contexts/SavedEntitiesContext';
import { atlas } from '../../data/atlas-store';
import { useAtlasExtendedLoaded } from '../../hooks/useAtlasExtendedLoaded';
import type { CanonicalNavTab } from './navigationDrawerConfig';

function resolveSavedPlateTab(plate: string): CanonicalNavTab {
  if (plate.startsWith('WHC-')) {
    const numericId = plate.slice(4);
    return (/^\d+$/.test(numericId) ? `heritage?id=${encodeURIComponent(numericId)}` : 'heritage') as CanonicalNavTab;
  }
  if (
    plate.startsWith('SI-OB-') ||
    plate.startsWith('C-') ||
    plate.startsWith('castas-') ||
    /^\d+$/.test(plate)
  ) {
    return `iconography?plate=${encodeURIComponent(plate)}` as CanonicalNavTab;
  }
  return `archival-cartography?plate=${encodeURIComponent(plate)}` as CanonicalNavTab;
}

export interface SavedWorkspaceSectionProps {
  onSelectTab: (tab: CanonicalNavTab) => void;
  isMobile: boolean;
  onCloseMobile: () => void;
}

export const SavedWorkspaceSection: React.FC<SavedWorkspaceSectionProps> = ({
  onSelectTab,
  isMobile,
  onCloseMobile,
}) => {
  const { t } = useTranslation();
  const savedCtx = useOptionalSavedEntities();
  useAtlasExtendedLoaded();
  const [isSavedWorkspaceOpen, setIsSavedWorkspaceOpen] = useState<boolean>(false);

  if (!savedCtx) return null;

  const { savedCountries, savedRegions, savedPlates } = savedCtx;
  const savedTotalCount = savedCountries.length + savedRegions.length + savedPlates.length;

  return (
    <div>
      <button
        type="button"
        onClick={() => setIsSavedWorkspaceOpen(prev => !prev)}
        aria-expanded={isSavedWorkspaceOpen}
        className="w-full px-4 mb-2 flex items-center justify-between text-start cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-lg"
      >
        <span className="text-2xs font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-800 dark:group-hover:text-zinc-200 flex items-center gap-1.5">
          <Star className={`w-3.5 h-3.5 ${savedTotalCount > 0 ? 'text-amber-500 fill-amber-500' : 'text-zinc-400'}`} />
          <span>{t('nav.saved_workspace', 'Saved Workspace')} · {savedTotalCount}</span>
        </span>
        {isSavedWorkspaceOpen ? (
          <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-zinc-400 rtl:rotate-180" />
        )}
      </button>

      {isSavedWorkspaceOpen && (
        <div className="px-2 space-y-2">
          {savedTotalCount === 0 ? (
            <p className="px-2 py-1.5 text-2xs text-zinc-500 dark:text-zinc-400">
              {t('nav.saved_empty', 'Star countries, regions, or archival plates to pin them here.')}
            </p>
          ) : (
            <>
              {savedCountries.length >= 2 && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab(`compare?countries=${savedCountries.slice(0, 4).join(',')}` as CanonicalNavTab);
                    if (isMobile) onCloseMobile();
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-600/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold transition-colors cursor-pointer"
                >
                  <GitCompare className="w-3.5 h-3.5" />
                  <span>{t('nav.compare_saved', 'Compare Saved')} ({Math.min(savedCountries.length, 4)})</span>
                </button>
              )}

              {savedCountries.length > 0 && (
                <div className="space-y-1">
                  <p className="px-2 text-3xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {t('nav.nations_label', 'Nations')} · {savedCountries.length}
                  </p>
                  {savedCountries.map((id) => {
                    const ent = atlas.getEntity(id);
                    return (
                      <div key={id} className="flex items-center gap-1 rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.04] px-2 py-1">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectTab(`countries/${id}` as CanonicalNavTab);
                            if (isMobile) onCloseMobile();
                          }}
                          className="flex-1 min-w-0 text-start text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white truncate cursor-pointer"
                        >
                          {ent ? `${ent.name} · ${id}` : id}
                        </button>
                        <button
                          type="button"
                          onClick={() => savedCtx.toggleSaveCountry(id)}
                          aria-label={`${t('inspector.remove_saved', 'Remove from Saved Workspace')}: ${ent?.name || id}`}
                          title={t('inspector.remove_saved', 'Remove from Saved Workspace')}
                          className="p-1 rounded-lg text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {savedRegions.length > 0 && (
                <div className="space-y-1">
                  <p className="px-2 text-3xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {t('nav.regions', 'Regions')} · {savedRegions.length}
                  </p>
                  {savedRegions.map((reg) => (
                    <div key={reg} className="flex items-center gap-1 rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.04] px-2 py-1">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTab(`regions/${encodeURIComponent(reg)}` as CanonicalNavTab);
                          if (isMobile) onCloseMobile();
                        }}
                        className="flex-1 min-w-0 text-start text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white truncate cursor-pointer"
                      >
                        {reg}
                      </button>
                      <button
                        type="button"
                        onClick={() => savedCtx.toggleSaveRegion(reg)}
                        aria-label={`${t('inspector.remove_saved', 'Remove from Saved Workspace')}: ${reg}`}
                        title={t('inspector.remove_saved', 'Remove from Saved Workspace')}
                        className="p-1 rounded-lg text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {savedPlates.length > 0 && (
                <div className="space-y-1">
                  <p className="px-2 text-3xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {t('nav.archival_plates', 'Archival Plates')} · {savedPlates.length}
                  </p>
                  {savedPlates.map((plate) => (
                    <div key={plate} className="flex items-center gap-1 rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.04] px-2 py-1">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTab(resolveSavedPlateTab(plate));
                          if (isMobile) onCloseMobile();
                        }}
                        className="flex-1 min-w-0 text-start text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white truncate cursor-pointer"
                      >
                        {plate}
                      </button>
                      <button
                        type="button"
                        onClick={() => savedCtx.toggleSavePlate(plate)}
                        aria-label={`${t('inspector.remove_saved', 'Remove from Saved Workspace')}: ${plate}`}
                        title={t('inspector.remove_saved', 'Remove from Saved Workspace')}
                        className="p-1 rounded-lg text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default SavedWorkspaceSection;
