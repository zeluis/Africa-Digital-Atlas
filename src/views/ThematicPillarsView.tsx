import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { AnimatePresence } from 'motion/react';
import { atlas } from '../data/atlas-store';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { COUNTRY_HEADER_DATA, useCountryHeaderDataLoaded } from '../data/countryHeaderData';
import { getCountrySilhouette, useCountrySilhouettesLoaded } from '../data/countrySilhouettes';
import { 
  getPillarThematicImage, 
  getPillarWikiSearchCandidates,
  useCountryPillarImagesLoaded
} from '../data/countryPillarImages';
import { UN_M49_NUMERIC_CODES } from '../data/svgGeographySystem';
import { 
  ThematicPillarId, 
  THEMATIC_PILLARS, 
  fetchWikipediaSummary, 
  WikiSummaryData, 
  getCuratedPillarNarrative 
} from '../services/wikipediaService';
import { ThematicPillarNav } from '../components/ThematicPillarNav';
import { PillarEditorialHeroCard } from '../components/thematicPillars/PillarEditorialHeroCard';
import { PillarMastheadHeader } from '../components/thematicPillars/PillarMastheadHeader';
import { PillarIndicatorDeck } from '../components/thematicPillars/PillarIndicatorDeck';
import { PillarEditorialBody } from '../components/thematicPillars/PillarEditorialBody';
import { buildPillarIndicators } from '../components/thematicPillars/buildPillarIndicators';
const PillarSilhouetteModal = lazyWithRetry(
  () => import('../components/thematicPillars/PillarSilhouetteModal').then(m => ({ default: m.PillarSilhouetteModal })),
  'PillarSilhouetteModal'
);
const ThematicPillarBottomSection = lazyWithRetry(
  () => import('../components/ThematicPillarBottomSection').then(m => ({ default: m.ThematicPillarBottomSection })),
  'ThematicPillarBottomSection'
);
import { CountryFlag } from '../components/CountryFlag';
import { AtlasSelect } from '../components/common/AtlasSelect';
import { DeferredDataIndicator } from '../components/common/DeferredDataIndicator';
import { getCountryRegionTonalPalette, getRegionCalmClass } from '../data/unGeoschemeColors';
import { SAFE_EXTERNAL_LINK_PROPS } from '../data/externalLinksRegistry';
import { downloadFile, serializeSvgWithExportStyles } from '../utils/exportUtils';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { useDensity } from '../contexts/DensityContext';
import { useTOr, useLocaleNamespace, useFormatNumber } from '../i18n/LanguageContext';
import { REGION_KEY_MAP, localizeRegion } from '../data/countryMetadataI18n';
import { ExternalLink } from 'lucide-react';

