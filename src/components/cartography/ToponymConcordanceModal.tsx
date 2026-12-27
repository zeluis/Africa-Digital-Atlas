import React, { useState, useMemo, useEffect } from 'react';
import { TOPONYM_CONCORDANCE_INDEX, ToponymConcordanceItem, useDetailedKingdomsLoaded } from '../../data/preColonialKingdomsDetailed';
import { resolveModernCountryIso3 } from '../../data/atlasCrossLinks';
import { AtlasDialog } from '../common/AtlasDialog';
import { stopAfriataSpeech } from '../../utils/afriataVoiceEngine';
import { speakToponymConcordance } from '../../utils/historicalVoiceNarrations';
import { useLocaleNamespace } from '../../i18n/LanguageContext';
import { 
  Search, 
  Globe, 
  BookOpen, 
  X, 
  Crosshair, 
  ArrowRight, 
  Volume2,
  VolumeX
} from 'lucide-react';

interface ToponymConcordanceModalProps {
  initialToponym?: string;
  onClose: () => void;
  onLocateToponym: (item: ToponymConcordanceItem) => void;
  onSelectCountry?: (iso3: string) => void;
}

export const ToponymConcordanceModal: React.FC<ToponymConcordanceModalProps> = ({
  initialToponym = '',
  onClose,
  onLocateToponym,
  onSelectCountry,
}) => {
  const _er = useLocaleNamespace('editorial');
  const e = (k: string, f?: string) => _er(`cartography.${k}`, f);
  const kingdomsLoaded = useDetailedKingdomsLoaded();
  const [searchQuery, setSearchQuery] = useState<string>(initialToponym);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'polity' | 'metropolis' | 'coast' | 'mountain' | 'river'>('all');
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);

  // Stop audio on unmount
  useEffect(() => {
    return () => {
      stopAfriataSpeech();
    };
  }, []);

  const filteredItems = useMemo(() => {
    return TOPONYM_CONCORDANCE_INDEX.filter(item => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      // Handle exact or fuzzy search
      const cleanQ = q.replace(/[()]/g, '').trim();
      return (
        item.antiqueName.toLowerCase().includes(cleanQ) ||
        item.indigenousName.toLowerCase().includes(cleanQ) ||
        item.modernName.toLowerCase().includes(cleanQ) ||
        item.modernCountry.toLowerCase().includes(cleanQ) ||
        item.plateSource.toLowerCase().includes(cleanQ) ||
        item.note.toLowerCase().includes(cleanQ)
      );
    });
  }, [searchQuery, categoryFilter, kingdomsLoaded]);

  const dragStartY = React.useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    dragStartY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (dragStartY.current === null) return;
    const dy = e.touches[0].clientY - dragStartY.current;
    if (dy > 90) {
      dragStartY.current = null;
      onClose();
    }
  };

  const handleTouchEnd = () => {
    dragStartY.current = null;
  };

  return (
    <AtlasDialog
      isOpen={true}
      onClose={onClose}
      label={e('topo_dialog_label')}
      overlayClassName="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/75 backdrop-blur-md select-none touch-sheet"
      className="relative w-full max-w-4xl max-h-[92dvh] sm:max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-parchment-cream dark:bg-[#181614] border-t sm:border border-parchment-border dark:border-parchment-border-dark shadow-2xl overflow-hidden"
      motionProps={{
        initial: { opacity: 0, scale: 0.96, y: 40 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.96, y: 40 },
        transition: { type: 'spring', damping: 26, stiffness: 320 }
      }}
    >
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="flex flex-col flex-1 min-h-0"
      >
        {/* Mobile Tactile Grab Handle */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center cursor-grab shrink-0">
          <div className="w-12 h-1.5 bg-stone-300 dark:bg-stone-700 rounded-full" />
        </div>

        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-parchment-border dark:border-parchment-border-dark flex items-center justify-between gap-4 shrink-0 bg-stone-100/60 dark:bg-stone-900/60">
          <div className="space-y-0.5 text-left">
            <div className="flex items-center gap-2">
              <span className="text-amber-800 dark:text-amber-300 text-3xs font-mono font-bold uppercase tracking-wider flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                <span>{e('topo_eyebrow')}</span>
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-serif font-bold text-stone-900 dark:text-stone-100">
              {e('topo_title')}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-2xl hover:bg-rose-100 dark:hover:bg-rose-950/50 text-stone-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
            title={e('close_modal')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="p-3 sm:p-4 border-b border-parchment-border dark:border-parchment-border-dark flex flex-col sm:flex-row items-center justify-between gap-3 bg-black/[0.01] dark:bg-white/[0.01] shrink-0">
          {/* Search Box */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={e('topo_search_ph')}
              aria-label={e('topo_search_ph')}
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 text-xs font-sans text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500/50"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-stone-200 dark:hover:bg-stone-800 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                title={e('clear_search')}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto text-xs font-mono font-bold">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                categoryFilter === 'all'
                  ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-800'
              }`}
            >
              {e('topo_cat_all', 'All ({count})').replace('{count}', String(TOPONYM_CONCORDANCE_INDEX.length))}
            </button>
            <button
              type="button"
              onClick={() => setCategoryFilter('polity')}
              className={`px-3 py-1 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                categoryFilter === 'polity'
                  ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-800'
              }`}
            >
              {e('topo_cat_polity')}
            </button>
            <button
              type="button"
              onClick={() => setCategoryFilter('metropolis')}
              className={`px-3 py-1 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                categoryFilter === 'metropolis'
                  ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-800'
              }`}
            >
              {e('topo_cat_cities', 'Cities')}
            </button>
            <button
              type="button"
              onClick={() => setCategoryFilter('coast')}
              className={`px-3 py-1 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                categoryFilter === 'coast'
                  ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-800'
              }`}
            >
              {e('topo_cat_coasts', 'Coasts')}
            </button>
            <button
              type="button"
              onClick={() => setCategoryFilter('river')}
              className={`px-3 py-1 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                categoryFilter === 'river'
                  ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-800'
              }`}
            >
              {e('topo_cat_rivers', 'Rivers')}
            </button>
            <button
              type="button"
              onClick={() => setCategoryFilter('mountain')}
              className={`px-3 py-1 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                categoryFilter === 'mountain'
                  ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-800'
              }`}
            >
              {e('topo_cat_mountains', 'Mountains')}
            </button>
          </div>
        </div>

        {/* Concordance List Body with Sleek Scrollbar & Click-Through Bottom Fade */}
        <div className="relative flex-1 min-h-0 overflow-hidden flex flex-col">
          <div className="flex-1 overflow-y-auto stable-gutter sleek-scrollbar-amber p-3 sm:p-5 space-y-2.5 text-left pb-10">
          {filteredItems.map((item, idx) => {
            const countryIso3 = resolveModernCountryIso3(item.modernCountry);
            return (
            <div
              key={idx}
              className="p-3 sm:p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 hover:border-amber-500/50 dark:hover:border-amber-500/50 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group"
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100">
                    "{item.antiqueName}"
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-3xs font-mono text-stone-500 dark:text-stone-400">
                    {item.plateSource}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs flex-wrap">
                  <span className="text-purple-700 dark:text-purple-300 font-semibold">
                    {e('topo_indigenous_label')} {item.indigenousName}
                  </span>
                  <ArrowRight className="w-3 h-3 text-stone-400" />
                  <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                    2026: {item.modernName} ({item.modernCountry})
                  </span>
                </div>

                <p className="text-2xs font-serif text-stone-600 dark:text-stone-400 leading-snug">
                  {item.note}
                </p>
              </div>

              <div className="flex items-center flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    if (speakingIndex === idx) {
                      stopAfriataSpeech();
                      setSpeakingIndex(null);
                    } else {
                      setSpeakingIndex(idx);
                      speakToponymConcordance(item, {
                        onEnd: () => setSpeakingIndex(null),
                        onError: () => setSpeakingIndex(null)
                      });
                    }
                  }}
                  className={`p-2 rounded-xl transition-all cursor-pointer ${
                    speakingIndex === idx
                      ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-xs'
                      : 'bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300'
                  }`}
                  title={e('topo_pronounce_title')}
                >
                  {speakingIndex === idx ? (
                    <VolumeX className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  )}
                </button>

                {countryIso3 && onSelectCountry && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectCountry(countryIso3);
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-700 text-emerald-800 dark:text-emerald-300 hover:text-white border border-emerald-500/30 text-xs font-mono font-bold flex items-center gap-1 transition-all cursor-pointer"
                    title={e('topo_open_country_title').replace('{iso3}', countryIso3)}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>{e('topo_country_dossier').replace('{iso3}', countryIso3)}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onLocateToponym(item)}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-700 text-amber-900 dark:text-amber-200 hover:text-white text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>{e('topo_locate_btn')}</span>
                </button>
              </div>
            </div>
            );
          })}
          </div>

          {/* Click-Through Bottom Fade Overlay */}
          <div 
            className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-parchment-cream dark:from-[#181614] to-transparent pointer-events-none z-10" 
            aria-hidden="true" 
          />
        </div>
      </div>
    </AtlasDialog>
  );
};

export default ToponymConcordanceModal;
