import React from 'react';
import {
  Zap,
  Radio,
  Satellite,
  Sparkles,
} from 'lucide-react';
import type { PillarSectionCommonProps } from './PhysicalHumanPillars';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

const CE_HDR_WRAP = 'flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-3';
const CE_H3_XL = 'text-lg md:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2';
const CE_ROW_B = 'flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3';
const CE_H4_MD = 'font-bold text-sm md:text-base text-zinc-900 dark:text-zinc-100 font-display';
const CE_BODY = 'text-xs md:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed';
const CE_FOOT_ROW = 'flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60 text-xs font-mono font-bold';
const CE_CARD = 'rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 space-y-3.5 shadow-sm';
const CE_H4_ICO = 'font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2';

export interface FuturePillarSectionProps extends PillarSectionCommonProps {
  powerPoolsSlot?: React.ReactNode;
}

export const FuturePillarSection: React.FC<FuturePillarSectionProps> = ({
  currentEntity,
  tonalBadgeText,
  calmClass,
  powerPoolsSlot,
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
            <div className={CE_HDR_WRAP}>
              <div className="space-y-1">
                <span className={`text-3xs font-mono font-bold uppercase tracking-wider block ${tonalBadgeText}`}>
                  {ce('fut_eyebrow')}
                </span>
                <h3 className={CE_H3_XL}>
                  <Zap className="w-5 h-5 text-amber-500 shrink-0" />
                  <span>{ce('fut_title').replace('{name}', currentEntity.name)}</span>
                </h3>
              </div>
            </div>

            <p className={CE_BODY}>
              {ce('fut_desc').replace('{name}', currentEntity.name)}
            </p>
          </div>

          <div className={CE_FOOT_ROW}>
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
                  <h4 className={CE_H4_MD}>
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
        <div className={CE_CARD}>
          <div className={CE_ROW_B}>
            <h4 className={CE_H4_ICO}>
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

        <div className={CE_CARD}>
          <div className={CE_ROW_B}>
            <h4 className={CE_H4_ICO}>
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

        <div className={CE_CARD}>
          <div className={CE_ROW_B}>
            <h4 className={CE_H4_ICO}>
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

      {powerPoolsSlot ? (
        <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800">
          {powerPoolsSlot}
        </div>
      ) : null}
    </div>
  );
};

export default FuturePillarSection;
