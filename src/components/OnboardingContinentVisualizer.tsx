import React from 'react';
import { useLocaleNamespace } from '../i18n/LanguageContext';
import { AFRICA_FINAL_MAP, AFRICA_FINAL_VIEWBOX, AFRICA_FINAL_TRANSFORM } from '../data/africaFinalGeometry';
import { useAfricaFinalMap } from '../utils/svgMapLoader';
import { OnboardingCorridorOverlays } from './onboarding/OnboardingCorridorOverlays';
import {
  Anchor,
  Globe2,
  Dna,
  TrendingUp,
  Cpu,
  Zap,
  Sparkles,
  Layers,
  Rocket,
} from 'lucide-react';

interface OnboardingContinentVisualizerProps {
  theme: 'history' | 'economy' | 'future';
  className?: string;
}

// Muted & faded official UN Geoscheme M49 colors per theme
const THEME_UN_GEOSCHEME_COLORS = {
  history: {
    'Northern Africa': '#e2e8f0',
    'Western Africa': '#7ab38e',
    'Central Africa': '#b082b0',
    'Eastern Africa': '#c9a85c',
    'Southern Africa': '#b87575',
  },
  economy: {
    'Northern Africa': '#93c5fd',
    'Western Africa': '#6ee7b7',
    'Central Africa': '#e2e8f0',
    'Eastern Africa': '#fde68a',
    'Southern Africa': '#fca5a5',
  },
  future: {
    'Northern Africa': '#bfdbfe',
    'Western Africa': '#a7f3d0',
    'Central Africa': '#e9d5ff',
    'Eastern Africa': '#fef08a',
    'Southern Africa': '#fecdd3',
  },
} as const;

const THEME_SHELL_STYLES = {
  history: {
    container: 'bg-[#faf5ee]/97 dark:bg-stone-900/95 border-amber-200/90 dark:border-amber-800/60',
    grad: 'from-[#9a5c36]/10 via-transparent to-[#b47b4d]/8',
    glow: 'bg-[#9a5c36]/12',
    streamKey: 'ocv.stream_history',
    cardHover: 'hover:border-amber-400 dark:hover:border-amber-500/70',
    badge: 'text-amber-800 dark:text-amber-300',
  },
  economy: {
    container: 'bg-[#f2f8f4]/97 dark:bg-stone-900/95 border-emerald-200/90 dark:border-emerald-800/60',
    grad: 'from-[#3f6c58]/10 via-transparent to-[#5c8d76]/8',
    glow: 'bg-[#3f6c58]/12',
    streamKey: 'ocv.stream_economy',
    cardHover: 'hover:border-emerald-400 dark:hover:border-emerald-500/70',
    badge: 'text-emerald-800 dark:text-emerald-300',
  },
  future: {
    container: 'bg-[#f6f5fc]/97 dark:bg-stone-900/95 border-indigo-200/90 dark:border-indigo-800/60',
    grad: 'from-[#545279]/10 via-transparent to-[#7775a2]/8',
    glow: 'bg-[#545279]/12',
    streamKey: 'ocv.stream_future',
    cardHover: 'hover:border-indigo-400 dark:hover:border-indigo-500/70',
    badge: 'text-indigo-800 dark:text-indigo-300',
  },
} as const;

type SideCardSpec = {
  icon: React.ComponentType<{ className?: string }>;
  iconClass: string;
  titleKey: string;
  badgeKey: string;
  descKey: string;
};

const SIDE_CARDS: Record<'history' | 'economy' | 'future', SideCardSpec[]> = {
  history: [
    { icon: Anchor, iconClass: 'text-amber-700 dark:text-amber-400', titleKey: 'ocv.h_c1_title', badgeKey: 'ocv.h_c1_badge', descKey: 'ocv.h_c1_desc' },
    { icon: Dna, iconClass: 'text-amber-700 dark:text-amber-400', titleKey: 'ocv.h_c2_title', badgeKey: 'ocv.h_c2_badge', descKey: 'ocv.h_c2_desc' },
    { icon: Globe2, iconClass: 'text-amber-700 dark:text-amber-400', titleKey: 'ocv.h_c3_title', badgeKey: 'ocv.h_c3_badge', descKey: 'ocv.h_c3_desc' },
  ],
  economy: [
    { icon: TrendingUp, iconClass: 'text-emerald-700 dark:text-emerald-400', titleKey: 'ocv.e_c1_title', badgeKey: 'ocv.e_c1_badge', descKey: 'ocv.e_c1_desc' },
    { icon: Zap, iconClass: 'text-emerald-700 dark:text-emerald-400', titleKey: 'ocv.e_c2_title', badgeKey: 'ocv.e_c2_badge', descKey: 'ocv.e_c2_desc' },
    { icon: Layers, iconClass: 'text-emerald-700 dark:text-emerald-400', titleKey: 'ocv.e_c3_title', badgeKey: 'ocv.e_c3_badge', descKey: 'ocv.e_c3_desc' },
  ],
  future: [
    { icon: Rocket, iconClass: 'text-indigo-700 dark:text-indigo-400', titleKey: 'ocv.f_c1_title', badgeKey: 'ocv.f_c1_badge', descKey: 'ocv.f_c1_desc' },
    { icon: Cpu, iconClass: 'text-indigo-700 dark:text-indigo-400', titleKey: 'ocv.f_c2_title', badgeKey: 'ocv.f_c2_badge', descKey: 'ocv.f_c2_desc' },
    { icon: Sparkles, iconClass: 'text-amber-700 dark:text-amber-400', titleKey: 'ocv.f_c3_title', badgeKey: 'ocv.f_c3_badge', descKey: 'ocv.f_c3_desc' },
  ],
};

