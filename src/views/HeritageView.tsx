import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { usePrefersReducedMotion } from '../utils/motion';
import { DeferredDataIndicator } from '../components/common/DeferredDataIndicator';
import { atlas } from '../data/atlas-store';
import { useAtlasExtendedLoaded } from '../hooks/useAtlasExtendedLoaded';
import { ArchivalImageViewer } from '../components/common/ArchivalImageViewer';
import { useDensity } from '../contexts/DensityContext';
import { useOptionalActiveFocus } from '../contexts/ActiveFocusContext';
import { useTOr } from '../i18n/LanguageContext';
import {
  HeritageWorkbenchHeader,
  HeritageRegionFilter,
  HeritageCategoryFilter,
  HeritageViewMode,
} from '../components/heritage/HeritageWorkbenchHeader';
const ArchivalLoupeModal = lazyWithRetry(
  () => import('../components/slaveVoyages/ArchivalLoupeModal').then(m => ({ default: m.ArchivalLoupeModal })),
  'ArchivalLoupeModal'
);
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
import { Globe2 } from 'lucide-react';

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

type RegionFilter = HeritageRegionFilter;
type CategoryFilter = HeritageCategoryFilter;
type ViewMode = HeritageViewMode;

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
      <HeritageWorkbenchHeader
        tOr={tOr}
        activeMeta={activeMeta}
        activeEntity={activeEntity}
        activeKingdomMatch={activeKingdomMatch}
        activeToponymMatch={activeToponymMatch}
        activeEthnicMatch={activeEthnicMatch}
        activeMotherTongueMatch={activeMotherTongueMatch}
        activeIllustrationTitle={activeIllustration?.title}
        totalSitesCount={unescoSites.length}
        filteredCount={illustrationsList.length}
        africaCount={africaCount}
        arabStatesCount={arabStatesCount}
        dangerCount={dangerCount}
        regionFilter={regionFilter}
        categoryFilter={categoryFilter}
        biomeFilter={biomeFilter}
        biomeCounts={biomeCounts}
        searchQuery={searchQuery}
        viewMode={viewMode}
        focusedHeritageEntity={focusedHeritageEntity}
        xmlImportStatusMessage={xmlImportStatus?.message}
        onSelectCountry={onSelectCountry}
        onOpenKingdomOrToponym={() => {
          const route = activeKingdomMatch
            ? `archival-cartography?tab=kingdoms&kingdom=${encodeURIComponent(activeKingdomMatch.id)}`
            : `archival-cartography?tab=curtain&toponym=${encodeURIComponent(activeToponymMatch!.antiqueName)}`;
          navigateToAtlasRoute(route, onNavigateTab);
        }}
        onOpenEthnicTree={() => {
          if (activeEntity) navigateToAtlasRoute(buildEntityEthnicTreeRoute(activeEntity), onNavigateTab);
        }}
        onOpenLanguages={() => {
          if (activeEntity) navigateToAtlasRoute(buildEntityLanguagesRoute(activeEntity), onNavigateTab);
        }}
        onRegionChange={handleRegionChange}
        onCategoryChange={handleCategoryChange}
        onOpenBiomePanel={() => setIsBiomePanelOpen(true)}
        onSearchQueryChange={setSearchQuery}
        onOpenXmlModal={() => {
          setIsXmlModalOpen(true);
          setXmlImportStatus(null);
        }}
        onViewModeChange={handleViewModeChange}
      />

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
