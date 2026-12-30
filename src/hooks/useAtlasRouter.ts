import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import type { CanonicalNavTab } from '../components/NavigationDrawer';
import type { MapDisplayMode } from '../components/AfricaMap';
import type { SlaveTradeSubTab } from '../views/SlaveTradeView';
import type { CountryTabType } from '../views/CountryView';
import type { ThematicPillarId } from '../services/wikipediaService';
import type { OverviewPerspective } from '../views/OverviewView';
import type { AfricanRegion } from '../data/types';
import { getPageInfo, resolvePageText, type NamespaceLookupFn } from '../utils/navigationTitles';
import { resolveAppBasePath } from '../utils/assetPath';
import {
  isReportScopedModal,
  parseAtlasHash,
  serializeAtlasRoute,
  VALID_APP_MODALS,
  type ParsedAtlasRoute,
} from '../utils/urlRouting';
import {
  atlasModalStore,
  useAtlasModalStore,
  type AtlasModalPayload,
  type AtlasModalType,
  type CitePublicationPayload,
  type DoiVerificationPayload,
} from '../stores/useAtlasModalStore';

export interface AtlasRouteState {
  currentTab: CanonicalNavTab;
  selectedEntityId: string;
  overviewPerspective: OverviewPerspective;
  countryActiveTab: CountryTabType;
  activePillar: ThematicPillarId;
  activeRegion?: AfricanRegion;
  regionalSection?: string;
  regionalMode?: 'region-dossier' | 'matrix';
  selectedIndicatorForAnalytics: string;
  activeAnalyticsTab: 'rankings' | 'timeseries' | 'correlation';
  analyticsCorrX: string;
  analyticsCorrY: string;
  activeMapMetric?: string;
  activeMapRegion?: AfricanRegion | 'All';
  activeMapMode?: MapDisplayMode;
  activeMapCartographySource?: 'authentic_final' | 'schematic';
  activeMapBlocId?: string;
  activeMapYear?: number;
  activeMapCorrX?: string;
  activeMapCorrY?: string;
  activeMapFocusCountryId?: string;
  activeMapAdmin1Name?: string;
  activeMapCriticalMinerals: boolean;
  activeMapAkpCategory?: string;
  activeIconographyPlateId?: string;
  iconographyTab?: 'registry' | 'ingestion';
  iconographyCollection?: string;
  iconographyLanguage?: string;
  iconographyView?: 'grid' | 'list';
  activeArchivalPlateId?: string;
  activeArchivalKingdomId?: string;
  activeArchivalToponym?: string;
  activeArchivalTab?: 'curtain' | 'streamlines' | 'kingdoms';
  activeLanguageId?: string;
  langTab?: 'families' | 'waveforms' | 'comparator' | 'typology' | 'lingua-francas' | 'countries';
  langFamilyId?: string;
  activeIconographySearchQuery?: string;
  compareInitialCountries?: string[];
  compareTab?: 'matrix' | 'afcfta';
  provenanceSection?: 'all' | 'pipeline' | 'connectors' | 'export' | 'flags';
  ethnicPanelOpen?: boolean;
  ethnicMolecular?: boolean;
  ethnicTastLayer?: 'all' | 'first' | 'second' | 'third';
  selectedHeritageSiteId?: number;
  heritageViewMode?: 'viewer' | 'directory';
  heritageRegion?: 'All' | 'Africa' | 'Arab States';
  heritageCategory?: 'All' | 'Cultural' | 'Natural' | 'Mixed' | 'Danger';
  heritageBiome?: string;
  slaveTradeSubTab: SlaveTradeSubTab;
  activeSlaveTradePortId?: string;
  activeEthnicGroupId?: string;
  activeBlocId?: string;
}

type RouteApplyMode = 'url' | 'tab';

interface RouteApplyContext {
  parsed: ParsedAtlasRoute;
  prev: AtlasRouteState;
  mode: RouteApplyMode;
  hasQuery: boolean;
  hasIndParam: boolean;
  isNoOp: boolean;
  routeEntityOverride?: string;
  routeRegionOverride?: AfricanRegion;
}

type RouteTabCodec = (ctx: RouteApplyContext) => Partial<AtlasRouteState>;

