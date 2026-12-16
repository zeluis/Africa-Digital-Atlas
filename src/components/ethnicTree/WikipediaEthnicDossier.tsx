import React, { useEffect, useState, Suspense } from 'react';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { m, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  ExternalLink, 
  MapPin, 
  Languages, 
  Users, 
  Flame, 
  X, 
  Compass, 
  Sparkles, 
  ShieldCheck, 
  ChevronRight, 
  ChevronLeft, 
  ChevronDown, 
  ChevronUp, 
  Volume2,
  Minimize2,
  Maximize2
} from 'lucide-react';
import { WikipediaEthnicEntry } from '../../data/wikipediaEthnicAtlas';
import { getEthnicDossier, parseLanguageChain } from '../../services/wikipediaService';
const RichEditorialCountryDevelopmentPanel = lazyWithRetry(
  () => import('./RichEditorialCountryDevelopmentPanel').then(m => ({ default: m.RichEditorialCountryDevelopmentPanel })),
  'RichEditorialCountryDevelopmentPanel'
);
import { AFRICAN_MOTHER_TONGUES, playMotherTongueAudio, useMotherTonguesAudioLoaded } from '../../data/motherTonguesAudioData';
import { resolveMotherTongueAudioMatch } from '../../data/atlasCrossLinks';
import { useTranslation } from '../../i18n';

const EXPLICIT_MOTHER_TONGUE_ALIASES: Array<[RegExp, string]> = [
  [/\b(yoruba|egba|ijebu|oyo|ife|ekiti)\b/i, 'yoruba'],
  [/\b(igbo|ibo|onitsha|arochukwu|anambra)\b/i, 'igbo'],
  [/\b(hausa)\b/i, 'hausa'],
  [/\b(swahili|waswahili|zanzibari|shirazi)\b/i, 'swahili'],
  [/\b(akan|asante|ashanti|fante|fanti|twi|akuapem|baoule|baule|bono|anyin)\b/i, 'akan'],
  [/\b(fon|fongbe|ewe|aja|gun|mina|adja)\b/i, 'fon'],
  [/\b(zulu|isizulu|swazi|ndebele)\b/i, 'zulu'],
  [/\b(xhosa|isixhosa|thembu|mpondo|pondo)\b/i, 'xhosa'],
  [/\b(amhara|amharic)\b/i, 'amharic'],
  [/\b(oromo|afaanoromoo)\b/i, 'oromo'],
  [/\b(somali|isaq|darod|hawiye|dir|rahanweyn)\b/i, 'somali'],
  [/\b(amazigh|berber|kabyle|tuareg|touareg|riffian|shilha|tashelhit|chaoui|tamazight|zenata)\b/i, 'tamazight'],
  [/\b(arab|maghrebi|hassaniya|moor|moroccan|algerian|tunisian)\b/i, 'arabic_maghrebi'],
  [/\b(wolof|serer|lebou)\b/i, 'wolof'],
  [/\b(fula|fulani|fulbe|peul|pulaar|fulfulde|toucouleur|tukulor|halpulaar)\b/i, 'fula'],
  [/\b(lingala|kongo|bakongo|mongo|bamongo|luba|ngala|bangala)\b/i, 'lingala'],
  [/\b(nama|damara|khoekhoe|khoikhoi|san|khoisan)\b/i, 'khoekhoegowab'],
  [/\b(capeverdean|caboverdean|kriolu|crioulo|kabuverdianu|badiu)\b/i, 'kabuverdianu'],
];

