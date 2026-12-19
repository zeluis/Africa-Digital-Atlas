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

export const MolecularPublicArchaeologySection: React.FC = () => (
  <div className="space-y-6">
    <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
      <div className="flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
        <span className="p-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
          <Users className="w-6 h-6" />
        </span>
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-bold">
            Section VI • Decolonizing Heritage
          </span>
          <h3 className="text-xl md:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
            Public Archaeology, Digital Remediation & Deconstructing Family Myths
          </h3>
        </div>
      </div>

      <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
        The field is undergoing a paradigm shift toward <strong>Public Archaeology</strong>, integrating descendant voices and digital tools to bypass state-led colonial archives. Digital platforms (23andMe, AncestryDNA) allow individuals in the diaspora to perform a &ldquo;cathartic&rdquo; workaround, accessing ancestral information that was historically silenced (Sarah Abel, 2016).
      </p>

      {/* The Native American Ancestor Myth Analysis */}
      <div className="p-6 rounded-3xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
        <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
          <AlertCircle className="w-5 h-5" />
          <h4 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
            Critical Case Study: Deconstructing the &ldquo;Native American Ancestor&rdquo; Myth
          </h4>
        </div>

        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          Genomic testing across tens of thousands of African Americans frequently debunks the common family narrative of direct Indigenous ancestry, revealing instead a nuanced sociological dynamic:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2">
            <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase block">
              1. Psychological Defense
            </span>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Provided an alternative, less traumatic explanation for phenotypic variance (lighter skin, hair texture) without confronting the brutal reality of European plantation sexual violence.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2">
            <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400 uppercase block">
              2. Jim Crow Legal Shield
            </span>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Under racial classification laws and anti-Black statutes, claiming Indigenous heritage offered strategic social mobility and legal distance from chattel-associated legal categories.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2">
            <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400 uppercase block">
              3. Genomic Reality
            </span>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Genomic analysis proves that unexpected non-African contributions are overwhelmingly <strong>European paternal Y-DNA</strong> resulting from institutionalized plantation rape, rather than Indigenous grandmothers.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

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
}) => (
  <div className="space-y-6">
    <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
      <div className="flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
        <span className="p-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
          <Award className="w-6 h-6" />
        </span>
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-bold">
            Section VII • Epistemic Synthesis
          </span>
          <h3 className="text-xl md:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
            Synthesis: The Modern Consensus, Biological Realities & Research Library
          </h3>
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-zinc-900 to-indigo-950/40 border border-zinc-800 space-y-3 text-zinc-200 text-sm leading-relaxed">
        <p className="font-extrabold text-emerald-400 text-base">
          Core Scientific Conclusion: Race is a Social Construct with Real Biological Consequences
        </p>
        <p className="text-xs md:text-sm text-zinc-300">
          The interdisciplinary record confirms the modern scientific consensus: <strong>race has no biological basis</strong> as a natural taxonomic division. However, this research demonstrates that <strong>race possesses tangible biological consequences</strong>. While the categories are arbitrary socio-political inventions, the consequences of racism—systemic violence, nutritional deprivation, forced migration, and reproductive coercion—are indelibly etched into both the skeletal and genetic records of descendant populations.
        </p>
        <p className="text-xs text-zinc-400 italic">
          To avoid the &ldquo;conceptual loops&rdquo; of re-essentializing race through commercial ancestry percentages, genomic data must always be interpreted alongside the material counter-archives of bioarchaeology and the structural realities of historical capitalism.
        </p>
      </div>

      {/* Research Bibliography & Interactive Dossier */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h4 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-500" />
            Interdisciplinary Research Bibliography & Studies
          </h4>

          <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-medium">
            {['all', 'Genomics', 'Bioarchaeology', 'Historiography', 'Public Archaeology'].map((cat) => (
              <button
                key={cat}
                onClick={() => onCitationFilterChange(cat)}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  citationFilter === cat
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
                }`}
              >
                {cat === 'all' ? 'All Publications' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCitations.map((cit) => (
            <div
              key={cit.id}
              onClick={() => onSelectCitation(cit)}
              className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 hover:border-indigo-500 transition-all cursor-pointer space-y-2.5 group"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-3xs font-mono font-bold border border-indigo-500/20">
                  {cit.category} • {cit.year}
                </span>
                <span className="text-xs text-zinc-400 group-hover:text-indigo-400 transition-colors flex items-center gap-1">
                  View Details <ArrowRight className="w-3 h-3" />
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

export interface MolecularCitationModalProps {
  citation: ResearchCitation | null;
  onClose: () => void;
}

export const MolecularCitationModal: React.FC<MolecularCitationModalProps> = ({
  citation,
  onClose,
}) => {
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
          aria-label="Close publication citation"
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
          Key Empirical & Historiographical Finding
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
          <span>Read Publication Source</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      )}
    </AtlasDialog>
  );
};

export default MolecularSynthesisSection;
