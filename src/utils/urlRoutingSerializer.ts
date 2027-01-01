import type { CanonicalNavTab } from '../components/NavigationDrawer';
import type { MapDisplayMode } from '../components/AfricaMap';
import type { SlaveTradeSubTab } from '../views/SlaveTradeView';
import type { CountryTabType } from '../views/CountryView';
import type { ThematicPillarId } from '../services/wikipediaService';
import type { AfricanRegion } from '../data/types';
import {
  VALID_APP_MODALS,
  isReportScopedModal,
  setIf,
  withQs,
} from './urlRoutingConstants';

function applyModalQueryParam(
  hash: string,
  activeModal?: string | null,
  activeModalReportId?: string | null
): string {
  const qIdx = hash.indexOf('?');
  const base = qIdx >= 0 ? hash.slice(0, qIdx) : hash;
  const qs = qIdx >= 0 ? hash.slice(qIdx + 1) : '';
  const params = new URLSearchParams(qs);
  if (activeModal && VALID_APP_MODALS.has(activeModal)) {
    params.set('modal', activeModal);
    if (isReportScopedModal(activeModal) && activeModalReportId) {
      params.set('report', activeModalReportId);
    } else {
      params.delete('report');
    }
  } else {
    params.delete('modal');
    params.delete('report');
  }
  const nextQs = params.toString();
  return nextQs ? `${base}?${nextQs}` : base;
}

export interface SerializableAtlasRouteState {
  currentTab: CanonicalNavTab;
  selectedEntityId?: string;
  overviewPerspective?: 'mosaic' | 'pulse' | 'observatories' | 'provenance';
  countryActiveTab?: CountryTabType;
  activePillar?: ThematicPillarId;
  activeRegion?: AfricanRegion;
  regionalSection?: string;
  regionalMode?: 'region-dossier' | 'matrix';
  selectedIndicatorForAnalytics?: string;
  activeAnalyticsTab?: 'rankings' | 'timeseries' | 'correlation';
  analyticsCorrX?: string;
  analyticsCorrY?: string;
  compareInitialCountries?: string[];
  compareTab?: 'matrix' | 'afcfta';
  provenanceSection?: 'all' | 'pipeline' | 'connectors' | 'export' | 'flags';
  ethnicPanelOpen?: boolean;
  ethnicMolecular?: boolean;
  ethnicTastLayer?: 'all' | 'first' | 'second' | 'third';
  activeMapFocusCountryId?: string;
  activeMapAdmin1Name?: string;
  activeMapMetric?: string;
  activeMapRegion?: AfricanRegion | 'All';
  activeMapMode?: MapDisplayMode;
  activeMapCartographySource?: 'authentic_final' | 'schematic';
  activeMapBlocId?: string;
  activeMapYear?: number;
  activeMapCorrX?: string;
  activeMapCorrY?: string;
  activeMapCriticalMinerals?: boolean;
  activeMapAkpCategory?: string;
  activeArchivalKingdomId?: string;
  activeArchivalPlateId?: string;
  activeArchivalToponym?: string;
  archivalTab?: 'curtain' | 'streamlines' | 'kingdoms';
  activeIconographyPlateId?: string;
  activeIconographySearchQuery?: string;
  iconographyTab?: 'registry' | 'ingestion';
  iconographyCollection?: string;
  iconographyLanguage?: string;
  iconographyView?: 'grid' | 'list';
  slaveTradeSubTab?: SlaveTradeSubTab;
  activeSlaveTradePortId?: string;
  activeEthnicGroupId?: string;
  activeBlocId?: string;
  selectedHeritageSiteId?: number;
  heritageViewMode?: 'viewer' | 'directory';
  heritageRegion?: 'All' | 'Africa' | 'Arab States';
  heritageCategory?: 'All' | 'Cultural' | 'Natural' | 'Mixed' | 'Danger';
  heritageBiome?: string;
  activeLanguageId?: string;
  langTab?: 'families' | 'waveforms' | 'comparator' | 'typology' | 'lingua-francas' | 'countries';
  langFamilyId?: string;
  activeModal?: string | null;
  activeModalReportId?: string | null;
  currentWindowHash?: string;
}

/**
 * Serializes current application route state into a canonical hash route string (without leading `#`).
 * Returns `null` when the view manages its own query parameters in place (e.g. ExploreView).
 */
