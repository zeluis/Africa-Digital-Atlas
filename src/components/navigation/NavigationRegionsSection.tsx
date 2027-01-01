import React from 'react';
import { useTranslation } from '../../i18n/LanguageContext';
import { UN_REGIONAL_SILHOUETTES, useRegionalSilhouettesLoaded } from '../../data/svgGeographySystem';
import type { AfricanRegion } from '../../data/types';
import { getRegionTonalPalette } from '../../data/unGeoschemeColors';
import {
  REGION_ICON_COLORS,
  REGION_ID_TO_NAME,
  type CanonicalNavTab,
  type RegionNavId,
} from './navigationDrawerConfig';

interface RegionNavItemDef {
  id: RegionNavId;
  labelKey: string;
  defaultLabel: string;
}

const REGION_NAV_ITEMS: RegionNavItemDef[] = [
  { id: 'region-northern', labelKey: 'nav.northern_africa', defaultLabel: 'Northern Africa' },
  { id: 'region-western', labelKey: 'nav.western_africa', defaultLabel: 'Western Africa' },
  { id: 'region-central', labelKey: 'nav.central_africa', defaultLabel: 'Central Africa' },
  { id: 'region-eastern', labelKey: 'nav.eastern_africa', defaultLabel: 'Eastern Africa' },
  { id: 'region-southern', labelKey: 'nav.southern_africa', defaultLabel: 'Southern Africa' },
];

// Helper to render Region SVG Silhouettes with UN Geoscheme brand colors (in vein of AfricaUnLogo)
function renderRegionSilhouetteIcon(regionId: RegionNavId, isActive: boolean): React.ReactNode {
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
}

export interface NavigationRegionsSectionProps {
  currentTab: CanonicalNavTab;
  activeRegion?: AfricanRegion;
  isDesktopCollapsed: boolean;
  isMobile: boolean;
  onSelectTab: (tab: CanonicalNavTab) => void;
  onCloseMobile: () => void;
  onPreloadTab?: (tab: CanonicalNavTab) => void;
}

export const NavigationRegionsSection: React.FC<NavigationRegionsSectionProps> = ({
  currentTab,
  activeRegion,
  isDesktopCollapsed,
  isMobile,
  onSelectTab,
  onCloseMobile,
  onPreloadTab,
}) => {
  const { t } = useTranslation();
  useRegionalSilhouettesLoaded();

  return (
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
        {REGION_NAV_ITEMS.map((item) => {
          const regionName = REGION_ID_TO_NAME[item.id];
          const regionTonal = regionName ? getRegionTonalPalette(regionName) : undefined;
          const isRegionalTab = currentTab === 'regions' || currentTab.startsWith('region-');
          const isMatchingActiveRegion = Boolean(activeRegion && regionName && regionName === activeRegion);
          const isActive = currentTab === item.id || (isRegionalTab && isMatchingActiveRegion);
          const regionLabel = t(item.labelKey, item.defaultLabel);

          return (
            <button
              type="button"
              key={item.id}
              onClick={() => {
                onSelectTab(item.id);
                if (isMobile) onCloseMobile();
              }}
              onPointerEnter={() => onPreloadTab?.(item.id)}
              onFocus={() => onPreloadTab?.(item.id)}
              aria-label={regionLabel}
              title={regionLabel}
              className={`relative w-full flex items-center ${
                isDesktopCollapsed ? 'justify-center p-1.5' : 'justify-between py-2 px-3 text-sm'
              } text-start rounded-2xl transition-all cursor-pointer group ${
                isActive
                  ? `font-bold shadow-xs border ${regionTonal?.badge.bg || 'bg-zinc-100 dark:bg-zinc-800'} ${regionTonal?.badge.border || 'border-zinc-300 dark:border-zinc-700'} ${regionTonal?.badge.text || 'text-zinc-900 dark:text-zinc-100'}`
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <div className={`flex items-center ${isDesktopCollapsed ? 'justify-center' : 'gap-3'}`}>
                {renderRegionSilhouetteIcon(item.id, isActive)}
                {!isDesktopCollapsed && <span className="truncate">{regionLabel}</span>}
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
  );
};

export default NavigationRegionsSection;
