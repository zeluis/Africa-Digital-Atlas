import React, { useState, useMemo, useEffect, useRef, Suspense } from 'react';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { m, AnimatePresence } from 'motion/react';
import { 
  SlidingPill, 
  StaggerGrid, 
  usePrefersReducedMotion 
} from '../../utils/motion';
import { AtlasTabList } from '../common/AtlasTabList';
import { AtlasSelect } from '../common/AtlasSelect';
import { useDismissibleLayer } from '../../hooks/useDismissibleLayer';
import { 
  Search, 
  BookOpen, 
  Languages, 
  Grid, 
  List, 
  HelpCircle,
  Info,
  ChevronDown,
  Tag,
  Check,
  X,
  SlidersHorizontal,
  Layers
} from 'lucide-react';
import {
  SLAVE_TRADE_ILLUSTRATIONS,
  SlaveTradeIllustration,
  ensureSlaveTradeIllustrationsHydrated,
  ensureSlaveTradeRecordDetailsLoaded,
  subscribeSlaveTradeIllustrations,
  subscribeSlaveTradeRecordDetails
} from '../../data/slaveTradeIllustrations';
const ArchivalLoupeModal = lazyWithRetry(
  () => import('./ArchivalLoupeModal').then(m => ({ default: m.ArchivalLoupeModal })),
  'ArchivalLoupeModal'
);
import { DynamicIcon } from '../DynamicIcon';
import {
  IconographyListView,
  IconographyPaginationControls,
} from './IconographyListAndPagination';
import { IconographyGridCard } from './IconographyGridCard';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

interface SlaveTradeIconographyProps {
  activeTab?: 'registry' | 'ingestion';
  onTabChange?: (tab: 'registry' | 'ingestion') => void;
  castasCount?: number;
  initialSearchTerm?: string;
  initialCollection?: string;
  initialLanguage?: string;
  initialViewMode?: 'grid' | 'list';
  onCollectionChange?: (collection: string) => void;
  onLanguageChange?: (language: string) => void;
  onViewModeChange?: (view: 'grid' | 'list') => void;
}

