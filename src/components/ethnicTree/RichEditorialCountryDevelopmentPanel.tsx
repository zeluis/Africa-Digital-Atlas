import React, { useState } from 'react';
import { 
  Anchor, 
  Landmark, 
  Dna, 
  BookOpen, 
  ExternalLink, 
  ArrowRight, 
  Layers, 
  Scale, 
  Globe2, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  ShieldCheck,
  Compass,
  Ship
} from 'lucide-react';
import { 
  getCountryHistoricalDevelopmentDossier, 
  CountryHistoricalDevelopmentDossier,
  useCountryHistoricalLoaded
} from '../../data/countryHistoricalDevelopmentData';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

interface RichEditorialCountryDevelopmentPanelProps {
  countryName: string;
  countryCode?: string;
  regionName?: string;
  tastVolumeShare?: number;
  onNavigateToMolecular?: () => void;
  onNavigateToFoundations?: () => void;
  onNavigateToSlaveTrade?: () => void;
  onSelectReport?: (reportId: string) => void;
  compact?: boolean;
}

export const RichEditorialCountryDevelopmentPanel: React.FC<RichEditorialCountryDevelopmentPanelProps> = ({
  countryName,
  countryCode,
  regionName,
  tastVolumeShare,
  onNavigateToMolecular,
  onNavigateToFoundations,
  onNavigateToSlaveTrade,
  onSelectReport,
  compact = false
}) => {
  const ed = useLocaleNamespace('editorial');
  useCountryHistoricalLoaded();
  const [isExpanded, setIsExpanded] = useState<boolean>(!compact);
  const [showAllWiki, setShowAllWiki] = useState<boolean>(false);

  const dossier: CountryHistoricalDevelopmentDossier = getCountryHistoricalDevelopmentDossier(
    countryName || 'Nigeria',
    regionName
  );

  const handleOpenMolecular = () => {
    if (onNavigateToMolecular) {
      onNavigateToMolecular();
    } else if (onSelectReport) {
      onSelectReport('molecular-legacies');
    }
  };

  const handleOpenFoundations = () => {
    if (onNavigateToFoundations) {
      onNavigateToFoundations();
    } else if (onSelectReport) {
      onSelectReport('african-development-foundations');
    }
  };

  return (
    <section 
      aria-label={ed('rich_dev.aria', { country: dossier.countryName })}
      className="rounded-2xl bg-parchment/70 dark:bg-stone-950/70 border border-stone-200 dark:border-stone-800 p-3.5 sm:p-4 space-y-3.5 shadow-2xs transition-colors"
    >
      {/* 1. Header Section */}
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 flex-wrap text-3xs font-mono font-bold uppercase tracking-wider">
            <span className="text-amber-800 dark:text-amber-400">
              {ed('rich_dev.eyebrow')}
            </span>
            <span className="text-stone-400" aria-hidden="true">·</span>
            <span className="text-emerald-700 dark:text-emerald-400">
              {dossier.countryCode}
            </span>
          </div>
          <h4 className="text-sm sm:text-base font-serif font-bold text-stone-900 dark:text-stone-100 leading-tight">
            {ed('rich_dev.heading')}
          </h4>
        </div>

        {compact && (
          <button
            type="button"
            onClick={() => setIsExpanded(prev => !prev)}
            className="p-1 rounded-lg text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer shrink-0"
            title={isExpanded ? ed('rich_dev.collapse') : ed('rich_dev.expand')}
            aria-label={isExpanded ? ed('rich_dev.collapse') : ed('rich_dev.expand')}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* 2. Key Indicative Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        {/* TAST Extraction Zone */}
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-2">
          <Anchor className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <span className="block text-4xs font-mono font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
              {ed('rich_dev.tast_zone')}
            </span>
            <p className="text-2xs font-semibold text-stone-900 dark:text-stone-100 truncate" title={dossier.historicalTastRegion}>
              {dossier.historicalTastRegion}
            </p>
            <p className="text-3xs text-stone-600 dark:text-stone-400 truncate mt-0.5" title={dossier.portsOfEmbarkation.join(', ')}>
              {ed('rich_dev.ports_fmt', { ports: dossier.portsOfEmbarkation.slice(0, 3).join(', ') })}
              {dossier.portsOfEmbarkation.length > 3 ? ` +${dossier.portsOfEmbarkation.length - 3}` : ''}
            </p>
          </div>
        </div>

        {/* Colonial Power & Monopoly Regime */}
        <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-start gap-2">
          <Landmark className="w-4 h-4 text-purple-700 dark:text-purple-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <span className="block text-4xs font-mono font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300">
              {ed('rich_dev.colonial_power')}
            </span>
            <p className="text-2xs font-semibold text-stone-900 dark:text-stone-100 truncate" title={dossier.colonialPower}>
              {dossier.colonialPower.split('(')[0].trim()}
            </p>
            <p className="text-3xs text-stone-600 dark:text-stone-400 truncate mt-0.5">
              {dossier.tastVolumeEstimate.split('(')[0].trim()}
            </p>
          </div>
        </div>
      </div>

      {/* 3. Curated Editorial Lead Paragraph */}
      {isExpanded && (
        <div className="space-y-3 pt-1">
          <div className="p-3 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-2xs">
            <p className="text-xs sm:text-[13px] font-serif leading-relaxed text-stone-800 dark:text-stone-200 font-normal">
              {dossier.editorialLead}
            </p>
          </div>

          {/* Epochal Progression: Pre-Colonial -> Extraction -> Modern Legacy */}
          <div className="space-y-1.5 p-2.5 rounded-xl bg-stone-100/80 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-800 text-2xs">
            <div className="flex items-start gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0 mt-1.5" />
              <p className="text-stone-700 dark:text-stone-300">
                <strong className="text-stone-900 dark:text-stone-100">{ed('rich_dev.pre_colonial')}</strong>{' '}
                {dossier.foundationsSummary.preColonialEpoch}
              </p>
            </div>
            <div className="flex items-start gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0 mt-1.5" />
              <p className="text-stone-700 dark:text-stone-300">
                <strong className="text-stone-900 dark:text-stone-100">{ed('rich_dev.extractive_mech')}</strong>{' '}
                {dossier.foundationsSummary.colonialExtractionMethod}
              </p>
            </div>
            <div className="flex items-start gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0 mt-1.5" />
              <p className="text-stone-700 dark:text-stone-300">
                <strong className="text-stone-900 dark:text-stone-100">{ed('rich_dev.modern_traj')}</strong>{' '}
                {dossier.foundationsSummary.modernInstitutionalLegacy}
              </p>
            </div>
          </div>

          {/* 4. Action Direct Report Links (Molecular & Foundations) */}
          <div className="space-y-2 pt-1 border-t border-parchment-border/60 dark:border-parchment-border-dark/60">
            <p className="text-3xs font-bold uppercase tracking-wider text-sepia-muted dark:text-bronze-light">
              {ed('rich_dev.monographs_head')}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {/* Molecular Report Link */}
              <button
                type="button"
                onClick={handleOpenMolecular}
                className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 hover:from-indigo-500/20 hover:to-purple-500/20 border border-indigo-500/30 text-left transition-all cursor-pointer group flex items-center justify-between active:scale-98"
                title={ed('rich_dev.mol_btn_title')}
              >
                <div className="flex items-center gap-2 min-w-0 pr-1">
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-500/40 text-indigo-700 dark:text-indigo-300 grid place-items-center shrink-0">
                    <Dna className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-2xs font-bold text-indigo-900 dark:text-indigo-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors truncate">
                      {ed('rich_dev.mol_title')}
                    </span>
                    <span className="block text-4xs text-sepia-muted dark:text-bronze-mid truncate">
                      {ed('rich_dev.mol_sub')}
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </button>

              {/* Foundations Report Link */}
              <button
                type="button"
                onClick={handleOpenFoundations}
                className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 hover:from-emerald-500/20 hover:to-teal-500/20 border border-emerald-500/30 text-left transition-all cursor-pointer group flex items-center justify-between active:scale-98"
                title={ed('rich_dev.found_btn_title')}
              >
                <div className="flex items-center gap-2 min-w-0 pr-1">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 grid place-items-center shrink-0">
                    <Landmark className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-2xs font-bold text-emerald-900 dark:text-emerald-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors truncate">
                      {ed('rich_dev.found_title')}
                    </span>
                    <span className="block text-4xs text-sepia-muted dark:text-bronze-mid truncate">
                      {ed('rich_dev.found_sub')}
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </button>

              {/* SlaveVoyages Flow Map Cross-Reference */}
              {onNavigateToSlaveTrade && (
                <button
                  type="button"
                  onClick={onNavigateToSlaveTrade}
                  className="sm:col-span-2 p-2.5 rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 hover:from-amber-500/20 hover:to-orange-500/20 border border-amber-500/30 text-left transition-all cursor-pointer group flex items-center justify-between active:scale-98"
                  title={ed('rich_dev.flow_btn_title')}
                >
                  <div className="flex items-center gap-2 min-w-0 pr-1">
                    <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-700 dark:text-amber-300 grid place-items-center shrink-0">
                      <Ship className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-2xs font-bold text-amber-900 dark:text-amber-200 group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors truncate">
                        {ed('rich_dev.flow_title')}
                      </span>
                      <span className="block text-4xs text-sepia-muted dark:text-bronze-mid truncate">
                        {ed('rich_dev.flow_sub', { country: countryName })}
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </button>
              )}
            </div>
          </div>

          {/* 5. Wikipedia Historical Cross-References */}
          {dossier.wikiArticles.length > 0 && (
            <div className="space-y-1.5 pt-1 border-t border-parchment-border/50 dark:border-parchment-border-dark/50">
              <div className="flex items-center justify-between">
                <span className="text-3xs font-bold uppercase tracking-wider text-sepia-muted dark:text-bronze-light flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-ochre" />
                  {ed('rich_dev.wiki_heading')}
                </span>
                {dossier.wikiArticles.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setShowAllWiki(prev => !prev)}
                    className="text-4xs font-semibold text-ochre hover:underline cursor-pointer"
                  >
                    {showAllWiki ? ed('rich_dev.show_less') : ed('rich_dev.more_fmt', { count: dossier.wikiArticles.length - 2 })}
                  </button>
                )}
              </div>
              <div className="space-y-1">
                {(showAllWiki ? dossier.wikiArticles : dossier.wikiArticles.slice(0, 2)).map((art) => (
                  <a
                    key={art.title}
                    href={art.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-2 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-ochre/10 hover:border-ochre/30 border border-transparent transition-all group text-2xs"
                  >
                    <div className="min-w-0 pr-2">
                      <span className="font-semibold text-ink-warm dark:text-ink-warm-light group-hover:text-ochre-rust dark:group-hover:text-amber-soft truncate block">
                        {art.title}
                      </span>
                      {art.description && (
                        <span className="text-3xs text-sepia-muted dark:text-bronze-light truncate block">
                          {art.description}
                        </span>
                      )}
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-sepia-muted group-hover:text-ochre shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default RichEditorialCountryDevelopmentPanel;

