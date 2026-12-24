import React from 'react';
import { AnimatePresence } from 'motion/react';
import { UnescoSiteMetadata } from '../../data/slaveTradeIllustrations';
import { AtlasDialog } from '../common/AtlasDialog';
import { ProgressiveImage } from '../common/ProgressiveImage';
import { CountryFlag } from '../CountryFlag';
import { atlas } from '../../data/atlas-store';
import {
  Landmark,
  X,
  ExternalLink,
  Calendar,
  AlertTriangle,
  Globe2,
  ArrowRight,
  ShieldCheck,
  Camera,
  Copy,
  Check,
  Download,
  Crown,
  Dna,
  Volume2,
} from 'lucide-react';
import { UNESCO_CATEGORY_PALETTES } from './UnescoHeritageMapLayer';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import {
  getCountryKingdomMatches,
  getCountryEthnicGroupMatches,
  getCountryMotherTongueMatches,
  buildEntityKingdomsRoute,
  buildEntityEthnicTreeRoute,
  buildEntityLanguagesRoute,
} from '../../data/atlasCrossLinks';
import { useLocaleNamespace, useFormatNumber } from '../../i18n/LanguageContext';

export interface UnescoSiteDetailModalProps {
  site: UnescoSiteMetadata | null;
  onClose: () => void;
  onSelectCountry?: (entityId: string) => void;
  onNavigateToHeritage?: (siteId: number) => void;
}

