import React, { useState, useMemo, useEffect } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { ENTITY_BLOCS, EntityBlocId, BlocCategory, getAllBlocs, useEntityBlocsLoaded } from '../data/entityBlocs';
import { WIKIPEDIA_BLOC_DOSSIERS, useWikipediaBlocAtlasLoaded } from '../data/wikipediaBlocAtlas';
import { COUNTRY_HEADER_DATA, useCountryHeaderDataLoaded } from '../data/countryHeaderData';
import { atlas } from '../data/atlas-store';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { AtlasSelect } from './common/AtlasSelect';
import { BlocWikiDossierTabs, type BlocWikiTabId } from './blocs/BlocWikiDossierTabs';
import { BlocMemberStatesGrid } from './blocs/BlocMemberStatesGrid';
import { formatPopulation, formatGDP, formatCurrency } from '../data/atlas-formatters';
import {
  Layers,
  ChevronDown,
  ArrowRightLeft,
  Building2,
  TrendingUp,
  BookOpen,
  ExternalLink,
  Globe,
  FileText,
  Languages
} from 'lucide-react';

import { navigateToAtlasRoute } from '../utils/urlRouting';
import { useLocaleNamespace } from '../i18n/LanguageContext';

interface EntityBlocsBrowserProps {
  onSelectCountry: (entityId: string) => void;
  initialBlocId?: EntityBlocId | string;
  onSelectBloc?: (blocId: EntityBlocId) => void;
  onNavigateTab?: (tab: string) => void;
}

const resolveCanonicalBlocId = (raw?: string): EntityBlocId | undefined => {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (trimmed in ENTITY_BLOCS) return trimmed as EntityBlocId;
  const lower = trimmed.toLowerCase();
  const matched = (Object.keys(ENTITY_BLOCS) as EntityBlocId[]).find(
    key => key.toLowerCase() === lower || ENTITY_BLOCS[key].shortName.toLowerCase() === lower
  );
  return matched;
};

