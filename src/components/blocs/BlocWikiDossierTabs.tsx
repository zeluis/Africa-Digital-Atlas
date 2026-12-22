import React from 'react';
import {
  BookOpen,
  Compass,
  Globe,
  Landmark,
  Scale,
  ShieldCheck,
  Trees,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AtlasTabList } from '../common/AtlasTabList';
import type { BlocWikiDossier } from '../../data/wikipediaBlocAtlas';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';

export type BlocWikiTabId = 'overview' | 'indicators' | 'demographics' | 'geography' | 'landmarks' | 'institutions';

export interface BlocWikiDossierTabsProps {
  activeWikiTab: BlocWikiTabId;
  onChangeTab: (tab: BlocWikiTabId) => void;
  wikiDossier?: BlocWikiDossier;
}

export const BlocWikiDossierTabs: React.FC<BlocWikiDossierTabsProps> = ({
  activeWikiTab,
  onChangeTab,
  wikiDossier,
}) => {
  const tOr = useTOr();
  const _ed = useLocaleNamespace('editorial');
  const w = (k: string) => _ed(`bwt.${k}`);
  return (
  <div className="border-t border-zinc-200/80 dark:border-zinc-800 pt-5 space-y-4">
    <div className="flex items-center justify-between flex-wrap gap-2">
      <AtlasTabList
        ariaLabel={w('tabs_aria')}
        value={activeWikiTab}
        onChange={onChangeTab}
        className="flex items-center gap-1.5 p-1 rounded-2xl bg-zinc-100/90 dark:bg-zinc-800/90 overflow-x-auto custom-scrollbar max-w-full"
        items={[
          { id: 'overview' as const, label: w('tab_overview'), icon: <BookOpen className="w-3.5 h-3.5" /> },
          { id: 'indicators' as const, label: w('tab_indicators'), icon: <TrendingUp className="w-3.5 h-3.5" /> },
          { id: 'demographics' as const, label: w('tab_demographics'), icon: <Users className="w-3.5 h-3.5" /> },
          { id: 'geography' as const, label: w('tab_geography'), icon: <Compass className="w-3.5 h-3.5" /> },
          { id: 'landmarks' as const, label: w('tab_landmarks'), icon: <Trees className="w-3.5 h-3.5" /> },
          { id: 'institutions' as const, label: w('tab_institutions'), icon: <Scale className="w-3.5 h-3.5" /> },
        ].map(t => ({
          ...t,
          tabId: `bloc-tab-${t.id}`,
          controlsId: `bloc-panel-${t.id}`,
        }))}
        getTabClassName={(_item, isActive) =>
          `flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
            isActive
              ? 'bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 shadow-xs font-bold'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
          }`
        }
        renderItem={({ item, isActive }) => (
          <>
            <span className={isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-400'}>
              {item.icon}
            </span>
            <span>{item.label}</span>
          </>
        )}
      />
    </div>

    {/* Tab Content Display */}
    <div
      role="tabpanel"
      id={`bloc-panel-${activeWikiTab}`}
      aria-labelledby={`bloc-tab-${activeWikiTab}`}
      className="p-4 rounded-2xl bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800 min-h-[140px]"
    >
      {!wikiDossier && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400 py-4">
          {w('loading')}
        </p>
      )}
      {wikiDossier && activeWikiTab === 'overview' && (
        <div className="space-y-3">
          <div className="space-y-2">
            {wikiDossier.summaryNarrative.map((para, idx) => (
              <p key={idx} className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {para}
              </p>
            ))}
          </div>
        </div>
      )}

      {wikiDossier && activeWikiTab === 'indicators' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5 p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
            <div className="font-mono text-3xs uppercase font-bold text-zinc-500">{w('customs_union')}</div>
            <div className="font-bold text-zinc-900 dark:text-zinc-100">{wikiDossier.indicators.customsUnionStatus}</div>
          </div>
          <div className="space-y-1.5 p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
            <div className="font-mono text-3xs uppercase font-bold text-zinc-500">{w('trade_score')}</div>
            <div className="font-bold text-zinc-900 dark:text-zinc-100">{wikiDossier.indicators.tradeIntegrationScore}</div>
          </div>
          <div className="space-y-1.5 p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
            <div className="font-mono text-3xs uppercase font-bold text-zinc-500">{w('intra_share')}</div>
            <div className="font-bold text-emerald-700 dark:text-emerald-400 font-mono">{wikiDossier.indicators.intraBlocTradeShare}</div>
          </div>
          <div className="space-y-1.5 p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
            <div className="font-mono text-3xs uppercase font-bold text-zinc-500">{w('monetary')}</div>
            <div className="font-bold text-zinc-900 dark:text-zinc-100">{wikiDossier.indicators.monetaryFramework}</div>
          </div>
          <div className="sm:col-span-2 space-y-1.5 p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
            <div className="font-mono text-3xs uppercase font-bold text-zinc-500">{w('econ_pillars')}</div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {wikiDossier.indicators.keyEconomicPillars.map((pillar, i) => (
                <span key={i} className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold text-xs border border-emerald-200/60 dark:border-emerald-800/50">
                  {pillar}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {wikiDossier && activeWikiTab === 'demographics' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
          <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
            <div className="text-3xs uppercase font-mono font-bold text-zinc-500">{tOr('country.population_label', 'Population')}</div>
            <div className="text-lg font-black text-zinc-950 dark:text-white mt-1 font-mono">{wikiDossier.demographics.estimatedPopulation}</div>
            <div className="text-3xs text-zinc-500 mt-1">{w('regional_est')}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
            <div className="text-3xs uppercase font-mono font-bold text-zinc-500">{w('urbanization')}</div>
            <div className="text-lg font-black text-indigo-700 dark:text-indigo-400 mt-1 font-mono">{wikiDossier.demographics.urbanizationRate}</div>
            <div className="text-3xs text-zinc-500 mt-1">{w('urban_hubs')}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
            <div className="text-3xs uppercase font-mono font-bold text-zinc-500">{w('median_age')}</div>
            <div className="text-lg font-black text-teal-700 dark:text-teal-400 mt-1 font-mono">{wikiDossier.demographics.medianAge}</div>
            <div className="text-3xs text-zinc-500 mt-1">{w('demo_profile')}</div>
          </div>
          <div className="sm:col-span-3 p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-2">
            <div className="text-3xs uppercase font-mono font-bold text-zinc-500">{w('ethno_phyla')}</div>
            <div className="flex flex-wrap gap-2">
              {wikiDossier.demographics.majorEthnolinguisticPhyla.map((phylum, i) => (
                <span key={i} className="px-3 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-medium">
                  {phylum}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {wikiDossier && activeWikiTab === 'geography' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
            <div className="text-3xs uppercase font-mono font-bold text-zinc-500">{w('land_territory')}</div>
            <div className="text-base font-black text-zinc-950 dark:text-white mt-1 font-mono">{wikiDossier.geography.landAreaKm2Formatted}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
            <div className="text-3xs uppercase font-mono font-bold text-zinc-500">{w('climate_zones')}</div>
            <div className="font-semibold text-zinc-800 dark:text-zinc-200 mt-1">{wikiDossier.geography.climateZones.join(', ')}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
            <div className="text-3xs uppercase font-mono font-bold text-zinc-500">{w('waterways')}</div>
            <ul className="list-disc list-inside space-y-0.5 text-zinc-700 dark:text-zinc-300">
              {wikiDossier.geography.majorWaterways.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
            <div className="text-3xs uppercase font-mono font-bold text-zinc-500">{w('biomes')}</div>
            <ul className="list-disc list-inside space-y-0.5 text-zinc-700 dark:text-zinc-300">
              {wikiDossier.geography.dominantBiomes.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {wikiDossier && activeWikiTab === 'landmarks' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
            <div className="text-3xs uppercase font-mono font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <Trees className="w-3.5 h-3.5" />
              <span>{w('reserves')}</span>
            </div>
            <ul className="list-disc list-inside space-y-1 text-zinc-700 dark:text-zinc-300">
              {wikiDossier.landmarksEcology.transboundaryReserves.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
            <div className="text-3xs uppercase font-mono font-bold text-blue-700 dark:text-blue-400 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              <span>{w('unesco_bio')}</span>
            </div>
            <ul className="list-disc list-inside space-y-1 text-zinc-700 dark:text-zinc-300">
              {wikiDossier.landmarksEcology.unescoBiospheres.map((u, i) => (
                <li key={i}>{u}</li>
              ))}
            </ul>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
            <div className="text-3xs uppercase font-mono font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
              <Landmark className="w-3.5 h-3.5" />
              <span>{w('notable_landmarks')}</span>
            </div>
            <ul className="list-disc list-inside space-y-1 text-zinc-700 dark:text-zinc-300">
              {wikiDossier.landmarksEcology.notableLandmarks.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ul>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
            <div className="text-3xs uppercase font-mono font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{w('eco_pressures')}</span>
            </div>
            <ul className="list-disc list-inside space-y-1 text-zinc-700 dark:text-zinc-300">
              {wikiDossier.landmarksEcology.ecologicalThreats.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {wikiDossier && activeWikiTab === 'institutions' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
            <div className="text-3xs uppercase font-mono font-bold text-zinc-500">{w('exec_organs')}</div>
            <ul className="list-disc list-inside space-y-1 text-zinc-700 dark:text-zinc-300">
              {wikiDossier.institutionsTreaties.executiveOrgans.map((o, i) => (
                <li key={i}>{o}</li>
              ))}
            </ul>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
            <div className="text-3xs uppercase font-mono font-bold text-zinc-500">{w('parl_bodies')}</div>
            <ul className="list-disc list-inside space-y-1 text-zinc-700 dark:text-zinc-300">
              {wikiDossier.institutionsTreaties.parliamentaryOrJudicialBodies.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
            <div className="text-3xs uppercase font-mono font-bold text-zinc-500">{w('dev_banks')}</div>
            <ul className="list-disc list-inside space-y-1 text-zinc-700 dark:text-zinc-300">
              {wikiDossier.institutionsTreaties.financialInstitutions.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
            <div className="text-3xs uppercase font-mono font-bold text-zinc-500">{w('protocols')}</div>
            <ul className="list-disc list-inside space-y-1 text-zinc-700 dark:text-zinc-300">
              {wikiDossier.institutionsTreaties.landmarkAgreements.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  </div>
  );
};

export default BlocWikiDossierTabs;
