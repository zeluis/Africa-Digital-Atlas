import React from 'react';
import type { RegionalRouteFlow } from '../../data/slaveVoyagesTypes';
import { AfricaVectorContinent } from '../common/AfricaVectorContinent';
import {
  projectCoord,
  SOUTH_AMERICA_PATH,
  NORTH_AMERICA_PATH,
  CUBA_PATH,
  HISPANIOLA_PATH,
  JAMAICA_PATH,
  PUERTO_RICO_PATH,
  BAHAMAS_PATH,
  LESSER_ANTILLES_PATH,
  EUROPE_MAINLAND_PATH,
  GREAT_BRITAIN_PATH,
  IRELAND_PATH,
  BALEARIC_PATH,
  SARDINIA_CORSICA_PATH,
  SICILY_PATH,
  EMBARKATION_ZONES,
  TRADE_WINDS,
  TradeWindVector,
  HISTORIC_RIVERS,
  HISTORIC_INTERNAL_BOUNDARIES,
  INTERNATIONAL_BORDERS_PATH,
} from './atlanticMapGeometry';
import {
  COASTAL_ANCHORS,
  SEASON_DURATION_MULTIPLIERS,
  getFlowEpochMultiplier,
  localizeCoastalVolume,
  localizeFlowRegion,
  localizeTradeWindDesc,
  localizeTradeWindName,
  type CoastalAnchorNode,
  type FlowSeasonId,
} from './atlanticFlowMapConfig';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface AtlanticFlowMapSvgLayersProps {
  viewBox: { x: number; y: number; w: number; h: number };
  showContinents: boolean;
  showTradeWinds: boolean;
  showPorts: boolean;
  filteredRoutes: RegionalRouteFlow[];
  selectedRouteId?: string;
  hoveredRoute: RegionalRouteFlow | null;
  hoveredNode: CoastalAnchorNode | null;
  playbackYear: number;
  selectedSeason: FlowSeasonId;
  prefersReducedMotion: boolean;
  isDocumentHidden: boolean;
  getMortalityStroke: (mortality: number) => string;
  onSelectRoute?: (route: RegionalRouteFlow) => void;
  onHoverRoute: React.Dispatch<React.SetStateAction<RegionalRouteFlow | null>>;
  onHoverNode: React.Dispatch<React.SetStateAction<CoastalAnchorNode | null>>;
  onHoverWind: React.Dispatch<React.SetStateAction<TradeWindVector | null>>;
}

