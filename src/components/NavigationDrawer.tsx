import React, { useEffect, useState } from 'react';
import { useTranslation } from '../i18n/LanguageContext';
import { m, AnimatePresence } from 'motion/react';
import { resolveDocsPath } from '../utils/assetPath';
import { readStorageString, writeStorageString, removeStorageKey } from '../utils/storageCache';
import {
  Compass,
  BarChart3,
  BookOpen,
  Anchor,
  Landmark,
  Sparkles,
  FileText,
  ExternalLink,
  X,
  Palette,
  Award,
  Quote,
  Truck,
  Database,
} from 'lucide-react';
import { UN_REGIONAL_SILHOUETTES, useRegionalSilhouettesLoaded } from '../data/svgGeographySystem';
import { AfricanRegion } from '../data/types';
import { getRegionTonalPalette } from '../data/unGeoschemeColors';
import { getCategorizedReports, getAllReports, isReportOrPaperTab } from '../data/reportsDataLoader';
import { DynamicIcon } from './DynamicIcon';
import { AfricaUnLogo } from './AfricaUnLogo';
import { triggerHaptic } from '../utils/mobileHaptics';
import { usePrefersReducedMotion } from '../utils/motion';
import { useDialogIsolation } from './common/AtlasDialog';
import { PWAInstallButton } from './PWAInstallButton';
import {
  ACTIVE_SUBMENU_STORAGE_KEY,
  CULTURE_SUB_ITEMS,
  EXPLORE_SUB_ITEMS,
  HISTORICAL_LEGACIES_SUB_ITEMS,
  MD3_STANDARD_EASE,
  REGION_ICON_COLORS,
  REGION_ID_TO_NAME,
  buildAnalyticsSubItems,
  getActiveSubmenuFromTab,
  type CanonicalNavTab,
  type MainNavId,
  type RegionNavId,
  type SecondaryNavId,
  type SubmenuKey,
} from './navigation/navigationDrawerConfig';
import { NavigationAccordionSection } from './navigation/NavigationAccordionSection';
import { SavedWorkspaceSection } from './navigation/SavedWorkspaceSection';

export type { MainNavId, RegionNavId, SecondaryNavId, CanonicalNavTab, SubmenuKey };

interface NavigationDrawerProps {
  currentTab: CanonicalNavTab;
  activeRegion?: AfricanRegion;
  onSelectTab: (tab: CanonicalNavTab) => void;
  isDesktopOpen: boolean;
  onToggleDesktop?: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenOnboarding?: () => void;
  onOpenColophon?: () => void;
  onOpenCitationModal?: () => void;
  onOpenWorkingPapers?: () => void;
  onOpenMethodologyAudit?: () => void;
  onOpenAfcftaSimulator?: () => void;
  isIconographyIngestion?: boolean;
  onPreloadTab?: (tab: CanonicalNavTab) => void;
}