interface ThematicPillarsViewProps {
  initialEntityId?: string;
  initialPillar?: ThematicPillarId;
  onPillarChange?: (pillar: ThematicPillarId) => void;
  onSelectCountry: (entityId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

export const ThematicPillarsView: React.FC<ThematicPillarsViewProps> = ({
  initialEntityId = 'NGA',
  initialPillar = 'geography',
  onPillarChange,
  onSelectCountry,
  onNavigateTab
}) => {
  const { density } = useDensity();
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  const fmtNum = useFormatNumber();
  const headerLoaded = useCountryHeaderDataLoaded();
  const extendedLoaded = useAtlasExtendedLoaded();
  const obsRevision = useAtlasObservationRevision();
  const [selectedEntityId, setSelectedEntityId] = useState<string>(initialEntityId);
  const [activePillar, setActivePillar] = useState<ThematicPillarId>(initialPillar);

  useEffect(() => {
    if (initialEntityId) {
      setSelectedEntityId(initialEntityId);
    }
  }, [initialEntityId]);

  useEffect(() => {
    if (initialPillar) {
      setActivePillar(initialPillar);
    }
  }, [initialPillar]);
  const [wikiData, setWikiData] = useState<WikiSummaryData | null>(null);
  const [showFullWiki, setShowFullWiki] = useState<boolean>(false);
  const [isSilhouetteModalOpen, setIsSilhouetteModalOpen] = useState<boolean>(false);
  const { copied: copiedPath, copyToClipboard } = useCopyToClipboard();
  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);
  const downloadTimerRef = React.useRef<number | null>(null);
  const [showFullImgCaption, setShowFullImgCaption] = useState<boolean>(false);

  useEffect(() => {
    return () => {
      if (downloadTimerRef.current !== null) {
        window.clearTimeout(downloadTimerRef.current);
      }
    };
  }, []);

  const silhouettesLoaded = useCountrySilhouettesLoaded();
  const pillarImagesLoaded = useCountryPillarImagesLoaded();
  const countries = useMemo(() => atlas.getSovereignCountries(), [extendedLoaded]);
  const currentEntity = atlas.getEntity(selectedEntityId) || countries[0];
  const tonal = getCountryRegionTonalPalette(currentEntity.id);
  const calmClass = getRegionCalmClass(currentEntity.region);
  const currentPillarMeta = THEMATIC_PILLARS.find(p => p.id === activePillar) || THEMATIC_PILLARS[0];
  const silhouette = useMemo(() => getCountrySilhouette(currentEntity.id), [currentEntity.id, silhouettesLoaded]);
  const m49Code = UN_M49_NUMERIC_CODES[currentEntity.id.toUpperCase()] || '000';
  const silhouetteGradId = `editorial-silhouette-grad-${currentEntity.id}`;

  const handleCopySvgPath = () => {
    if (silhouette?.path) {
      void copyToClipboard(silhouette.path, 'svg-path', 'Copied country SVG path to clipboard');
    }
  };

  const handleDownloadSVG = () => {
    const svgElement = document.getElementById(`editorial-silhouette-svg-${currentEntity.id}`);
    if (!(svgElement instanceof SVGSVGElement)) return;

    const source = serializeSvgWithExportStyles(svgElement, {
      commentHeader: `<!-- African Continental Atlas: ${currentEntity.name} (ISO3: ${currentEntity.id}, M49: ${m49Code}) -->\n`,
    });
    downloadFile(`UN_M49_${m49Code}_${currentEntity.id}_silhouette.svg`, source, 'image/svg+xml;charset=utf-8');

    if (downloadTimerRef.current !== null) {
      window.clearTimeout(downloadTimerRef.current);
    }
    setDownloadSuccess(true);
    downloadTimerRef.current = window.setTimeout(() => {
      downloadTimerRef.current = null;
      setDownloadSuccess(false);
    }, 2500);
  };

  // Fetch Wikipedia summary and topic-specific articles when country or pillar changes
  const [pillarWikiData, setPillarWikiData] = useState<WikiSummaryData | null>(null);

  useEffect(() => {
    let isMounted = true;
    setShowFullWiki(false);

    // 1. Fetch general country summary
    fetchWikipediaSummary(currentEntity.name)
      .then(data => {
        if (isMounted) {
          setWikiData(data);
        }
      })
      .catch(() => {});

    // 2. Fetch pillar-specific topic article from Wikipedia (e.g. Demographics, Wildlife, Science/Economy)
    const searchQueries = getPillarWikiSearchCandidates(currentEntity.name, activePillar);
    const fetchBestPillarArticle = async () => {
      for (const query of searchQueries) {
        if (!isMounted) return;
        try {
          const res = await fetchWikipediaSummary(query);
          if (res && res.extract && res.extract.length > 50) {
            if (isMounted) {
              setPillarWikiData(res);
            }
            return;
          }
        } catch {
          // continue to next candidate
        }
      }
      if (isMounted) {
        setPillarWikiData(null);
      }
    };

    fetchBestPillarArticle();

    return () => {
      isMounted = false;
    };
  }, [currentEntity.name, activePillar]);

  // Curated narrative fallback / enhancement
  const curatedNarrative = useMemo(() => {
    return getCuratedPillarNarrative(currentEntity.name, currentEntity.id, activePillar, currentEntity);
  }, [currentEntity, activePillar, extendedLoaded, obsRevision]);

  // Curated Topic Photography across all 8 Pillars (People, Climate, Future, History, Culture, Economy, Languages, Geography)
  const curatedPillarImage = useMemo(() => {
    return getPillarThematicImage(currentEntity.id, activePillar, currentEntity.name);
  }, [currentEntity.id, activePillar, currentEntity.name, pillarImagesLoaded]);

  // Resolve Editorial Image: prioritize authentic topic photography for the active pillar
  const editorialImage = useMemo(() => {
    if (
      pillarWikiData?.thumbnailUrl && 
      !pillarWikiData.thumbnailUrl.toLowerCase().includes('flag') && 
      !pillarWikiData.thumbnailUrl.toLowerCase().includes('coat_of_arms') &&
      !pillarWikiData.thumbnailUrl.toLowerCase().includes('arms_of') &&
      !pillarWikiData.thumbnailUrl.toLowerCase().includes('locator')
    ) {
      return {
        id: currentEntity.id,
        country: currentEntity.name,
        pillarId: activePillar,
        title: pillarWikiData.title || curatedPillarImage.title,
        category: curatedPillarImage.category,
        imageUrl: pillarWikiData.thumbnailUrl,
        caption: pillarWikiData.description || curatedPillarImage.caption,
        credit: 'Wikimedia Commons / Curated Archive'
      };
    }
    return curatedPillarImage;
  }, [pillarWikiData, curatedPillarImage, currentEntity.id, currentEntity.name, activePillar]);

  // Specific Pillar Data calculations
  const headerData = useMemo(() => {
    return COUNTRY_HEADER_DATA[currentEntity.id];
  }, [currentEntity.id, headerLoaded]);

  // Country heritage sites if culture pillar
  const heritageSites = useMemo(() => {
    return atlas.getHeritageSites(currentEntity.id);
  }, [currentEntity.id, extendedLoaded, obsRevision]);

  // Note: primaryIndicators depends on currentEntity, activePillar, currentPillarMeta, headerData, heritageSites, and obsRevision
  const primaryIndicators = useMemo(
    () =>
      buildPillarIndicators({
        entity: currentEntity,
        primaryIndicatorIds: currentPillarMeta.primaryIndicatorIds,
        headerData,
        heritageSites,
        tOr,
        e,
        fmtNum,
      }),
    [currentEntity, currentPillarMeta, headerData, heritageSites, extendedLoaded, obsRevision, tOr, e, fmtNum]
  );

  const handleCountrySwitch = (id: string) => {
    setSelectedEntityId(id);
    onSelectCountry(id);
  };

  return (
    <section
      aria-label={tOr('pillars.header_aria', 'Eight Pillars of Continental Analysis Observatory')}
      data-density={density}
      className="density-section motion-safe:animate-enter-japandi"
    >
      {/* Consolidated Header (Sticky only on desktop/tablet to preserve mobile viewport) */}
      <header className="md:sticky md:top-16 z-30 rounded-3xl px-4 sm:px-6 py-3.5 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border border-zinc-200/90 dark:border-zinc-800/90 shadow-xs transition-all space-y-2.5">
        <div className="max-w-7xl mx-auto space-y-2.5">
          {/* Top Row: Flag, Country Name, Pillar Context, Region & Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CountryFlag entityId={currentEntity.id} size="md" />
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <h1 className="text-xl md:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display">
                    {currentEntity.name}
                  </h1>
                  <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
                  <span className={`text-xs font-mono font-bold uppercase tracking-wider tabular-nums ${tonal.badge.text}`}>
                    {tOr('pillars.pillar_prefix', 'Pillar')} {currentPillarMeta.number}/8: {tOr(`pillars.pillar_${currentPillarMeta.id}_label`, currentPillarMeta.label)}
                  </span>
                  <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
                  <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                    {tOr(REGION_KEY_MAP[currentEntity.region] || '', currentEntity.region)}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1 max-w-3xl hidden sm:block">
                  {tOr(`pillars.pillar_${currentPillarMeta.id}_desc`, currentPillarMeta.description)}
                </p>
              </div>
            </div>

            {/* Quick Country Switcher & Wiki Link */}
            <div className="flex items-center gap-2.5 self-start md:self-auto shrink-0">
              <AtlasSelect
                aria-label={tOr('pillars.select_country', 'Select sovereign nation for thematic pillar inspection')}
                value={selectedEntityId}
                onChange={e => handleCountrySwitch(e.target.value)}
                accent="amber"
                size="sm"
                className="font-bold max-w-[260px] sm:max-w-[300px]"
              >
                {countries.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.id}) — {localizeRegion(c.region, tOr)}
                  </option>
                ))}
              </AtlasSelect>

              <a
                href={`https://en.wikipedia.org/wiki/${encodeURIComponent(currentEntity.name)}`}
                {...SAFE_EXTERNAL_LINK_PROPS}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 transition-colors shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                title={tOr('pillars.view_wiki_article', 'View Wikipedia Article')}
              >
                <span>Wikipedia</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Bottom Row: 8 Pillars Navigation Tabs Ribbon */}
          <ThematicPillarNav
            activePillar={activePillar}
            onSelectPillar={(pillar) => {
              setActivePillar(pillar);
              onPillarChange?.(pillar);
            }}
            entityName={currentEntity.name}
            isEmbedded={true}
          />
        </div>
      </header>

      {/* Main 2-Column Hybrid Layout: Editorial on Left, Empirical on Right */}
      <div
        id="thematic-pillar-panel"
        role="tabpanel"
        aria-labelledby={`pillar-tab-${activePillar}`}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left Column: Luxury Editorial Encyclopedic Dossier */}
        <div className="lg:col-span-7">
          <div className="density-card rounded-3xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white/95 dark:bg-zinc-950/95 p-6 md:p-8 space-y-6 shadow-xl relative overflow-hidden backdrop-blur-xs flex flex-col lg:max-h-[820px]">
            {/* Ambient Tonal Gradient Glow */}
            <div 
              aria-hidden="true"
              className={`absolute -top-16 -right-16 w-56 h-56 rounded-full blur-3xl pointer-events-none opacity-20 dark:opacity-25 ${tonal.badge.dot}`}
            />

            {/* 1. Unified Masthead Header Capsule with SVG Silhouette, Flag & Classification */}
            <PillarMastheadHeader
              entityId={currentEntity.id}
              entityName={currentEntity.name}
              entityGovernmentType={currentEntity.governmentType}
              entitySubregion={currentEntity.subregion}
              currentPillarMeta={currentPillarMeta}
              headerData={headerData}
              tonal={tonal}
              calmClass={calmClass}
              m49Code={m49Code}
              silhouette={silhouette}
              silhouetteGradId={silhouetteGradId}
              copiedPath={copiedPath}
              downloadSuccess={downloadSuccess}
              onCopySvgPath={handleCopySvgPath}
              onDownloadSVG={handleDownloadSVG}
              onOpenSilhouetteModal={() => setIsSilhouetteModalOpen(true)}
              tOr={tOr}
            />

            {/* Scrollable Editorial Body (Controlled Height) */}
            <div className="space-y-6 overflow-y-auto pr-1.5 custom-scrollbar flex-1">
              {/* 2. Full-Width Landscape / Nature / City / Demographic Landmark Photography with Lead Below */}
              <div className="space-y-3.5">
                <PillarEditorialHeroCard
                  imageKey={`${currentEntity.id}-${activePillar}-${editorialImage.imageUrl}`}
                  imageUrl={editorialImage.imageUrl}
                  title={editorialImage.title}
                  category={editorialImage.category}
                  caption={editorialImage.caption}
                  credit={editorialImage.credit}
                  showFullCaption={showFullImgCaption}
                  onToggleCaption={() => setShowFullImgCaption((prev) => !prev)}
                  tOr={tOr}
                />

                <PillarEditorialBody
                  entityName={currentEntity.name}
                  activePillar={activePillar}
                  calmClass={calmClass}
                  wikiExtract={wikiData?.extract}
                  curatedNarrative={curatedNarrative}
                  heritageSites={heritageSites}
                  showFullWiki={showFullWiki}
                  onToggleFullWiki={() => setShowFullWiki((prev) => !prev)}
                  tOr={tOr}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Empirical Indicator Deck */}
        <PillarIndicatorDeck
          primaryIndicators={primaryIndicators}
          calmClass={calmClass}
          blocs={currentEntity.blocs}
          tOr={tOr}
        />
      </div>

      {/* Bottom Section: Dynamic Thematic-Pillar Tailored Content */}
      <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800">
        <Suspense
          fallback={
            <DeferredDataIndicator
              variant="section"
              className="min-h-[360px]"
              label={tOr('pillars.loading_briefing', 'Loading thematic pillar briefing')}
            />
          }
        >
          <ThematicPillarBottomSection
            activePillar={activePillar}
            currentEntity={currentEntity}
            onSelectCountry={handleCountrySwitch}
            onNavigateTab={onNavigateTab}
          />
        </Suspense>
      </div>

      {/* High-Resolution SVG Silhouette Inspection Modal (lazy-loaded on open) */}
      <AnimatePresence>
        {isSilhouetteModalOpen && silhouette && (
          <Suspense fallback={null}>
            <PillarSilhouetteModal
              isOpen={isSilhouetteModalOpen}
              onClose={() => setIsSilhouetteModalOpen(false)}
              entityId={currentEntity.id}
              entityName={currentEntity.name}
              m49Code={m49Code}
              silhouette={silhouette}
              tonal={tonal}
              calmClass={calmClass}
              copiedPath={copiedPath}
              downloadSuccess={downloadSuccess}
              onCopySvgPath={handleCopySvgPath}
              onDownloadSVG={handleDownloadSVG}
            />
          </Suspense>
        )}
      </AnimatePresence>
    </section>
  );
};

export default ThematicPillarsView;
