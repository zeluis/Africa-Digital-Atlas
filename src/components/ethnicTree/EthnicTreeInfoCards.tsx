import React from 'react';
import {
  X,
  Globe2,
  ExternalLink,
  BookOpen,
  ChevronRight,
  Layers,
} from 'lucide-react';
import type { EthnicNode, CoreClusterNode } from '../../data/ethnicTreeData';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface EthnicTreeInfoCardsProps {
  selectedNode: EthnicNode | null;
  selectedCluster: CoreClusterNode | null;
  onCloseNode: () => void;
  onCloseCluster: () => void;
  onSelectReport?: (reportId: string) => void;
  onNavigateToSlaveTrade?: () => void;
}

export const EthnicTreeInfoCards: React.FC<EthnicTreeInfoCardsProps> = ({
  selectedNode,
  selectedCluster,
  onCloseNode,
  onCloseCluster,
  onSelectReport,
  onNavigateToSlaveTrade,
}) => {
  const e = useLocaleNamespace('editorial');
  return (
  <>
    {/* Floating Desktop Info Surface Card */}
    {selectedNode && (
      <div
        className="absolute bottom-6 right-6 z-30 w-80 sm:w-96 p-5 rounded-3xl bg-zinc-950/98 border border-zinc-800 shadow-2xl text-zinc-100 animate-in fade-in slide-in-from-bottom-4 duration-200"
        id="ethnic-node-info-surface"
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-zinc-800">
          <div>
            <div className="flex items-center gap-2">
              <svg width="12" height="12" viewBox="0 0 12 12" className="shrink-0" aria-hidden="true">
                <circle cx="6" cy="6" r="6" fill={selectedNode.color} />
              </svg>
              <h3 className="text-lg font-bold text-white tracking-tight">
                {selectedNode.name}
              </h3>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              {selectedNode.country} • <span className="text-zinc-300 font-medium">{selectedNode.region}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onCloseNode}
            aria-label={e('ethnic_tree.info_close_node')}
            className="p-1 rounded-xl hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Details Body with Floating Sleek Scrollbar & Bottom Fade */}
        <div className="relative overflow-hidden py-2">
          <div className="max-h-[min(52vh,360px)] overflow-y-auto stable-gutter sleek-scrollbar-amber pr-1 pb-4 space-y-3 text-xs">
            {/* Demographic TAST share metric */}
            <div className="flex items-center justify-between p-2.5 rounded-2xl bg-zinc-900/80 border border-zinc-800/80">
              <span className="text-zinc-400 font-medium">{e('ethnic_tree.info_est_share')}:</span>
              <span className="font-mono font-bold text-amber-400 text-sm">
                {selectedNode.percentage}%
              </span>
            </div>

            {/* Linguistic classification */}
            <div className="flex items-center justify-between px-1">
              <span className="text-zinc-400">{e('ethnic_tree.info_phylum')}:</span>
              <span className="text-zinc-200 font-medium truncate max-w-[200px]">
                {selectedNode.linguisticFamily}
              </span>
            </div>

            {/* Embarkation & diaspora context */}
            <div className="space-y-1 bg-zinc-900/50 p-2.5 rounded-xl border border-zinc-800/60">
              <div className="text-3xs uppercase font-mono tracking-wider text-amber-400 font-semibold">
                {e('ethnic_tree.info_context_heading')}
              </div>
              <p className="text-zinc-300 leading-relaxed text-2xs">
                {selectedNode.tastContext}
              </p>
              <p className="text-3xs text-zinc-400 pt-1">
                <strong className="text-zinc-300">{e('ethnic_tree.info_ports', 'Ports')}:</strong> {selectedNode.historicalEmbarkation}
              </p>
            </div>
          </div>

          {/* Click-Through Bottom Fade Overlay */}
          <div
            className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-zinc-950 to-transparent pointer-events-none z-10"
            aria-hidden="true"
          />
        </div>

        {/* Links: Wikipedia and Research Report */}
        <div className="pt-2 border-t border-zinc-800 flex flex-col gap-2">
          {selectedNode.wikipediaSlug && (
            <a
              href={`https://en.wikipedia.org/wiki/${selectedNode.wikipediaSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-200 hover:text-white transition-all group"
            >
              <span className="flex items-center gap-2">
                <Globe2 className="w-3.5 h-3.5 text-blue-400" />
                <span>{e('ethnic_tree.info_wiki_link')}</span>
              </span>
              <ExternalLink className="w-3 h-3 text-zinc-500 group-hover:text-zinc-300" />
            </a>
          )}

          {selectedNode.reportReferenceId && onSelectReport && (
            <button
              type="button"
              onClick={() => onSelectReport(selectedNode.reportReferenceId!)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-xs text-amber-300 hover:text-amber-200 transition-all group cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                <span>{e('ethnic_tree.info_read_report')}</span>
              </span>
              <ChevronRight className="w-3 h-3 text-amber-400 group-hover:translate-x-0.5 transition-transform" />
            </button>
          )}
        </div>
      </div>
    )}

    {/* Floating Cluster Info Surface Card */}
    {selectedCluster && !selectedNode && (
      <div
        className="absolute bottom-6 right-6 z-30 w-80 sm:w-96 p-5 rounded-3xl bg-zinc-950/98 border border-zinc-800 shadow-2xl text-zinc-100 animate-in fade-in slide-in-from-bottom-4 duration-200"
        id="cluster-info-surface"
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-zinc-800">
          <div>
            <div className="flex items-center gap-2">
              <svg width="12" height="12" viewBox="0 0 12 12" className="shrink-0" aria-hidden="true">
                <circle cx="6" cy="6" r="6" fill={selectedCluster.color} />
              </svg>
              <h3 className="text-base font-bold text-white tracking-tight">
                {selectedCluster.label}
              </h3>
            </div>
            <p className="text-xs text-amber-400 font-mono mt-0.5">
              {e('ethnic_tree.info_cluster_sub').replace('{pct}', String(selectedCluster.percentage))}
            </p>
          </div>
          <button
            type="button"
            onClick={onCloseCluster}
            aria-label={e('ethnic_tree.info_close_cluster')}
            className="p-1 rounded-xl hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative overflow-hidden py-3">
          <div className="max-h-48 overflow-y-auto stable-gutter sleek-scrollbar-amber pr-1 pb-3 text-xs text-zinc-300 leading-relaxed">
            {selectedCluster.description}
          </div>
          <div
            className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-zinc-950 to-transparent pointer-events-none z-10"
            aria-hidden="true"
          />
        </div>

        {onNavigateToSlaveTrade && (
          <div className="pt-2 border-t border-zinc-800">
            <button
              type="button"
              onClick={onNavigateToSlaveTrade}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-xs text-emerald-300 hover:text-emerald-200 transition-all group cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-emerald-400" />
                <span>{e('ethnic_tree.info_explore_voyages')}</span>
              </span>
              <ChevronRight className="w-3 h-3 text-emerald-400 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        )}
      </div>
    )}
  </>
  );
};

export default EthnicTreeInfoCards;