export const AtlanticFlowMapSvgLayers: React.FC<AtlanticFlowMapSvgLayersProps> = ({
  viewBox,
  showContinents,
  showTradeWinds,
  showPorts,
  filteredRoutes,
  selectedRouteId,
  hoveredRoute,
  hoveredNode,
  playbackYear,
  selectedSeason,
  prefersReducedMotion,
  isDocumentHidden,
  getMortalityStroke,
  onSelectRoute,
  onHoverRoute,
  onHoverNode,
  onHoverWind,
}) => {
  const _er = useLocaleNamespace('editorial');
  const fl = (k: string) => _er(`flw.${k}`);
  return (
  <svg
    viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
    className="w-full h-full block svg-crisp-geometry"
  >
    <defs>
      <filter id="flowGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
      <radialGradient id="photonGlowGradient" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
        <stop offset="40%" stopColor="#38BDF8" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Background Canvas */}
    <rect width="1000" height="580" fill="#FAF6EE" className="dark:[fill:#090d16]" />

    {/* Hairline Oceanic Graticule Lines */}
    <g className="graticule-layer opacity-25" stroke="#0284C7" strokeWidth="0.5" strokeDasharray="4 4">
      <line x1="0" y1="290" x2="1000" y2="290" /> {/* Equator */}
      <line x1="0" y1="165" x2="1000" y2="165" /> {/* Tropic of Cancer */}
      <line x1="0" y1="415" x2="1000" y2="415" /> {/* Tropic of Capricorn */}
      <line x1="680" y1="0" x2="680" y2="580" /> {/* Prime Meridian */}
    </g>

    {/* Continental Landmasses */}
    {showContinents && (
      <g className="continents-layer">
        {/* Americas */}
        <path d={SOUTH_AMERICA_PATH} fill="#E8DFCE" className="dark:[fill:#18181b]" stroke="#D8CCB5" strokeWidth="1" />
        <path d={NORTH_AMERICA_PATH} fill="#E8DFCE" className="dark:[fill:#18181b]" stroke="#D8CCB5" strokeWidth="1" />
        <path d={CUBA_PATH} fill="#E8DFCE" className="dark:[fill:#18181b]" stroke="#D8CCB5" strokeWidth="1" />
        <path d={HISPANIOLA_PATH} fill="#E8DFCE" className="dark:[fill:#18181b]" stroke="#D8CCB5" strokeWidth="1" />
        <path d={JAMAICA_PATH} fill="#E8DFCE" className="dark:[fill:#18181b]" stroke="#D8CCB5" strokeWidth="1" />
        <path d={PUERTO_RICO_PATH} fill="#E8DFCE" className="dark:[fill:#18181b]" stroke="#D8CCB5" strokeWidth="1" />
        <path d={BAHAMAS_PATH} fill="#E8DFCE" className="dark:[fill:#18181b]" stroke="#D8CCB5" strokeWidth="1" />
        <path d={LESSER_ANTILLES_PATH} fill="#E8DFCE" className="dark:[fill:#18181b]" stroke="#D8CCB5" strokeWidth="1" />

        {/* Europe */}
        <path d={EUROPE_MAINLAND_PATH} fill="#E8DFCE" className="dark:[fill:#18181b]" stroke="#D8CCB5" strokeWidth="1" />
        <path d={GREAT_BRITAIN_PATH} fill="#E8DFCE" className="dark:[fill:#18181b]" stroke="#D8CCB5" strokeWidth="1" />
        <path d={IRELAND_PATH} fill="#E8DFCE" className="dark:[fill:#18181b]" stroke="#D8CCB5" strokeWidth="1" />
        <path d={BALEARIC_PATH} fill="#E8DFCE" className="dark:[fill:#18181b]" stroke="#D8CCB5" strokeWidth="1" />
        <path d={SARDINIA_CORSICA_PATH} fill="#E8DFCE" className="dark:[fill:#18181b]" stroke="#D8CCB5" strokeWidth="1" />
        <path d={SICILY_PATH} fill="#E8DFCE" className="dark:[fill:#18181b]" stroke="#D8CCB5" strokeWidth="1" />

        {/* Africa Landmass & Madagascar via curated AfricaVectorContinent */}
        <AfricaVectorContinent
          x="555"
          y="125"
          width="440"
          height="435"
          mode="embarkation_zones"
          theme="embarkation"
          strokeWidth={1.2}
        />

        {/* International Boundaries & Rivers */}
        <path d={INTERNATIONAL_BORDERS_PATH} fill="none" stroke="#DCD3C1" strokeWidth="0.6" strokeDasharray="2 2" />
        {HISTORIC_INTERNAL_BOUNDARIES.map(b => (
          <path key={b.id} d={b.path} fill="none" stroke="#DCD3C1" strokeWidth="0.5" strokeDasharray="3 3" />
        ))}
        {HISTORIC_RIVERS.map(r => (
          <path key={r.id} d={r.path} fill="none" stroke="#38BDF8" strokeWidth="0.9" opacity="0.6" />
        ))}

        {/* Nautical Compass Rose (N • POLARIS) */}
        <g transform="translate(360, 105)" className="select-none pointer-events-none">
          <circle cx="0" cy="0" r="28" fill="#FAF6EE" stroke="#C2410C" strokeWidth="1.5" opacity="0.9" className="dark:[fill:#18181b]" />
          <circle cx="0" cy="0" r="22" fill="none" stroke="#C2410C" strokeWidth="0.75" strokeDasharray="2 2" opacity="0.6" />
          <path d="M 0 -26 L 5 -8 L 26 0 L 5 8 L 0 26 L -5 8 L -26 0 L -5 -8 Z" fill="#C2410C" opacity="0.85" />
          <path d="M 0 -26 L 0 26 M -26 0 L 26 0" stroke="#FAF6EE" strokeWidth="1" />
          <text x="0" y="-31" textAnchor="middle" fill="#C2410C" fontSize="8.5" fontFamily="serif" fontWeight="bold">{fl('svg_polaris')}</text>
          <text x="-34" y="3" textAnchor="middle" fill="#78716C" fontSize="7" fontFamily="mono">{fl('svg_w')}</text>
          <text x="34" y="3" textAnchor="middle" fill="#78716C" fontSize="7" fontFamily="mono">{fl('svg_e')}</text>
          <text x="0" y="36" textAnchor="middle" fill="#78716C" fontSize="7" fontFamily="mono">{fl('svg_s')}</text>
        </g>

        {/* Continental & Ocean Typography Labels */}
        <g className="select-none pointer-events-none font-serif">
          <text x="140" y="175" fill="#1C1917" className="dark:[fill:#F6F4EE]" fontSize="13" fontWeight="bold" letterSpacing="1.5">{fl('svg_na')}</text>
          <text x="140" y="187" fill="#0284C7" fontSize="8" fontFamily="mono" fontWeight="bold">{fl('svg_na_sub')}</text>

          <text x="185" y="318" fill="#0369A1" fontSize="10" fontStyle="italic" letterSpacing="2" opacity="0.7">{fl('svg_carib')}</text>

          <text x="230" y="400" fill="#1C1917" className="dark:[fill:#F6F4EE]" fontSize="13" fontWeight="bold" letterSpacing="1.5">{fl('svg_sa')}</text>
          <text x="230" y="412" fill="#0284C7" fontSize="8" fontFamily="mono" fontWeight="bold">{fl('svg_sa_sub')}</text>

          <text x="360" y="225" fill="#78716C" className="dark:[fill:#A8A29E]" fontSize="10" fontStyle="italic" letterSpacing="3" opacity="0.6">{fl('svg_natl')}</text>
          <text x="410" y="490" fill="#78716C" className="dark:[fill:#A8A29E]" fontSize="10" fontStyle="italic" letterSpacing="3" opacity="0.6">{fl('svg_satl')}</text>

          <text x="570" y="260" fill="#1C1917" className="dark:[fill:#F6F4EE]" fontSize="14" fontWeight="bold" letterSpacing="1.5">{fl('svg_africa')}</text>
          <text x="570" y="272" fill="#C2410C" className="dark:[fill:#FB923C]" fontSize="8.5" fontFamily="mono" fontWeight="bold">{fl('svg_africa_sub')}</text>
        </g>

        {/* Scale Bar at Bottom Left */}
        <g transform="translate(50, 535)" className="select-none pointer-events-none">
          <rect x="0" y="0" width="130" height="22" fill="#FAF6EE" stroke="#DCD3C1" strokeWidth="0.75" rx="4" opacity="0.85" className="dark:[fill:#18181b] dark:stroke-zinc-800" />
          <line x1="10" y1="11" x2="120" y2="11" stroke="#57534E" strokeWidth="1.5" />
          <line x1="10" y1="7" x2="10" y2="15" stroke="#57534E" strokeWidth="1.5" />
          <line x1="65" y1="8" x2="65" y2="14" stroke="#57534E" strokeWidth="1" />
          <line x1="120" y1="7" x2="120" y2="15" stroke="#57534E" strokeWidth="1.5" />
          <text x="10" y="20" fill="#78716C" fontSize="7" fontFamily="mono">0</text>
          <text x="65" y="20" textAnchor="middle" fill="#78716C" fontSize="7" fontFamily="mono">{fl('svg_nm500')}</text>
          <text x="120" y="20" textAnchor="end" fill="#78716C" fontSize="7" fontFamily="mono">{fl('svg_nm1000')}</text>
        </g>
      </g>
    )}

    {/* Embarkation Zones */}
    <g className="embarkation-zones">
      {EMBARKATION_ZONES.map((zone) => {
        const pathD = zone.polygonCoords.map(([lat, lng], i) => {
          const [px, py] = projectCoord(lat, lng);
          return `${i === 0 ? 'M' : 'L'} ${px} ${py}`;
        }).join(' ') + ' Z';

        return (
          <path
            key={zone.id}
            d={pathD}
            fill={zone.color}
            fillOpacity="0.14"
            stroke={zone.color}
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
        );
      })}
    </g>

    {/* Trade Wind Vector Arcs */}
    {showTradeWinds && (
      <g className="trade-winds-layer pointer-events-auto">
        {TRADE_WINDS.map(wind => {
          const [x1, y1] = projectCoord(wind.startLat, wind.startLng);
          const [cx, cy] = projectCoord(wind.ctrlLat, wind.ctrlLng);
          const [x2, y2] = projectCoord(wind.endLat, wind.endLng);

          return (
            <g
              key={wind.id}
              tabIndex={0}
              role="button"
              aria-label={fl('svg_wind_aria')
                .replace('{name}', localizeTradeWindName(wind, fl))
                .replace('{desc}', localizeTradeWindDesc(wind, fl))}
              className="cursor-pointer group focus:outline-none"
              onMouseDown={(e) => e.stopPropagation()}
              onMouseEnter={() => onHoverWind(wind)}
              onMouseLeave={() => onHoverWind(null)}
              onFocus={() => onHoverWind(wind)}
              onBlur={() => onHoverWind((prev) => (prev?.id === wind.id ? null : prev))}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  onHoverWind((prev) => (prev?.id === wind.id ? null : wind));
                }
              }}
            >
              <path
                d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                fill="none"
                stroke="transparent"
                strokeWidth="10"
              />
              <path
                d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                fill="none"
                stroke={wind.color}
                strokeWidth="2.5"
                strokeDasharray="6 4"
                strokeOpacity="0.75"
                className="transition-all group-hover:[stroke-width:4] group-focus-visible:[stroke-width:4]"
              />
            </g>
          );
        })}
      </g>
    )}

    {/* Transatlantic Geodesic Flow Arcs */}
    <g className="geodesic-flows-layer pointer-events-auto">
      {filteredRoutes.map((route, rIdx) => {
        const [x1, y1] = projectCoord(route.sourceCoords[0], route.sourceCoords[1]);
        const [x2, y2] = projectCoord(route.targetCoords[0], route.targetCoords[1]);

        const midX = (x1 + x2) / 2 + (y1 - y2) * 0.16;
        const midY = (y1 + y2) / 2 - Math.abs(x1 - x2) * 0.14;

        const isHovered = hoveredRoute?.id === route.id;
        const isSelected = selectedRouteId === route.id;

        const epochMultiplier = getFlowEpochMultiplier(route.targetRegion, playbackYear);

        const baseWidth = Math.max(2.5, Math.min(16, (route.embarkedCount / 5694200) * 16));
        const volumeWidth = baseWidth * epochMultiplier;
        const strokeColor = getMortalityStroke(route.avgMortalityRate);

        const seasonMult = SEASON_DURATION_MULTIPLIERS[selectedSeason];
        const baseDur = 4.2 + (rIdx % 4) * 0.7;
        const animatedDur = baseDur * seasonMult;

        return (
          <g
            key={route.id}
            tabIndex={0}
            role="button"
            aria-pressed={isSelected}
            aria-label={fl('svg_route_aria')
              .replace('{from}', localizeFlowRegion(route.sourceRegion, fl))
              .replace('{to}', localizeFlowRegion(route.targetRegion, fl))
              .replace('{emb}', (route.embarkedCount / 1000).toFixed(0))
              .replace('{mort}', route.avgMortalityRate.toFixed(1))}
            className="cursor-pointer transition-all duration-300 group focus:outline-none"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={() => onSelectRoute && onSelectRoute(route)}
            onMouseEnter={() => onHoverRoute(route)}
            onMouseLeave={() => onHoverRoute(null)}
            onFocus={() => onHoverRoute(route)}
            onBlur={() => onHoverRoute((prev) => (prev?.id === route.id ? null : prev))}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                onHoverRoute(route);
                onSelectRoute?.(route);
              }
            }}
          >
            {(isHovered || isSelected) && (
              <path
                d={`M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`}
                fill="none"
                stroke={strokeColor}
                strokeWidth={volumeWidth + 10}
                strokeOpacity="0.4"
                filter="url(#flowGlow)"
              />
            )}

            <path
              d={`M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`}
              fill="none"
              stroke={strokeColor}
              strokeWidth={isHovered ? volumeWidth + 3 : volumeWidth}
              strokeOpacity={isHovered || isSelected ? 0.95 : Math.max(0.3, 0.8 * epochMultiplier)}
              strokeLinecap="round"
            />

            {/* Photon Particles (gated by reduced-motion & active tab visibility) */}
            {!prefersReducedMotion && !isDocumentHidden && (
              <g className="pointer-events-none">
                <g>
                  <circle cx="0" cy="0" r={isHovered ? '6.8' : '5.0'} fill="url(#photonGlowGradient)" />
                  <circle cx="0" cy="0" r={isHovered ? '2.4' : '1.8'} fill="#FFFFFF" />
                  <animateMotion
                    path={`M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`}
                    dur={`${animatedDur}s`}
                    repeatCount="indefinite"
                  />
                </g>
                {(route.embarkedCount > 400000 || isHovered) && (
                  <g>
                    <circle cx="0" cy="0" r={isHovered ? '5.4' : '4.0'} fill="url(#photonGlowGradient)" />
                    <circle cx="0" cy="0" r={isHovered ? '2.0' : '1.5'} fill="#FFFFFF" />
                    <animateMotion
                      path={`M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`}
                      dur={`${animatedDur}s`}
                      begin={`${animatedDur / 2}s`}
                      repeatCount="indefinite"
                    />
                  </g>
                )}
              </g>
            )}

            {(isHovered || isSelected || (route.embarkedCount > 1500000 && epochMultiplier > 0.5)) && (
              <g transform={`translate(${midX}, ${midY})`} className="pointer-events-none">
                <rect x="-30" y="-9" width="60" height="18" rx="4" fill="#FAF6EE" className="dark:[fill:#020617]" stroke={strokeColor} strokeWidth="1.2" opacity="0.96" />
                <text x="0" y="3.5" textAnchor="middle" fill="#1C1917" className="dark:[fill:#ffffff]" fontSize="8" fontFamily="monospace" fontWeight="900">
                  {(route.embarkedCount / 1000000).toFixed(2)}M
                </text>
              </g>
            )}
          </g>
        );
      })}
    </g>

    {/* Coastal Anchor Port Pins */}
    {showPorts && (
      <g className="coastal-ports-layer pointer-events-auto">
        {COASTAL_ANCHORS.map((port, idx) => {
          const [x, y] = projectCoord(port.lat, port.lng);
          const isAfrican = port.type === 'african-port';
          const isAmerican = port.type === 'american-port';
          const isPortHovered = hoveredNode?.name === port.name;

          const fillColor = isAfrican ? '#059669' : isAmerican ? '#0284C7' : '#D97706';
          const portDisplayName = port.name.split(' (')[0];
          const pillWidth = Math.max(50, portDisplayName.length * 6.0 + 16);
          const isWest = isAmerican;
          const pillX = isWest ? x - pillWidth - 10 : x + 10;
          const pillY = y - 9;

          return (
            <g
              key={`port-${idx}`}
              tabIndex={0}
              role="button"
              aria-label={fl('svg_port_aria')
                .replace('{name}', port.name)
                .replace('{region}', localizeFlowRegion(port.region, fl))
                .replace('{vol}', localizeCoastalVolume(port.volume, fl))}
              className="cursor-pointer transition-transform hover:scale-110 [transform-box:fill-box] origin-center focus:outline-none"
              onMouseDown={(e) => e.stopPropagation()}
              onMouseEnter={() => onHoverNode(port)}
              onMouseLeave={() => onHoverNode(null)}
              onFocus={() => onHoverNode(port)}
              onBlur={() => onHoverNode((prev) => (prev?.name === port.name ? null : prev))}
              onClick={(e) => {
                e.stopPropagation();
                onHoverNode(port);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  onHoverNode((prev) => (prev?.name === port.name ? null : port));
                }
              }}
            >
              <circle
                cx={x}
                cy={y}
                r={isPortHovered ? 6.5 : 4.0}
                fill={fillColor}
                stroke="#FAF6EE"
                strokeWidth="1.5"
              />

              {(isPortHovered || isAfrican || isAmerican) && (
                <g className="pointer-events-none transition-opacity duration-150">
                  <rect
                    x={pillX}
                    y={pillY}
                    width={pillWidth}
                    height={18}
                    rx={5}
                    fill="#FAF6EE"
                    className="dark:[fill:#020617]"
                    stroke={fillColor}
                    strokeWidth={isPortHovered ? 1.5 : 1}
                    opacity={0.92}
                  />
                  <text
                    x={pillX + pillWidth / 2}
                    y={pillY + 12}
                    textAnchor="middle"
                    fill="#1C1917"
                    className="dark:[fill:#ffffff]"
                    fontSize="8"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    {portDisplayName}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </g>
    )}
  </svg>
  );
};
