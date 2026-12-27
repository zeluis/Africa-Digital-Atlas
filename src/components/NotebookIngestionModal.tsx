import React, { useState, useRef, useEffect } from 'react';
import { ingestNotebookMarkdown, IngestionResult } from '../data/notebookIngestionPipeline';
import { ResearchReport } from '../data/reportsData';
import { SAFE_EXTERNAL_LINK_PROPS } from '../data/externalLinksRegistry';
import { AtlasDialog } from './common/AtlasDialog';
import { AtlasTabList } from './common/AtlasTabList';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { readUploadedTextFile } from '../utils/fileUpload';
import { readStorageJson, writeStorageJson } from '../utils/storageCache';
import { getCategoryTextClass } from '../utils/categoryTheme';
import { resolveLazyAssetUrl } from '../utils/lazyDataLoader';
import { fetchWithTimeout } from '../utils/apiClient';
import { useLocaleNamespace } from '../i18n/LanguageContext';
import { 
  X, 
  Upload, 
  FileText, 
  Sparkles, 
  CheckCircle2, 
  Code, 
  BookOpen, 
  Copy, 
  Check,
  ExternalLink,
  Layers,
  ScrollText
} from 'lucide-react';

interface NotebookIngestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onIngestComplete: (newReport: ResearchReport) => void;
  defaultTargetPipeline?: 'reports' | 'working-papers';
}

interface NotebookSampleTemplates {
  report: string;
  workingPaper: string;
}

const notebookTemplatesUrl = resolveLazyAssetUrl(
  () => new URL('../data/notebookSampleTemplates.json', import.meta.url).href
);

let cachedTemplates: NotebookSampleTemplates | null = null;
async function loadNotebookSampleTemplates(): Promise<NotebookSampleTemplates> {
  if (cachedTemplates) return cachedTemplates;
  try {
    const res = await fetchWithTimeout(notebookTemplatesUrl, { timeoutMs: 8000 });
    if (res.ok) {
      const data = (await res.json()) as Partial<NotebookSampleTemplates>;
      if (typeof data.report === 'string' && typeof data.workingPaper === 'string') {
        cachedTemplates = { report: data.report, workingPaper: data.workingPaper };
        return cachedTemplates;
      }
    }
  } catch {
    // Fallback to minimal skeleton offline
  }
  return {
    report: '---\nid: "report-custom"\ntitle: "Custom Research Report"\npillar: "development"\n---\n\n## Executive Summary\n',
    workingPaper: '---\nid: "wp-custom"\ntitle: "Custom Working Paper"\nsection: "working-papers"\npillar: "development"\n---\n\n## Abstract\n',
  };
}

