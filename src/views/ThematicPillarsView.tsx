import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { m, AnimatePresence } from 'motion/react';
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
import { getCountryRegionTonalPalette, getRegionCalmClass } from '../data/unGeoschemeColors';
import { SAFE_EXTERNAL_LINK_PROPS } from '../data/externalLinksRegistry';
import { downloadFile, serializeSvgWithExportStyles } from '../utils/exportUtils';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { useDensity } from '../contexts/DensityContext';
import { useOptionalTranslation } from '../i18n/LanguageContext';
import {
  ExternalLink,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Quote,
  FileText,
} from 'lucide-react';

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
  const i18n = useOptionalTranslation();
  const tOr = (key: string, enExact: string) => (i18n && i18n.language !== 'en' ? i18n.t(key, enExact) : enExact);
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
  const [isLoadingWiki, setIsLoadingWiki] = useState<boolean>(false);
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
    setIsLoadingWiki(true);
    setShowFullWiki(false);

    // 1. Fetch general country summary
    fetchWikipediaSummary(currentEntity.name)
      .then(data => {
        if (isMounted) {
          setWikiData(data);
          setIsLoadingWiki(false);
        }
      })
      .catch(() => {
        if (isMounted) setIsLoadingWiki(false);
      });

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
  const primaryIndicators = useMemo(() => {
    return currentPillarMeta.primaryIndicatorIds.map(indId => {
      const def = atlas.getIndicator(indId);
      const rawVal = atlas.getIndicatorValue(currentEntity.id, indId);

      // Dedicated formatting and contextual metadata per indicator
      switch (indId) {
        case 'INDEPENDENCE_YEAR': {
          const dateStr = headerData?.independenceDate || (currentEntity.independenceYear ? String(currentEntity.independenceYear) : 'Undocumented');
          const fromStr = headerData?.independenceFrom ? `Independence from ${headerData.independenceFrom}` : 'National Sovereignty Proclaimed';
          return {
            id: indId,
            name: 'Independence Proclamation',
            domain: 'History',
            unit: 'National Day',
            formattedValue: dateStr,
            subtext: fromStr,
            source: 'Official State Gazette / UN Treaty',
            status: dateStr === 'Undocumented' ? 'Unavailable' : 'Documented'
          };
        }

        case 'UN_MEMBER_DATE': {
          const dateStr = headerData?.unMemberDate || currentEntity.unMemberDate || 'Undocumented';
          const statusStr = headerData?.unStatus || 'Member Record';
          return {
            id: indId,
            name: 'UN Membership Admission',
            domain: 'History',
            unit: 'General Assembly',
            formattedValue: dateStr,
            subtext: statusStr,
            source: 'United Nations (UNGA)',
            status: dateStr === 'Undocumented' ? 'Unavailable' : 'Verified'
          };
        }

        case 'PEACE_INDEX': {
          return {
            id: indId,
            name: 'Global Peace Index (GPI)',
            domain: 'Governance & Peace',
            unit: 'GPI Score',
            formattedValue: rawVal !== null ? rawVal.toFixed(2) : 'N/A',
            subtext: 'Scale 1-5 (Lower score = more peaceful)',
            source: 'Institute for Economics & Peace',
            status: rawVal !== null ? 'Live Index' : 'Unavailable'
          };
        }

        case 'CONFLICT_EVENTS': {
          return {
            id: indId,
            name: 'Institutional Governance & Stability (IIAG Proxy)',
            domain: 'Institutions',
            unit: 'Score / 100',
            formattedValue: rawVal !== null ? rawVal.toFixed(1) : 'N/A',
            subtext: `[Proxy Series: Governance proxy] · Regime: ${currentEntity.governmentType}`,
            source: 'Mo Ibrahim Foundation',
            status: rawVal !== null ? 'Proxy Series' : 'Unavailable'
          };
        }

        case 'LAND_AREA': {
          return {
            id: indId,
            name: 'Total Surface Land Area',
            domain: 'Geography',
            unit: 'km²',
            formattedValue: currentEntity.landAreaKm2 ? `${currentEntity.landAreaKm2.toLocaleString()} km²` : 'N/A',
            subtext: `Morphology: ${currentEntity.geographicType} (${currentEntity.subregion})`,
            source: 'UN Statistics Division / FAO',
            status: currentEntity.landAreaKm2 ? 'Documented' : 'Unavailable'
          };
        }

        case 'FOREST_COVER': {
          const parsedFact = currentEntity.facts?.forestCover ? parseFloat(currentEntity.facts.forestCover) : NaN;
          const val = rawVal ?? (!isNaN(parsedFact) ? parsedFact : null);
          return {
            id: indId,
            name: 'Forest Canopy Cover',
            domain: 'Ecology',
            unit: '% of Land Area',
            formattedValue: val !== null ? `${val.toFixed(1)}%` : 'N/A',
            subtext: currentEntity.name === 'Gabon' ? 'Congo Basin Equatorial Rainforest' : 'Protected terrestrial biomass',
            source: 'FAO Global Forest Assessment',
            status: val !== null ? 'Verified' : 'Unavailable'
          };
        }

        case 'ARABLE_LAND': {
          return {
            id: indId,
            name: 'Agricultural Land Share',
            domain: 'Geography',
            unit: '% of Land Area',
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
            subtext: 'Cultivated cropland & pastoral savanna',
            source: 'FAO / World Bank WDI',
            status: rawVal !== null ? 'Observed' : 'Unavailable'
          };
        }

        case 'POPULATION': {
          const popNum = rawVal !== null ? rawVal * 1e6 : null;
          return {
            id: indId,
            name: 'Total Population',
            domain: 'Demography',
            unit: 'Inhabitants',
            formattedValue: rawVal !== null ? `${rawVal.toFixed(2)}M` : 'N/A',
            subtext: popNum !== null ? `${popNum.toLocaleString(undefined, { maximumFractionDigits: 0 })} registered citizens` : 'Series pending reporting',
            source: 'UN DESA / World Bank',
            status: rawVal !== null ? 'Verified' : 'Unavailable'
          };
        }

        case 'MEDIAN_AGE': {
          return {
            id: indId,
            name: 'Median Societal Age',
            domain: 'Demography',
            unit: 'Years',
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)} yrs` : 'N/A',
            subtext: 'Youth demographic profile',
            source: 'UN Population Division',
            status: rawVal !== null ? 'Live Index' : 'Unavailable'
          };
        }

        case 'LIFE_EXPECTANCY': {
          return {
            id: indId,
            name: 'Life Expectancy at Birth',
            domain: 'Health',
            unit: 'Years',
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)} yrs` : 'N/A',
            subtext: 'Both sexes combined longevity',
            source: 'WHO / World Bank WDI',
            status: rawVal !== null ? 'Verified' : 'Unavailable'
          };
        }

        case 'HDI': {
          return {
            id: indId,
            name: 'Human Development Index (HDI)',
            domain: 'Development',
            unit: 'Index (0-1)',
            formattedValue: rawVal !== null ? rawVal.toFixed(3) : 'N/A',
            subtext: `Classification: ${currentEntity.incomeLevel}`,
            source: 'UNDP Human Development Report',
            status: rawVal !== null ? 'Documented' : 'Unavailable'
          };
        }

        case 'OFFICIAL_LANGUAGES': {
          const langs = currentEntity.languages.official.join(', ');
          return {
            id: indId,
            name: 'Official State Languages',
            domain: 'Languages',
            unit: 'State Idioms',
            formattedValue: langs || 'N/A',
            subtext: `${currentEntity.languages.official.length} Constitutionally recognized`,
            source: 'National Constitution',
            status: langs ? 'Documented' : 'Unavailable'
          };
        }

        case 'LITERACY_RATE': {
          return {
            id: indId,
            name: 'Adult Literacy Rate',
            domain: 'Education',
            unit: '% of Population',
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
            subtext: 'Ages 15 and above literate',
            source: 'UNESCO Institute for Statistics',
            status: rawVal !== null ? 'Verified' : 'Unavailable'
          };
        }

        case 'HERITAGE_SITES': {
          const count = heritageSites.length;
          const sitesStr = count > 0 ? heritageSites.map(s => s.name.split(/[:–-]/)[0].trim()).slice(0, 2).join(' • ') : 'Tentative inventory registered';
          return {
            id: indId,
            name: 'UNESCO World Heritage Sites',
            domain: 'Culture',
            unit: 'Inscribed Sites',
            formattedValue: `${count} Inscribed`,
            subtext: sitesStr,
            source: 'UNESCO World Heritage Centre',
            status: 'Documented'
          };
        }

        case 'CREATIVE_EXPORTS': {
          const arrivals = rawVal;
          return {
            id: indId,
            name: 'Tourism & Cultural Mobility (Proxy)',
            domain: 'Culture',
            unit: 'Annual Arrivals',
            formattedValue: arrivals !== null ? `${arrivals.toLocaleString()} arrivals` : 'N/A',
            subtext: '[Proxy Series: Cross-border tourism & cultural mobility indicator]',
            source: 'UN Tourism (UNWTO)',
            status: arrivals !== null ? 'Proxy Series' : 'Unavailable'
          };
        }

        case 'RENEWABLE_ENERGY_SHARE': {
          return {
            id: indId,
            name: 'Renewable Energy Consumption',
            domain: 'Climate & Energy',
            unit: '% of Total Energy',
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
            subtext: 'Hydroelectric, solar & clean biomass',
            source: 'IEA / World Bank WDI',
            status: rawVal !== null ? 'Verified' : 'Unavailable'
          };
        }

        case 'CO2_EMISSIONS': {
          return {
            id: indId,
            name: 'CO₂ Emissions per Capita',
            domain: 'Climate & Environment',
            unit: 'MT / person',
            formattedValue: rawVal !== null ? `${rawVal.toFixed(2)} MT` : 'N/A',
            subtext: 'Annual carbon intensity per capita',
            source: 'Global Carbon Project / WDI',
            status: rawVal !== null ? 'Live Index' : 'Unavailable'
          };
        }

        case 'CLIMATE_VULNERABILITY': {
          const temp = headerData?.climate?.baseTempC;
          const hasTemp = typeof temp === 'number' && !isNaN(temp);
          return {
            id: indId,
            name: 'Climatological Mean Temperature (Proxy)',
            domain: 'Climate & Environment',
            unit: 'Surface Mean',
            formattedValue: hasTemp ? `${temp}°C (${(temp * 9/5 + 32).toFixed(0)}°F)` : 'N/A',
            subtext: `[Proxy Series: Surface baseline climatology] · ${headerData?.climate?.condition || 'Regional climatology'}`,
            source: 'WMO / CRU TS Climatology',
            status: hasTemp ? 'Proxy Series' : 'Unavailable'
          };
        }

        case 'GDP_NOMINAL': {
          const perCap = atlas.getIndicatorValue(currentEntity.id, 'NY.GDP.PCAP.CD');
          return {
            id: indId,
            name: 'Gross Domestic Product (Nominal)',
            domain: 'Economy',
            unit: 'USD Billion',
            formattedValue: rawVal !== null ? `$${rawVal.toFixed(2)}B` : 'N/A',
            subtext: perCap !== null ? `GDP per capita: $${perCap.toLocaleString()}` : 'GDP per capita unavailable',
            source: 'World Bank WDI / IMF WEO',
            status: rawVal !== null ? 'Documented' : 'Unavailable'
          };
        }

        case 'GDP_GROWTH': {
          return {
            id: indId,
            name: 'Real GDP Annual Growth Rate',
            domain: 'Economy',
            unit: 'Annual %',
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
            subtext: 'Constant price economic expansion',
            source: 'IMF World Economic Outlook',
            status: rawVal !== null ? 'Live Index' : 'Unavailable'
          };
        }

        case 'INFLATION_RATE': {
          return {
            id: indId,
            name: 'Inflation Rate (Consumer Prices)',
            domain: 'Economy',
            unit: 'Annual CPI %',
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
            subtext: 'Headline consumer price index',
            source: 'Central Bank / IMF WEO',
            status: rawVal !== null ? 'Observed' : 'Unavailable'
          };
        }

        case 'EXTERNAL_DEBT': {
          return {
            id: indId,
            name: 'Central Government Debt to GDP',
            domain: 'Economy',
            unit: '% of GDP',
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
            subtext: 'Public debt sustainability ratio',
            source: 'IMF / World Bank Debt Portal',
            status: rawVal !== null ? 'Verified' : 'Unavailable'
          };
        }

        case 'INTERNET_PENETRATION': {
          return {
            id: indId,
            name: 'Internet Penetration Rate',
            domain: 'Innovation',
            unit: '% of Population',
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
            subtext: 'Broadband and mobile digital users',
            source: 'ITU / World Bank',
            status: rawVal !== null ? 'Verified' : 'Unavailable'
          };
        }

        case 'MOBILE_SUBSCRIPTIONS': {
          return {
            id: indId,
            name: 'Mobile Cellular Subscriptions',
            domain: 'Innovation',
            unit: 'Per 100 People',
            formattedValue: rawVal !== null ? rawVal.toFixed(1) : 'N/A',
            subtext: 'Mobile teledensity penetration',
            source: 'ITU Telecommunication Indicators',
            status: rawVal !== null ? 'Live Index' : 'Unavailable'
          };
        }

        case 'INNOVATION_INDEX': {
          return {
            id: indId,
            name: 'Electrification Infrastructure (Proxy)',
            domain: 'Infrastructure',
            unit: '% of Population',
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
            subtext: '[Proxy Series: Access to electrical power as grid & digital readiness proxy]',
            source: 'SE4ALL / World Bank',
            status: rawVal !== null ? 'Proxy Series' : 'Unavailable'
          };
        }

        default: {
          const formattedVal = rawVal !== null 
            ? (typeof rawVal === 'number' && rawVal > 1000 ? rawVal.toLocaleString() : String(rawVal)) 
            : 'N/A';
          return {
            id: indId,
            name: def?.label || def?.name || indId,
            domain: def?.domain || 'Empirical',
            unit: def?.unit || '',
            formattedValue: formattedVal,
            subtext: rawVal === null ? 'Series unreported in baseline extract' : undefined,
            source: def?.preferredSource || 'Harmonized Datasets',
            status: (rawVal !== null ? 'Verified' : 'Unavailable') as string
          };
        }
      }
    });
  }, [currentEntity, currentPillarMeta, headerData, heritageSites, extendedLoaded, obsRevision]);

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
                    Pillar {currentPillarMeta.number}/8: {currentPillarMeta.label}
                  </span>
                  <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
                  <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                    {currentEntity.region}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1 max-w-3xl hidden sm:block">
                  {currentPillarMeta.description}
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
                    {c.name} ({c.id}) — {c.region}
                  </option>
                ))}
              </AtlasSelect>

              <a
                href={`https://en.wikipedia.org/wiki/${encodeURIComponent(currentEntity.name)}`}
                {...SAFE_EXTERNAL_LINK_PROPS}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 transition-colors shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                title="View Wikipedia Article"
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
                />

                {/* Lead Paragraph / Encyclopedic Abstract DIRECTLY BELOW Image */}
                <div 
                  className={`density-card-sm p-4 sm:p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs space-y-2.5 transition-colors ${calmClass}`}
                >
                  <div className="text-3xs font-mono font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                    <FileText className="w-3 h-3 text-amber-500" />
                    <span>ENCYCLOPEDIC ABSTRACT & STRATEGIC CONTEXT</span>
                  </div>

                  <p 
                    className="density-prose font-sans text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed"
                  >
                    {showFullWiki ? (wikiData?.extract || curatedNarrative.narrative.join(' ')) : ((wikiData?.extract || curatedNarrative.narrative.join(' ')).slice(0, 260) + '...')}
                  </p>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => setShowFullWiki(!showFullWiki)}
                      className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <span>{showFullWiki ? 'Show Less' : 'Read Full Monograph Abstract'}</span>
                      {showFullWiki ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    <a
                      href={`https://en.wikipedia.org/wiki/${encodeURIComponent(currentEntity.name)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 flex items-center gap-1 transition-colors"
                    >
                      <span>Wikipedia Monograph</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>

              {/* 3. Curated Pillar Narrative Section (Luxury Magazine Essay) */}
              <div className="space-y-4 pt-1">
                <div className="flex items-center gap-2 pb-2 border-b border-zinc-100 dark:border-zinc-800/80">
                  <Quote className="w-4 h-4 text-amber-500 shrink-0" />
                  <h3 
                    className="font-serif-display font-medium text-base md:text-lg text-zinc-950 dark:text-zinc-100 tracking-tight"
                  >
                    {curatedNarrative.headline}
                  </h3>
                </div>

                <div 
                  className="density-prose font-sans space-y-3.5 text-xs md:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed"
                >
                  {curatedNarrative.narrative.map((paragraph, idx) => (
                    <p 
                      key={idx} 
                      className={idx === 0 ? "font-sans first-letter:text-3xl first-letter:font-light first-letter:float-left first-letter:mr-2.5 first-letter:text-zinc-950 dark:first-letter:text-zinc-50" : ""}
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>

              {/* 4. Key Strategic Baseline Specifications Matrix */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between pb-1 border-b border-zinc-200/60 dark:border-zinc-800/60">
                  <div className="text-xs font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 font-mono flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>STRATEGIC BASELINE SPECIFICATIONS</span>
                  </div>
                  <span className="text-3xs font-mono text-zinc-600 dark:text-zinc-400">UN / AU Harmonized</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {curatedNarrative.keyFacts.map((fact, idx) => (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs flex flex-col justify-between transition-all hover:border-zinc-300 dark:hover:border-zinc-700 ${calmClass}`}
                    >
                      <span className="text-3xs uppercase font-mono tracking-wider text-zinc-500 dark:text-zinc-400 font-medium">
                        {fact.label}
                      </span>
                      <span className="text-xs sm:text-sm font-bold font-mono text-zinc-950 dark:text-zinc-50 mt-1">
                        {fact.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. Special Pillar Sub-Section: Culture & Heritage Sites */}
              {activePillar === 'culture' && heritageSites.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 font-mono flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>UNESCO Inscribed Properties ({heritageSites.length})</span>
                    </h3>
                    <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">World Heritage List</span>
                  </div>
                  <div className="space-y-2">
                    {heritageSites.map(site => (
                      <div
                        key={site.id}
                        className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs flex items-start justify-between gap-3 transition-colors ${calmClass}`}
                      >
                        <div>
                          <div className="font-bold text-xs text-zinc-900 dark:text-zinc-100">{site.name}</div>
                          <div className="text-2xs text-zinc-600 dark:text-zinc-300 line-clamp-1">{site.description}</div>
                        </div>
                        <span className="text-2xs font-mono text-amber-700 dark:text-amber-400 shrink-0 font-semibold tabular-nums">
                          {site.inscribedYear}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Live Empirical Indicator Deck */}
        <PillarIndicatorDeck
          primaryIndicators={primaryIndicators}
          calmClass={calmClass}
          blocs={currentEntity.blocs}
        />
      </div>

      {/* Bottom Section: Dynamic Thematic-Pillar Tailored Content */}
      <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800">
        <Suspense
          fallback={
            <div
              className="min-h-[360px] rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 motion-safe:animate-pulse"
              role="status"
              aria-label="Loading thematic pillar briefing"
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
