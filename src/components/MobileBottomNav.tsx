import React from 'react';
import { Globe, GitBranch, TrendingUp, Menu, Search } from 'lucide-react';
import type { CanonicalNavTab } from './NavigationDrawer';
import { triggerHaptic } from '../utils/mobileHaptics';

export interface MobileBottomNavProps {
  currentTab: CanonicalNavTab;
  onSelectTab: (tab: CanonicalNavTab) => void;
  onOpenMenu: () => void;
  onOpenSearch: () => void;
  onPreloadTab?: (tab: CanonicalNavTab) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentTab,
  onSelectTab,
  onOpenMenu,
  onOpenSearch,
  onPreloadTab
}) => {
  const isMapActive = currentTab === 'overview' || currentTab === 'map';
  const isExploreActive = currentTab === 'ethnic-tree' || currentTab === 'explore' || currentTab === 'heritage';
  const isAnalyticsActive = currentTab === 'analytics' || currentTab === 'compare';

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-zinc-200/90 dark:border-zinc-800/90 shadow-lg safe-pb select-none"
    >
      <div className="grid grid-cols-5 items-center h-14 max-w-lg mx-auto px-1">
        {/* Destination 1: Atlas Map */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic('selection');
            onSelectTab('overview');
          }}
          onPointerEnter={() => onPreloadTab?.('overview')}
          onFocus={() => onPreloadTab?.('overview')}
          className={`relative flex flex-col items-center justify-center min-touch-target py-1 rounded-xl transition-colors active-tactile cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
            isMapActive 
              ? 'text-amber-800 dark:text-amber-400 font-bold' 
              : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
          }`}
          aria-label="Continental Overview & Map"
          aria-current={isMapActive ? 'page' : undefined}
        >
          {isMapActive && (
            <span className="absolute top-0 w-6 h-0.5 rounded-full bg-amber-700 dark:bg-amber-400" aria-hidden="true" />
          )}
          <Globe className={`w-5 h-5 transition-transform ${isMapActive ? 'scale-110' : ''}`} />
          <span className="text-3xs tracking-tight mt-0.5 truncate">Atlas</span>
        </button>

        {/* Destination 2: Ethnic Tree Explorer */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic('selection');
            onSelectTab('ethnic-tree');
          }}
          onPointerEnter={() => onPreloadTab?.('ethnic-tree')}
          onFocus={() => onPreloadTab?.('ethnic-tree')}
          className={`relative flex flex-col items-center justify-center min-touch-target py-1 rounded-xl transition-colors active-tactile cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
            isExploreActive 
              ? 'text-amber-800 dark:text-amber-400 font-bold' 
              : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
          }`}
          aria-label="Ethnic Tree Explorer"
          aria-current={isExploreActive ? 'page' : undefined}
        >
          {isExploreActive && (
            <span className="absolute top-0 w-6 h-0.5 rounded-full bg-amber-700 dark:bg-amber-400" aria-hidden="true" />
          )}
          <GitBranch className={`w-5 h-5 transition-transform ${isExploreActive ? 'scale-110' : ''}`} />
          <span className="text-3xs tracking-tight mt-0.5 truncate">Lineages</span>
        </button>

        {/* Destination 3: Global Search Trigger */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic('selection');
            onOpenSearch();
          }}
          className="relative flex flex-col items-center justify-center min-touch-target py-1 rounded-xl text-zinc-700 hover:text-amber-800 dark:text-zinc-300 dark:hover:text-amber-400 transition-colors active-tactile cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          aria-label="Search Atlas Countries & Indicators"
        >
          <span className="flex items-center justify-center w-8 h-7 rounded-xl bg-amber-500/12 dark:bg-amber-400/15 text-amber-800 dark:text-amber-400">
            <Search className="w-4 h-4" />
          </span>
          <span className="text-3xs tracking-tight mt-0.5 truncate font-semibold">Search</span>
        </button>

        {/* Destination 4: Comparative Analytics */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic('selection');
            onSelectTab('analytics');
          }}
          onPointerEnter={() => onPreloadTab?.('analytics')}
          onFocus={() => onPreloadTab?.('analytics')}
          className={`relative flex flex-col items-center justify-center min-touch-target py-1 rounded-xl transition-colors active-tactile cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
            isAnalyticsActive 
              ? 'text-amber-800 dark:text-amber-400 font-bold' 
              : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
          }`}
          aria-label="Analytics & Indicators"
          aria-current={isAnalyticsActive ? 'page' : undefined}
        >
          {isAnalyticsActive && (
            <span className="absolute top-0 w-6 h-0.5 rounded-full bg-amber-700 dark:bg-amber-400" aria-hidden="true" />
          )}
          <TrendingUp className={`w-5 h-5 transition-transform ${isAnalyticsActive ? 'scale-110' : ''}`} />
          <span className="text-3xs tracking-tight mt-0.5 truncate">Analytics</span>
        </button>

        {/* Destination 5: Full Menu Drawer */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic('medium');
            onOpenMenu();
          }}
          className="flex flex-col items-center justify-center min-touch-target py-1 rounded-xl text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors active-tactile cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          aria-label="Open Full Navigation Menu"
        >
          <Menu className="w-5 h-5" />
          <span className="text-3xs tracking-tight mt-0.5 truncate">Menu</span>
        </button>
      </div>
    </nav>
  );
};

export default MobileBottomNav;