const TAB_QUERY_CODECS: Record<string, RouteTabCodec> = {
  overview: ({ parsed, mode }) => ({
    overviewPerspective: parsed.overviewPerspective || 'mosaic',
    ...(mode === 'tab' ? { activeArchivalTab: undefined } : {}),
  }),
  countries: ({ parsed }) => ({
    countryActiveTab: parsed.countryTab || 'overview',
  }),
  pillars: ({ parsed, prev, mode, hasQuery }) => ({
    activePillar: mode === 'url' || hasQuery ? parsed.pillarId || 'geography' : prev.activePillar,
  }),
  regions: ({ parsed, prev, mode, hasQuery, isNoOp, routeRegionOverride }) => ({
    activeRegion:
      mode === 'url'
        ? parsed.region
        : !isNoOp
          ? routeRegionOverride ?? undefined
          : prev.activeRegion,
    regionalSection: mode === 'url' || hasQuery ? parsed.regionalSection : prev.regionalSection,
    regionalMode: mode === 'url' || hasQuery ? parsed.regionalMode : undefined,
  }),
  analytics: ({ parsed, prev, mode, hasQuery, hasIndParam }) => ({
    selectedIndicatorForAnalytics:
      (mode === 'url' ? Boolean(parsed.indicator) : hasIndParam && Boolean(parsed.indicator))
        ? parsed.indicator!
        : prev.selectedIndicatorForAnalytics,
    activeAnalyticsTab:
      mode === 'url'
        ? parsed.analyticsTab || 'rankings'
        : hasQuery
          ? parsed.analyticsTab || prev.activeAnalyticsTab
          : prev.activeAnalyticsTab,
    analyticsCorrX: (mode === 'url' || hasQuery) && parsed.corrX ? parsed.corrX : prev.analyticsCorrX,
    analyticsCorrY: (mode === 'url' || hasQuery) && parsed.corrY ? parsed.corrY : prev.analyticsCorrY,
  }),
  map: ({ parsed, prev, mode, hasQuery }) => {
    const apply = mode === 'url' || hasQuery;
    return {
      activeMapMetric: apply && parsed.indicator ? parsed.indicator : prev.activeMapMetric,
      activeMapRegion:
        mode === 'url'
          ? parsed.mapRegion || 'All'
          : hasQuery && parsed.mapRegion
            ? parsed.mapRegion
            : prev.activeMapRegion,
      activeMapMode: apply ? parsed.mapMode : undefined,
      activeMapCartographySource: apply ? parsed.mapCartographySource : undefined,
      activeMapBlocId: apply ? parsed.mapBlocId : undefined,
      activeMapYear: apply ? parsed.mapYear : undefined,
      activeMapCorrX: apply ? parsed.corrX : undefined,
      activeMapCorrY: apply ? parsed.corrY : undefined,
      activeMapFocusCountryId: apply && parsed.mapFocusCountry ? parsed.entityId : undefined,
      activeMapAdmin1Name: apply ? parsed.mapAdmin1 : undefined,
      activeMapCriticalMinerals: apply ? Boolean(parsed.showCriticalMinerals) : false,
      activeMapAkpCategory: apply ? parsed.akpCategory : undefined,
    };
  },
  iconography: ({ parsed, prev, mode, hasQuery }) =>
    mode === 'url'
      ? {
          activeIconographyPlateId: parsed.plateId,
          activeIconographySearchQuery: parsed.searchQuery,
          iconographyTab: parsed.iconographyTab,
          iconographyCollection: parsed.iconographyCollection,
          iconographyLanguage: parsed.iconographyLanguage,
          iconographyView: parsed.iconographyView,
        }
      : {
          activeIconographyPlateId: hasQuery ? parsed.plateId : prev.activeIconographyPlateId,
          activeIconographySearchQuery: hasQuery ? parsed.searchQuery : prev.activeIconographySearchQuery,
          iconographyTab: hasQuery ? parsed.iconographyTab : undefined,
          iconographyCollection: hasQuery ? parsed.iconographyCollection : undefined,
          iconographyLanguage: hasQuery ? parsed.iconographyLanguage : undefined,
          iconographyView: hasQuery ? parsed.iconographyView : undefined,
        },
  'archival-cartography': ({ parsed, mode, hasQuery }) =>
    mode === 'url'
      ? {
          activeArchivalPlateId: parsed.plateId,
          activeArchivalKingdomId: parsed.kingdomId,
          activeArchivalTab: parsed.archivalTab,
          activeArchivalToponym: parsed.toponymQuery,
        }
      : {
          activeArchivalPlateId: hasQuery ? parsed.plateId : undefined,
          activeArchivalKingdomId: hasQuery ? parsed.kingdomId : undefined,
          activeArchivalToponym: hasQuery ? parsed.toponymQuery : undefined,
          activeArchivalTab: hasQuery ? parsed.archivalTab : 'curtain',
        },
  languages: ({ parsed, prev, mode, hasQuery }) => ({
    activeLanguageId: mode === 'url' ? parsed.langId : hasQuery ? parsed.langId : prev.activeLanguageId,
    langTab: mode === 'url' || hasQuery ? parsed.langTab : prev.langTab,
    langFamilyId: mode === 'url' || hasQuery ? parsed.langFamilyId : prev.langFamilyId,
  }),
  heritage: ({ parsed, prev, mode, hasQuery }) => ({
    selectedHeritageSiteId: mode === 'url' ? parsed.siteId : hasQuery && parsed.siteId !== undefined ? parsed.siteId : prev.selectedHeritageSiteId,
    heritageViewMode: mode === 'url' || hasQuery ? parsed.heritageViewMode : prev.heritageViewMode,
    heritageRegion: mode === 'url' || hasQuery ? parsed.heritageRegion : prev.heritageRegion,
    heritageCategory: mode === 'url' || hasQuery ? parsed.heritageCategory : prev.heritageCategory,
    heritageBiome: mode === 'url' || hasQuery ? parsed.heritageBiome : prev.heritageBiome,
  }),
  compare: ({ parsed, prev, mode, hasQuery }) => ({
    compareInitialCountries:
      mode === 'url'
        ? parsed.compareCountries
        : hasQuery && parsed.compareCountries
          ? parsed.compareCountries
          : prev.compareInitialCountries,
    compareTab: mode === 'url' || hasQuery ? parsed.compareTab : prev.compareTab,
  }),
  provenance: ({ parsed, mode, hasQuery }) => ({
    provenanceSection: mode === 'url' || hasQuery ? parsed.provenanceSection : undefined,
  }),
  'slave-trade': ({ parsed, mode, hasQuery }) => ({
    slaveTradeSubTab:
      mode === 'url' || hasQuery ? parsed.slaveTradeSubTab || (parsed.portId ? 'ports' : 'overview') : 'overview',
    activeSlaveTradePortId: mode === 'url' || hasQuery ? parsed.portId : undefined,
  }),
  'ethnic-tree': ({ parsed, mode, hasQuery }) => ({
    activeEthnicGroupId: mode === 'url' || hasQuery ? parsed.ethnicGroupId : undefined,
    ethnicPanelOpen: mode === 'url' || hasQuery ? Boolean(parsed.ethnicPanelOpen) : false,
    ethnicMolecular: mode === 'url' || hasQuery ? Boolean(parsed.ethnicMolecular) : false,
    ethnicTastLayer: mode === 'url' || hasQuery ? parsed.ethnicTastLayer : undefined,
  }),
  blocs: ({ parsed, mode, hasQuery }) => ({
    activeBlocId: mode === 'url' || hasQuery ? parsed.blocId : undefined,
  }),
};

