import React, { Suspense } from 'react';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import {
  AKP_INFRASTRUCTURE_POINTS,
  AKP_PROTECTED_AREAS,
  AkpInfrastructurePoint,
  AkpProtectedArea,
  AkpCategory,
} from '../../data/akpDatasets';
import type {
  AnyThematicItem,
  LayerVisibilityState,
} from '../ThematicOverlaysLayer';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

const ThematicOverlaysLayer = lazyWithRetry(
  () => import('../ThematicOverlaysLayer').then((m) => ({ default: m.ThematicOverlaysLayer })),
  'ThematicOverlaysLayer'
);

export interface AfricaMapFinalOverlaysProps {
  showProtectedAreas: boolean;
  showPowerPlants: boolean;
  showThematicOverlays: boolean;
  activeThematicTheme: AkpCategory;
  layerVisibility?: Partial<LayerVisibilityState>;
  hoveredThematicItem?: AnyThematicItem | null;
  onHoverThematicItem?: (item: AnyThematicItem | null, event?: React.MouseEvent) => void;
  onClickThematicItem?: (item: AnyThematicItem, event?: React.MouseEvent) => void;
  hoveredAkpNode?: AkpInfrastructurePoint | AkpProtectedArea | null;
  onHoverAkpNode?: (node: AkpInfrastructurePoint | AkpProtectedArea | null, event?: React.MouseEvent) => void;
  showItcz: boolean;
  showSolarTerminator: boolean;
  middleSlot?: React.ReactNode;
}

