import React, { Suspense } from 'react';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { HeritageSite } from '../../data/types';
import { EntityBlocId } from '../../data/entityBlocs';
import type { PillarSectionCommonProps } from './PhysicalHumanPillars';

const EntityBlocsBrowser = lazyWithRetry(
  () => import('../EntityBlocsBrowser').then(m => ({ default: m.EntityBlocsBrowser })),
  'EntityBlocsBrowser'
);
const RegionalAfcftaTradeSection = lazyWithRetry(
  () => import('../RegionalAfcftaTradeSection').then(m => ({ default: m.RegionalAfcftaTradeSection })),
  'RegionalAfcftaTradeSection'
);
const RegionalEcologySection = lazyWithRetry(
  () => import('../RegionalEcologySection').then(m => ({ default: m.RegionalEcologySection })),
  'RegionalEcologySection'
);
const RegionalPowerPoolsSection = lazyWithRetry(
  () => import('../RegionalPowerPoolsSection').then(m => ({ default: m.RegionalPowerPoolsSection })),
  'RegionalPowerPoolsSection'
);
const ClimateEcologySection = lazyWithRetry(
  () => import('../ClimateEcologySection').then(m => ({ default: m.ClimateEcologySection })),
  'ClimateEcologySection'
);
import {
  TrendingUp,
  BookOpen,
  Languages,
  Trees,
  Sparkles,
  Zap,
  ExternalLink,
  ArrowRight,
  Radio,
  FileText,
  Satellite,
  Landmark
} from 'lucide-react';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';

export const LanguagesPillarSection: React.FC<
  PillarSectionCommonProps & { ethnicTreeRoute?: string; languagesRoute?: string }