// [d, strokeWidth, dasharray, offsetStart, dur]
const HISTORY_TRIBUTARIES: ReadonlyArray<[string, number, string, number, string]> = [
  ['M 1000,2420 C 1100,2700 1250,3000 1350,3350', 28, '50,28', 312, '2.2s'],
  ['M 1850,2690 C 1700,2900 1500,3150 1350,3350', 34, '55,28', 332, '1.9s'],
  ['M 2110,2580 C 1900,2850 1600,3150 1350,3350', 36, '55,28', 332, '2s'],
  ['M 2520,2720 C 2150,2950 1750,3200 1350,3350', 36, '52,28', 320, '2.2s'],
  ['M 2650,2800 C 2250,3050 1800,3250 1350,3350', 30, '50,28', 312, '2.1s'],
  ['M 2650,3200 C 2200,3350 1700,3500 1350,3700', 36, '55,28', 332, '1.9s'],
  ['M 2850,3700 C 2350,3700 1800,3700 1350,3700', 38, '55,28', 332, '2s'],
  ['M 2860,4040 C 2350,3950 1800,3850 1350,3700', 32, '50,28', 312, '2.3s'],
];

// [cx, cy, color, nodeR, nodeSw, pulseRStart, pulseREnd, pulseSw, dur, labelKey, lx, ly, fontSize]
type BasinNode = {
  cx: number;
  cy: number;
  color: string;
  r: number;
  sw: number;
  pulse?: [number, number, number, number, string]; // [initR, rStart, rEnd, sw, dur]
  label?: [string, number, number, number]; // [key, x, y, fontSize]
};

const HISTORY_BASIN_NODES: readonly BasinNode[] = [
  { cx: 315, cy: 1820, color: '#c4895c', r: 44, sw: 12, pulse: [100, 35, 130, 12, '2.2s'], label: ['onb_map.cabo_verde', 380, 1800, 88] },
  { cx: 720, cy: 1920, color: '#b87446', r: 48, sw: 12, pulse: [110, 40, 140, 12, '2s'], label: ['onb_map.goree', 790, 1900, 90] },
  { cx: 1000, cy: 2420, color: '#b85c38', r: 42, sw: 11, pulse: [95, 35, 125, 11, '2.3s'], label: ['onb_map.sierra_leone', 1070, 2430, 82] },
  { cx: 1850, cy: 2690, color: '#9e4c56', r: 48, sw: 12, pulse: [110, 40, 140, 12, '2.2s'], label: ['onb_map.gold_coast', 1480, 2820, 85] },
  { cx: 2110, cy: 2580, color: '#b85c38', r: 44, sw: 11, label: ['onb_map.bight_benin', 2170, 2550, 82] },
  { cx: 2520, cy: 2720, color: '#b87446', r: 48, sw: 12, pulse: [110, 40, 140, 12, '2.4s'], label: ['onb_map.biafra', 2590, 2680, 88] },
  { cx: 2650, cy: 2800, color: '#e07a5f', r: 42, sw: 11 },
  { cx: 2850, cy: 3700, color: '#c4895c', r: 50, sw: 13, pulse: [110, 40, 140, 12, '2.6s'], label: ['onb_map.angola', 2940, 3740, 92] },
  { cx: 2860, cy: 4040, color: '#c4895c', r: 44, sw: 11 },
  { cx: 4760, cy: 4250, color: '#c45d3e', r: 46, sw: 12, pulse: [105, 35, 135, 12, '2.4s'], label: ['onb_map.mozambique', 3950, 4230, 88] },
  { cx: 5255, cy: 4622, color: '#c45d3e', r: 46, sw: 12, pulse: [105, 35, 135, 12, '2.2s'], label: ['onb_map.madagascar', 4950, 4820, 88] },
];

