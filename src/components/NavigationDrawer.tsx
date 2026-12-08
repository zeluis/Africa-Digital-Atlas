import React, { useEffect, useState } from 'react';
import { useTranslation } from '../i18n/LanguageContext';
import { m, AnimatePresence } from 'motion/react';
import { resolveDocsPath } from '../utils/assetPath';
import { readStorageString, writeStorageString, removeStorageKey } from '../utils/storageCache';
import { 
  Compass, 
  Map as MapIcon, 
  BarChart3, 
  Layers, 
  BookOpen, 
  Anchor, 
  GitCompare, 
  Database, 
  Globe2, 
  Languages as LanguagesIcon, 
  Landmark, 
  Grid3X3, 
  Boxes,
  Dna,
  Scale,
  TrendingDown,
  ChevronDown,
  ChevronRight,
  Sparkles,
  FileText,
  ExternalLink,
  X,
  TrendingUp,
  Cpu,
  PanelLeftClose,
  Palette,
  Award,
  Quote,
  Truck,
  Star,
  Trash2
} from 'lucide-react';
import { UN_REGIONAL_SILHOUETTES, useRegionalSilhouettesLoaded } from '../data/svgGeographySystem';
import { AfricanRegion } from '../data/types';
import { getRegionTonalPalette } from '../data/unGeoschemeColors';
import { getCategorizedReports, getAllReports, isReportOrPaperTab, NavReportGroup } from '../data/reportsDataLoader';
import { DynamicIcon } from './DynamicIcon';
import { AfricaUnLogo } from './AfricaUnLogo';
import { triggerHaptic } from '../utils/mobileHaptics';
import { usePrefersReducedMotion } from '../utils/motion';
import { getFocusableElements, handleFocusTrapTabKey } from '../utils/focusTrap';
import { PWAInstallButton } from './PWAInstallButton';
import { useOptionalSavedEntities } from '../contexts/SavedEntitiesContext';
import { atlas } from '../data/atlas-store';

export type MainNavId = 
  | 'overview'
  | 'explore'
  | 'slave-trade'
  | 'molecular-legacies'
  | 'african-development-foundations'
  | 'iconography'
  | 'archival-cartography'
  | 'pillars'
  | 'blocs'
  | 'regions'
  | 'analytics'
  | 'map'
  | 'languages'
  | 'heritage'
  | 'ethnic-tree'
  | 'research-directory'
  | 'report-genetic-linguistic-blueprints'
  | 'report-genetic-social-structure-cape-verde'
  | 'report-creole-admixture-cabo-verde'
  | 'report-latest-developments-genetic-legacy'
  | 'report-slavery-international-law-reparatory'
  | 'report-sovereign-responsibility-reparations'
  | 'report-reparations-debt-anthropocene'
  | 'report-ancestry-ideology-underdevelopment'
  | 'report-rao-model-socioeconomic'
  | 'report-sociological-origins-racism'
  | 'privacy'
  | 'style-guide'
  | (string & {});

export type RegionNavId = 
  | 'region-northern'
  | 'region-western'
  | 'region-central'
  | 'region-eastern'
  | 'region-southern';

export type SecondaryNavId = 
  | 'countries'
  | 'compare'
  | 'provenance';

export type CanonicalNavTab = MainNavId | RegionNavId | SecondaryNavId;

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

export type SubmenuKey = 'explore' | 'history' | 'reports' | 'culture' | 'regions' | 'analytics';

const ACTIVE_SUBMENU_STORAGE_KEY = 'african_geography_active_submenu_key';

const MD3_STANDARD_EASE: [number, number, number, number] = [0.2, 0, 0, 1];

const submenuContainerVariants = {
  hidden: { 
    opacity: 0, 
    height: 0,
    transition: {
      duration: 0.2,
      ease: MD3_STANDARD_EASE
    }
  },
  visible: { 
    opacity: 1, 
    height: 'auto',
    transition: {
      duration: 0.25,
      ease: MD3_STANDARD_EASE,
      staggerChildren: 0.04,
      delayChildren: 0.02
    }
  }
};

const submenuItemVariants = {
  hidden: { 
    opacity: 0, 
    y: -5 
  },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: 0.2,
      ease: MD3_STANDARD_EASE
    }
  }
};

const REGION_ID_TO_NAME: Record<RegionNavId, AfricanRegion> = {
  'region-northern': 'Northern Africa',
  'region-western': 'Western Africa',
  'region-central': 'Central Africa',
  'region-eastern': 'Eastern Africa',
  'region-southern': 'Southern Africa'
};

const getActiveSubmenuFromTab = (tab: CanonicalNavTab): SubmenuKey | null => {
  if (tab === 'explore' || tab === 'pillars' || tab === 'blocs') return 'explore';
  if (
    tab === 'slave-trade' || 
    tab === 'molecular-legacies' || 
    tab === 'african-development-foundations' || 
    tab === 'ethnic-tree' || 
    tab === 'iconography' ||
    tab === 'archival-cartography'
  ) return 'history';
  if (tab === 'research-directory' || (typeof tab === 'string' && isReportOrPaperTab(tab))) return 'reports';
  if (tab === 'heritage' || tab === 'languages') return 'culture';
  if (tab === 'analytics' || tab === 'regions' || tab === 'compare' || tab === 'map') return 'analytics';
  return null;
};

