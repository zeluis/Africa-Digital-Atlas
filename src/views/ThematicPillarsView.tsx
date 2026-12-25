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
import { useTOr, useLocaleNamespace, useFormatNumber } from '../i18n/LanguageContext';
import {
  GEO_TYPE_KEY,
  GOVERNMENT_TYPE_KEY,
  INCOME_LEVEL_KEY,
  REGION_KEY_MAP,
  UN_STATUS_KEY,
  localizeRegion,
  translateEditorialLookup,
} from '../data/countryMetadataI18n';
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
  const primaryIndicators = useMemo(() => {
    const stDoc = tOr('pillars.status_documented', 'Documented');
    const stVer = tOr('pillars.status_verified', 'Verified');
    const stObs = tOr('pillars.status_observed', 'Observed');
    const stLive = tOr('pillars.status_live', 'Live Index');
    const stProxy = tOr('pillars.status_proxy', 'Proxy Series');
    const stUnavail = tOr('pillars.status_unavailable', 'Unavailable');
    const undoc = tOr('pillars.undocumented', 'Undocumented');

    return currentPillarMeta.primaryIndicatorIds.map(indId => {
      const def = atlas.getIndicator(indId);
      const rawVal = atlas.getIndicatorValue(currentEntity.id, indId);

      switch (indId) {
        case 'INDEPENDENCE_YEAR': {
          const dateStr = headerData?.independenceDate || (currentEntity.independenceYear ? String(currentEntity.independenceYear) : undoc);
          const fromStr = headerData?.independenceFrom
            ? e('pillars.ind_indep_from').replace('{from}', headerData.independenceFrom)
            : e('pillars.ind_indep_proclaimed');
          return {
            id: indId,
            name: e('pillars.ind_indep_name'),
            domain: tOr('pillars.dom_history', 'History'),
            unit: e('pillars.unit_national_day'),
            formattedValue: dateStr,
            subtext: fromStr,
            source: 'Official State Gazette / UN Treaty',
            status: dateStr === undoc ? stUnavail : stDoc
          };
        }

        case 'UN_MEMBER_DATE': {
          const dateStr = headerData?.unMemberDate || currentEntity.unMemberDate || undoc;
          const statusStr = headerData?.unStatus
            ? translateEditorialLookup(UN_STATUS_KEY, headerData.unStatus, e)
            : e('pillars.ind_un_default');
          return {
            id: indId,
            name: e('pillars.ind_un_name'),
            domain: tOr('pillars.dom_history', 'History'),
            unit: e('pillars.unit_general_assembly'),
            formattedValue: dateStr,
            subtext: statusStr,
            source: 'United Nations (UNGA)',
            status: dateStr === undoc ? stUnavail : stVer
          };
        }

        case 'PEACE_INDEX': {
          return {
            id: indId,
            name: e('pillars.ind_gpi_name'),
            domain: tOr('pillars.dom_gov_peace', 'Governance & Peace'),
            unit: e('pillars.unit_gpi_score'),
            formattedValue: rawVal !== null ? rawVal.toFixed(2) : 'N/A',
            subtext: e('pillars.ind_gpi_sub'),
            source: 'Institute for Economics & Peace',
            status: rawVal !== null ? stLive : stUnavail
          };
        }

        case 'CONFLICT_EVENTS': {
          return {
            id: indId,
            name: e('pillars.ind_iiag_name'),
            domain: tOr('pillars.dom_institutions', 'Institutions'),
            unit: e('pillars.unit_score_100'),
            formattedValue: rawVal !== null ? rawVal.toFixed(1) : 'N/A',
            subtext: e('pillars.ind_iiag_sub').replace(
              '{regime}',
              translateEditorialLookup(GOVERNMENT_TYPE_KEY, currentEntity.governmentType, e)
            ),
            source: 'Mo Ibrahim Foundation',
            status: rawVal !== null ? stProxy : stUnavail
          };
        }

        case 'LAND_AREA': {
          return {
            id: indId,
            name: e('pillars.ind_land_name'),
            domain: tOr('pillars.dom_geography', 'Geography'),
            unit: 'km²',
            formattedValue: currentEntity.landAreaKm2 ? `${fmtNum(currentEntity.landAreaKm2)} km²` : 'N/A',
            subtext: e('pillars.ind_land_sub')
              .replace('{morph}', translateEditorialLookup(GEO_TYPE_KEY, currentEntity.geographicType, e))
              .replace('{sub}', currentEntity.subregion || ''),
            source: 'UN Statistics Division / FAO',
            status: currentEntity.landAreaKm2 ? stDoc : stUnavail
          };
        }

        case 'FOREST_COVER': {
          const parsedFact = currentEntity.facts?.forestCover ? parseFloat(currentEntity.facts.forestCover) : NaN;
          const val = rawVal ?? (!isNaN(parsedFact) ? parsedFact : null);
          return {
            id: indId,
            name: e('pillars.ind_forest_name'),
            domain: tOr('pillars.dom_ecology', 'Ecology'),
            unit: e('pillars.unit_pct_land'),
            formattedValue: val !== null ? `${val.toFixed(1)}%` : 'N/A',
            subtext: currentEntity.name === 'Gabon' ? e('pillars.ind_forest_gabon') : e('pillars.ind_forest_default'),
            source: 'FAO Global Forest Assessment',
            status: val !== null ? stVer : stUnavail
          };
        }

        case 'ARABLE_LAND': {
          return {
            id: indId,
            name: e('pillars.ind_arable_name'),
            domain: tOr('pillars.dom_geography', 'Geography'),
            unit: e('pillars.unit_pct_land'),
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
            subtext: e('pillars.ind_arable_sub'),
            source: 'FAO / World Bank WDI',
            status: rawVal !== null ? stObs : stUnavail
          };
        }

        case 'POPULATION': {
          const popNum = rawVal !== null ? rawVal * 1e6 : null;
          return {
            id: indId,
            name: e('pillars.ind_pop_name'),
            domain: tOr('pillars.dom_demography', 'Demography'),
            unit: e('pillars.unit_inhabitants'),
            formattedValue: rawVal !== null ? `${rawVal.toFixed(2)}M` : 'N/A',
            subtext: popNum !== null
              ? e('pillars.ind_pop_sub').replace('{count}', fmtNum(popNum, { maximumFractionDigits: 0 }))
              : e('pillars.ind_series_pending'),
            source: 'UN DESA / World Bank',
            status: rawVal !== null ? stVer : stUnavail
          };
        }

        case 'MEDIAN_AGE': {
          return {
            id: indId,
            name: e('pillars.ind_median_age_name'),
            domain: tOr('pillars.dom_demography', 'Demography'),
            unit: e('pillars.unit_years'),
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)} ${tOr('pillars.yrs_short', 'yrs')}` : 'N/A',
            subtext: e('pillars.ind_median_age_sub'),
            source: 'UN Population Division',
            status: rawVal !== null ? stLive : stUnavail
          };
        }

        case 'LIFE_EXPECTANCY': {
          return {
            id: indId,
            name: e('pillars.ind_life_exp_name'),
            domain: tOr('pillars.dom_health', 'Health'),
            unit: e('pillars.unit_years'),
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)} ${tOr('pillars.yrs_short', 'yrs')}` : 'N/A',
            subtext: e('pillars.ind_life_exp_sub'),
            source: 'WHO / World Bank WDI',
            status: rawVal !== null ? stVer : stUnavail
          };
        }

        case 'HDI': {
          return {
            id: indId,
            name: e('pillars.ind_hdi_name'),
            domain: tOr('pillars.dom_development', 'Development'),
            unit: e('pillars.unit_index_0_1'),
            formattedValue: rawVal !== null ? rawVal.toFixed(3) : 'N/A',
            subtext: e('pillars.ind_hdi_sub').replace(
              '{level}',
              translateEditorialLookup(INCOME_LEVEL_KEY, currentEntity.incomeLevel, e)
            ),
            source: 'UNDP Human Development Report',
            status: rawVal !== null ? stDoc : stUnavail
          };
        }

        case 'OFFICIAL_LANGUAGES': {
          const langs = currentEntity.languages.official.join(', ');
          return {
            id: indId,
            name: e('pillars.ind_langs_name'),
            domain: tOr('pillars.dom_languages', 'Languages'),
            unit: e('pillars.unit_state_idioms'),
            formattedValue: langs || 'N/A',
            subtext: e('pillars.ind_langs_sub').replace('{count}', String(currentEntity.languages.official.length)),
            source: 'National Constitution',
            status: langs ? stDoc : stUnavail
          };
        }

        case 'LITERACY_RATE': {
          return {
            id: indId,
            name: e('pillars.ind_literacy_name'),
            domain: tOr('pillars.dom_education', 'Education'),
            unit: e('pillars.unit_pct_pop'),
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
            subtext: e('pillars.ind_literacy_sub'),
            source: 'UNESCO Institute for Statistics',
            status: rawVal !== null ? stVer : stUnavail
          };
        }

        case 'HERITAGE_SITES': {
          const count = heritageSites.length;
          const sitesStr = count > 0 ? heritageSites.map(s => s.name.split(/[:–-]/)[0].trim()).slice(0, 2).join(' • ') : e('pillars.ind_heritage_empty');
          return {
            id: indId,
            name: e('pillars.ind_heritage_name'),
            domain: tOr('pillars.dom_culture', 'Culture'),
            unit: e('pillars.unit_inscribed_sites'),
            formattedValue: `${count} ${tOr('pillars.inscribed_word', 'Inscribed')}`,
            subtext: sitesStr,
            source: 'UNESCO World Heritage Centre',
            status: stDoc
          };
        }

        case 'CREATIVE_EXPORTS': {
          const arrivals = rawVal;
          return {
            id: indId,
            name: e('pillars.ind_tourism_name'),
            domain: tOr('pillars.dom_culture', 'Culture'),
            unit: e('pillars.unit_annual_arrivals'),
            formattedValue: arrivals !== null ? `${fmtNum(arrivals)} ${tOr('pillars.arrivals_word', 'arrivals')}` : 'N/A',
            subtext: e('pillars.ind_tourism_sub'),
            source: 'UN Tourism (UNWTO)',
            status: arrivals !== null ? stProxy : stUnavail
          };
        }

        case 'RENEWABLE_ENERGY_SHARE': {
          return {
            id: indId,
            name: e('pillars.ind_renewable_name'),
            domain: tOr('pillars.dom_climate_energy', 'Climate & Energy'),
            unit: e('pillars.unit_pct_energy'),
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
            subtext: e('pillars.ind_renewable_sub'),
            source: 'IEA / World Bank WDI',
            status: rawVal !== null ? stVer : stUnavail
          };
        }

        case 'CO2_EMISSIONS': {
          return {
            id: indId,
            name: e('pillars.ind_co2_name'),
            domain: tOr('pillars.dom_climate_env', 'Climate & Environment'),
            unit: e('pillars.unit_mt_person'),
            formattedValue: rawVal !== null ? `${rawVal.toFixed(2)} MT` : 'N/A',
            subtext: e('pillars.ind_co2_sub'),
            source: 'Global Carbon Project / WDI',
            status: rawVal !== null ? stLive : stUnavail
          };
        }

        case 'CLIMATE_VULNERABILITY': {
          const temp = headerData?.climate?.baseTempC;
          const hasTemp = typeof temp === 'number' && !isNaN(temp);
          return {
            id: indId,
            name: e('pillars.ind_climate_name'),
            domain: tOr('pillars.dom_climate_env', 'Climate & Environment'),
            unit: e('pillars.unit_surface_mean'),
            formattedValue: hasTemp ? `${temp}°C (${(temp * 9/5 + 32).toFixed(0)}°F)` : 'N/A',
            subtext: e('pillars.ind_climate_sub').replace('{cond}', headerData?.climate?.condition || e('pillars.regional_climatology')),
            source: 'WMO / CRU TS Climatology',
            status: hasTemp ? stProxy : stUnavail
          };
        }

        case 'GDP_NOMINAL': {
          const perCap = atlas.getIndicatorValue(currentEntity.id, 'NY.GDP.PCAP.CD');
          return {
            id: indId,
            name: e('pillars.ind_gdp_name'),
            domain: tOr('pillars.dom_economy', 'Economy'),
            unit: e('pillars.unit_usd_billion'),
            formattedValue: rawVal !== null ? `$${rawVal.toFixed(2)}B` : 'N/A',
            subtext: perCap !== null
              ? e('pillars.ind_gdp_pc_sub').replace('{val}', `$${fmtNum(perCap)}`)
              : e('pillars.ind_gdp_pc_na'),
            source: 'World Bank WDI / IMF WEO',
            status: rawVal !== null ? stDoc : stUnavail
          };
        }

        case 'GDP_GROWTH': {
          return {
            id: indId,
            name: e('pillars.ind_gdp_growth_name'),
            domain: tOr('pillars.dom_economy', 'Economy'),
            unit: e('pillars.unit_annual_pct'),
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
            subtext: e('pillars.ind_gdp_growth_sub'),
            source: 'IMF World Economic Outlook',
            status: rawVal !== null ? stLive : stUnavail
          };
        }

        case 'INFLATION_RATE': {
          return {
            id: indId,
            name: e('pillars.ind_inflation_name'),
            domain: tOr('pillars.dom_economy', 'Economy'),
            unit: e('pillars.unit_annual_cpi'),
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
            subtext: e('pillars.ind_inflation_sub'),
            source: 'Central Bank / IMF WEO',
            status: rawVal !== null ? stObs : stUnavail
          };
        }

        case 'EXTERNAL_DEBT': {
          return {
            id: indId,
            name: e('pillars.ind_debt_name'),
            domain: tOr('pillars.dom_economy', 'Economy'),
            unit: e('pillars.unit_pct_gdp'),
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
            subtext: e('pillars.ind_debt_sub'),
            source: 'IMF / World Bank Debt Portal',
            status: rawVal !== null ? stVer : stUnavail
          };
        }

        case 'INTERNET_PENETRATION': {
          return {
            id: indId,
            name: e('pillars.ind_internet_name'),
            domain: tOr('pillars.dom_innovation', 'Innovation'),
            unit: e('pillars.unit_pct_pop'),
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
            subtext: e('pillars.ind_internet_sub'),
            source: 'ITU / World Bank',
            status: rawVal !== null ? stVer : stUnavail
          };
        }

        case 'MOBILE_SUBSCRIPTIONS': {
          return {
            id: indId,
            name: e('pillars.ind_mobile_name'),
            domain: tOr('pillars.dom_innovation', 'Innovation'),
            unit: e('pillars.unit_per_100'),
            formattedValue: rawVal !== null ? rawVal.toFixed(1) : 'N/A',
            subtext: e('pillars.ind_mobile_sub'),
            source: 'ITU Telecommunication Indicators',
            status: rawVal !== null ? stLive : stUnavail
          };
        }

        case 'INNOVATION_INDEX': {
          return {
            id: indId,
            name: e('pillars.ind_elec_name'),
            domain: tOr('pillars.dom_infra', 'Infrastructure'),
            unit: e('pillars.unit_pct_pop'),
            formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
            subtext: e('pillars.ind_elec_sub'),
            source: 'SE4ALL / World Bank',
            status: rawVal !== null ? stProxy : stUnavail
          };
        }

        default: {
          const formattedVal = rawVal !== null 
            ? (typeof rawVal === 'number' && rawVal > 1000 ? fmtNum(rawVal) : String(rawVal)) 
            : 'N/A';
          return {
            id: indId,
            name: def?.label || def?.name || indId,
            domain: def?.domain || tOr('pillars.dom_empirical', 'Empirical'),
            unit: def?.unit || '',
            formattedValue: formattedVal,
            subtext: rawVal === null ? e('pillars.ind_unreported') : undefined,
            source: def?.preferredSource || 'Harmonized Datasets',
            status: (rawVal !== null ? stVer : stUnavail) as string
          };
        }
      }
    });
  }, [currentEntity, currentPillarMeta, headerData, heritageSites, extendedLoaded, obsRevision, tOr, e]);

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
            <div
              className="min-h-[360px] rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 motion-safe:animate-pulse"
              role="status"
              aria-label={tOr('pillars.loading_briefing', 'Loading thematic pillar briefing')}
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
