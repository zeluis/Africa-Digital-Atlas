import React from 'react';
import { AlertCircle, ExternalLink } from 'lucide-react';
import {
  STRUCTURAL_UNDERDEVELOPMENT_DATA,
  NY_AFRICAN_BURIAL_GROUND,
  PUBLIC_ARCHAEOLOGY_AND_MYTHS,
  type ResearchCitation,
} from '../../data/molecularLegaciesData';
import { resolveDoi, SAFE_EXTERNAL_LINK_PROPS } from '../../data/externalLinksRegistry';

export interface MolecularLegaciesLateChaptersProps {
  citationFilter: string;
  setCitationFilter: (filter: string) => void;
  filteredCitations: ResearchCitation[];
  tOr: (key: string, fallback: string) => string;
}

const CITATION_FILTERS: { id: string; key: string; label: string }[] = [
  { id: 'all', key: 'molecular.filter.all', label: 'all' },
  { id: 'Genomics', key: 'molecular.filter.genomics', label: 'Genomics' },
  { id: 'Bioarchaeology', key: 'molecular.filter.bioarchaeology', label: 'Bioarchaeology' },
  { id: 'Historiography', key: 'molecular.filter.historiography', label: 'Historiography' },
  { id: 'Public Archaeology', key: 'molecular.filter.public_archaeology', label: 'Public Archaeology' },
];

