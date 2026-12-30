import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { 
  SlidingPill,
  usePrefersReducedMotion 
} from '../utils/motion';
import { AtlasTabList } from '../components/common/AtlasTabList';
import { DeferredDataIndicator } from '../components/common/DeferredDataIndicator';
import { atlas } from '../data/atlas-store';
import { useAtlasExtendedLoaded } from '../hooks/useAtlasExtendedLoaded';
import { CountryFlag } from '../components/CountryFlag';
import { ArchivalImageViewer } from '../components/common/ArchivalImageViewer';
import { useDensity } from '../contexts/DensityContext';
import { useOptionalActiveFocus } from '../contexts/ActiveFocusContext';
import { useTOr } from '../i18n/LanguageContext';
const ArchivalLoupeModal = lazyWithRetry(
  () => import('../components/slaveVoyages/ArchivalLoupeModal').then(m => ({ default: m.ArchivalLoupeModal })),
  'ArchivalLoupeModal'
);
import { DynamicIcon } from '../components/DynamicIcon';
import {
  INITIAL_UNESCO_HERITAGE_SITES,
  ensureUnescoHeritageSitesLoaded,
  subscribeUnescoHeritageSites,
  useUnescoHeritageSitesLoaded,
  unescoSiteToIllustration,
  BIOME_OPTIONS,
  BiomeFilter,
  deriveSiteBiome
} from '../data/unescoHeritageRegistry';
import { SlaveTradeIllustration, UnescoSiteMetadata } from '../data/slaveTradeIllustrations';
const EcologicalBiomeSlidePanel = lazyWithRetry(
  () => import('../components/heritage/EcologicalBiomeSlidePanel').then(m => ({ default: m.EcologicalBiomeSlidePanel })),
  'EcologicalBiomeSlidePanel'
);
const HeritageDirectoryGrid = lazyWithRetry(
  () => import('../components/heritage/HeritageDirectoryGrid').then(m => ({ default: m.HeritageDirectoryGrid })),
  'HeritageDirectoryGrid'
);
const HeritageXmlModal = lazyWithRetry(
  () => import('../components/heritage/HeritageXmlModal').then(m => ({ default: m.HeritageXmlModal })),
  'HeritageXmlModal'
);
import { readUploadedTextFile } from '../utils/fileUpload';
import { readStorageJson, writeStorageJson } from '../utils/storageCache';
import {
  Landmark,
  Search,
  Upload,
  X,
  AlertTriangle,
  Globe2,
  SlidersHorizontal,
  Dna,
  Volume2,
} from 'lucide-react';

import {
  getCountryKingdomMatches,
  getCountryToponymMatches,
  getCountryEthnicGroupMatches,
  getCountryMotherTongueMatches,
  buildEntityEthnicTreeRoute,
  buildEntityLanguagesRoute,
} from '../data/atlasCrossLinks';
import { ensureDetailedKingdomsLoaded, useDetailedKingdomsLoaded } from '../data/preColonialKingdomsDetailed';
import { ensureMotherTonguesAudioLoaded, useMotherTonguesAudioLoaded } from '../data/motherTonguesAudioData';
import { ensureEthnicToCountryMapLoaded, useEthnicToCountryMapLoaded } from '../data/ethnicToCountryMap';
import { navigateToAtlasRoute } from '../utils/urlRouting';

export { deriveSiteBiome, BIOME_OPTIONS };
export type { BiomeFilter };

interface HeritageViewProps {
  onSelectCountry: (entityId: string) => void;
  initialSiteId?: number;
  initialViewMode?: ViewMode;
  initialRegion?: RegionFilter;
  initialCategory?: CategoryFilter;
  initialBiome?: string;
  onSelectSite?: (siteId: number) => void;
  onViewModeChange?: (view: ViewMode) => void;
  onRegionChange?: (region: RegionFilter) => void;
  onCategoryChange?: (cat: CategoryFilter) => void;
  onBiomeChange?: (biome: string) => void;
  onNavigateTab?: (tab: string) => void;
}

type RegionFilter = 'All' | 'Africa' | 'Arab States';
type CategoryFilter = 'All' | 'Cultural' | 'Natural' | 'Mixed' | 'Danger';
type ViewMode = 'viewer' | 'directory';

const UNESCO_CUSTOM_XML_STORAGE_KEY = 'afriata_unesco_xml_sites_v1';

