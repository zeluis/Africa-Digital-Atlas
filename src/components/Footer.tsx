import React from 'react';
import { 
  ShieldCheck, 
  ExternalLink, 
  Database, 
  BookOpen, 
  Layers, 
  Compass,
  Globe2,
  Map as MapIcon,
  Languages,
  Landmark,
  BarChart3
} from 'lucide-react';
import { CanonicalNavTab } from './NavigationDrawer';
import { atlas } from '../data/atlas-store';
import { OrganizationLogo } from './OrganizationLogo';
import { AfricaUnLogo } from './AfricaUnLogo';
import { resolveDocsPath } from '../utils/assetPath';
import { ATLAS_DOI } from '../data/platformMetadata';
import { useTOr, useLocaleNamespace } from '../i18n/LanguageContext';

interface FooterProps {
  onNavigateTab: (tab: CanonicalNavTab) => void;
  onOpenColophon?: () => void;
  onOpenCitationModal?: () => void;
  onOpenWorkingPapers?: () => void;
  onOpenMethodologyAudit?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ 
  onNavigateTab,
  onOpenColophon,
  onOpenCitationModal,
  onOpenWorkingPapers
}) => {
  const manifest = atlas.getManifest();
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');

  return (
    <footer 
      role="contentinfo"
      aria-label={tOr('footer.aria_label', 'Africa Data Atlas Credibility Layer and Documentation')}
      className="mt-16 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        {/* Main 4-Column Directory Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
          {/* Brand & Overview Column */}
          <div className="col-span-2 md:col-span-4 lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="relative flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-105 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-xl"
                onClick={() => onNavigateTab('overview')}
                title={tOr('footer.logo_title', 'Afriata Continental Atlas - Return to Primary Overview')}
                aria-label={tOr('footer.logo_title', 'Afriata Continental Atlas - Return to Primary Overview')}
              >
                <AfricaUnLogo 
                  size={46} 
                  interactive={false} 
                  variant="warm-tonal" 
                  fillOpacity={0.6}
                  className="shrink-0 drop-shadow-xs"
                />
              </button>
              <div className="flex flex-col justify-center">
                <span 
                  className="font-serif-display font-extrabold text-xl tracking-tight text-amber-900 dark:text-amber-400 leading-tight"
                >
                  Afriata
                </span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="font-extrabold text-2xs uppercase tracking-wider text-zinc-900 dark:text-zinc-100 font-mono">
                    {e('ft.digital_atlas')}
                  </span>
                  <span className="rounded-md bg-emerald-100 dark:bg-emerald-950 border border-emerald-300 dark:border-emerald-700/60 px-1.5 py-[1px] text-4xs font-mono font-bold text-emerald-800 dark:text-emerald-300">
                    v{manifest.atlasVersion}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs md:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-sm">
              {e('footer.desc')}
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-2xs font-mono text-zinc-600 dark:text-zinc-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>{tOr('footer.license', 'Open Data License (CC-BY-4.0)')}</span>
            </div>
          </div>

          {/* Group 1: AFRICA */}
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              <Globe2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{tOr('nav.africa', 'AFRICA')}</span>
            </h2>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateTab('overview')}
                  className="flex items-center gap-2 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded text-zinc-600 dark:text-zinc-400"
                >
                  <Compass className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>{tOr('nav.overview', 'Overview')}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateTab('explore')}
                  className="flex items-center gap-2 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded text-zinc-600 dark:text-zinc-400"
                >
                  <Globe2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>{tOr('footer.explore_countries', 'Explore Countries')}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateTab('regions')}
                  className="flex items-center gap-2 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded text-zinc-600 dark:text-zinc-400"
                >
                  <Layers className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>{tOr('footer.regions_geoschemes', 'Regions & Geoschemes')}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateTab('map')}
                  className="flex items-center gap-2 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded text-zinc-600 dark:text-zinc-400"
                >
                  <MapIcon className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>{tOr('footer.continental_cartography', 'Continental Cartography')}</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Group 2: RESEARCH */}
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
              <span>{tOr('footer.research_heading', 'RESEARCH')}</span>
            </h2>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateTab('languages')}
                  className="flex items-center gap-2 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded text-zinc-600 dark:text-zinc-400"
                >
                  <Languages className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>{tOr('footer.african_languages', 'African Languages')}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateTab('heritage')}
                  className="flex items-center gap-2 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded text-zinc-600 dark:text-zinc-400"
                >
                  <Landmark className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>{tOr('footer.unesco_heritage', 'World Heritage (UNESCO)')}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateTab('analytics')}
                  className="flex items-center gap-2 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded text-zinc-600 dark:text-zinc-400"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>{tOr('footer.indicator_engine', 'Indicator Engine')}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateTab('provenance')}
                  className="flex items-center gap-2 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded text-zinc-600 dark:text-zinc-400"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>{tOr('footer.methodology_audit', 'Methodology & Audit')}</span>
                </button>
              </li>
              <li>
                <a
                  href={resolveDocsPath('')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded text-zinc-600 dark:text-zinc-400"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>{tOr('nav.docs', 'Docs & Guides')}</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Group 3: DATA CITATIONS */}
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              <Database className="w-3.5 h-3.5 text-amber-500" />
              <span>{tOr('footer.data_sources', 'DATA SOURCES')}</span>
            </h2>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-center gap-2">
                <OrganizationLogo org="WB" size={16} />
                <span>{e('footer.src_wb')}</span>
              </li>
              <li className="flex items-center gap-2">
                <OrganizationLogo org="IMF" size={16} />
                <span>{e('footer.src_imf')}</span>
              </li>
              <li className="flex items-center gap-2">
                <OrganizationLogo org="UN" size={16} />
                <span>{e('footer.src_un_desa')}</span>
              </li>
              <li className="flex items-center gap-2">
                <OrganizationLogo org="UNESCO" size={16} />
                <span>{e('footer.src_unesco')}</span>
              </li>
              <li className="flex items-center gap-2">
                <OrganizationLogo org="UN_COMTRADE" size={16} />
                <span>{e('footer.src_comtrade')}</span>
              </li>
              <li className="flex items-center gap-2">
                <OrganizationLogo org="AU" size={16} />
                <span>{e('footer.src_au')}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Credibility & Institutional Neutrality Notice */}
        <div className="pt-8 border-t border-zinc-200 dark:border-zinc-800/80 space-y-4">
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            <p>
              <strong className="text-zinc-700 dark:text-zinc-300">{tOr('footer.disclaimer_label', 'Independence & Citation Disclaimer:')}</strong>{' '}
              {e('footer.disclaimer_body')}
            </p>
          </div>

          {/* Institutional Masthead, Canonical Legal Notice & Copyright Bar */}
          <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-amber-500/[0.04] dark:bg-amber-500/[0.07] border border-amber-500/20">
              <div className="space-y-1">
                <span className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100 block">
                  {tOr('nav.observatory_brand', 'Afriata Cartographic Observatory')}
                </span>
                <p className="text-xs text-stone-600 dark:text-stone-400 font-sans leading-relaxed">
                  {e('footer.director_bio')}
                </p>
                <p className="text-2xs text-stone-500 dark:text-stone-400 font-mono mt-1">
                  {e('footer.authorship_note')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onOpenColophon && (
                  <button
                    type="button"
                    onClick={onOpenColophon}
                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500 text-stone-800 dark:text-stone-200 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {tOr('nav.colophon', 'Colophon & Imprint')}
                  </button>
                )}
                {onOpenWorkingPapers && (
                  <button
                    type="button"
                    onClick={onOpenWorkingPapers}
                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500 text-stone-800 dark:text-stone-200 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {tOr('nav.working_papers', 'Working Papers')}
                  </button>
                )}
                {onOpenCitationModal && (
                  <button
                    type="button"
                    onClick={onOpenCitationModal}
                    className="px-3 py-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    {tOr('footer.cite_doi_btn', `Cite (DOI: ${ATLAS_DOI})`)}
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
              <div className="flex items-center gap-2">
                <span>{tOr('footer.edition', 'Observatory Edition')} {manifest.atlasVersion}</span>
                <span>•</span>
                <span>{tOr('footer.permanent_doi', 'Permanent DOI:')} {ATLAS_DOI}</span>
              </div>

              <div className="flex items-center gap-3">
                <a
                  href={resolveDocsPath('')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors inline-flex items-center gap-1"
                >
                  <span>{tOr('footer.docs_short', 'Docs')}</span>
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => onNavigateTab('style-guide')}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  {tOr('footer.style_guide', 'Style Guide')}
                </button>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => onNavigateTab('provenance')}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  {tOr('footer.methodology_pipeline', 'Methodology & Pipeline')}
                </button>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => onNavigateTab('privacy')}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  {tOr('footer.privacy_license', 'Privacy & License')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
