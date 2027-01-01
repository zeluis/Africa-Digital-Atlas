import React from 'react';
import {
  TrendingDown,
  Flame,
  Award,
  Skull,
  HeartHandshake,
} from 'lucide-react';
import {
  STRUCTURAL_UNDERDEVELOPMENT_DATA,
  NY_AFRICAN_BURIAL_GROUND,
} from '../../data/molecularLegaciesData';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

const ML_CARD = 'p-6 md:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6';
const ML_HDR = 'flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4';
const ML_H2 = 'text-xl md:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100';
const ML_PANEL = 'p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3';

export const MolecularUnderdevelopmentSection: React.FC = () => {
  const r = useLocaleNamespace('reports');
  return (
    <div className="space-y-6">
      <div className={ML_CARD}>
        <div className={ML_HDR}>
          <span className="p-2.5 rounded-2xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800">
            <TrendingDown className="w-6 h-6" />
          </span>
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-red-600 dark:text-red-400 font-bold">
              {r('mlv.s4_eyebrow')}
            </span>
            <h3 className={ML_H2}>
              {r('mlv.s4_title')}
            </h3>
          </div>
        </div>

        <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
          {r('ml.s4.p1_pre')} <strong>{r('ml.s4.p1_bold')}</strong> {r('ml.s4.p1_post')}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {/* African Demographic Drain */}
          <div className={ML_PANEL}>
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <TrendingDown className="w-5 h-5" />
              <h4 className="font-extrabold text-sm">{r('mlv.s4_c1_title')}</h4>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              <strong>{r('mlv.s4_scale_lbl')}</strong> {STRUCTURAL_UNDERDEVELOPMENT_DATA.africanDemographicDrain.totalExtracted}
            </p>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              <strong>{r('mlv.s4_age_lbl')}</strong> {STRUCTURAL_UNDERDEVELOPMENT_DATA.africanDemographicDrain.ageDemographics}
            </p>
            <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-2xs text-zinc-500">
              {STRUCTURAL_UNDERDEVELOPMENT_DATA.africanDemographicDrain.economicImpact}
            </div>
          </div>

          {/* Plantation Demographic Sink */}
          <div className={ML_PANEL}>
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <Flame className="w-5 h-5" />
              <h4 className="font-extrabold text-sm">{r('mlv.s4_c2_title')}</h4>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              <strong>{r('mlv.s4_crops_lbl')}</strong> {STRUCTURAL_UNDERDEVELOPMENT_DATA.plantationDemographicSink.commodityCrops.join(', ')}
            </p>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              <strong>{r('mlv.s4_sugar_lbl')}</strong> {STRUCTURAL_UNDERDEVELOPMENT_DATA.plantationDemographicSink.mortalityAttrition}
            </p>
            <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-2xs text-zinc-500">
              {STRUCTURAL_UNDERDEVELOPMENT_DATA.plantationDemographicSink.regimeComparison}
            </div>
          </div>

          {/* Global Capital Accumulation */}
          <div className={ML_PANEL}>
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <Award className="w-5 h-5" />
              <h4 className="font-extrabold text-sm">{r('mlv.s4_c3_title')}</h4>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              <strong>{r('mlv.s4_fin_lbl')}</strong> {STRUCTURAL_UNDERDEVELOPMENT_DATA.globalCapitalAccumulation.financialInstitutions}
            </p>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              <strong>{r('mlv.s4_ind_lbl')}</strong> {STRUCTURAL_UNDERDEVELOPMENT_DATA.globalCapitalAccumulation.industrialRevolution}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const MolecularBioarchaeologySection: React.FC = () => {
  const r = useLocaleNamespace('reports');
  return (
    <div className="space-y-6">
      <div className={ML_CARD}>
        <div className={ML_HDR}>
          <span className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            <Skull className="w-6 h-6" />
          </span>
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold">
              {r('mlv.s5_eyebrow')}
            </span>
            <h3 className={ML_H2}>
              {r('mlv.s5_title')}
            </h3>
          </div>
        </div>

        <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
          {r('ml.s5.p1_pre')} <strong>{r('ml.s5.p1_bold')}</strong>{r('ml.s5.p1_post')}
        </p>

        {/* NY African Burial Ground Deep-Dive Case Study */}
        <div className="p-6 rounded-3xl bg-zinc-950 text-white border border-zinc-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-4">
            <div>
              <h4 className="text-lg font-extrabold text-zinc-100">{NY_AFRICAN_BURIAL_GROUND.siteName}</h4>
              <p className="text-xs text-zinc-400">{NY_AFRICAN_BURIAL_GROUND.location} • {r('mlv.s5_discovered_fmt').replace('{year}', String(NY_AFRICAN_BURIAL_GROUND.discoveryYear))}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-emerald-300">
                {r('mlv.s5_individuals_fmt').replace('{count}', String(NY_AFRICAN_BURIAL_GROUND.individualsAnalyzed))}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Counter-Archive of the Body (Skeletal Trauma) */}
            <div className="space-y-3">
              <h5 className="font-extrabold text-sm text-emerald-400 flex items-center gap-2">
                <Skull className="w-4 h-4" />
                {r('mlv.s5_skel_title')}
              </h5>

              <div className="p-4 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-2 text-xs">
                <p className="text-zinc-300 leading-relaxed">
                  <strong>{r('mlv.s5_trauma_lbl')}</strong> {NY_AFRICAN_BURIAL_GROUND.skeletalEvidence.traumaAndLabor}
                </p>
                <p className="text-zinc-300 leading-relaxed">
                  <strong>{r('mlv.s5_nutr_lbl')}</strong> {NY_AFRICAN_BURIAL_GROUND.skeletalEvidence.nutritionalStress}
                </p>
                <p className="text-rose-300 leading-relaxed">
                  <strong>{r('mlv.s5_child_lbl')}</strong> {NY_AFRICAN_BURIAL_GROUND.skeletalEvidence.childhoodMortality}
                </p>
              </div>
            </div>

            {/* Cultural Persistence & Intellectual Resistance */}
            <div className="space-y-3">
              <h5 className="font-extrabold text-sm text-amber-400 flex items-center gap-2">
                <HeartHandshake className="w-4 h-4" />
                {r('mlv.s5_cult_title')}
              </h5>

              <div className="p-4 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-2 text-xs">
                <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-900/40 space-y-1">
                  <span className="font-mono uppercase text-3xs text-amber-400 font-bold block">
                    {r('mlv.s5_dental_lbl')}
                  </span>
                  <p className="text-amber-200 leading-relaxed">
                    {NY_AFRICAN_BURIAL_GROUND.culturalPersistence.ritualDentalModifications}
                  </p>
                </div>

                <p className="text-zinc-300 leading-relaxed">
                  <strong>{r('mlv.s5_orient_lbl')}</strong> {NY_AFRICAN_BURIAL_GROUND.culturalPersistence.burialOrientation}
                </p>
                <p className="text-zinc-300 leading-relaxed">
                  <strong>{r('mlv.s5_cosmo_lbl')}</strong> {NY_AFRICAN_BURIAL_GROUND.culturalPersistence.graveGoodsAndBeads}
                </p>
              </div>
            </div>
          </div>

          {/* Political Legacy & Michael Blakey Leadership */}
          <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-2 text-xs">
            <span className="text-3xs font-mono uppercase text-indigo-400 font-bold block">
              {r('mlv.s5_legacy_lbl')}
            </span>
            <p className="text-zinc-300 leading-relaxed">
              {NY_AFRICAN_BURIAL_GROUND.politicalLegacy}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MolecularBioarchaeologySection;