export const HeritageView: React.FC<HeritageViewProps> = ({
  onSelectCountry,
  initialSiteId,
  initialViewMode,
  initialRegion,
  initialCategory,
  initialBiome,
  onSelectSite,
  onViewModeChange,
  onRegionChange,
  onCategoryChange,
  onBiomeChange,
  onNavigateTab
}) => {
  const tOr = useTOr();
  const activeFocusCtx = useOptionalActiveFocus();
  // Load custom ingested XML rows from localStorage or hydrate the curated Africa + Arab States registry lazily
  const [hasCustomXml, setHasCustomXml] = useState<boolean>(() => {
    const parsed = readStorageJson<UnescoSiteMetadata[] | null>(
      UNESCO_CUSTOM_XML_STORAGE_KEY,
      null,
      { legacyKey: 'africalia_unesco_xml_sites_v1' }
    );
    return Array.isArray(parsed) && parsed.length > 0 && Boolean(parsed[0]?.license);
  });
  const xmlModalTimerRef = React.useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (xmlModalTimerRef.current !== null) {
        window.clearTimeout(xmlModalTimerRef.current);
      }
    };
  }, []);

  const [unescoSites, setUnescoSites] = useState<UnescoSiteMetadata[]>(() => {
    const parsed = readStorageJson<UnescoSiteMetadata[] | null>(
      UNESCO_CUSTOM_XML_STORAGE_KEY,
      null,
      { legacyKey: 'africalia_unesco_xml_sites_v1' }
    );
    if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.license) {
      return parsed;
    }
    return INITIAL_UNESCO_HERITAGE_SITES;
  });

  useEffect(() => {
    let cancelled = false;
    const unsub = subscribeUnescoHeritageSites(() => {
      if (!cancelled && !hasCustomXml) {
        setUnescoSites([...INITIAL_UNESCO_HERITAGE_SITES]);
      }
    });
    if (!hasCustomXml) {
      ensureUnescoHeritageSitesLoaded().then(sites => {
        if (!cancelled && !hasCustomXml && sites.length > 0) {
          setUnescoSites([...sites]);
        }
      });
    }
    return () => {
      cancelled = true;
      unsub();
    };
  }, [hasCustomXml]);

  const reducedMotion = usePrefersReducedMotion();
  const unescoLoaded = useUnescoHeritageSitesLoaded();
  const extendedLoaded = useAtlasExtendedLoaded();
  const kingdomsLoaded = useDetailedKingdomsLoaded();
  const motherTonguesLoaded = useMotherTonguesAudioLoaded();
  const ethnicMapLoaded = useEthnicToCountryMapLoaded();
  const { density } = useDensity();

  useEffect(() => {
    void ensureDetailedKingdomsLoaded();
    void ensureMotherTonguesAudioLoaded();
    void ensureEthnicToCountryMapLoaded();
  }, []);
  const [viewMode, setViewMode] = useState<ViewMode>(() => initialViewMode ?? 'viewer');
  const [regionFilter, setRegionFilter] = useState<RegionFilter>(() => initialRegion ?? 'All');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>(() => initialCategory ?? 'All');
  const [biomeFilter, setBiomeFilter] = useState<BiomeFilter>(() =>
    initialBiome && (BIOME_OPTIONS as readonly string[]).includes(initialBiome)
      ? (initialBiome as BiomeFilter)
      : 'All Biomes'
  );
  const [isBiomePanelOpen, setIsBiomePanelOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    const nextView = initialViewMode ?? 'viewer';
    setViewMode((prev) => (prev === nextView ? prev : nextView));
  }, [initialViewMode]);
  useEffect(() => {
    const nextReg = initialRegion ?? 'All';
    setRegionFilter((prev) => (prev === nextReg ? prev : nextReg));
  }, [initialRegion]);
  useEffect(() => {
    const nextCat = initialCategory ?? 'All';
    setCategoryFilter((prev) => (prev === nextCat ? prev : nextCat));
  }, [initialCategory]);
  useEffect(() => {
    const nextBiome =
      initialBiome && (BIOME_OPTIONS as readonly string[]).includes(initialBiome)
        ? (initialBiome as BiomeFilter)
        : 'All Biomes';
    setBiomeFilter((prev) => (prev === nextBiome ? prev : nextBiome));
  }, [initialBiome]);

  const handleRegionChange = (reg: RegionFilter) => {
    setRegionFilter(reg);
    onRegionChange?.(reg);
  };
  const handleCategoryChange = (cat: CategoryFilter) => {
    setCategoryFilter(cat);
    onCategoryChange?.(cat);
  };
  const handleBiomeChange = (b: BiomeFilter) => {
    setBiomeFilter(b);
    onBiomeChange?.(b === 'All Biomes' ? 'All' : b);
  };
  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    onViewModeChange?.(mode);
  };

  const focusedHeritageEntity = useMemo(() => {
    const focusId = activeFocusCtx?.focus?.countryId?.toUpperCase();
    if (!focusId) return null;
    const entity = atlas.getEntity(focusId);
    if (!entity) return null;
    const count = unescoSites.filter(
      (s) => s.entityId === focusId || s.states.toLowerCase().includes(entity.name.toLowerCase())
    ).length;
    return count > 0 ? { id: focusId, name: entity.name, count } : null;
  }, [activeFocusCtx?.focus?.countryId, unescoSites, extendedLoaded]);

  // Modal state for importing / pasting UNESCO XML
  const [isXmlModalOpen, setIsXmlModalOpen] = useState<boolean>(false);
  const [xmlInputText, setXmlInputText] = useState<string>('');
  const [xmlImportStatus, setXmlImportStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Filtered UNESCO sites based on region, category, biome, and search query
  const filteredSites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return unescoSites.filter(site => {
      const matchesRegion =
        regionFilter === 'All' ||
        site.region.toLowerCase() === regionFilter.toLowerCase();

      const matchesCategory =
        categoryFilter === 'All'
          ? true
          : categoryFilter === 'Danger'
          ? Boolean(site.danger)
          : site.category === categoryFilter;

      const matchesBiome =
        biomeFilter === 'All Biomes' ||
        deriveSiteBiome(site) === biomeFilter;

      const matchesQuery =
        !q ||
        site.site.toLowerCase().includes(q) ||
        site.states.toLowerCase().includes(q) ||
        (site.location && site.location.toLowerCase().includes(q)) ||
        String(site.idNumber).includes(q) ||
        (site.shortDescription && site.shortDescription.toLowerCase().includes(q));

      return matchesRegion && matchesCategory && matchesBiome && matchesQuery;
    });
  }, [unescoSites, regionFilter, categoryFilter, biomeFilter, searchQuery]);

  // Convert filtered UNESCO sites to SlaveTradeIllustration objects for ArchivalImageViewer
  const illustrationsList = useMemo<SlaveTradeIllustration[]>(() => {
    return filteredSites.map(unescoSiteToIllustration);
  }, [filteredSites]);

  const [activeIllustration, setActiveIllustration] = useState<SlaveTradeIllustration | null>(() => {
    if (initialSiteId) {
      const match = INITIAL_UNESCO_HERITAGE_SITES.find(s => s.idNumber === initialSiteId);
      if (match) return unescoSiteToIllustration(match);
    }
    return null;
  });
  const [inspectedModalIllustration, setInspectedModalIllustration] = useState<SlaveTradeIllustration | null>(null);

  // Deep-linking: Automatically select and open initialSiteId if requested via search / URL / map
  useEffect(() => {
    if (!initialSiteId) return;
    const match = unescoSites.find(s => s.idNumber === initialSiteId);
    if (match) {
      const target = unescoSiteToIllustration(match);
      setActiveIllustration(prev => (prev?.objectId === target.objectId ? prev : target));
      setViewMode(prev => (prev === 'viewer' ? prev : 'viewer'));
    }
  }, [initialSiteId, unescoSites]);

  // Keep activeIllustration valid when filters or dataset change
  useEffect(() => {
    if (illustrationsList.length === 0) {
      setActiveIllustration(null);
      return;
    }
    setActiveIllustration(prev => {
      if (prev && illustrationsList.some(item => item.objectId === prev.objectId)) {
        return prev;
      }
      return illustrationsList[0];
    });
  }, [illustrationsList]);

  // Counts for badges
  const africaCount = useMemo(() => unescoSites.filter(s => s.region === 'Africa').length, [unescoSites]);
  const arabStatesCount = useMemo(() => unescoSites.filter(s => s.region === 'Arab States').length, [unescoSites]);
  const dangerCount = useMemo(() => unescoSites.filter(s => s.danger).length, [unescoSites]);

  // Real-time site counts per ecological biome
  const biomeCounts = useMemo(() => {
    const counts: Record<string, number> = { 'All Biomes': unescoSites.length };
    BIOME_OPTIONS.forEach(b => {
      if (b !== 'All Biomes') {
        counts[b] = unescoSites.filter(s => deriveSiteBiome(s) === b).length;
      }
    });
    return counts;
  }, [unescoSites]);

  const loadUnescoXmlParser = () => import('../data/unescoXmlParser');

  // Handle XML file upload or paste
  const handleParseXmlSubmit = async () => {
    const { parseUnescoXmlRows } = await loadUnescoXmlParser();
    const extracted = parseUnescoXmlRows(xmlInputText);
    if (extracted.length === 0) {
      setXmlImportStatus({
        type: 'error',
        message: tOr('heritage.xml_err_no_rows', 'No <row> entries with region "Africa" or "Arab States" were found in the provided XML.')
      });
      return;
    }
    setUnescoSites(extracted);
    writeStorageJson(UNESCO_CUSTOM_XML_STORAGE_KEY, extracted);
    setXmlImportStatus({
      type: 'success',
      message: `${tOr('heritage.xml_success_prefix', 'Extracted UNESCO World Heritage sites across Africa & Arab States:')} ${extracted.length}`
    });
    if (xmlModalTimerRef.current !== null) {
      window.clearTimeout(xmlModalTimerRef.current);
    }
    xmlModalTimerRef.current = window.setTimeout(() => {
      xmlModalTimerRef.current = null;
      setIsXmlModalOpen(false);
      setXmlImportStatus(null);
    }, 1200);
  };

  const handleXmlFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const [content, { parseUnescoXmlRows }] = await Promise.all([
        readUploadedTextFile(file),
        loadUnescoXmlParser(),
      ]);
      setXmlInputText(content);
      const extracted = parseUnescoXmlRows(content);
      if (extracted.length > 0) {
        setUnescoSites(extracted);
        writeStorageJson(UNESCO_CUSTOM_XML_STORAGE_KEY, extracted);
        const africaN = extracted.filter(s => s.region === 'Africa').length;
        const arabN = extracted.filter(s => s.region === 'Arab States').length;
        setXmlImportStatus({
          type: 'success',
          message: `${tOr('heritage.xml_success_prefix', 'Extracted UNESCO World Heritage sites across Africa & Arab States:')} ${extracted.length} (${tOr('heritage.africa_label', 'Africa')}: ${africaN}, ${tOr('heritage.arab_states_label', 'Arab States')}: ${arabN})`
        });
      } else {
        setXmlImportStatus({
          type: 'error',
          message: tOr('heritage.xml_err_file_rows', 'Could not find Africa or Arab States <row> entries in this XML file.')
        });
      }
    } catch (err) {
      setXmlImportStatus({
        type: 'error',
        message: err instanceof Error ? err.message : tOr('heritage.xml_err_read', 'Failed to read XML file.')
      });
    }
  };

  const activeMeta = activeIllustration?.unescoMeta;
  const activeEntity = useMemo(
    () => (activeMeta?.entityId ? atlas.getEntity(activeMeta.entityId) : undefined),
    [activeMeta?.entityId, extendedLoaded]
  );
  const activeKingdomMatch = useMemo(
    () => (activeEntity ? getCountryKingdomMatches(activeEntity)[0] : undefined),
    [activeEntity, kingdomsLoaded]
  );
  const activeToponymMatch = useMemo(
    () => (activeEntity ? getCountryToponymMatches(activeEntity)[0] : undefined),
    [activeEntity]
  );
  const activeEthnicMatch = useMemo(
    () => (activeEntity ? getCountryEthnicGroupMatches(activeEntity)[0] : undefined),
    [activeEntity, ethnicMapLoaded]
  );
  const activeMotherTongueMatch = useMemo(
    () => (activeEntity ? getCountryMotherTongueMatches(activeEntity)[0] : undefined),
    [activeEntity, motherTonguesLoaded]
  );

  return (
    <section aria-label={tOr('heritage.aria_label', 'UNESCO World Heritage Archive and Interactive Visualizer')} className="w-full h-[calc(100dvh-64px)] min-h-[640px] flex flex-col overflow-hidden bg-parchment dark:bg-stone-950 select-none">
      {/* Top Integrated Workbench Bar (matches Castas & Cartography Full-Bleed Header) */}
      <header className="w-full shrink-0 border-b border-stone-200/90 dark:border-stone-800/90 bg-parchment/98 dark:bg-stone-950/98 backdrop-blur-md px-3 sm:px-6 py-2 flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 z-20 shadow-xs">
        
        {/* Left: View Title, Active Property Badge & Country Dossier Jump */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-1.5 rounded-xl bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/15 dark:border-amber-400/20 text-amber-900 dark:text-amber-400 shrink-0">
            <Landmark className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-serif font-bold text-xs sm:text-sm md:text-base text-stone-900 dark:text-stone-100 whitespace-nowrap">
                {tOr('heritage.archive_title', 'UNESCO World Heritage Archive')}
              </h1>
              {activeMeta && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-900 dark:text-amber-300 font-mono text-4xs font-bold border border-amber-500/30 whitespace-nowrap">
                  WHC #{activeMeta.idNumber} · {activeMeta.region}
                </span>
              )}
              {activeMeta?.entityId && activeEntity && (
                <button
                  type="button"
                  onClick={() => onSelectCountry(activeMeta.entityId!)}
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-stone-200/70 hover:bg-stone-300/80 dark:bg-stone-800 dark:hover:bg-stone-700 text-3xs font-mono font-semibold text-stone-800 dark:text-stone-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  title={tOr('heritage.open_dossier_tpl', 'Open {name} Country Dossier').replace('{name}', activeEntity.name)}
                >
                  <CountryFlag entityId={activeMeta.entityId} size="xs" />
                  <span>{activeMeta.states}</span>
                </button>
              )}
              {(activeKingdomMatch || activeToponymMatch) && (
                <button
                  type="button"
                  onClick={() => {
                    const route = activeKingdomMatch
                      ? `archival-cartography?tab=kingdoms&kingdom=${encodeURIComponent(activeKingdomMatch.id)}`
                      : `archival-cartography?tab=curtain&toponym=${encodeURIComponent(activeToponymMatch!.antiqueName)}`;
                    navigateToAtlasRoute(route, onNavigateTab);
                  }}
                  className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-900/10 hover:bg-amber-900/20 dark:bg-amber-400/10 dark:hover:bg-amber-400/20 text-3xs font-mono font-bold text-amber-900 dark:text-amber-300 border border-amber-900/20 dark:border-amber-400/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  title={
                    activeKingdomMatch
                      ? tOr('heritage.explore_kingdom_tpl', 'Explore {name} in Historical Kingdoms Atlas').replace('{name}', activeKingdomMatch.name)
                      : tOr('heritage.inspect_toponym_tpl', 'Inspect "{name}" in Archival Cartography').replace('{name}', activeToponymMatch!.antiqueName)
                  }
                >
                  <Globe2 className="w-3 h-3 shrink-0" />
                  <span>{activeKingdomMatch ? activeKingdomMatch.name : activeToponymMatch!.antiqueName}</span>
                </button>
              )}
              {activeEntity && activeEthnicMatch && (
                <button
                  type="button"
                  onClick={() => navigateToAtlasRoute(buildEntityEthnicTreeRoute(activeEntity), onNavigateTab)}
                  className="hidden lg:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-stone-200/70 hover:bg-stone-300/80 dark:bg-stone-800 dark:hover:bg-stone-700 text-3xs font-mono font-semibold text-stone-800 dark:text-stone-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  title={tOr('heritage.explore_ethnic_tpl', 'Explore {ethnic} lineages for {country} in Ancestral Tree of Life')
                    .replace('{ethnic}', activeEthnicMatch)
                    .replace('{country}', activeEntity.name)}
                >
                  <Dna className="w-3 h-3 shrink-0 text-amber-700 dark:text-amber-400" />
                  <span>{activeEthnicMatch}</span>
                </button>
              )}
              {activeEntity && activeMotherTongueMatch && (
                <button
                  type="button"
                  onClick={() => navigateToAtlasRoute(buildEntityLanguagesRoute(activeEntity), onNavigateTab)}
                  className="hidden lg:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-stone-200/70 hover:bg-stone-300/80 dark:bg-stone-800 dark:hover:bg-stone-700 text-3xs font-mono font-semibold text-stone-800 dark:text-stone-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  title={tOr('heritage.listen_tongue_tpl', 'Listen to {lang} in Languages & Audio').replace('{lang}', activeMotherTongueMatch.language)}
                >
                  <Volume2 className="w-3 h-3 shrink-0 text-teal-700 dark:text-teal-400" />
                  <span>{activeMotherTongueMatch.language}</span>
                </button>
              )}
              {activeIllustration && (
                <span className="text-2xs font-serif italic text-stone-700 dark:text-stone-300 truncate max-w-xs md:max-w-md hidden 2xl:inline">
                  • {activeIllustration.title}
                </span>
              )}
            </div>
            <p className="text-3xs font-mono text-stone-500 dark:text-stone-400 truncate hidden md:block">
              {tOr('heritage.africa_label', 'Africa')} ({africaCount}) &amp; {tOr('heritage.arab_states_label', 'Arab States')} ({arabStatesCount}) • {tOr('heritage.registry_subtitle', '1972 UNESCO World Heritage Convention Registry')}
            </p>
          </div>
        </div>

        {/* Center / Right Controls: Region Filter, Category Filter, Search, XML Ingest & View Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Region Filter Pills */}
          <AtlasTabList<RegionFilter>
            ariaLabel={tOr('heritage.filter_region_aria', 'Filter heritage sites by region')}
            className="relative inline-flex p-0.5 rounded-xl bg-stone-200/70 dark:bg-stone-900 border border-stone-300/60 dark:border-stone-800 text-2xs font-mono"
            value={regionFilter}
            onChange={handleRegionChange}
            items={(['All', 'Africa', 'Arab States'] as RegionFilter[]).map((reg) => ({
              id: reg,
              label:
                reg === 'All'
                  ? `${tOr('heritage.all_label', 'All')} (${unescoSites.length})`
                  : reg === 'Africa'
                  ? `${tOr('heritage.africa_label', 'Africa')} (${africaCount})`
                  : `${tOr('heritage.arab_states_label', 'Arab States')} (${arabStatesCount})`,
            }))}
            getTabClassName={(_item, isSelected) =>
              `relative px-2.5 py-1 rounded-lg font-bold transition-colors duration-150 cursor-pointer select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-500 ${
                isSelected
                  ? 'text-white dark:text-stone-950 shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
              }`
            }
            renderActiveIndicator={() => (
              <SlidingPill
                layoutId="heritageRegionPill"
                className="absolute inset-0 rounded-lg bg-amber-900 dark:bg-amber-500 shadow-2xs"
              />
            )}
            renderItem={({ item, activeIndicator }) => (
              <>
                {activeIndicator}
                <span className="relative z-10">{item.label}</span>
              </>
            )}
          />

          {/* Category Filter Pills */}
          <AtlasTabList<CategoryFilter>
            ariaLabel={tOr('heritage.filter_category_aria', 'Filter heritage sites by category')}
            className="relative inline-flex p-0.5 rounded-xl bg-stone-200/70 dark:bg-stone-900 border border-stone-300/60 dark:border-stone-800 text-2xs font-mono overflow-x-auto max-w-full"
            value={categoryFilter}
            onChange={handleCategoryChange}
            items={(['All', 'Cultural', 'Natural', 'Mixed', 'Danger'] as CategoryFilter[]).map((cat) => ({
              id: cat,
              label:
                cat === 'Danger'
                  ? `${tOr('heritage.danger_label', 'In Danger')} (${dangerCount})`
                  : cat === 'All'
                  ? tOr('heritage.all_label', 'All')
                  : cat === 'Cultural'
                  ? tOr('heritage.cat_cultural', 'Cultural')
                  : cat === 'Natural'
                  ? tOr('heritage.cat_natural', 'Natural')
                  : tOr('heritage.cat_mixed', 'Mixed'),
            }))}
            getTabClassName={(item, isActive) => {
              const isDanger = item.id === 'Danger';
              return `relative px-2 py-1 rounded-lg font-bold transition-colors duration-150 cursor-pointer select-none whitespace-nowrap flex items-center gap-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-500 ${
                isActive
                  ? isDanger
                    ? 'text-white shadow-2xs'
                    : 'text-white dark:text-stone-950 shadow-2xs'
                  : isDanger
                  ? 'text-rose-700 dark:text-rose-400 hover:bg-rose-500/10'
                  : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
              }`;
            }}
            renderActiveIndicator={(item) => (
              <SlidingPill
                layoutId="heritageCategoryPill"
                className={`absolute inset-0 rounded-lg shadow-2xs ${
                  item.id === 'Danger' ? 'bg-rose-600' : 'bg-stone-900 dark:bg-stone-100'
                }`}
              />
            )}
            renderItem={({ item, activeIndicator }) => (
              <>
                {activeIndicator}
                {item.id === 'Danger' && <AlertTriangle className="w-3 h-3 shrink-0 relative z-10" />}
                <span className="relative z-10">{item.label}</span>
              </>
            )}
          />

          {/* Sleek Biome Slide Panel Trigger Button */}
          <button
            type="button"
            onClick={() => setIsBiomePanelOpen(true)}
            className={`px-2.5 py-1 rounded-xl text-2xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
              biomeFilter !== 'All Biomes'
                ? 'bg-emerald-900/15 dark:bg-emerald-500/20 text-emerald-950 dark:text-emerald-300 border-emerald-600/40 dark:border-emerald-500/40 shadow-xs'
                : 'bg-stone-200/70 hover:bg-stone-300/80 dark:bg-stone-900 dark:hover:bg-stone-800 text-stone-700 hover:text-stone-900 dark:text-stone-300 dark:hover:text-stone-100 border-stone-300/60 dark:border-stone-800'
            }`}
            title={tOr('heritage.open_biomes_title', 'Open Ecological Biomes & Biospheres Catalog')}
          >
            <Globe2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="truncate max-w-[120px] sm:max-w-[150px]">
              {biomeFilter === 'All Biomes' ? tOr('heritage.biomes_label', 'Biomes') : biomeFilter}
            </span>
            <span className="px-1.5 py-0.2 rounded-md text-4xs bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 font-mono font-bold">
              {biomeCounts[biomeFilter] ?? unescoSites.length}
            </span>
            <SlidersHorizontal className="w-3 h-3 text-stone-400 shrink-0" />
          </button>

          {/* Compact Search Input */}
          <div className="relative w-36 sm:w-48">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={tOr('heritage.search_placeholder', 'Search site, state, #ID...')}
              aria-label={tOr('heritage.search_placeholder', 'Search UNESCO heritage sites')}
              className="w-full pl-8 pr-6 py-1 rounded-xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 text-xs font-mono text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-1 focus:ring-amber-600"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={tOr('heritage.clear_search', 'Clear heritage search')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {focusedHeritageEntity && (
            <button
              type="button"
              onClick={() =>
                setSearchQuery((prev) =>
                  prev.toLowerCase() === focusedHeritageEntity.name.toLowerCase()
                    ? ''
                    : focusedHeritageEntity.name
                )
              }
              className={`px-2.5 py-1 rounded-xl text-2xs font-mono font-bold flex items-center gap-1 border transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                searchQuery.toLowerCase() === focusedHeritageEntity.name.toLowerCase()
                  ? 'bg-amber-700 text-white border-amber-700'
                  : 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border-amber-300/70 dark:border-amber-800/60 hover:bg-amber-100 dark:hover:bg-amber-900/50'
              }`}
              title={tOr('heritage.filter_focused_title', 'Filter UNESCO sites for focused country ({name})').replace('{name}', focusedHeritageEntity.name)}
            >
              <CountryFlag entityId={focusedHeritageEntity.id} size="xs" />
              <span>{focusedHeritageEntity.name} ({focusedHeritageEntity.count})</span>
            </button>
          )}

          {/* Import UNESCO XML Button */}
          <button
            type="button"
            onClick={() => {
              setIsXmlModalOpen(true);
              setXmlImportStatus(null);
            }}
            className="px-2.5 py-1 rounded-xl bg-amber-900/10 hover:bg-amber-900/20 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 border border-amber-900/25 dark:border-amber-500/30 text-amber-900 dark:text-amber-300 text-2xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
            title={tOr('heritage.import_xml_title', 'Import Official UNESCO World Heritage XML (<query><row>...)')}
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{tOr('heritage.xml_button', 'UNESCO XML')}</span>
          </button>

          {/* Segmented Switchboard: Plate Viewer vs Directory Grid */}
          <AtlasTabList<'viewer' | 'directory'>
            ariaLabel={tOr('heritage.view_format_aria', 'Switch heritage view format')}
            className="relative inline-flex p-0.5 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 shrink-0 shadow-inner"
            value={viewMode}
            onChange={handleViewModeChange}
            items={[
              { id: 'viewer', tabId: 'heritage-view-tab-viewer', controlsId: 'heritage-view-panel-viewer', label: tOr('heritage.tab_viewer', 'Heritage Viewer') },
              { id: 'directory', tabId: 'heritage-view-tab-directory', controlsId: 'heritage-view-panel-directory', label: `${tOr('heritage.tab_grid', 'Grid')} (${illustrationsList.length})` },
            ]}
            getTabClassName={(_item, isActive) =>
              `relative px-2.5 py-1 rounded-lg text-xs font-sans font-bold transition-colors duration-150 cursor-pointer select-none flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-500 ${
                isActive
                  ? 'text-white dark:text-stone-900 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`
            }
            renderActiveIndicator={() => (
              <SlidingPill
                layoutId="heritageViewModePill"
                className="absolute inset-0 rounded-lg bg-stone-900 dark:bg-stone-100 shadow-xs"
              />
            )}
            renderItem={({ item, isActive, activeIndicator }) => (
              <>
                {activeIndicator}
                <DynamicIcon
                  icon={item.id === 'viewer' ? 'lucide:gallery-thumbnails' : 'fluent-mdl2:picture-tile'}
                  className={`w-3.5 h-3.5 shrink-0 relative z-10 ${
                    isActive ? 'text-amber-400 dark:text-amber-600' : 'text-stone-500'
                  }`}
                />
                <span className="relative z-10">{item.label}</span>
              </>
            )}
          />
        </div>
        <div role="status" aria-live="polite" className="sr-only">
          {tOr('heritage.status_showing', 'Showing UNESCO World Heritage properties:')} {illustrationsList.length}.
          {xmlImportStatus?.message ? ` ${xmlImportStatus.message}` : ''}
        </div>
      </header>

      {/* Main Workspace Area: Embedded ArchivalImageViewer or Directory Cards Grid */}
      {viewMode === 'viewer' ? (
        <div
          id="heritage-view-panel-viewer"
          role="tabpanel"
          aria-labelledby="heritage-view-tab-viewer"
          className="flex-1 w-full min-h-0 overflow-hidden relative"
        >
          {activeIllustration ? (
            <ArchivalImageViewer
              illustration={activeIllustration}
              illustrationsList={illustrationsList}
              onSelectIllustration={item => {
                setActiveIllustration(item);
                const numId = item.unescoMeta?.idNumber ?? Number(item.objectId);
                if (Number.isFinite(numId) && numId > 0) onSelectSite?.(numId);
              }}
              onOpenModal={() => setInspectedModalIllustration(activeIllustration)}
              mode="embedded"
              showThumbnails={true}
              academiaVariant="unesco"
            />
          ) : !hasCustomXml && !unescoLoaded && unescoSites.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center p-8">
              <DeferredDataIndicator
                variant="section"
                className="w-full max-w-xl"
                label={tOr('heritage.loading_registry', 'Loading UNESCO World Heritage Registry...')}
              />
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-3">
              <Globe2 className="w-10 h-10 text-stone-400" />
              <p className="text-sm font-serif font-bold text-stone-800 dark:text-stone-200">
                {tOr('heritage.no_matches', 'No UNESCO World Heritage properties match your current filter.')}
              </p>
              <button
                type="button"
                onClick={() => {
                  handleRegionChange('All');
                  handleCategoryChange('All');
                  handleBiomeChange('All Biomes');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-xl bg-amber-900 text-white text-xs font-mono font-bold cursor-pointer"
              >
                {tOr('heritage.reset_filters', 'Reset Filters')}
              </button>
            </div>
          )}
        </div>
      ) : (
        <Suspense
          fallback={
            <div className="flex-1 flex items-center justify-center p-8">
              <DeferredDataIndicator
                variant="section"
                className="w-full max-w-xl"
                label={tOr('heritage.loading_directory', 'Loading Heritage Directory...')}
              />
            </div>
          }
        >
          <HeritageDirectoryGrid
            illustrationsList={illustrationsList}
            density={density}
            reducedMotion={Boolean(reducedMotion)}
            onInspectIllustration={(item) => {
              setActiveIllustration(item);
              handleViewModeChange('viewer');
              const numId = item.unescoMeta?.idNumber;
              if (numId) onSelectSite?.(numId);
            }}
            onSelectCountry={onSelectCountry}
            tOr={tOr}
          />
        </Suspense>
      )}

      {/* Sleek Rich Slide Panel for Ecological Biomes */}
      {isBiomePanelOpen && (
        <Suspense fallback={null}>
          <EcologicalBiomeSlidePanel
            isOpen={isBiomePanelOpen}
            onClose={() => setIsBiomePanelOpen(false)}
            selectedBiome={biomeFilter}
            onSelectBiome={biome => handleBiomeChange(biome)}
            biomeCounts={biomeCounts}
            totalSitesCount={unescoSites.length}
          />
        </Suspense>
      )}

      {/* Fullscreen Loupe Modal when popped out */}
      {inspectedModalIllustration && (
        <Suspense fallback={null}>
          <ArchivalLoupeModal
            illustration={inspectedModalIllustration}
            illustrationsList={illustrationsList}
            onSelectIllustration={item => {
              setInspectedModalIllustration(item);
              setActiveIllustration(item);
              const numId = item.unescoMeta?.idNumber ?? Number(item.objectId);
              if (Number.isFinite(numId) && numId > 0) onSelectSite?.(numId);
            }}
            onClose={() => setInspectedModalIllustration(null)}
            academiaVariant="unesco"
          />
        </Suspense>
      )}

      {/* UNESCO XML Ingestion Modal */}
      {isXmlModalOpen && (
        <Suspense fallback={null}>
          <HeritageXmlModal
            isOpen={isXmlModalOpen}
            onClose={() => setIsXmlModalOpen(false)}
            xmlInputText={xmlInputText}
            onXmlInputChange={setXmlInputText}
            xmlImportStatus={xmlImportStatus}
            onXmlImportStatusChange={setXmlImportStatus}
            onFileUpload={handleXmlFileUpload}
            onParseSubmit={handleParseXmlSubmit}
            storageKey={UNESCO_CUSTOM_XML_STORAGE_KEY}
            onResetComplete={(defaultSites) => {
              setHasCustomXml(false);
              setUnescoSites(defaultSites);
            }}
            sitesCount={unescoSites.length}
          />
        </Suspense>
      )}
    </section>
  );
};

export default HeritageView;
