import React from 'react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Quote,
  Sparkles,
} from 'lucide-react';
import type { HeritageSite } from '../../data/types';
import type { ThematicPillarId } from '../../services/wikipediaService';

export interface PillarEditorialBodyProps {
  entityName: string;
  activePillar: ThematicPillarId;
  calmClass: string;
  wikiExtract?: string;
  curatedNarrative: {
    headline: string;
    narrative: string[];
    keyFacts: Array<{ label: string; value: string }>;
  };
  heritageSites: HeritageSite[];
  showFullWiki: boolean;
  onToggleFullWiki: () => void;
  tOr: (key: string, enExact: string) => string;
}

export const PillarEditorialBody: React.FC<PillarEditorialBodyProps> = ({
  entityName,
  activePillar,
  calmClass,
  wikiExtract,
  curatedNarrative,
  heritageSites,
  showFullWiki,
  onToggleFullWiki,
  tOr,
}) => {
  const fullAbstract = wikiExtract || curatedNarrative.narrative.join(' ');

  return (
    <>
      {/* Lead Paragraph / Encyclopedic Abstract DIRECTLY BELOW Image */}
      <div
        className={`density-card-sm p-4 sm:p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs space-y-2.5 transition-colors ${calmClass}`}
      >
        <div className="text-3xs font-mono font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
          <FileText className="w-3 h-3 text-amber-500" />
          <span>
            {tOr('pillars.abstract_heading', 'ENCYCLOPEDIC ABSTRACT & STRATEGIC CONTEXT')}
          </span>
        </div>

        <p className="density-prose font-sans text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
          {showFullWiki ? fullAbstract : fullAbstract.slice(0, 260) + '...'}
        </p>

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={onToggleFullWiki}
            className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span>
              {showFullWiki
                ? tOr('pillars.show_less', 'Show Less')
                : tOr('pillars.read_full', 'Read Full Monograph Abstract')}
            </span>
            {showFullWiki ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
          <a
            href={`https://en.wikipedia.org/wiki/${encodeURIComponent(entityName)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 flex items-center gap-1 transition-colors"
          >
            <span>{tOr('pillars.wikipedia_monograph', 'Wikipedia Monograph')}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* 3. Curated Pillar Narrative Section (Luxury Magazine Essay) */}
      <div className="space-y-4 pt-1">
        <div className="flex items-center gap-2 pb-2 border-b border-zinc-100 dark:border-zinc-800/80">
          <Quote className="w-4 h-4 text-amber-500 shrink-0" />
          <h3 className="font-serif-display font-medium text-base md:text-lg text-zinc-950 dark:text-zinc-100 tracking-tight">
            {curatedNarrative.headline}
          </h3>
        </div>

        <div className="density-prose font-sans space-y-3.5 text-xs md:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
          {curatedNarrative.narrative.map((paragraph, idx) => (
            <p
              key={idx}
              className={
                idx === 0
                  ? 'font-sans first-letter:text-3xl first-letter:font-light first-letter:float-left first-letter:mr-2.5 first-letter:text-zinc-950 dark:first-letter:text-zinc-50'
                  : ''
              }
            >
              {paragraph}
            </p>
          ))}
        </div>
      </div>

      {/* 4. Key Strategic Baseline Specifications Matrix */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between pb-1 border-b border-zinc-200/60 dark:border-zinc-800/60">
          <div className="text-xs font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 font-mono flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{tOr('pillars.baseline_specs', 'STRATEGIC BASELINE SPECIFICATIONS')}</span>
          </div>
          <span className="text-3xs font-mono text-zinc-600 dark:text-zinc-400">
            {tOr('pillars.un_au_harmonized', 'UN / AU Harmonized')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {curatedNarrative.keyFacts.map((fact, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs flex flex-col justify-between transition-all hover:border-zinc-300 dark:hover:border-zinc-700 ${calmClass}`}
            >
              <span className="text-3xs uppercase font-mono tracking-wider text-zinc-500 dark:text-zinc-400 font-medium">
                {fact.label}
              </span>
              <span className="text-xs sm:text-sm font-bold font-mono text-zinc-950 dark:text-zinc-50 mt-1">
                {fact.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Special Pillar Sub-Section: Culture & Heritage Sites */}
      {activePillar === 'culture' && heritageSites.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 font-mono flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {tOr('pillars.unesco_properties', 'UNESCO Inscribed Properties')} (
                {heritageSites.length})
              </span>
            </h3>
            <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">
              {tOr('pillars.world_heritage_list', 'World Heritage List')}
            </span>
          </div>
          <div className="space-y-2">
            {heritageSites.map((site) => (
              <div
                key={site.id}
                className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs flex items-start justify-between gap-3 transition-colors ${calmClass}`}
              >
                <div>
                  <div className="font-bold text-xs text-zinc-900 dark:text-zinc-100">
                    {site.name}
                  </div>
                  <div className="text-2xs text-zinc-600 dark:text-zinc-300 line-clamp-1">
                    {site.description}
                  </div>
                </div>
                <span className="text-2xs font-mono text-amber-700 dark:text-amber-400 shrink-0 font-semibold tabular-nums">
                  {site.inscribedYear}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default PillarEditorialBody;