export const SlaveTradeIconography: React.FC<SlaveTradeIconographyProps> = ({
  activeTab = 'registry',
  onTabChange,
  castasCount = 32,
  initialSearchTerm = '',
  initialCollection,
  initialLanguage,
  initialViewMode,
  onCollectionChange,
  onLanguageChange,
  onViewModeChange,
}) => {
  const _er = useLocaleNamespace('editorial');
  const ed = (k: string, f?: string) => _er(`iconography.${k}`, f);
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
  const [illustrationsVersion, setIllustrationsVersion] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const bump = () => setIllustrationsVersion(v => v + 1);
    const unsubMain = subscribeSlaveTradeIllustrations(bump);
    const unsubDetails = subscribeSlaveTradeRecordDetails(bump);
    ensureSlaveTradeIllustrationsHydrated();
    return () => {
      unsubMain();
      unsubDetails();
    };
  }, []);

  useEffect(() => {
    if (searchTerm.trim().length > 0) {
      void ensureSlaveTradeRecordDetailsLoaded();
    }
  }, [searchTerm]);

  useEffect(() => {
    if (initialSearchTerm !== undefined) {
      setSearchTerm(initialSearchTerm);
    }
  }, [initialSearchTerm]);

  const [selectedCollection, setSelectedCollection] = useState<string>(initialCollection || 'all');
  const [selectedLanguage, setSelectedLanguage] = useState<string>(initialLanguage || 'all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(initialViewMode || 'grid');

  useEffect(() => {
    setSelectedCollection(initialCollection || 'all');
  }, [initialCollection]);

  useEffect(() => {
    setSelectedLanguage(initialLanguage || 'all');
  }, [initialLanguage]);

  useEffect(() => {
    setViewMode(initialViewMode || 'grid');
  }, [initialViewMode]);

  const handleSelectCollection = (col: string) => {
    setSelectedCollection(col);
    onCollectionChange?.(col);
  };

  const handleSelectLanguage = (lang: string) => {
    setSelectedLanguage(lang);
    onLanguageChange?.(lang);
  };

  const handleSelectViewMode = (mode: 'grid' | 'list') => {
    setViewMode(mode);
    onViewModeChange?.(mode);
  };

  const [activeIllustration, setActiveIllustration] = useState<SlaveTradeIllustration | null>(null);
  
  // Collapsible unified theme selector state
  const [isThemePanelOpen, setIsThemePanelOpen] = useState(false);
  const [themeSearchQuery, setThemeSearchQuery] = useState('');
  const themePanelRef = useRef<HTMLDivElement>(null);
  const galleryTopRef = useRef<HTMLDivElement>(null);

  useDismissibleLayer({
    isOpen: isThemePanelOpen,
    onDismiss: () => setIsThemePanelOpen(false),
    refs: [themePanelRef],
    pointerEvent: 'mousedown',
  });
  
  // High-performance windowed virtualization & pagination state
  const [paginationMode, setPaginationMode] = useState<'windowed' | 'stream'>('windowed');
  const [pageSize, setPageSize] = useState<number>(24);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [visibleStreamCount, setVisibleStreamCount] = useState<number>(24);
  const [jumpInput, setJumpInput] = useState<string>('');

  // Reset pagination on filter or search changes to maintain maximum performance
  useEffect(() => {
    setCurrentPage(1);
    setVisibleStreamCount(24);
  }, [searchTerm, selectedCollection, selectedLanguage, pageSize]);

  // Extract unique filter categories
  const collections = useMemo(() => {
    const list = new Set<string>();
    SLAVE_TRADE_ILLUSTRATIONS.forEach(item => {
      item.collectionNames.forEach(name => list.add(name));
    });
    return Array.from(list);
  }, [illustrationsVersion]);

  const languages = useMemo(() => {
    const list = new Set<string>();
    SLAVE_TRADE_ILLUSTRATIONS.forEach(item => {
      if (item.language) list.add(item.language);
    });
    return Array.from(list);
  }, [illustrationsVersion]);

  // Calculate illustration counts per historical category/collection dynamically
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    SLAVE_TRADE_ILLUSTRATIONS.forEach(item => {
      item.collectionNames.forEach(name => {
        counts[name] = (counts[name] || 0) + 1;
      });
    });
    return counts;
  }, [illustrationsVersion]);

  // Filtered collections for theme search within the selector panel
  const filteredCollections = useMemo(() => {
    if (!themeSearchQuery.trim()) return collections;
    const q = themeSearchQuery.toLowerCase();
    return collections.filter(c => c.toLowerCase().includes(q));
  }, [collections, themeSearchQuery]);

  // Filtered dataset
  const filteredIllustrations = useMemo(() => {
    return SLAVE_TRADE_ILLUSTRATIONS.filter(item => {
      const matchesSearch = 
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.regId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.description ? item.description.toLowerCase().includes(searchTerm.toLowerCase()) : false) ||
        item.researchers.some(r => r.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesCollection = 
        selectedCollection === 'all' || 
        item.collectionNames.includes(selectedCollection);

      const matchesLanguage = 
        selectedLanguage === 'all' || 
        item.language === selectedLanguage;

      return matchesSearch && matchesCollection && matchesLanguage;
    });
  }, [searchTerm, selectedCollection, selectedLanguage, illustrationsVersion]);

  // Calculate total pages for windowed pagination
  const totalPages = Math.max(1, Math.ceil(filteredIllustrations.length / pageSize));

  // Current slice items for performant 60fps rendering
  const visibleIllustrations = useMemo(() => {
    if (paginationMode === 'stream') {
      return filteredIllustrations.slice(0, visibleStreamCount);
    }
    const startIndex = (currentPage - 1) * pageSize;
    return filteredIllustrations.slice(startIndex, startIndex + pageSize);
  }, [filteredIllustrations, paginationMode, visibleStreamCount, currentPage, pageSize]);

  // Handle page navigation with smooth scroll to gallery header
  const handlePageChange = (newPage: number) => {
    const target = Math.max(1, Math.min(newPage, totalPages));
    setCurrentPage(target);
    galleryTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(jumpInput, 10);
    if (!isNaN(parsed)) {
      handlePageChange(parsed);
      setJumpInput('');
    }
  };

  // Helper for generating page numbers with ellipsis
  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (currentPage <= 4) {
      return [1, 2, 3, 4, 5, '...', totalPages];
    }
    if (currentPage >= totalPages - 3) {
      return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  }, [currentPage, totalPages]);

  return (
    <div className="space-y-6 text-left">
      {/* Sticky, Unified Header & Custom Themes selector panel */}
      <div className="relative md:sticky md:top-[64px] z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 md:-mx-8 md:px-8 py-4 bg-stone-50/95 dark:bg-stone-950/95 backdrop-blur-md border-b border-stone-200 dark:border-stone-800/80 space-y-4 shadow-sm transition-all">
        {/* Row 1: Registry Branding & Unified Toolbar Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Branding Left */}
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/15 dark:border-amber-400/20 text-amber-900 dark:text-amber-400 shrink-0">
              <BookOpen className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-sm tracking-tight leading-none">
                {ed('reg_title')}
              </h2>
              <p role="status" aria-live="polite" className="text-3xs font-mono text-stone-500 dark:text-stone-400 mt-1">
                {ed('reg_showing').replace('{shown}', String(filteredIllustrations.length)).replace('{total}', String(SLAVE_TRADE_ILLUSTRATIONS.length))}
              </p>
            </div>
          </div>

          {/* Controls Right */}
          <div className="flex flex-wrap items-center gap-3 lg:flex-1 lg:justify-end max-w-5xl">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400 dark:text-stone-500" />
              <input
                type="text"
                aria-label={ed('reg_search_aria')}
                placeholder={ed('reg_search_ph')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 text-xs font-sans focus:outline-none focus:ring-2 focus:ring-amber-500/35 focus:border-amber-600 transition-all placeholder:text-stone-400"
              />
            </div>

            {/* Page Size Selector */}
            <div className="hidden sm:flex items-center gap-1 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-1 text-2xs font-mono">
              <span className="text-stone-600 dark:text-stone-400 px-1.5 text-3xs">{ed('reg_per_page')}:</span>
              {[24, 48, 96].map(size => (
                <button
                  key={size}
                  type="button"
                  onClick={() => {
                    setPageSize(size);
                    setCurrentPage(1);
                  }}
                  className={`px-2 py-0.5 rounded-lg font-bold transition-all cursor-pointer ${
                    pageSize === size && paginationMode === 'windowed'
                      ? 'bg-amber-800 text-white shadow-xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>

            {/* Pagination Mode Toggle (Windowed 60fps vs Continuous Stream) */}
            <div className="flex items-center border border-stone-200 dark:border-stone-800 rounded-xl p-0.5 bg-white dark:bg-stone-900 overflow-hidden text-2xs font-mono">
              <button
                type="button"
                onClick={() => setPaginationMode('windowed')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                  paginationMode === 'windowed'
                    ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
                }`}
                title={ed('reg_pages_title')}
              >
                <Layers className="w-3 h-3" aria-hidden="true" />
                <span className="hidden md:inline">{ed('reg_pages', 'Pages')}</span>
              </button>
              <button
                type="button"
                onClick={() => setPaginationMode('stream')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                  paginationMode === 'stream'
                    ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
                }`}
                title={ed('reg_stream_title')}
              >
                <SlidersHorizontal className="w-3 h-3" aria-hidden="true" />
                <span className="hidden md:inline">{ed('reg_stream', 'Stream')}</span>
              </button>
            </div>

            {/* Language Filter */}
            <div className="flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5 text-stone-400 shrink-0" />
              <AtlasSelect
                aria-label={ed('reg_lang_aria')}
                value={selectedLanguage}
                onChange={(e) => handleSelectLanguage(e.target.value)}
                accent="amber"
                size="sm"
                className="font-sans"
              >
                <option value="all">{ed('reg_all_langs')}</option>
                {languages.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </AtlasSelect>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center border border-stone-200 dark:border-stone-800 rounded-xl p-0.5 bg-white dark:bg-stone-900 overflow-hidden">
              <button
                type="button"
                onClick={() => handleSelectViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'grid' 
                    ? 'bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100' 
                    : 'text-stone-400 hover:text-stone-600'
                }`}
                title={ed('reg_grid_view')}
                aria-label={ed('reg_grid_view')}
                aria-pressed={viewMode === 'grid'}
              >
                <Grid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleSelectViewMode('list')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'list' 
                    ? 'bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100' 
                    : 'text-stone-400 hover:text-stone-600'
                }`}
                title={ed('reg_list_view')}
                aria-label={ed('reg_list_view')}
                aria-pressed={viewMode === 'list'}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: THEME CATEGORIES & INTEGRATED SEGMENTED CONTROL */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 relative z-40" ref={themePanelRef}>
          {/* Left: Collapsible Historical Theme Categories */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* All Historical Categories Button */}
            <button
              type="button"
              onClick={() => {
                handleSelectCollection('all');
                setIsThemePanelOpen(false);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-sans font-bold flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap group shrink-0 border ${
                selectedCollection === 'all'
                  ? 'bg-amber-800 text-white border-amber-800 shadow-xs'
                  : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-50 dark:hover:bg-stone-850 border-stone-200 dark:border-stone-800'
              }`}
            >
              <DynamicIcon 
                icon="fluent-mdl2:picture-center" 
                className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                  selectedCollection === 'all' ? 'text-amber-200' : 'text-amber-700 dark:text-amber-400'
                }`} 
              />
              <span>{ed('reg_all_cats')}</span>
              <span className={`px-1.5 py-0.5 rounded-md text-4xs font-mono font-black ${
                selectedCollection === 'all'
                  ? 'bg-amber-900 text-amber-100'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 group-hover:bg-stone-200/85 dark:group-hover:bg-stone-700/85'
              }`}>
                {SLAVE_TRADE_ILLUSTRATIONS.length}
              </span>
            </button>

            {/* Sleek Collapsed Pill (Expands with Smooth & Snappy Motion) */}
            <button
              type="button"
              onClick={() => setIsThemePanelOpen(prev => !prev)}
              className={`px-4 py-2 rounded-xl text-xs font-sans font-bold flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap group shrink-0 border shadow-xs ${
                selectedCollection !== 'all'
                  ? 'bg-amber-900 text-amber-50 border-amber-700 dark:bg-amber-500 dark:text-stone-950 dark:border-amber-400'
                  : isThemePanelOpen
                    ? 'bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-100 border-stone-300 dark:border-stone-700 ring-2 ring-amber-500/20'
                    : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-50 dark:hover:bg-stone-850 border-stone-200 dark:border-stone-800'
              }`}
              title={ed('reg_browse_themes_title')}
            >
              <SlidersHorizontal className={`w-3.5 h-3.5 transition-transform duration-300 ${isThemePanelOpen ? 'rotate-90 text-amber-400' : 'text-amber-600 dark:text-amber-400'}`} />
              
              <span className="flex items-center gap-1.5">
                {selectedCollection === 'all' ? (
                  <span>{ed('reg_browse_themes')}</span>
                ) : (
                  <span className="font-bold flex items-center gap-1">
                    <span className="text-3xs uppercase font-mono tracking-wider opacity-75">{ed('reg_theme_prefix')}:</span>
                    <span className="max-w-[180px] sm:max-w-[240px] truncate">{selectedCollection}</span>
                  </span>
                )}
              </span>

              <span className={`px-1.5 py-0.5 rounded-md text-4xs font-mono font-black ${
                selectedCollection !== 'all'
                  ? 'bg-amber-950/80 text-amber-200 dark:bg-stone-900 dark:text-amber-300'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 group-hover:bg-stone-200/85 dark:group-hover:bg-stone-700/85'
              }`}>
                {selectedCollection === 'all' ? ed('reg_themes_count').replace('{count}', String(collections.length)) : ed('reg_plates_count').replace('{count}', String(categoryCounts[selectedCollection] || 0))}
              </span>

              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${isThemePanelOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Quick Clear Theme Pill */}
            {selectedCollection !== 'all' && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectCollection('all');
                }}
                className="px-2.5 py-2 rounded-xl bg-stone-200/70 hover:bg-stone-300/80 dark:bg-stone-800/70 dark:hover:bg-stone-700 text-2xs font-mono font-semibold text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-stone-100 transition-colors flex items-center gap-1.5 cursor-pointer border border-stone-300/70 dark:border-stone-700/70"
                title={ed('reg_reset_theme_title')}
              >
                <X className="w-3 h-3 text-stone-500" />
                <span>{ed('reg_reset_theme')}</span>
              </button>
            )}
          </div>

          {/* Right: Integrated Segmented Control */}
          <AtlasTabList<'registry' | 'ingestion'>
            ariaLabel={ed('reg_tab_aria')}
            className="relative inline-flex p-1 rounded-2xl bg-stone-100 dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 shrink-0 shadow-inner self-start lg:self-auto"
            value={activeTab}
            onChange={(val) => onTabChange?.(val)}
            items={[
              {
                id: 'registry',
                tabId: 'iconography-grid-tab-registry',
                controlsId: 'iconography-grid-panel-registry',
                label: ed('reg_tab_grid'),
                badge: SLAVE_TRADE_ILLUSTRATIONS.length,
              },
              {
                id: 'ingestion',
                tabId: 'iconography-grid-tab-ingestion',
                controlsId: activeTab === 'ingestion' ? 'iconography-grid-panel-ingestion' : undefined,
                label: ed('reg_tab_castas'),
                badge: ed('reg_plates_count').replace('{count}', String(castasCount)),
              },
            ]}
            getTabClassName={(_item, isActive) =>
              `relative px-3.5 py-1.5 rounded-xl text-xs font-sans font-bold transition-all cursor-pointer flex items-center gap-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-500 ${
                isActive
                  ? 'text-white dark:text-stone-900 shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`
            }
            renderActiveIndicator={() => (
              <SlidingPill
                layoutId="slaveTradeIconographyTabPill"
                className="absolute inset-0 rounded-xl bg-stone-900 dark:bg-stone-100 shadow-sm"
              />
            )}
            renderItem={({ item, isActive, activeIndicator }) => (
              <>
                {activeIndicator}
                <DynamicIcon
                  icon={item.id === 'registry' ? 'fluent-mdl2:picture-tile' : 'lucide:gallery-thumbnails'}
                  className={`w-3.5 h-3.5 shrink-0 relative z-10 transition-colors ${
                    isActive
                      ? 'text-amber-400 dark:text-amber-600'
                      : item.id === 'ingestion'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-stone-500 dark:text-stone-400'
                  }`}
                />
                <span className="relative z-10">{item.label}</span>
                <span
                  className={`relative z-10 px-1.5 py-0.5 rounded-md text-4xs font-mono font-bold ${
                    isActive
                      ? 'bg-stone-800 text-amber-300 dark:bg-stone-200 dark:text-stone-900'
                      : 'bg-stone-200/80 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                  }`}
                >
                  {item.badge}
                </span>
              </>
            )}
          />

          {/* Smooth & Snappy Expanding Sophisticated Selector Panel */}
          <AnimatePresence>
            {isThemePanelOpen && (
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
                    onClick={() => setIsThemePanelOpen(false)}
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
                    onChange={(e) => setThemeSearchQuery(e.target.value)}
                    placeholder={ed('reg_theme_search_ph')}
                    className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 text-xs font-sans focus:outline-none focus:ring-2 focus:ring-amber-500/35 transition-all"
                  />
                  {themeSearchQuery && (
                    <button
                      type="button"
                      aria-label={_er('cartography.clear_search')}
                      onClick={() => setThemeSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Themes Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[340px] overflow-y-auto p-1 scrollbar-thin scrollbar-thumb-stone-300 dark:scrollbar-thumb-stone-800">
                  {filteredCollections.map(name => {
                    const count = categoryCounts[name] || 0;
                    const isSelected = selectedCollection === name;
                    return (
                      <button
                        type="button"
                        key={name}
                        onClick={() => {
                          handleSelectCollection(name);
                          setIsThemePanelOpen(false);
                          setThemeSearchQuery('');
                        }}
                        className={`p-2.5 rounded-xl text-left text-xs font-sans transition-all cursor-pointer flex items-center justify-between border ${
                          isSelected
                            ? 'bg-amber-900 text-amber-50 dark:bg-amber-500 dark:text-stone-950 font-bold border-amber-800 dark:border-amber-400 shadow-xs'
                            : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:bg-amber-50/60 dark:hover:bg-amber-950/20 hover:border-amber-400/50 border-stone-200 dark:border-stone-800'
                        }`}
                      >
                        <span className="truncate pr-2">{name}</span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className={`px-1.5 py-0.5 rounded-md text-3xs font-mono font-bold ${
                            isSelected
                              ? 'bg-amber-950 text-amber-200 dark:bg-stone-900 dark:text-amber-300'
                              : 'bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400'
                          }`}>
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
                      setSelectedCollection('all');
                      setIsThemePanelOpen(false);
                      setThemeSearchQuery('');
                    }}
                    className="text-amber-800 hover:text-amber-900 dark:text-amber-400 font-bold cursor-pointer"
                  >
                    {ed('reg_reset_all_cats')}
                  </button>
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Content Note before archive images of captivity */}
      <div className="px-4 py-2.5 rounded-xl bg-stone-100/90 dark:bg-stone-900/80 border border-stone-200 dark:border-stone-800 flex items-center gap-2.5 text-xs text-stone-600 dark:text-stone-400">
        <Info className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
        <span>
          <strong className="font-semibold text-stone-800 dark:text-stone-200">{ed('reg_note_label')}:</strong> {ed('reg_note_body')}
        </span>
      </div>

      {/* Grid or List View Container */}
      <div
        ref={galleryTopRef}
        id="iconography-grid-panel-registry"
        role="tabpanel"
        aria-labelledby="iconography-grid-tab-registry"
        className="scroll-mt-36"
      >
        {filteredIllustrations.length === 0 ? (
          <div className="p-16 rounded-3xl border border-dashed border-stone-200 dark:border-stone-800 text-center space-y-3">
            <HelpCircle className="w-10 h-10 text-stone-400 mx-auto" />
            <h3 className="text-sm font-sans font-bold text-stone-800 dark:text-stone-200">
              {ed('reg_empty_title')}
            </h3>
            <p className="text-xs text-stone-400 max-w-md mx-auto">
              {ed('reg_empty_body')}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedCollection('all');
                setSelectedLanguage('all');
              }}
              className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/20 text-amber-900 dark:text-amber-300 border border-amber-200/50 dark:border-amber-900/40 text-xs font-sans font-bold transition-all cursor-pointer"
            >
              {ed('reg_clear_btn')}
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <StaggerGrid 
            role="region" 
            aria-label={ed('reg_gallery_aria')} 
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
          >
            {visibleIllustrations.map((item, idx) => (
              <IconographyGridCard
                key={item.objectId}
                item={item}
                priority={idx < 9}
                reducedMotion={Boolean(reducedMotion)}
                onSelect={setActiveIllustration}
              />
            ))}
          </StaggerGrid>
        ) : (
          <IconographyListView
            illustrations={visibleIllustrations}
            onSelectIllustration={setActiveIllustration}
          />
        )}
      </div>

      <IconographyPaginationControls
        totalFiltered={filteredIllustrations.length}
        paginationMode={paginationMode}
        currentPage={currentPage}
        pageSize={pageSize}
        totalPages={totalPages}
        pageNumbers={pageNumbers}
        jumpInput={jumpInput}
        onJumpInputChange={setJumpInput}
        onPageChange={handlePageChange}
        onJumpSubmit={handleJumpSubmit}
        visibleStreamCount={visibleStreamCount}
        onLoadMoreStream={() => setVisibleStreamCount((prev) => prev + 36)}
        onSwitchToWindowed={() => setPaginationMode('windowed')}
      />

      {/* Archival Deep Zoom & Citation Loupe Modal */}
      {activeIllustration && (
        <Suspense fallback={null}>
          <ArchivalLoupeModal
            illustration={activeIllustration}
            illustrationsList={filteredIllustrations}
            onSelectIllustration={(item) => setActiveIllustration(item)}
            onClose={() => setActiveIllustration(null)}
            academiaVariant="slavery-images"
          />
        </Suspense>
      )}
    </div>
  );
};

export default SlaveTradeIconography;