const MOZAMBIQUE_PATH = 'M 5255,4622 C 4950,4400 4850,4300 4760,4250 C 4550,4450 4480,4550 4440,4590 C 4300,5200 3800,5750 3300,5800 C 2200,5850 800,5500 -400,5000';
const COASTAL_WEST_PATH = 'M 720,1920 C 850,2150 950,2300 1000,2420 C 1400,2550 1700,2650 1850,2690';
const COASTAL_CENTRAL_PATH = 'M 2850,3700 C 2750,3400 2700,3100 2650,2800';
const SEN_CV_PATH = 'M 720,1920 C 580,1880 440,1850 315,1820';
const CV_ATL_PATH = 'M 315,1820 C 100,1800 -200,1750 -600,1650';
const BRAZIL_CORRIDOR_PATH = 'M 750,3550 C 350,3800 -150,4100 -700,4400';

export const OnboardingContinentVisualizer: React.FC<OnboardingContinentVisualizerProps> = ({
  theme,
  className = '',
}) => {
  const ed = useLocaleNamespace('editorial');
  const { mapData: streamedMap } = useAfricaFinalMap();
  const finalMap = streamedMap || AFRICA_FINAL_MAP;
  const shell = THEME_SHELL_STYLES[theme];
  const currentColorMap = THEME_UN_GEOSCHEME_COLORS[theme];

  return (
    <div className={`relative w-full rounded-3xl ${shell.container} border shadow-sm px-4 sm:px-5 py-[5px] my-0 overflow-hidden flex flex-col items-center justify-between gap-3 sm:gap-4 transition-colors duration-500 ${className}`}>
      {/* 1. Atmospheric Grid & Tonal Underglow Mesh */}
      <div className="absolute inset-0 bg-[radial-gradient(#78716c_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />
      <div className={`absolute inset-0 bg-gradient-to-tr ${shell.grad} pointer-events-none`} />
      <div className={`absolute top-1/4 right-1/4 w-80 h-80 rounded-full ${shell.glow} blur-[100px] pointer-events-none`} />

      {/* 2. Top Header Status & Active Projection Indicator */}
      <div className="relative z-10 w-full flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/70 dark:border-stone-800 pb-2 pt-1">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
          </span>
          <span className="text-xs font-mono font-medium uppercase tracking-wider text-stone-700 dark:text-stone-300">
            {ed(shell.streamKey)}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-2xs font-mono text-stone-600 dark:text-stone-300 bg-white/80 dark:bg-stone-950/80 px-2.5 py-1 rounded-lg border border-stone-200 dark:border-stone-700 shadow-2xs">
          <Layers className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>{ed('ocv.geoscheme_badge')}</span>
        </div>
      </div>

      {/* 3. Main Stage: Side Panels + Full-Height Continent SVG Container */}
      <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch py-[5px] my-0">
        <div className="lg:col-span-5 flex flex-col justify-between gap-2.5 sm:gap-3 order-2 lg:order-1">
          {SIDE_CARDS[theme].map(({ icon: Icon, iconClass, titleKey, badgeKey, descKey }) => (
            <div
              key={titleKey}
              className={`p-3 rounded-2xl bg-white/90 dark:bg-stone-950/85 border border-stone-200/90 dark:border-stone-800 shadow-2xs transition-all ${shell.cardHover}`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-2 text-stone-900 dark:text-stone-100 font-bold text-xs sm:text-sm">
                  <Icon className={`w-4 h-4 ${iconClass} flex-shrink-0`} />
                  <span>{ed(titleKey)}</span>
                </div>
                <span className={`text-3xs font-mono ${shell.badge} font-semibold shrink-0`}>
                  {ed(badgeKey)}
                </span>
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed font-normal">
                {ed(descKey)}
              </p>
            </div>
          ))}
        </div>

        <div className="lg:col-span-7 relative flex items-center justify-center min-h-[380px] sm:min-h-[440px] md:min-h-[480px] lg:min-h-[520px] h-full w-full order-1 lg:order-2 overflow-visible py-[5px] my-0">
          <svg
            viewBox={AFRICA_FINAL_VIEWBOX}
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-full max-h-[540px] drop-shadow-[0_8px_24px_rgba(0,0,0,0.08)] select-none transition-all duration-700"
            aria-label={ed('ocv.svg_aria')}
            role="img"
          >
            <defs>
              <linearGradient id="overlayTradeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3f6c58" />
                <stop offset="50%" stopColor="#4e856c" />
                <stop offset="100%" stopColor="#d4a373" />
              </linearGradient>
              <linearGradient id="overlayDiasporaGrad" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="#427896" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#b87446" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#9e4c56" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="prominentStreamGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e07a5f" />
                <stop offset="50%" stopColor="#d48b50" />
                <stop offset="100%" stopColor="#b85c38" />
              </linearGradient>
              <linearGradient id="mozambiqueStreamGrad" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#b85c38" />
                <stop offset="60%" stopColor="#9e4c56" />
                <stop offset="100%" stopColor="#427896" />
              </linearGradient>
            </defs>

            <g transform={AFRICA_FINAL_TRANSFORM}>
              {Object.values(finalMap).map((country) => {
                const fillColor = currentColorMap[country.unRegion] || '#e2e8f0';
                return (
                  <g key={country.id}>
                    {country.admin1 && country.admin1.length > 0
                      ? country.admin1.map((sub) => (
                          <path
                            key={sub.id}
                            d={sub.d}
                            fill={fillColor}
                            stroke="#ffffff"
                            strokeWidth={2}
                            strokeLinejoin="round"
                            strokeLinecap="round"
                          />
                        ))
                      : null}
                  </g>
                );
              })}

              {theme === 'history' && (
                <g className="animate-in fade-in duration-500">
                  {/* Senegal -> Cabo Verde -> Atlantic stream */}
                  <path d={SEN_CV_PATH} fill="none" stroke="#d48b50" strokeWidth="24" strokeDasharray="45,25" strokeLinecap="round">
                    <animate attributeName="stroke-dashoffset" values="280;0" dur="2.2s" repeatCount="indefinite" />
                  </path>
                  <path d={CV_ATL_PATH} fill="none" stroke="#c4895c" strokeWidth="22" strokeDasharray="45,30" opacity="0.9">
                    <animate attributeName="stroke-dashoffset" values="300;0" dur="2.6s" repeatCount="indefinite" />
                  </path>
                  <circle r="26" fill="#fef08a" stroke="#b85c38" strokeWidth="8">
                    <animateMotion path={SEN_CV_PATH} dur="2.2s" repeatCount="indefinite" />
                  </circle>
                  <circle r="24" fill="#fef08a" stroke="#c4895c" strokeWidth="8">
                    <animateMotion path={CV_ATL_PATH} dur="2.8s" repeatCount="indefinite" />
                  </circle>

                  {/* Base translucent underglow aura */}
                  <path d="M 1000,2420 C 1400,2900 1700,3200 1350,3350 L 750,3550 C 1500,3800 2200,3500 2520,2720 Z" fill="url(#prominentStreamGrad)" opacity="0.18" />
                  <path d="M 2650,3200 C 2200,3400 1800,3550 1350,3700 L 750,3550 C 1800,4200 2400,4300 2860,4040 Z" fill="url(#prominentStreamGrad)" opacity="0.18" />

                  {/* Western & Central Africa tributaries */}
                  {HISTORY_TRIBUTARIES.map(([d, sw, dash, start, dur], i) => (
                    <path key={i} d={d} fill="none" stroke="url(#prominentStreamGrad)" strokeWidth={sw} strokeDasharray={dash} strokeLinecap="round">
                      <animate attributeName="stroke-dashoffset" values={`${start};0`} dur={dur} repeatCount="indefinite" />
                    </path>
                  ))}

                  {/* Confluence to main Atlantic artery */}
                  {(['M 1350,3350 L 750,3550', 'M 1350,3700 L 750,3550'] as const).map((d) => (
                    <React.Fragment key={d}>
                      <path d={d} fill="none" stroke="url(#prominentStreamGrad)" strokeWidth="58" strokeLinecap="round" />
                      <path d={d} fill="none" stroke="#fef08a" strokeWidth="20" strokeDasharray="50,25" strokeLinecap="round">
                        <animate attributeName="stroke-dashoffset" values="300;0" dur="1.1s" repeatCount="indefinite" />
                      </path>
                    </React.Fragment>
                  ))}
                  <circle cx="1350" cy="3350" r="48" fill="#b85c38" stroke="#fef08a" strokeWidth="12" />
                  <circle cx="1350" cy="3700" r="48" fill="#b85c38" stroke="#fef08a" strokeWidth="12" />
                  <circle cx="750" cy="3550" r="54" fill="#b85c38" stroke="#fef08a" strokeWidth="14" />

                  {/* Transatlantic corridors: Brazil & Caribbean/North America */}
                  <path d={BRAZIL_CORRIDOR_PATH} fill="none" stroke="url(#prominentStreamGrad)" strokeWidth="52" strokeDasharray="65,35" strokeLinecap="round">
                    <animate attributeName="stroke-dashoffset" values="400;0" dur="2s" repeatCount="indefinite" />
                  </path>
                  <path d={BRAZIL_CORRIDOR_PATH} fill="none" stroke="#fef08a" strokeWidth="18" strokeDasharray="35,65">
                    <animate attributeName="stroke-dashoffset" values="300;0" dur="1.5s" repeatCount="indefinite" />
                  </path>
                  <circle r="30" fill="#fef08a" stroke="#b85c38" strokeWidth="10">
                    <animateMotion path="M 1350,3700 L 750,3550 C 350,3800 -150,4100 -700,4400" dur="3.2s" repeatCount="indefinite" />
                  </circle>
                  <path d="M 750,3550 C 300,3050 -100,2600 -650,2300" fill="none" stroke="url(#prominentStreamGrad)" strokeWidth="36" strokeDasharray="50,28" strokeLinecap="round" opacity="0.95">
                    <animate attributeName="stroke-dashoffset" values="312;0" dur="2.2s" repeatCount="indefinite" />
                  </path>
                  <circle r="26" fill="#fed7aa" stroke="#b85c38" strokeWidth="9">
                    <animateMotion path="M 1350,3350 L 750,3550 C 300,3050 -100,2600 -650,2300" dur="3.4s" repeatCount="indefinite" />
                  </circle>

                  {/* Coastal conduits */}
                  <path d={COASTAL_WEST_PATH} fill="none" stroke="url(#prominentStreamGrad)" strokeWidth="28" strokeDasharray="55,30" strokeLinecap="round">
                    <animate attributeName="stroke-dashoffset" values="340;0" dur="2.5s" repeatCount="indefinite" />
                  </path>
                  <circle r="24" fill="#fef08a" stroke="#b85c38" strokeWidth="8">
                    <animateMotion path={COASTAL_WEST_PATH} dur="3.8s" repeatCount="indefinite" />
                  </circle>
                  <path d={COASTAL_CENTRAL_PATH} fill="none" stroke="url(#prominentStreamGrad)" strokeWidth="28" strokeDasharray="50,25" strokeLinecap="round">
                    <animate attributeName="stroke-dashoffset" values="300;0" dur="1.9s" repeatCount="indefinite" />
                  </path>
                  <circle r="24" fill="#fef08a" stroke="#b85c38" strokeWidth="8">
                    <animateMotion path={COASTAL_CENTRAL_PATH} dur="2.4s" repeatCount="indefinite" />
                  </circle>

                  {/* Mozambique & Madagascar stream */}
                  <path d={MOZAMBIQUE_PATH} fill="none" stroke="url(#mozambiqueStreamGrad)" strokeWidth="32" strokeDasharray="60,30" strokeLinecap="round">
                    <animate attributeName="stroke-dashoffset" values="400;0" dur="4.2s" repeatCount="indefinite" />
                  </path>
                  <circle r="28" fill="#fef08a" stroke="#c45d3e" strokeWidth="9">
                    <animateMotion path={MOZAMBIQUE_PATH} dur="6s" repeatCount="indefinite" />
                  </circle>

                  {/* Radar pulses, anchor nodes & labels on embarkation basins */}
                  {HISTORY_BASIN_NODES.map(({ cx, cy, color, r, sw, pulse, label }) => (
                    <React.Fragment key={`${cx}-${cy}`}>
                      {pulse && (
                        <circle cx={cx} cy={cy} r={pulse[0]} fill="none" stroke={color} strokeWidth={pulse[3]} opacity="0.85">
                          <animate attributeName="r" values={`${pulse[1]};${pulse[2]}`} dur={pulse[4]} repeatCount="indefinite" />
                          <animate attributeName="opacity" values="0.95;0" dur={pulse[4]} repeatCount="indefinite" />
                        </circle>
                      )}
                      <circle cx={cx} cy={cy} r={r} fill={color} stroke="#ffffff" strokeWidth={sw} />
                      {label && (
                        <text x={label[1]} y={label[2]} fill="#1c1917" fontSize={label[3]} fontWeight="800" fontFamily="sans-serif">
                          {ed(label[0])}
                        </text>
                      )}
                    </React.Fragment>
                  ))}
                </g>
              )}

              <OnboardingCorridorOverlays theme={theme} />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
};