export const MolecularLegaciesLateChapters: React.FC<MolecularLegaciesLateChaptersProps> = ({
  citationFilter,
  setCitationFilter,
  filteredCitations,
  tOr,
}) => (
  <>
    {/* SECTION 5: STRUCTURAL UNDERDEVELOPMENT & CAPITAL */}
    <section id="sec-underdevelopment" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-8">
      <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
        <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-amber block">
          {tOr('molecular.sec5.eyebrow', '05 // Structural Underdevelopment & Capital Accumulation')}
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
          {tOr('molecular.sec5.title', 'The Williams Thesis & the Econometrics of Underdevelopment')}
        </h2>
      </div>

      <div className="editorial-reading-lane !mx-0 density-prose space-y-5 report-prose leading-[1.85] font-sans font-light">
        <p>
          In 1944, Eric Williams published <em>Capitalism and Slavery</em>, proposing what is now recognized as the seminal macroeconomic thesis of Atlantic history: triangular slave trade profits provided the primary capital accumulation necessary to finance Britain’s Industrial Revolution.
        </p>
        <p>
          Modern econometric studies by Nathan Nunn (2008) and Acemoglu, Johnson &amp; Robinson (2001) provide rigorous quantitative backing for Williams’ thesis, proving that the African regions with the highest slave extraction rates exhibit the lowest GDP per capita, lowest school enrollment, and highest institutional fragility in the 21st century.
        </p>
      </div>

      {/* Economic Data Cards */}
      <div className="density-grid grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="density-card report-paper-card p-6 rounded-2xl space-y-2.5 shadow-2xs relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full report-bar-terra" />
          <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark block pl-1.5">Demographic Drain</span>
          <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark leading-relaxed font-light pl-1.5">
            {STRUCTURAL_UNDERDEVELOPMENT_DATA.africanDemographicDrain.totalExtracted}
          </p>
          <div className="text-2xs font-mono report-tone-terra font-semibold pl-1.5">
            {STRUCTURAL_UNDERDEVELOPMENT_DATA.africanDemographicDrain.ageDemographics}
          </div>
        </div>

        <div className="density-card report-paper-card p-6 rounded-2xl space-y-2.5 shadow-2xs relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full report-bar-amber" />
          <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark block pl-1.5">Plantation Demographics</span>
          <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark leading-relaxed font-light pl-1.5">
            {STRUCTURAL_UNDERDEVELOPMENT_DATA.plantationDemographicSink.mortalityAttrition}
          </p>
          <div className="text-2xs font-mono report-tone-amber font-semibold pl-1.5">
            {STRUCTURAL_UNDERDEVELOPMENT_DATA.plantationDemographicSink.regimeComparison}
          </div>
        </div>

        <div className="density-card report-paper-card p-6 rounded-2xl space-y-2.5 shadow-2xs relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full report-bar-slate" />
          <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark block pl-1.5">Capital Accumulation</span>
          <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark leading-relaxed font-light pl-1.5">
            {STRUCTURAL_UNDERDEVELOPMENT_DATA.globalCapitalAccumulation.financialInstitutions}
          </p>
          <div className="text-2xs font-mono report-tone-slate font-semibold pl-1.5">
            {STRUCTURAL_UNDERDEVELOPMENT_DATA.globalCapitalAccumulation.industrialRevolution}
          </div>
        </div>
      </div>
    </section>

    {/* SECTION 6: BIOARCHAEOLOGY & AFRICAN BURIAL GROUND */}
    <section id="sec-bioarchaeology" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-8">
      <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
        <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-amber block">
          {tOr('molecular.sec6.eyebrow', '06 // The Skeletal Counter-Archive')}
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
          {tOr('molecular.sec6.title', 'Skeletal Bioarchaeology of the New York African Burial Ground')}
        </h2>
      </div>

      <div className="editorial-reading-lane !mx-0 density-prose space-y-5 report-prose leading-[1.85] font-sans font-light">
        <p>
          Excavated in lower Manhattan between 1991 and 1992 under the scientific direction of Dr. Michael L. Blakey (Howard University), the <strong>{NY_AFRICAN_BURIAL_GROUND.siteName}</strong> represents the most significant bioarchaeological discovery of the African diaspora in North America.
        </p>
        <p>
          Containing over {NY_AFRICAN_BURIAL_GROUND.individualsAnalyzed} analyzed burials, the skeletal remains provided osteological proof of brutal biomechanical strain, extreme juvenile mortality, and deeply preserved West African cosmological rituals.
        </p>
      </div>

      {/* Pathology Table */}
      <div className="density-card report-paper-card p-6 sm:p-8 rounded-2xl space-y-4 shadow-2xs relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1.5 h-full report-bar-amber" />
        <span className="text-xs font-mono font-semibold report-tone-amber uppercase tracking-wider block pl-1.5">
          Skeletal Evidence &amp; Cultural Persistence (NYABG)
        </span>
        <div className="density-grid grid grid-cols-1 sm:grid-cols-2 gap-3.5 pl-1.5">
          <div className="density-card-sm report-metric-card p-5 rounded-xl space-y-1.5 shadow-2xs">
            <span className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark block">Trauma &amp; Physical Labor</span>
            <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark leading-relaxed font-light">
              {NY_AFRICAN_BURIAL_GROUND.skeletalEvidence.traumaAndLabor}
            </p>
          </div>

          <div className="density-card-sm report-metric-card p-5 rounded-xl space-y-1.5 shadow-2xs">
            <span className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark block">Childhood &amp; Nutritional Stress</span>
            <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark leading-relaxed font-light">
              {NY_AFRICAN_BURIAL_GROUND.skeletalEvidence.nutritionalStress} — {NY_AFRICAN_BURIAL_GROUND.skeletalEvidence.childhoodMortality}
            </p>
          </div>

          <div className="density-card-sm report-metric-card p-5 rounded-xl space-y-1.5 shadow-2xs">
            <span className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark block">Ritual Dental Modifications</span>
            <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark leading-relaxed font-light">
              {NY_AFRICAN_BURIAL_GROUND.culturalPersistence.ritualDentalModifications}
            </p>
          </div>

          <div className="density-card-sm report-metric-card p-5 rounded-xl space-y-1.5 shadow-2xs">
            <span className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark block">Grave Goods &amp; Sankofa Cosmograms</span>
            <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark leading-relaxed font-light">
              {NY_AFRICAN_BURIAL_GROUND.culturalPersistence.graveGoodsAndBeads}
            </p>
          </div>
        </div>
      </div>
    </section>

    {/* SECTION 7: DECOLONIZING HERITAGE & MYTHS */}
    <section id="sec-decolonizing" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-8">
      <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
        <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-sage block">
          {tOr('molecular.sec7.eyebrow', '07 // Decolonizing Heritage & Public Archaeology')}
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
          {tOr('molecular.sec7.title', 'Direct-to-Consumer Genomics, Community Sovereignty & Dismantling Myths')}
        </h2>
      </div>

      <div className="editorial-reading-lane !mx-0 density-prose space-y-5 report-prose leading-[1.85] font-sans font-light">
        <p>
          As consumer genetic ancestry testing ({PUBLIC_ARCHAEOLOGY_AND_MYTHS.consumerGenomicsLandscape.platforms.join(', ')}) proliferates across millions of descendants of enslaved Africans, population geneticists and bioethicists emphasize the necessity of scientific nuance: genetic percentages do not equate to ethnic or cultural identity.
        </p>
      </div>

      {/* Public Myths Deconstruction */}
      <div className="density-card report-paper-card p-6 sm:p-7 rounded-2xl space-y-3 shadow-2xs relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1.5 h-full report-bar-amber" />
        <div className="flex items-start gap-2.5 pl-1.5">
          <AlertCircle className="w-4 h-4 report-tone-amber shrink-0 mt-0.5" />
          <div>
            <strong className="text-xs font-mono uppercase report-subtle">Popular Misconception Analysis:</strong>
            <h3 className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark mt-0.5">{PUBLIC_ARCHAEOLOGY_AND_MYTHS.theNativeAmericanMythAnalysis.phenomenon}</h3>
          </div>
        </div>
        <div className="pl-7 space-y-2 text-xs sm:text-sm report-prose font-light leading-relaxed">
          <p>{PUBLIC_ARCHAEOLOGY_AND_MYTHS.theNativeAmericanMythAnalysis.historicalPsychologicalFunction}</p>
        </div>
      </div>
    </section>

    {/* SECTION 8: BIBLIOGRAPHY */}
    <section id="sec-bibliography" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-20">
      <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
        <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] text-report-muted dark:text-report-muted-dark block">
          {tOr('molecular.sec8.eyebrow', '08 // Peer-Reviewed Bibliography')}
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
          {tOr('molecular.sec8.title', 'Academic Citations, DOIs & Primary Data Archives')}
        </h2>
      </div>

      {/* Citation Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto scroll-shadow-x pb-2 no-scrollbar">
        {CITATION_FILTERS.map((filter) => (
          <button
            key={filter.id}
            onClick={() => setCitationFilter(filter.id)}
            className={`px-3.5 py-1.5 min-h-[38px] rounded-xl text-xs font-medium uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              citationFilter.toLowerCase() === filter.id.toLowerCase()
                ? 'report-toc-btn-active shadow-2xs font-semibold'
                : 'report-inner-card text-report-muted dark:text-report-muted-dark hover:text-report-ink dark:hover:text-report-ink-dark'
            }`}
          >
            {tOr(filter.key, filter.label)}
          </button>
        ))}
      </div>

      {/* Citations List */}
      <div className="space-y-3.5">
        {filteredCitations.map((cite) => (
          <div key={cite.id} className="density-card-sm cv-auto report-paper-card p-5 sm:p-6 rounded-2xl space-y-2 shadow-2xs">
            <div className="flex items-start justify-between gap-3">
              <span className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark">{cite.title}</span>
              <span className="text-xs font-mono report-tone-sage shrink-0 font-semibold tabular-nums">
                {cite.year}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark font-light">
              {cite.authors} — <em>{cite.journal}</em>
            </p>
            {cite.doiOrUrl && (
              <a
                href={resolveDoi(cite.doiOrUrl)}
                {...SAFE_EXTERNAL_LINK_PROPS}
                className="text-2xs font-mono text-report-ink dark:text-report-ink-dark hover:underline inline-flex items-center gap-1.5 mt-1 font-medium"
              >
                <span>DOI / Reference URL</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  </>
);
