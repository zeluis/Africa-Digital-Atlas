import React, { useState, useEffect, useRef, useMemo, Suspense } from 'react';
import './regionalCanvas.css';
import { AfricanRegion } from '../../data/types';
import { AfricaUnLogo } from '../AfricaUnLogo';
import { getRegionTonalPalette } from '../../data/unGeoschemeColors';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';

const WesternAfricaLivingOverlay = lazyWithRetry(
  () => import('./overlays/WesternAfricaLivingOverlay').then((mod) => ({ default: mod.WesternAfricaLivingOverlay })),
  'WesternAfricaLivingOverlay'
);
const NorthernAfricaLivingOverlay = lazyWithRetry(
  () => import('./overlays/NorthernAfricaLivingOverlay').then((mod) => ({ default: mod.NorthernAfricaLivingOverlay })),
  'NorthernAfricaLivingOverlay'
);
const CentralAfricaLivingOverlay = lazyWithRetry(
  () => import('./overlays/CentralAfricaLivingOverlay').then((mod) => ({ default: mod.CentralAfricaLivingOverlay })),
  'CentralAfricaLivingOverlay'
);
const EasternAfricaLivingOverlay = lazyWithRetry(
  () => import('./overlays/EasternAfricaLivingOverlay').then((mod) => ({ default: mod.EasternAfricaLivingOverlay })),
  'EasternAfricaLivingOverlay'
);
const SouthernAfricaLivingOverlay = lazyWithRetry(
  () => import('./overlays/SouthernAfricaLivingOverlay').then((mod) => ({ default: mod.SouthernAfricaLivingOverlay })),
  'SouthernAfricaLivingOverlay'
);
import { 
  Sparkles, 
  Cpu, 
  Zap, 
  Trees, 
  Anchor, 
  Pause, 
  Play, 
  X, 
  ExternalLink,
  ShieldCheck,
  Crosshair
} from 'lucide-react';

const REGION_NAME_KEY: Record<AfricanRegion, string> = {
  'Northern Africa': 'nav.northern_africa',
  'Western Africa': 'nav.western_africa',
  'Central Africa': 'nav.central_africa',
  'Eastern Africa': 'nav.eastern_africa',
  'Southern Africa': 'nav.southern_africa',
};

export interface RegionalLivingCanvasProps {
  region: AfricanRegion;
  onSelectCountry?: (iso3: string) => void;
  className?: string;
}

export interface ActiveHubDossier {
  title: string;
  category: string;
  description: string;
  metric: string;
  countryCode?: string;
}

const REGION_MEMBERS: Record<AfricanRegion, string[]> = {
  'Northern Africa': ['DZA', 'EGY', 'LBY', 'MAR', 'SDN', 'TUN', 'ESH'],
  'Western Africa': ['BEN', 'BFA', 'CPV', 'CIV', 'GMB', 'GHA', 'GIN', 'GNB', 'LBR', 'MLI', 'MRT', 'NER', 'NGA', 'SEN', 'SLE', 'TGO'],
  'Central Africa': ['AGO', 'CMR', 'CAF', 'TCD', 'COG', 'COD', 'GNQ', 'GAB', 'STP'],
  'Eastern Africa': ['BDI', 'COM', 'DJI', 'ERI', 'ETH', 'KEN', 'MDG', 'MWI', 'MUS', 'MOZ', 'RWA', 'SYC', 'SOM', 'SSD', 'TZA', 'UGA', 'ZMB', 'ZWE', 'XSL'],
  'Southern Africa': ['BWA', 'SWZ', 'LSO', 'NAM', 'ZAF']
};

/**
 * Centered bounding viewboxes calculated to contain all member nations and overlay animations
 * without any cropping across all screen sizes.
 */
export const REGIONAL_VIEWBOXES: Record<AfricanRegion, string> = {
  'Northern Africa': '110 30 660 390',
  'Western Africa': '40 160 480 300',
  'Central Africa': '345 200 360 500',
  'Eastern Africa': '520 260 450 540',
  'Southern Africa': '415 635 350 430'
};

