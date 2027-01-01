import React from 'react';
import { atlas } from '../../data/atlas-store';
import { Users, Sparkles, Activity, ArrowRight, Building } from 'lucide-react';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';
import {
  C_BAR_BG,
  C_BODY,
  C_CARD,
  C_FOOT_ROW,
  C_H3_XL,
  C_H4_ICO,
  C_H4_MD,
  C_HDR_WRAP,
  C_IN_BOX,
  C_LBL_500,
  C_NOTE,
  C_ROW_B,
  C_TILE_2XL,
  C_VAL_MONO,
  formatPctMetric,
  type PillarSectionCommonProps,
} from './pillarSectionShared';

export const PeoplePillarSection: React.FC<
  PillarSectionCommonProps & { ethnicTreeRoute?: string }
> = ({
  currentEntity,
  headerData,
  tonalBadgeText,
  calmClass,
  ethnicTreeRoute = 'ethnic-tree',
  onNavigateTab,
}) => {
  const tOr = useTOr();
  const _ed = useLocaleNamespace('editorial');
  const ph = (k: string) => _ed(`tp_ph.${k}`);
  const rawPop = atlas.getIndicatorValue(currentEntity.id, 'SP.POP.TOTL');
  const factPop = currentEntity.facts?.population ? parseFloat(currentEntity.facts.population) : NaN;
  const populationDisplay =
    rawPop !== null && Number.isFinite(rawPop)
      ? `${(rawPop >= 10_000 ? rawPop / 1_000_000 : rawPop).toFixed(2)}M`
      : Number.isFinite(factPop)
        ? `${factPop.toFixed(2)}M`
        : '—';

  const hdiVal =
    atlas.getIndicatorValue(currentEntity.id, 'UNDP.HDI.INDEX') ??
    (currentEntity.facts?.hdi && Number.isFinite(parseFloat(currentEntity.facts.hdi))
      ? parseFloat(currentEntity.facts.hdi)
      : null);
  const hdiDisplay = hdiVal !== null ? hdiVal.toFixed(3) : '—';

  const urbanDisplay = formatPctMetric(
    currentEntity.facts?.urbanPopulation,
    atlas.getIndicatorValue(currentEntity.id, 'SP.URB.TOTL.IN.ZS')
  );

  const rawLifeExp =
    currentEntity.facts?.lifeExpectancy && Number.isFinite(parseFloat(String(currentEntity.facts.lifeExpectancy)))
      ? parseFloat(String(currentEntity.facts.lifeExpectancy))
      : atlas.getIndicatorValue(currentEntity.id, 'SP.DYN.LE00.IN');
  const lifeExpShort = rawLifeExp !== null && Number.isFinite(rawLifeExp) ? `${rawLifeExp.toFixed(1)}${tOr('pillars.yrs_short', 'yrs')}` : '—';
  const lifeExpFull = rawLifeExp !== null && Number.isFinite(rawLifeExp) ? ph('peop_yrs_full').replace('{v}', rawLifeExp.toFixed(1)) : '—';

  const literacyDisplay = formatPctMetric(
    currentEntity.facts?.literacyRate,
    atlas.getIndicatorValue(currentEntity.id, 'SE.ADT.LITR.ZS')
  );

  const medianAgeVal = atlas.getIndicatorValue(currentEntity.id, 'SP.POP.MEDN.AGE');
  const medianAgeDisplay =
    medianAgeVal !== null && Number.isFinite(medianAgeVal) ? `${medianAgeVal.toFixed(1)}${tOr('pillars.yrs_short', 'yrs')}` : '—';

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div
          className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between ${calmClass}`}
        >
          <div className="space-y-3">
            <div className={C_HDR_WRAP}>
              <div className="space-y-1">
                <span className={`text-3xs font-mono font-bold uppercase tracking-wider block ${tonalBadgeText}`}>
                  {ph('peop_eyebrow')}
                </span>
                <h3 className={C_H3_XL}>
                  <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <span>{ph('peop_title').replace('{name}', currentEntity.name)}</span>
                </h3>
              </div>
            </div>

            <p className={C_BODY}>
              {ph('peop_desc').replace('{name}', currentEntity.name)}
            </p>
          </div>

          <div className={C_FOOT_ROW}>
            <span className="text-zinc-800 dark:text-zinc-200">
              {populationDisplay !== '—' ? ph('peop_pop_val').replace('{pop}', populationDisplay) : ph('peop_pop_na')}
            </span>
            <span className="text-zinc-400" aria-hidden="true">·</span>
            <span className="text-indigo-800 dark:text-indigo-300">
              HDI {hdiDisplay}
            </span>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab(ethnicTreeRoute)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold font-sans transition-all shadow-xs cursor-pointer ml-auto"
              >
                <Users className="w-3.5 h-3.5" />
                <span>{ph('btn_ethnic_tree')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-indigo-200/80 dark:border-indigo-900/60 bg-linear-to-br from-indigo-50/70 via-white to-indigo-50/40 dark:from-indigo-950/30 dark:via-zinc-950 dark:to-zinc-900 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 border-b border-indigo-200/60 dark:border-indigo-800/40 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 flex items-center justify-center border border-indigo-200 dark:border-indigo-800/80 shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-3xs font-mono uppercase tracking-wider font-bold text-indigo-700 dark:text-indigo-400 block">
                    {ph('peop_yth_eyebrow')}
                  </span>
                  <h4 className={C_H4_MD}>
                    {ph('peop_yth_title')}
                  </h4>
                </div>
              </div>
              <span className="text-3xs font-mono font-bold px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                UN DESA
              </span>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {ph('peop_yth_desc').replace('{sub}', currentEntity.subregion || '')}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-indigo-200/60 dark:border-indigo-800/40 text-center">
            <div className={C_IN_BOX}>
              <div className={C_LBL_500}>{ph('lbl_med_age')}</div>
              <div className="text-xs font-bold font-mono text-indigo-600 dark:text-indigo-400 mt-0.5">{medianAgeDisplay}</div>
            </div>
            <div className={C_IN_BOX}>
              <div className={C_LBL_500}>{ph('lbl_urban')}</div>
              <div className="text-xs font-bold font-mono text-zinc-900 dark:text-zinc-100 mt-0.5">{urbanDisplay}</div>
            </div>
            <div className={C_IN_BOX}>
              <div className={C_LBL_500}>{ph('lbl_life_exp')}</div>
              <div className="text-xs font-bold font-mono text-zinc-900 dark:text-zinc-100 mt-0.5">{lifeExpShort}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={C_CARD}>
          <div className={C_ROW_B}>
            <h4 className={C_H4_ICO}>
              <Sparkles className="w-4 h-4 text-indigo-500" />
              {ph('peop_cohorts_h4')}
            </h4>
            <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">{ph('peop_au_avg')}</span>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-zinc-600 dark:text-zinc-400">{ph('peop_cohort_youth')}</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">~60%</span>
              </div>
              <div className={C_BAR_BG}>
                <div className="h-full bg-indigo-500 rounded-full w-[60%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-zinc-600 dark:text-zinc-400">{ph('peop_cohort_work')}</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">~36%</span>
              </div>
              <div className={C_BAR_BG}>
                <div className="h-full bg-emerald-500 rounded-full w-[36%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-zinc-600 dark:text-zinc-400">{ph('peop_cohort_elders')}</span>
                <span className="font-mono text-amber-600 dark:text-amber-400">~4%</span>
              </div>
              <div className={C_BAR_BG}>
                <div className="h-full bg-amber-500 rounded-full w-[4%]" />
              </div>
            </div>
          </div>

          <p className={C_NOTE}>
            {ph('peop_cohorts_foot').replace('{name}', currentEntity.name).replace('{age}', medianAgeDisplay)}
          </p>
        </div>

        <div className={C_CARD}>
          <div className={C_ROW_B}>
            <h4 className={C_H4_ICO}>
              <Building className="w-4 h-4 text-emerald-500" />
              {ph('peop_urb_h4')}
            </h4>
            <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">UN Habitat</span>
          </div>

          <div className="space-y-3">
            <div className={C_TILE_2XL}>
              <div className={C_LBL_500}>{ph('peop_cap_conurb')}</div>
              <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">
                {headerData?.capital || currentEntity.capital || '—'}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className={C_TILE_2XL}>
                <div className={C_LBL_500}>{ph('peop_urb_share')}</div>
                <div className={C_VAL_MONO}>
                  {urbanDisplay}
                </div>
              </div>
              <div className={C_TILE_2XL}>
                <div className={C_LBL_500}>{tOr('country.population_label', 'Population')}</div>
                <div className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {populationDisplay}
                </div>
              </div>
            </div>
          </div>

          <p className={C_NOTE}>
            {ph('peop_urb_foot')}
          </p>
        </div>

        <div className={C_CARD}>
          <div className={C_ROW_B}>
            <h4 className={C_H4_ICO}>
              <Activity className="w-4 h-4 text-rose-500" />
              {ph('peop_hc_h4')}
            </h4>
            <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">UNDP HDR</span>
          </div>

          <div className="space-y-3">
            <div className={C_TILE_2XL}>
              <div className={C_LBL_500}>{ph('peop_le_birth')}</div>
              <div className={C_VAL_MONO}>
                {lifeExpFull}
              </div>
            </div>

            <div className={C_TILE_2XL}>
              <div className={C_LBL_500}>{ph('peop_lit_rate')}</div>
              <div className={C_VAL_MONO}>
                {literacyDisplay}
              </div>
            </div>
          </div>

          <p className={C_NOTE}>
            {ph('peop_hc_foot')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default PeoplePillarSection;