interface NavItemDef {
  id: CanonicalNavTab;
  labelKey: string;
  defaultLabel: string;
  renderIcon: (isActive: boolean) => React.ReactNode;
}

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  currentTab,
  activeRegion,
  onSelectTab,
  isDesktopOpen,
  onToggleDesktop,
  isMobileOpen,
  onCloseMobile,
  onOpenOnboarding,
  onOpenColophon,
  onOpenCitationModal,
  onOpenWorkingPapers,
  onOpenMethodologyAudit,
  onOpenAfcftaSimulator,
  isIconographyIngestion,
  onPreloadTab
}) => {
  const { t, isRTL } = useTranslation();
  const prefersReducedMotion = usePrefersReducedMotion();
  useRegionalSilhouettesLoaded();

  // Determine if current page triggers auto-collapse rail mode on desktop
  const isAutoCollapsePage = 
    currentTab === 'ethnic-tree' || 
    currentTab === 'map' || 
    currentTab === 'archival-cartography' || 
    currentTab === 'heritage' || 
    currentTab === 'slave-trade' ||
    (typeof currentTab === 'string' && currentTab.startsWith('slave-trade')) ||
    currentTab === 'molecular-legacies' ||
    (typeof currentTab === 'string' && currentTab.startsWith('molecular-legacies')) ||
    currentTab === 'african-development-foundations' ||
    (typeof currentTab === 'string' && currentTab.startsWith('african-development-foundations')) ||
    (typeof currentTab === 'string' && isReportOrPaperTab(currentTab)) ||
    currentTab === 'iconography';
  const [isDrawerHovered, setIsDrawerHovered] = useState(false);

  // Active group detections
  const isExploreGroupActive = currentTab === 'explore' || currentTab === 'pillars' || currentTab === 'blocs';
  const isHistoricalLegaciesGroupActive = 
    currentTab === 'slave-trade' || 
    currentTab === 'molecular-legacies' || 
    currentTab === 'african-development-foundations' || 
    currentTab === 'ethnic-tree' ||
    currentTab === 'iconography' ||
    currentTab === 'archival-cartography';
  const isReportsGroupActive = 
    currentTab === 'research-directory' || 
    (typeof currentTab === 'string' && isReportOrPaperTab(currentTab));
  const isCultureGroupActive = currentTab === 'heritage' || currentTab === 'languages';
  const isAnalyticsGroupActive = currentTab === 'analytics' || currentTab === 'regions' || currentTab === 'compare' || currentTab === 'map';

  // Strictly single open submenu at any time
  const [openSubmenu, setOpenSubmenu] = useState<SubmenuKey | null>(() => {
    const tabSubmenu = getActiveSubmenuFromTab(currentTab);
    if (tabSubmenu) return tabSubmenu;
    const stored = readStorageString(ACTIVE_SUBMENU_STORAGE_KEY) as SubmenuKey | undefined;
    if (stored && ['explore', 'history', 'reports', 'culture', 'regions', 'analytics'].includes(stored)) {
      return stored === 'regions' ? 'culture' : stored;
    }
    return 'history'; // default single open submenu
  });

  // Automatically keep parent accordion in sync with current selected tab
  useEffect(() => {
    const activeSubmenu = getActiveSubmenuFromTab(currentTab);
    if (activeSubmenu) {
      setOpenSubmenu(activeSubmenu);
      writeStorageString(ACTIVE_SUBMENU_STORAGE_KEY, activeSubmenu);
    }
  }, [currentTab]);

  const openSubmenuExclusively = (menuKey: SubmenuKey) => {
    setOpenSubmenu(menuKey);
    writeStorageString(ACTIVE_SUBMENU_STORAGE_KEY, menuKey);
  };

  const toggleSubmenuExclusively = (menuKey: SubmenuKey) => {
    setOpenSubmenu(prev => {
      const next = prev === menuKey ? null : menuKey;
      if (next) {
        writeStorageString(ACTIVE_SUBMENU_STORAGE_KEY, next);
      } else {
        removeStorageKey(ACTIVE_SUBMENU_STORAGE_KEY);
      }
      return next;
    });
  };

  const isExploreExpanded = openSubmenu === 'explore';
  const isHistoricalLegaciesExpanded = openSubmenu === 'history';
  const isReportsExpanded = openSubmenu === 'reports';
  const isCultureExpanded = openSubmenu === 'culture' || openSubmenu === 'regions';
  const isAnalyticsExpanded = openSubmenu === 'analytics';

  // Helper to render Region SVG Silhouettes with UN Geoscheme brand colors (in vein of AfricaUnLogo)
  const renderRegionSilhouetteIcon = (regionId: RegionNavId, isActive: boolean) => {
    const regionName = REGION_ID_TO_NAME[regionId];
    const sil = UN_REGIONAL_SILHOUETTES[regionName];
    const tonal = getRegionTonalPalette(regionName);
    const colorConfig = REGION_ICON_COLORS[regionName] || { fill: tonal.warmAccent, stroke: tonal.warmAccent };

    if (isActive) {
      return (
        <div
          data-region={regionName}
          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 shadow-sm region-active-box"
        >
          {sil ? (
            <svg
              viewBox={sil.viewBox}
              className="w-5 h-5 shrink-0 transition-transform duration-300 ease-out select-none scale-105 drop-shadow-xs"
              fill={colorConfig.fill}
              stroke={colorConfig.stroke}
              strokeWidth={1.8}
              strokeLinejoin="round"
              strokeLinecap="round"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path d={sil.primaryPath} />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 shrink-0 select-none"
              fill={colorConfig.fill}
              stroke={colorConfig.stroke}
              strokeWidth={1.8}
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="6" />
            </svg>
          )}
        </div>
      );
    }

    // Inactive state: icon stands completely by itself (no container box or background) with smooth scale on hover
    return (
      <div className="w-8 h-8 flex items-center justify-center shrink-0">
        {sil ? (
          <svg
            viewBox={sil.viewBox}
            className="w-5.5 h-5.5 shrink-0 transition-transform duration-200 ease-out select-none group-hover:scale-115"
            fill={colorConfig.fill}
            fillOpacity={0.85}
            stroke={colorConfig.stroke}
            strokeWidth={1.5}
            strokeLinejoin="round"
            strokeLinecap="round"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path d={sil.primaryPath} />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 shrink-0 select-none"
            fill={colorConfig.fill}
            fillOpacity={0.75}
            stroke={colorConfig.stroke}
            strokeWidth={1.5}
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="5" />
          </svg>
        )}
      </div>
    );
  };

  const exploreSubItems = EXPLORE_SUB_ITEMS;
  const historicalLegaciesSubItems = HISTORICAL_LEGACIES_SUB_ITEMS;
  const cultureSubItems = CULTURE_SUB_ITEMS;
  const analyticsSubItems = buildAnalyticsSubItems(
    t('nav.compare', 'Compare'),
    BarChart3,
    Truck,
    onOpenAfcftaSimulator
  );

  // Dynamic submenu categorized items for Reports & Working Papers (from static + drop-in markdown + custom)
  const [publicationsVersion, setPublicationsVersion] = useState(0);
  useEffect(() => {
    const handleUpdate = () => setPublicationsVersion(v => v + 1);
    window.addEventListener('afriata-publications-updated', handleUpdate);
    return () => window.removeEventListener('afriata-publications-updated', handleUpdate);
  }, []);

  const reportsSubGroups = React.useMemo(() => getCategorizedReports(), [publicationsVersion]);
  const totalReportsCount = React.useMemo(() => Object.keys(getAllReports()).length, [publicationsVersion]);

  // Section 2: Regions - Using Regional SVG Silhouettes
  const regionNavItems: NavItemDef[] = [
    {
      id: 'region-northern',
      labelKey: 'nav.northern_africa',
      defaultLabel: 'Northern Africa',
      renderIcon: (isActive) => renderRegionSilhouetteIcon('region-northern', isActive)
    },
    {
      id: 'region-western',
      labelKey: 'nav.western_africa',
      defaultLabel: 'Western Africa',
      renderIcon: (isActive) => renderRegionSilhouetteIcon('region-western', isActive)
    },
    {
      id: 'region-central',
      labelKey: 'nav.central_africa',
      defaultLabel: 'Central Africa',
      renderIcon: (isActive) => renderRegionSilhouetteIcon('region-central', isActive)
    },
    {
      id: 'region-eastern',
      labelKey: 'nav.eastern_africa',
      defaultLabel: 'Eastern Africa',
      renderIcon: (isActive) => renderRegionSilhouetteIcon('region-eastern', isActive)
    },
    {
      id: 'region-southern',
      labelKey: 'nav.southern_africa',
      defaultLabel: 'Southern Africa',
      renderIcon: (isActive) => renderRegionSilhouetteIcon('region-southern', isActive)
    }
  ];

  const mobileDrawerRef = React.useRef<HTMLDivElement | null>(null);
  const mobileCloseBtnRef = React.useRef<HTMLButtonElement | null>(null);

  useDialogIsolation({
    isOpen: isMobileOpen,
    onClose: onCloseMobile,
    panelRef: mobileDrawerRef,
    initialFocusRef: mobileCloseBtnRef,
  });

  // Lock background page scroll when mobile navigation drawer is open
  useEffect(() => {
    if (!isMobileOpen || typeof document === 'undefined') return;
    const root = document.documentElement;
    const hadScrollLock = root.hasAttribute('data-scroll-lock');
    root.setAttribute('data-scroll-lock', 'true');
    return () => {
      if (!hadScrollLock) {
        root.removeAttribute('data-scroll-lock');
      }
    };
  }, [isMobileOpen]);

  const navContent = (isMobile: boolean = false) => {
    const isDesktopCollapsed = !isMobile && isAutoCollapsePage && !isDrawerHovered;

    return (
      <div className="flex flex-col h-full justify-between pb-6">
        <div className="space-y-6">
          {/* Optional Desktop Drawer Header with tucked collapse button */}
          {!isMobile && onToggleDesktop && (
            <div className={`flex items-center justify-between pb-2 mb-1 border-b border-zinc-100 dark:border-zinc-800/80 ${
              isDesktopCollapsed ? 'px-1 justify-center' : 'px-3'
            }`}>
              {!isDesktopCollapsed && (
                <span className="text-2xs font-mono font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                  {t('nav.navigation', 'Navigation')}
                </span>
              )}
              <button
                onClick={onToggleDesktop}
                className="p-1.5 rounded-lg border border-transparent hover:border-zinc-200 dark:hover:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                title="Collapse Navigation Drawer (⌘B)"
                aria-label="Collapse Navigation Drawer"
              >
                <DynamicIcon icon="codicon:layout-sidebar-left-dock" className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Section 1: AFRICA */}
          <div>
            {isDesktopCollapsed ? (
              <div className="my-2 mx-auto w-6 h-px bg-zinc-200 dark:bg-zinc-800" />
            ) : (
              <div className="px-4 mb-2">
                <p className="text-2xs font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {t('nav.africa', 'AFRICA')}
                </p>
              </div>
            )}

            <div className="space-y-1">
              {/* 1. Overview (Single Link, untouched) */}
              <button
                onClick={() => {
                  onSelectTab('overview');
                  if (isMobile) onCloseMobile();
                }}
                onPointerEnter={() => onPreloadTab?.('overview')}
                onFocus={() => onPreloadTab?.('overview')}
                aria-label={t('nav.overview', 'Overview')}
                title={t('nav.overview', 'Overview')}
                className={`relative w-full flex items-center ${
                  isDesktopCollapsed ? 'justify-center p-2.5' : 'justify-between py-2.5 px-3.5 text-sm'
                } text-start rounded-2xl transition-all cursor-pointer group ${
                  currentTab === 'overview'
                    ? 'bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-500/25 shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <div className={`flex items-center ${isDesktopCollapsed ? 'justify-center' : 'gap-3'}`}>
                  <AfricaUnLogo
                    variant="warm-tonal"
                    fillOpacity={0.6}
                    interactive={false}
                    className={`w-5 h-5 shrink-0 transition-colors ${
                      currentTab === 'overview'
                        ? 'text-emerald-500 stroke-emerald-500'
                        : 'text-zinc-500 group-hover:text-zinc-300 stroke-zinc-500 group-hover:stroke-zinc-300'
                    }`}
                    strokeColor="currentColor"
                    strokeWidth={1.8}
                  />
                  {!isDesktopCollapsed && <span>{t('nav.overview', 'Overview')}</span>}
                </div>
                {!isDesktopCollapsed && currentTab === 'overview' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                )}
              </button>

              <NavigationAccordionSection
                menuKey="explore"
                label={t('nav.explore', 'Explore')}
                icon={Compass}
                accent="blue"
                badgeCount={exploreSubItems.length}
                isGroupActive={isExploreGroupActive}
                isExpanded={isExploreExpanded}
                isDesktopCollapsed={isDesktopCollapsed}
                isMobile={isMobile}
                currentTab={currentTab}
                firstTargetTab={exploreSubItems[0].id as CanonicalNavTab}
                items={exploreSubItems}
                onOpenExclusively={openSubmenuExclusively}
                onToggleExclusively={toggleSubmenuExclusively}
                onSelectTab={onSelectTab}
                onCloseMobile={onCloseMobile}
                onPreloadTab={onPreloadTab}
              />

              <NavigationAccordionSection
                menuKey="history"
                label={t('nav.history', 'History')}
                icon={Anchor}
                accent="amber"
                badgeCount={historicalLegaciesSubItems.length}
                isGroupActive={isHistoricalLegaciesGroupActive}
                isExpanded={isHistoricalLegaciesExpanded}
                isDesktopCollapsed={isDesktopCollapsed}
                isMobile={isMobile}
                currentTab={currentTab}
                firstTargetTab={historicalLegaciesSubItems[0].id as CanonicalNavTab}
                items={historicalLegaciesSubItems}
                onOpenExclusively={openSubmenuExclusively}
                onToggleExclusively={toggleSubmenuExclusively}
                onSelectTab={onSelectTab}
                onCloseMobile={onCloseMobile}
                onPreloadTab={onPreloadTab}
                formatItemLabel={(sub) => t(`report.title.${sub.id}`, sub.label)}
              />

              <NavigationAccordionSection
                menuKey="reports"
                label={t('nav.reports', 'Reports')}
                icon="lucide:book-open-text"
                accent="indigo"
                badgeCount={totalReportsCount}
                isGroupActive={isReportsGroupActive}
                isExpanded={isReportsExpanded}
                isDesktopCollapsed={isDesktopCollapsed}
                isMobile={isMobile}
                currentTab={currentTab}
                firstTargetTab={(reportsSubGroups[0]?.items[0]?.id || 'research-directory') as CanonicalNavTab}
                groups={reportsSubGroups}
                onOpenExclusively={openSubmenuExclusively}
                onToggleExclusively={toggleSubmenuExclusively}
                onSelectTab={onSelectTab}
                onCloseMobile={onCloseMobile}
                onPreloadTab={onPreloadTab}
                formatItemLabel={(sub) => t(`report.title.${sub.id}`, sub.label)}
                useCompactItemLayout={true}
              />

              <NavigationAccordionSection
                menuKey="culture"
                label={t('nav.culture', 'Culture')}
                icon={Landmark}
                accent="purple"
                badgeCount={cultureSubItems.length}
                isGroupActive={isCultureGroupActive}
                isExpanded={isCultureExpanded}
                isDesktopCollapsed={isDesktopCollapsed}
                isMobile={isMobile}
                currentTab={currentTab}
                firstTargetTab={cultureSubItems[0].id as CanonicalNavTab}
                items={cultureSubItems}
                onOpenExclusively={openSubmenuExclusively}
                onToggleExclusively={toggleSubmenuExclusively}
                onSelectTab={onSelectTab}
                onCloseMobile={onCloseMobile}
                onPreloadTab={onPreloadTab}
              />

              <NavigationAccordionSection
                menuKey="analytics"
                label={t('nav.analytics', 'Analytics')}
                icon="glyphs-poly:analytics"
                accent="emerald"
                badgeCount={analyticsSubItems.length}
                isGroupActive={isAnalyticsGroupActive}
                isExpanded={isAnalyticsExpanded}
                isDesktopCollapsed={isDesktopCollapsed}
                isMobile={isMobile}
                currentTab={currentTab}
                firstTargetTab={analyticsSubItems[0].id as CanonicalNavTab}
                items={analyticsSubItems}
                onOpenExclusively={openSubmenuExclusively}
                onToggleExclusively={toggleSubmenuExclusively}
                onSelectTab={onSelectTab}
                onCloseMobile={onCloseMobile}
                onPreloadTab={onPreloadTab}
              />
            </div>
          </div>

          {/* Section 2: REGIONS (UN GEOSCHEME) */}
          <div>
            {isDesktopCollapsed ? (
              <div className="my-2 mx-auto w-6 h-px bg-zinc-200 dark:bg-zinc-800" />
            ) : (
              <div className="px-4 mb-2">
                <p className="text-2xs font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {t('nav.regions_section', 'REGIONS (UN GEOSCHEME)')}
                </p>
              </div>
            )}
            <div className="space-y-1">
              {regionNavItems.map(item => {
                const isRegionTab = item.id.startsWith('region-');
                const regionName = isRegionTab ? REGION_ID_TO_NAME[item.id as RegionNavId] : undefined;
                const regionTonal = regionName ? getRegionTonalPalette(regionName) : undefined;
                const isRegionalTab = currentTab === 'regions' || currentTab.startsWith('region-');
                const isMatchingActiveRegion = Boolean(activeRegion && regionName && regionName === activeRegion);
                const isActive = currentTab === item.id || (isRegionalTab && isMatchingActiveRegion);

                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onSelectTab(item.id);
                      if (isMobile) onCloseMobile();
                    }}
                    onPointerEnter={() => onPreloadTab?.(item.id)}
                    onFocus={() => onPreloadTab?.(item.id)}
                    aria-label={item.defaultLabel}
                    title={item.defaultLabel}
                    className={`relative w-full flex items-center ${
                      isDesktopCollapsed ? 'justify-center p-1.5' : 'justify-between py-2 px-3 text-sm'
                    } text-start rounded-2xl transition-all cursor-pointer group ${
                      isActive
                        ? `font-bold shadow-xs border ${regionTonal?.badge.bg || 'bg-zinc-100 dark:bg-zinc-800'} ${regionTonal?.badge.border || 'border-zinc-300 dark:border-zinc-700'} ${regionTonal?.badge.text || 'text-zinc-900 dark:text-zinc-100'}`
                        : 'text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] hover:text-zinc-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    <div className={`flex items-center ${isDesktopCollapsed ? 'justify-center' : 'gap-3'}`}>
                      {item.renderIcon(isActive)}
                      {!isDesktopCollapsed && <span className="truncate">{item.defaultLabel}</span>}
                    </div>
                    {!isDesktopCollapsed && isActive && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${regionTonal?.badge.dot || 'bg-emerald-500'}`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3: Saved Workspace */}
          {!isDesktopCollapsed && (
            <SavedWorkspaceSection
              onSelectTab={onSelectTab}
              isMobile={isMobile}
              onCloseMobile={onCloseMobile}
            />
          )}
        </div>

        {/* Auxiliary Pipeline Quick Links */}
        <div className={`pt-4 border-t border-zinc-200 dark:border-zinc-800/80 space-y-1 ${isDesktopCollapsed ? 'px-0' : 'px-1'}`}>
          <button
            onClick={() => {
              onSelectTab('provenance');
              if (isMobile) onCloseMobile();
            }}
            onPointerEnter={() => onPreloadTab?.('provenance')}
            onFocus={() => onPreloadTab?.('provenance')}
            aria-label={t('nav.provenance', 'Pipeline')}
            title={t('nav.provenance', 'Pipeline')}
            className={`relative w-full flex items-center ${
              isDesktopCollapsed ? 'justify-center p-2' : 'justify-between py-2 px-3 text-xs'
            } text-start rounded-xl transition-all cursor-pointer ${
              currentTab === 'provenance'
                ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/25 text-emerald-800 dark:text-emerald-300 font-bold'
                : 'text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-white/[0.04] hover:text-emerald-900 dark:hover:text-emerald-200'
            }`}
          >
            <div className={`flex items-center ${isDesktopCollapsed ? 'justify-center' : 'gap-2.5'}`}>
              <Database className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              {!isDesktopCollapsed && <span>{t('nav.provenance', 'Pipeline')}</span>}
            </div>
            {!isDesktopCollapsed && currentTab === 'provenance' && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
            )}
          </button>

          {/* Institutional Policy Brief & Working Paper Series */}
          {onOpenWorkingPapers && (
            <button
              onClick={() => {
                if (isMobile) onCloseMobile();
                onOpenWorkingPapers();
              }}
              aria-label="Working Papers & Policy Briefs"
              title="Working Papers & Policy Briefs"
              className={`w-full flex items-center ${
                isDesktopCollapsed ? 'justify-center p-2' : 'justify-between py-2 px-3 text-xs'
              } text-start rounded-xl transition-all cursor-pointer text-amber-800 dark:text-amber-300 hover:bg-amber-500/10 dark:hover:bg-amber-500/15 mt-1`}
            >
              <div className={`flex items-center ${isDesktopCollapsed ? 'justify-center' : 'gap-2.5'}`}>
                <FileText className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                {!isDesktopCollapsed && <span>{t('nav.working_papers', 'Working Papers')}</span>}
              </div>
              {!isDesktopCollapsed && (
                <span className="text-3xs font-mono uppercase bg-amber-500/20 px-1.5 py-0.5 rounded text-amber-800 dark:text-amber-300 font-semibold">
                  Series
                </span>
              )}
            </button>
          )}

          {/* Orientation & Onboarding Trigger */}
          {onOpenOnboarding && (
            <button
              onClick={() => {
                if (isMobile) onCloseMobile();
                onOpenOnboarding();
              }}
              aria-label={t('nav.orientation', 'Orientation & Heritage')}
              title={t('nav.orientation', 'Orientation & Heritage')}
              className={`w-full flex items-center ${
                isDesktopCollapsed ? 'justify-center p-2' : 'justify-between py-2 px-3 text-xs'
              } text-start rounded-xl transition-all cursor-pointer text-amber-800 dark:text-amber-300 hover:bg-amber-500/10 dark:hover:bg-amber-500/15 mt-1 font-medium`}
            >
              <div className={`flex items-center ${isDesktopCollapsed ? 'justify-center' : 'gap-2.5'}`}>
                <Sparkles className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                {!isDesktopCollapsed && <span>{t('nav.orientation', 'Orientation & Heritage')}</span>}
              </div>
              {!isDesktopCollapsed && (
                <span className="text-3xs font-mono uppercase bg-amber-500/20 px-1.5 py-0.5 rounded text-amber-900 dark:text-amber-200 font-semibold">
                  3-Step
                </span>
              )}
            </button>
          )}

          {/* Cartographic Colophon & Imprint */}
          {onOpenColophon && (
            <button
              onClick={() => {
                if (isMobile) onCloseMobile();
                onOpenColophon();
              }}
              aria-label="Cartographic Colophon & Imprint"
              title="Cartographic Colophon & Imprint"
              className={`w-full flex items-center ${
                isDesktopCollapsed ? 'justify-center p-2' : 'justify-between py-2 px-3 text-xs'
              } text-start rounded-xl transition-all cursor-pointer text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-900 mt-1`}
            >
              <div className={`flex items-center ${isDesktopCollapsed ? 'justify-center' : 'gap-2.5'}`}>
                <Award className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                {!isDesktopCollapsed && <span>{t('nav.colophon', 'Colophon & Imprint')}</span>}
              </div>
              {!isDesktopCollapsed && (
                <span className="text-3xs font-mono uppercase bg-stone-100 dark:bg-stone-800 px-1.5 py-0.5 rounded text-stone-700 dark:text-stone-300">
                  Legal
                </span>
              )}
            </button>
          )}

          {/* Cite Platform (DOI) */}
          {onOpenCitationModal && (
            <button
              onClick={() => {
                if (isMobile) onCloseMobile();
                onOpenCitationModal();
              }}
              aria-label="Cite this Research Platform (DOI: 10.6084/m9.figshare.34065711)"
              title="Cite this Research Platform (DOI: 10.6084/m9.figshare.34065711)"
              className={`w-full flex items-center ${
                isDesktopCollapsed ? 'justify-center p-2' : 'justify-between py-2 px-3 text-xs'
              } text-start rounded-xl transition-all cursor-pointer text-amber-800 dark:text-amber-300 hover:bg-amber-500/10 dark:hover:bg-amber-500/15 mt-1 font-medium`}
            >
              <div className={`flex items-center ${isDesktopCollapsed ? 'justify-center' : 'gap-2.5'}`}>
                <Quote className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                {!isDesktopCollapsed && <span>{t('nav.cite_observatory', 'Cite Observatory')}</span>}
              </div>
              {!isDesktopCollapsed && (
                <span className="text-3xs font-mono uppercase bg-amber-500/20 px-1.5 py-0.5 rounded text-amber-900 dark:text-amber-200 font-bold">
                  DOI
                </span>
              )}
            </button>
          )}

          {/* Style & Architecture (Renamed) */}
          <button
            onClick={() => {
              onSelectTab('style-guide' as CanonicalNavTab);
              if (isMobile) onCloseMobile();
            }}
            onPointerEnter={() => onPreloadTab?.('style-guide')}
            onFocus={() => onPreloadTab?.('style-guide')}
            aria-label={t('nav.styleGuide', 'Style & Architecture')}
            title={t('nav.styleGuide', 'Style & Architecture')}
            className={`w-full flex items-center ${
              isDesktopCollapsed ? 'justify-center p-2' : 'justify-between py-2 px-3 text-xs'
            } text-start rounded-xl transition-all cursor-pointer ${
              currentTab === 'style-guide'
                ? 'bg-amber-700 text-white font-bold shadow-sm'
                : 'text-stone-700 dark:text-stone-300 hover:bg-amber-500/10 dark:hover:bg-amber-500/15 hover:text-amber-900 dark:hover:text-amber-200'
            } mt-1`}
          >
            <div className={`flex items-center ${isDesktopCollapsed ? 'justify-center' : 'gap-2.5'}`}>
              <Palette className={`w-4 h-4 shrink-0 transition-colors ${currentTab === 'style-guide' ? 'text-white' : 'text-amber-700 dark:text-amber-300'}`} />
              {!isDesktopCollapsed && <span>{t('nav.styleGuide', 'Style & Architecture')}</span>}
            </div>
            {!isDesktopCollapsed && (
              <span className={`text-3xs font-mono uppercase px-1.5 py-0.5 rounded font-bold transition-colors ${
                currentTab === 'style-guide'
                  ? 'bg-amber-950/60 text-white'
                  : 'bg-amber-500/20 text-amber-900 dark:text-amber-200'
              }`}>
                Monograph
              </span>
            )}
          </button>

          {/* Documentation & Guides External Link */}
          <a
            href={resolveDocsPath('')}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('nav.docs', 'Documentation & Guides')}
            title={t('nav.docs', 'Documentation & Guides')}
            className={`w-full flex items-center ${
              isDesktopCollapsed ? 'justify-center p-2' : 'justify-between py-2 px-3 text-xs'
            } text-start rounded-xl transition-all cursor-pointer text-stone-700 dark:text-stone-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] hover:text-stone-900 dark:hover:text-stone-100 mt-1`}
          >
            <div className={`flex items-center ${isDesktopCollapsed ? 'justify-center' : 'gap-2.5'}`}>
              <BookOpen className="w-4 h-4 text-stone-700 dark:text-stone-300 shrink-0" />
              {!isDesktopCollapsed && <span>{t('nav.docs', 'Documentation & Guides')}</span>}
            </div>
            {!isDesktopCollapsed && <ExternalLink className="w-3.5 h-3.5 text-stone-400 opacity-60" />}
          </a>

          {!isDesktopCollapsed && (
            <div className="pt-4 mt-2 border-t border-zinc-100 dark:border-zinc-800/50 px-2 select-none space-y-1">
              <div className="text-3xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                <span className="font-bold text-zinc-800 dark:text-zinc-200 block mb-0.5 font-serif">
                  Afriata Cartographic Observatory
                </span>
                <span>Under the direction of ZéLuis F. Correia • CC-BY 4.0</span>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* 1. DESKTOP DRAWER */}
      <aside
        id="desktop-navigation-drawer"
        onMouseEnter={() => setIsDrawerHovered(true)}
        onMouseLeave={() => setIsDrawerHovered(false)}
        className={`hidden lg:flex flex-col shrink-0 sticky top-14 sm:top-16 h-[calc(100dvh-3.5rem)] sm:h-[calc(100dvh-4rem)] border-e border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md z-30 transition-[width,padding,box-shadow] duration-300 ease-out relative overflow-hidden ${
          !isDesktopOpen
            ? 'w-0 p-0 border-e-0 overflow-hidden'
            : isAutoCollapsePage
              ? isDrawerHovered
                ? 'w-72 shadow-2xl'
                : 'w-[68px] shadow-xs'
              : 'w-72'
        }`}
      >
        {isDesktopOpen && (
          <div className="relative flex-1 min-h-0 w-full overflow-hidden flex flex-col">
            <div 
              className={`flex-1 overflow-y-auto overflow-x-hidden overscroll-contain stable-gutter sleek-scrollbar pb-12 ${
                isAutoCollapsePage && !isDrawerHovered ? 'p-2' : 'p-4'
              }`}
            >
              {navContent(false)}
            </div>

            {/* Click-Through Bottom Fade Overlay */}
            <div 
              className="absolute bottom-0 inset-x-0 h-10 bg-gradient-to-t from-white dark:from-zinc-950 to-transparent pointer-events-none z-10"
              aria-hidden="true" 
            />
          </div>
        )}
      </aside>

      {/* 2. MOBILE DRAWER MODAL / SHEET */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 lg:hidden"
            />
            <m.div
              ref={mobileDrawerRef}
              data-dialog-open={isMobileOpen ? 'true' : undefined}
              role="dialog"
              aria-modal="true"
              aria-label="Navigation Menu"
              tabIndex={-1}
              initial={prefersReducedMotion ? { opacity: 0 } : { x: isRTL ? '100%' : '-100%' }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { x: isRTL ? '100%' : '-100%' }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.25, ease: MD3_STANDARD_EASE }}
              className="fixed inset-y-0 start-0 w-80 max-w-[85vw] h-dvh max-h-dvh bg-white dark:bg-zinc-950 border-e border-zinc-200 dark:border-zinc-800 z-50 overflow-hidden lg:hidden flex flex-col justify-between shadow-2xl touch-sheet safe-pb focus:outline-none"
            >
              <div className="p-5 pb-0 flex flex-col flex-1 min-h-0 relative overflow-hidden">
                <div className="flex items-center justify-between pb-4 mb-2 border-b border-zinc-100 dark:border-zinc-800 shrink-0">
                  <span className="text-sm font-bold text-zinc-900 dark:text-white font-serif tracking-wide">
                    Navigation Menu
                  </span>
                  <button
                    ref={mobileCloseBtnRef}
                    type="button"
                    onClick={() => {
                      triggerHaptic('light');
                      onCloseMobile();
                    }}
                    className="min-touch-target p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 cursor-pointer active-tactile"
                    aria-label="Close navigation menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain stable-gutter sleek-scrollbar pb-12 pe-1">
                  <div className="mb-3 sm:hidden">
                    <PWAInstallButton className="w-full justify-center py-2.5" />
                  </div>
                  {navContent(true)}
                </div>

                {/* Click-Through Bottom Fade Overlay */}
                <div 
                  className="absolute bottom-0 inset-x-0 h-10 bg-gradient-to-t from-white dark:from-zinc-950 to-transparent pointer-events-none z-10"
                  aria-hidden="true" 
                />
              </div>
            </m.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default NavigationDrawer;