function resolveMotherTongueForEthnicity(ethnicName: string, dossierLanguages?: string) {
  const normalizedName = ethnicName.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const haystack = `${normalizedName} ${dossierLanguages || ''}`;
  for (const [pattern, tongueId] of EXPLICIT_MOTHER_TONGUE_ALIASES) {
    if (pattern.test(haystack) && AFRICAN_MOTHER_TONGUES[tongueId]) {
      return AFRICAN_MOTHER_TONGUES[tongueId];
    }
  }
  const lookupKey = normalizedName.toLowerCase().replace(/[^a-z]/g, '');
  return Object.values(AFRICAN_MOTHER_TONGUES).find(t =>
    lookupKey.includes(t.id) ||
    t.language.toLowerCase().includes(ethnicName.toLowerCase()) ||
    (dossierLanguages && dossierLanguages.toLowerCase().includes(t.language.toLowerCase()))
  );
}

interface WikipediaEthnicDossierProps {
  ethnicName: string;
  countryName?: string;
  regionName?: string;
  tastVolumeShare?: number;
  cohortLabel?: string;
  cohortColor?: string;
  siblingEthnicGroups?: Array<{ name: string; nodeX: number; nodeY: number }>;
  currentEthnicIndex?: number;
  onSelectEthnicIndex?: (index: number) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onClose: () => void;
  onFocusCoordinates?: () => void;
  onSelectLinguisticFamily?: (family: string) => void;
  onNavigateToMolecular?: () => void;
  onNavigateToFoundations?: () => void;
  onNavigateToSlaveTrade?: () => void;
  onSelectReport?: (reportId: string) => void;
  onNavigateToLanguages?: (langId?: string) => void;
}

