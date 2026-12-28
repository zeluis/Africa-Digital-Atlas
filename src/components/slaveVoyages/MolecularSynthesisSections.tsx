import React from 'react';
import {
  Users,
  AlertCircle,
  Award,
  BookOpen,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { AtlasDialog } from '../common/AtlasDialog';
import type { ResearchCitation } from '../../data/molecularLegaciesData';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export const MolecularPublicArchaeologySection: React.FC = () => {
  const r = useLocaleNamespace('reports');
  return (
  <div className="space-y-6">
    <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
      <div className="flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
        <span className="p-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
          <Users className="w-6 h-6" />
        </span>
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-bold">
            {r('mls.s6_eyebrow')}
          </span>
          <h3 className="text-xl md:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
            {r('mls.s6_title')}
          </h3>
        </div>
      </div>

      <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
        {r('mls.s6.p1_pre')} <strong>{r('mls.s6.p1_bold')}</strong>{r('mls.s6.p1_post')}
      </p>

      {/* The Native American Ancestor Myth Analysis */}
      <div className="p-6 rounded-3xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
        <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
          <AlertCircle className="w-5 h-5" />
          <h4 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
            {r('mls.s6.myth_title')}
          </h4>
        </div>

        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {r('mls.s6.myth_lead')}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2">
            <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase block">
              {r('mls.s6_c1_title')}
            </span>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {r('mls.s6.c1_body')}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2">
            <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400 uppercase block">
              {r('mls.s6_c2_title')}
            </span>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {r('mls.s6.c2_body')}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2">
            <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400 uppercase block">
              {r('mls.s6_c3_title')}
            </span>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {r('mls.s6.c3_body')}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
  );
};

export interface MolecularSynthesisSectionProps {
  citationFilter: string;
  onCitationFilterChange: (cat: string) => void;
  filteredCitations: ResearchCitation[];
  onSelectCitation: (cit: ResearchCitation) => void;
}

export const MolecularSynthesisSection: React.FC<MolecularSynthesisSectionProps> = ({
  citationFilter,
  onCitationFilterChange,
  filteredCitations,
  onSelectCitation,
}) => {
  const r = useLocaleNamespace('reports');
  return (
  <div className="space-y-6">
    <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
      <div className="flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
        <span className="p-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
          <Award className="w-6 h-6" />
        </span>
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-bold">
            {r('mls.s7_eyebrow')}
          </span>
          <h3 className="text-xl md:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
            {r('mls.s7_title')}
          </h3>
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-zinc-900 to-indigo-950/40 border border-zinc-800 space-y-3 text-zinc-200 text-sm leading-relaxed">
        <p className="font-extrabold text-emerald-400 text-base">
          {r('mls.s7.box_title')}
        </p>
        <p className="text-xs md:text-sm text-zinc-300">
          {r('mls.s7.box_p1')}
        </p>
        <p className="text-xs text-zinc-400 italic">
          {r('mls.s7.box_p2')}
        </p>
      </div>

      {/* Research Bibliography & Interactive Dossier */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h4 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-500" />
            {r('mls.s7_biblio_title')}
          </h4>

          <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-medium">
            {[
              { id: 'all', key: 'mls.cat_all' },
              { id: 'Genomics', key: 'mls.cat_genomics' },
              { id: 'Bioarchaeology', key: 'mls.cat_bioarchaeology' },
              { id: 'Historiography', key: 'mls.cat_historiography' },
              { id: 'Public Archaeology', key: 'mls.cat_public_arch' },
            ].map((cat) => (
              <button
                type="button"
                key={cat.id}
                onClick={() => onCitationFilterChange(cat.id)}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  citationFilter === cat.id
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
                }`}
              >
                {r(cat.key)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCitations.map((cit) => (
            <div
              key={cit.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectCitation(cit)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectCitation(cit);
                }
              }}
              className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 hover:border-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-all cursor-pointer space-y-2.5 group"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-3xs font-mono font-bold border border-indigo-500/20">
                  {cit.category} • {cit.year}
                </span>
                <span className="text-xs text-zinc-400 group-hover:text-indigo-400 transition-colors flex items-center gap-1">
                  {r('mls.view_details')} <ArrowRight className="w-3 h-3" />
                </span>
              </div>

              <h5 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {cit.title}
              </h5>

              <p className="text-xs text-zinc-500 font-serif italic">
                {cit.authors} ({cit.year}). <em>{cit.journal}</em>
              </p>

              <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed pt-1">
                {cit.keyFinding}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
  );
};

export interface MolecularCitationModalProps {
  citation: ResearchCitation | null;
  onClose: () => void;
}

export const MolecularCitationModal: React.FC<MolecularCitationModalProps> = ({
  citation,
  onClose,
}) => {
  const r = useLocaleNamespace('reports');
  if (!citation) return null;
  return (
    <AtlasDialog
      isOpen={Boolean(citation)}
      onClose={onClose}
      label={citation.title}
      overlayClassName="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
      className="w-full max-w-xl p-6 rounded-3xl bg-zinc-900 text-white border border-zinc-800 space-y-4 shadow-2xl animate-in zoom-in-95"
    >
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <span className="text-indigo-300 text-xs font-mono font-bold">
          {citation.category} · {citation.year}
        </span>
        <button
          type="button"
          aria-label={r('mls.close_citation')}
          onClick={onClose}
          className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
        >
          ✕
        </button>
      </div>

      <h4 className="text-lg font-extrabold text-zinc-100">
        {citation.title}
      </h4>

      <p className="text-xs text-zinc-400 font-serif italic">
        {citation.authors} — <em>{citation.journal}</em>
      </p>

      <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
        <span className="text-3xs font-mono uppercase text-indigo-400 font-bold block">
          {r('mls.key_finding')}
        </span>
        <p className="text-xs text-zinc-200 leading-relaxed">
          {citation.keyFinding}
        </p>
      </div>

      {citation.doiOrUrl && (
        <a
          href={citation.doiOrUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all cursor-pointer"
        >
          <span>{r('mls.read_source')}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      )}
    </AtlasDialog>
  );
};

export default MolecularSynthesisSection;
