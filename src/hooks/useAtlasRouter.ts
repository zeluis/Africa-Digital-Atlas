import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import type { CanonicalNavTab } from '../components/NavigationDrawer';
import type { MapDisplayMode } from '../components/AfricaMap';
import type { SlaveTradeSubTab } from '../views/SlaveTradeView';
import type { CountryTabType } from '../views/CountryView';
import type { ThematicPillarId } from '../services/wikipediaService';
import type { OverviewPerspective } from '../views/OverviewView';
import type { AfricanRegion } from '../data/types';
import { getPageInfo } from '../utils/navigationTitles';
import { resolveAppBasePath } from '../utils/assetPath';
import { parseAtlasHash, serializeAtlasRoute } from '../utils/urlRouting';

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

function resetViewportScroll(): void {
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

export interface UseAtlasRouterOptions {
  preloadTabView: (tab: CanonicalNavTab | string) => void;
}

export function useAtlasRouter({ preloadTabView }: UseAtlasRouterOptions) {
  const initialRoute = useMemo(() => parseAtlasHash(), []);

  const [state, setState] = useState<AtlasRouteState>(() => ({
    currentTab: initialRoute.tab || 'overview',
    selectedEntityId: initialRoute.entityId || 'NGA',
    overviewPerspective: initialRoute.overviewPerspective || 'mosaic',
    countryActiveTab: initialRoute.countryTab || 'overview',
    activePillar: initialRoute.pillarId || 'geography',
    activeRegion: initialRoute.region,
    regionalSection: initialRoute.regionalSection,
    regionalMode: initialRoute.regionalMode,
    selectedIndicatorForAnalytics: initialRoute.indicator || 'NY.GDP.MKTP.CD',
    activeAnalyticsTab: initialRoute.analyticsTab || 'rankings',
    analyticsCorrX: initialRoute.corrX || 'NY.GDP.PCAP.CD',
    analyticsCorrY: initialRoute.corrY || 'SP.DYN.LE00.IN',
    activeMapMetric: initialRoute.tab === 'map' ? initialRoute.indicator : undefined,
    activeMapRegion: initialRoute.tab === 'map' ? initialRoute.mapRegion : undefined,
    activeMapMode: initialRoute.tab === 'map' ? initialRoute.mapMode : undefined,
    activeMapCartographySource: initialRoute.tab === 'map' ? initialRoute.mapCartographySource : undefined,
    activeMapBlocId: initialRoute.tab === 'map' ? initialRoute.mapBlocId : undefined,
    activeMapYear: initialRoute.tab === 'map' ? initialRoute.mapYear : undefined,
    activeMapCorrX: initialRoute.tab === 'map' ? initialRoute.corrX : undefined,
    activeMapCorrY: initialRoute.tab === 'map' ? initialRoute.corrY : undefined,
    activeMapFocusCountryId:
      initialRoute.tab === 'map' && initialRoute.mapFocusCountry ? initialRoute.entityId : undefined,
    activeMapAdmin1Name: initialRoute.tab === 'map' ? initialRoute.mapAdmin1 : undefined,
    activeMapCriticalMinerals: Boolean(initialRoute.tab === 'map' && initialRoute.showCriticalMinerals),
    activeMapAkpCategory: initialRoute.tab === 'map' ? initialRoute.akpCategory : undefined,
    activeIconographyPlateId: initialRoute.plateId,
    activeArchivalPlateId: initialRoute.plateId,
    activeArchivalKingdomId: initialRoute.kingdomId,
    activeArchivalToponym: initialRoute.tab === 'archival-cartography' ? initialRoute.toponymQuery : undefined,
    activeArchivalTab: initialRoute.archivalTab,
    activeLanguageId: initialRoute.langId,
    activeIconographySearchQuery: initialRoute.searchQuery,
    compareInitialCountries: initialRoute.compareCountries,
    selectedHeritageSiteId: initialRoute.siteId,
    slaveTradeSubTab: initialRoute.slaveTradeSubTab || (initialRoute.portId ? 'ports' : 'overview'),
    activeSlaveTradePortId: initialRoute.portId,
    activeEthnicGroupId: initialRoute.ethnicGroupId,
    activeBlocId: initialRoute.blocId,
  }));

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
        setState((prev) => {
          const isMap = parsed.tab === 'map';
          return {
            ...prev,
            currentTab: parsed.tab,
            selectedEntityId: parsed.entityId ?? prev.selectedEntityId,
            overviewPerspective:
              parsed.tab === 'overview' ? parsed.overviewPerspective || 'mosaic' : prev.overviewPerspective,
            countryActiveTab:
              parsed.tab === 'countries' ? parsed.countryTab || 'overview' : prev.countryActiveTab,
            activePillar: parsed.tab === 'pillars' ? parsed.pillarId || 'geography' : prev.activePillar,
            activeRegion: parsed.region ?? (parsed.tab === 'regions' ? undefined : prev.activeRegion),
            regionalSection:
              parsed.tab === 'regions' || parsed.tab.startsWith('region-')
                ? parsed.regionalSection
                : undefined,
            regionalMode: parsed.tab === 'regions' ? parsed.regionalMode : undefined,
            selectedIndicatorForAnalytics:
              parsed.indicator && !isMap ? parsed.indicator : prev.selectedIndicatorForAnalytics,
            activeAnalyticsTab:
              parsed.tab === 'analytics' ? parsed.analyticsTab || 'rankings' : prev.activeAnalyticsTab,
            analyticsCorrX:
              parsed.tab === 'analytics' && parsed.corrX ? parsed.corrX : prev.analyticsCorrX,
            analyticsCorrY:
              parsed.tab === 'analytics' && parsed.corrY ? parsed.corrY : prev.analyticsCorrY,
            activeMapMetric: parsed.indicator && isMap ? parsed.indicator : prev.activeMapMetric,
            activeMapRegion: isMap ? parsed.mapRegion || 'All' : prev.activeMapRegion,
            activeMapMode: isMap ? parsed.mapMode : undefined,
            activeMapCartographySource: isMap ? parsed.mapCartographySource : undefined,
            activeMapBlocId: isMap ? parsed.mapBlocId : undefined,
            activeMapYear: isMap ? parsed.mapYear : undefined,
            activeMapCorrX: isMap ? parsed.corrX : undefined,
            activeMapCorrY: isMap ? parsed.corrY : undefined,
            activeMapFocusCountryId: isMap && parsed.mapFocusCountry ? parsed.entityId : undefined,
            activeMapAdmin1Name: isMap ? parsed.mapAdmin1 : undefined,
            activeMapCriticalMinerals: isMap ? Boolean(parsed.showCriticalMinerals) : false,
            activeMapAkpCategory: isMap ? parsed.akpCategory : undefined,
            activeIconographyPlateId: parsed.plateId !== undefined ? parsed.plateId : prev.activeIconographyPlateId,
            activeArchivalPlateId: parsed.plateId !== undefined ? parsed.plateId : prev.activeArchivalPlateId,
            activeArchivalKingdomId: parsed.kingdomId !== undefined ? parsed.kingdomId : prev.activeArchivalKingdomId,
            activeArchivalTab: parsed.tab === 'archival-cartography' ? parsed.archivalTab : undefined,
            activeArchivalToponym: parsed.tab === 'archival-cartography' ? parsed.toponymQuery : undefined,
            activeLanguageId: parsed.langId !== undefined ? parsed.langId : prev.activeLanguageId,
            activeIconographySearchQuery:
              parsed.searchQuery !== undefined ? parsed.searchQuery : prev.activeIconographySearchQuery,
            selectedHeritageSiteId: parsed.siteId !== undefined ? parsed.siteId : prev.selectedHeritageSiteId,
            compareInitialCountries: parsed.compareCountries ?? prev.compareInitialCountries,
            slaveTradeSubTab:
              parsed.tab === 'slave-trade'
                ? parsed.slaveTradeSubTab || (parsed.portId ? 'ports' : 'overview')
                : prev.slaveTradeSubTab,
            activeSlaveTradePortId: parsed.tab === 'slave-trade' ? parsed.portId : undefined,
            activeEthnicGroupId: parsed.tab === 'ethnic-tree' ? parsed.ethnicGroupId : undefined,
            activeBlocId: parsed.tab === 'blocs' ? parsed.blocId : undefined,
          };
        });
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
        setState((prev) => {
          const isMap = targetTab === 'map';
          const isRegional = targetTab === 'regions' || targetTab.startsWith('region-');
          const hasQuery = Boolean(queryString);
          const hasIndParam = hasQuery && /(?:^|&)(?:ind|indicator)=/.test(queryString);

          return {
            ...prev,
            currentTab: !isNoOp ? targetTab : prev.currentTab,
            selectedEntityId: !isNoOp && routeEntityOverride ? routeEntityOverride : prev.selectedEntityId,
            activeRegion: !isNoOp
              ? routeRegionOverride ?? (targetTab === 'regions' ? undefined : prev.activeRegion)
              : prev.activeRegion,
            overviewPerspective:
              targetTab === 'overview' ? parsed.overviewPerspective || 'mosaic' : prev.overviewPerspective,
            countryActiveTab: targetTab === 'countries' ? parsed.countryTab || 'overview' : prev.countryActiveTab,
            activePillar:
              targetTab === 'pillars' && hasQuery ? parsed.pillarId || 'geography' : prev.activePillar,
            regionalSection: isRegional
              ? hasQuery
                ? parsed.regionalSection
                : prev.regionalSection
              : undefined,
            regionalMode: targetTab === 'regions' && hasQuery ? parsed.regionalMode : undefined,
            selectedIndicatorForAnalytics:
              targetTab === 'analytics' && hasIndParam && parsed.indicator
                ? parsed.indicator
                : prev.selectedIndicatorForAnalytics,
            activeAnalyticsTab:
              targetTab === 'analytics' && hasQuery
                ? parsed.analyticsTab || prev.activeAnalyticsTab
                : prev.activeAnalyticsTab,
            analyticsCorrX:
              targetTab === 'analytics' && hasQuery && parsed.corrX ? parsed.corrX : prev.analyticsCorrX,
            analyticsCorrY:
              targetTab === 'analytics' && hasQuery && parsed.corrY ? parsed.corrY : prev.analyticsCorrY,
            activeIconographyPlateId:
              targetTab === 'iconography'
                ? hasQuery
                  ? parsed.plateId
                  : prev.activeIconographyPlateId
                : undefined,
            activeIconographySearchQuery:
              targetTab === 'iconography'
                ? hasQuery
                  ? parsed.searchQuery
                  : prev.activeIconographySearchQuery
                : undefined,
            activeArchivalPlateId: targetTab === 'archival-cartography' && hasQuery ? parsed.plateId : undefined,
            activeArchivalKingdomId:
              targetTab === 'archival-cartography' && hasQuery ? parsed.kingdomId : undefined,
            activeArchivalToponym:
              targetTab === 'archival-cartography' && hasQuery ? parsed.toponymQuery : undefined,
            activeArchivalTab:
              targetTab === 'archival-cartography' ? (hasQuery ? parsed.archivalTab : 'curtain') : undefined,
            activeLanguageId:
              targetTab === 'languages' ? (hasQuery ? parsed.langId : prev.activeLanguageId) : undefined,
            selectedHeritageSiteId:
              hasQuery && parsed.siteId !== undefined ? parsed.siteId : prev.selectedHeritageSiteId,
            compareInitialCountries:
              targetTab === 'compare' && hasQuery && parsed.compareCountries
                ? parsed.compareCountries
                : prev.compareInitialCountries,
            slaveTradeSubTab:
              targetTab === 'slave-trade'
                ? hasQuery
                  ? parsed.slaveTradeSubTab || (parsed.portId ? 'ports' : 'overview')
                  : 'overview'
                : prev.slaveTradeSubTab,
            activeSlaveTradePortId: targetTab === 'slave-trade' && hasQuery ? parsed.portId : undefined,
            activeEthnicGroupId: targetTab === 'ethnic-tree' && hasQuery ? parsed.ethnicGroupId : undefined,
            activeBlocId: targetTab === 'blocs' && hasQuery ? parsed.blocId : undefined,
            activeMapMode: isMap && hasQuery ? parsed.mapMode : undefined,
            activeMapCartographySource: isMap && hasQuery ? parsed.mapCartographySource : undefined,
            activeMapBlocId: isMap && hasQuery ? parsed.mapBlocId : undefined,
            activeMapYear: isMap && hasQuery ? parsed.mapYear : undefined,
            activeMapCorrX: isMap && hasQuery ? parsed.corrX : undefined,
            activeMapCorrY: isMap && hasQuery ? parsed.corrY : undefined,
            activeMapFocusCountryId:
              isMap && hasQuery && parsed.mapFocusCountry ? parsed.entityId : undefined,
            activeMapAdmin1Name: isMap && hasQuery ? parsed.mapAdmin1 : undefined,
            activeMapCriticalMinerals: isMap && hasQuery ? Boolean(parsed.showCriticalMinerals) : false,
            activeMapAkpCategory: isMap && hasQuery ? parsed.akpCategory : undefined,
            activeMapMetric: isMap && hasQuery && parsed.indicator ? parsed.indicator : prev.activeMapMetric,
            activeMapRegion: isMap && hasQuery && parsed.mapRegion ? parsed.mapRegion : prev.activeMapRegion,
          };
        });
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
  const previousPageTitle = useMemo(
    () =>
      previousHistoryItem
        ? getPageInfo(
            previousHistoryItem.currentTab,
            previousHistoryItem.selectedEntityId,
            previousHistoryItem.activeRegion
          ).shortTitle
        : state.currentTab !== 'overview'
          ? 'Overview'
          : undefined,
    [previousHistoryItem, state.currentTab]
  );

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
    previousPageTitle,
    isRegionalTab,
    pageInfo,
  };
}

export default useAtlasRouter;