export const AfricaMapFinalOverlays: React.FC<AfricaMapFinalOverlaysProps> = ({
  showProtectedAreas,
  showPowerPlants,
  showThematicOverlays,
  activeThematicTheme,
  layerVisibility,
  hoveredThematicItem,
  onHoverThematicItem,
  onClickThematicItem,
  hoveredAkpNode,
  onHoverAkpNode,
  showItcz,
  showSolarTerminator,
  middleSlot,
}) => {
  const ed = useLocaleNamespace('editorial');
  return (
    <>
      {/* European Commission AKP / BIOPAMA Protected Areas & UNESCO Biospheres Layer */}
      {showProtectedAreas && (
        <g id="akp-protected-areas-layer" className="transition-opacity duration-300 pointer-events-auto">
          {AKP_PROTECTED_AREAS
            .filter((reserve) => {
              // Deduplicate if counterpart is already active in ThematicOverlaysLayer
              if (showThematicOverlays && (activeThematicTheme === 'all' || activeThematicTheme === 'environment')) {
                if (
                  layerVisibility?.naturalSanctuaries !== false &&
                  (reserve.id === 'serengeti' || reserve.id === 'kruger' || reserve.id === 'okavango')
                ) {
                  return false;
                }
              }
              return true;
            })
            .map((reserve) => {
              const isHovered = hoveredAkpNode?.id === reserve.id;
              const reserveLabel = reserve.name.length > 22 ? reserve.name.substring(0, 20) + '…' : reserve.name;
              const pillWidth = Math.max(300, reserveLabel.length * 24 + 80);
              const offsetX = reserve.labelOffset?.x ?? 0;
              const offsetY = reserve.labelOffset?.y ?? 68;
              const hasOffset = Math.abs(offsetX) > 40 || Math.abs(offsetY) > 50;

              return (
                <g
                  key={`akp-reserve-${reserve.id}`}
                  transform={`translate(${reserve.x}, ${reserve.y})`}
                  className="cursor-pointer group"
                  onMouseEnter={(e) => {
                    e.stopPropagation();
                    onHoverAkpNode?.(reserve, e);
                  }}
                  onMouseLeave={(e) => {
                    e.stopPropagation();
                    onHoverAkpNode?.(null);
                  }}
                >
                  {/* Generous Hitbox */}
                  <circle cx="0" cy="0" r="120" fill="transparent" />

                  {/* Glowing Radar Halo */}
                  <circle
                    cx="0"
                    cy="0"
                    r={isHovered ? '56' : '36'}
                    fill="#10b981"
                    fillOpacity={isHovered ? '0.45' : '0.22'}
                    stroke="#059669"
                    strokeWidth="3.5"
                    strokeDasharray="6 4"
                    className="transition-all duration-200"
                  />
                  {/* Core Marker */}
                  <circle
                    cx="0"
                    cy="0"
                    r={isHovered ? '26' : '18'}
                    fill="#059669"
                    stroke="#ffffff"
                    strokeWidth="4.5"
                    className="transition-all duration-200 shadow-xl"
                  />
                  {/* Clean Tree Vector Icon Path */}
                  <path
                    d="M0 -10 L7 0 L3 0 L8 8 L-8 8 L-3 0 L-7 0 Z M-1.5 8 L-1.5 12 L1.5 12 L1.5 8 Z"
                    fill="#ffffff"
                    transform="scale(1.1)"
                  />
                  {/* Dynamic Offset Pill Label with Leader Line */}
                  <g transform={`translate(${offsetX}, ${offsetY})`} className="cursor-pointer">
                    {hasOffset && (
                      <line
                        x1={-offsetX * 0.7}
                        y1={-offsetY * 0.7}
                        x2={0}
                        y2={0}
                        stroke="#059669"
                        strokeWidth="3.5"
                        strokeDasharray="6 4"
                        opacity="0.85"
                      />
                    )}
                    <rect
                      x={-pillWidth / 2}
                      y="-26"
                      width={pillWidth}
                      height="52"
                      rx="26"
                      fill="#064e3b"
                      fillOpacity="0.96"
                      stroke="#34d399"
                      strokeWidth="3"
                    />
                    <text
                      x="0"
                      y="10"
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="34"
                      fontFamily="sans-serif"
                      fontWeight="800"
                      letterSpacing="0.02em"
                    >
                      {reserveLabel}
                    </text>
                  </g>
                </g>
              );
            })}
        </g>
      )}

      {/* European Commission AKP Clean Energy Infrastructure & Major Dams Layer */}
      {showPowerPlants && (
        <g id="akp-power-plants-layer" className="transition-opacity duration-300 pointer-events-auto">
          {AKP_INFRASTRUCTURE_POINTS
            .filter((plant) => {
              // Deduplicate if counterpart is already active in ThematicOverlaysLayer
              if (showThematicOverlays && (activeThematicTheme === 'all' || activeThematicTheme === 'energy_infra')) {
                if (
                  layerVisibility?.growthNodes !== false &&
                  (plant.id === 'gerd' || plant.id === 'noor' || plant.id === 'benban' || plant.id === 'turkana')
                ) {
                  return false;
                }
              }
              return true;
            })
            .map((plant) => {
              const isHovered = hoveredAkpNode?.id === plant.id;
              const isSolar = plant.type === 'solar';
              const isWind = plant.type === 'wind';
              const isGeo = plant.type === 'geothermal';
              const markerBg = isSolar ? '#f59e0b' : isWind ? '#0284c7' : isGeo ? '#dc2626' : '#0891b2';
              const ringColor = isSolar ? '#fbbf24' : isWind ? '#38bdf8' : isGeo ? '#f87171' : '#22d3ee';
              const capText = plant.capacity;
              const pillWidth = Math.max(260, capText.length * 24 + 60);
              const offsetX = plant.labelOffset?.x ?? 0;
              const offsetY = plant.labelOffset?.y ?? -60;
              const hasOffset = Math.abs(offsetX) > 40 || Math.abs(offsetY) > 50;

              return (
                <g
                  key={`akp-power-${plant.id}`}
                  transform={`translate(${plant.x}, ${plant.y})`}
                  className="cursor-pointer group"
                  onMouseEnter={(e) => {
                    e.stopPropagation();
                    onHoverAkpNode?.(plant, e);
                  }}
                  onMouseLeave={(e) => {
                    e.stopPropagation();
                    onHoverAkpNode?.(null);
                  }}
                >
                  {/* Generous Hitbox */}
                  <circle cx="0" cy="0" r="120" fill="transparent" />

                  {/* Kinetic Pulse Ring */}
                  <circle
                    cx="0"
                    cy="0"
                    r={isHovered ? '58' : '38'}
                    fill={markerBg}
                    fillOpacity={isHovered ? '0.45' : '0.22'}
                    stroke={ringColor}
                    strokeWidth="3.5"
                    strokeDasharray="6 4"
                    className="transition-all duration-200"
                  />
                  {/* Core Power Node */}
                  <circle
                    cx="0"
                    cy="0"
                    r={isHovered ? '26' : '18'}
                    fill={markerBg}
                    stroke="#ffffff"
                    strokeWidth="4.5"
                    className="transition-all duration-200 shadow-xl"
                  />
                  {/* Lightning Bolt Glyph */}
                  <path
                    d="M1 -10 L-7 1 L0 1 L-1 10 L7 -1 L0 -1 Z"
                    fill="#ffffff"
                    transform="scale(1.1)"
                  />
                  {/* Capacity Label Tag with Dynamic Leader Line */}
                  <g transform={`translate(${offsetX}, ${offsetY})`} className="cursor-pointer">
                    {hasOffset && (
                      <line
                        x1={-offsetX * 0.7}
                        y1={-offsetY * 0.7}
                        x2={0}
                        y2={0}
                        stroke={ringColor}
                        strokeWidth="3.5"
                        strokeDasharray="6 4"
                        opacity="0.85"
                      />
                    )}
                    <rect
                      x={-pillWidth / 2}
                      y="-26"
                      width={pillWidth}
                      height="52"
                      rx="26"
                      fill="#0f172a"
                      fillOpacity="0.96"
                      stroke={ringColor}
                      strokeWidth="3"
                    />
                    <text
                      x="0"
                      y="10"
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="34"
                      fontFamily="monospace"
                      fontWeight="900"
                      letterSpacing="0.02em"
                    >
                      {capText}
                    </text>
                  </g>
                </g>
              );
            })}
        </g>
      )}

      {/* Dynamic Animated Overlays for AKP Thematic Groupings */}
      {showThematicOverlays && (
        <Suspense fallback={null}>
          <ThematicOverlaysLayer
            activeThematicTheme={activeThematicTheme}
            layerVisibility={layerVisibility}
            hoveredThematicItem={hoveredThematicItem}
            onHoverThematicItem={onHoverThematicItem}
            onClickThematicItem={onClickThematicItem}
          />
        </Suspense>
      )}

      {middleSlot}

      {/* Intertropical Convergence Zone (ITCZ) Seasonal Oscillation Overlay */}
      {showItcz && (
        <g id="itcz-oscillation-layer" className="pointer-events-none select-none">
          {/* July Boreal Summer Monsoon Ingress Band */}
          <path
            d="M 100 2150 C 600 2050, 1200 1850, 1800 1800 C 2400 1750, 3100 1950, 3800 2300 C 4400 2600, 5000 2400, 5600 2200 L 5600 2350 C 5000 2550, 4400 2750, 3800 2450 C 3100 2100, 2400 1900, 1800 1950 C 1200 2000, 600 2200, 100 2300 Z"
            fill="#06b6d4"
            fillOpacity="0.14"
          />
          <path
            d="M 100 2150 C 600 2050, 1200 1850, 1800 1800 C 2400 1750, 3100 1950, 3800 2300 C 4400 2600, 5000 2400, 5600 2200"
            fill="none"
            stroke="#0891b2"
            strokeWidth="5"
            strokeDasharray="24 14"
            opacity="0.85"
          />
          <g transform="translate(1820, 1720)">
            <rect x="0" y="0" width="480" height="52" rx="12" fill="#ffffff" stroke="#0891b2" strokeWidth="2" opacity="0.96" />
            <circle cx="28" cy="26" r="7" fill="#0891b2" />
            <text x="252" y="32" textAnchor="middle" fill="#0e7490" fontSize="22" fontFamily="monospace" fontWeight="900">
              {ed('map_ov.itcz_jul')}
            </text>
          </g>

          {/* January Austral Summer Convergence Band */}
          <path
            d="M 400 3100 C 1000 3150, 1600 3300, 2200 3600 C 2800 3900, 3400 4250, 4000 4400 C 4600 4550, 5100 4500, 5600 4400 L 5600 4550 C 5100 4650, 4600 4700, 4000 4550 C 3400 4400, 2800 4050, 2200 3750 C 1600 3450, 1000 3300, 400 3250 Z"
            fill="#3b82f6"
            fillOpacity="0.14"
          />
          <path
            d="M 400 3100 C 1000 3150, 1600 3300, 2200 3600 C 2800 3900, 3400 4250, 4000 4400 C 4600 4550, 5100 4500, 5600 4400"
            fill="none"
            stroke="#2563eb"
            strokeWidth="5"
            strokeDasharray="24 14"
            opacity="0.85"
          />
          <g transform="translate(2520, 4050)">
            <rect x="0" y="0" width="490" height="52" rx="12" fill="#ffffff" stroke="#2563eb" strokeWidth="2" opacity="0.96" />
            <circle cx="28" cy="26" r="7" fill="#2563eb" />
            <text x="256" y="32" textAnchor="middle" fill="#1d4ed8" fontSize="22" fontFamily="monospace" fontWeight="900">
              {ed('map_ov.itcz_jan')}
            </text>
          </g>
        </g>
      )}

      {/* Solar Terminator Twilight Isochron Curve */}
      {showSolarTerminator && (
        <g id="solar-terminator-layer" className="pointer-events-none select-none">
          <path
            d="M 1800 -1000 C 2200 500, 2600 1800, 2900 2933 C 3200 4100, 3600 5200, 4000 7000 L 7000 7000 L 7000 -1000 Z"
            fill="#0f172a"
            fillOpacity="0.22"
          />
          <path
            d="M 1800 -1000 C 2200 500, 2600 1800, 2900 2933 C 3200 4100, 3600 5200, 4000 7000"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="4"
            strokeDasharray="18 10"
            opacity="0.9"
          />
          <g transform="translate(2620, 2890)">
            <rect x="0" y="0" width="540" height="52" rx="12" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" opacity="0.96" />
            <circle cx="30" cy="26" r="9" fill="none" stroke="#fbbf24" strokeWidth="2.5" />
            <path d="M 30 17 A 9 9 0 0 1 30 35 Z" fill="#fbbf24" />
            <text x="284" y="33" textAnchor="middle" fill="#fbbf24" fontSize="22" fontFamily="monospace" fontWeight="900">
              {ed('map_ov.terminator')}
            </text>
          </g>
        </g>
      )}
    </>
  );
};

export default AfricaMapFinalOverlays;
