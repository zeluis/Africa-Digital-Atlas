import React, { useState } from 'react';
import { MousePointerClick } from 'lucide-react';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';

interface InteractiveFeatureSpotlightProps {
  stage: 'history' | 'economy' | 'future';
  onQuickAction?: (actionId: string) => void;
}

export const InteractiveFeatureSpotlight: React.FC<InteractiveFeatureSpotlightProps> = ({
  stage
}) => {
  const tOr = useTOr();
  const _ed = useLocaleNamespace('editorial');
  const sp = (k: string) => _ed(`onb_spot.${k}`);

  // Stage 1 interactive state: Ethnic group preview
  const [selectedEthnicGroup, setSelectedEthnicGroup] = useState<string>('yoruba');
  // Stage 2 interactive state: Indicator preview
  const [activeIndicator, setActiveIndicator] = useState<'gdp' | 'energy' | 'youth'>('gdp');
  // Stage 3 interactive state: Regional preview
  const [highlightedZone, setHighlightedZone] = useState<string>('Eastern Africa');

  const ethnicDetails: Record<string, { name: string; region: string; family: string; diaspora: string }> = {
    yoruba: {
      name: 'Yorùbá',
      region: sp('eth_yoruba_reg'),
      family: sp('eth_yoruba_fam'),
      diaspora: sp('eth_yoruba_dia')
    },
    akan: {
      name: sp('eth_akan_name'),
      region: sp('eth_akan_reg'),
      family: sp('eth_akan_fam'),
      diaspora: sp('eth_akan_dia')
    },
    kongo: {
      name: 'Bakongo',
      region: sp('eth_kongo_reg'),
      family: sp('eth_kongo_fam'),
      diaspora: sp('eth_kongo_dia')
    },
    igbo: {
      name: 'Igbo',
      region: sp('eth_igbo_reg'),
      family: sp('eth_igbo_fam'),
      diaspora: sp('eth_igbo_dia')
    }
  };

  const indicatorStats = {
    gdp: {
      label: sp('ind_gdp_label'),
      value: sp('ind_gdp_val'),
      change: sp('ind_gdp_chg'),
      highlight: sp('ind_gdp_hl')
    },
    energy: {
      label: sp('ind_nrg_label'),
      value: sp('ind_nrg_val'),
      change: sp('ind_nrg_chg'),
      highlight: sp('ind_nrg_hl')
    },
    youth: {
      label: sp('ind_yth_label'),
      value: sp('ind_yth_val'),
      change: sp('ind_yth_chg'),
      highlight: sp('ind_yth_hl')
    }
  };

  const regionDetails: Record<string, { labelKey: string; color: string; nations: number; pop: string; capitalNodes: string }> = {
    'Northern Africa': { labelKey: 'nav.northern_africa', color: '#2563EB', nations: 7, pop: sp('reg_pop_n'), capitalNodes: 'Cairo, Algiers, Casablanca' },
    'Western Africa': { labelKey: 'nav.western_africa', color: '#16A34A', nations: 16, pop: sp('reg_pop_w'), capitalNodes: 'Lagos, Accra, Dakar, Abidjan' },
    'Central Africa': { labelKey: 'nav.central_africa', color: '#C026D3', nations: 9, pop: sp('reg_pop_c'), capitalNodes: 'Kinshasa, Luanda, Yaoundé' },
    'Eastern Africa': { labelKey: 'nav.eastern_africa', color: '#EAB308', nations: 18, pop: sp('reg_pop_e'), capitalNodes: 'Nairobi, Addis Ababa, Kigali' },
    'Southern Africa': { labelKey: 'nav.southern_africa', color: '#DC2626', nations: 5, pop: sp('reg_pop_s'), capitalNodes: 'Johannesburg, Gaborone, Windhoek' }
  };

  return (
    <div className="w-full rounded-2xl bg-stone-50/80 dark:bg-stone-900/80 border border-stone-200 dark:border-stone-800 p-3.5 sm:p-4 backdrop-blur-md space-y-3 shadow-xs">
      {/* Header with gentle interactive badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
          </span>
          <span className="text-xs font-mono font-medium tracking-wide uppercase text-stone-700 dark:text-stone-300">
            {stage === 'history' && sp('head_history')}
            {stage === 'economy' && sp('head_economy')}
            {stage === 'future' && sp('head_future')}
          </span>
        </div>
        <span className="text-2xs text-stone-500 dark:text-stone-400 flex items-center gap-1 font-mono">
          <MousePointerClick className="w-3 h-3 text-stone-500 dark:text-stone-400" />
          <span>{sp('click_explore')}</span>
        </span>
      </div>

      {/* STAGE 1: ETHNIC EXPLORER MINI-PREVIEW */}
      {stage === 'history' && (
        <div className="space-y-3">
          {/* Ethnic Group Selection Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {Object.keys(ethnicDetails).map((key) => {
              const item = ethnicDetails[key];
              const isSelected = selectedEthnicGroup === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedEthnicGroup(key)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-700 shadow-xs'
                      : 'bg-white dark:bg-stone-950 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>

          {/* Active Ethnic Node Details Card */}
          {ethnicDetails[selectedEthnicGroup] && (
            <div className="p-3 rounded-xl bg-white dark:bg-stone-950 border border-amber-200 dark:border-amber-800/70 text-xs space-y-1.5 animate-in fade-in duration-150 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100">
                  {ethnicDetails[selectedEthnicGroup].name}
                </span>
                <span className="text-3xs font-mono font-semibold text-amber-800 dark:text-amber-300">
                  {ethnicDetails[selectedEthnicGroup].family}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-stone-600 dark:text-stone-300 pt-1 text-2xs">
                <div>
                  <span className="text-stone-500 dark:text-stone-400 block text-3xs uppercase font-mono">{sp('homeland')}</span>
                  <span className="font-medium text-stone-800 dark:text-stone-200">{ethnicDetails[selectedEthnicGroup].region}</span>
                </div>
                <div>
                  <span className="text-stone-500 dark:text-stone-400 block text-3xs uppercase font-mono">{sp('transatlantic')}</span>
                  <span className="text-amber-800 dark:text-amber-300 font-medium">{ethnicDetails[selectedEthnicGroup].diaspora}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* STAGE 2: ECONOMY / INDICATOR MINI-PREVIEW */}
      {stage === 'economy' && (
        <div className="space-y-3">
          {/* Indicator Pills */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveIndicator('gdp')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer border ${
                activeIndicator === 'gdp'
                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700 shadow-xs'
                  : 'bg-white dark:bg-stone-950 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              {sp('btn_gdp')}
            </button>
            <button
              type="button"
              onClick={() => setActiveIndicator('energy')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer border ${
                activeIndicator === 'energy'
                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700 shadow-xs'
                  : 'bg-white dark:bg-stone-950 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              {sp('btn_energy')}
            </button>
            <button
              type="button"
              onClick={() => setActiveIndicator('youth')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer border ${
                activeIndicator === 'youth'
                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700 shadow-xs'
                  : 'bg-white dark:bg-stone-950 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              {sp('btn_youth')}
            </button>
          </div>

          {/* Active Indicator Card */}
          <div className="p-3 rounded-xl bg-white dark:bg-stone-950 border border-emerald-200 dark:border-emerald-800/70 text-xs space-y-1 animate-in fade-in duration-150 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-stone-500 dark:text-stone-400 font-mono text-2xs">
                {indicatorStats[activeIndicator].label}
              </span>
              <span className="text-3xs font-mono font-semibold text-emerald-800 dark:text-emerald-300">
                {indicatorStats[activeIndicator].change}
              </span>
            </div>
            <div className="font-serif font-black text-lg text-stone-900 dark:text-stone-100">
              {indicatorStats[activeIndicator].value}
            </div>
            <p className="text-2xs text-stone-600 dark:text-stone-300 font-normal pt-0.5">
              {indicatorStats[activeIndicator].highlight}
            </p>
          </div>
        </div>
      )}

      {/* STAGE 3: UN GEOSCHEME REGIONS MINI-PREVIEW */}
      {stage === 'future' && (
        <div className="space-y-3">
          {/* 5 Macro-Region Selector */}
          <div className="flex flex-wrap items-center gap-1.5">
            {Object.keys(regionDetails).map((reg) => {
              const isSelected = highlightedZone === reg;
              const locLabel = tOr(regionDetails[reg].labelKey, reg);
              return (
                <button
                  key={reg}
                  type="button"
                  onClick={() => setHighlightedZone(reg)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer border flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200 border-indigo-300 dark:border-indigo-700 shadow-xs'
                      : 'bg-white dark:bg-stone-950 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                >
                  <svg className="w-2 h-2 shrink-0" viewBox="0 0 8 8" aria-hidden="true">
                    <circle cx="4" cy="4" r="4" fill={regionDetails[reg].color} />
                  </svg>
                  <span>{locLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Active Region Highlights */}
          <div className="p-3 rounded-xl bg-white dark:bg-stone-950 border border-indigo-200 dark:border-indigo-800/70 text-xs space-y-1.5 animate-in fade-in duration-150 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <svg className="w-2.5 h-2.5 shrink-0" viewBox="0 0 10 10" aria-hidden="true">
                  <circle cx="5" cy="5" r="5" fill={regionDetails[highlightedZone].color} />
                </svg>
                <span className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100">
                  {tOr(regionDetails[highlightedZone].labelKey, highlightedZone)}
                </span>
              </div>
              <span className="text-3xs font-mono font-semibold text-indigo-800 dark:text-indigo-300">
                {sp('sovereign_states').replace('{n}', String(regionDetails[highlightedZone].nations))}
              </span>
            </div>
            <div className="flex items-center justify-between text-2xs text-stone-600 dark:text-stone-300 pt-0.5">
              <span>{tOr('country.population_label', 'Population')}: <strong className="text-stone-900 dark:text-stone-100 font-semibold">{regionDetails[highlightedZone].pop}</strong></span>
              <span className="text-stone-500 dark:text-stone-400">{sp('key_nodes')} {regionDetails[highlightedZone].capitalNodes}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