/**
 * Declarative state reducer shared symmetrically by browser hash/popstate
 * navigation and programmatic `handleSelectTab` transitions.
 */
export function applyParsedRouteToState(
  prev: AtlasRouteState,
  parsed: ParsedAtlasRoute,
  options?: {
    mode?: RouteApplyMode;
    queryString?: string;
    isNoOp?: boolean;
    routeEntityOverride?: string;
    routeRegionOverride?: AfricanRegion;
  }
): AtlasRouteState {
  const mode = options?.mode ?? 'url';
  const queryString = options?.queryString ?? '';
  const hasQuery = Boolean(queryString);
  const hasIndParam = hasQuery && /(?:^|&)(?:ind|indicator)=/.test(queryString);
  const isNoOp = options?.isNoOp ?? false;
  const targetTab = parsed.tab;
  const isRegional = targetTab === 'regions' || targetTab.startsWith('region-');
  const codecKey = targetTab.startsWith('region-') ? 'regions' : targetTab;
  const codec = TAB_QUERY_CODECS[codecKey];

  const ctx: RouteApplyContext = {
    parsed,
    prev,
    mode,
    hasQuery,
    hasIndParam,
    isNoOp,
    routeEntityOverride: options?.routeEntityOverride,
    routeRegionOverride: options?.routeRegionOverride,
  };

  // Baseline resets for tab-scoped transient state when leaving a tab
  const next: AtlasRouteState = {
    ...prev,
    currentTab: !isNoOp ? targetTab : prev.currentTab,
    selectedEntityId:
      mode === 'url'
        ? parsed.entityId ?? prev.selectedEntityId
        : !isNoOp && options?.routeEntityOverride
          ? options.routeEntityOverride
          : prev.selectedEntityId,
    activeRegion:
      mode === 'url'
        ? parsed.region ?? prev.activeRegion
        : !isNoOp
          ? options?.routeRegionOverride ?? prev.activeRegion
          : prev.activeRegion,
    regionalSection: isRegional ? (mode === 'url' || hasQuery ? parsed.regionalSection : prev.regionalSection) : undefined,
    regionalMode: targetTab === 'regions' ? (mode === 'url' || hasQuery ? parsed.regionalMode : undefined) : undefined,
    activeMapMode: undefined,
    activeMapCartographySource: undefined,
    activeMapBlocId: undefined,
    activeMapYear: undefined,
    activeMapCorrX: undefined,
    activeMapCorrY: undefined,
    activeMapFocusCountryId: undefined,
    activeMapAdmin1Name: undefined,
    activeMapCriticalMinerals: false,
    activeMapAkpCategory: undefined,
    activeArchivalTab: undefined,
    activeArchivalToponym: undefined,
    activeSlaveTradePortId: undefined,
    activeEthnicGroupId: undefined,
    ethnicPanelOpen: false,
    ethnicMolecular: false,
    ethnicTastLayer: undefined,
    provenanceSection: undefined,
    activeBlocId: undefined,
    ...(mode === 'tab'
      ? {
          activeIconographyPlateId: undefined,
          activeIconographySearchQuery: undefined,
          iconographyTab: undefined,
          iconographyCollection: undefined,
          iconographyLanguage: undefined,
          iconographyView: undefined,
          activeArchivalPlateId: undefined,
          activeArchivalKingdomId: undefined,
          activeLanguageId: undefined,
          langTab: undefined,
          langFamilyId: undefined,
          compareTab: undefined,
          heritageViewMode: undefined,
          heritageRegion: undefined,
          heritageCategory: undefined,
          heritageBiome: undefined,
        }
      : {
          activeIconographyPlateId: parsed.plateId !== undefined ? parsed.plateId : prev.activeIconographyPlateId,
          activeIconographySearchQuery:
            parsed.searchQuery !== undefined ? parsed.searchQuery : prev.activeIconographySearchQuery,
          activeArchivalPlateId: parsed.plateId !== undefined ? parsed.plateId : prev.activeArchivalPlateId,
          activeArchivalKingdomId: parsed.kingdomId !== undefined ? parsed.kingdomId : prev.activeArchivalKingdomId,
          activeLanguageId: parsed.langId !== undefined ? parsed.langId : prev.activeLanguageId,
          selectedHeritageSiteId: parsed.siteId !== undefined ? parsed.siteId : prev.selectedHeritageSiteId,
          compareInitialCountries: parsed.compareCountries ?? prev.compareInitialCountries,
        }),
  };

  if (targetTab.startsWith('region-') && parsed.region) {
    next.activeRegion = !isNoOp ? parsed.region : prev.activeRegion;
    next.regionalSection = mode === 'url' || hasQuery ? parsed.regionalSection : prev.regionalSection;
    next.regionalMode = undefined;
    return next;
  }

  return codec ? { ...next, ...codec(ctx) } : next;
}