export function serializeAtlasRoute(state: SerializableAtlasRouteState): string | null {
  const { currentTab } = state;
  const currentHash = (state.currentWindowHash || '').replace(/^#\/?/, '').trim();
  let targetHash = currentTab as string;
  const p = new URLSearchParams();

  if (currentTab === 'overview') {
    setIf(p, 'view', state.overviewPerspective, 'mosaic');
    targetHash = withQs('overview', p);
  } else if (currentTab === 'countries' && state.selectedEntityId) {
    setIf(p, 'tab', state.countryActiveTab, 'overview');
    targetHash = withQs(`countries/${state.selectedEntityId}`, p);
  } else if (currentTab === 'pillars') {
    setIf(p, 'country', state.selectedEntityId);
    setIf(p, 'pillar', state.activePillar, 'geography');
    targetHash = withQs('pillars', p);
  } else if (currentTab === 'regions' && state.activeRegion) {
    if (state.regionalMode === 'matrix') p.set('view', 'matrix');
    else setIf(p, 'section', state.regionalSection, 'overview');
    targetHash = withQs(`regions/${encodeURIComponent(state.activeRegion)}`, p);
  } else if (currentTab === 'analytics' && state.selectedIndicatorForAnalytics) {
    p.set('ind', state.selectedIndicatorForAnalytics);
    setIf(p, 'tab', state.activeAnalyticsTab, 'rankings');
    if (state.activeAnalyticsTab === 'correlation') {
      setIf(p, 'x', state.analyticsCorrX);
      setIf(p, 'y', state.analyticsCorrY);
    }
    targetHash = withQs('analytics', p);
  } else if (currentTab === 'compare') {
    if (state.compareInitialCountries?.length) p.set('countries', state.compareInitialCountries.join(','));
    setIf(p, 'tab', state.compareTab, 'matrix');
    targetHash = withQs('compare', p);
  } else if (currentTab === 'provenance') {
    setIf(p, 'section', state.provenanceSection, 'all');
    targetHash = withQs('provenance', p);
  } else if (currentTab === 'map') {
    setIf(p, 'country', state.activeMapFocusCountryId);
    setIf(p, 'admin1', state.activeMapAdmin1Name);
    setIf(p, 'metric', state.activeMapMetric, 'NY.GDP.MKTP.CD');
    setIf(p, 'mode', state.activeMapMode, 'authentic_palette');
    setIf(p, 'source', state.activeMapCartographySource, 'authentic_final');
    setIf(p, 'bloc', state.activeMapBlocId);
    setIf(p, 'year', state.activeMapYear);
    if (state.activeMapMode === 'bivariate') {
      setIf(p, 'corrX', state.activeMapCorrX);
      setIf(p, 'corrY', state.activeMapCorrY);
    }
    setIf(p, 'region', state.activeMapRegion, 'All');
    setIf(p, 'minerals', state.activeMapCriticalMinerals);
    setIf(p, 'akp', state.activeMapAkpCategory, 'all');
    targetHash = withQs('map', p);
  } else if (currentTab === 'explore') {
    if (currentHash === 'explore' || currentHash.startsWith('explore?')) {
      const withModal = applyModalQueryParam(currentHash, state.activeModal, state.activeModalReportId);
      return withModal === currentHash ? null : withModal;
    }
  } else if (currentTab === 'archival-cartography') {
    if (state.activeArchivalKingdomId) {
      targetHash = `archival-cartography?tab=kingdoms&kingdom=${state.activeArchivalKingdomId}`;
    } else if (state.archivalTab === 'kingdoms' || state.archivalTab === 'streamlines') {
      targetHash = `archival-cartography?tab=${state.archivalTab}`;
    } else if (state.activeArchivalToponym) {
      p.set('tab', 'curtain');
      setIf(p, 'plate', state.activeArchivalPlateId);
      p.set('toponym', state.activeArchivalToponym);
      targetHash = withQs('archival-cartography', p);
    } else if (state.activeArchivalPlateId) {
      targetHash = `archival-cartography?plate=${state.activeArchivalPlateId}`;
    } else if (
      (currentHash.startsWith('cartography') || currentHash.startsWith('archival-cartography')) &&
      !currentHash.includes('tab=kingdoms') &&
      !currentHash.includes('tab=streamlines') &&
      !currentHash.includes('toponym=')
    ) {
      const withModal = applyModalQueryParam(currentHash, state.activeModal, state.activeModalReportId);
      return withModal === currentHash ? null : withModal;
    }
  } else if (currentTab === 'slave-trade') {
    const existingQuery = currentHash.startsWith('slave-trade?')
      ? currentHash.slice('slave-trade?'.length)
      : '';
    const existingParams = new URLSearchParams(existingQuery);
    if (state.activeSlaveTradePortId) {
      targetHash = `slave-trade?subtab=ports&port=${encodeURIComponent(state.activeSlaveTradePortId)}`;
    } else if (state.slaveTradeSubTab && state.slaveTradeSubTab !== 'overview') {
      targetHash = `slave-trade?subtab=${encodeURIComponent(state.slaveTradeSubTab)}`;
    } else if (existingQuery && !existingParams.has('subtab') && !existingParams.has('port')) {
      targetHash = currentHash;
    } else {
      existingParams.delete('subtab');
      existingParams.delete('tab');
      existingParams.delete('port');
      targetHash = withQs('slave-trade', existingParams);
    }
  } else if (currentTab === 'ethnic-tree') {
    setIf(p, 'group', state.activeEthnicGroupId);
    if (state.ethnicPanelOpen) p.set('panel', 'open');
    setIf(p, 'molecular', state.ethnicMolecular);
    setIf(p, 'tast', state.ethnicTastLayer, 'all');
    targetHash = withQs('ethnic-tree', p);
  } else if (currentTab === 'blocs') {
    setIf(p, 'bloc', state.activeBlocId);
    targetHash = withQs('blocs', p);
  } else if (currentTab === 'heritage') {
    setIf(p, 'id', state.selectedHeritageSiteId);
    setIf(p, 'view', state.heritageViewMode, 'viewer');
    setIf(p, 'region', state.heritageRegion, 'All');
    setIf(p, 'cat', state.heritageCategory, 'All');
    setIf(p, 'biome', state.heritageBiome, 'All');
    targetHash = withQs('heritage', p);
  } else if (currentTab === 'iconography') {
    setIf(p, 'tab', state.iconographyTab, 'registry');
    setIf(p, 'plate', state.activeIconographyPlateId);
    setIf(p, 'q', state.activeIconographySearchQuery?.trim());
    setIf(p, 'col', state.iconographyCollection, 'all');
    setIf(p, 'lang', state.iconographyLanguage, 'all');
    setIf(p, 'view', state.iconographyView, 'grid');
    targetHash = withQs('iconography', p);
  } else if (currentTab === 'languages') {
    setIf(p, 'lang', state.activeLanguageId);
    if (state.langTab && state.langTab !== 'families' && !(state.activeLanguageId && state.langTab === 'waveforms')) {
      p.set('tab', state.langTab);
    }
    setIf(p, 'family', state.langFamilyId);
    targetHash = withQs('languages', p);
  }

  return applyModalQueryParam(targetHash, state.activeModal, state.activeModalReportId);
}

export interface QueryTabStateResets {
  resetIconographyPlate: boolean;
  resetIconographyQuery: boolean;
  resetArchivalPlate: boolean;
  resetArchivalKingdom: boolean;
  resetLanguageId: boolean;
}

/**
 * Determines which sub-view URL parameters must be cleared when navigating via a
 * parameterized route so stale iconography, archival cartography, or language IDs
 * do not leak across unrelated tabs.
 */
export function resolveQueryTabStateResets(
  targetTab: CanonicalNavTab | string,
  params: URLSearchParams
): QueryTabStateResets {
  const hasPlate = Boolean(params.get('plate') || params.get('castas'));
  const hasQuery = Boolean(params.get('q'));
  const hasKingdom = Boolean(params.get('kingdom'));
  const hasLang = Boolean(params.get('lang'));

  return {
    resetIconographyPlate: targetTab !== 'iconography' || !hasPlate,
    resetIconographyQuery: targetTab !== 'iconography' || !hasQuery,
    resetArchivalPlate: targetTab !== 'archival-cartography' || !hasPlate,
    resetArchivalKingdom: targetTab !== 'archival-cartography' || !hasKingdom,
    resetLanguageId: targetTab !== 'languages' || !hasLang,
  };
}

/**
 * Normalizes a canonical route string and dispatches via `onNavigateTab` when available,
 * falling back cleanly to `#${normalizedRoute}` hash navigation.
 */
export function navigateToAtlasRoute(
  rawRoute: string,
  onNavigateTab?: (tab: CanonicalNavTab | string) => void
): void {
  const cleanRoute = String(rawRoute || '').replace(/^#\/?/, '').trim();
  if (!cleanRoute) return;
  if (onNavigateTab) {
    onNavigateTab(cleanRoute);
  } else if (typeof window !== 'undefined') {
    window.location.hash = `#${cleanRoute}`;
  }
}
