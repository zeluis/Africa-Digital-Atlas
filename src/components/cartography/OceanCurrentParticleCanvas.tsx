import React, { useEffect, useRef, useState } from 'react';
import { useAnimationActive } from '../../hooks/useAnimationActive';
import { 
  OceanCurrentDef, 
  SeasonalWindRegime 
} from '../../data/archivalCartographyData';
import { Compass } from 'lucide-react';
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
  INTERNATIONAL_BORDERS_PATH,
  HISTORIC_RIVERS,
  useAtlanticPathsLoaded
} from '../slaveVoyages/atlanticMapGeometry';
import { AfricaVectorContinent } from '../common/AfricaVectorContinent';
import { AFRICA_FINAL_TRANSFORM } from '../../data/africaFinalGeometry';
import {
  HydrodynamicSeasonId,
  evaluateTradeWindVector,
  evaluateOceanCurrentVector,
} from '../../services/oceanHydrodynamicsService';
import {
  VIRTUAL_WIDTH,
  VIRTUAL_HEIGHT,
  VIRTUAL_MIN_Y,
  startOceanParticleSimulation,
} from './oceanParticlePhysics';

export interface TelemetryData {
  lat: number;
  lng: number;
  windName?: string;
  currentName?: string;
  flowSpeed?: string;
}

export interface OceanCurrentParticleCanvasProps {
  activeSeasonId: HydrodynamicSeasonId;
  showCurrents?: boolean;
  showWinds?: boolean;
  isPlaying?: boolean;
  speedMultiplier?: number;
  particleDensity?: 'low' | 'medium' | 'high';
  theme?: 'dark' | 'light';
  className?: string;
  onSelectCurrent?: (current: OceanCurrentDef) => void;
  onTelemetryChange?: (telemetry: TelemetryData | null) => void;
}

import { NAUTICAL_PORTS, useNauticalPortsLoaded, type NauticalPortItem } from './nauticalPortsData';
import { OceanCurrentPortDossier } from './OceanCurrentPortDossier';
export { NAUTICAL_PORTS, type NauticalPortItem };