export const WikipediaEthnicDossier: React.FC<WikipediaEthnicDossierProps> = ({
  ethnicName,
  countryName,
  regionName,
  tastVolumeShare,
  cohortLabel,
  cohortColor,
  siblingEthnicGroups = [],
  currentEthnicIndex = 0,
  onSelectEthnicIndex,
  isCollapsed = false,
  onToggleCollapse,
  onClose,
  onFocusCoordinates,
  onSelectLinguisticFamily,
  onNavigateToMolecular,
  onNavigateToFoundations,
  onNavigateToSlaveTrade,
  onSelectReport,
  onNavigateToLanguages
}) => {
  const { language } = useTranslation();
  useMotherTonguesAudioLoaded();
  const [dossier, setDossier] = useState<WikipediaEthnicEntry | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [imageFailed, setImageFailed] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setImageFailed(false);

    getEthnicDossier(ethnicName, language).then((data) => {
      if (isMounted) {
        setDossier(data);
        setIsLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [ethnicName, language]);

  const languageChain = dossier ? parseLanguageChain(dossier.languages) : [];
  const totalSiblings = siblingEthnicGroups.length;
  const hasPagination = totalSiblings > 1 && onSelectEthnicIndex !== undefined;

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hasPagination) return;
    const prevIdx = (currentEthnicIndex - 1 + totalSiblings) % totalSiblings;
    onSelectEthnicIndex!(prevIdx);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hasPagination) return;
    const nextIdx = (currentEthnicIndex + 1) % totalSiblings;
    onSelectEthnicIndex!(nextIdx);
  };

  // If collapsed, render sleek floating status capsule
  if (isCollapsed) {
    return (
      <m.div
        initial={{ opacity: 0, y: -16, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -16, scale: 0.95 }}
        className="absolute top-4 right-4 sm:right-6 z-30 flex items-center gap-2 p-1.5 pr-3 rounded-full bg-parchment-cream/95 dark:bg-parchment-dark/95 border border-parchment-border dark:border-parchment-border-dark shadow-[0_12px_40px_rgba(0,0,0,0.25)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur-md no-drag"
        id="wikipedia-ethnic-dossier-collapsed"
      >
        <button
          type="button"
          onClick={onToggleCollapse}
          className="flex items-center gap-2 pl-2 text-left cursor-pointer hover:opacity-80 transition-opacity"
        >
          <div className="w-7 h-7 rounded-full bg-ochre/20 text-ochre-rust dark:text-amber-soft grid place-items-center">
            <BookOpen className="w-3.5 h-3.5" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-ink-warm dark:text-ink-warm-light leading-tight flex items-center gap-1.5">
              {ethnicName}
              {countryName && <span className="text-3xs text-sepia-muted dark:text-bronze-light font-normal">({countryName})</span>}
            </span>
            {hasPagination && (
              <span className="text-4xs font-mono text-ochre font-semibold">
                Lineage {currentEthnicIndex + 1} of {totalSiblings}
              </span>
            )}
          </div>
        </button>

        {hasPagination && (
          <div className="flex items-center gap-1 pl-1 border-l border-parchment-border dark:border-parchment-border-dark">
            <button
              type="button"
              onClick={handlePrev}
              className="p-1 rounded-full text-sepia-muted hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              title="Previous ethnic lineage in country"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="p-1 rounded-full text-sepia-muted hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              title="Next ethnic lineage in country"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="flex items-center gap-1 pl-1 border-l border-parchment-border dark:border-parchment-border-dark">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="p-1.5 rounded-full text-sepia-muted hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Expand dossier panel"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-sepia-muted hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close dossier"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </m.div>
    );
  }

  return (
    <m.aside 
      initial={{ opacity: 0, x: 28, scale: 0.98 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 20, scale: 0.98 }}
      transition={{ type: "spring", damping: 27, stiffness: 330 }}
      className="@container dossier-container absolute top-4 right-4 z-30 w-80 sm:w-96 max-h-[calc(100vh-32px)] flex flex-col rounded-3xl bg-parchment-cream/95 dark:bg-parchment-dark/95 border border-parchment-border dark:border-parchment-border-dark shadow-[0_16px_50px_rgba(75,55,35,0.18)] dark:shadow-[0_16px_50px_rgba(0,0,0,0.6)] backdrop-blur-md overflow-hidden no-drag"
      id="wikipedia-ethnic-dossier"
      aria-label={`Encyclopedic dossier for ${ethnicName}`}
    >
      {/* 1. Header Bar with Linear Traversal & Collapse */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-parchment-border dark:border-parchment-border-dark bg-parchment-sepia/50 dark:bg-[#161412]/50">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-xl bg-ochre/15 border border-ochre/30 text-ochre-rust dark:text-amber-soft grid place-items-center shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-xs font-bold text-ink-warm dark:text-ink-warm-light leading-tight truncate">
                Wikipedia Cultural Dossier
              </h2>
              <span className="inline-flex items-center px-1.5 py-0.5 text-4xs font-semibold rounded-md bg-[#1A73E8]/15 text-[#1A73E8] dark:text-[#8AB4F8] border border-[#1A73E8]/30 shrink-0">
                <ShieldCheck className="w-2.5 h-2.5 mr-0.5" />
                Verified
              </span>
            </div>
            <p className="text-3xs text-sepia-muted dark:text-bronze-light truncate">
              {countryName ? `${countryName} Lineage Corpus` : 'Ethno-Historical Monograph'}
            </p>
          </div>
        </div>

        {/* Header Controls: Prev/Next pagination, Minimize, Close */}
        <div className="flex items-center gap-1 shrink-0">
          {hasPagination && (
            <div className="flex items-center gap-1 bg-ochre/10 dark:bg-ochre/15 border border-ochre/25 rounded-full px-1.5 py-0.5 mr-1">
              <button
                type="button"
                onClick={handlePrev}
                className="w-5 h-5 rounded-full flex items-center justify-center text-ochre-rust dark:text-amber-soft hover:bg-ochre/20 transition-colors cursor-pointer"
                title="Previous lineage in country"
                aria-label="Previous ethnic lineage"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-3xs font-mono font-bold text-ochre-rust dark:text-amber-soft px-0.5 select-none">
                {currentEthnicIndex + 1}/{totalSiblings}
              </span>
              <button
                type="button"
                onClick={handleNext}
                className="w-5 h-5 rounded-full flex items-center justify-center text-ochre-rust dark:text-amber-soft hover:bg-ochre/20 transition-colors cursor-pointer"
                title="Next lineage in country"
                aria-label="Next ethnic lineage"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="w-7 h-7 rounded-full flex items-center justify-center text-sepia-muted hover:text-ink-warm dark:hover:text-ink-warm-light hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              title="Collapse to floating ribbon"
              aria-label="Collapse dossier"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center text-sepia-muted hover:text-ink-warm dark:hover:text-ink-warm-light hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close dossier"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Scrollable Body with Hover-Expanded Floating Scrollbar & Click-Through Bottom Fade */}
      <div className="relative flex-1 min-h-0 overflow-hidden flex flex-col">
        <div className="flex-1 overflow-y-auto stable-gutter sleek-scrollbar-amber p-4 space-y-4 text-xs pb-10">
        {/* Visual Hero Image Banner (if available from Wikipedia) */}
        {dossier?.thumbnail && !imageFailed ? (
          <div className="relative w-full rounded-2xl overflow-hidden border border-parchment-border dark:border-parchment-border-dark shadow-inner bg-black/10">
            <img 
              src={dossier.thumbnail} 
              alt={dossier.name}
              width={360}
              height={240}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="w-full h-auto max-h-none block object-contain"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 via-40% to-transparent pt-16 pb-3 px-3 text-white pointer-events-none">
              <div className="flex flex-col gap-0.5">
                <h3 className="text-base font-serif font-bold tracking-wide drop-shadow-sm">
                  {dossier.canonicalTitle || dossier.article || `${ethnicName} people`}
                </h3>
                <div className="flex items-center gap-1.5 text-3xs text-white/90">
                  <span className="font-mono bg-white/20 px-2 py-0.5 rounded-md backdrop-blur-xs">
                    Tree Node: {ethnicName}
                  </span>
                  {countryName && <span>· {countryName}</span>}
                </div>
              </div>
              <p className="text-3xs opacity-90 truncate mt-1">
                {dossier.description || `Historic lineage rooted in ${countryName || 'Africa'}`}
              </p>
            </div>
          </div>
        ) : (
          <div className="relative w-full p-4 rounded-2xl border border-ochre/30 bg-gradient-to-br from-ochre/10 to-[#BF4342]/10 dark:from-ochre/15 dark:to-[#BF4342]/15">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-3xs uppercase tracking-wider font-mono text-ochre font-bold">
                  SOVEREIGN ETHNIC LINEAGE
                </span>
                <h3 className="text-lg font-serif font-bold text-ink-warm dark:text-ink-warm-light mt-0.5">
                  {dossier?.canonicalTitle || dossier?.article || `${ethnicName} people`}
                </h3>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap text-xs text-sepia-muted dark:text-bronze-light">
                  <span className="font-mono bg-ochre/15 text-ochre-rust dark:text-amber-soft px-2 py-0.5 rounded-md text-3xs font-semibold">
                    Tree Node: {ethnicName}
                  </span>
                  {(countryName || regionName) && (
                    <span className="flex items-center gap-1 text-2xs">
                      <MapPin className="w-3 h-3 text-ochre" />
                      <span>{countryName ? `${countryName}` : ''}{regionName ? ` (${regionName})` : ''}</span>
                    </span>
                  )}
                </div>
              </div>
              <Sparkles className="w-5 h-5 text-ochre/60 shrink-0" />
            </div>
          </div>
        )}

        {/* Slave Voyages (TAST) Quantitative Context Banner */}
        {(tastVolumeShare !== undefined || cohortLabel) && (
          <div className="p-3 rounded-2xl bg-parchment-sepia/80 dark:bg-[#161412]/80 border border-parchment-border dark:border-parchment-border-dark">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#BF4342]" />
                <span className="font-semibold text-2xs text-ink-warm dark:text-ink-warm-light">
                  Trans-Atlantic Slave Trade (TAST) Cohort
                </span>
              </div>
              {tastVolumeShare !== undefined && (
                <span className="inline-flex items-center gap-1.5 text-3xs font-mono font-bold text-ink-warm dark:text-ink-warm-light tabular-nums">
                  <svg width="8" height="8" viewBox="0 0 8 8" className="shrink-0" aria-hidden="true">
                    <circle cx="4" cy="4" r="4" fill={cohortColor || '#049B4D'} />
                  </svg>
                  <span>{tastVolumeShare.toFixed(1)}% Volume</span>
                </span>
              )}
            </div>
            <p className="mt-1 text-2xs text-sepia-muted dark:text-bronze-light leading-relaxed">
              {cohortLabel 
                ? `Mapped within the sovereign embarkation corridor: ${cohortLabel}.`
                : `Documented demographic departure records cross-referenced in the Du Bois / Emory Trans-Atlantic Slave Trade (TAST) archives.`
              }
            </p>
          </div>
        )}

        {/* Encyclopedic Summary Lead */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-3xs font-bold uppercase tracking-wider font-mono text-sepia-muted dark:text-bronze-light">
              ENCYCLOPEDIC SUMMARY
            </span>
            {dossier?.url && (
              <a
                href={dossier.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-3xs text-ochre hover:underline flex items-center gap-1 shrink-0 font-medium"
              >
                <span>en.wikipedia.org</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          <div 
            id="wikipedia-dossier-summary-card"
            className="p-4 rounded-2xl bg-white/70 dark:bg-black/35 backdrop-blur-xs border border-parchment-border dark:border-parchment-border-dark shadow-xs hover:border-ochre/40 dark:hover:border-ochre/40 transition-colors space-y-2.5"
          >
            {/* Prominent Canonical Wikipedia Title */}
            <div className="flex items-baseline justify-between gap-2 border-b border-parchment-border/60 dark:border-parchment-border-dark/60 pb-2">
              <h4 className="text-sm font-serif font-bold text-ink-warm dark:text-ink-warm-light">
                {dossier?.canonicalTitle || dossier?.article || `${ethnicName} people`}
              </h4>
              <span className="text-3xs text-sepia-muted dark:text-bronze-light font-mono">
                Wikipedia Article
              </span>
            </div>

            {isLoading ? (
              <div 
                id="wikipedia-summary-skeleton"
                className="space-y-2.5 py-1 min-h-[96px] flex flex-col justify-center"
                aria-label="Loading summary paragraph"
                role="status"
              >
                <div className="h-3 bg-parchment-border/80 dark:bg-parchment-border-dark/80 rounded-md w-full motion-safe:animate-pulse" />
                <div className="h-3 bg-parchment-border/70 dark:bg-parchment-border-dark/70 rounded-md w-[95%] motion-safe:animate-pulse" />
                <div className="h-3 bg-parchment-border/60 dark:bg-parchment-border-dark/60 rounded-md w-[88%] motion-safe:animate-pulse" />
                <div className="h-3 bg-parchment-border/50 dark:bg-parchment-border-dark/50 rounded-md w-[60%] motion-safe:animate-pulse" />
              </div>
            ) : (
              <p 
                id="wikipedia-summary-paragraph"
                className="text-ink-warm dark:text-[#E8DFD5] leading-relaxed text-[13px] font-sans antialiased min-h-[96px]"
              >
                {dossier?.extract || 
                  `The ${dossier?.canonicalTitle || `${ethnicName} people`} are an indigenous African population with extensive documented cultural, linguistic, and historical presence in ${countryName || 'Africa'}.`
                }
              </p>
            )}
          </div>

          {/* Sophisticated Link to the Languages Page */}
          {onNavigateToLanguages && (
            <button
              id="dossier-languages-page-link"
              type="button"
              onClick={() => {
                const directMatch =
                  resolveMotherTongueAudioMatch(`${ethnicName} ${dossier?.languages || ''}`) ||
                  resolveMotherTongueForEthnicity(ethnicName, dossier?.languages);
                onNavigateToLanguages(directMatch?.id);
              }}
              className="w-full mt-2.5 p-3 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-ochre/10 to-amber-500/10 hover:from-emerald-500/20 hover:via-ochre/20 hover:to-amber-500/20 border border-emerald-500/30 dark:border-emerald-500/40 text-ink-warm dark:text-ink-warm-light transition-all duration-200 cursor-pointer flex items-center justify-between group/langDossier shadow-xs hover:shadow-md active:scale-[0.99]"
              title="Explore 2,000+ African languages and 6 major linguistic phyla in the Languages Atlas"
            >
              <div className="flex items-center gap-2.5 text-left">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/15 dark:bg-emerald-500/25 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover/langDossier:scale-110 transition-transform shadow-xs">
                  <Languages className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                    <span>Explore African Languages Atlas</span>
                    <span className="text-4xs px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 font-mono font-bold uppercase tracking-wider">
                      6 Phyla
                    </span>
                  </div>
                  <div className="text-2xs text-sepia-muted dark:text-bronze-light">
                    Deep dive into 6 phyla, phonetic roots & spoken greetings
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 group-hover/langDossier:translate-x-1 transition-transform" />
            </button>
          )}
        </div>

        {/* Linguistic Family Lineage */}
        {languageChain.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-3xs font-bold uppercase tracking-wider font-mono text-sepia-muted dark:text-bronze-light">
              <Languages className="w-3.5 h-3.5 text-ochre" />
              <span>LINGUISTIC LINEAGE PHYLUM</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 p-2.5 rounded-2xl bg-white/40 dark:bg-black/20 border border-parchment-border/60 dark:border-parchment-border-dark/60">
              {languageChain.map((lang, idx) => (
                <React.Fragment key={idx}>
                  <button
                    type="button"
                    onClick={() => onSelectLinguisticFamily?.(lang)}
                    className="px-2 py-0.5 rounded-md text-2xs font-medium bg-ochre/10 dark:bg-ochre/20 text-ochre-rust dark:text-amber-soft hover:bg-ochre/25 transition-colors cursor-pointer"
                    title={`Filter by linguistic phylum: ${lang}`}
                  >
                    {lang}
                  </button>
                  {idx < languageChain.length - 1 && (
                    <ChevronRight className="w-3 h-3 text-[#A89887] dark:text-[#6E6255]" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}

        {/* Primary Homeland & Territorial Distribution */}
        {dossier?.homeland && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-3xs font-bold uppercase tracking-wider font-mono text-sepia-muted dark:text-bronze-light">
              <MapPin className="w-3.5 h-3.5 text-[#049B4D]" />
              <span>PRIMARY HOMELAND & TERRITORIES</span>
            </div>
            <div className="p-2.5 rounded-2xl bg-white/40 dark:bg-black/20 border border-parchment-border/60 dark:border-parchment-border-dark/60 text-2xs text-[#3E342B] dark:text-[#E2D8CC] leading-normal">
              {dossier.homeland}
            </div>
          </div>
        )}

        {/* Subgroups, Tribes & Clans */}
        {dossier?.subgroups && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-3xs font-bold uppercase tracking-wider font-mono text-sepia-muted dark:text-bronze-light">
              <Users className="w-3.5 h-3.5 text-[#486834]" />
              <span>SUBGROUPS, TRIBES & CASTES</span>
            </div>
            <div className="p-2.5 rounded-2xl bg-white/40 dark:bg-black/20 border border-parchment-border/60 dark:border-parchment-border-dark/60 text-2xs text-[#3E342B] dark:text-[#E2D8CC] leading-normal max-h-24 overflow-y-auto">
              {dossier.subgroups}
            </div>
          </div>
        )}

        {/* Religious Traditions & Cosmologies */}
        {dossier?.religion && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-3xs font-bold uppercase tracking-wider font-mono text-sepia-muted dark:text-bronze-light">
              <Sparkles className="w-3.5 h-3.5 text-ochre-rust" />
              <span>RELIGIOUS & COSMOLOGICAL TRADITIONS</span>
            </div>
            <div className="p-2.5 rounded-2xl bg-white/40 dark:bg-black/20 border border-parchment-border/60 dark:border-parchment-border-dark/60 text-2xs text-[#3E342B] dark:text-[#E2D8CC] leading-normal">
              {dossier.religion}
            </div>
          </div>
        )}

        {/* Mother Tongue Soundscape & Authentic Pronunciation */}
        {(() => {
          const matchedEntry = resolveMotherTongueForEthnicity(ethnicName, dossier?.languages);
          if (!matchedEntry) return null;

          return (
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-3xs font-bold uppercase tracking-wider font-mono text-amber-900 dark:text-amber-200">
                  <Volume2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>MOTHER TONGUE SOUNDSCAPE</span>
                </div>
                <button
                  type="button"
                  onClick={() => playMotherTongueAudio(matchedEntry)}
                  className="px-2.5 py-1 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-2xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95"
                  title="Listen to native greeting and tonal harmonics"
                >
                  <Volume2 className="w-3 h-3" />
                  <span>Listen</span>
                </button>
              </div>

              <div className="space-y-1">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-extrabold text-ink-warm dark:text-ink-warm-light font-serif">
                    {matchedEntry.greetingText}
                  </span>
                  <span className="text-3xs font-mono text-sepia-muted dark:text-bronze-light">
                    {matchedEntry.greetingPhonetic}
                  </span>
                </div>
                <p className="text-2xs text-bronze-deep dark:text-sepia-light italic">
                  "{matchedEntry.greetingMeaning}"
                </p>
                {matchedEntry.isProxy && (
                  <p className="text-3xs font-mono text-amber-800/90 dark:text-amber-300/90">
                    {matchedEntry.provenanceBadge}
                  </p>
                )}
                <p className="text-3xs text-sepia-muted dark:text-bronze-mid pt-1 border-t border-amber-500/20">
                  <strong>Proverb:</strong> {matchedEntry.proverbText} — <em>{matchedEntry.proverbTranslation}</em>
                </p>
              </div>
            </div>
          );
        })()}

        {/* Rich Historical & TAST Sovereign Development Panel */}
        <Suspense fallback={null}>
          <RichEditorialCountryDevelopmentPanel
            countryName={countryName || dossier?.homeland?.split('(')[0]?.trim() || 'Nigeria'}
            regionName={regionName}
            tastVolumeShare={tastVolumeShare}
            onNavigateToMolecular={onNavigateToMolecular}
            onNavigateToFoundations={onNavigateToFoundations}
            onNavigateToSlaveTrade={onNavigateToSlaveTrade}
            onSelectReport={onSelectReport}
            compact={true}
          />
        </Suspense>
        </div>

        {/* Click-Through Bottom Fade Overlay */}
        <div 
          className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-parchment-cream dark:from-parchment-dark to-transparent pointer-events-none z-10" 
          aria-hidden="true"
        />
      </div>

      {/* 3. Bottom Action Footer */}
      <div className="p-3 border-t border-parchment-border dark:border-parchment-border-dark bg-parchment-sepia/50 dark:bg-[#161412]/50 flex items-center gap-2">
        {onFocusCoordinates && (
          <button
            type="button"
            onClick={onFocusCoordinates}
            className="px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-ink-warm dark:text-ink-warm-light transition-all cursor-pointer"
            title="Center tree camera on this ethnic branch"
          >
            <Compass className="w-3.5 h-3.5 text-ochre" />
            <span>Focus Node</span>
          </button>
        )}

        {dossier?.url && (
          <a
            href={dossier.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 bg-ochre hover:bg-[#D66F3A] text-white shadow-sm transition-all cursor-pointer"
          >
            <span>Wikipedia Monograph</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </m.aside>
  );
};

export default WikipediaEthnicDossier;