export const RegionalLivingCanvas: React.FC<RegionalLivingCanvasProps> = ({
  region,
  onSelectCountry,
  className = ''
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [ecoMode, setEcoMode] = useState(false);
  const [zoomMode, setZoomMode] = useState<'focused' | 'continental'>('focused');
  const [themeFilter, setThemeFilter] = useState<'all' | 'tech' | 'energy' | 'climate' | 'history'>('all');
  const [selectedHub, setSelectedHub] = useState<ActiveHubDossier | null>(null);

  const tOr = useTOr();
  const ed = useLocaleNamespace('editorial');
  const rlc = (k: string) => ed(`rlc.${k}`);
  const localizedRegion = tOr(REGION_NAME_KEY[region], region);
  const tonal = getRegionTonalPalette(region);
  const memberIso3s = useMemo(() => new Set(REGION_MEMBERS[region] || []), [region]);

  // Current active SVG viewBox: dynamically centered upon region selection
  const currentViewBox = useMemo(() => {
    if (zoomMode === 'continental') {
      return '0 0 1000 1100';
    }
    return REGIONAL_VIEWBOXES[region] || '0 0 1000 1100';
  }, [region, zoomMode]);

  // Viewport Auto-Sleep IntersectionObserver: Pauses all animations when out of view (0% CPU)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Build custom color map: illuminate current region members in warm accent, dim non-members
  const customColorMap = useMemo(() => {
    const map: Record<string, string> = {};
    Object.values(REGION_MEMBERS).flat().forEach(iso3 => {
      if (memberIso3s.has(iso3)) {
        map[iso3] = tonal.warmAccent;
      } else {
        map[iso3] = '#e2e8f0'; // Subtle dimmed warm slate
      }
    });
    return map;
  }, [memberIso3s, tonal.warmAccent]);

  const filterOptions = [
    { id: 'all' as const, label: rlc('f_all'), icon: Sparkles },
    { id: 'tech' as const, label: rlc('f_tech'), icon: Cpu },
    { id: 'energy' as const, label: rlc('f_energy'), icon: Zap },
    { id: 'climate' as const, label: rlc('f_climate'), icon: Trees },
    { id: 'history' as const, label: rlc('f_history'), icon: Anchor },
  ];

  return (
    <div 
      ref={containerRef}
      id="regional-living-canvas"
      className={`rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-gradient-to-b from-white via-zinc-50/50 to-zinc-100/50 dark:from-zinc-950 dark:via-zinc-900/60 dark:to-zinc-950 p-4 md:p-6 shadow-2xl relative overflow-hidden transition-all duration-300 ${className}`}
    >
      {/* Vector dash & radar animations live in src/index.css for CSP strictness */}

      {/* Atmospheric Ambient Glow */}
      <div 
        className={`absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-20 dark:opacity-25 transition-opacity ${tonal.badge.dot}`}
      />

      {/* Top Controls Ribbon */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 relative z-10 border-b border-zinc-200/80 dark:border-zinc-800/80 pb-4">
        {/* Title & Metadata */}
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className={`text-3xs font-mono font-bold uppercase tracking-wider ${tonal.badge.text}`}>
              {rlc('eyebrow')}
            </span>
            <span className="text-zinc-400" aria-hidden="true">·</span>
            <span className="text-2xs font-mono text-zinc-500 dark:text-zinc-400">
              UN M49: {tonal.m49Code}
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-zinc-900 dark:text-zinc-100 font-display mt-1">
            {rlc('heading').replace('{region}', localizedRegion)}
          </h2>
        </div>

        {/* Theme Filters & Battery Saver Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Theme Filter Pills */}
          <div className="flex items-center bg-zinc-100/90 dark:bg-zinc-900/90 p-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 gap-1">
            {filterOptions.map(opt => {
              const Icon = opt.icon;
              const isCurrent = themeFilter === opt.id;
              return (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => setThemeFilter(opt.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isCurrent
                      ? `bg-white dark:bg-zinc-800 ${tonal.card.accentText} shadow-xs scale-[1.02]`
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Focus Zoom vs Continental Perspective Toggle */}
          <button
            type="button"
            onClick={() => setZoomMode(prev => prev === 'focused' ? 'continental' : 'focused')}
            title={zoomMode === 'focused' ? rlc('zoom_full_title') : rlc('zoom_focus_title').replace('{region}', localizedRegion)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-mono font-bold transition-all cursor-pointer border ${
              zoomMode === 'focused'
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-800 dark:text-amber-300'
                : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-2xs">{zoomMode === 'focused' ? rlc('zoom_focused') : rlc('zoom_cont')}</span>
          </button>

          {/* Eco Mode / Battery Saver Toggle */}
          <button
            type="button"
            onClick={() => setEcoMode(!ecoMode)}
            title={ecoMode ? rlc('eco_resume_title') : rlc('eco_on_title')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-mono font-bold transition-all cursor-pointer border ${
              ecoMode
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
                : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800'
            }`}
          >
            {ecoMode ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span className="text-2xs">{ecoMode ? rlc('eco_active') : rlc('eco_live')}</span>
          </button>
        </div>
      </div>

      {/* Main Vector Map Stage */}
      <div className={`relative my-4 flex items-center justify-center min-h-[480px] md:min-h-[580px] h-[520px] md:h-[620px] w-full ${(!isVisible || ecoMode) ? 'canvas-paused' : ''}`}>
        {/* Background Graticule Grid & Nautical Accents */}
        <div className="absolute inset-0 pointer-events-none opacity-25 flex items-center justify-center">
          <div className="w-full h-full border border-dashed border-zinc-300 dark:border-zinc-700 rounded-3xl" />
          <div className="absolute w-full h-px bg-zinc-300/60 dark:bg-zinc-700/60" />
          <div className="absolute h-full w-px bg-zinc-300/60 dark:bg-zinc-700/60" />
          <div className="absolute w-72 h-72 border border-zinc-300/40 dark:border-zinc-700/40 rounded-full" />
        </div>

        {/* Full Continental Authentic SVG Map Layer (Hardware-isolated, Centered & Dynamic) */}
        <AfricaUnLogo
          className="w-full h-full max-h-[600px] drop-shadow-lg select-none transition-all duration-700 ease-in-out"
          interactive={false}
          glow={false}
          viewBox={currentViewBox}
          strokeColor="#ffffff"
          strokeWidth={1}
          customColorMap={customColorMap}
          showIslands={true}
        >
          {/* Dynamic Regional Overlay Driven by Selected UN Geoscheme Region */}
          <Suspense fallback={null}>
            {region === 'Western Africa' && (
              <WesternAfricaLivingOverlay
                themeFilter={themeFilter}
                onSelectHub={setSelectedHub}
              />
            )}

            {region === 'Northern Africa' && (
              <NorthernAfricaLivingOverlay
                themeFilter={themeFilter}
                onSelectHub={setSelectedHub}
              />
            )}

            {region === 'Central Africa' && (
              <CentralAfricaLivingOverlay
                themeFilter={themeFilter}
                onSelectHub={setSelectedHub}
              />
            )}

            {region === 'Eastern Africa' && (
              <EasternAfricaLivingOverlay
                themeFilter={themeFilter}
                onSelectHub={setSelectedHub}
              />
            )}

            {region === 'Southern Africa' && (
              <SouthernAfricaLivingOverlay
                themeFilter={themeFilter}
                onSelectHub={setSelectedHub}
              />
            )}
          </Suspense>
        </AfricaUnLogo>

        {/* Floating Selected Hub Dossier Modal */}
        {selectedHub && (
          <div 
            className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 p-4 rounded-2xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 shadow-2xl z-20 animate-in fade-in slide-in-from-bottom-3 duration-200"
          >
            <div className="flex items-start justify-between gap-2">
              <span 
                className={`text-3xs font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${tonal.badge.bg} ${tonal.badge.border} ${tonal.badge.text}`}
              >
                {selectedHub.category}
              </span>
              <button
                type="button"
                aria-label={rlc('close_hub_aria')}
                onClick={() => setSelectedHub(null)}
                className="p-1 rounded-lg text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h4 className="text-base font-extrabold text-zinc-900 dark:text-zinc-100 mt-2 font-display">
              {selectedHub.title}
            </h4>

            <div className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {selectedHub.metric}
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-2 leading-relaxed">
              {selectedHub.description}
            </p>

            {selectedHub.countryCode && onSelectCountry && (
              <button
                type="button"
                onClick={() => {
                  if (selectedHub.countryCode) {
                    onSelectCountry(selectedHub.countryCode);
                  }
                }}
                className="w-full mt-3 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white bg-zinc-900 dark:bg-zinc-100 dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all cursor-pointer shadow-xs"
              >
                <span>{rlc('inspect_profile').replace('{code}', selectedHub.countryCode)}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Bottom Informational Footer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-zinc-200/80 dark:border-zinc-800/80 pt-3 text-2xs font-mono text-zinc-500 dark:text-zinc-400">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>{rlc('footer_hint')}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className={`inline-block w-2 h-2 rounded-full ${tonal.badge.dot}`} />
          <span>{localizedRegion} ({memberIso3s.size} {tOr('regional.member_states_suffix', 'Member States')})</span>
        </div>
      </div>
    </div>
  );
};
