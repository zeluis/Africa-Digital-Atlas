import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  Copy,
  Download,
  Feather,
  MapPin,
  Maximize2,
} from 'lucide-react';
import { CountryFlag } from '../CountryFlag';
import type { getCountrySilhouette } from '../../data/countrySilhouettes';
import type { getCountryRegionTonalPalette } from '../../data/unGeoschemeColors';
import type { THEMATIC_PILLARS } from '../../services/wikipediaService';
import type { COUNTRY_HEADER_DATA } from '../../data/countryHeaderData';
import { useLocaleNamespace } from '../../i18n/LanguageContext';
import { GOVERNMENT_TYPE_KEY, translateEditorialLookup } from '../../data/countryMetadataI18n';

type CountrySilhouetteData = NonNullable<ReturnType<typeof getCountrySilhouette>>;
type RegionTonalPalette = ReturnType<typeof getCountryRegionTonalPalette>;
type PillarMeta = (typeof THEMATIC_PILLARS)[number];
type CountryHeaderMeta = (typeof COUNTRY_HEADER_DATA)[string] | undefined;

export interface PillarMastheadHeaderProps {
  entityId: string;
  entityName: string;
  entityGovernmentType?: string;
  entitySubregion?: string;
  currentPillarMeta: PillarMeta;
  headerData: CountryHeaderMeta;
  tonal: RegionTonalPalette;
  calmClass: string;
  m49Code: string;
  silhouette: CountrySilhouetteData | null | undefined;
  silhouetteGradId: string;
  copiedPath: boolean;
  downloadSuccess: boolean;
  onCopySvgPath: () => void;
  onDownloadSVG: () => void;
  onOpenSilhouetteModal: () => void;
  tOr?: (key: string, enExact: string) => string;
}

