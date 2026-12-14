import React from 'react';
import { ExternalLink } from 'lucide-react';
import { CONTEMPORARY_GEOPOLITICAL_PARADIGMS } from '../../data/africanDevelopmentMasterData';

const MASTER_REPORT_BIBLIOGRAPHY = [
  {
    authors: 'Acemoglu, Daron, Simon Johnson, and James A. Robinson',
    year: '2001',
    title: 'The Colonial Origins of Comparative Development: An Empirical Investigation',
    journal: 'American Economic Review, Vol. 91, No. 5, pp. 1369–1401',
    url: 'https://economicstrategy.org/wp-content/uploads/2013/11/Acemogluetal2001.pdf',
  },
  {
    authors: 'Ashraf, Quamrul, and Oded Galor',
    year: '2013',
    title: 'The "Out of Africa" Hypothesis, Human Genetic Diversity, and Comparative Economic Development',
    journal: 'American Economic Review, Vol. 103, No. 1, pp. 1–46',
    url: 'https://www.aeaweb.org/articles?id=10.1257/aer.103.1.1',
  },
  {
    authors: 'Bates, Robert H.',
    year: '1981',
    title: 'Markets and States in Tropical Africa: The Political Basis of Agricultural Policies',
    journal: 'University of California Press, Berkeley and Los Angeles',
    url: 'https://mpra.ub.uni-muenchen.de/86293/1/MPRA_paper_86293.pdf',
  },
  {
    authors: 'Henn, Soeren J., and James A. Robinson',
    year: '2024',
    title: 'Africa as a Success Story: Political Organization in Pre-Colonial Africa',
    journal: 'University of Chicago Working Paper',
    url: 'https://guardian.ng/news/nobel-laureate-robinsons-new-research-reframes-africas-pre-colonial-states-as-not-failed/',
  },
  {
    authors: 'Michalopoulos, Stelios, and Elias Papaioannou',
    year: '2016',
    title: 'The Long-Run Effects of the Scramble for Africa',
    journal: 'American Economic Review, Vol. 106, No. 7, pp. 1802–1848',
    url: 'https://www.aeaweb.org/articles?id=10.1257/aer.20131311',
  },
  {
    authors: 'Nunn, Nathan',
    year: '2008',
    title: 'The Long-Term Effects of Africa’s Slave Trades',
    journal: 'Quarterly Journal of Economics, Vol. 123, No. 1, pp. 139–176',
    url: 'https://scholar.harvard.edu/nunn/publications/long-term-effects-africas-slave-trades',
  },
  {
    authors: 'Nunn, Nathan, and Leonard Wantchekon',
    year: '2011',
    title: 'The Slave Trade and the Origins of Mistrust in Africa',
    journal: 'American Economic Review, Vol. 101, No. 7, pp. 3221–3252',
    url: 'https://scholar.harvard.edu/nunn/publications/slave-trade-and-origins-mistrust-africa',
  },
  {
    authors: 'Tadei, Federico',
    year: '2020',
    title: 'Measuring Extractive Institutions: Colonial Trade and Price Gaps in French Africa',
    journal: 'European Review of Economic History, Vol. 24, No. 1, pp. 1–32',
    url: 'https://academic.oup.com/ereh/article/24/1/1/5365576',
  },
] as const;