const DEFAULT_ROUTE_STATE: AtlasRouteState = {
  currentTab: 'overview',
  selectedEntityId: 'NGA',
  overviewPerspective: 'mosaic',
  countryActiveTab: 'overview',
  activePillar: 'geography',
  selectedIndicatorForAnalytics: 'NY.GDP.MKTP.CD',
  activeAnalyticsTab: 'rankings',
  analyticsCorrX: 'NY.GDP.PCAP.CD',
  analyticsCorrY: 'SP.DYN.LE00.IN',
  activeMapCriticalMinerals: false,
  slaveTradeSubTab: 'overview',
};

function resetViewportScroll(): void {
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

function extractModalReportId(modal: string | null | undefined, modalPayload: unknown): string | null {
  if (modal === 'citePublication') {
    const cite = modalPayload as CitePublicationPayload | null;
    return cite?.reportId ?? cite?.report?.id ?? null;
  }
  if (modal === 'doiVerification') {
    return (modalPayload as DoiVerificationPayload | null)?.initialReportId ?? null;
  }
  return null;
}

function buildModalPayload(modal: string, reportId?: string): AtlasModalPayload {
  if (!reportId) return null;
  if (modal === 'citePublication') return { reportId };
  if (modal === 'doiVerification') return { initialReportId: reportId };
  return null;
}

export interface UseAtlasRouterOptions {
  preloadTabView: (tab: CanonicalNavTab | string) => void;
  ed?: NamespaceLookupFn;
  rep?: NamespaceLookupFn;
}

export function useAtlasRouter({ preloadTabView, ed, rep }: UseAtlasRouterOptions) {
  const initialRoute = useMemo(() => parseAtlasHash(), []);
  const { activeModal, payload, modalSource } = useAtlasModalStore();

  const [state, setState] = useState<AtlasRouteState>(() =>
    applyParsedRouteToState(DEFAULT_ROUTE_STATE, initialRoute, { mode: 'url' })
  );

  const [navHistory, setNavHistory] = useState<AtlasRouteState[]>([]);
  const shouldPushHistoryRef = useRef<boolean>(false);
  const fromUrlNavigationRef = useRef<boolean>(false);
  const initialModalHydratedRef = useRef<boolean>(!initialRoute.modal);
  const initialModalKey = initialRoute.modal
    ? `${initialRoute.modal}:${isReportScopedModal(initialRoute.modal) ? (initialRoute.modalReportId ?? '') : ''}`
    : null;
  const prevSyncedModalRef = useRef<string | null>(initialModalKey);
  const stateRef = useRef<AtlasRouteState>(state);
  stateRef.current = state;

  // Hydrate modal deep-links from initial URL hash once on mount
  useEffect(() => {
    if (initialRoute.modal && VALID_APP_MODALS.has(initialRoute.modal)) {
      fromUrlNavigationRef.current = true;
      atlasModalStore.openModal(
        initialRoute.modal as AtlasModalType,
        buildModalPayload(initialRoute.modal, initialRoute.modalReportId),
        'user'
      );
    }
    initialModalHydratedRef.current = true;
  }, [initialRoute.modal, initialRoute.modalReportId]);

  const patchState = useCallback(
    (
      patch: Partial<AtlasRouteState> | ((prev: AtlasRouteState) => AtlasRouteState),
      options?: { pushHistory?: boolean }
    ) => {
      setState((prev) => {
        if (typeof patch === 'function') {
          const next = patch(prev);
          if (next !== prev && options?.pushHistory) {
            shouldPushHistoryRef.current = true;
          }
          return next;
        }
        let changed = false;
        for (const [key, nextVal] of Object.entries(patch) as Array<[keyof AtlasRouteState, unknown]>) {
          const curVal = prev[key];
          const isEqual =
            Object.is(curVal, nextVal) ||
            (Array.isArray(curVal) &&
              Array.isArray(nextVal) &&
              curVal.length === nextVal.length &&
              curVal.every((item, idx) => Object.is(item, nextVal[idx])));
          if (!isEqual) {
            changed = true;
            break;
          }
        }
        if (changed && options?.pushHistory) {
          shouldPushHistoryRef.current = true;
        }
        return changed ? { ...prev, ...patch } : prev;
      });
    },
    []
  );

  // Synchronize active route state + user-initiated modal with browser URL hash & history
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const rawModal = initialModalHydratedRef.current
      ? activeModal
      : (initialRoute.modal ?? activeModal);
    const effectiveModal =
      rawModal &&
      VALID_APP_MODALS.has(rawModal) &&
      (modalSource !== 'auto' || !initialModalHydratedRef.current)
        ? rawModal
        : null;

    const activeModalReportId = isReportScopedModal(effectiveModal)
      ? (extractModalReportId(effectiveModal, payload) ??
          (!initialModalHydratedRef.current ? initialRoute.modalReportId : null) ??
          null)
      : null;

    const modalKey = effectiveModal
      ? `${effectiveModal}:${activeModalReportId ?? ''}`
      : null;
    const modalChanged = modalKey !== prevSyncedModalRef.current;
    const shouldPushModal =
      modalChanged &&
      effectiveModal !== null &&
      modalSource === 'user' &&
      !fromUrlNavigationRef.current;
    prevSyncedModalRef.current = modalKey;

    const currentHash = window.location.hash.replace(/^#\/?/, '').trim();
    const targetHash = serializeAtlasRoute({
      ...state,
      archivalTab: state.activeArchivalTab,
      activeModal: effectiveModal,
      activeModalReportId,
      currentWindowHash: currentHash,
    });
    if (targetHash === null) {
      shouldPushHistoryRef.current = false;
      fromUrlNavigationRef.current = false;
      return;
    }

    const basePath = resolveAppBasePath();
    const pathname = window.location.pathname || '/';
    const needsPathReset = pathname !== basePath && pathname !== `${basePath}index.html`;
    if (currentHash !== targetHash || needsPathReset) {
      const nextUrl = needsPathReset ? `${basePath}#${targetHash}` : `#${targetHash}`;
      try {
        if ((shouldPushHistoryRef.current || shouldPushModal) && !needsPathReset && !fromUrlNavigationRef.current) {
          window.history.pushState(null, '', nextUrl);
        } else {
          window.history.replaceState(null, '', nextUrl);
        }
      } catch {
        // Ignore history restrictions in sandboxed/opaque-origin iframes
      }
    }
    shouldPushHistoryRef.current = false;
    fromUrlNavigationRef.current = false;
  }, [state, activeModal, payload, modalSource, initialRoute.modal, initialRoute.modalReportId]);

  // Listen to browser hash & popstate navigation (Back/Forward buttons & external hash links)
  useEffect(() => {
    const handleUrlNavigation = () => {
      shouldPushHistoryRef.current = false;
      fromUrlNavigationRef.current = true;
      const parsed = parseAtlasHash();
      preloadTabView(parsed.tab);

      const currentModalState = atlasModalStore.getState();
      if (parsed.modal && VALID_APP_MODALS.has(parsed.modal)) {
        const currentReportId = extractModalReportId(currentModalState.activeModal, currentModalState.payload);
        const nextReportId = isReportScopedModal(parsed.modal) ? (parsed.modalReportId ?? null) : null;
        if (currentModalState.activeModal !== parsed.modal || currentReportId !== nextReportId) {
          atlasModalStore.openModal(
            parsed.modal as AtlasModalType,
            buildModalPayload(parsed.modal, parsed.modalReportId),
            'user'
          );
        }
      } else if (currentModalState.activeModal !== null) {
        atlasModalStore.closeAllModals();
      }

      React.startTransition(() => {
        setState((prev) => applyParsedRouteToState(prev, parsed, { mode: 'url' }));
      });
    };
    window.addEventListener('hashchange', handleUrlNavigation);
    window.addEventListener('popstate', handleUrlNavigation);
    return () => {
      window.removeEventListener('hashchange', handleUrlNavigation);
      window.removeEventListener('popstate', handleUrlNavigation);
    };
  }, [preloadTabView]);

  const pushSnapshot = useCallback((snapshot: AtlasRouteState) => {
    shouldPushHistoryRef.current = true;
    setNavHistory((prev) => [...prev.slice(-30), snapshot]);
  }, []);

  const handleSelectTab = useCallback(
    (tab: CanonicalNavTab | string) => {
      const rawTabStr = (tab as string).replace(/^#\/?/, '').trim();
      const [baseTabRaw, queryString = ''] = rawTabStr.split('?');
      const baseTabClean = baseTabRaw.replace(/\/+$/, '');
      const parsed = parseAtlasHash({ hash: rawTabStr, search: '', pathname: '/' });
      const targetTab = parsed.tab;
      const hasExplicitCountry =
        targetTab === 'countries'
          ? baseTabClean.includes('/') || /(?:^|&)country=/.test(queryString)
          : Boolean(parsed.entityId);
      const routeEntityOverride = hasExplicitCountry ? parsed.entityId : undefined;
      const routeRegionOverride =
        targetTab === 'regions' || targetTab.startsWith('region-') ? parsed.region : undefined;

      const cur = stateRef.current;
      const isNoOp =
        targetTab === cur.currentTab &&
        !queryString &&
        !(targetTab === 'archival-cartography' && cur.activeArchivalTab && cur.activeArchivalTab !== 'curtain') &&
        (!routeEntityOverride || routeEntityOverride === cur.selectedEntityId) &&
        (!routeRegionOverride || routeRegionOverride === cur.activeRegion);

      if (!isNoOp) {
        pushSnapshot(cur);
      }

      preloadTabView(targetTab);

      React.startTransition(() => {
        setState((prev) =>
          applyParsedRouteToState(prev, parsed, {
            mode: 'tab',
            queryString,
            isNoOp,
            routeEntityOverride,
            routeRegionOverride,
          })
        );
      });

      if (!isNoOp) {
        resetViewportScroll();
      }
    },
    [preloadTabView, pushSnapshot]
  );

  const handleSelectCountry = useCallback(
    (id: string) => {
      const formattedId = id.toUpperCase();
      const cur = stateRef.current;
      if (formattedId === cur.selectedEntityId && cur.currentTab === 'countries') return;
      pushSnapshot(cur);
      preloadTabView('countries');
      React.startTransition(() => {
        setState((prev) => ({
          ...prev,
          selectedEntityId: formattedId,
          countryActiveTab: 'overview',
          currentTab: 'countries',
        }));
      });
      resetViewportScroll();
    },
    [preloadTabView, pushSnapshot]
  );

  const handleSelectIndicator = useCallback(
    (indId: string) => {
      const cur = stateRef.current;
      if (indId === cur.selectedIndicatorForAnalytics && cur.currentTab === 'analytics') return;
      pushSnapshot(cur);
      preloadTabView('analytics');
      React.startTransition(() => {
        setState((prev) => ({
          ...prev,
          selectedIndicatorForAnalytics: indId,
          currentTab: 'analytics',
        }));
      });
      resetViewportScroll();
    },
    [preloadTabView, pushSnapshot]
  );

  const handleGoBack = useCallback(() => {
    if (atlasModalStore.getState().activeModal !== null) {
      atlasModalStore.closeAllModals();
      return;
    }
    const cur = stateRef.current;
    if (navHistory.length > 0) {
      shouldPushHistoryRef.current = false;
      const lastItem = navHistory[navHistory.length - 1];
      setNavHistory((prev) => prev.slice(0, -1));
      preloadTabView(lastItem.currentTab);
      React.startTransition(() => {
        setState(lastItem);
      });
      resetViewportScroll();
    } else if (cur.currentTab !== 'overview') {
      shouldPushHistoryRef.current = false;
      React.startTransition(() => {
        setState((prev) => ({ ...prev, currentTab: 'overview' }));
      });
      resetViewportScroll();
    }
  }, [navHistory, preloadTabView]);

  const canGoBack = navHistory.length > 0 || state.currentTab !== 'overview';
  const previousHistoryItem = navHistory.length > 0 ? navHistory[navHistory.length - 1] : null;
  const previousPageTab: CanonicalNavTab | undefined = previousHistoryItem
    ? previousHistoryItem.currentTab
    : state.currentTab !== 'overview'
      ? 'overview'
      : undefined;
  const previousPageTitle = useMemo(() => {
    if (!previousHistoryItem && state.currentTab === 'overview') return undefined;
    const rawFallback = previousHistoryItem
      ? getPageInfo(
          previousHistoryItem.currentTab,
          previousHistoryItem.selectedEntityId,
          previousHistoryItem.activeRegion
        ).shortTitle
      : 'Overview';
    if (!ed || !rep || !previousPageTab) return rawFallback;
    return resolvePageText(
      previousPageTab,
      't',
      rawFallback,
      ed,
      rep,
      previousHistoryItem?.activeRegion
    );
  }, [previousHistoryItem, previousPageTab, state.currentTab, ed, rep]);

  const isRegionalTab = state.currentTab === 'regions' || state.currentTab.startsWith('region-');
  const pageInfo = useMemo(
    () => getPageInfo(state.currentTab, state.selectedEntityId, state.activeRegion),
    [state.currentTab, state.selectedEntityId, state.activeRegion]
  );

  return {
    state,
    patchState,
    handleSelectTab,
    handleSelectCountry,
    handleSelectIndicator,
    handleGoBack,
    canGoBack,
    previousPageTab,
    previousPageTitle,
    isRegionalTab,
    pageInfo,
  };
}

export default useAtlasRouter;
