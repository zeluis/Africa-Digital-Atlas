import React from 'react';
import { CheckCircle2, Copy, Download, X } from 'lucide-react';
import { CountryFlag } from '../CountryFlag';
import { AtlasDialog } from '../common/AtlasDialog';
import type { getCountrySilhouette } from '../../data/countrySilhouettes';
import type { getCountryRegionTonalPalette } from '../../data/unGeoschemeColors';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';

type CountrySilhouetteData = NonNullable<ReturnType<typeof getCountrySilhouette>>;
type RegionTonalPalette = ReturnType<typeof getCountryRegionTonalPalette>;

export interface PillarSilhouetteModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityId: string;
  entityName: string;
  m49Code: string;
  silhouette: CountrySilhouetteData;
  tonal: RegionTonalPalette;
  calmClass: string;
  copiedPath: boolean;
  downloadSuccess: boolean;
  onCopySvgPath: () => void;
  onDownloadSVG: () => void;
}

export const PillarSilhouetteModal: React.FC<PillarSilhouetteModalProps> = ({
  isOpen,
  onClose,
  entityId,
  entityName,
  m49Code,
  silhouette,
  tonal,
  calmClass,
  copiedPath,
  downloadSuccess,
  onCopySvgPath,
  onDownloadSVG,
}) => {
  const tOr = useTOr();
  const _ed = useLocaleNamespace('editorial');
  const sm = (k: string) => _ed(`tp_sm.${k}`);
  const titleText = sm('title_fmt').replace('{name}', entityName);
  return (
  <AtlasDialog
    isOpen={isOpen}
    onClose={onClose}
    label={titleText}
    overlayClassName="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
    className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl relative space-y-6"
    motionProps={{
      initial: { scale: 0.94, opacity: 0 },
      animate: { scale: 1, opacity: 1 },
      exit: { scale: 0.94, opacity: 0 },
      transition: { type: 'spring', damping: 25, stiffness: 300 },
    }}
  >
    {/* Modal Header */}
    <div className="flex items-start justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
      <div className="flex items-center gap-3">
        <CountryFlag entityId={entityId} size="md" className="shadow-xs" />
        <div>
          <h3 className="text-xl font-bold text-zinc-950 dark:text-zinc-50 font-display">
            {titleText}
          </h3>
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">
            <span>ISO: {entityId}</span>
            <span>•</span>
            <span>M49: {m49Code}</span>
            <span>•</span>
            <span>{silhouette.shapeType?.toUpperCase() || sm('continental')}</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        aria-label={sm('close_aria')}
        onClick={onClose}
        className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
      >
        <X className="w-5 h-5" />
      </button>
    </div>

    {/* Vector Display */}
    <div
      className={`w-full h-80 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 flex items-center justify-center relative overflow-hidden ${calmClass}`}
    >
      <svg
        viewBox={silhouette.viewBox}
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full max-h-72 drop-shadow-lg"
      >
        <defs>
          <linearGradient id={`modal-grad-${entityId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={tonal.warmAccent} stopOpacity="0.8" />
            <stop offset="100%" stopColor={tonal.deepTone} stopOpacity="0.4" />
          </linearGradient>
        </defs>

        <path
          d={silhouette.path}
          fill={`url(#modal-grad-${entityId})`}
          stroke={tonal.warmAccent}
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {silhouette.islandPaths && silhouette.islandPaths.map((islandD, idx) => (
          <path
            key={idx}
            d={islandD}
            fill={`url(#modal-grad-${entityId})`}
            stroke={tonal.warmAccent}
            strokeWidth="2.2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}

        {silhouette.capital && (
          <g transform={`translate(${silhouette.capital.x}, ${silhouette.capital.y})`}>
            <circle r="12" fill={tonal.warmAccent} opacity="0.3" className="motion-safe:animate-ping" />
            <circle r="6" fill={tonal.warmAccent} />
            <circle r="2.5" fill="#ffffff" />
            <text
              x="10"
              y="4"
              fontSize="14"
              fontWeight="bold"
              fill="currentColor"
              className="text-zinc-900 dark:text-zinc-100 font-sans"
            >
              {silhouette.capital.name} ({sm('capital_tag')})
            </text>
          </g>
        )}
      </svg>
    </div>

    {/* Modal Actions */}
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
      <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
        {sm('geo_center')} {silhouette.geoCenter.lat}°, {silhouette.geoCenter.lng}°
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onCopySvgPath}
          className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 flex items-center gap-2 transition-colors cursor-pointer"
        >
          {copiedPath ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
          <span>{copiedPath ? sm('path_copied') : sm('copy_path')}</span>
        </button>

        <button
          type="button"
          onClick={onDownloadSVG}
          className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-xs font-semibold text-white dark:text-zinc-950 flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
        >
          {downloadSuccess ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Download className="w-4 h-4" />}
          <span>{downloadSuccess ? tOr('pillars.downloaded_short', 'Downloaded!') : sm('download_svg')}</span>
        </button>
      </div>
    </div>
  </AtlasDialog>
  );
};

export default PillarSilhouetteModal;