const OceanCurrentParticleCanvasComponent: React.FC<OceanCurrentParticleCanvasProps> = ({
  activeSeasonId,
  showCurrents = true,
  showWinds = true,
  isPlaying = true,
  speedMultiplier = 1.0,
  particleDensity = 'medium',
  theme = 'dark',
  className = '',
  onSelectCurrent,
  onTelemetryChange
}) => {
  useAtlanticPathsLoaded();
  useNauticalPortsLoaded();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastTelemetryTimeRef = useRef<number>(0);
  
  // Interactive port selection & pinned dossier state
  const [hoveredPort, setHoveredPort] = useState<NauticalPortItem | null>(null);
  const [pinnedPort, setPinnedPort] = useState<NauticalPortItem | null>(null);

  // Dynamic references for canvas render loop
  const activeSeasonRef = useRef<HydrodynamicSeasonId>(activeSeasonId);
  const prevSeasonRef = useRef<HydrodynamicSeasonId>(activeSeasonId);
  const transitionTimeRef = useRef<number>(1.0);

  const showCurrentsRef = useRef(showCurrents);
  const showWindsRef = useRef(showWinds);
  const speedMultRef = useRef(speedMultiplier);
  const densityRef = useRef(particleDensity);
  const isPlayingRef = useRef(isPlaying);
  const themeRef = useRef(theme);
  const wakeLoopRef = useRef<(() => void) | null>(null);
  const { stateRef: animationStateRef } = useAnimationActive(canvasRef, {
    threshold: 0.05,
    enabled: isPlaying,
    onActiveChange: () => {
      wakeLoopRef.current?.();
    },
  });

  useEffect(() => {
    if (activeSeasonRef.current !== activeSeasonId) {
      prevSeasonRef.current = activeSeasonRef.current;
      activeSeasonRef.current = activeSeasonId;
      transitionTimeRef.current = 0.0;
    }
  }, [activeSeasonId]);

  useEffect(() => {
    showCurrentsRef.current = showCurrents;
  }, [showCurrents]);

  useEffect(() => {
    showWindsRef.current = showWinds;
  }, [showWinds]);

  useEffect(() => {
    speedMultRef.current = speedMultiplier;
  }, [speedMultiplier]);

  useEffect(() => {
    densityRef.current = particleDensity;
  }, [particleDensity]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
    if (isPlaying) {
      wakeLoopRef.current?.();
    }
  }, [isPlaying]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  // Purely detached pointer move: updates parent telemetry via lightweight RAF/time throttle with ZERO canvas re-renders
  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!onTelemetryChange || !containerRef.current) return;
    const now = performance.now();
    if (now - lastTelemetryTimeRef.current < 60) return;
    lastTelemetryTimeRef.current = now;

    const rect = containerRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;

    const virtX = relX * VIRTUAL_WIDTH;
    const virtY = VIRTUAL_MIN_Y + relY * VIRTUAL_HEIGHT;

    const lng = -105 + (virtX / 1000) * 157;
    const lat = 58 - (virtY / 580) * 96;

    if (lat >= -45 && lat <= 65 && lng >= -105 && lng <= 50) {
      const wVec = evaluateTradeWindVector(lat, lng, activeSeasonRef.current);
      const cVec = evaluateOceanCurrentVector(lat, lng, activeSeasonRef.current);
      onTelemetryChange({
        lat,
        lng,
        windName: wVec.name,
        currentName: cVec.name,
        flowSpeed: `${(wVec.force * 9.5).toFixed(1)} kn`
      });
    } else {
      onTelemetryChange(null);
    }
  };

  const handlePointerLeave = () => {
    if (onTelemetryChange) {
      onTelemetryChange(null);
    }
  };

  // High-Performance GPU-Accelerated Particle Animation Loop (Mounted ONCE)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const simulation = startOceanParticleSimulation(canvas, {
      activeSeasonRef,
      prevSeasonRef,
      transitionTimeRef,
      showCurrentsRef,
      showWindsRef,
      speedMultRef,
      densityRef,
      isPlayingRef,
      themeRef,
      animationStateRef,
    });
    if (!simulation) return;
    wakeLoopRef.current = simulation.syncLoop;
    return () => {
      wakeLoopRef.current = null;
      simulation.destroy();
    };
  }, []);

  const isLight = theme === 'light';
  const activePort = pinnedPort || hoveredPort;

  return (
    <div 
      ref={containerRef} 
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative w-full h-full min-h-[550px] overflow-hidden select-none transition-colors duration-300 ${
        isLight ? 'bg-parchment-cream' : 'bg-[#040914]'
      } ${className}`}
    >
      {/* 1. Base SVG Cartographic Vector Landmasses & Navigation Grid */}
      <svg
        viewBox="0 -120 1000 700"
        className="absolute inset-0 w-full h-full pointer-events-none"
        preserveAspectRatio="none"
      >
        <defs>
          <radialGradient id="hydroOceanGlowDark" cx="45%" cy="50%" r="65%">
            <stop offset="0%" stopColor="#0B162C" />
            <stop offset="60%" stopColor="#060E1C" />
            <stop offset="100%" stopColor="#030710" />
          </radialGradient>

          <radialGradient id="hydroOceanGlowLight" cx="45%" cy="50%" r="65%">
            <stop offset="0%" stopColor="#FBF9F4" />
            <stop offset="60%" stopColor="#F5EFE6" />
            <stop offset="100%" stopColor="#EFE5D5" />
          </radialGradient>

          <pattern id="hydroGraticuleGridDark" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#1E293B" strokeWidth="0.5" strokeDasharray="3,3" opacity="0.55" />
          </pattern>

          <pattern id="hydroGraticuleGridLight" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#D8CEBD" strokeWidth="0.5" strokeDasharray="3,3" opacity="0.6" />
          </pattern>

          <linearGradient id="hydroAmericasLandDark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#152238" />
            <stop offset="100%" stopColor="#0B1322" />
          </linearGradient>

          <linearGradient id="hydroEuropeLandDark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1C273C" />
            <stop offset="100%" stopColor="#0F1728" />
          </linearGradient>
        </defs>

        {/* Ocean Background extending edge-to-edge */}
        <rect 
          x="0" 
          y="-120" 
          width="1000" 
          height="700" 
          fill={isLight ? "url(#hydroOceanGlowLight)" : "url(#hydroOceanGlowDark)"} 
        />
        <rect 
          x="0" 
          y="-120" 
          width="1000" 
          height="700" 
          fill={isLight ? "url(#hydroGraticuleGridLight)" : "url(#hydroGraticuleGridDark)"} 
          opacity={0.65} 
        />

        {/* Portolan Rhumb Lines */}
        <g opacity={isLight ? "0.14" : "0.18"} stroke={isLight ? "#0284C7" : "#38BDF8"} strokeWidth="0.6">
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(deg => {
            const rad = (deg * Math.PI) / 180;
            const cx = 490;
            const cy = 290;
            const x2 = cx + 850 * Math.cos(rad);
            const y2 = cy + 850 * Math.sin(rad);
            return <line key={`hydro-rhumb-${deg}`} x1={cx} y1={cy} x2={x2} y2={y2} strokeDasharray="3 6" />;
          })}
        </g>

        {/* Equator & Tropics Hairline Guides */}
        <g stroke={isLight ? "#A8A29E" : "#334155"} strokeWidth="0.8" strokeDasharray="4,4" opacity="0.75">
          <line x1="0" y1="346" x2="1000" y2="346" stroke="#0284c7" strokeWidth="1" opacity={isLight ? "0.7" : "0.6"} />
          <text x="24" y="341" fill={isLight ? "#0369A1" : "#38BDF8"} fontSize="9" fontFamily="monospace" opacity="0.9">EQUATOR (0°)</text>
          
          <line x1="0" y1="214" x2="1000" y2="214" />
          <text x="24" y="209" fill={isLight ? "#78716C" : "#64748B"} fontSize="9" fontFamily="monospace">TROPIC OF CANCER (23.5°N)</text>
          
          <line x1="0" y1="479" x2="1000" y2="479" />
          <text x="24" y="474" fill={isLight ? "#78716C" : "#64748B"} fontSize="9" fontFamily="monospace">TROPIC OF CAPRICORN (23.5°S)</text>

          <line x1="661" y1="-120" x2="661" y2="580" stroke={isLight ? "#A8A29E" : "#475569"} opacity="0.5" />
          <text x="666" y="24" fill={isLight ? "#78716C" : "#64748B"} fontSize="9" fontFamily="monospace">PRIME MERIDIAN (0°)</text>
        </g>

        {/* CONTINENTAL VECTORS: THE AMERICAS & CARIBBEAN */}
        <g id="hydroAmericas" className="pointer-events-auto">
          <path
            d={SOUTH_AMERICA_PATH}
            fill={isLight ? "#EFE7DA" : "url(#hydroAmericasLandDark)"}
            stroke={isLight ? "#8C7E64" : "#F59E0B"}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d={NORTH_AMERICA_PATH}
            fill={isLight ? "#EFE7DA" : "url(#hydroAmericasLandDark)"}
            stroke={isLight ? "#8C7E64" : "#F59E0B"}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d={CUBA_PATH} fill="#D97706" stroke={isLight ? "#92400E" : "#F59E0B"} strokeWidth="1.2" />
          <path d={HISPANIOLA_PATH} fill="#D97706" stroke={isLight ? "#92400E" : "#F59E0B"} strokeWidth="1.2" />
          <path d={JAMAICA_PATH} fill="#D97706" stroke={isLight ? "#92400E" : "#F59E0B"} strokeWidth="1.2" />
          <path d={PUERTO_RICO_PATH} fill="#D97706" stroke={isLight ? "#92400E" : "#F59E0B"} strokeWidth="1.2" />
          <path d={BAHAMAS_PATH} fill="#D97706" stroke={isLight ? "#92400E" : "#F59E0B"} strokeWidth="1.2" />
          <path d={LESSER_ANTILLES_PATH} fill="#D97706" stroke={isLight ? "#92400E" : "#F59E0B"} strokeWidth="1.0" />
        </g>

        {/* CONTINENTAL VECTORS: EUROPE & BRITISH ISLES */}
        <g id="hydroEurope">
          <path
            d={EUROPE_MAINLAND_PATH}
            fill={isLight ? "#EDE6D8" : "url(#hydroEuropeLandDark)"}
            stroke={isLight ? "#8C7E64" : "#F59E0B"}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d={GREAT_BRITAIN_PATH} fill={isLight ? "#EDE6D8" : "url(#hydroEuropeLandDark)"} stroke={isLight ? "#8C7E64" : "#F59E0B"} strokeWidth="1.2" />
          <path d={IRELAND_PATH} fill={isLight ? "#EDE6D8" : "url(#hydroEuropeLandDark)"} stroke={isLight ? "#8C7E64" : "#F59E0B"} strokeWidth="1.2" />
          <path d={BALEARIC_PATH} fill={isLight ? "#EDE6D8" : "url(#hydroEuropeLandDark)"} stroke={isLight ? "#8C7E64" : "#F59E0B"} strokeWidth="1.0" />
          <path d={SARDINIA_CORSICA_PATH} fill={isLight ? "#EDE6D8" : "url(#hydroEuropeLandDark)"} stroke={isLight ? "#8C7E64" : "#F59E0B"} strokeWidth="1.0" />
          <path d={SICILY_PATH} fill={isLight ? "#EDE6D8" : "url(#hydroEuropeLandDark)"} stroke={isLight ? "#8C7E64" : "#F59E0B"} strokeWidth="1.0" />
        </g>

        {/* International Boundaries */}
        <path
          d={INTERNATIONAL_BORDERS_PATH}
          fill="none"
          stroke={isLight ? "#B5A995" : "#475569"}
          strokeWidth="0.75"
          strokeDasharray="2 3"
          opacity="0.6"
        />

        {/* Historic Navigational Rivers */}
        <g stroke={isLight ? "#2563EB" : "#0284C7"} strokeWidth="1.1" fill="none" opacity={isLight ? "0.65" : "0.75"} strokeLinecap="round">
          {HISTORIC_RIVERS.map(river => (
            <path key={river.id} d={river.path} />
          ))}
        </g>

        {/* Curated African Continent Vector — Calibrated to Europe at the Strait of Gibraltar (Tangier x=625.7, y=150.1) */}
        <AfricaVectorContinent
          x="514.2"
          y="142.1"
          width="421"
          height="406"
          mode="countries"
          theme={isLight ? "parchment" : "dark"}
          strokeWidth={1.2}
          strokeColor={isLight ? "#8C7E64" : "#38bdf8"}
          opacity={0.95}
        />

        {/* Topographic Typography Labels */}
        <g className="pointer-events-none select-none font-serif svg-paint-stroke-fill">
          <text 
            x="706" 
            y="356" 
            fill={isLight ? "#1C1917" : "#ECFDF5"} 
            stroke={isLight ? "#FAF7F2" : "#020617"} 
            strokeWidth="3.5px" 
            strokeLinejoin="round"
            fontSize="19" 
            fontWeight="900" 
            letterSpacing="4" 
            textAnchor="middle"
          >
            AFRICA
          </text>

          <text 
            x="660" 
            y="65" 
            fill={isLight ? "#1C1917" : "#FEF3C7"} 
            stroke={isLight ? "#FAF7F2" : "#020617"} 
            strokeWidth="3.5px" 
            strokeLinejoin="round"
            fontSize="14" 
            fontWeight="900" 
            letterSpacing="3" 
            textAnchor="middle"
          >
            EUROPE
          </text>

          <text 
            x="355" 
            y="410" 
            fill={isLight ? "#1C1917" : "#BAE6FD"} 
            stroke={isLight ? "#FAF7F2" : "#020617"} 
            strokeWidth="3.5px" 
            strokeLinejoin="round"
            fontSize="16" 
            fontWeight="900" 
            letterSpacing="3" 
            textAnchor="middle"
          >
            SOUTH AMERICA
          </text>

          <text 
            x="230" 
            y="140" 
            fill={isLight ? "#1C1917" : "#CFFAFE"} 
            stroke={isLight ? "#FAF7F2" : "#020617"} 
            strokeWidth="3.5px" 
            strokeLinejoin="round"
            fontSize="15" 
            fontWeight="900" 
            letterSpacing="3" 
            textAnchor="middle"
          >
            NORTH AMERICA
          </text>

          {/* Oceanic Basins */}
          <text 
            x="450" 
            y="235" 
            fill={isLight ? "#0369A1" : "#38BDF8"} 
            stroke={isLight ? "#FAF7F2" : "#020617"} 
            strokeWidth="3px" 
            strokeLinejoin="round"
            fontSize="11.5" 
            fontStyle="italic" 
            fontWeight="700" 
            letterSpacing="3" 
            opacity="0.85" 
            textAnchor="middle"
          >
            NORTH ATLANTIC OCEAN
          </text>

          <text 
            x="485" 
            y="445" 
            fill={isLight ? "#0369A1" : "#38BDF8"} 
            stroke={isLight ? "#FAF7F2" : "#020617"} 
            strokeWidth="3px" 
            strokeLinejoin="round"
            fontSize="11.5" 
            fontStyle="italic" 
            fontWeight="700" 
            letterSpacing="3" 
            opacity="0.85" 
            textAnchor="middle"
          >
            SOUTH ATLANTIC OCEAN
          </text>
        </g>

        {/* Coastal Anchors & Nautical Ports (Calibrated with intelligent text-anchoring to avoid overlapping) */}
        <g id="nauticalPortsLayer" className="pointer-events-auto">
          {NAUTICAL_PORTS.map((port) => {
            const [cx, cy] = port.svgCoord || projectCoord(port.lat, port.lng);
            const isHovered = hoveredPort?.name === port.name;
            const isPinned = pinnedPort?.name === port.name;

            const dotColor = port.dotColor;
            const pulseColor = port.pulseColor;
            const labelColor = isLight ? (port.labelColorLight || '#064E3B') : (port.labelColorDark || '#A7F3D0');

            const textAnchor = port.labelAnchor || 'start';
            const textX = cx + (port.dx ?? (textAnchor === 'end' ? -8 : textAnchor === 'middle' ? 0 : 8));
            const textY = cy + (port.dy ?? 3.5);

            return (
              <g
                key={port.name}
                className="cursor-pointer group"
                onMouseEnter={() => setHoveredPort(port)}
                onMouseLeave={() => setHoveredPort(null)}
                onClick={() => setPinnedPort(p => p?.name === port.name ? null : port)}
              >
                {/* Active or Pinned Radar Beacon Rings */}
                {(isHovered || isPinned) && (
                  <>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={14}
                      fill="none"
                      stroke={pulseColor}
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                      className="motion-safe:animate-spin-slow opacity-80"
                    />
                    <circle
                      cx={cx}
                      cy={cy}
                      r={20}
                      fill={pulseColor}
                      opacity={0.15}
                      className="motion-safe:animate-pulse"
                    />
                  </>
                )}

                {/* Base Anchor Dot */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isPinned ? 7.5 : isHovered ? 6.5 : 4}
                  fill={dotColor}
                  stroke={isLight ? "#FAF7F2" : "#020617"}
                  strokeWidth={isPinned ? 2.5 : 1.5}
                  className="transition-all duration-150"
                />

                {/* Port Label with high-contrast halo */}
                <text
                  x={textX}
                  y={textY}
                  textAnchor={textAnchor}
                  fill={
                    isPinned 
                      ? (isLight ? "#B45309" : "#FDE047")
                      : isHovered 
                        ? (isLight ? "#0F172A" : "#FFFFFF") 
                        : labelColor
                  }
                  fontSize={isPinned ? "10" : isHovered ? "9.5" : "8"}
                  fontFamily="monospace"
                  fontWeight={isPinned || isHovered ? "bold" : "600"}
                  stroke={isLight ? "#FFFFFF" : "#020617"}
                  strokeWidth="3.4px"
                  className="svg-paint-stroke-fill"
                >
                  {port.name}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {/* 2. Real-Time HTML5 Canvas Vector Particle Streamlines Layer */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block cursor-crosshair z-10 pointer-events-none" />

      {activePort && (() => {
        const [cx, cy] = activePort.svgCoord || projectCoord(activePort.lat, activePort.lng);
        const pctX = (cx / 1000) * 100;
        const pctY = ((cy + 120) / 700) * 100;
        const isLeftHalf = cx < 550;

        return (
          <OceanCurrentPortDossier
            activePort={activePort}
            isPinned={Boolean(pinnedPort)}
            isLight={isLight}
            pctX={pctX}
            pctY={pctY}
            isLeftHalf={isLeftHalf}
            onUnpin={() => setPinnedPort(null)}
          />
        );
      })()}
    </div>
  );
};

export const OceanCurrentParticleCanvas = React.memo(OceanCurrentParticleCanvasComponent);

export default OceanCurrentParticleCanvas;