export const MasterReportGeopoliticsBibliography: React.FC = () => {
  return (
    <>
      {/* ========================================================= */}
      {/* CHAPTER 6: CONTEMPORARY GEOPOLITICAL SHIFTS (2025–2026) */}
      {/* ========================================================= */}
      <section id="sec-contemporary_geopolitics" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-8">
        <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
          <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-sage block">
            Chapter 06 // Contemporary Geopolitical Frontier (2025–2026)
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
            From Aid Dependency to Rule-Making Power
          </h2>
          <p className="editorial-reading-lane !mx-0 density-prose font-sans font-light text-sm sm:text-base report-prose leading-relaxed pt-1">
            The UN General Assembly Resolution of March 25, 2026, the AU-CARICOM Joint 19-Point Accra Plan, Bridgetown 3.0, and the new multilateral order.
          </p>
        </div>

        {/* Contemporary Accords List */}
        <div className="space-y-4">
          {CONTEMPORARY_GEOPOLITICAL_PARADIGMS.map((accord, idx) => (
            <div key={idx} className="density-card cv-auto report-paper-card p-6 sm:p-7 rounded-2xl space-y-3.5 shadow-2xs relative overflow-hidden">
              <div className="absolute top-0 start-0 w-1.5 h-full report-bar-sage" />
              <div className="flex flex-wrap items-center justify-between gap-2 ps-1.5">
                <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark">
                  {accord.initiative}
                </span>
                <span className="text-xs font-mono report-tone-sage font-semibold tabular-nums">
                  {accord.milestoneDate}
                </span>
              </div>
              <p className="text-xs sm:text-sm report-prose pl-1.5">
                <strong>Lead Actors:</strong> {accord.leadActors}
              </p>
              <ul className="density-prose list-disc list-inside text-xs sm:text-sm report-prose space-y-1 font-light pl-1.5">
                {accord.coreDemandsOrMechanisms.map((demand, dIdx) => (
                  <li key={dIdx}>{demand}</li>
                ))}
              </ul>
              <div className="p-3 rounded-lg report-metric-card text-2xs sm:text-xs text-report-muted dark:text-report-muted-dark italic ml-1.5">
                <strong>Systemic Counter-Position:</strong> {accord.systemicConflictOrObstacle}
              </div>
            </div>
          ))}
        </div>

        {/* Highlight on UN General Assembly Resolution (Key Finding Pale Sage) */}
        <div className="density-card report-kpi-sage p-6 sm:p-8 rounded-2xl space-y-3.5 shadow-2xs relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full report-bar-sage" />
          <div className="pl-1.5">
            <span className="text-xs font-mono font-semibold report-tone-sage uppercase tracking-wider block">
              UN General Assembly Resolution // March 25, 2026
            </span>
            <h3 className="font-serif text-lg sm:text-xl font-semibold text-report-ink dark:text-report-ink-dark mt-1">
              Declaration of Transatlantic Slavery as the "Gravest Crime Against Humanity"
            </h3>
            <p className="editorial-reading-lane !mx-0 density-prose text-xs sm:text-sm report-prose leading-relaxed font-light mt-2">
              Adopted by a <strong>123-3 vote</strong> (Ghana/AU and CARICOM leading), this historic resolution establishes the permanent legal foundation for multilateral restorative justice and reparatory development frameworks.
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* CHAPTER 7: BIBLIOGRAPHY & PRIMARY DATA ARCHIVES */}
      {/* ========================================================= */}
      <section id="sec-bibliography_sources" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-20">
        <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
          <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] text-report-muted dark:text-report-muted-dark block">
            Chapter 07 // Peer-Reviewed Bibliography & Primary Archives
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
            Academic Citations, DOIs & Working Papers
          </h2>
          <p className="font-sans font-light text-sm sm:text-base report-prose leading-relaxed pt-1">
            Full references to foundational papers in the American Economic Review, Quarterly Journal of Economics, and European Review of Economic History.
          </p>
        </div>

        <div className="space-y-3.5">
          {MASTER_REPORT_BIBLIOGRAPHY.map((item, idx) => (
            <div key={idx} className="cv-auto report-paper-card p-5 sm:p-6 rounded-2xl space-y-2 shadow-2xs">
              <div className="flex items-start justify-between gap-3">
                <span className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark">
                  {item.title}
                </span>
                <span className="text-xs font-mono report-tone-amber shrink-0 font-semibold tabular-nums">
                  {item.year}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark font-light">
                {item.authors} — <em>{item.journal}</em>
              </p>
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-2xs font-mono text-report-ink dark:text-report-ink-dark hover:underline inline-flex items-center gap-1.5 mt-1.5 font-medium"
                >
                  <span>Original Publication</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    </>
  );
};

export default MasterReportGeopoliticsBibliography;