> = ({
  currentEntity,
  headerData,
  tonalBadgeText,
  calmClass,
  ethnicTreeRoute = 'ethnic-tree',
  languagesRoute = 'languages',
  onNavigateTab,
}) => {
  const _ed = useLocaleNamespace('editorial');
  const ce = (k: string) => _ed(`tp_ce.${k}`);
  return (
  <div className="space-y-8 animate-in fade-in duration-200">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
      <div
        className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between ${calmClass}`}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-3">
            <div className="space-y-1">
              <span className={`text-3xs font-mono font-bold uppercase tracking-wider block ${tonalBadgeText}`}>
                {ce('lang_eyebrow')}
              </span>
              <h3 className="text-lg md:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
                <Languages className="w-5 h-5 text-violet-600 dark:text-violet-400 shrink-0" />
                <span>{ce('lang_title').replace('{name}', currentEntity.name)}</span>
              </h3>
            </div>
          </div>

          <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {ce('lang_desc')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60">
          <span className="text-xs font-mono font-bold text-violet-800 dark:text-violet-300">
            {ce('lang_official_count').replace('{n}', String(currentEntity.languages.official.length))}
          </span>
          {onNavigateTab && (
            <div className="flex flex-wrap items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => onNavigateTab(ethnicTreeRoute)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-zinc-900 border border-violet-300 dark:border-violet-800 text-violet-800 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-950/60 text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <span>{ce('btn_ethnic_tree')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab(languagesRoute)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5" />
                <span>{ce('btn_lang_page')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-3xl border border-violet-200/80 dark:border-violet-900/60 bg-linear-to-br from-violet-50/70 via-white to-violet-50/40 dark:from-violet-950/30 dark:via-zinc-950 dark:to-zinc-900 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 border-b border-violet-200/60 dark:border-violet-800/40 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-400 flex items-center justify-center border border-violet-200 dark:border-violet-800/80 shrink-0">
                <Languages className="w-4 h-4" />
              </div>
              <div>
                <span className="text-3xs font-mono uppercase tracking-wider font-bold text-violet-700 dark:text-violet-400 block">
                  {ce('lang_atlas_eyebrow')}
                </span>
                <h4 className="font-bold text-sm md:text-base text-zinc-900 dark:text-zinc-100 font-display">
                  {ce('lang_atlas_title')}
                </h4>
              </div>
            </div>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab(languagesRoute)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer shrink-0"
              >
                <span>{ce('btn_open_atlas')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {ce('lang_atlas_desc')}
          </p>
        </div>

        <div className="pt-2 border-t border-violet-200/60 dark:border-violet-800/40 flex items-center justify-between text-xs font-mono text-violet-700 dark:text-violet-300 font-semibold">
          <span>Ge&apos;ez · Tifinagh · N&apos;Ko · Vai</span>
          <span className="text-2xs text-zinc-500 dark:text-zinc-400 font-normal">{ce('lang_nations_covered')}</span>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 space-y-6">
        <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-7 space-y-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-violet-500" />
              <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display">
                {ce('lang_spoken_h4')}
              </h4>
            </div>
            <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">{ce('lang_nat_reg')}</span>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-2xs font-mono uppercase font-bold text-zinc-500 dark:text-zinc-400">{ce('lang_const_official')}</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {currentEntity.languages.official.map(lang => (
                  <span key={lang} className="px-3 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800/80 text-xs font-bold text-violet-900 dark:text-violet-200 font-mono">
                    {lang}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <span className="text-2xs font-mono uppercase font-bold text-zinc-500 dark:text-zinc-400">{ce('lang_most_spoken')}</span>
              <div className="space-y-2 mt-2">
                {headerData?.languages?.mostSpoken?.map((spoken, idx) => (
                  <div key={idx} className={`p-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-between text-xs ${calmClass}`}>
                    <span className="font-bold text-zinc-800 dark:text-zinc-200">{spoken}</span>
                    <span className="text-3xs font-mono text-zinc-500 font-semibold">{ce('lang_prevalent')}</span>
                  </div>
                )) || (
                  <div className={`p-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 text-xs text-zinc-600 dark:text-zinc-400 ${calmClass}`}>
                    {currentEntity.languages.official.join(', ') || '—'}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 space-y-6">
        <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-7 space-y-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-500" />
              <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display">
                {ce('lang_scripts_h4')}
              </h4>
            </div>
            <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">{ce('lang_ortho_atlas')}</span>
          </div>

          <div className="space-y-3">
            <div className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 space-y-1.5 ${calmClass}`}>
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-zinc-900 dark:text-zinc-100">{ce('lang_nc_title')}</span>
                <span className="text-3xs font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-bold">{ce('lang_pan_african')}</span>
              </div>
              <p className="text-2xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {ce('lang_nc_desc')}
              </p>
            </div>

            <div className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 space-y-1.5 ${calmClass}`}>
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-zinc-900 dark:text-zinc-100">{ce('lang_cs_title')}</span>
                <span className="text-3xs font-mono uppercase tracking-wider text-amber-700 dark:text-amber-400 font-bold">{ce('lang_hist_scripts')}</span>
              </div>
              <p className="text-2xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {ce('lang_cs_desc')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  );
};

export const CulturePillarSection: React.FC<
  PillarSectionCommonProps & { heritageSites: HeritageSite[] }
> = ({ currentEntity, tonalBadgeText, calmClass, continentalHeritageCount, onNavigateTab, heritageSites }) => {
  const _ed = useLocaleNamespace('editorial');
  const ce = (k: string) => _ed(`tp_ce.${k}`);
  return (
  <div className="space-y-8 animate-in fade-in duration-200">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
      <div
        className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between ${calmClass}`}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-3">
            <div className="space-y-1">
              <span className={`text-3xs font-mono font-bold uppercase tracking-wider block ${tonalBadgeText}`}>
                {ce('cult_eyebrow')}
              </span>
              <h3 className="text-lg md:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
                <Landmark className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>{ce('cult_title').replace('{name}', currentEntity.name)}</span>
              </h3>
            </div>
          </div>

          <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {ce('cult_desc').replace('{name}', currentEntity.name)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60">
          <span className="text-xs font-mono font-bold text-amber-800 dark:text-amber-300">
            {ce('cult_inscribed_count').replace('{n}', String(heritageSites.length))}
          </span>
          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab('heritage')}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer ml-auto"
            >
              <Landmark className="w-3.5 h-3.5" />
              <span>{ce('btn_heritage_page')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="rounded-3xl border border-amber-200/80 dark:border-amber-900/60 bg-linear-to-br from-amber-50/70 via-white to-amber-50/40 dark:from-amber-950/30 dark:via-zinc-950 dark:to-zinc-900 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 border-b border-amber-200/60 dark:border-amber-800/40 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 flex items-center justify-center border border-amber-200 dark:border-amber-800/80 shrink-0">
                <Landmark className="w-4 h-4" />
              </div>
              <div>
                <span className="text-3xs font-mono uppercase tracking-wider font-bold text-amber-700 dark:text-amber-400 block">
                  {ce('cult_arch_eyebrow')}
                </span>
                <h4 className="font-bold text-sm md:text-base text-zinc-900 dark:text-zinc-100 font-display">
                  {ce('cult_arch_title')}
                </h4>
              </div>
            </div>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('heritage')}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer shrink-0"
              >
                <span>{ce('btn_open_db')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {ce('cult_arch_desc')}
          </p>
        </div>

        <div className="pt-2 border-t border-amber-200/60 dark:border-amber-800/40 flex items-center justify-between text-xs font-mono text-amber-700 dark:text-amber-300 font-semibold">
          <span>{ce('cult_inscribed_count').replace('{n}', String(continentalHeritageCount && continentalHeritageCount > 0 ? continentalHeritageCount : 156))}</span>
          <span className="text-2xs text-zinc-500 dark:text-zinc-400 font-normal">{ce('cult_types')}</span>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {heritageSites.length > 0 ? (
        heritageSites.map(site => (
          <div
            key={site.id}
            className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 space-y-3.5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-3xs font-mono uppercase tracking-wider text-amber-700 dark:text-amber-400 font-bold">
                  {ce('cult_inscribed_yr').replace('{yr}', String(site.inscribedYear))}
                </span>
                <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400 uppercase capitalize">{site.category}</span>
              </div>
              <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display leading-snug">
                {site.name}
              </h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {site.description}
              </p>
            </div>

            <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-2xs text-amber-700 dark:text-amber-400 font-medium">
              <span>{ce('cult_unesco_wh')}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </div>
          </div>
        ))
      ) : (
        <div className="col-span-full rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 text-center space-y-2">
          <Landmark className="w-8 h-8 mx-auto text-zinc-400" />
          <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">{ce('cult_empty_title')}</h4>
          <p className="text-xs text-zinc-500 max-w-md mx-auto">
            {ce('cult_empty_desc').replace('{name}', currentEntity.name)}
          </p>
        </div>
      )}
    </div>
  </div>
  );
};

