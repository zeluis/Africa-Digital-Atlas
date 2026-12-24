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
import { parseAtlasHash, serializeAtlasRoute, type ParsedAtlasRoute } from '../utils/urlRouting';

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
  activeArchivalPlateId?: string;
  activeArchivalKingdomId?: string;
  activeArchivalToponym?: string;
  activeArchivalTab?: 'curtain' | 'streamlines' | 'kingdoms';
  activeLanguageId?: string;
  activeIconographySearchQuery?: string;
  compareInitialCountries?: string[];
  selectedHeritageSiteId?: number;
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
          activeIconographyPlateId: parsed.plateId !== undefined ? parsed.plateId : prev.activeIconographyPlateId,
          activeIconographySearchQuery:
            parsed.searchQuery !== undefined ? parsed.searchQuery : prev.activeIconographySearchQuery,
        }
      : {
          activeIconographyPlateId: hasQuery ? parsed.plateId : prev.activeIconographyPlateId,
          activeIconographySearchQuery: hasQuery ? parsed.searchQuery : prev.activeIconographySearchQuery,
        },
  'archival-cartography': ({ parsed, prev, mode, hasQuery }) =>
    mode === 'url'
      ? {
          activeArchivalPlateId: parsed.plateId !== undefined ? parsed.plateId : prev.activeArchivalPlateId,
          activeArchivalKingdomId: parsed.kingdomId !== undefined ? parsed.kingdomId : prev.activeArchivalKingdomId,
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
    activeLanguageId:
      mode === 'url'
        ? parsed.langId !== undefined
          ? parsed.langId
          : prev.activeLanguageId
        : hasQuery
          ? parsed.langId
          : prev.activeLanguageId,
  }),
  heritage: ({ parsed, prev, mode, hasQuery }) => ({
    selectedHeritageSiteId:
      (mode === 'url' || hasQuery) && parsed.siteId !== undefined ? parsed.siteId : prev.selectedHeritageSiteId,
  }),
  compare: ({ parsed, prev, mode, hasQuery }) => ({
    compareInitialCountries:
      (mode === 'url' || hasQuery) && parsed.compareCountries ? parsed.compareCountries : prev.compareInitialCountries,
  }),
  'slave-trade': ({ parsed, mode, hasQuery }) => ({
    slaveTradeSubTab:
      mode === 'url' || hasQuery ? parsed.slaveTradeSubTab || (parsed.portId ? 'ports' : 'overview') : 'overview',
    activeSlaveTradePortId: mode === 'url' || hasQuery ? parsed.portId : undefined,
  }),
  'ethnic-tree': ({ parsed, mode, hasQuery }) => ({
    activeEthnicGroupId: mode === 'url' || hasQuery ? parsed.ethnicGroupId : undefined,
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
    activeBlocId: undefined,
    ...(mode === 'tab'
      ? {
          activeIconographyPlateId: undefined,
          activeIconographySearchQuery: undefined,
          activeArchivalPlateId: undefined,
          activeArchivalKingdomId: undefined,
          activeLanguageId: undefined,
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

export interface UseAtlasRouterOptions {
  preloadTabView: (tab: CanonicalNavTab | string) => void;
  ed?: NamespaceLookupFn;
  rep?: NamespaceLookupFn;
}

export function useAtlasRouter({ preloadTabView, ed, rep }: UseAtlasRouterOptions) {
  const initialRoute = useMemo(() => parseAtlasHash(), []);

  const [state, setState] = useState<AtlasRouteState>(() =>
    applyParsedRouteToState(DEFAULT_ROUTE_STATE, initialRoute, { mode: 'url' })
  );

  const [navHistory, setNavHistory] = useState<AtlasRouteState[]>([]);
  const shouldPushHistoryRef = useRef<boolean>(false);
  const stateRef = useRef<AtlasRouteState>(state);
  stateRef.current = state;

  const patchState = useCallback((patch: Partial<AtlasRouteState> | ((prev: AtlasRouteState) => AtlasRouteState)) => {
    setState((prev) => {
      if (typeof patch === 'function') {
        return patch(prev);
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
      return changed ? { ...prev, ...patch } : prev;
    });
  }, []);

  // Synchronize active route state with browser URL hash & history
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const currentHash = window.location.hash.replace(/^#\/?/, '').trim();
    const targetHash = serializeAtlasRoute({
      ...state,
      archivalTab: state.activeArchivalTab,
      currentWindowHash: currentHash,
    });
    if (targetHash === null) {
      shouldPushHistoryRef.current = false;
      return;
    }

    const basePath = resolveAppBasePath();
    const pathname = window.location.pathname || '/';
    const needsPathReset = pathname !== basePath && pathname !== `${basePath}index.html`;
    if (currentHash !== targetHash || needsPathReset) {
      const nextUrl = needsPathReset ? `${basePath}#${targetHash}` : `#${targetHash}`;
      try {
        if (shouldPushHistoryRef.current && !needsPathReset) {
          window.history.pushState(null, '', nextUrl);
        } else {
          window.history.replaceState(null, '', nextUrl);
        }
      } catch {
        // Ignore history restrictions in sandboxed/opaque-origin iframes
      }
    }
    shouldPushHistoryRef.current = false;
  }, [state]);

  // Listen to browser hash & popstate navigation (Back/Forward buttons & external hash links)
  useEffect(() => {
    const handleUrlNavigation = () => {
      shouldPushHistoryRef.current = false;
      const parsed = parseAtlasHash();
      preloadTabView(parsed.tab);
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
