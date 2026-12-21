import React from 'react';
import { Award, BookOpen, ExternalLink, Scroll } from 'lucide-react';
import type { ArchivalAcademiaVariant } from './ArchivalPlateInspector';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface ArchivalAcademiaDossierTabProps {
  resolvedAcademiaVariant: ArchivalAcademiaVariant;
}

/**
 * Context-specific scholarly and curatorial dossier tab panel for the
 * ArchivalPlateInspector (Slavery Images, Castas Series, UNESCO World Heritage).
 */
export const ArchivalAcademiaDossierTab: React.FC<ArchivalAcademiaDossierTabProps> = ({
  resolvedAcademiaVariant,
}) => {
  const ed = useLocaleNamespace('editorial');
  const e = (k: string) => ed(`acad.${k}`);

  return (
          <div className="space-y-7 text-left">
            {/* VARIANT 1: SLAVERY IMAGES ARCHIVAL PLATES ('slavery-images') */}
            {resolvedAcademiaVariant === 'slavery-images' && (
              <>
                <div className="space-y-4 p-5 sm:p-6 rounded-3xl bg-white dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 shadow-xs relative overflow-hidden">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/20 dark:border-amber-400/20">
                      <Scroll className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    </div>
                    <span className="text-2xs font-mono uppercase font-bold tracking-wider text-amber-900 dark:text-amber-400">
                      {e('lead_prop_heading')}
                    </span>
                  </div>

                  <div className="border-l-3 border-amber-800/80 dark:border-amber-400/80 pl-4 py-1">
                    <h3 className="text-[clamp(0.98rem,1.35vw,1.25rem)] font-serif font-bold text-stone-900 dark:text-stone-100 leading-snug py-1">
                      {e('si_title')}
                    </h3>
                    <p className="text-[clamp(0.95rem,1.25vw,1.1rem)] font-serif font-medium leading-[1.75] text-stone-900 dark:text-stone-100 tracking-tight">
                      {e('si_lead')}
                    </p>
                  </div>

                  <p className="text-[clamp(0.875rem,1.15vw,0.985rem)] font-serif leading-[1.75] text-stone-700 dark:text-stone-300">
                    {e('si_p1')}
                  </p>

                  <p className="text-[clamp(0.875rem,1.15vw,0.985rem)] font-serif leading-[1.75] text-stone-700 dark:text-stone-300">
                    {e('si_p2')}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/20 dark:border-amber-400/20">
                      <BookOpen className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    </div>
                    <span className="text-2xs font-mono uppercase font-bold tracking-wider text-amber-900 dark:text-amber-400">
                      {e('themes_heading')}
                    </span>
                  </div>

                  <div className="p-5 rounded-2xl bg-amber-900/5 dark:bg-amber-950/25 border border-amber-900/15 dark:border-amber-500/25 space-y-2.5">
                    <h4 className="text-[clamp(0.95rem,1.25vw,1.1rem)] font-serif font-bold text-stone-900 dark:text-stone-100 leading-snug">
                      {e('si_summary_title')}
                    </h4>
                    <p className="text-[clamp(0.85rem,1.15vw,0.95rem)] font-serif text-stone-800 dark:text-stone-200 leading-[1.7]">
                      {e('si_summary_body')}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <span className="text-2xs font-mono uppercase font-bold tracking-wider text-stone-500 dark:text-stone-400">
                      {e('pillars_label')}
                    </span>

                    <div className="space-y-3">
                      {[1, 2, 3, 4].map((idx) => (
                        <div key={idx} className="p-4 rounded-2xl bg-white dark:bg-stone-900/80 border border-stone-200 dark:border-stone-800 space-y-1.5 shadow-2xs">
                          <strong className="text-[clamp(0.9rem,1.2vw,1.025rem)] font-serif font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-amber-700 dark:bg-amber-400 shrink-0" />
                            {e(`si_pillar_${idx}_title`)}
                          </strong>
                          <p className="text-[clamp(0.85rem,1.15vw,0.95rem)] font-serif text-stone-700 dark:text-stone-300 leading-[1.7] pl-4">
                            {e(`si_pillar_${idx}_body`)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-2 border-t border-stone-200 dark:border-stone-800">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/20 dark:border-amber-400/20">
                      <Award className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    </div>
                    <span className="text-2xs font-mono uppercase font-bold tracking-wider text-amber-900 dark:text-amber-400">
                      {e('si_scholars_heading')}
                    </span>
                  </div>

                  <div className="p-5 rounded-3xl bg-white dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 space-y-4 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-stone-200/80 dark:border-stone-800">
                      <div>
                        <h4 className="text-[clamp(1.05rem,1.4vw,1.25rem)] font-serif font-bold text-stone-900 dark:text-stone-100">
                          {e('si_scholar_1_name')}
                        </h4>
                        <p className="text-[clamp(0.85rem,1.1vw,0.95rem)] font-serif text-amber-900 dark:text-amber-400 font-semibold pt-0.5">
                          {e('si_scholar_1_role')}
                        </p>
                      </div>
                      <a
                        href="https://www.slaveryimages.org"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-mono font-semibold transition-all border border-stone-200 dark:border-stone-700 shrink-0 self-start sm:self-auto"
                      >
                        <span>SlaveryImages.org</span>
                        <ExternalLink className="w-3.5 h-3.5 text-amber-800 dark:text-amber-400" />
                      </a>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-stone-200/80 dark:border-stone-800">
                      <div>
                        <h4 className="text-[clamp(1.05rem,1.4vw,1.25rem)] font-serif font-bold text-stone-900 dark:text-stone-100">
                          {e('si_scholar_2_name')}
                        </h4>
                        <p className="text-[clamp(0.85rem,1.1vw,0.95rem)] font-serif text-amber-900 dark:text-amber-400 font-semibold pt-0.5">
                          {e('si_scholar_2_role')}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div>
                        <h4 className="text-[clamp(1.05rem,1.4vw,1.25rem)] font-serif font-bold text-stone-900 dark:text-stone-100">
                          {e('si_scholar_3_name')}
                        </h4>
                        <p className="text-[clamp(0.85rem,1.1vw,0.95rem)] font-serif text-amber-900 dark:text-amber-400 font-semibold pt-0.5">
                          {e('si_scholar_3_role')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* VARIANT 2: CASTAS & COLONIAL VISUAL ARCHIVE ('castas') */}
            {resolvedAcademiaVariant === 'castas' && (
              <>
                <div className="space-y-4 p-5 sm:p-6 rounded-3xl bg-white dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 shadow-xs relative overflow-hidden">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/20 dark:border-amber-400/20">
                      <Scroll className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    </div>
                    <span className="text-2xs font-mono uppercase font-bold tracking-wider text-amber-900 dark:text-amber-400">
                      {e('lead_prop_heading')}
                    </span>
                  </div>

                  <div className="border-l-3 border-amber-800/80 dark:border-amber-400/80 pl-4 py-1">
                    <h3 className="text-[clamp(0.98rem,1.35vw,1.25rem)] font-serif font-bold text-stone-900 dark:text-stone-100 leading-snug py-1">
                      {e('ca_title')}
                    </h3>
                    <p className="text-[clamp(0.95rem,1.25vw,1.1rem)] font-serif font-medium leading-[1.75] text-stone-900 dark:text-stone-100 tracking-tight">
                      {e('ca_lead')}
                    </p>
                  </div>

                  <p className="text-[clamp(0.875rem,1.15vw,0.985rem)] font-serif leading-[1.75] text-stone-700 dark:text-stone-300">
                    {e('ca_p1')}
                  </p>

                  <p className="text-[clamp(0.875rem,1.15vw,0.985rem)] font-serif leading-[1.75] text-stone-700 dark:text-stone-300">
                    {e('ca_p2')}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/20 dark:border-amber-400/20">
                      <BookOpen className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    </div>
                    <span className="text-2xs font-mono uppercase font-bold tracking-wider text-amber-900 dark:text-amber-400">
                      {e('themes_heading')}
                    </span>
                  </div>

                  <div className="p-5 rounded-2xl bg-amber-900/5 dark:bg-amber-950/25 border border-amber-900/15 dark:border-amber-500/25 space-y-2.5">
                    <h4 className="text-[clamp(0.95rem,1.25vw,1.1rem)] font-serif font-bold text-stone-900 dark:text-stone-100 leading-snug">
                      {e('ca_summary_title')}
                    </h4>
                    <p className="text-[clamp(0.85rem,1.15vw,0.95rem)] font-serif text-stone-800 dark:text-stone-200 leading-[1.7]">
                      {e('ca_summary_body')}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <span className="text-2xs font-mono uppercase font-bold tracking-wider text-stone-500 dark:text-stone-400">
                      {e('pillars_label')}
                    </span>

                    <div className="space-y-3">
                      {[1, 2, 3, 4].map((idx) => (
                        <div key={idx} className="p-4 rounded-2xl bg-white dark:bg-stone-900/80 border border-stone-200 dark:border-stone-800 space-y-1.5 shadow-2xs">
                          <strong className="text-[clamp(0.9rem,1.2vw,1.025rem)] font-serif font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-amber-700 dark:bg-amber-400 shrink-0" />
                            {e(`ca_pillar_${idx}_title`)}
                          </strong>
                          <p className="text-[clamp(0.85rem,1.15vw,0.95rem)] font-serif text-stone-700 dark:text-stone-300 leading-[1.7] pl-4">
                            {e(`ca_pillar_${idx}_body`)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-2 border-t border-stone-200 dark:border-stone-800">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/20 dark:border-amber-400/20">
                      <Award className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    </div>
                    <span className="text-2xs font-mono uppercase font-bold tracking-wider text-amber-900 dark:text-amber-400">
                      {e('ca_scholar_heading')}
                    </span>
                  </div>

                  <div className="p-5 rounded-3xl bg-white dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 space-y-4 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div>
                        <h4 className="text-[clamp(1.05rem,1.4vw,1.25rem)] font-serif font-bold text-stone-900 dark:text-stone-100">
                          Kathryn Burns, Ph.D.
                        </h4>
                        <p className="text-[clamp(0.85rem,1.1vw,0.95rem)] font-serif text-amber-900 dark:text-amber-400 font-semibold pt-0.5">
                          {e('ca_scholar_role')}
                        </p>
                      </div>

                      <a
                        href="https://history.unc.edu/person/kathryn-j-burns/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-mono font-semibold transition-all border border-stone-200 dark:border-stone-700 shrink-0 self-start sm:self-auto"
                      >
                        <span>{e('ca_faculty_btn')}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-amber-800 dark:text-amber-400" />
                      </a>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-stone-200/80 dark:border-stone-800">
                      <span className="text-2xs font-mono uppercase font-bold tracking-wider text-stone-500 dark:text-stone-400">
                        {e('ca_degrees_heading')}
                      </span>
                      <ul className="text-[clamp(0.825rem,1.1vw,0.925rem)] font-mono text-stone-700 dark:text-stone-300 space-y-1 pl-1">
                        <li>• <strong>B.A.</strong>, Princeton University (1981)</li>
                        <li>• <strong>M.A.</strong>, University of Texas at Austin (1984)</li>
                        <li>• <strong>M.A.</strong>, Harvard University (1988)</li>
                        <li>• <strong>Ph.D.</strong>, Harvard University (1993)</li>
                      </ul>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-stone-200/80 dark:border-stone-800">
                      <span className="text-2xs font-mono uppercase font-bold tracking-wider text-stone-500 dark:text-stone-400">
                        {e('ca_research_heading')}
                      </span>
                      <p className="text-[clamp(0.85rem,1.15vw,0.965rem)] font-serif text-stone-700 dark:text-stone-300 leading-[1.75]">
                        {e('ca_research_body')}
                      </p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-stone-200/80 dark:border-stone-800">
                      <span className="text-2xs font-mono uppercase font-bold tracking-wider text-stone-500 dark:text-stone-400">
                        {e('ca_pubs_heading')}
                      </span>
                      <ul className="text-[clamp(0.85rem,1.15vw,0.965rem)] font-serif text-stone-800 dark:text-stone-200 space-y-2.5 list-disc pl-5 leading-[1.65]">
                        <li>
                          <em>Into the Archive: Writing and Power in Colonial Peru</em> (Duke University Press, 2010)
                        </li>
                        <li>
                          &ldquo;Unfixing Race,&rdquo; in <em>Rereading the Black Legend: The Discourses of Religious and Racial Difference in the Renaissance Empires</em>, eds. Margaret R. Greer, Walter D. Mignolo, and Maureen Quilligan (University of Chicago, 2007), 188–202
                        </li>
                        <li>
                          <em>Colonial Habits: Convents and the Spiritual Economy of Cuzco, Peru</em> (Duke University Press, 1999)
                        </li>
                        <li>
                          &ldquo;Dentro de la ciudad letrada: La producción de la escritura pública en el Perú colonial,&rdquo; <em>Histórica</em> [Lima, Peru] 29:1 (July 2005), 43–68
                        </li>
                        <li>
                          &ldquo;Notaries, Truth, and Consequences,&rdquo; <em>American Historical Review</em> 110:2 (April 2005), 350–379
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* VARIANT 3: UNESCO WORLD HERITAGE ARCHIVE ('unesco') */}
            {resolvedAcademiaVariant === 'unesco' && (
              <>
                <div className="space-y-4 p-5 sm:p-6 rounded-3xl bg-white dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 shadow-xs relative overflow-hidden">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/20 dark:border-amber-400/20">
                      <Scroll className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    </div>
                    <span className="text-2xs font-mono uppercase font-bold tracking-wider text-amber-900 dark:text-amber-400">
                      {e('un_lead_heading')}
                    </span>
                  </div>

                  <div className="border-l-3 border-amber-800/80 dark:border-amber-400/80 pl-4 py-1">
                    <h3 className="text-[clamp(0.98rem,1.35vw,1.25rem)] font-serif font-bold text-stone-900 dark:text-stone-100 leading-snug py-1">
                      {e('un_title')}
                    </h3>
                    <p className="text-[clamp(0.95rem,1.25vw,1.1rem)] font-serif font-medium leading-[1.75] text-stone-900 dark:text-stone-100 tracking-tight">
                      {e('un_lead')}
                    </p>
                  </div>

                  <p className="text-[clamp(0.875rem,1.15vw,0.985rem)] font-serif leading-[1.75] text-stone-700 dark:text-stone-300">
                    {e('un_p1')}
                  </p>

                  <p className="text-[clamp(0.875rem,1.15vw,0.985rem)] font-serif leading-[1.75] text-stone-700 dark:text-stone-300">
                    {e('un_p2')}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/20 dark:border-amber-400/20">
                      <BookOpen className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    </div>
                    <span className="text-2xs font-mono uppercase font-bold tracking-wider text-amber-900 dark:text-amber-400">
                      {e('un_guidelines_heading')}
                    </span>
                  </div>

                  <div className="p-5 rounded-2xl bg-amber-900/5 dark:bg-amber-950/25 border border-amber-900/15 dark:border-amber-500/25 space-y-2.5">
                    <h4 className="text-[clamp(0.95rem,1.25vw,1.1rem)] font-serif font-bold text-stone-900 dark:text-stone-100 leading-snug">
                      {e('un_ouv_title')}
                    </h4>
                    <p className="text-[clamp(0.85rem,1.15vw,0.95rem)] font-serif text-stone-800 dark:text-stone-200 leading-[1.7]">
                      {e('un_ouv_body')}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <span className="text-2xs font-mono uppercase font-bold tracking-wider text-stone-500 dark:text-stone-400">
                      {e('un_pillars_label')}
                    </span>

                    <div className="space-y-3">
                      {[1, 2, 3, 4].map((idx) => (
                        <div key={idx} className="p-4 rounded-2xl bg-white dark:bg-stone-900/80 border border-stone-200 dark:border-stone-800 space-y-1.5 shadow-2xs">
                          <strong className="text-[clamp(0.9rem,1.2vw,1.025rem)] font-serif font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-amber-700 dark:bg-amber-400 shrink-0" />
                            {e(`un_pillar_${idx}_title`)}
                          </strong>
                          <p className="text-[clamp(0.85rem,1.15vw,0.95rem)] font-serif text-stone-700 dark:text-stone-300 leading-[1.7] pl-4">
                            {e(`un_pillar_${idx}_body`)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-2 border-t border-stone-200 dark:border-stone-800">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/20 dark:border-amber-400/20">
                      <Award className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    </div>
                    <span className="text-2xs font-mono uppercase font-bold tracking-wider text-amber-900 dark:text-amber-400">
                      {e('un_bodies_heading')}
                    </span>
                  </div>

                  <div className="p-5 rounded-3xl bg-white dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 space-y-4 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-stone-200/80 dark:border-stone-800">
                      <div>
                        <h4 className="text-[clamp(1.05rem,1.4vw,1.25rem)] font-serif font-bold text-stone-900 dark:text-stone-100">
                          {e('un_whc_title')}
                        </h4>
                        <p className="text-[clamp(0.85rem,1.1vw,0.95rem)] font-serif text-amber-900 dark:text-amber-400 font-semibold pt-0.5">
                          {e('un_whc_sub')}
                        </p>
                      </div>
                      <a
                        href="https://whc.unesco.org/en/list/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-mono font-semibold transition-all border border-stone-200 dark:border-stone-700 shrink-0 self-start sm:self-auto"
                      >
                        <span>{e('un_whc_portal')}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-amber-800 dark:text-amber-400" />
                      </a>
                    </div>

                    <div className="space-y-3 text-[clamp(0.85rem,1.15vw,0.95rem)] font-serif text-stone-700 dark:text-stone-300 leading-[1.7]">
                      <div>
                        <strong className="text-stone-900 dark:text-stone-100 font-bold block">
                          {e('un_icomos_title')}
                        </strong>
                        <span>{e('un_icomos_body')}</span>
                      </div>
                      <div className="pt-2 border-t border-stone-200/60 dark:border-stone-800/60">
                        <strong className="text-stone-900 dark:text-stone-100 font-bold block">
                          {e('un_iucn_title')}
                        </strong>
                        <span>{e('un_iucn_body')}</span>
                      </div>
                      <div className="pt-2 border-t border-stone-200/60 dark:border-stone-800/60">
                        <strong className="text-stone-900 dark:text-stone-100 font-bold block">
                          {e('un_awhf_title')}
                        </strong>
                        <span>{e('un_awhf_body')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
  );
};

export default ArchivalAcademiaDossierTab;