export const ClimatePillarSection: React.FC<PillarSectionCommonProps> = ({
  currentEntity,
  headerData,
  tonalBadgeText,
  calmClass,
}) => {
  const tOr = useTOr();
  const _ed = useLocaleNamespace('editorial');
  const ce = (k: string) => _ed(`tp_ce.${k}`);
  const baseTempDisplay =
    typeof headerData?.climate?.baseTempC === 'number' && Number.isFinite(headerData.climate.baseTempC)
      ? ce('clim_mean_base').replace('{t}', String(headerData.climate.baseTempC))
      : ce('clim_mean_na');

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div
          className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between ${calmClass}`}
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-3">
              <div className="space-y-1">
                <span className={`text-3xs font-mono font-bold uppercase tracking-wider block ${tonalBadgeText}`}>
                  {ce('clim_eyebrow')}
                </span>
                <h3 className="text-lg md:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
                  <Trees className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{ce('clim_title').replace('{name}', currentEntity.name)}</span>
                </h3>
              </div>
            </div>

            <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {ce('clim_desc')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60 text-xs font-mono font-bold">
            <span className="text-emerald-800 dark:text-emerald-300">
              {baseTempDisplay}
            </span>
            <span className="text-zinc-400" aria-hidden="true">·</span>
            <span className="text-zinc-700 dark:text-zinc-300">
              {ce('clim_macro_biome').replace('{region}', currentEntity.region)}
            </span>
          </div>
        </div>

        <div className="rounded-3xl border border-emerald-200/80 dark:border-emerald-900/60 bg-linear-to-br from-emerald-50/70 via-white to-emerald-50/40 dark:from-emerald-950/30 dark:via-zinc-950 dark:to-zinc-900 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 border-b border-emerald-200/60 dark:border-emerald-800/40 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center border border-emerald-200 dark:border-emerald-800/80 shrink-0">
                  <Trees className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-3xs font-mono uppercase tracking-wider font-bold text-emerald-700 dark:text-emerald-400 block">
                    {ce('clim_cons_eyebrow')}
                  </span>
                  <h4 className="font-bold text-sm md:text-base text-zinc-900 dark:text-zinc-100 font-display">
                    {ce('clim_cons_title')}
                  </h4>
                </div>
              </div>
              <span className="text-3xs font-mono font-bold px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                IPCC / UNEP
              </span>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {ce('clim_cons_desc')}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-emerald-200/60 dark:border-emerald-800/40 text-xs">
            <div className="p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-emerald-200/70 dark:border-emerald-900/40 flex items-center justify-between">
              <span className="text-zinc-500 text-2xs">{ce('clim_carbon_sinks')}</span>
              <span className="font-bold font-mono text-emerald-700 dark:text-emerald-400">{tOr('pillars.status_documented', 'Documented')}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-emerald-200/70 dark:border-emerald-900/40 flex items-center justify-between">
              <span className="text-zinc-500 text-2xs">{ce('clim_weather_stream')}</span>
              <span className="font-bold font-mono text-emerald-700 dark:text-emerald-400">Open-Meteo</span>
            </div>
          </div>
        </div>
      </div>

      <Suspense fallback={null}>
        <ClimateEcologySection
          entityId={currentEntity.id}
          countryName={currentEntity.name}
        />
      </Suspense>

      <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800">
        <Suspense fallback={null}>
          <RegionalEcologySection region={currentEntity.region} />
        </Suspense>
      </div>
    </div>
  );
};

export const EconomyPillarSection: React.FC<
  PillarSectionCommonProps & { initialBlocId: EntityBlocId }
> = ({ currentEntity, tonalBadgeText, calmClass, onSelectCountry, initialBlocId }) => {
  const _ed = useLocaleNamespace('editorial');
  const ce = (k: string) => _ed(`tp_ce.${k}`);
  return (
  <div className="space-y-8 animate-in fade-in duration-200">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
      <div
        className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between ${calmClass}`}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-3">
            <div className="space-y-1">
              <span className={`text-3xs font-mono font-bold uppercase tracking-wider block ${tonalBadgeText}`}>
                {ce('econ_eyebrow')}
              </span>
              <h3 className="text-lg md:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{ce('econ_title').replace('{name}', currentEntity.name)}</span>
              </h3>
            </div>
          </div>

          <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {ce('econ_desc')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60 text-xs font-mono font-bold">
          <span className="text-emerald-800 dark:text-emerald-300">
            {ce('econ_primary_bloc').replace('{bloc}', initialBlocId)}
          </span>
          <span className="text-zinc-400" aria-hidden="true">·</span>
          <span className="text-zinc-700 dark:text-zinc-300">
            {ce('econ_afcfta_sig')}
          </span>
        </div>
      </div>

      <div className="rounded-3xl border border-emerald-200/80 dark:border-emerald-900/60 bg-linear-to-br from-emerald-50/70 via-white to-emerald-50/40 dark:from-emerald-950/30 dark:via-zinc-950 dark:to-zinc-900 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 border-b border-emerald-200/60 dark:border-emerald-800/40 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center border border-emerald-200 dark:border-emerald-800/80 shrink-0">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <span className="text-3xs font-mono uppercase tracking-wider font-bold text-emerald-700 dark:text-emerald-400 block">
                  {ce('econ_ft_eyebrow')}
                </span>
                <h4 className="font-bold text-sm md:text-base text-zinc-900 dark:text-zinc-100 font-display">
                  {ce('econ_ft_title')}
                </h4>
              </div>
            </div>
            <span className="text-3xs font-mono font-bold px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              AfCFTA / AU
            </span>
          </div>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {ce('econ_ft_desc')}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-emerald-200/60 dark:border-emerald-800/40 text-xs">
          <div className="p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-emerald-200/70 dark:border-emerald-900/40 flex items-center justify-between">
            <span className="text-zinc-500 text-2xs">{ce('econ_21_blocs')}</span>
            <span className="font-bold font-mono text-emerald-700 dark:text-emerald-400">{ce('econ_integrated')}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-emerald-200/70 dark:border-emerald-900/40 flex items-center justify-between">
            <span className="text-zinc-500 text-2xs">{ce('econ_papss')}</span>
            <span className="font-bold font-mono text-emerald-700 dark:text-emerald-400">{ce('econ_connected')}</span>
          </div>
        </div>
      </div>
    </div>

    <Suspense fallback={null}>
      <RegionalAfcftaTradeSection
        region={currentEntity.region}
        onSelectCountry={onSelectCountry}
      />
    </Suspense>

    <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800">
      <Suspense fallback={null}>
        <EntityBlocsBrowser
          onSelectCountry={onSelectCountry}
          initialBlocId={initialBlocId}
        />
      </Suspense>
    </div>
  </div>
  );
};