const getSelectedLinkColor = (tab: CanonicalNavTab, activeRegion?: AfricanRegion): { thumb: string; hover: string } => {
  // 1. UN Geoscheme Regional Links (Exact regional palette active color)
  if (tab === 'region-northern' || (tab === 'regions' && activeRegion === 'Northern Africa')) {
    return { thumb: '#2563EB', hover: '#1D4ED8' }; // Northern Africa Blue
  }
  if (tab === 'region-western' || (tab === 'regions' && activeRegion === 'Western Africa')) {
    return { thumb: '#16A34A', hover: '#15803D' }; // Western Africa Green
  }
  if (tab === 'region-central' || (tab === 'regions' && activeRegion === 'Central Africa')) {
    return { thumb: '#C026D3', hover: '#A21CAF' }; // Central Africa Magenta
  }
  if (tab === 'region-eastern' || (tab === 'regions' && activeRegion === 'Eastern Africa')) {
    return { thumb: '#EAB308', hover: '#CA8A04' }; // Eastern Africa Gold
  }
  if (tab === 'region-southern' || (tab === 'regions' && activeRegion === 'Southern Africa')) {
    return { thumb: '#DC2626', hover: '#B91C1C' }; // Southern Africa Red
  }

  // 2. Overview (Emerald active indicator)
  if (tab === 'overview') {
    return { thumb: '#10B981', hover: '#059669' }; // Emerald
  }

  // 3. Explore Group (Nations, Pillars, Blocs - Blue active indicator)
  if (tab === 'explore' || tab === 'pillars' || tab === 'blocs') {
    return { thumb: '#3B82F6', hover: '#2563EB' }; // Blue
  }

  // 4. History Group (Voyages, Genetics, Foundations, Ethnic Tree, Iconography, Cartography - Amber active indicator)
  if (
    tab === 'slave-trade' || 
    tab === 'molecular-legacies' || 
    tab === 'african-development-foundations' || 
    tab === 'ethnic-tree' || 
    tab === 'iconography' ||
    tab === 'archival-cartography'
  ) {
    return { thumb: '#F59E0B', hover: '#D97706' }; // Amber
  }

  // 5. Reports Group
  if (tab === 'research-directory') {
    return { thumb: '#6366F1', hover: '#4F46E5' }; // Indigo
  }
  if (typeof tab === 'string' && isReportOrPaperTab(tab)) {
    return { thumb: '#F59E0B', hover: '#D97706' }; // Amber
  }

  // 6. Culture Group (Heritage, Languages - Purple active indicator)
  if (tab === 'heritage' || tab === 'languages') {
    return { thumb: '#A855F7', hover: '#9333EA' }; // Purple
  }

  // 7. Analytics Group (Benchmarks, Matrix, Compare, Map - Emerald active indicator)
  if (tab === 'analytics' || tab === 'regions' || tab === 'compare' || tab === 'map') {
    return { thumb: '#10B981', hover: '#059669' }; // Emerald
  }

  // 8. Auxiliary Links (Pipeline - Emerald active indicator)
  if (tab === 'provenance') {
    return { thumb: '#10B981', hover: '#059669' }; // Emerald
  }

  // Default fallback
  return { thumb: '#F59E0B', hover: '#D97706' };
};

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
  const savedCtx = useOptionalSavedEntities();
  const savedCountries = savedCtx?.savedCountries ?? [];
  const savedRegions = savedCtx?.savedRegions ?? [];
  const savedPlates = savedCtx?.savedPlates ?? [];
  const savedTotalCount = savedCountries.length + savedRegions.length + savedPlates.length;
  const [isSavedWorkspaceOpen, setIsSavedWorkspaceOpen] = useState<boolean>(false);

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
    if (!sil) return null;

    // UN Geoscheme official base/brand colors (in vein of AfricaUnLogo)
    const regionColors: Record<AfricanRegion, { fill: string; stroke: string }> = {
      'Northern Africa': { fill: '#2563EB', stroke: '#1D4ED8' },
      'Western Africa': { fill: '#16A34A', stroke: '#15803D' },
      'Central Africa': { fill: '#C026D3', stroke: '#A21CAF' },
      'Eastern Africa': { fill: '#EAB308', stroke: '#CA8A04' },
      'Southern Africa': { fill: '#DC2626', stroke: '#B91C1C' },
    };

    const colorConfig = regionColors[regionName] || { fill: tonal.warmAccent, stroke: tonal.warmAccent };

    if (isActive) {
      return (
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 shadow-sm"
          style={{
            backgroundColor: `${colorConfig.fill}24`,
            border: `1.5px solid ${colorConfig.fill}70`,
            boxShadow: `0 2px 8px ${colorConfig.fill}33`
          }}
        >
          <svg
            viewBox={sil.viewBox}
            className="w-5 h-5 shrink-0 transition-transform duration-300 ease-out select-none scale-105 drop-shadow-xs"
            style={{ color: colorConfig.fill }}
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
        </div>
      );
    }

    // Inactive state: icon stands completely by itself (no container box or background) with smooth scale on hover
    return (
      <div className="w-8 h-8 flex items-center justify-center shrink-0">
        <svg
          viewBox={sil.viewBox}
          className="w-5.5 h-5.5 shrink-0 transition-transform duration-200 ease-out select-none group-hover:scale-115"
          style={{ color: colorConfig.fill }}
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
      </div>
    );
  };

  // Submenu items for Explore (Concise style with African Nations)
  const exploreSubItems = [
    { id: 'explore', label: 'African Nations', icon: 'game-icons:africa', badge: '54 Nations' },
    { id: 'pillars', label: 'Thematic Pillars', icon: Grid3X3, badge: 'Framework' },
    { id: 'blocs', label: 'Regional Blocs', icon: Boxes, badge: 'AU, ECOWAS, EAC' }
  ];

  // Submenu items for History (Ultra-Minimal style)
  const historicalLegaciesSubItems = [
    { id: 'slave-trade', label: 'Voyages', icon: Anchor, badge: 'Voyages Flow' },
    { id: 'molecular-legacies', label: 'Genetics', icon: Dna, badge: 'Monograph' },
    { id: 'african-development-foundations', label: 'Foundations', icon: 'fluent-mdl2:knowledge-article', badge: 'Treatise' },
    { id: 'ethnic-tree', label: 'Ethnic Tree', icon: 'mdi:family-tree', badge: 'Transatlantic' },
    { id: 'iconography', label: 'Iconography', icon: 'lucide:book-image', badge: 'Visual Archive' },
    { id: 'archival-cartography', label: 'Cartography', icon: MapIcon, badge: '16th–19th C. GIS' }
  ];

  // Submenu items for Culture (Heritage Sites, Languages)
  const cultureSubItems = [
    { id: 'heritage', label: 'Heritage Sites', icon: Landmark, badge: 'UNESCO' },
    { id: 'languages', label: 'Languages', icon: LanguagesIcon, badge: '2,000+ Phyla' }
  ];

  // Submenu items for Analytics (Benchmarks, Matrix, Compare, AfCFTA Simulator, Map)
  const analyticsSubItems: Array<{
    id: string;
    label: string;
    icon: string | React.ComponentType<{ className?: string }>;
    badge: string;
    isAction?: boolean;
    onClick?: () => void;
  }> = [
    { id: 'analytics', label: 'Benchmarks', icon: BarChart3, badge: 'Time-series' },
    { id: 'regions', label: 'Matrix', icon: Globe2, badge: 'Comparative' },
    { id: 'compare', label: t('nav.compare', 'Compare'), icon: GitCompare, badge: 'Cross-Country' },
    ...(onOpenAfcftaSimulator ? [{
      id: 'afcfta-simulator',
      label: 'AfCFTA Simulator',
      icon: Truck,
      badge: 'Trade Corridors',
      isAction: true,
      onClick: onOpenAfcftaSimulator
    }] : []),
    { id: 'map', label: 'Map', icon: 'gis:search-globe', badge: 'Spatial GIS' }
  ];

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
  const mobilePreviousFocusRef = React.useRef<HTMLElement | null>(null);

  // Lock background page scroll and manage dialog focus/Escape/Tab trap on mobile sheet
  useEffect(() => {
    if (!isMobileOpen || typeof document === 'undefined') return;
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = 'hidden';
    mobilePreviousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const focusRaf = requestAnimationFrame(() => {
      const panel = mobileDrawerRef.current;
      if (!panel) return;
      const focusable = getFocusableElements(panel);
      if (focusable.length > 0) {
        focusable[0].focus({ preventScroll: true });
      } else {
        panel.focus({ preventScroll: true });
      }
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (document.querySelector('[data-dialog-open="true"]')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseMobile();
        return;
      }
      if (e.key === 'Tab') {
        handleFocusTrapTabKey(e, mobileDrawerRef.current);
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      cancelAnimationFrame(focusRaf);
      document.removeEventListener('keydown', handleKeyDown, true);
      document.body.style.overflow = originalStyle;
      const prev = mobilePreviousFocusRef.current;
      if (prev && prev.isConnected) {
        requestAnimationFrame(() => {
          if (prev.isConnected) prev.focus({ preventScroll: true });
        });
      }
    };
  }, [isMobileOpen, onCloseMobile]);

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
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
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
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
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

              {/* 2. Explore (Collapsible Accordion: Directory Overview, 8 Pillars, 21 Blocs) */}
              <div className="pt-0.5">
                <div
                  className={`relative w-full flex items-center rounded-2xl transition-all group ${
                    isExploreGroupActive
                      ? 'bg-blue-500/10 dark:bg-blue-500/15 text-blue-800 dark:text-blue-300 font-bold border border-blue-500/25'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      openSubmenuExclusively('explore');
                      onSelectTab(exploreSubItems[0].id as CanonicalNavTab);
                      if (isMobile) onCloseMobile();
                    }}
                    onPointerEnter={() => onPreloadTab?.(exploreSubItems[0].id as CanonicalNavTab)}
                    onFocus={() => onPreloadTab?.(exploreSubItems[0].id as CanonicalNavTab)}
                    aria-label={t('nav.explore', 'Explore')}
                    title={t('nav.explore', 'Explore')}
                    className={`flex-1 min-w-0 flex items-center ${
                      isDesktopCollapsed ? 'justify-center p-2.5 rounded-2xl' : 'gap-3 py-2.5 ps-3.5 pe-1 text-sm rounded-s-2xl'
                    } text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500`}
                  >
                    <Compass className={`w-5 h-5 shrink-0 ${isExploreGroupActive ? 'text-blue-500' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
                    {!isDesktopCollapsed && <span>{t('nav.explore', 'Explore')}</span>}
                  </button>
                  {!isDesktopCollapsed && (
                    <button
                      type="button"
                      onClick={() => toggleSubmenuExclusively('explore')}
                      aria-expanded={isExploreExpanded}
                      aria-label={isExploreExpanded ? "Collapse Explore submenu" : "Expand Explore submenu"}
                      className="flex items-center gap-1.5 py-2 pe-3 ps-1.5 me-0.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      title={isExploreExpanded ? "Collapse Explore submenu" : "Expand Explore submenu"}
                    >
                      <span className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400 bg-black/5 dark:bg-white/5 px-1.5 py-0.5 rounded-md">
                        {exploreSubItems.length}
                      </span>
                      {isExploreExpanded ? <ChevronDown className="w-4 h-4 text-zinc-400" /> : <ChevronRight className="w-4 h-4 text-zinc-400 rtl:rotate-180" />}
                    </button>
                  )}
                </div>

                {!isDesktopCollapsed && (
                  <AnimatePresence initial={false}>
                    {isExploreExpanded && (
                      <m.div
                        variants={submenuContainerVariants}
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        className="overflow-hidden ms-4 ps-3 border-s-2 border-zinc-200 dark:border-zinc-800/80 space-y-1 my-1.5"
                      >
                        {exploreSubItems.map(sub => {
                          const isSubActive = currentTab === sub.id;
                          return (
                            <m.div key={sub.id} variants={submenuItemVariants}>
                              <button
                                onClick={() => {
                                  onSelectTab(sub.id as CanonicalNavTab);
                                  if (isMobile) onCloseMobile();
                                }}
                                onPointerEnter={() => onPreloadTab?.(sub.id as CanonicalNavTab)}
                                onFocus={() => onPreloadTab?.(sub.id as CanonicalNavTab)}
                                className={`relative w-full flex items-center justify-between text-start rounded-xl transition-all cursor-pointer px-3 py-2 text-xs group ${
                                  isSubActive
                                    ? 'bg-blue-500/15 border border-blue-500/30 text-blue-800 dark:text-blue-300 font-bold'
                                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0 pe-1">
                                  <DynamicIcon icon={sub.icon} className={`w-4 h-4 shrink-0 ${isSubActive ? 'text-blue-400' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
                                  <div className="flex flex-col min-w-0">
                                    <span className="truncate">{sub.label}</span>
                                    <span className="text-[10px] font-mono text-zinc-700 dark:text-zinc-300 truncate">{sub.badge}</span>
                                  </div>
                                </div>
                                {isSubActive && <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />}
                              </button>
                            </m.div>
                          );
                        })}
                      </m.div>
                    )}
                  </AnimatePresence>
                )}
              </div>

              {/* 3. Historical Legacies (TAST) (Dedicated Main Menu Accordion with Submenu) */}
              <div className="pt-0.5">
                <div
                  className={`relative w-full flex items-center rounded-2xl transition-all group ${
                    isHistoricalLegaciesGroupActive
                      ? 'bg-amber-500/10 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold border border-amber-500/25'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      openSubmenuExclusively('history');
                      onSelectTab(historicalLegaciesSubItems[0].id as CanonicalNavTab);
                      if (isMobile) onCloseMobile();
                    }}
                    onPointerEnter={() => onPreloadTab?.(historicalLegaciesSubItems[0].id as CanonicalNavTab)}
                    onFocus={() => onPreloadTab?.(historicalLegaciesSubItems[0].id as CanonicalNavTab)}
                    aria-label={t('nav.history', 'History')}
                    title={t('nav.history', 'History')}
                    className={`flex-1 min-w-0 flex items-center ${
                      isDesktopCollapsed ? 'justify-center p-2.5 rounded-2xl' : 'gap-3 py-2.5 ps-3.5 pe-1 text-sm rounded-s-2xl'
                    } text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500`}
                  >
                    <Anchor className={`w-5 h-5 shrink-0 ${isHistoricalLegaciesGroupActive ? 'text-amber-500' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
                    {!isDesktopCollapsed && <span className="truncate">{t('nav.history', 'History')}</span>}
                  </button>
                  {!isDesktopCollapsed && (
                    <button
                      type="button"
                      onClick={() => toggleSubmenuExclusively('history')}
                      aria-expanded={isHistoricalLegaciesExpanded}
                      aria-label={isHistoricalLegaciesExpanded ? "Collapse History submenu" : "Expand History submenu"}
                      className="flex items-center gap-1.5 py-2 pe-3 ps-1.5 me-0.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      title={isHistoricalLegaciesExpanded ? "Collapse History submenu" : "Expand History submenu"}
                    >
                      <span className="text-[10px] font-mono font-bold text-amber-800 dark:text-amber-300 bg-amber-500/15 px-1.5 py-0.5 rounded-md border border-amber-500/25">
                        {historicalLegaciesSubItems.length}
                      </span>
                      {isHistoricalLegaciesExpanded ? <ChevronDown className="w-4 h-4 text-zinc-400" /> : <ChevronRight className="w-4 h-4 text-zinc-400 rtl:rotate-180" />}
                    </button>
                  )}
                </div>

                {!isDesktopCollapsed && (
                  <AnimatePresence initial={false}>
                    {isHistoricalLegaciesExpanded && (
                      <m.div
                        variants={submenuContainerVariants}
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        className="overflow-hidden ms-4 ps-3 border-s-2 border-amber-300/40 dark:border-amber-500/30 space-y-1 my-1.5"
                      >
                        {historicalLegaciesSubItems.map(sub => {
                          const isSubActive = currentTab === sub.id;
                          return (
                            <m.div key={sub.id} variants={submenuItemVariants}>
                              <button
                                onClick={() => {
                                  onSelectTab(sub.id as CanonicalNavTab);
                                  if (isMobile) onCloseMobile();
                                }}
                                onPointerEnter={() => onPreloadTab?.(sub.id as CanonicalNavTab)}
                                onFocus={() => onPreloadTab?.(sub.id as CanonicalNavTab)}
                                className={`relative w-full flex items-center justify-between text-start rounded-xl transition-all cursor-pointer px-3 py-2 text-xs group ${
                                  isSubActive
                                    ? 'bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 font-bold'
                                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0 pe-1">
                                  {typeof sub.icon === 'string' ? (
                                    <DynamicIcon icon={sub.icon} className={`w-4 h-4 shrink-0 ${isSubActive ? 'text-amber-400' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
                                  ) : (
                                    (() => {
                                      const SubIconComponent = sub.icon;
                                      return <SubIconComponent className={`w-4 h-4 shrink-0 ${isSubActive ? 'text-amber-400' : 'text-zinc-500 group-hover:text-zinc-300'}`} />;
                                    })()
                                  )}
                                  <div className="flex flex-col min-w-0">
                                    <span className="truncate">{t(`report.title.${sub.id}`, sub.label)}</span>
                                    <span className="text-[10px] font-mono text-zinc-700 dark:text-zinc-300 truncate">{sub.badge}</span>
                                  </div>
                                </div>
                                {isSubActive && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />}
                              </button>
                            </m.div>
                          );
                        })}
                      </m.div>
                    )}
                  </AnimatePresence>
                )}
              </div>

              {/* 4. Research & Reports (Collapsible Accordion with Topics: Genetics, International Law, Development) */}
              <div className="pt-0.5">
                <div
                  className={`relative w-full flex items-center rounded-2xl transition-all group ${
                    isReportsGroupActive
                      ? 'bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 font-bold border border-indigo-500/25'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      openSubmenuExclusively('reports');
                      onSelectTab(reportsSubGroups[0].items[0].id as CanonicalNavTab);
                      if (isMobile) onCloseMobile();
                    }}
                    onPointerEnter={() => onPreloadTab?.(reportsSubGroups[0].items[0].id as CanonicalNavTab)}
                    onFocus={() => onPreloadTab?.(reportsSubGroups[0].items[0].id as CanonicalNavTab)}
                    aria-label={t('nav.reports', 'Reports')}
                    title={t('nav.reports', 'Reports')}
                    className={`flex-1 min-w-0 flex items-center ${
                      isDesktopCollapsed ? 'justify-center p-2.5 rounded-2xl' : 'gap-3 py-2.5 ps-3.5 pe-1 text-sm rounded-s-2xl'
                    } text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500`}
                  >
                    <DynamicIcon icon="lucide:book-open-text" className={`w-5 h-5 shrink-0 ${isReportsGroupActive ? 'text-indigo-500' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
                    {!isDesktopCollapsed && <span>{t('nav.reports', 'Reports')}</span>}
                  </button>
                  {!isDesktopCollapsed && (
                    <button
                      type="button"
                      onClick={() => toggleSubmenuExclusively('reports')}
                      aria-expanded={isReportsExpanded}
                      aria-label={isReportsExpanded ? "Collapse Reports submenu" : "Expand Reports submenu"}
                      className="flex items-center gap-1.5 py-2 pe-3 ps-1.5 me-0.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                      title={isReportsExpanded ? "Collapse Reports submenu" : "Expand Reports submenu"}
                    >
                      <span className="text-[10px] font-mono font-bold text-indigo-800 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/90 px-1.5 py-0.5 rounded-md border border-indigo-500/25">
                        {totalReportsCount}
                      </span>
                      {isReportsExpanded ? <ChevronDown className="w-4 h-4 text-zinc-400" /> : <ChevronRight className="w-4 h-4 text-zinc-400 rtl:rotate-180" />}
                    </button>
                  )}
                </div>

                {!isDesktopCollapsed && (
                  <AnimatePresence initial={false}>
                    {isReportsExpanded && (
                      <m.div
                        variants={submenuContainerVariants}
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        className="overflow-hidden ms-4 ps-3 border-s-2 border-indigo-200 dark:border-indigo-800/80 space-y-3 my-1.5"
                      >
                        {reportsSubGroups.map(group => (
                          <div key={group.title} className="space-y-1">
                            <div className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 dark:text-zinc-400 px-2 pt-1 font-semibold">
                              {group.title}
                            </div>
                            {group.items.map(sub => {
                              const isSubActive = currentTab === sub.id;
                              return (
                                <m.div key={sub.id} variants={submenuItemVariants}>
                                  <button
                                    onClick={() => {
                                      onSelectTab(sub.id as CanonicalNavTab);
                                      if (isMobile) onCloseMobile();
                                    }}
                                    onPointerEnter={() => onPreloadTab?.(sub.id as CanonicalNavTab)}
                                    onFocus={() => onPreloadTab?.(sub.id as CanonicalNavTab)}
                                    className={`relative w-full flex items-center justify-between text-start rounded-xl transition-all cursor-pointer px-3 py-1.5 text-xs group ${
                                      isSubActive
                                        ? 'bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 font-bold'
                                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2 min-w-0 pe-1">
                                      <DynamicIcon
                                        icon={sub.icon}
                                        className={`w-3.5 h-3.5 shrink-0 ${isSubActive ? 'text-amber-400' : 'text-zinc-500 group-hover:text-zinc-300'}`}
                                      />
                                      <div className="flex flex-col min-w-0">
                                        <span className="truncate leading-tight">{t(`report.title.${sub.id}`, sub.label)}</span>
                                        <span className="text-[9px] font-mono text-zinc-700 dark:text-zinc-300 truncate">{sub.badge}</span>
                                      </div>
                                    </div>
                                    {isSubActive && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />}
                                  </button>
                                </m.div>
                              );
                            })}
                          </div>
                        ))}
                      </m.div>
                    )}
                  </AnimatePresence>
                )}
              </div>

              {/* 5. Culture (Collapsible Accordion: Heritage Sites, Languages) */}
              <div className="pt-0.5">
                <div
                  className={`relative w-full flex items-center rounded-2xl transition-all group ${
                    isCultureGroupActive
                      ? 'bg-purple-500/10 dark:bg-purple-500/15 text-purple-800 dark:text-purple-300 font-bold border border-purple-500/25'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      openSubmenuExclusively('culture');
                      onSelectTab(cultureSubItems[0].id as CanonicalNavTab);
                      if (isMobile) onCloseMobile();
                    }}
                    onPointerEnter={() => onPreloadTab?.(cultureSubItems[0].id as CanonicalNavTab)}
                    onFocus={() => onPreloadTab?.(cultureSubItems[0].id as CanonicalNavTab)}
                    aria-label={t('nav.culture', 'Culture')}
                    title={t('nav.culture', 'Culture')}
                    className={`flex-1 min-w-0 flex items-center ${
                      isDesktopCollapsed ? 'justify-center p-2.5 rounded-2xl' : 'gap-3 py-2.5 ps-3.5 pe-1 text-sm rounded-s-2xl'
                    } text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-purple-500`}
                  >
                    <Landmark className={`w-5 h-5 shrink-0 ${isCultureGroupActive ? 'text-purple-500' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
                    {!isDesktopCollapsed && <span>{t('nav.culture', 'Culture')}</span>}
                  </button>
                  {!isDesktopCollapsed && (
                    <button
                      type="button"
                      onClick={() => toggleSubmenuExclusively('culture')}
                      aria-expanded={isCultureExpanded}
                      aria-label={isCultureExpanded ? "Collapse Culture submenu" : "Expand Culture submenu"}
                      className="flex items-center gap-1.5 py-2 pe-3 ps-1.5 me-0.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                      title={isCultureExpanded ? "Collapse Culture submenu" : "Expand Culture submenu"}
                    >
                      <span className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400 bg-black/5 dark:bg-white/5 px-1.5 py-0.5 rounded-md">
                        {cultureSubItems.length}
                      </span>
                      {isCultureExpanded ? <ChevronDown className="w-4 h-4 text-zinc-400" /> : <ChevronRight className="w-4 h-4 text-zinc-400 rtl:rotate-180" />}
                    </button>
                  )}
                </div>

                {!isDesktopCollapsed && (
                  <AnimatePresence initial={false}>
                    {isCultureExpanded && (
                      <m.div
                        variants={submenuContainerVariants}
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        className="overflow-hidden ms-4 ps-3 border-s-2 border-purple-300/40 dark:border-purple-800/80 space-y-1 my-1.5"
                      >
                        {cultureSubItems.map(sub => {
                          const isSubActive = currentTab === sub.id;
                          return (
                            <m.div key={sub.id} variants={submenuItemVariants}>
                              <button
                                onClick={() => {
                                  onSelectTab(sub.id as CanonicalNavTab);
                                  if (isMobile) onCloseMobile();
                                }}
                                onPointerEnter={() => onPreloadTab?.(sub.id as CanonicalNavTab)}
                                onFocus={() => onPreloadTab?.(sub.id as CanonicalNavTab)}
                                className={`relative w-full flex items-center justify-between text-start rounded-xl transition-all cursor-pointer px-3 py-2 text-xs group ${
                                  isSubActive
                                    ? 'bg-purple-500/15 border border-purple-500/30 text-purple-800 dark:text-purple-300 font-bold'
                                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0 pe-1">
                                  {typeof sub.icon === 'string' ? (
                                    <DynamicIcon icon={sub.icon} className={`w-4 h-4 shrink-0 ${isSubActive ? 'text-purple-400' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
                                  ) : (
                                    (() => {
                                      const SubIconComponent = sub.icon;
                                      return <SubIconComponent className={`w-4 h-4 shrink-0 ${isSubActive ? 'text-purple-400' : 'text-zinc-500 group-hover:text-zinc-300'}`} />;
                                    })()
                                  )}
                                  <div className="flex flex-col min-w-0">
                                    <span className="truncate">{sub.label}</span>
                                    <span className="text-[10px] font-mono text-zinc-700 dark:text-zinc-300 truncate">{sub.badge}</span>
                                  </div>
                                </div>
                                {isSubActive && <span className="w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0" />}
                              </button>
                            </m.div>
                          );
                        })}
                      </m.div>
                    )}
                  </AnimatePresence>
                )}
              </div>

              {/* 6. Analytics (Collapsible Accordion: Benchmarks, Continental Map, Ethnic Tree) */}
              <div className="pt-0.5">
                <div
                  className={`relative w-full flex items-center rounded-2xl transition-all group ${
                    isAnalyticsGroupActive
                      ? 'bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-500/25'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      openSubmenuExclusively('analytics');
                      onSelectTab(analyticsSubItems[0].id as CanonicalNavTab);
                      if (isMobile) onCloseMobile();
                    }}
                    onPointerEnter={() => onPreloadTab?.(analyticsSubItems[0].id as CanonicalNavTab)}
                    onFocus={() => onPreloadTab?.(analyticsSubItems[0].id as CanonicalNavTab)}
                    aria-label={t('nav.analytics', 'Analytics')}
                    title={t('nav.analytics', 'Analytics')}
                    className={`flex-1 min-w-0 flex items-center ${
                      isDesktopCollapsed ? 'justify-center p-2.5 rounded-2xl' : 'gap-3 py-2.5 ps-3.5 pe-1 text-sm rounded-s-2xl'
                    } text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500`}
                  >
                    <DynamicIcon icon="glyphs-poly:analytics" className={`w-5 h-5 shrink-0 ${isAnalyticsGroupActive ? 'text-emerald-500' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
                    {!isDesktopCollapsed && <span>{t('nav.analytics', 'Analytics')}</span>}
                  </button>
                  {!isDesktopCollapsed && (
                    <button
                      type="button"
                      onClick={() => toggleSubmenuExclusively('analytics')}
                      aria-expanded={isAnalyticsExpanded}
                      aria-label={isAnalyticsExpanded ? "Collapse Analytics submenu" : "Expand Analytics submenu"}
                      className="flex items-center gap-1.5 py-2 pe-3 ps-1.5 me-0.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      title={isAnalyticsExpanded ? "Collapse Analytics submenu" : "Expand Analytics submenu"}
                    >
                      <span className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400 bg-black/5 dark:bg-white/5 px-1.5 py-0.5 rounded-md">
                        {analyticsSubItems.length}
                      </span>
                      {isAnalyticsExpanded ? <ChevronDown className="w-4 h-4 text-zinc-400" /> : <ChevronRight className="w-4 h-4 text-zinc-400 rtl:rotate-180" />}
                    </button>
                  )}
                </div>

                {!isDesktopCollapsed && (
                  <AnimatePresence initial={false}>
                    {isAnalyticsExpanded && (
                      <m.div
                        variants={submenuContainerVariants}
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        className="overflow-hidden ms-4 ps-3 border-s-2 border-zinc-200 dark:border-zinc-800/80 space-y-1 my-1.5"
                      >
                        {analyticsSubItems.map(sub => {
                          const isSubActive = !sub.isAction && currentTab === sub.id;
                          return (
                            <m.div key={sub.id} variants={submenuItemVariants}>
                              <button
                                onClick={() => {
                                  if (sub.onClick) {
                                    sub.onClick();
                                  } else {
                                    onSelectTab(sub.id as CanonicalNavTab);
                                  }
                                  if (isMobile) onCloseMobile();
                                }}
                                onPointerEnter={() => { if (!sub.isAction) onPreloadTab?.(sub.id as CanonicalNavTab); }}
                                onFocus={() => { if (!sub.isAction) onPreloadTab?.(sub.id as CanonicalNavTab); }}
                                className={`relative w-full flex items-center justify-between text-start rounded-xl transition-all cursor-pointer px-3 py-2 text-xs group ${
                                  isSubActive
                                    ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 font-bold'
                                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0 pe-1">
                                  {typeof sub.icon === 'string' ? (
                                    <DynamicIcon icon={sub.icon} className={`w-4 h-4 shrink-0 ${isSubActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-500 group-hover:text-zinc-700 dark:group-hover:text-zinc-300'}`} />
                                  ) : (
                                    (() => {
                                      const SubIconComponent = sub.icon;
                                      return <SubIconComponent className={`w-4 h-4 shrink-0 ${isSubActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-500 group-hover:text-zinc-700 dark:group-hover:text-zinc-300'}`} />;
                                    })()
                                  )}
                                  <div className="flex flex-col min-w-0">
                                    <span className="truncate">{sub.label}</span>
                                    <span className="text-[10px] font-mono text-zinc-700 dark:text-zinc-300 truncate">{sub.badge}</span>
                                  </div>
                                </div>
                                {isSubActive && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 shrink-0" />}
                              </button>
                            </m.div>
                          );
                        })}
                      </m.div>
                    )}
                  </AnimatePresence>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: REGIONS (UN GEOSCHEME) */}
          <div>
            {isDesktopCollapsed ? (
              <div className="my-2 mx-auto w-6 h-px bg-zinc-200 dark:bg-zinc-800" />
            ) : (
              <div className="px-4 mb-2">
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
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
                        ? `font-bold shadow-xs ${regionTonal?.badge.text || 'text-zinc-900 dark:text-zinc-100'}`
                        : 'text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] hover:text-zinc-900 dark:hover:text-zinc-200'
                    }`}
                    style={{
                      backgroundColor: isActive ? `${regionTonal?.warmAccent}18` : undefined,
                      borderColor: isActive ? `${regionTonal?.warmAccent}30` : undefined,
                      borderWidth: isActive ? 1 : 0
                    }}
                  >
                    <div className={`flex items-center ${isDesktopCollapsed ? 'justify-center' : 'gap-3'}`}>
                      {item.renderIcon(isActive)}
                      {!isDesktopCollapsed && <span className="truncate">{item.defaultLabel}</span>}
                    </div>
                    {!isDesktopCollapsed && isActive && (
                      <span 
                        className="w-1.5 h-1.5 rounded-full" 
                        style={{ backgroundColor: regionTonal?.warmAccent }} 
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3: Saved Workspace */}
          {savedCtx && !isDesktopCollapsed && (
            <div>
              <button
                type="button"
                onClick={() => setIsSavedWorkspaceOpen(prev => !prev)}
                aria-expanded={isSavedWorkspaceOpen}
                className="w-full px-4 mb-2 flex items-center justify-between text-start cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-lg"
              >
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-800 dark:group-hover:text-zinc-200 flex items-center gap-1.5">
                  <Star className={`w-3.5 h-3.5 ${savedTotalCount > 0 ? 'text-amber-500 fill-amber-500' : 'text-zinc-400'}`} />
                  <span>{t('nav.saved_workspace', 'Saved Workspace')} · {savedTotalCount}</span>
                </span>
                {isSavedWorkspaceOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-400 rtl:rotate-180" />
                )}
              </button>

              {isSavedWorkspaceOpen && (
                <div className="px-2 space-y-2">
                  {savedTotalCount === 0 ? (
                    <p className="px-2 py-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                      Star countries, regions, or archival plates to pin them here.
                    </p>
                  ) : (
                    <>
                      {savedCountries.length >= 2 && (
                        <button
                          type="button"
                          onClick={() => {
                            onSelectTab(`compare?countries=${savedCountries.slice(0, 4).join(',')}` as CanonicalNavTab);
                            if (isMobile) onCloseMobile();
                          }}
                          className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-600/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold transition-colors cursor-pointer"
                        >
                          <GitCompare className="w-3.5 h-3.5" />
                          <span>Compare Saved ({Math.min(savedCountries.length, 4)})</span>
                        </button>
                      )}

                      {savedCountries.length > 0 && (
                        <div className="space-y-1">
                          <p className="px-2 text-[10px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                            Nations · {savedCountries.length}
                          </p>
                          {savedCountries.map((id) => {
                            const ent = atlas.getEntity(id);
                            return (
                              <div key={id} className="flex items-center gap-1 rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.04] px-2 py-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onSelectTab(`countries/${id}` as CanonicalNavTab);
                                    if (isMobile) onCloseMobile();
                                  }}
                                  className="flex-1 min-w-0 text-start text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white truncate cursor-pointer"
                                >
                                  {ent ? `${ent.name} · ${id}` : id}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => savedCtx.toggleSaveCountry(id)}
                                  aria-label={`Remove ${ent?.name || id} from Saved Workspace`}
                                  title="Remove from Saved Workspace"
                                  className="p-1 rounded-lg text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer shrink-0"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {savedRegions.length > 0 && (
                        <div className="space-y-1">
                          <p className="px-2 text-[10px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                            Regions · {savedRegions.length}
                          </p>
                          {savedRegions.map((reg) => (
                            <div key={reg} className="flex items-center gap-1 rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.04] px-2 py-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectTab(`regions/${encodeURIComponent(reg)}` as CanonicalNavTab);
                                  if (isMobile) onCloseMobile();
                                }}
                                className="flex-1 min-w-0 text-start text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white truncate cursor-pointer"
                              >
                                {reg}
                              </button>
                              <button
                                type="button"
                                onClick={() => savedCtx.toggleSaveRegion(reg)}
                                aria-label={`Remove ${reg} from Saved Workspace`}
                                title="Remove from Saved Workspace"
                                className="p-1 rounded-lg text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {savedPlates.length > 0 && (
                        <div className="space-y-1">
                          <p className="px-2 text-[10px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                            Archival Plates · {savedPlates.length}
                          </p>
                          {savedPlates.map((plate) => (
                            <div key={plate} className="flex items-center gap-1 rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.04] px-2 py-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectTab(`archival-cartography?plate=${encodeURIComponent(plate)}` as CanonicalNavTab);
                                  if (isMobile) onCloseMobile();
                                }}
                                className="flex-1 min-w-0 text-start text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white truncate cursor-pointer"
                              >
                                {plate}
                              </button>
                              <button
                                type="button"
                                onClick={() => savedCtx.toggleSavePlate(plate)}
                                aria-label={`Remove plate ${plate} from Saved Workspace`}
                                title="Remove from Saved Workspace"
                                className="p-1 rounded-lg text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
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
                <span className="text-[10px] font-mono uppercase bg-amber-500/20 px-1.5 py-0.5 rounded text-amber-800 dark:text-amber-300 font-semibold">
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
                <span className="text-[10px] font-mono uppercase bg-amber-500/20 px-1.5 py-0.5 rounded text-amber-900 dark:text-amber-200 font-semibold">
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
                <span className="text-[10px] font-mono uppercase bg-stone-100 dark:bg-stone-800 px-1.5 py-0.5 rounded text-stone-700 dark:text-stone-300">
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
                <span className="text-[10px] font-mono uppercase bg-amber-500/20 px-1.5 py-0.5 rounded text-amber-900 dark:text-amber-200 font-bold">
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
              <span className={`text-[10px] font-mono uppercase px-1.5 py-0.5 rounded font-bold transition-colors ${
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
              <div className="text-[10px] leading-relaxed text-zinc-500 dark:text-zinc-400">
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

  const selectedScrollbarColor = React.useMemo(() => {
    return getSelectedLinkColor(currentTab, activeRegion);
  }, [currentTab, activeRegion]);

  return (
    <>
      {/* 1. DESKTOP DRAWER */}
      <aside
        id="desktop-navigation-drawer"
        onMouseEnter={() => setIsDrawerHovered(true)}
        onMouseLeave={() => setIsDrawerHovered(false)}
        style={{
          '--drawer-scrollbar-thumb': selectedScrollbarColor.thumb,
          '--drawer-scrollbar-thumb-hover': selectedScrollbarColor.hover,
        } as React.CSSProperties}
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
              role="dialog"
              aria-modal="true"
              aria-label="Navigation Menu"
              tabIndex={-1}
              initial={prefersReducedMotion ? { opacity: 0 } : { x: isRTL ? '100%' : '-100%' }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { x: isRTL ? '100%' : '-100%' }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.25, ease: MD3_STANDARD_EASE }}
              style={{
                '--drawer-scrollbar-thumb': selectedScrollbarColor.thumb,
                '--drawer-scrollbar-thumb-hover': selectedScrollbarColor.hover,
              } as React.CSSProperties}
              className="fixed inset-y-0 start-0 w-80 max-w-[85vw] h-dvh max-h-dvh bg-white dark:bg-zinc-950 border-e border-zinc-200 dark:border-zinc-800 z-50 overflow-hidden lg:hidden flex flex-col justify-between shadow-2xl touch-sheet safe-pb focus:outline-none"
            >
              <div className="p-5 pb-0 flex flex-col flex-1 min-h-0 relative overflow-hidden">
                <div className="flex items-center justify-between pb-4 mb-2 border-b border-zinc-100 dark:border-zinc-800 shrink-0">
                  <span className="text-sm font-bold text-zinc-900 dark:text-white font-serif tracking-wide">
                    Navigation Menu
                  </span>
                  <button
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