export const EntityBlocsBrowser: React.FC<EntityBlocsBrowserProps> = ({
  onSelectCountry,
  initialBlocId = 'ECOWAS',
  onSelectBloc,
  onNavigateTab
}) => {
  const [selectedBlocId, setSelectedBlocId] = useState<EntityBlocId>(
    () => resolveCanonicalBlocId(initialBlocId) || 'ECOWAS'
  );
  const [searchFilter, setSearchFilter] = useState('');
  const [compareBlocId, setCompareBlocId] = useState<EntityBlocId>('EAC');
  const [showCompareMode, setShowCompareMode] = useState(false);
  const [activeWikiTab, setActiveWikiTab] = useState<BlocWikiTabId>('overview');

  useEntityBlocsLoaded();
  useWikipediaBlocAtlasLoaded();
  const headerLoaded = useCountryHeaderDataLoaded();
  const extendedLoaded = useAtlasExtendedLoaded();
  const obsRevision = useAtlasObservationRevision();
  const allBlocs = getAllBlocs();
  const e = useLocaleNamespace('editorial');

  const getCategoryLabel = (cat: BlocCategory): string => {
    switch (cat) {
      case 'Regional Economic Communities':
        return e('bloc.cat_rec');
      case 'Trade & Customs Unions':
        return e('bloc.cat_trade');
      case 'Continental Tiers':
        return e('bloc.cat_tiers');
      case 'Income & Vulnerability':
        return e('bloc.cat_income');
      case 'Resource Intensity':
        return e('bloc.cat_resource');
      default:
        return cat;
    }
  };

  useEffect(() => {
    const resolved = resolveCanonicalBlocId(initialBlocId);
    if (resolved) {
      setSelectedBlocId(resolved);
    }
  }, [initialBlocId]);

  const handleChooseBloc = (blocId: EntityBlocId) => {
    setSelectedBlocId(blocId);
    onSelectBloc?.(blocId);
  };

  const categories: BlocCategory[] = [
    'Regional Economic Communities',
    'Trade & Customs Unions',
    'Continental Tiers',
    'Income & Vulnerability',
    'Resource Intensity'
  ];

  const currentBloc = ENTITY_BLOCS[selectedBlocId] || ENTITY_BLOCS['ECOWAS'];
  const wikiDossier = WIKIPEDIA_BLOC_DOSSIERS[selectedBlocId] || WIKIPEDIA_BLOC_DOSSIERS['ECOWAS'];

  // Accordion state: only one accordion open at any time
  const [openCategory, setOpenCategory] = useState<BlocCategory | null>(() => currentBloc.category);

  // Auto-expand the accordion of the selected bloc if it's in a different category
  useEffect(() => {
    if (currentBloc.category) {
      setOpenCategory(currentBloc.category);
    }
  }, [selectedBlocId, currentBloc.category]);

  const handleToggleCategory = (cat: BlocCategory) => {
    setOpenCategory(prev => (prev === cat ? null : cat));
  };

  // Members list
  const currentMembers = useMemo(() => {
    return (currentBloc?.memberIso3s || [])
      .map(iso => atlas.getEntity(iso))
      .filter((e): e is NonNullable<typeof e> => Boolean(e))
      .filter(e => {
        if (!searchFilter) return true;
        const q = searchFilter.toLowerCase();
        const header = COUNTRY_HEADER_DATA[e.id];
        const langs = header?.languages?.official?.join(' ') || e.languages?.official?.join(' ') || '';
        const govt = header?.governmentType || e.governmentType || '';
        return (
          e.name.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q) ||
          e.capital.toLowerCase().includes(q) ||
          langs.toLowerCase().includes(q) ||
          govt.toLowerCase().includes(q)
        );
      });
  }, [currentBloc, searchFilter, headerLoaded, extendedLoaded]);

  const topCompareIso3s = useMemo(() => {
    return (currentBloc?.memberIso3s || [])
      .map((iso) => ({
        iso,
        gdp: atlas.getIndicatorValue(iso, 'NY.GDP.MKTP.CD') ?? 0,
      }))
      .sort((a, b) => b.gdp - a.gdp)
      .slice(0, 4)
      .map((item) => item.iso);
  }, [currentBloc, extendedLoaded, obsRevision]);

  // Aggregate stats calculator
  const calculateBlocAggregates = (blocId: EntityBlocId) => {
    const bloc = ENTITY_BLOCS[blocId];
    if (!bloc) return { pop: 0, gdp: 0, avgHdi: 0, gdpPerCapita: 0, count: 0 };

    const entities = bloc.memberIso3s
      .map(iso => atlas.getEntity(iso))
      .filter((e): e is NonNullable<typeof e> => Boolean(e));

    const totalPop = entities.reduce((acc, e) => {
      const p = atlas.getIndicatorValue(e.id, 'SP.POP.TOTL') ?? atlas.getIndicatorValue(e.id, 'POPULATION') ?? 0;
      return acc + p;
    }, 0);

    const totalGdp = entities.reduce((acc, e) => {
      const g = atlas.getIndicatorValue(e.id, 'NY.GDP.MKTP.CD') ?? atlas.getIndicatorValue(e.id, 'GDP_NOMINAL') ?? 0;
      return acc + g;
    }, 0);

    const hdiList = entities
      .map(e => ({
        hdi: atlas.getIndicatorValue(e.id, 'UNDP.HDI.INDEX') ?? atlas.getIndicatorValue(e.id, 'HDI'),
        pop: atlas.getIndicatorValue(e.id, 'SP.POP.TOTL') ?? atlas.getIndicatorValue(e.id, 'POPULATION') ?? 1
      }))
      .filter((item): item is { hdi: number; pop: number } => typeof item.hdi === 'number' && item.hdi > 0);

    const totalHdiPop = hdiList.reduce((acc, i) => acc + i.pop, 0);
    const avgHdi = totalHdiPop > 0
      ? hdiList.reduce((acc, i) => acc + i.hdi * i.pop, 0) / totalHdiPop
      : (hdiList.length ? hdiList.reduce((acc, i) => acc + i.hdi, 0) / hdiList.length : 0);

    // GDP per Capita: totalGdp in $Billion, totalPop in Million -> ($B * 1e9) / (M * 1e6) = (totalGdp / totalPop) * 1000
    const gdpPerCapita = totalPop > 0 && totalGdp > 0 ? (totalGdp / totalPop) * 1000 : 0;

    return {
      pop: totalPop,
      gdp: totalGdp,
      avgHdi,
      gdpPerCapita,
      count: entities.length
    };
  };

  const currentAgg = useMemo(
    () => calculateBlocAggregates(selectedBlocId),
    [selectedBlocId, extendedLoaded, obsRevision]
  );
  const compareAgg = useMemo(
    () => calculateBlocAggregates(compareBlocId),
    [compareBlocId, extendedLoaded, obsRevision]
  );

  return (
    <section aria-label={e('bloc.section_aria')} className="space-y-8 md:space-y-9">
      {/* Top Header Card with MD3 surface elevation */}
      <m.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/90 backdrop-blur-md p-6 sm:p-8 shadow-sm transition-all"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-2xs font-mono font-bold tracking-wider text-emerald-700 dark:text-emerald-400">
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span>{e('bloc.eyebrow')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-zinc-50 font-display tracking-tight">
              {e('bloc.title')}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 max-w-3xl leading-relaxed">
              {e('bloc.subtitle')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowCompareMode(!showCompareMode)}
            className={`flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl border text-xs font-bold transition-all cursor-pointer shadow-xs shrink-0 ${
              showCompareMode
                ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950 border-zinc-950 dark:border-zinc-100'
                : 'bg-zinc-100/90 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border-zinc-200/90 dark:border-zinc-700 hover:bg-zinc-200/90 dark:hover:bg-zinc-750'
            }`}
          >
            <ArrowRightLeft className="w-4 h-4 text-amber-500" />
            <span>{showCompareMode ? e('bloc.exit_compare') : e('bloc.side_compare')}</span>
          </button>
        </div>
      </m.div>

      {/* Comparison Mode Deck */}
      <AnimatePresence>
        {showCompareMode && (
          <m.div 
            initial={{ opacity: 0, height: 0, scale: 0.98 }}
            animate={{ opacity: 1, height: 'auto', scale: 1 }}
            exit={{ opacity: 0, height: 0, scale: 0.98 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="overflow-hidden rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/60 p-6 sm:p-8 space-y-6 shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <h2 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{e('bloc.compare_heading')}</span>
              </h2>
              <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">{e('bloc.live_agg')}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Bloc Selection */}
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-3xl space-y-4 shadow-sm">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 font-mono">{e('bloc.primary_bloc')}</label>
                <AtlasSelect
                  aria-label={e('bloc.select_primary_aria')}
                  value={selectedBlocId}
                  onChange={e => handleChooseBloc(e.target.value as EntityBlocId)}
                  accent="emerald"
                  size="md"
                  className="w-full font-bold rounded-2xl"
                >
                  {allBlocs.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.shortName} ({e('bloc.nations_count', { count: b.memberCount })}) — {getCategoryLabel(b.category)}
                    </option>
                  ))}
                </AtlasSelect>

                <div className="grid grid-cols-2 gap-3.5 pt-2">
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800">
                    <div className="text-3xs uppercase font-mono font-bold text-zinc-500 dark:text-zinc-400">{e('bloc.total_pop')}</div>
                    <div className="text-lg font-black text-emerald-700 dark:text-emerald-400 mt-0.5 font-mono">{formatPopulation(currentAgg.pop)}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800">
                    <div className="text-3xs uppercase font-mono font-bold text-zinc-500 dark:text-zinc-400">{e('bloc.combined_gdp')}</div>
                    <div className="text-lg font-black text-amber-700 dark:text-amber-400 mt-0.5 font-mono">{formatGDP(currentAgg.gdp)}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800">
                    <div className="text-3xs uppercase font-mono font-bold text-zinc-500 dark:text-zinc-400">{e('bloc.gdp_pc')}</div>
                    <div className="text-lg font-black text-indigo-700 dark:text-indigo-400 mt-0.5 font-mono">{formatCurrency(currentAgg.gdpPerCapita)}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800">
                    <div className="text-3xs uppercase font-mono font-bold text-zinc-500 dark:text-zinc-400">{e('bloc.avg_hdi')}</div>
                    <div className="text-lg font-black text-teal-700 dark:text-teal-400 mt-0.5 font-mono">{currentAgg.avgHdi > 0 ? currentAgg.avgHdi.toFixed(3) : '—'}</div>
                  </div>
                </div>
              </div>

              {/* Right Bloc Selection */}
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-3xl space-y-4 shadow-sm">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 font-mono">{e('bloc.benchmark_bloc')}</label>
                <AtlasSelect
                  aria-label={e('bloc.select_benchmark_aria')}
                  value={compareBlocId}
                  onChange={e => setCompareBlocId(e.target.value as EntityBlocId)}
                  accent="emerald"
                  size="md"
                  className="w-full font-bold rounded-2xl"
                >
                  {allBlocs.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.shortName} ({e('bloc.nations_count', { count: b.memberCount })}) — {getCategoryLabel(b.category)}
                    </option>
                  ))}
                </AtlasSelect>

                <div className="grid grid-cols-2 gap-3.5 pt-2">
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800">
                    <div className="text-3xs uppercase font-mono font-bold text-zinc-500 dark:text-zinc-400">{e('bloc.total_pop')}</div>
                    <div className="text-lg font-black text-emerald-700 dark:text-emerald-400 mt-0.5 font-mono">{formatPopulation(compareAgg.pop)}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800">
                    <div className="text-3xs uppercase font-mono font-bold text-zinc-500 dark:text-zinc-400">{e('bloc.combined_gdp')}</div>
                    <div className="text-lg font-black text-amber-700 dark:text-amber-400 mt-0.5 font-mono">{formatGDP(compareAgg.gdp)}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800">
                    <div className="text-3xs uppercase font-mono font-bold text-zinc-500 dark:text-zinc-400">{e('bloc.gdp_pc')}</div>
                    <div className="text-lg font-black text-indigo-700 dark:text-indigo-400 mt-0.5 font-mono">{formatCurrency(compareAgg.gdpPerCapita)}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800">
                    <div className="text-3xs uppercase font-mono font-bold text-zinc-500 dark:text-zinc-400">{e('bloc.avg_hdi')}</div>
                    <div className="text-lg font-black text-teal-700 dark:text-teal-400 mt-0.5 font-mono">{compareAgg.avgHdi > 0 ? compareAgg.avgHdi.toFixed(3) : '—'}</div>
                  </div>
                </div>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Top Section: Side-by-Side Cards (21 Groupings Panel on Left, Bloc Identity Card on Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: 21 Groupings Accordion Panel (4 of 12 cols on desktop) */}
        <div className="lg:col-span-4 xl:col-span-4 flex flex-col">
          <div className="bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-800 dark:text-zinc-200 font-mono flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{e('bloc.groupings_heading')}</span>
              </h2>
              <span className="text-3xs font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                {e('bloc.accordions_count')}
              </span>
            </div>

            {/* Accordion Categories Container */}
            <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1 custom-scrollbar">
              {categories.map(cat => {
                const blocsInCat = allBlocs.filter(b => b.category === cat);
                const isOpen = openCategory === cat;
                const containsSelected = blocsInCat.some(b => b.id === selectedBlocId);

                return (
                  <div 
                    key={cat} 
                    className={`rounded-2xl border transition-all overflow-hidden ${
                      isOpen
                        ? 'border-emerald-300/80 dark:border-emerald-800/80 bg-zinc-50/50 dark:bg-zinc-950/40 shadow-xs'
                        : containsSelected
                        ? 'border-zinc-300 dark:border-zinc-700 bg-zinc-50/30 dark:bg-zinc-950/20'
                        : 'border-zinc-200/70 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/40 hover:border-zinc-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    {/* Accordion Header Button */}
                    <button
                      type="button"
                      onClick={() => handleToggleCategory(cat)}
                      className="w-full flex items-center justify-between p-3.5 text-left cursor-pointer transition-colors hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50"
                      aria-expanded={isOpen}
                    >
                      <div className="flex items-center gap-2 min-w-0 pr-2">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${
                          containsSelected ? 'bg-emerald-500 ring-2 ring-emerald-500/30' : 'bg-zinc-400 dark:bg-zinc-600'
                        }`} />
                        <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 font-display truncate">
                          {getCategoryLabel(cat)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-2xs font-mono font-semibold text-zinc-500 dark:text-zinc-400 tabular-nums">
                          {blocsInCat.length}
                        </span>
                        <m.div
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ duration: 0.2, ease: 'easeInOut' }}
                        >
                          <ChevronDown className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                        </m.div>
                      </div>
                    </button>

                    {/* Accordion Content Panel */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <m.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: 'easeInOut' }}
                          className="overflow-hidden"
                        >
                          <div className="p-2 pt-0 space-y-1.5 border-t border-zinc-100 dark:border-zinc-800/60 mt-1">
                            {blocsInCat.map(bloc => {
                              const isSelected = selectedBlocId === bloc.id;
                              return (
                                <m.button
                                  key={bloc.id}
                                  whileHover={{ x: 2 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={() => handleChooseBloc(bloc.id)}
                                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs font-semibold transition-all cursor-pointer ${
                                    isSelected
                                      ? 'bg-zinc-950 text-white dark:bg-emerald-500/20 dark:text-emerald-300 dark:border dark:border-emerald-500/60 shadow-sm font-bold'
                                      : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 border border-zinc-200/60 dark:border-zinc-800/70'
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0 pr-1">
                                    <svg className="w-2.5 h-2.5 shrink-0" viewBox="0 0 10 10" aria-hidden="true">
                                      <circle cx="5" cy="5" r="5" fill={bloc.color} />
                                    </svg>
                                    <span className="truncate">{bloc.shortName}</span>
                                  </div>
                                  <span className={`font-mono text-3xs px-1.5 py-0.5 rounded-md shrink-0 ${
                                    isSelected
                                      ? 'bg-zinc-800 text-zinc-200 dark:bg-emerald-950/80 dark:text-emerald-300 font-bold'
                                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                                  }`}>
                                    {e('bloc.states_count', { count: bloc.memberCount })}
                                  </span>
                                </m.button>
                              );
                            })}
                          </div>
                        </m.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Regional Economic Communities Card with Rich Wikipedia Explorer (8 of 12 cols) */}
        <div className="lg:col-span-8 xl:col-span-8 flex flex-col">
          <AnimatePresence mode="wait">
            <m.div
              key={selectedBlocId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="flex flex-col"
            >
              {/* Bloc Identity & Wikipedia Card */}
              <div 
                id="bloc-identity-card"
                className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/90 p-6 sm:p-7 space-y-6 shadow-sm flex flex-col justify-between"
              >
                {/* Header Info */}
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="inline-flex items-center gap-2">
                        <svg className="w-3 h-3 shrink-0" viewBox="0 0 12 12" aria-hidden="true">
                          <circle cx="6" cy="6" r="6" fill={currentBloc.color} />
                        </svg>
                        <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
                          {getCategoryLabel(currentBloc.category)}
                        </span>
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-zinc-50 font-display tracking-tight flex flex-wrap items-center gap-2">
                        <span>{currentBloc.name}</span>
                        <span className="text-zinc-500 dark:text-zinc-400 font-mono text-base sm:text-lg font-semibold">({currentBloc.id})</span>
                      </h2>
                    </div>

                    <div className="flex items-center gap-2 self-start flex-wrap">
                      {currentBloc.establishedYear && (
                        <span className="text-xs font-mono font-bold text-zinc-600 dark:text-zinc-400">
                          {e('bloc.est_year', { year: currentBloc.establishedYear })}
                        </span>
                      )}
                      {topCompareIso3s.length >= 2 && (
                        <button
                          type="button"
                          onClick={() =>
                            navigateToAtlasRoute(`compare?countries=${topCompareIso3s.join(',')}`, onNavigateTab)
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer"
                        >
                          <ArrowRightLeft className="w-3.5 h-3.5" />
                          <span>{e('bloc.compare_top', { count: topCompareIso3s.length })}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          navigateToAtlasRoute(`map?bloc=${encodeURIComponent(currentBloc.id)}`, onNavigateTab)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/70 text-xs font-mono font-bold text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-colors cursor-pointer"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>{e('bloc.map_overlay')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          navigateToAtlasRoute('analytics?tab=correlation&x=NY.GDP.MKTP.CD&y=UNDP.HDI.INDEX', onNavigateTab)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-xs font-mono font-bold text-indigo-800 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors cursor-pointer"
                      >
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>{e('bloc.gdp_vs_hdi')}</span>
                      </button>
                      {wikiDossier && (
                        <a
                          href={wikiDossier.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/70 text-xs font-mono font-bold text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Wikipedia</span>
                          <ExternalLink className="w-3 h-3 opacity-70" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Summary Extract */}
                  <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-normal">
                    {wikiDossier ? wikiDossier.extract : e('bloc.loading_dossier')}
                  </p>

                  {/* Metadata Chips */}
                  {wikiDossier && (
                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-zinc-600 dark:text-zinc-400">
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-zinc-100/80 dark:bg-zinc-800/80">
                        <Building2 className="w-3.5 h-3.5 text-zinc-500" />
                        <span><strong>{e('bloc.hq_label')}</strong> {wikiDossier.headquartersCity}</span>
                      </div>
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-zinc-100/80 dark:bg-zinc-800/80">
                        <FileText className="w-3.5 h-3.5 text-zinc-500" />
                        <span><strong>{e('bloc.treaty_label')}</strong> {wikiDossier.foundingTreaty}</span>
                      </div>
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-zinc-100/80 dark:bg-zinc-800/80">
                        <Languages className="w-3.5 h-3.5 text-zinc-500" />
                        <span><strong>{e('bloc.languages_label')}</strong> {wikiDossier.officialWorkingLanguages.join(', ')}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Quick Metrics Bar - 5 High Contrast MD3 Tonal Indicators */}
                <div 
                  id="bloc-quick-metrics-bar"
                  className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 pt-2"
                >
                  <div className="p-3.5 sm:p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/90 dark:border-zinc-800 transition-all hover:shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="text-2xs uppercase font-mono font-bold tracking-wider text-zinc-800 dark:text-zinc-200">{e('bloc.member_states')}</div>
                      <div className="text-xl font-black text-zinc-950 dark:text-white mt-1 font-mono">{currentBloc.memberCount}</div>
                    </div>
                    <div className="text-3xs font-semibold text-zinc-600 dark:text-zinc-400 mt-1.5">{e('bloc.sovereign_nations')}</div>
                  </div>

                  <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/90 dark:border-emerald-800/70 transition-all hover:shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="text-2xs uppercase font-mono font-bold tracking-wider text-emerald-900 dark:text-emerald-300">{e('bloc.combined_pop')}</div>
                      <div className="text-xl font-black text-emerald-800 dark:text-emerald-400 mt-1 font-mono">{formatPopulation(currentAgg.pop)}</div>
                    </div>
                    <div className="text-3xs font-semibold text-emerald-700 dark:text-emerald-400 mt-1.5">{e('bloc.demo_2024')}</div>
                  </div>

                  <div className="p-3.5 sm:p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200/90 dark:border-amber-800/70 transition-all hover:shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="text-2xs uppercase font-mono font-bold tracking-wider text-amber-900 dark:text-amber-300">{e('bloc.combined_gdp')}</div>
                      <div className="text-xl font-black text-amber-800 dark:text-amber-400 mt-1 font-mono">{formatGDP(currentAgg.gdp)}</div>
                    </div>
                    <div className="text-3xs font-semibold text-amber-700 dark:text-amber-400 mt-1.5">{e('bloc.nominal_usd_2024')}</div>
                  </div>

                  <div className="p-3.5 sm:p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/90 dark:border-indigo-800/70 transition-all hover:shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="text-2xs uppercase font-mono font-bold tracking-wider text-indigo-900 dark:text-indigo-300">{e('bloc.avg_gdp_pc')}</div>
                      <div className="text-xl font-black text-indigo-800 dark:text-indigo-400 mt-1 font-mono">{formatCurrency(currentAgg.gdpPerCapita)}</div>
                    </div>
                    <div className="text-3xs font-semibold text-indigo-700 dark:text-indigo-400 mt-1.5">{e('bloc.per_capita_avg')}</div>
                  </div>

                  <div className="p-3.5 sm:p-4 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/90 dark:border-teal-800/70 transition-all hover:shadow-sm flex flex-col justify-between col-span-2 sm:col-span-1 xl:col-span-1">
                    <div>
                      <div className="text-2xs uppercase font-mono font-bold tracking-wider text-teal-900 dark:text-teal-300">{e('bloc.avg_hdi')}</div>
                      <div className="text-xl font-black text-teal-800 dark:text-teal-400 mt-1 font-mono">
                        {currentAgg.avgHdi > 0 ? currentAgg.avgHdi.toFixed(3) : '—'}
                      </div>
                    </div>
                    <div className="text-3xs font-semibold text-teal-700 dark:text-teal-400 mt-1.5">{e('bloc.weighted_hdi')}</div>
                  </div>
                </div>

                {/* Rich Wikipedia Dossier Section Tabs */}
                <BlocWikiDossierTabs
                  activeWikiTab={activeWikiTab}
                  onChangeTab={setActiveWikiTab}
                  wikiDossier={wikiDossier}
                />
              </div>
            </m.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Section: Full-Width Member States Panel with Controlled Top Margin */}
      <BlocMemberStatesGrid
        selectedBlocId={selectedBlocId}
        blocShortName={currentBloc.shortName}
        members={currentMembers}
        searchFilter={searchFilter}
        onChangeSearchFilter={setSearchFilter}
        onSelectCountry={onSelectCountry}
      />
    </section>
  );
};

export default EntityBlocsBrowser;
