import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { 
  BookOpen, 
  Search, 
  Clock, 
  Sparkles, 
  Anchor, 
  ChevronRight,
  Layers,
  Upload,
  ShieldCheck
} from 'lucide-react';
import { RESEARCH_REPORTS, ResearchReport, useReportsBodiesLoaded } from '../data/reportsData';
import { getAllReports, ensureReportLoaded, ensureManifestExtrasLoaded, subscribeReportContent } from '../data/reportsDataLoader';
const NotebookIngestionModal = lazyWithRetry(
  () => import('../components/NotebookIngestionModal').then(m => ({ default: m.NotebookIngestionModal })),
  'NotebookIngestionModal'
);
import { DynamicIcon } from '../components/DynamicIcon';
import { atlasModalStore } from '../stores/useAtlasModalStore';
import { useDensity } from '../contexts/DensityContext';
import { useTOr, useLocaleNamespace } from '../i18n/LanguageContext';
import {
  localizeReportAttribution,
  localizeReportCategoryLabel,
  localizeSeriesNumber,
} from '../utils/reportLocalization';

interface ResearchReportsDirectoryViewProps {
  onSelectReport: (reportId: string) => void;
  onNavigateToEthnicTree?: () => void;
  onNavigateToSlaveTrade?: () => void;
  onNavigateToMolecular?: () => void;
  onNavigateToFoundations?: () => void;
}