export const PillarMastheadHeader: React.FC<PillarMastheadHeaderProps> = ({
  entityId,
  entityName,
  entityGovernmentType,
  entitySubregion,
  currentPillarMeta,
  headerData,
  tonal,
  calmClass,
  m49Code,
  silhouette,
  silhouetteGradId,
  copiedPath,
  downloadSuccess,
  onCopySvgPath,
  onDownloadSVG,
  onOpenSilhouetteModal,
  tOr = (_k, fb) => fb,
}) => {
  const ed = useLocaleNamespace('editorial');
  const rawGovernmentType = headerData?.governmentType || entityGovernmentType;
  const localizedGovernmentType = translateEditorialLookup(GOVERNMENT_TYPE_KEY, rawGovernmentType, ed);
  return (
  <div className="relative z-10 space-y-3.5 border-b border-zinc-200/80 dark:border-zinc-800/80 pb-5 shrink-0">
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Left Side: Editorial Kicker, Flag, Sovereign Title & Classification Pills */}
      <div className="space-y-2.5 flex-1 min-w-0">
        {/* Kicker Label */}
        <div className="flex items-center gap-2 text-3xs font-mono uppercase tracking-widest font-bold text-zinc-600 dark:text-zinc-400">
          <Feather className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>{tOr('pillars.encyclopedic_dossier', 'CONTINENTAL ENCYCLOPEDIC DOSSIER')}</span>
          <span aria-hidden="true" className="text-zinc-500 dark:text-zinc-400">•</span>
          <span>VOL. 2026</span>
        </div>

        {/* Sovereign Title & Flag Header */}
        <div className="flex items-start gap-3.5">
          <CountryFlag
            entityId={entityId}
            size="lg"
            className="shrink-0 mt-0.5 shadow-md ring-1 ring-zinc-900/10 dark:ring-white/10"
          />
          <div className="min-w-0 flex-1">
            <h2
              className="font-serif-display font-medium text-2xl sm:text-3xl text-zinc-950 dark:text-zinc-50 tracking-tight leading-tight truncate"
            >
              {entityName}
            </h2>
            <p
              className="font-serif-book text-xs text-zinc-600 dark:text-zinc-400 italic mt-0.5"
            >
              {localizedGovernmentType}
            </p>
          </div>
        </div>

        {/* Classification Metadata Row (Zero-Pill) */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5 font-mono text-2xs text-zinc-600 dark:text-zinc-400 tabular-nums">
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">ISO {entityId}</span>
          <span aria-hidden="true">·</span>
          <span>UN M49 {m49Code}</span>
          <span aria-hidden="true">·</span>
          <span>{entitySubregion}</span>
          {silhouette?.capital && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-amber-500" />
                {silhouette.capital.name}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Right Side: Integrated SVG Silhouette Module */}
      {silhouette && (
        <div
          className={`w-full md:w-56 lg:w-60 h-22 rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 p-2.5 flex items-center justify-between gap-3 overflow-hidden shadow-xs shrink-0 group transition-all hover:border-zinc-300 dark:hover:border-zinc-700 self-start md:self-center ${calmClass}`}
        >
          {/* SVG Canvas */}
          <div className="relative w-24 sm:w-28 h-full flex items-center justify-center shrink-0">
            <svg
              id={`editorial-silhouette-svg-${entityId}`}
              viewBox={silhouette.viewBox}
              width="100%"
              height="100%"
              preserveAspectRatio="xMidYMid meet"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-full max-h-16 transition-transform duration-300 group-hover:scale-105 select-none"
            >
              <defs>
                <linearGradient id={silhouetteGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={tonal.warmAccent} stopOpacity="0.55" />
                  <stop offset="100%" stopColor={tonal.deepTone} stopOpacity="0.2" />
                </linearGradient>
              </defs>

              {/* Silhouette Path */}
              <path
                d={silhouette.path}
                fill={`url(#${silhouetteGradId})`}
                stroke={tonal.warmAccent}
                strokeWidth="2.2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {/* Islands */}
              {silhouette.islandPaths && silhouette.islandPaths.map((islandD, idx) => (
                <path
                  key={idx}
                  d={islandD}
                  fill={`url(#${silhouetteGradId})`}
                  stroke={tonal.warmAccent}
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              ))}

              {/* Capital Beacon */}
              {silhouette.capital && (
                <g transform={`translate(${silhouette.capital.x}, ${silhouette.capital.y})`} className="pointer-events-none">
                  <circle r="7" fill={tonal.warmAccent} opacity="0.35" className="motion-safe:animate-ping" />
                  <circle r="3.5" fill={tonal.warmAccent} />
                  <circle r="1.5" fill="#ffffff" />
                </g>
              )}
            </svg>
          </div>

          {/* Vector Controls & Geo Coordinates */}
          <div className="flex flex-col justify-between items-end h-full text-4xs font-mono text-zinc-500 dark:text-zinc-400 pl-2.5 border-l border-zinc-200/70 dark:border-zinc-800/70 flex-1 min-w-0">
            <div className="flex flex-col items-end leading-tight w-full truncate">
              <span className="text-[8px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400 font-semibold">{tOr('pillars.geo_center', 'GEO CENTER')}</span>
              <span className="font-semibold text-zinc-800 dark:text-zinc-200 text-4xs truncate tabular-nums">
                {silhouette.geoCenter.lat >= 0 ? `${silhouette.geoCenter.lat.toFixed(1)}°N` : `${Math.abs(silhouette.geoCenter.lat).toFixed(1)}°S`},{' '}
                {silhouette.geoCenter.lng >= 0 ? `${silhouette.geoCenter.lng.toFixed(1)}°E` : `${Math.abs(silhouette.geoCenter.lng).toFixed(1)}°W`}
              </span>
            </div>

            <div className="flex items-center gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={onCopySvgPath}
                className="p-1.5 rounded-md bg-white/90 dark:bg-zinc-900/90 hover:bg-white dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors border border-zinc-200/80 dark:border-zinc-700/80 shadow-2xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                title={copiedPath ? tOr('pillars.copied_svg', 'Vector path copied!') : tOr('pillars.copy_svg_title', 'Copy SVG path string')}
                aria-label={tOr('pillars.copy_svg_title', 'Copy SVG path string')}
              >
                {copiedPath ? <CheckCircle2 className="w-2.5 h-2.5 text-emerald-500" /> : <Copy className="w-2.5 h-2.5" />}
              </button>
              <button
                type="button"
                onClick={onDownloadSVG}
                className="p-1.5 rounded-md bg-white/90 dark:bg-zinc-900/90 hover:bg-white dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors border border-zinc-200/80 dark:border-zinc-700/80 shadow-2xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                title={downloadSuccess ? tOr('pillars.downloaded_short', 'Downloaded!') : tOr('pillars.download_svg_title', 'Download SVG file')}
                aria-label={tOr('pillars.download_svg_title', 'Download SVG file')}
              >
                {downloadSuccess ? <CheckCircle2 className="w-2.5 h-2.5 text-emerald-500" /> : <Download className="w-2.5 h-2.5" />}
              </button>
              <button
                type="button"
                onClick={onOpenSilhouetteModal}
                className="p-1.5 rounded-md bg-white/90 dark:bg-zinc-900/90 hover:bg-white dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors border border-zinc-200/80 dark:border-zinc-700/80 shadow-2xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                title={tOr('pillars.expand_silhouette', 'Expand High-Res Silhouette View')}
                aria-label={tOr('pillars.expand_silhouette', 'Expand High-Res Silhouette View')}
              >
                <Maximize2 className="w-2.5 h-2.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

    {/* Pillar Ribbon & Issue Tag */}
    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
      <span className={`text-2xs font-mono font-bold uppercase tracking-wider tabular-nums ${tonal.badge.text}`}>
        {tOr('pillars.thematic_pillar_prefix', 'Thematic Pillar')} {currentPillarMeta.number} {tOr('pillars.of_8', 'of 8')} · {tOr(`pillars.pillar_${currentPillarMeta.id}_label`, currentPillarMeta.label)}
      </span>
      <span className="text-2xs font-mono text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
        <BookOpen className="w-3.5 h-3.5 text-amber-500 shrink-0" />
        <span>{tOr('pillars.research_archive', 'Curated Research & Essay Archive')}</span>
      </span>
    </div>
  </div>
  );
};

export default PillarMastheadHeader;