export const NotebookIngestionModal: React.FC<NotebookIngestionModalProps> = ({
  isOpen,
  onClose,
  onIngestComplete,
  defaultTargetPipeline = 'reports'
}) => {
  const _er = useLocaleNamespace('editorial');
  const nb = (k: string) => _er(`nb_mod.${k}`);
  const [targetPipeline, setTargetPipeline] = useState<'reports' | 'working-papers'>(defaultTargetPipeline);
  const [templates, setTemplates] = useState<NotebookSampleTemplates | null>(cachedTemplates);
  const [markdownInput, setMarkdownInput] = useState<string>(
    cachedTemplates
      ? (defaultTargetPipeline === 'working-papers' ? cachedTemplates.workingPaper : cachedTemplates.report)
      : ''
  );
  const [ingestionResult, setIngestionResult] = useState<IngestionResult | null>(null);
  const { copiedKey: copiedItemKey, copyToClipboard } = useCopyToClipboard();
  const copiedJson = copiedItemKey === 'json';
  const copiedTemplate = copiedItemKey === 'template';
  const [activeTab, setActiveTab] = useState<'editor' | 'preview' | 'json' | 'schema'>('editor');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTargetPipeline(defaultTargetPipeline);
  }, [defaultTargetPipeline]);

  useEffect(() => {
    if (!isOpen || templates) return;
    let active = true;
    void loadNotebookSampleTemplates().then((loaded) => {
      if (!active) return;
      setTemplates(loaded);
      setMarkdownInput((prev) =>
        prev ? prev : (defaultTargetPipeline === 'working-papers' ? loaded.workingPaper : loaded.report)
      );
    });
    return () => {
      active = false;
    };
  }, [isOpen, templates, defaultTargetPipeline]);

  if (!isOpen) return null;

  const getActiveSample = (mode: 'reports' | 'working-papers') => {
    if (!templates) return '';
    return mode === 'working-papers' ? templates.workingPaper : templates.report;
  };

  const handlePipelineSwitch = (mode: 'reports' | 'working-papers') => {
    setTargetPipeline(mode);
    if (templates && markdownInput === templates.report && mode === 'working-papers') {
      setMarkdownInput(templates.workingPaper);
    } else if (templates && markdownInput === templates.workingPaper && mode === 'reports') {
      setMarkdownInput(templates.report);
    }
  };

  const handleParse = () => {
    const sourcePrefix = targetPipeline === 'working-papers' ? 'working-papers/uploaded.md' : 'reports/uploaded.md';
    const res = ingestNotebookMarkdown(markdownInput, sourcePrefix);
    if (targetPipeline === 'working-papers') {
      res.report.isWorkingPaper = true;
      res.report.classification.section = 'working-papers';
    }
    setIngestionResult(res);
    setActiveTab('preview');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const content = await readUploadedTextFile(file);
      if (content) {
        setMarkdownInput(content);
        const sourcePrefix = targetPipeline === 'working-papers' ? `working-papers/${file.name}` : `reports/${file.name}`;
        const res = ingestNotebookMarkdown(content, sourcePrefix);
        if (targetPipeline === 'working-papers' || res.report.isWorkingPaper) {
          res.report.isWorkingPaper = true;
          res.report.classification.section = 'working-papers';
          setTargetPipeline('working-papers');
        }
        setIngestionResult(res);
        setActiveTab('preview');
      }
    } catch {
      // Ignore unreadable or oversized file upload
    }
  };

  const handleCopyJson = () => {
    if (!ingestionResult) return;
    void copyToClipboard(ingestionResult.summaryJson, 'json', nb('copied_json_toast'));
  };

  const handleCommit = () => {
    if (!ingestionResult) {
      const sourcePrefix = targetPipeline === 'working-papers' ? 'working-papers/uploaded.md' : 'reports/uploaded.md';
      const res = ingestNotebookMarkdown(markdownInput, sourcePrefix);
      if (targetPipeline === 'working-papers') {
        res.report.isWorkingPaper = true;
      }
      persistPublication(res.report);
      onIngestComplete(res.report);
    } else {
      persistPublication(ingestionResult.report);
      onIngestComplete(ingestionResult.report);
    }
    onClose();
  };

  const persistPublication = (rep: ResearchReport) => {
    const storageKey = rep.isWorkingPaper || targetPipeline === 'working-papers'
      ? 'afriata_custom_working_papers'
      : 'afriata_custom_reports';
    const existing = readStorageJson<Record<string, ResearchReport>>(storageKey, {});
    existing[rep.id] = rep;
    if (writeStorageJson(storageKey, existing)) {
      window.dispatchEvent(new CustomEvent('afriata-publications-updated'));
    }
  };

  return (
    <AtlasDialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="notebook-ingestion-modal-title"
      overlayClassName="atlas-modal-backdrop fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md overflow-hidden"
      className="atlas-modal-panel relative w-full max-w-4xl max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
    >
        
        {/* Modal Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 shrink-0">
          <div className="flex items-start sm:items-center justify-between gap-3 min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 id="notebook-ingestion-modal-title" className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>{nb('title')}</span>
                  <span className="text-3xs font-mono uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    · {targetPipeline === 'working-papers' ? 'content/working-papers' : 'content/reports'}
                  </span>
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                  {nb('subtitle')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={nb('close_aria')}
              className="sm:hidden min-touch-target flex items-center justify-center p-2 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
            {/* Target Directory / Pipeline Selector */}
            <div className="inline-flex p-1 rounded-xl bg-zinc-200/80 dark:bg-zinc-800 border border-zinc-300/60 dark:border-zinc-700 text-xs font-mono">
              <button
                type="button"
                onClick={() => handlePipelineSwitch('reports')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                  targetPipeline === 'reports'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white font-bold shadow-2xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                <span>{nb('pipe_report')}</span>
              </button>
              <button
                type="button"
                onClick={() => handlePipelineSwitch('working-papers')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                  targetPipeline === 'working-papers'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white font-bold shadow-2xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                <ScrollText className="w-3.5 h-3.5 text-amber-500" />
                <span>{nb('pipe_wp')}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={nb('close_aria')}
              className="hidden sm:flex min-touch-target items-center justify-center p-2 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-4 sm:px-6 py-2.5 bg-zinc-100/70 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-xs font-mono shrink-0">
          <AtlasTabList
            ariaLabel={nb('tabs_aria')}
            value={activeTab}
            onChange={(nextTab) => {
              if ((nextTab === 'preview' || nextTab === 'json') && !ingestionResult) {
                handleParse();
                if (nextTab === 'json') setActiveTab('json');
              } else {
                setActiveTab(nextTab);
              }
            }}
            className="flex flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar scroll-shadow-x min-w-0 flex-1"
            items={[
              { id: 'editor' as const, icon: <FileText className="w-3.5 h-3.5" />, label: nb('tab_editor') },
              { id: 'preview' as const, icon: <BookOpen className="w-3.5 h-3.5" />, label: nb('tab_preview') },
              { id: 'json' as const, icon: <Code className="w-3.5 h-3.5" />, label: nb('tab_json') },
              { id: 'schema' as const, icon: <Layers className="w-3.5 h-3.5" />, label: nb('tab_schema') },
            ]}
            getTabClassName={(item, isSelected) => {
              const activeText =
                item.id === 'preview'
                  ? 'text-amber-600 dark:text-amber-400'
                  : item.id === 'json'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : item.id === 'schema'
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-zinc-900 dark:text-white';
              return `px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                isSelected
                  ? `bg-white dark:bg-zinc-800 ${activeText} font-bold shadow-2xs`
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
              }`;
            }}
          />

          <div className="shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".md,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-200/80 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-medium transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{nb('upload_btn')}</span>
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain sleek-scrollbar p-4 sm:p-6 space-y-4">
          {activeTab === 'editor' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <span>
                  {nb('ed_hint')}{' '}
                  <code className="text-amber-600 dark:text-amber-400 font-mono">
                    {targetPipeline === 'working-papers' ? '/src/content/working-papers/*.md' : '/src/content/reports/*.md'}
                  </code>
                </span>
                <span className="font-mono text-2xs text-amber-600 dark:text-amber-400">
                  {nb('ed_supports')}
                </span>
              </div>
              <textarea
                value={markdownInput}
                onChange={(e) => setMarkdownInput(e.target.value)}
                rows={16}
                className="w-full p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 font-mono text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-amber-500 leading-relaxed"
                placeholder={nb('ed_ph')}
                aria-label={nb('ed_ph')}
              />
            </div>
          )}

          {activeTab === 'schema' && (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-2">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                  {nb('sc_heading')}
                </h3>
                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {nb('sc_desc')}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                    <div className="font-mono font-bold text-indigo-600 dark:text-indigo-400 mb-1">
                      {nb('sc_p1_title')}
                    </div>
                    <pre className="font-mono text-2xs text-zinc-700 dark:text-zinc-300">
{`section: "reports"
publication:
  series: "Afriata Scholarly Research Reports"
  type: "research_report" # or research_article`}
                    </pre>
                  </div>
                  <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                    <div className="font-mono font-bold text-amber-600 dark:text-amber-400 mb-1">
                      {nb('sc_p2_title')}
                    </div>
                    <pre className="font-mono text-2xs text-zinc-700 dark:text-zinc-300">
{`section: "working-papers"
publication:
  series: "Afriata Working Paper & Policy Brief Series"
  seriesNumber: "Afriata Working Paper No. 08"
  type: "working_paper" # or policy_brief`}
                    </pre>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-mono font-bold uppercase tracking-wider text-zinc-500">
                  {nb('sc_pillars_label')}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void copyToClipboard(
                      getActiveSample(targetPipeline) || markdownInput,
                      'template',
                      nb('copied_tpl_toast')
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-mono text-2xs cursor-pointer"
                >
                  {copiedTemplate ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedTemplate ? nb('copied_tpl') : nb('copy_tpl')}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                  <div className="font-bold text-indigo-600 dark:text-indigo-400">{nb('sc_cat_genetics')}</div>
                  <div className="font-mono text-2xs text-zinc-500 mt-1">
                    pillar: "genetics" | "heritage" | "culture"
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                  <div className="font-bold text-amber-600 dark:text-amber-400">{nb('sc_cat_law')}</div>
                  <div className="font-mono text-2xs text-zinc-500 mt-1">
                    pillar: "law"
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                  <div className="font-bold text-emerald-600 dark:text-emerald-400">{nb('sc_cat_dev')}</div>
                  <div className="font-mono text-2xs text-zinc-500 mt-1">
                    pillar: "development" | "macroeconomics" | "history" | "climate" | "demography"
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'preview' && ingestionResult && (
            <div className="space-y-6">
              {/* Ingestion Diagnostics Pill Banner */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-2xl bg-indigo-500/5 dark:bg-indigo-500/10 border border-indigo-500/20">
                  <div className="text-3xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-mono">
                    {nb('pv_pillar')}
                  </div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-white mt-1">
                    {ingestionResult.report.categoryLabel}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20">
                  <div className="text-3xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 font-mono">
                    {nb('pv_sections')}
                  </div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-white mt-1">
                    {nb('pv_sec_count').replace('{n}', String(ingestionResult.extractedSectionsCount))}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20">
                  <div className="text-3xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-mono">
                    {nb('pv_class')}
                  </div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-white mt-1">
                    {ingestionResult.report.isWorkingPaper ? nb('pv_class_wp') : nb('pv_class_mono')}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-cyan-500/5 dark:bg-cyan-500/10 border border-cyan-500/20">
                  <div className="text-3xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 font-mono">
                    {nb('pv_bib')}
                  </div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-white mt-1">
                    {nb('pv_bib_count')
                      .replace('{c}', String(ingestionResult.extractedCitationsCount))
                      .replace('{r}', String(ingestionResult.semanticRefTagsCount))}
                  </div>
                </div>
              </div>

              {/* Title & Metadata Card */}
              <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-3xs font-mono font-bold uppercase tracking-wider">
                  <span className={getCategoryTextClass(ingestionResult.report.categoryColor)}>
                    {ingestionResult.report.categoryLabel}
                  </span>
                  {ingestionResult.report.isWorkingPaper && (
                    <span className="text-amber-600 dark:text-amber-400">
                      · {ingestionResult.report.seriesNumber || 'Afriata Working Paper Series'}
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold font-serif text-zinc-900 dark:text-white">
                  {ingestionResult.report.title}
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  {ingestionResult.report.subtitle}
                </p>
                <div className="text-2xs font-mono text-zinc-500 pt-1 flex flex-wrap gap-x-4">
                  <span>ID: {ingestionResult.report.id}</span>
                  <span>{nb('pv_authors')} {ingestionResult.report.authors.join(', ')}</span>
                  <span>DOI: {ingestionResult.report.doi}</span>
                </div>
              </div>

              {/* Parsed Sections */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-zinc-500">
                  {nb('pv_part_heading').replace('{n}', String(ingestionResult.report.sections.length))}
                </h4>
                {ingestionResult.report.sections.map((sec, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2">
                    <div className="font-bold text-sm font-serif text-zinc-900 dark:text-white">
                      {sec.title}
                    </div>
                    <div className="text-xs text-zinc-700 dark:text-zinc-300 font-serif leading-relaxed line-clamp-3">
                      {sec.content}
                    </div>
                    {sec.keyTakeaway && (
                      <div className="text-2xs font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 p-2 rounded-xl">
                        {nb('pv_takeaway')}: {sec.keyTakeaway}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Citations List */}
              {ingestionResult.report.citations.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-zinc-500">
                    {nb('pv_cites_heading')}
                  </h4>
                  <div className="divide-y divide-zinc-200 dark:divide-zinc-800 text-xs">
                    {ingestionResult.report.citations.map((c) => (
                      <div key={c.id} className="py-2 flex items-center justify-between gap-4">
                        <div>
                          <span className="font-semibold text-zinc-900 dark:text-white">{c.authors} ({c.year}): </span>
                          <span className="text-zinc-600 dark:text-zinc-400 italic">{c.title}</span>
                        </div>
                        {c.doiOrUrl && (
                          <a 
                            href={c.doiOrUrl} 
                            {...SAFE_EXTERNAL_LINK_PROPS}
                            className="font-mono text-3xs text-amber-500 hover:underline shrink-0 flex items-center gap-1"
                          >
                            <span>DOI</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'json' && ingestionResult && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>{nb('json_heading')}</span>
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-xs font-mono transition-colors cursor-pointer"
                >
                  {copiedJson ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedJson ? nb('copied') : nb('copy_json')}</span>
                </button>
              </div>
              <pre className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 font-mono text-2xs text-zinc-300 overflow-x-auto max-h-96 leading-relaxed">
                {ingestionResult.summaryJson}
              </pre>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3.5 sm:py-4 safe-pb border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-950/60 shrink-0">
          <div className="text-xs text-zinc-500">
            {ingestionResult ? (
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0" />{' '}
                {ingestionResult.report.isWorkingPaper ? nb('ready_wp') : nb('ready_rep')}
              </span>
            ) : (
              <span>{nb('foot_hint')}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {activeTab === 'editor' || activeTab === 'schema' ? (
              <button
                type="button"
                onClick={handleParse}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold text-xs transition-all shadow-md cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{nb('parse_btn')}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTab('editor')}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  {nb('edit_md')}
                </button>
                <button
                  type="button"
                  onClick={handleCommit}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all shadow-md cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {targetPipeline === 'working-papers' ? nb('pub_wp') : nb('pub_rep')}
                  </span>
                </button>
              </>
            )}
          </div>
        </div>

    </AtlasDialog>
  );
};

export default NotebookIngestionModal;
