import React from 'react';
import { Award, BookOpen, ExternalLink, Scroll } from 'lucide-react';
import type { ArchivalAcademiaVariant } from './ArchivalPlateInspector';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface ArchivalAcademiaDossierTabProps {
  resolvedAcademiaVariant: ArchivalAcademiaVariant;
}

const A_ICO_BOX = 'p-1 rounded-lg bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/20 dark:border-amber-400/20';
const A_EYEBROW = 'text-2xs font-mono uppercase font-bold tracking-wider text-amber-900 dark:text-amber-400';
const A_EXT_BTN = 'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-mono font-semibold transition-all border border-stone-200 dark:border-stone-700 shrink-0 self-start sm:self-auto';
const A_BODY_LG = 'text-[clamp(0.875rem,1.15vw,0.985rem)] font-serif leading-[1.75] text-stone-700 dark:text-stone-300';
const A_SUB_LBL = 'text-2xs font-mono uppercase font-bold tracking-wider text-stone-500 dark:text-stone-400';
const A_ROLE = 'text-[clamp(0.85rem,1.1vw,0.95rem)] font-serif text-amber-900 dark:text-amber-400 font-semibold pt-0.5';
const A_SCHOLAR_H4 = 'text-[clamp(1.05rem,1.4vw,1.25rem)] font-serif font-bold text-stone-900 dark:text-stone-100';
const A_LEAD_CARD = 'space-y-4 p-5 sm:p-6 rounded-3xl bg-white dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 shadow-xs relative overflow-hidden';
const A_LEAD_P = 'text-[clamp(0.95rem,1.25vw,1.1rem)] font-serif font-medium leading-[1.75] text-stone-900 dark:text-stone-100 tracking-tight';
const A_SCHOLAR_HDR = 'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-stone-200/80 dark:border-stone-800';
const A_THEME_BOX = 'p-5 rounded-2xl bg-amber-900/5 dark:bg-amber-950/25 border border-amber-900/15 dark:border-amber-500/25 space-y-2.5';
const A_PILLAR_T = 'text-[clamp(0.9rem,1.2vw,1.025rem)] font-serif font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2';
const A_PILLAR_CARD = 'p-4 rounded-2xl bg-white dark:bg-stone-900/80 border border-stone-200 dark:border-stone-800 space-y-1.5 shadow-2xs';
const A_SCHOLAR_CARD = 'p-5 rounded-3xl bg-white dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 space-y-4 shadow-xs';
const A_LEAD_H3 = 'text-[clamp(0.98rem,1.35vw,1.25rem)] font-serif font-bold text-stone-900 dark:text-stone-100 leading-snug py-1';
const A_SUM_H4 = 'text-[clamp(0.95rem,1.25vw,1.1rem)] font-serif font-bold text-stone-900 dark:text-stone-100 leading-snug';
const A_PILLAR_P = 'text-[clamp(0.85rem,1.15vw,0.95rem)] font-serif text-stone-700 dark:text-stone-300 leading-[1.7] pl-4';
const A_SUM_P = 'text-[clamp(0.85rem,1.15vw,0.95rem)] font-serif text-stone-800 dark:text-stone-200 leading-[1.7]';
const A_QUOTE_BAR = 'border-l-3 border-amber-800/80 dark:border-amber-400/80 pl-4 py-1';
const A_SECTION_TOP = 'space-y-4 pt-2 border-t border-stone-200 dark:border-stone-800';
const A_DOT = 'w-2 h-2 rounded-full bg-amber-700 dark:bg-amber-400 shrink-0';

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
                <div className={A_LEAD_CARD}>
                  <div className="flex items-center gap-2">
                    <div className={A_ICO_BOX}>
                      <Scroll className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    </div>
                    <span className={A_EYEBROW}>
                      {e('lead_prop_heading')}
                    </span>
                  </div>

                  <div className={A_QUOTE_BAR}>
                    <h3 className={A_LEAD_H3}>
                      {e('si_title')}
                    </h3>
                    <p className={A_LEAD_P}>
                      {e('si_lead')}
                    </p>
                  </div>

                  <p className={A_BODY_LG}>
                    {e('si_p1')}
                  </p>

                  <p className={A_BODY_LG}>
                    {e('si_p2')}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className={A_ICO_BOX}>
                      <BookOpen className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    </div>
                    <span className={A_EYEBROW}>
                      {e('themes_heading')}
                    </span>
                  </div>

                  <div className={A_THEME_BOX}>
                    <h4 className={A_SUM_H4}>
                      {e('si_summary_title')}
                    </h4>
                    <p className={A_SUM_P}>
                      {e('si_summary_body')}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <span className={A_SUB_LBL}>
                      {e('pillars_label')}
                    </span>

                    <div className="space-y-3">
                      {[1, 2, 3, 4].map((idx) => (
                        <div key={idx} className={A_PILLAR_CARD}>
                          <strong className={A_PILLAR_T}>
                            <span className={A_DOT} />
                            {e(`si_pillar_${idx}_title`)}
                          </strong>
                          <p className={A_PILLAR_P}>
                            {e(`si_pillar_${idx}_body`)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className={A_SECTION_TOP}>
                  <div className="flex items-center gap-2">
                    <div className={A_ICO_BOX}>
                      <Award className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    </div>
                    <span className={A_EYEBROW}>
                      {e('si_scholars_heading')}
                    </span>
                  </div>

                  <div className={A_SCHOLAR_CARD}>
                    <div className={A_SCHOLAR_HDR}>
                      <div>
                        <h4 className={A_SCHOLAR_H4}>
                          {e('si_scholar_1_name')}
                        </h4>
                        <p className={A_ROLE}>
                          {e('si_scholar_1_role')}
                        </p>
                      </div>
                      <a
                        href="https://www.slaveryimages.org"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={A_EXT_BTN}
                      >
                        <span>SlaveryImages.org</span>
                        <ExternalLink className="w-3.5 h-3.5 text-amber-800 dark:text-amber-400" />
                      </a>
                    </div>

                    <div className={A_SCHOLAR_HDR}>
                      <div>
                        <h4 className={A_SCHOLAR_H4}>
                          {e('si_scholar_2_name')}
                        </h4>
                        <p className={A_ROLE}>
                          {e('si_scholar_2_role')}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div>
                        <h4 className={A_SCHOLAR_H4}>
                          {e('si_scholar_3_name')}
                        </h4>
                        <p className={A_ROLE}>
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
                <div className={A_LEAD_CARD}>
                  <div className="flex items-center gap-2">
                    <div className={A_ICO_BOX}>
                      <Scroll className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    </div>
                    <span className={A_EYEBROW}>
                      {e('lead_prop_heading')}
                    </span>
                  </div>

                  <div className={A_QUOTE_BAR}>
                    <h3 className={A_LEAD_H3}>
                      {e('ca_title')}
                    </h3>
                    <p className={A_LEAD_P}>
                      {e('ca_lead')}
                    </p>
                  </div>

                  <p className={A_BODY_LG}>
                    {e('ca_p1')}
                  </p>

                  <p className={A_BODY_LG}>
                    {e('ca_p2')}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className={A_ICO_BOX}>
                      <BookOpen className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    </div>
                    <span className={A_EYEBROW}>
                      {e('themes_heading')}
                    </span>
                  </div>

                  <div className={A_THEME_BOX}>
                    <h4 className={A_SUM_H4}>
                      {e('ca_summary_title')}
                    </h4>
                    <p className={A_SUM_P}>
                      {e('ca_summary_body')}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <span className={A_SUB_LBL}>
                      {e('pillars_label')}
                    </span>

                    <div className="space-y-3">
                      {[1, 2, 3, 4].map((idx) => (
                        <div key={idx} className={A_PILLAR_CARD}>
                          <strong className={A_PILLAR_T}>
                            <span className={A_DOT} />
                            {e(`ca_pillar_${idx}_title`)}
                          </strong>
                          <p className={A_PILLAR_P}>
                            {e(`ca_pillar_${idx}_body`)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className={A_SECTION_TOP}>
                  <div className="flex items-center gap-2">
                    <div className={A_ICO_BOX}>
                      <Award className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    </div>
                    <span className={A_EYEBROW}>
                      {e('ca_scholar_heading')}
                    </span>
                  </div>

                  <div className={A_SCHOLAR_CARD}>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div>
                        <h4 className={A_SCHOLAR_H4}>
                          Kathryn Burns, Ph.D.
                        </h4>
                        <p className={A_ROLE}>
                          {e('ca_scholar_role')}
                        </p>
                      </div>

                      <a
                        href="https://history.unc.edu/person/kathryn-j-burns/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={A_EXT_BTN}
                      >
                        <span>{e('ca_faculty_btn')}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-amber-800 dark:text-amber-400" />
                      </a>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-stone-200/80 dark:border-stone-800">
                      <span className={A_SUB_LBL}>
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
                      <span className={A_SUB_LBL}>
                        {e('ca_research_heading')}
                      </span>
                      <p className="text-[clamp(0.85rem,1.15vw,0.965rem)] font-serif text-stone-700 dark:text-stone-300 leading-[1.75]">
                        {e('ca_research_body')}
                      </p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-stone-200/80 dark:border-stone-800">
                      <span className={A_SUB_LBL}>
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
                <div className={A_LEAD_CARD}>
                  <div className="flex items-center gap-2">
                    <div className={A_ICO_BOX}>
                      <Scroll className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    </div>
                    <span className={A_EYEBROW}>
                      {e('un_lead_heading')}
                    </span>
                  </div>

                  <div className={A_QUOTE_BAR}>
                    <h3 className={A_LEAD_H3}>
                      {e('un_title')}
                    </h3>
                    <p className={A_LEAD_P}>
                      {e('un_lead')}
                    </p>
                  </div>

                  <p className={A_BODY_LG}>
                    {e('un_p1')}
                  </p>

                  <p className={A_BODY_LG}>
                    {e('un_p2')}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className={A_ICO_BOX}>
                      <BookOpen className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    </div>
                    <span className={A_EYEBROW}>
                      {e('un_guidelines_heading')}
                    </span>
                  </div>

                  <div className={A_THEME_BOX}>
                    <h4 className={A_SUM_H4}>
                      {e('un_ouv_title')}
                    </h4>
                    <p className={A_SUM_P}>
                      {e('un_ouv_body')}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <span className={A_SUB_LBL}>
                      {e('un_pillars_label')}
                    </span>

                    <div className="space-y-3">
                      {[1, 2, 3, 4].map((idx) => (
                        <div key={idx} className={A_PILLAR_CARD}>
                          <strong className={A_PILLAR_T}>
                            <span className={A_DOT} />
                            {e(`un_pillar_${idx}_title`)}
                          </strong>
                          <p className={A_PILLAR_P}>
                            {e(`un_pillar_${idx}_body`)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className={A_SECTION_TOP}>
                  <div className="flex items-center gap-2">
                    <div className={A_ICO_BOX}>
                      <Award className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                    </div>
                    <span className={A_EYEBROW}>
                      {e('un_bodies_heading')}
                    </span>
                  </div>

                  <div className={A_SCHOLAR_CARD}>
                    <div className={A_SCHOLAR_HDR}>
                      <div>
                        <h4 className={A_SCHOLAR_H4}>
                          {e('un_whc_title')}
                        </h4>
                        <p className={A_ROLE}>
                          {e('un_whc_sub')}
                        </p>
                      </div>
                      <a
                        href="https://whc.unesco.org/en/list/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={A_EXT_BTN}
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
