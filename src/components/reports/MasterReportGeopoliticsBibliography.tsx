import React, { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { CONTEMPORARY_GEOPOLITICAL_PARADIGMS } from '../../data/africanDevelopmentMasterData';
import { useLocaleNamespace } from '../../i18n/LanguageContext';
import { resolveLazyAssetUrl } from '../../utils/lazyDataLoader';
import { fetchWithTimeout } from '../../utils/apiClient';

interface BibliographyEntry {
  authors: string;
  year: string;
  title: string;
  journal: string;
  url: string;
}

const bibliographyUrl = resolveLazyAssetUrl(
  () => new URL('../../data/masterReportBibliography.json', import.meta.url).href
);

export const MasterReportGeopoliticsBibliography: React.FC = () => {
  const r = useLocaleNamespace('reports');
  const [bibliography, setBibliography] = useState<BibliographyEntry[]>([]);

  useEffect(() => {
    let active = true;
    void fetchWithTimeout(bibliographyUrl, { timeoutMs: 8000 })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setBibliography(data as BibliographyEntry[]);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {/* ========================================================= */}
      {/* CHAPTER 6: CONTEMPORARY GEOPOLITICAL SHIFTS (2025–2026) */}
      {/* ========================================================= */}
      <section id="sec-contemporary_geopolitics" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-8">
        <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
          <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-sage block">
            {r('master.ch6.eyebrow')}
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
            {r('master.ch6.title')}
          </h2>
          <p className="editorial-reading-lane !mx-0 density-prose font-sans font-light text-sm sm:text-base report-prose leading-relaxed pt-1">
            {r('master.ch6.lead')}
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
                <strong>{r('master.ch6.lead_actors')}</strong> {accord.leadActors}
              </p>
              <ul className="density-prose list-disc list-inside text-xs sm:text-sm report-prose space-y-1 font-light pl-1.5">
                {accord.coreDemandsOrMechanisms.map((demand, dIdx) => (
                  <li key={dIdx}>{demand}</li>
                ))}
              </ul>
              <div className="p-3 rounded-lg report-metric-card text-2xs sm:text-xs text-report-muted dark:text-report-muted-dark italic ml-1.5">
                <strong>{r('master.ch6.counter_pos')}</strong> {accord.systemicConflictOrObstacle}
              </div>
            </div>
          ))}
        </div>

        {/* Highlight on UN General Assembly Resolution (Key Finding Pale Sage) */}
        <div className="density-card report-kpi-sage p-6 sm:p-8 rounded-2xl space-y-3.5 shadow-2xs relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full report-bar-sage" />
          <div className="pl-1.5">
            <span className="text-xs font-mono font-semibold report-tone-sage uppercase tracking-wider block">
              {r('master.ch6.un_eyebrow')}
            </span>
            <h3 className="font-serif text-lg sm:text-xl font-semibold text-report-ink dark:text-report-ink-dark mt-1">
              {r('master.ch6.un_title')}
            </h3>
            <p className="editorial-reading-lane !mx-0 density-prose text-xs sm:text-sm report-prose leading-relaxed font-light mt-2">
              {r('master.ch6.un_pre')} <strong>{r('master.ch6.un_bold')}</strong> {r('master.ch6.un_post')}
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
            {r('master.ch7.eyebrow')}
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
            {r('master.ch7.title')}
          </h2>
          <p className="font-sans font-light text-sm sm:text-base report-prose leading-relaxed pt-1">
            {r('master.ch7.lead')}
          </p>
        </div>

        <div className="space-y-3.5">
          {bibliography.map((item, idx) => (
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
                  <span>{r('master.ch7.orig_pub')}</span>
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