export const ResearchReportsDirectoryView: React.FC<ResearchReportsDirectoryViewProps> = ({
  onSelectReport,
  onNavigateToEthnicTree,
  onNavigateToMolecular,
  onNavigateToFoundations
}) => {
  const reportsBodiesLoaded = useReportsBodiesLoaded();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isIngestionModalOpen, setIsIngestionModalOpen] = useState<boolean>(false);
  const [ingestionTargetMode, setIngestionTargetMode] = useState<'reports' | 'working-papers'>('reports');
  const [refreshTick, setRefreshTick] = useState<number>(0);
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  const r = useLocaleNamespace('reports');
  const rText = (id: string, field: string, fallback: string) => r(`rd.${id}.${field}`, fallback);

  useEffect(() => {
    let cancelled = false;
    void ensureManifestExtrasLoaded().then(() => {
      if (!cancelled) setRefreshTick(t => t + 1);
    });
    const handleUpdate = () => setRefreshTick(t => t + 1);
    window.addEventListener('afriata-publications-updated', handleUpdate);
    const unsubReport = subscribeReportContent(handleUpdate);
    return () => {
      cancelled = true;
      window.removeEventListener('afriata-publications-updated', handleUpdate);
      unsubReport();
    };
  }, []);

  const handleReportIngested = (newReport: ResearchReport) => {
    RESEARCH_REPORTS[newReport.id] = newReport;
    setRefreshTick(t => t + 1);
    onSelectReport(newReport.id);
  };

  // Master historical reports included in the directory
  const masterLegacyReports = [
    {
      id: 'molecular-legacies',
      title: tOr('report.title.molecular-legacies', 'The Molecular and Material Legacies of Slavery'),
      subtitle: e('report.ml_subtitle'),
      category: 'tast',
      categoryLabel: tOr('report.category_tast', 'Historical Legacies (TAST)'),
      categoryColor: '#F43F5E',
      authors: [tOr('report.synthesis_author', 'Afriata Research Synthesis (ZéLuis F. Correia)')],
      date: tOr('report.march_2025', 'March 2025'),
      readingTime: 35,
      type: tOr('report.essay_type', 'Literature Synthesis Essay'),
      onSelect: onNavigateToMolecular
    },
    {
      id: 'african-development-foundations',
      title: tOr('report.title.african-development-foundations', 'Foundations of African Development'),
      subtitle: e('report.fd_subtitle'),
      category: 'tast',
      categoryLabel: tOr('report.category_tast', 'Historical Legacies (TAST)'),
      categoryColor: '#F43F5E',
      authors: [tOr('report.synthesis_author', 'Afriata Research Synthesis (ZéLuis F. Correia)')],
      date: tOr('report.april_2025', 'April 2025'),
      readingTime: 40,
      type: tOr('report.essay_type', 'Literature Synthesis Essay'),
      onSelect: onNavigateToFoundations
    }
  ];

  const allReportsList = useMemo(() => {
    return Object.values(getAllReports());
  }, [refreshTick, reportsBodiesLoaded]);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allReportsList.filter(rep => {
      const matchesCategory =
        selectedCategory === 'all' ||
        (selectedCategory === 'working-papers' ? Boolean(rep.isWorkingPaper) : rep.category === selectedCategory);
      if (!q) return matchesCategory;
      const locTitle = rText(rep.id, 't', rep.title).toLowerCase();
      const locSub = (rep.subtitle ? rText(rep.id, 'st', rep.subtitle) : '').toLowerCase();
      const locSum = rText(rep.id, 'es', rep.executiveSummary).toLowerCase();
      const matchesSearch =
        locTitle.includes(q) ||
        rep.title.toLowerCase().includes(q) ||
        locSub.includes(q) ||
        (rep.subtitle || '').toLowerCase().includes(q) ||
        rep.authors.some(a => a.toLowerCase().includes(q)) ||
        locSum.includes(q) ||
        rep.executiveSummary.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [allReportsList, selectedCategory, searchQuery, r]);

  const { density } = useDensity();

  return (
    <section aria-label={tOr('report.directory_title', 'African Research and Analytical Reports Directory')} className="density-section space-y-8 pb-16" id="research-reports-directory-view" data-density={density}>
      {/* Directory Banner Card */}
      <div className="density-card p-6 md:p-10 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm relative overflow-hidden space-y-6">
        <div aria-hidden="true" className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-indigo-700 dark:text-indigo-300">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{tOr('report.directory_badge', 'Curated Research & Literature Synthesis Archive')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-zinc-900 dark:text-white font-serif tracking-tight">
              {tOr('report.directory_title', 'African Research & Analytical Reports')}
            </h1>
            <p className="density-prose text-sm md:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {tOr('report.directory_desc', 'Explore curated literature syntheses spanning evolutionary genomics, international reparatory jurisprudence, macroeconomic development, and the enduring material legacies of the Transatlantic Slave Trade, each linked to primary peer-reviewed DOIs via Crossref concordance.')}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-start md:self-auto flex-wrap">
            <button
              type="button"
              onClick={() => atlasModalStore.openDoiVerification()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-zinc-950 transition-all cursor-pointer shadow-md"
              title={tOr('report.validate_dois_title', 'Audit all DOIs with live Crossref API or upload custom JSON concordance')}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{tOr('report.validate_dois', 'Validate DOIs (Crossref)')}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIngestionTargetMode('reports');
                setIsIngestionModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all cursor-pointer shadow-md"
              title={tOr('report.import_report_title', 'Import Google Notebook Markdown or .md report into content/reports')}
            >
              <Upload className="w-4 h-4" />
              <span>{tOr('report.import_report', 'Import Report (.md)')}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIngestionTargetMode('working-papers');
                setIsIngestionModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition-all cursor-pointer shadow-md"
              title={tOr('report.import_wp_title', 'Import Afriata Working Paper (.md) into content/working-papers')}
            >
              <Sparkles className="w-4 h-4" />
              <span>{tOr('report.import_working_paper', 'Import Working Paper (.md)')}</span>
            </button>

            {onNavigateToEthnicTree && (
              <button
                type="button"
                onClick={onNavigateToEthnicTree}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-zinc-950 transition-all cursor-pointer shadow-md"
              >
                <Layers className="w-4 h-4" />
                <span>{tOr('report.explore_tree', 'Explore Ethnic Tree of Life')}</span>
              </button>
            )}
          </div>
        </div>

        {/* Search & Category Filter Pills */}
        <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={tOr('report.search_placeholder', 'Search by topic, author, or keyword...')}
              aria-label={tOr('report.search_placeholder', 'Search research reports by topic, author, or keyword')}
              className="w-full pl-10 pr-4 py-2 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all"
            />
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {[
              { id: 'all', label: tOr('report.category_all', 'All Disciplines') },
              { id: 'genetics', label: tOr('report.category_genetics', 'Genetics & Admixture') },
              { id: 'international-law', label: tOr('report.category_law', 'International Law') },
              { id: 'development-sociology', label: tOr('report.category_development', 'Development & Economics') },
              { id: 'working-papers', label: tOr('report.category_working_papers', 'Afriata Working Papers') }
            ].map(pill => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setSelectedCategory(pill.id)}
                className={`px-3 py-1.5 rounded-xl font-medium transition-all cursor-pointer ${
                  selectedCategory === pill.id
                    ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-xs font-bold'
                    : 'bg-zinc-100 dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Master Reports Section (when viewing all or TAST) */}
      {selectedCategory === 'all' && !searchQuery && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300 font-mono">
            <Anchor className="w-4 h-4" />
            <span>{tOr('report.featured_monographs', 'Foundational Master Monographs')}</span>
          </div>

          <div className="density-grid grid grid-cols-1 md:grid-cols-2 gap-4">
            {masterLegacyReports.map(mono => (
              <button
                type="button"
                key={mono.id}
                onClick={mono.onSelect}
                className="density-card w-full text-left p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-rose-500/50 dark:hover:border-rose-500/50 transition-all cursor-pointer group shadow-sm flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-3xs font-mono font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300">
                      {mono.type}
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{mono.readingTime} {tOr('report.min_short', 'min')}</span>
                    </span>
                  </div>

                  <h2 className="text-lg font-bold font-serif text-zinc-900 dark:text-white group-hover:text-rose-700 dark:group-hover:text-rose-300 transition-colors">
                    {mono.title}
                  </h2>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                    {mono.subtitle}
                  </p>
                </div>

                <div className="w-full pt-4 mt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                  <span>{mono.authors[0]}</span>
                  <span className="font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    <span>{tOr('report.read_treatise', 'Read Treatise')}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Filtered Research Reports Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-mono">
          <span>{tOr('report.peer_reviewed', 'Literature Synthesis Reports')} ({filteredReports.length})</span>
        </div>

        <div className="density-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredReports.map(rep => (
            <button
              type="button"
              key={rep.id}
              onClick={() => onSelectReport(rep.id)}
              onMouseEnter={() => { void ensureReportLoaded(rep.id); }}
              onFocus={() => { void ensureReportLoaded(rep.id); }}
              className="density-card w-full text-left p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <div className="space-y-3 w-full">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap text-3xs font-mono font-bold uppercase text-zinc-700 dark:text-zinc-300">
                    <span className="inline-flex items-center gap-1.5">
                      <DynamicIcon 
                        icon={rep.icon || (rep.category === 'genetics' ? 'lucide:dna' : rep.category === 'international-law' ? 'lucide:scale' : 'lucide:trending-up')} 
                        className="w-3 h-3 text-indigo-700 dark:text-indigo-300" 
                      />
                      <span>
                        {localizeReportCategoryLabel(rep.category, rep.categoryLabel, r)}
                      </span>
                    </span>
                    {rep.isWorkingPaper && (
                      <>
                        <span aria-hidden="true" className="text-zinc-400">·</span>
                        <span className="text-amber-800 dark:text-amber-300">
                          {rep.seriesNumber
                            ? localizeSeriesNumber(rep.seriesNumber.replace(/^Afriata\s+/i, ''), r)
                            : r('wp.type.working_paper', tOr('cite_modal.working_paper', 'Working Paper'))}
                        </span>
                      </>
                    )}
                  </div>
                  <span className="text-2xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{rep.readingTimeMinutes} {tOr('report.min_short', 'min')}</span>
                  </span>
                </div>

                <h2 className="text-base font-bold font-serif text-zinc-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors line-clamp-2">
                  {rText(rep.id, 't', rep.title)}
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                  {rText(rep.id, 'es', rep.executiveSummary)}
                </p>
              </div>

              <div className="w-full pt-4 mt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs">
                <span className="text-zinc-600 dark:text-zinc-400 font-mono text-2xs truncate max-w-[150px]">
                  {localizeReportAttribution(rep.authors[0], r)}
                </span>
                <span className="font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                  <span>{tOr('report.read_report', 'Read Report')}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Universal Markdown Ingestion Modal */}
      {isIngestionModalOpen && (
        <Suspense fallback={null}>
          <NotebookIngestionModal
            isOpen={isIngestionModalOpen}
            onClose={() => setIsIngestionModalOpen(false)}
            defaultTargetPipeline={ingestionTargetMode}
            onIngestComplete={handleReportIngested}
          />
        </Suspense>
      )}
    </section>
  );
};

export default ResearchReportsDirectoryView;
