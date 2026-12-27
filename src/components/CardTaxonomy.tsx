import React, { useState } from 'react';
import { 
  ArrowRight, 
  Database, 
  BookOpen, 
  CheckCircle2, 
  ExternalLink,
  ChevronDown,
  Compass
} from 'lucide-react';
import { useTOr, useLocaleNamespace } from '../i18n/LanguageContext';

/* =========================================================================
   1. EDITORIAL CARD (Narrative-first, rich typography, story context)
   ========================================================================= */
interface EditorialCardProps {
  category?: string;
  title: string;
  subtitle?: string;
  narrative: string;
  readMoreContent?: string;
  authorOrSource?: string;
  regionalAccent?: string;
  actionText?: string;
  onAction?: () => void;
  className?: string;
  id?: string;
}

export const EditorialCard: React.FC<EditorialCardProps> = ({
  category,
  title,
  subtitle,
  narrative,
  readMoreContent,
  authorOrSource,
  regionalAccent = '#10b981',
  actionText,
  onAction,
  className = '',
  id
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  const resolvedCategory = category ?? _er('card_ui.regional_essay');

  return (
    <article
      id={id}
      className={`density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-gradient-to-br from-white via-slate-50/50 to-zinc-50 dark:from-zinc-950 dark:via-zinc-900/60 dark:to-zinc-950 p-6 md:p-8 shadow-xl transition-all duration-300 relative overflow-hidden ${className}`}
    >
      <svg
        className="pointer-events-none absolute inset-y-0 left-0 w-1 h-full"
        viewBox="0 0 4 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <rect x="0" y="0" width="4" height="100" fill={regionalAccent} />
      </svg>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-3 text-2xs font-mono">
        <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
          <BookOpen className="w-3 h-3 text-emerald-500" />
          {resolvedCategory}
        </span>
        {authorOrSource && (
          <span className="text-zinc-500 dark:text-zinc-400">
            · {authorOrSource}
          </span>
        )}
      </div>

      <h3 className="text-xl md:text-2xl font-bold font-display text-zinc-900 dark:text-zinc-100 tracking-tight leading-snug mb-2">
        {title}
      </h3>

      {subtitle && (
        <h4 className="text-xs md:text-sm font-medium text-emerald-700 dark:text-emerald-400 mb-3 font-sans">
          {subtitle}
        </h4>
      )}

      <div className="density-prose prose prose-zinc dark:prose-invert text-zinc-600 dark:text-zinc-300 text-sm leading-relaxed mb-4">
        <p>{narrative}</p>
        {isExpanded && readMoreContent && (
          <div className="mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-800/80 text-zinc-500 dark:text-zinc-400 motion-safe:animate-enter-japandi">
            <p>{readMoreContent}</p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 pt-2">
        {readMoreContent && (
          <button
            type="button"
            onClick={() => setIsExpanded(prev => !prev)}
            className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 flex items-center gap-1 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-lg px-1.5 py-0.5"
            aria-expanded={isExpanded}
          >
            <span>{isExpanded ? tOr('pillars.show_less', 'Show Less') : _er('card_ui.read_more_narrative')}</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
          </button>
        )}

        {actionText && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 text-xs font-bold shadow-md transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <span>{actionText}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </article>
  );
};

/* =========================================================================
   2. EXPLORATION CARD (Interactive destination, action prompt, visual vector)
   ========================================================================= */
interface ExplorationCardProps {
  title: string;
  badge?: string;
  description: string;
  actionPrompt?: string;
  visualGraphic?: React.ReactNode;
  onClick: () => void;
  regionalAccent?: string;
  className?: string;
  id?: string;
}

export const ExplorationCard: React.FC<ExplorationCardProps> = ({
  title,
  badge,
  description,
  actionPrompt,
  visualGraphic,
  onClick,
  regionalAccent = '#10b981',
  className = '',
  id
}) => {
  const _er = useLocaleNamespace('editorial');
  const resolvedBadge = badge ?? _er('card_ui.explore_dest');
  const resolvedPrompt = actionPrompt ?? _er('card_ui.launch_workspace');
  return (
    <button
      type="button"
      id={id}
      onClick={onClick}
      className={`density-card group w-full text-left rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer flex flex-col justify-between relative overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${className}`}
    >
      {/* Subtle background glow on hover */}
      <svg
        className="absolute -right-12 -top-12 w-32 h-32 opacity-0 group-hover:opacity-20 transition-opacity blur-2xl pointer-events-none"
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        <circle cx="50" cy="50" r="50" fill={regionalAccent} />
      </svg>

      <div>
        <div className="flex items-center justify-between gap-3 mb-3">
          <span 
            className="inline-flex items-center gap-1.5 text-3xs font-mono font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300"
          >
            <Compass className="w-3 h-3 text-emerald-500" />
            {resolvedBadge}
          </span>
          {visualGraphic && (
            <div className="shrink-0 transition-transform duration-300 group-hover:scale-110">
              {visualGraphic}
            </div>
          )}
        </div>

        <h3 className="text-lg md:text-xl font-bold font-display text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors mb-2">
          {title}
        </h3>

        <p className="density-prose density-line-clamp text-xs md:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed line-clamp-3">
          {description}
        </p>
      </div>

      <div className="pt-4 mt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-300">
        <span>{resolvedPrompt}</span>
        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1.5" />
      </div>
    </button>
  );
};

/* =========================================================================
   4. REFERENCE CARD (Source/methodology, metadata badges, verification)
   ========================================================================= */
interface ReferenceCardProps {
  sourceAgency: string;
  indicatorCode?: string;
  methodologyNote: string;
  updateCadence?: string;
  license?: string;
  verifiedYear?: string | number;
  externalUrl?: string;
  className?: string;
  id?: string;
}

export const ReferenceCard: React.FC<ReferenceCardProps> = ({
  sourceAgency,
  indicatorCode,
  methodologyNote,
  updateCadence,
  license: _license,
  verifiedYear = 2024,
  externalUrl,
  className = '',
  id
}) => {
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  const resolvedCadence = updateCadence ?? _er('card_ui.annual_cycle');
  return (
    <div
      id={id}
      className={`density-card rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/80 p-5 space-y-3 text-xs shadow-xs ${className}`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-emerald-500" />
          <span className="font-bold text-zinc-900 dark:text-zinc-100 font-mono uppercase">
            {sourceAgency}
          </span>
        </div>
        {indicatorCode && (
          <span className="font-mono text-3xs bg-zinc-200 dark:bg-zinc-800/90 px-2 py-0.5 rounded text-zinc-800 dark:text-zinc-200 border border-zinc-300/50 dark:border-zinc-700/60">
            {indicatorCode}
          </span>
        )}
      </div>

      <p className="density-prose text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans">
        {methodologyNote}
      </p>

      <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-2xs text-zinc-500 dark:text-zinc-400 font-mono">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-300">
            <CheckCircle2 className="w-3 h-3" /> {tOr('pillars.status_verified', 'Verified')} {verifiedYear}
          </span>
          <span>•</span>
          <span>{resolvedCadence}</span>
        </div>

        {externalUrl && (
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-zinc-700 dark:text-zinc-300 hover:text-emerald-500 transition-colors underline"
          >
            <span>{_er('card_ui.documentation')}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  );
};
