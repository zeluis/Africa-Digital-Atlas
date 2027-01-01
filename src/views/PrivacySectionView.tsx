import React, { useState } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { ATLAS_DOI, ATLAS_DOI_URL } from '../data/platformMetadata';
import { 
  ShieldCheck, 
  Globe2, 
  Lock, 
  CheckCircle2, 
  ArrowLeft, 
  ExternalLink,
  Key,
  Users,
  BookOpen,
  Copy,
  Check,
  AlertTriangle,
  Scale,
  Compass,
  FileCode
} from 'lucide-react';
import { CanonicalNavTab } from '../components/NavigationDrawer';
import { useTOr, useLocaleNamespace } from '../i18n/LanguageContext';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { useDensity } from '../contexts/DensityContext';
import {
  PrivacyConnectorsRegistry,
  PrivacyHistoricalSensitivities,
} from '../components/privacy/PrivacyConnectorsAndEthics';
import { PrivacyStorageInspector } from '../components/privacy/PrivacyStorageInspector';

interface PrivacySectionViewProps {
  onBackToOverview: () => void;
  onNavigateTab: (tab: CanonicalNavTab) => void;
}

type PillarTab = 'privacy' | 'independence' | 'licensing' | 'sensitivities';

export const PrivacySectionView: React.FC<PrivacySectionViewProps> = ({
  onBackToOverview,
  onNavigateTab
}) => {
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  const { density } = useDensity();
  const [activeTab, setActiveTab] = useState<PillarTab>('privacy');
  const { copiedKey: copiedCitation, copyToClipboard } = useCopyToClipboard({ resetMs: 3000 });

  const handleCopyCitationText = (text: string, type: string) => {
    void copyToClipboard(
      text,
      type,
      tOr('privacy.copied_citation_tpl', 'Copied {type} citation to clipboard').replace('{type}', type)
    );
  };

  const bibtexText = `@software{correia_africa_atlas_2026,
  author = {Correia, Z{\\'e}Luis F.},
  title = {Africa Data Atlas \\& Cartographic Observatory: An interactive atlas of geography, indicators and historical trade flows},
  year = {2026},
  publisher = {Afriata},
  doi = {${ATLAS_DOI}},
  url = {${ATLAS_DOI_URL}},
  note = {Repository: https://github.com/zeluis/Africa-Digital-Atlas; ORCID: 0000-0001-9421-6555}
}`;

  const apaText = `Correia, Z. F. (2026). Africa Data Atlas & Cartographic Observatory: An interactive atlas of geography, indicators and historical trade flows. Afriata. ${ATLAS_DOI_URL} (ORCID: https://orcid.org/0000-0001-9421-6555)`;

  // Material Design 3 inspired tab definitions with warm tonal active tokens
  const TAB_ITEMS: { id: PillarTab; label: string; subtitle: string; icon: React.FC<{ className?: string }> }[] = [
    {
      id: 'privacy',
      label: tOr('privacy.tab_privacy', '1. GDPR & Privacy'),
      subtitle: tOr('privacy.tab_privacy_sub', 'Zero-Tracker & Local Storage'),
      icon: Lock
    },
    {
      id: 'independence',
      label: tOr('privacy.tab_independence', '2. Academic Independence'),
      subtitle: tOr('privacy.tab_independence_sub', 'Non-Affiliation & Epistemology'),
      icon: Users
    },
    {
      id: 'licensing',
      label: tOr('privacy.tab_licensing', '3. Open Access & Provenance'),
      subtitle: tOr('privacy.tab_licensing_sub', 'CC BY 4.0 · MIT · 17 APIs'),
      icon: BookOpen
    },
    {
      id: 'sensitivities',
      label: tOr('privacy.tab_sensitivities', '4. Ethical Representation'),
      subtitle: tOr('privacy.tab_sensitivities_sub', 'UNESCO Memory of the World'),
      icon: AlertTriangle
    }
  ];

  return (
    <section aria-label={tOr('privacy.aria_label', 'Legal Governance Privacy and Academic Protocol')} className="density-section max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 space-y-10" id="privacy-section-view" data-density={density}>
      
      {/* Breadcrumb & Context Navigation */}
      <div className="flex items-center justify-between gap-4 text-xs font-mono text-zinc-500 dark:text-zinc-400">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBackToOverview}
            className="hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{tOr('privacy.back_overview', 'Back to Atlas Overview')}</span>
          </button>
          <span>/</span>
          <span className="text-amber-700 dark:text-amber-400 font-bold uppercase tracking-wider">
            {tOr('privacy.breadcrumb_legal', 'Legal, Governance & Academic Protocol')}
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-3">
          <a
            href="https://github.com/zeluis/Africa-Digital-Atlas"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-zinc-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>{tOr('privacy.github_repo', 'GitHub Repository')}</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </a>
        </div>
      </div>

      {/* Header Banner */}
      <header className="density-card rounded-3xl border border-amber-900/10 dark:border-amber-500/15 bg-gradient-to-br from-amber-50/50 via-white to-orange-50/30 dark:from-zinc-900 dark:via-zinc-900/90 dark:to-amber-950/20 p-6 sm:p-10 shadow-xs relative overflow-hidden space-y-6">
        <div aria-hidden="true" className="absolute top-0 right-0 w-96 h-96 rounded-full bg-amber-500/10 dark:bg-amber-500/5 blur-3xl pointer-events-none" />

        <div className="relative space-y-3 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-amber-900 dark:text-amber-300">
            <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>{tOr('privacy.eyebrow', 'Sovereign Data Governance · EU GDPR & African Union Malabo Protocol')}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-serif font-bold text-zinc-900 dark:text-white tracking-tight">
            {tOr('privacy.title', 'Privacy, Data Governance & Scholarly Charter')}
          </h1>

          <p className="density-prose text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed font-normal">
            {e('privacy.subtitle')}
          </p>
        </div>

        {/* MD3-Inspired Tab Navigation Bar with warm tonal states */}
        <div className="pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80">
          <nav 
            className="flex p-1.5 rounded-2xl bg-zinc-100/90 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/60 overflow-x-auto no-scrollbar gap-1.5"
            aria-label={tOr('privacy.tabs_aria', 'Privacy Protocol Navigation Tabs')}
          >
            {TAB_ITEMS.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex-1 min-w-[190px] py-3 px-4 rounded-xl text-left transition-all duration-200 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                    isActive 
                      ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm' 
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-white/50 dark:hover:bg-zinc-800/50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`p-1.5 rounded-lg transition-colors ${
                      isActive 
                        ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300' 
                        : 'bg-zinc-200/70 dark:bg-zinc-700/60 text-zinc-600 dark:text-zinc-400'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="block text-xs font-mono font-bold tracking-tight">
                        {tab.label}
                      </span>
                      <span className="block text-2xs text-zinc-600 dark:text-zinc-400 font-sans truncate">
                        {tab.subtitle}
                      </span>
                    </div>
                  </div>

                  {/* Active Indicator Underline with smooth layout transition */}
                  {isActive && (
                    <m.div 
                      layoutId="activePillarTabIndicator"
                      className="absolute bottom-0 left-3 right-3 h-0.5 bg-amber-600 dark:bg-amber-400 rounded-full"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Tab Panels Content */}
      <AnimatePresence mode="wait">
        <m.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: 'easeInOut' }}
          className="space-y-8"
        >

          {/* ========================================================= */}
          {/* TAB 1: GDPR & PRIVACY COMPLIANCE                         */}
          {/* ========================================================= */}
          {activeTab === 'privacy' && (
            <div className="density-section space-y-8">
              <div className="density-grid grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Zero-Surveillance Card */}
                <div className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 space-y-4">
                  <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/80 flex items-center justify-center text-amber-700 dark:text-amber-300">
                    <Lock className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-serif font-bold text-zinc-900 dark:text-white">
                    {tOr('privacy.zero_surv_title', 'Zero-Surveillance & Client-Side Isolation')}
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {e('privacy.zero_surv_body')}
                  </p>
                  <ul className="space-y-2 text-xs font-mono text-zinc-600 dark:text-zinc-400 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span>{tOr('privacy.zero_surv_b1', 'Zero commercial advertising cookies')}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span>{tOr('privacy.zero_surv_b2', 'No IP address logging, profiling, or data monetization')}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span>{tOr('privacy.zero_surv_b3', 'Client-only offline-ready PWA service worker caching')}</span>
                    </li>
                  </ul>
                </div>

                {/* Transient Audio Narration */}
                <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 space-y-4">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-950/80 flex items-center justify-center text-indigo-700 dark:text-indigo-300">
                    <Key className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-serif font-bold text-zinc-900 dark:text-white">
                    {tOr('privacy.audio_title', 'Serverless Audio Narration Protocol')}
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {e('privacy.audio_body')}
                  </p>
                  <ul className="space-y-2 text-xs font-mono text-zinc-600 dark:text-zinc-400 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-indigo-500" />
                      <span>{tOr('privacy.audio_b1', 'No biometric vocal fingerprinting or recording')}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-indigo-500" />
                      <span>{tOr('privacy.audio_b2', 'Zero speech audio retention on cloud disks')}</span>
                    </li>
                  </ul>
                </div>

              </div>

              {/* Interactive Client Storage Inspector & Right to Erasure Utility */}
              <PrivacyStorageInspector />
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 2: ACADEMIC INDEPENDENCE & INSTITUTIONAL DECOUPLING  */}
          {/* ========================================================= */}
          {activeTab === 'independence' && (
            <div className="space-y-8">
              <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-10 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/80 flex items-center justify-center text-amber-700 dark:text-amber-300">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-serif font-bold text-zinc-900 dark:text-white">
                      {tOr('privacy.ind_title', 'Strict Non-Affiliation & Institutional Independence')}
                    </h2>
                    <p className="text-xs font-mono text-zinc-500">
                      {tOr('privacy.ind_sub', 'Screen 4 Continuity · Scholarly Epistemology & Methodological Limits')}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {e('privacy.ind_intro_body')}
                </p>

                <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-300 leading-relaxed">
                  <strong>{tOr('privacy.ind_disclaimer_label', 'Explicit Non-Endorsement Clause:')}</strong> {e('privacy.ind_disclaimer_body')}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4">
                  <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 space-y-2">
                    <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                      {tOr('privacy.epi_title', 'Historical Epistemology')}
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      {e('privacy.epi_body')}
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 space-y-2">
                    <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                      {tOr('privacy.lim_title', 'Methodological Limitations')}
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      {e('privacy.lim_body')}
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 space-y-2">
                    <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                      {tOr('privacy.auth_title', 'Independent Authorship')}
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      {e('privacy.auth_body')}
                    </p>
                  </div>
                </div>

                <div className="pt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('provenance')}
                    className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-medium transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>{tOr('privacy.open_prov_console', 'Open Provenance & Data Quality Console')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('research-directory')}
                    className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-medium transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{tOr('privacy.explore_treatises', 'Explore Scholarly Treatises Directory')}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 3: LICENSING, 16-API REGISTRY & CITATIONS            */}
          {/* ========================================================= */}
          {activeTab === 'licensing' && (
            <div className="space-y-8">
              {/* Dual Licensing Summary */}
              <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-10 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 flex items-center justify-center text-emerald-700 dark:text-emerald-300">
                    <Scale className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-serif font-bold text-zinc-900 dark:text-white">
                      {tOr('privacy.lic_title', 'Dual Licensing Model & Academic Citation Protocols')}
                    </h2>
                    <p className="text-xs font-mono text-zinc-500">
                      {tOr('privacy.lic_sub', 'CC BY 4.0 Creative Assets (LICENSE-ASSETS) · MIT Source Code (LICENSE-CODE)')}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {e('privacy.lic_intro')}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 space-y-2">
                    <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-mono text-xs font-bold uppercase">
                      <Globe2 className="w-4 h-4" />
                      <span>{tOr('privacy.lic_assets_title', 'Creative Assets & Visualizations (LICENSE-ASSETS)')}</span>
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      {e('privacy.lic_assets_body')}
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 space-y-2">
                    <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-mono text-xs font-bold uppercase">
                      <FileCode className="w-4 h-4" />
                      <span>{tOr('privacy.lic_code_title', 'Source Code & Software (LICENSE-CODE)')}</span>
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      {e('privacy.lic_code_body')}
                    </p>
                  </div>
                </div>

                {/* Academic Citation Generator */}
                <div className="space-y-4 pt-6 border-t border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-bold">
                      {tOr('privacy.citation_heading', 'Standardized Academic Citation Generator')}
                    </h3>
                    <span className="text-2xs font-mono text-emerald-600 dark:text-emerald-400">
                      {tOr('privacy.doi_ready', 'Persistent DOI Ready')}
                    </span>
                  </div>

                  {/* APA 7th */}
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-zinc-700 dark:text-zinc-300">{tOr('privacy.apa_title', 'APA 7th Edition')}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyCitationText(apaText, 'apa')}
                        className="px-3 py-1 rounded-lg bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-xs font-medium text-zinc-800 dark:text-zinc-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedCitation === 'apa' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedCitation === 'apa' ? tOr('privacy.copied_apa', 'Copied APA') : tOr('privacy.copy_apa', 'Copy APA')}</span>
                      </button>
                    </div>
                    <p className="text-xs font-serif text-zinc-600 dark:text-zinc-400 italic">
                      {apaText}
                    </p>
                  </div>

                  {/* BibTeX */}
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-zinc-700 dark:text-zinc-300">{tOr('privacy.bibtex_title', 'BibTeX Format')}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyCitationText(bibtexText, 'bibtex')}
                        className="px-3 py-1 rounded-lg bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-xs font-medium text-zinc-800 dark:text-zinc-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedCitation === 'bibtex' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedCitation === 'bibtex' ? tOr('privacy.copied_bibtex', 'Copied BibTeX') : tOr('privacy.copy_bibtex', 'Copy BibTeX')}</span>
                      </button>
                    </div>
                    <pre className="text-2xs font-mono text-zinc-600 dark:text-zinc-400 overflow-x-auto p-2 rounded bg-zinc-200/50 dark:bg-zinc-900/50">
                      {bibtexText}
                    </pre>
                  </div>
                </div>
              </div>

              {/* 16 Institutional Data Connectors Catalog */}
              <PrivacyConnectorsRegistry />
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 4: HISTORICAL SENSITIVITIES & PEDAGOGICAL ETHICS     */}
          {/* ========================================================= */}
          {activeTab === 'sensitivities' && (
            <PrivacyHistoricalSensitivities onNavigateTab={onNavigateTab} />
          )}

        </m.div>
      </AnimatePresence>

      {/* Footer Navigation Bar */}
      <footer className="pt-6 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToOverview}
          className="px-5 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium text-xs transition-colors shadow-xs cursor-pointer flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{tOr('privacy.return_overview', 'Return to Atlas Overview')}</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigateTab('provenance')}
            className="px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium text-xs transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer flex items-center gap-2"
          >
            <span>{tOr('privacy.provenance_console', 'Provenance Audit Console')}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </footer>

    </section>
  );
};

export default PrivacySectionView;