export const UnescoSiteDetailModal: React.FC<UnescoSiteDetailModalProps> = ({
  site,
  onClose,
  onSelectCountry,
  onNavigateToHeritage
}) => {
  const _er = useLocaleNamespace('editorial');
  const e = (k: string, f?: string) => _er(`cartography.${k}`, f);
  const fmtNum = useFormatNumber();
  const { copied: hasCopiedAttribution, liveAnnouncement, copyToClipboard } = useCopyToClipboard({ resetMs: 2500 });
  if (!site) return null;

  const palette = UNESCO_CATEGORY_PALETTES[site.category] || UNESCO_CATEGORY_PALETTES.Cultural;
  const country = site.entityId ? atlas.getEntity(site.entityId) : null;
  const officialUrl = site.httpUrl || `https://whc.unesco.org/en/list/${site.idNumber}`;
  const displayImage = site.imageUrl || `https://whc.unesco.org/uploads/sites/site_${site.idNumber}.jpg`;

  const handleOpenViewer = () => {
    if (onNavigateToHeritage) {
      onNavigateToHeritage(site.idNumber);
    } else {
      navigateToAtlasRoute(`heritage?id=${site.idNumber}`);
    }
    onClose();
  };

  return (
    <AnimatePresence>
      <AtlasDialog
        isOpen={Boolean(site)}
        onClose={onClose}
        label={site.site}
        overlayClassName="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/60 dark:bg-black/75 backdrop-blur-md"
        className="relative w-full max-w-2xl max-h-[92dvh] overflow-hidden rounded-3xl bg-parchment dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800/90 shadow-2xl flex flex-col text-left z-10"
        motionProps={{
          initial: { opacity: 0, scale: 0.95, y: 16 },
          animate: { opacity: 1, scale: 1, y: 0 },
          exit: { opacity: 0, scale: 0.95, y: 16 },
          transition: { type: 'spring', damping: 28, stiffness: 380 }
        }}
      >
          {/* Header Bar */}
          <div className="px-5 py-3.5 border-b border-stone-200/80 dark:border-stone-800/80 flex items-center justify-between gap-3 bg-parchment/95 dark:bg-stone-900/95 backdrop-blur-xs shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                  site.category === 'Natural'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : site.category === 'Mixed'
                      ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-700 dark:text-indigo-300'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
                }`}
              >
                <Landmark className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold text-amber-800 dark:text-amber-400">
                    {e('unesco_whc_num', 'UNESCO WHC #{id}').replace('{id}', String(site.idNumber))}
                  </span>
                  <span className="text-stone-400" aria-hidden="true">·</span>
                  <span className={`text-3xs uppercase font-mono font-bold ${palette.badgeText}`}>
                    {e('unesco_category_heritage', '{category} Heritage').replace('{category}', site.category)}
                  </span>
                  {site.danger && (
                    <span className="inline-flex items-center gap-1 text-3xs font-mono font-bold text-rose-700 dark:text-rose-300">
                      <span className="text-stone-400" aria-hidden="true">·</span>
                      <AlertTriangle className="w-3 h-3" />
                      <span>{e('unesco_in_danger', 'In Danger')}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={e('unesco_close_aria', 'Close site details')}
              className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors cursor-pointer"
              title={e('close_modal')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Content Body */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
            {/* Visual Header / Photo Preview */}
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-stone-200 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800/80 shadow-inner group">
              <ProgressiveImage
                src={displayImage}
                fallbackSrc={`https://whc.unesco.org/uploads/sites/site_${site.idNumber}.jpg`}
                alt={site.site}
                width={640}
                height={360}
                priority
                containerClassName="w-full h-full"
                className="w-full h-full object-cover transition-[opacity,transform] duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/25 to-transparent pointer-events-none" />

              {/* Badges on image */}
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md text-white font-mono text-3xs font-bold flex items-center gap-1.5 border border-white/20">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>{e('unesco_offline_ready')}</span>
                </span>
              </div>

              {/* Photographer & License Pill on Image */}
              <div className="absolute top-3 right-3 flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-md text-amber-300 font-mono text-3xs font-bold flex items-center gap-1.5 border border-white/20 shadow-md">
                  <Camera className="w-3 h-3 text-amber-400 shrink-0" />
                  <span className="truncate max-w-[140px] sm:max-w-[220px]">{site.photographer || e('unesco_default_photographer')}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-200 font-bold text-4xs">{site.license || 'CC BY-SA 3.0 IGO'}</span>
                </span>
              </div>

              {/* Title overlay at bottom of photo */}
              <div className="absolute bottom-3 left-4 right-4 text-white">
                <h2 className="font-serif font-bold text-lg sm:text-xl md:text-2xl leading-tight drop-shadow-md">
                  {site.site}
                </h2>
                <div className="flex items-center gap-2.5 mt-1 text-xs text-stone-200 drop-shadow-xs flex-wrap font-mono">
                  <span>{site.states}</span>
                  {site.location && <span>• {site.location}</span>}
                  <span>• {e('unesco_inscribed_year').replace('{year}', String(site.dateInscribed))}</span>
                </div>
              </div>
            </div>

            {/* State Party & Territory Card */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-stone-100/80 dark:bg-stone-800/50 border border-stone-200/80 dark:border-stone-800">
              <div className="flex items-center gap-2.5 min-w-0">
                {site.entityId && country ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (onSelectCountry) onSelectCountry(site.entityId!);
                      onClose();
                    }}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 hover:border-amber-500 text-xs font-semibold text-stone-800 dark:text-stone-100 shadow-2xs transition-all cursor-pointer"
                    title={e('kingdom_inspect_country').replace('{name}', country.name)}
                  >
                    <CountryFlag entityId={site.entityId} size="xs" />
                    <span>{country.name}</span>
                    <ArrowRight className="w-3 h-3 text-stone-400" />
                  </button>
                ) : (
                  <div className="flex items-center gap-2 text-xs font-bold text-stone-800 dark:text-stone-100">
                    <Globe2 className="w-4 h-4 text-amber-600" />
                    <span>{site.states}</span>
                  </div>
                )}
                <span className="text-xs font-mono text-stone-500 dark:text-stone-400">
                  ({site.region})
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs font-mono text-stone-600 dark:text-stone-400">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>{site.dateInscribed}</span>
                </span>
                <span className="px-2 py-0.5 rounded-md bg-stone-200 dark:bg-stone-700/60 text-stone-700 dark:text-stone-300 font-bold">
                  {e('unesco_criteria').replace('{criteria}', site.criteriaTxt)}
                </span>
              </div>

              {country && (() => {
                const kingdomMatch = getCountryKingdomMatches(country)[0];
                const ethnicMatch = getCountryEthnicGroupMatches(country)[0];
                const tongueMatch = getCountryMotherTongueMatches(country)[0];
                if (!kingdomMatch && !ethnicMatch && !tongueMatch) return null;
                return (
                  <div className="w-full pt-2.5 mt-0.5 border-t border-stone-200/70 dark:border-stone-700/70 flex flex-wrap items-center gap-2">
                    <span className="text-3xs font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 font-bold">
                      {e('unesco_connected_records')}
                    </span>
                    {kingdomMatch && (
                      <button
                        type="button"
                        onClick={() => {
                          navigateToAtlasRoute(buildEntityKingdomsRoute(country));
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 hover:border-amber-500 text-3xs font-mono font-semibold text-amber-900 dark:text-amber-300 transition-colors cursor-pointer"
                      >
                        <Crown className="w-3 h-3" />
                        <span>{kingdomMatch.name}</span>
                      </button>
                    )}
                    {ethnicMatch && (
                      <button
                        type="button"
                        onClick={() => {
                          navigateToAtlasRoute(buildEntityEthnicTreeRoute(country));
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 hover:border-amber-500 text-3xs font-mono font-semibold text-stone-800 dark:text-stone-200 transition-colors cursor-pointer"
                      >
                        <Dna className="w-3 h-3 text-amber-700 dark:text-amber-400" />
                        <span>{ethnicMatch}</span>
                      </button>
                    )}
                    {tongueMatch && (
                      <button
                        type="button"
                        onClick={() => {
                          navigateToAtlasRoute(buildEntityLanguagesRoute(country));
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 hover:border-teal-500 text-3xs font-mono font-semibold text-teal-800 dark:text-teal-300 transition-colors cursor-pointer"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>{tongueMatch.language}</span>
                      </button>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Summary & Narrative */}
            <div className="space-y-2">
              <h3 className="font-serif font-bold text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400">
                {e('unesco_summary_heading')}
              </h3>
              <p className="font-serif text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                {site.shortDescription || site.longDescription || e('unesco_summary_fallback')}
              </p>
              {site.longDescription && site.longDescription !== site.shortDescription && (
                <p className="font-serif text-xs text-stone-600 dark:text-stone-400 leading-relaxed pt-2">
                  {site.longDescription}
                </p>
              )}
            </div>

            {/* Quantitative Cartographic Telemetry Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              <div className="p-3 rounded-xl bg-white dark:bg-stone-950/70 border border-stone-200/80 dark:border-stone-800 text-left">
                <div className="text-3xs font-mono uppercase text-stone-400">{e('unesco_latitude', 'Latitude')}</div>
                <div className="text-xs font-mono font-bold text-stone-800 dark:text-stone-200 mt-0.5">
                  {site.latitude !== undefined ? `${site.latitude.toFixed(4)}°` : 'N/A'}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-stone-950/70 border border-stone-200/80 dark:border-stone-800 text-left">
                <div className="text-3xs font-mono uppercase text-stone-400">{e('unesco_longitude', 'Longitude')}</div>
                <div className="text-xs font-mono font-bold text-stone-800 dark:text-stone-200 mt-0.5">
                  {site.longitude !== undefined ? `${site.longitude.toFixed(4)}°` : 'N/A'}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-stone-950/70 border border-stone-200/80 dark:border-stone-800 text-left">
                <div className="text-3xs font-mono uppercase text-stone-400">{e('unesco_protected_area', 'Protected Area')}</div>
                <div className="text-xs font-mono font-bold text-stone-800 dark:text-stone-200 mt-0.5">
                  {site.areaHectares ? `${fmtNum(Number(site.areaHectares))} ha` : e('unesco_boundary_defined')}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-stone-950/70 border border-stone-200/80 dark:border-stone-800 text-left">
                <div className="text-3xs font-mono uppercase text-stone-400">{e('unesco_transboundary', 'Transboundary')}</div>
                <div className="text-xs font-mono font-bold text-stone-800 dark:text-stone-200 mt-0.5">
                  {site.transboundary ? e('unesco_multistate', 'Multi-State') : e('unesco_national', 'National')}
                </div>
              </div>
            </div>

            {/* Comprehensive Attribution & Licensing Metadata Card */}
            <div className="space-y-3 p-4 sm:p-5 rounded-2xl bg-amber-900/5 dark:bg-amber-950/20 border border-amber-900/15 dark:border-amber-500/25 shadow-xs">
              {/* Card Header with Badges */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-amber-900/10 dark:bg-amber-400/15 border border-amber-900/20 dark:border-amber-400/25 flex items-center justify-center text-amber-900 dark:text-amber-400">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-2xs font-mono uppercase font-bold tracking-wider text-amber-950 dark:text-amber-400">
                    {e('unesco_attr_heading')}
                  </span>
                </div>
                <span 
                  className="text-amber-950 dark:text-amber-300 font-mono text-3xs font-bold shrink-0"
                  title={e('unesco_cc_title')}
                >
                  {site.license || 'CC BY-SA 3.0 IGO'}
                </span>
              </div>

              {/* Curated Attribution Callout with Copy Action */}
              <div className="p-3.5 rounded-xl bg-white/90 dark:bg-stone-900/90 border border-amber-900/15 dark:border-amber-500/20 space-y-2 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-3xs uppercase font-mono font-bold tracking-wider text-amber-900 dark:text-amber-400">
                    {e('unesco_attr_notice')}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const text = site.attributionText || `Photo © UNESCO / WHC (${site.states}) • WHC #${site.idNumber} (CC BY-SA 3.0 IGO)`;
                      void copyToClipboard(text, 'attribution', e('unesco_copied_announce'));
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-3xs font-mono font-semibold text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700 transition-colors cursor-pointer"
                    title={e('unesco_copy_notice_title')}
                  >
                    {hasCopiedAttribution ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-500" />
                        <span className="text-emerald-700 dark:text-emerald-400 font-bold">{e('unesco_copied', 'Copied!')}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-stone-500" />
                        <span>{e('unesco_copy_notice', 'Copy Notice')}</span>
                      </>
                    )}
                  </button>
                  <span className="sr-only" role="status" aria-live="polite">{liveAnnouncement}</span>
                </div>

                <div className="p-2.5 rounded-lg bg-amber-50/70 dark:bg-stone-950/70 border border-amber-200/70 dark:border-stone-800 font-serif text-[12.5px] text-stone-900 dark:text-stone-100 leading-relaxed select-all">
                  {site.attributionText || `Photo © UNESCO / WHC (${site.states}) • WHC #${site.idNumber} (CC BY-SA 3.0 IGO)`}
                </div>

                {/* Photographer & Archival Documentation Credits Emphasis */}
                <div className="flex items-start gap-2.5 p-2 rounded-lg bg-amber-500/10 dark:bg-amber-400/10 border border-amber-500/20 text-xs font-mono">
                  <span className="p-1 rounded-md bg-amber-500/20 text-amber-900 dark:text-amber-300 shrink-0 mt-0.5">
                    <Camera className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0">
                    <span className="text-3xs uppercase text-amber-900 dark:text-amber-300 font-bold block">
                      {e('unesco_photo_credits')}
                    </span>
                    <span className="font-bold text-stone-900 dark:text-stone-100 block text-[12px] mt-0.5">
                      {site.photographer || e('unesco_default_photographer')}
                    </span>
                    <span className="text-3xs text-stone-600 dark:text-stone-400 block mt-0.5 font-sans">
                      {e('unesco_role_prefix')} {site.authorRole || e('unesco_default_role')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Provenance & Rights Registry Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-xl bg-white/70 dark:bg-stone-900/60 border border-stone-200/70 dark:border-stone-800">
                  <span className="text-4xs uppercase font-sans font-semibold text-stone-500 dark:text-stone-400 block">
                    {e('unesco_creator_party')}
                  </span>
                  <span className="text-stone-900 dark:text-stone-100 font-semibold block truncate mt-0.5">
                    {site.creator || e('unesco_default_creator').replace('{states}', site.states)}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-white/70 dark:bg-stone-900/60 border border-stone-200/70 dark:border-stone-800">
                  <span className="text-4xs uppercase font-sans font-semibold text-stone-500 dark:text-stone-400 block">
                    {e('unesco_institution', 'Institution')}
                  </span>
                  <span className="text-stone-900 dark:text-stone-100 font-semibold block truncate mt-0.5">
                    {site.institution || 'UNESCO World Heritage Centre'}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-white/70 dark:bg-stone-900/60 border border-stone-200/70 dark:border-stone-800">
                  <span className="text-4xs uppercase font-sans font-semibold text-stone-500 dark:text-stone-400 block">
                    {e('unesco_registry_id')}
                  </span>
                  <span className="text-stone-900 dark:text-stone-100 font-semibold block truncate mt-0.5">
                    {site.collectionOrRegistryId || `WHC-${site.idNumber}`}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-white/70 dark:bg-stone-900/60 border border-stone-200/70 dark:border-stone-800">
                  <span className="text-4xs uppercase font-sans font-semibold text-stone-500 dark:text-stone-400 block">
                    {e('unesco_author_role', 'Author Role')}
                  </span>
                  <span className="text-stone-900 dark:text-stone-100 font-semibold block truncate mt-0.5">
                    {site.authorRole || e('unesco_default_role')}
                  </span>
                </div>
              </div>

              {/* License & Rights Descriptions */}
              <div className="p-3 rounded-xl bg-white/80 dark:bg-stone-900/70 border border-stone-200/80 dark:border-stone-800 space-y-2 text-xs font-mono">
                <div className="flex flex-col gap-0.5">
                  <span className="text-4xs uppercase font-sans font-semibold text-stone-500 dark:text-stone-400">
                    {e('unesco_license_spec')}
                  </span>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-stone-900 dark:text-stone-100 font-bold">
                      {site.license || 'CC BY-SA 3.0 IGO'}
                    </span>
                    <span className="text-stone-600 dark:text-stone-400 text-2xs">
                      ({e('unesco_cc_title')})
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-0.5 pt-1.5 border-t border-stone-200/60 dark:border-stone-800">
                  <span className="text-4xs uppercase font-sans font-semibold text-stone-500 dark:text-stone-400">
                    {e('unesco_rights_stmt')}
                  </span>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-stone-900 dark:text-stone-100 font-bold">
                      {e('unesco_edu_use')}
                    </span>
                    <span className="font-mono text-3xs text-stone-500 dark:text-stone-400 truncate">
                      ({site.rightsStatement || 'https://rightsstatements.org/vocab/InC-EDU/1.0/'})
                    </span>
                  </div>
                </div>
              </div>

              {/* Outbound Archival & Rights Links */}
              <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-amber-900/10 dark:border-amber-500/20">
                <a
                  href={site.primaryUrl || site.httpUrl || `https://whc.unesco.org/en/list/${site.idNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white dark:bg-stone-100 dark:hover:bg-stone-200 dark:text-stone-900 text-xs font-mono font-bold transition-all shadow-2xs"
                  title={e('unesco_canonical_title')}
                >
                  <span>{e('unesco_canonical_listing', 'Canonical Listing')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <a
                  href={site.highResDownloadUrl || site.imageUrl || displayImage}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-900/15 hover:bg-amber-900/25 dark:bg-amber-400/15 dark:hover:bg-amber-400/25 text-amber-950 dark:text-amber-200 border border-amber-900/25 dark:border-amber-400/30 text-xs font-mono font-bold transition-all shadow-2xs"
                  title={e('unesco_download_title')}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{e('unesco_archival_image', 'Archival Image')}</span>
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>

                <a
                  href={site.licenseUrl || 'https://creativecommons.org/licenses/by-sa/3.0/igo/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-2xs font-mono text-amber-900 dark:text-amber-400 hover:underline px-2 py-1"
                >
                  <span>{e('unesco_cc_terms')}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>

                <a
                  href={site.rightsStatement || 'https://rightsstatements.org/vocab/InC-EDU/1.0/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-2xs font-mono text-stone-600 dark:text-stone-400 hover:underline px-2 py-1"
                >
                  <span>RightsStatements.org</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Action Footer with Link to Full UNESCO Viewer */}
          <div className="p-4 sm:p-5 border-t border-stone-200/80 dark:border-stone-800/80 bg-stone-100/60 dark:bg-stone-950/60 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              {/* External Link to UNESCO WHC */}
              <a
                href={officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white text-xs font-mono font-semibold transition-all cursor-pointer"
                title={e('unesco_whc_link_title')}
              >
                <span>whc.unesco.org</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs font-mono font-bold hover:bg-stone-300 transition-colors cursor-pointer"
              >
                {e('unesco_dismiss', 'Dismiss')}
              </button>

              {/* PRIMARY ACTION: Link to Full UNESCO Viewer */}
              <button
                type="button"
                onClick={handleOpenViewer}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-amber-900 hover:bg-amber-800 dark:bg-amber-700 dark:hover:bg-amber-800 text-white text-xs font-serif font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                <Landmark className="w-4 h-4 text-amber-300" />
                <span>{e('unesco_open_viewer')}</span>
                <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
              </button>
            </div>
          </div>
      </AtlasDialog>
    </AnimatePresence>
  );
};

export default UnescoSiteDetailModal;