export const FuturePillarSection: React.FC<PillarSectionCommonProps> = ({
  currentEntity,
  tonalBadgeText,
  calmClass,
}) => {
  const _ed = useLocaleNamespace('editorial');
  const ce = (k: string) => _ed(`tp_ce.${k}`);
  return (
  <div className="space-y-8 animate-in fade-in duration-200">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
      <div
        className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between ${calmClass}`}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-3">
            <div className="space-y-1">
              <span className={`text-3xs font-mono font-bold uppercase tracking-wider block ${tonalBadgeText}`}>
                {ce('fut_eyebrow')}
              </span>
              <h3 className="text-lg md:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500 shrink-0" />
                <span>{ce('fut_title').replace('{name}', currentEntity.name)}</span>
              </h3>
            </div>
          </div>

          <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {ce('fut_desc').replace('{name}', currentEntity.name)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60 text-xs font-mono font-bold">
          <span className="text-amber-800 dark:text-amber-300">
            {ce('fut_au_framework')}
          </span>
          <span className="text-zinc-400" aria-hidden="true">·</span>
          <span className="text-zinc-700 dark:text-zinc-300">
            {ce('fut_flagship_tag')}
          </span>
        </div>
      </div>

      <div className="rounded-3xl border border-amber-200/80 dark:border-amber-900/60 bg-linear-to-br from-amber-50/70 via-white to-amber-50/40 dark:from-amber-950/30 dark:via-zinc-950 dark:to-zinc-900 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 border-b border-amber-200/60 dark:border-amber-800/40 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 flex items-center justify-center border border-amber-200 dark:border-amber-800/80 shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <span className="text-3xs font-mono uppercase tracking-wider font-bold text-amber-700 dark:text-amber-400 block">
                  {ce('fut_grids_eyebrow')}
                </span>
                <h4 className="font-bold text-sm md:text-base text-zinc-900 dark:text-zinc-100 font-display">
                  {ce('fut_grids_title')}
                </h4>
              </div>
            </div>
            <span className="text-3xs font-mono font-bold px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
              AUDA-NEPAD
            </span>
          </div>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {ce('fut_grids_desc')}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-amber-200/60 dark:border-amber-800/40 text-xs">
          <div className="p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-amber-200/70 dark:border-amber-900/40 flex items-center justify-between">
            <span className="text-zinc-500 text-2xs">{ce('fut_subsea_label')}</span>
            <span className="font-bold font-mono text-amber-700 dark:text-amber-400">{ce('fut_subsea_val')}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-amber-200/70 dark:border-amber-900/40 flex items-center justify-between">
            <span className="text-zinc-500 text-2xs">{ce('fut_pool_label')}</span>
            <span className="font-bold font-mono text-amber-700 dark:text-amber-400">{ce('fut_pool_val')}</span>
          </div>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 space-y-3.5 shadow-sm">
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
          <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
            <Radio className="w-4 h-4 text-emerald-500" />
            {ce('fut_c1_title')}
          </h4>
          <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">ITU &amp; GSMA</span>
        </div>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {ce('fut_c1_desc')}
        </p>
        <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
          {ce('fut_c1_foot')}
        </div>
      </div>

      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 space-y-3.5 shadow-sm">
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
          <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
            <Satellite className="w-4 h-4 text-cyan-500" />
            {ce('fut_c2_title')}
          </h4>
          <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">{ce('fut_c2_org')}</span>
        </div>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {ce('fut_c2_desc')}
        </p>
        <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-xs font-mono font-bold text-cyan-700 dark:text-cyan-400">
          {ce('fut_c2_foot')}
        </div>
      </div>

      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 space-y-3.5 shadow-sm">
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
          <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            {ce('fut_c3_title')}
          </h4>
          <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">{ce('fut_c3_org')}</span>
        </div>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {ce('fut_c3_desc')}
        </p>
        <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-xs font-mono font-bold text-amber-700 dark:text-amber-400">
          {ce('fut_c3_foot')}
        </div>
      </div>
    </div>

    <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800">
      <Suspense fallback={null}>
        <RegionalPowerPoolsSection region={currentEntity.region} />
      </Suspense>
    </div>
  </div>
  );
};

export interface CulturalEconomicPillarSwitchProps extends PillarSectionCommonProps {
  activePillar: 'languages' | 'culture' | 'climate' | 'economy' | 'future';
  ethnicTreeRoute: string;
  languagesRoute: string;
  heritageSites: HeritageSite[];
  initialBlocId: EntityBlocId;
}

export const CulturalEconomicPillarSwitch: React.FC<CulturalEconomicPillarSwitchProps> = ({
  activePillar,
  ethnicTreeRoute,
  languagesRoute,
  heritageSites,
  initialBlocId,
  ...commonProps
}) => {
  switch (activePillar) {
    case 'languages':
      return (
        <LanguagesPillarSection
          {...commonProps}
          ethnicTreeRoute={ethnicTreeRoute}
          languagesRoute={languagesRoute}
        />
      );
    case 'culture':
      return <CulturePillarSection {...commonProps} heritageSites={heritageSites} />;
    case 'climate':
      return <ClimatePillarSection {...commonProps} />;
    case 'economy':
      return <EconomyPillarSection {...commonProps} initialBlocId={initialBlocId} />;
    case 'future':
      return <FuturePillarSection {...commonProps} />;
    default:
      return null;
  }
};

export default CulturalEconomicPillarSwitch;
