import React, { useMemo, useState } from 'react';
import {
  REGIONAL_ROUTE_FLOWS,
  AFRICAN_ORIGINS_PEOPLE,
  ENSLAVERS_REGISTRY,
} from '../../data/slaveVoyagesData';
import {
  CanonicalVoyage,
  VoyageFilterState,
  DatabaseType,
} from '../../data/slaveVoyagesTypes';
import { AtlasTabList } from '../common/AtlasTabList';
import {
  Compass,
  Users,
  Layers,
  Building2,
  Search,
  Dna,
  Volume2,
  Crown,
} from 'lucide-react';
import { useTOr, useLocaleNamespace, useFormatNumber } from '../../i18n/LanguageContext';
import { atlas } from '../../data/atlas-store';
import {
  resolveModernCountryIso3,
  resolveMotherTongueAudioMatch,
  buildEntityKingdomsRoute,
} from '../../data/atlasCrossLinks';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import { SlaveTradeVoyagesPanel } from './SlaveTradeVoyagesPanel';

export type RegistrySubTab = 'voyages' | 'routes' | 'people' | 'enslavers';

export interface SlaveTradeRegistriesSectionProps {
  activeSubTab: RegistrySubTab;
  onSelectSubTab: (subTab: RegistrySubTab) => void;
  filters: VoyageFilterState;
  onUpdateFilters: (partial: Partial<VoyageFilterState>) => void;
  onResetFilters: () => void;
  onSelectDatabase: (db: DatabaseType) => void;
  onSelectVoyage: (voyage: CanonicalVoyage) => void;
  onNavigateTab?: (tab: string) => void;
}

const REGISTRY_TABS: Array<{ id: RegistrySubTab; key: string; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'voyages', key: 'slave_trade.reg_voyages', label: 'Voyage Logs', icon: Compass },
  { id: 'routes', key: 'slave_trade.reg_routes', label: 'Oceanic Corridors', icon: Layers },
  { id: 'people', key: 'slave_trade.reg_people', label: 'African Origins & Names', icon: Users },
  { id: 'enslavers', key: 'slave_trade.reg_enslavers', label: 'Enslavers & Financiers', icon: Building2 },
];

export const SlaveTradeRegistriesSection: React.FC<SlaveTradeRegistriesSectionProps> = ({
  activeSubTab,
  onSelectSubTab,
  filters,
  onUpdateFilters,
  onResetFilters,
  onSelectDatabase,
  onSelectVoyage,
  onNavigateTab,
}) => {
  const tOr = useTOr();
  const ed = useLocaleNamespace('editorial');
  const fmtNum = useFormatNumber();
  const [peopleSearch, setPeopleSearch] = useState('');
  const [enslaverSearch, setEnslaverSearch] = useState('');

  const filteredPeople = useMemo(() => {
    if (!peopleSearch.trim()) return AFRICAN_ORIGINS_PEOPLE;
    const q = peopleSearch.toLowerCase();
    return AFRICAN_ORIGINS_PEOPLE.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.modernSpelling?.toLowerCase().includes(q) ||
      p.linguisticGroup?.toLowerCase().includes(q) ||
      p.countryOfOrigin?.toLowerCase().includes(q) ||
      p.vesselName.toLowerCase().includes(q)
    );
  }, [peopleSearch]);

  const filteredEnslavers = useMemo(() => {
    if (!enslaverSearch.trim()) return ENSLAVERS_REGISTRY;
    const q = enslaverSearch.toLowerCase();
    return ENSLAVERS_REGISTRY.filter(e =>
      e.name.toLowerCase().includes(q) ||
      e.principalPorts.some(port => port.toLowerCase().includes(q)) ||
      e.primaryNationality.toLowerCase().includes(q)
    );
  }, [enslaverSearch]);

  return (
    <div
      role="tabpanel"
      id="slavetrade-section-panel-registries"
      aria-labelledby="slavetrade-section-tab-registries"
      className="space-y-6"
    >
      {/* Sub-View Segmented Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <AtlasTabList
          ariaLabel={ed('sv_reg.tabs_aria')}
          value={activeSubTab}
          onChange={onSelectSubTab}
          className="flex items-center gap-1 overflow-x-auto no-scrollbar p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
          items={REGISTRY_TABS.map(tab => {
            const Icon = tab.icon;
            return {
              id: tab.id,
              tabId: `slavetrade-reg-tab-${tab.id}`,
              controlsId: `slavetrade-reg-panel-${tab.id}`,
              icon: <Icon className="w-3.5 h-3.5 shrink-0" />,
              label: tOr(tab.key, tab.label),
            };
          })}
          getTabClassName={(_item, isActive) =>
            `px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              isActive
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs font-bold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`
          }
        />

        <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          {tOr('slave_trade.epistemic_view', 'Epistemic view:')} {filters.epistemicMode === 'observed' ? tOr('slave_trade.observed_entries', 'Observed logbook entries') : tOr('slave_trade.imputed_values', 'Observed + Imputed values')}
        </span>
      </div>

      {/* SUB-TAB: VOYAGES */}
      {activeSubTab === 'voyages' && (
        <SlaveTradeVoyagesPanel
          filters={filters}
          onUpdateFilters={onUpdateFilters}
          onResetFilters={onResetFilters}
          onSelectDatabase={onSelectDatabase}
          onSelectVoyage={onSelectVoyage}
        />
      )}

      {/* SUB-TAB: GEOGRAPHIC ROUTES & NETWORKS */}
      {activeSubTab === 'routes' && (
        <div
          role="tabpanel"
          id="slavetrade-reg-panel-routes"
          aria-labelledby="slavetrade-reg-tab-routes"
          className="space-y-6"
        >
          <div className="density-card p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
            <h2 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
              {tOr('slave_trade.corridors_title', 'Primary Atlantic Oceanic Corridors & Transport Volumes')}
            </h2>
            <p className="text-xs text-zinc-500 leading-relaxed">
              {tOr('slave_trade.corridors_desc', 'Synthesized from regional embarkation and disembarkation matrices. West Central Africa to Brazil represents the single largest demographic corridor of the transatlantic trade.')}
            </p>

            <div className="density-grid grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {REGIONAL_ROUTE_FLOWS.map((route) => (
                <div
                  key={route.id}
                  className="density-card-sm p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3 hover:border-emerald-500/50 transition-all"
                >
                  <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
                    <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {route.peakCentury}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-zinc-500">
                      {fmtNum(route.voyagesCount)} {tOr('slave_trade.voyages_unit', 'voyages')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-base font-black text-zinc-900 dark:text-zinc-100">
                    <span>{route.sourceRegion}</span>
                    <span className="text-emerald-500" aria-hidden="true">→</span>
                    <span>{route.targetRegion}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                      <p className="text-3xs text-zinc-400 uppercase font-mono">{tOr('slave_trade.kpi_embarked', 'Captives Embarked')}</p>
                      <p className="text-base font-black font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                        {fmtNum(route.embarkedCount)}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                      <p className="text-3xs text-zinc-400 uppercase font-mono">{tOr('slave_trade.kpi_mortality', 'Middle Passage Mortality')}</p>
                      <p className={`text-base font-black font-mono tabular-nums ${route.avgMortalityRate > 15 ? 'text-rose-500' : 'text-amber-500'}`}>
                        {route.avgMortalityRate}%
                      </p>
                    </div>
                  </div>

                  <div className="text-xs text-zinc-600 dark:text-zinc-400">
                    <strong className="text-zinc-800 dark:text-zinc-200">{tOr('slave_trade.dominant_carriers', 'Dominant Carriers:')}</strong>{' '}
                    {route.primaryCarriers.map(c => `${c.carrier} (${c.percentage}%)`).join(', ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB: AFRICAN ORIGINS & NAMES */}
      {activeSubTab === 'people' && (
        <div
          role="tabpanel"
          id="slavetrade-reg-panel-people"
          aria-labelledby="slavetrade-reg-tab-people"
          className="space-y-6"
        >
          <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <div>
                <h2 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
                  {tOr('slave_trade.origins_title', 'African Origins / Liberated Africans Names Database')}
                </h2>
                <p className="text-xs text-zinc-500">
                  {tOr('slave_trade.origins_desc', 'Recovered personal biographies recorded at Vice-Admiralty and Mixed Commission courts (Freetown, Havana, Rio de Janeiro).')}
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-zinc-400" />
                <input
                  type="text"
                  aria-label={ed('sv_reg.origins_aria')}
                  placeholder={tOr('slave_trade.origins_search_ph', 'Search by African name, language, vessel...')}
                  value={peopleSearch}
                  onChange={(e) => setPeopleSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="density-grid grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredPeople.map((person) => (
                <div
                  key={person.id}
                  className="density-card-sm p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
                        {person.name}
                      </span>
                      {person.modernSpelling && (
                        <span className="text-xs text-zinc-500 font-medium">
                          ({person.modernSpelling})
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {person.arrivalYear}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {([
                      [tOr('slave_trade.linguistic_group', 'Linguistic Group'), `${person.linguisticGroup} (${person.languageFamily})`],
                      [tOr('slave_trade.age_stature', 'Age / Stature'), ed('sv_reg.age_stature_fmt').replace('{age}', String(person.age)).replace('{inches}', String(person.statureInches)).replace('{cm}', String(person.statureCm))],
                      [tOr('slave_trade.vessel_interception', 'Vessel of Interception'), person.vesselName],
                      [tOr('slave_trade.probable_origin', 'Probable Origin'), person.countryOfOrigin],
                    ] as const).map(([lbl, val]) => (
                      <div key={lbl}>
                        <p className="text-3xs font-mono text-zinc-400 uppercase">{lbl}</p>
                        <p className="font-bold text-zinc-800 dark:text-zinc-200">{val}</p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800/80 space-y-2">
                    <p className="text-2xs text-zinc-500 font-serif italic">
                      <strong>{tOr('slave_trade.court_record', 'Court Record:')}</strong> {person.registerName} ({person.courtLocation})
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 text-3xs font-mono">
                      {person.linguisticGroup && (() => {
                        const group = person.linguisticGroup;
                        return (
                          <button
                            type="button"
                            onClick={() =>
                              navigateToAtlasRoute(
                                `ethnic-tree?group=${encodeURIComponent(group)}`,
                                onNavigateTab
                              )
                            }
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50/80 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/50 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                          >
                            <Dna className="w-3 h-3" />
                            <span>{tOr('slave_trade.link_ethnic_tree', 'Ethnic Tree')}</span>
                          </button>
                        );
                      })()}
                      {(() => {
                        const langMatch = resolveMotherTongueAudioMatch(person.linguisticGroup);
                        const route = langMatch
                          ? `languages?lang=${encodeURIComponent(langMatch.id)}`
                          : 'languages';
                        return (
                          <button
                            type="button"
                            onClick={() => navigateToAtlasRoute(route, onNavigateTab)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-teal-50/80 dark:bg-teal-950/40 text-teal-900 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800/50 hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                          >
                            <Volume2 className="w-3 h-3" />
                            <span>{langMatch ? langMatch.language : tOr('slave_trade.link_languages', 'Languages')}</span>
                          </button>
                        );
                      })()}
                      {(() => {
                        const iso3 = resolveModernCountryIso3(person.countryOfOrigin || '');
                        const entity = iso3 ? atlas.getEntity(iso3) : undefined;
                        if (!entity) return null;
                        return (
                          <button
                            type="button"
                            onClick={() => navigateToAtlasRoute(buildEntityKingdomsRoute(entity), onNavigateTab)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 border border-stone-200 dark:border-stone-700 hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                          >
                            <Crown className="w-3 h-3 text-amber-700 dark:text-amber-400" />
                            <span>{tOr('slave_trade.link_kingdoms', 'Kingdoms')}</span>
                          </button>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB: ENSLAVERS & NETWORKS */}
      {activeSubTab === 'enslavers' && (
        <div
          role="tabpanel"
          id="slavetrade-reg-panel-enslavers"
          aria-labelledby="slavetrade-reg-tab-enslavers"
          className="space-y-6"
        >
          <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <div>
                <h2 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
                  {tOr('slave_trade.enslavers_title', 'Enslavers, Voyage Financiers & Captains Registry')}
                </h2>
                <p className="text-xs text-zinc-500">
                  {tOr('slave_trade.enslavers_desc', 'Documenting merchants, syndicates, and investors who financed and commanded slave trading vessels.')}
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-zinc-400" />
                <input
                  type="text"
                  aria-label={ed('sv_reg.enslavers_aria')}
                  placeholder={tOr('slave_trade.enslavers_search_ph', 'Search enslaver, port, nation...')}
                  value={enslaverSearch}
                  onChange={(e) => setEnslaverSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="density-grid grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredEnslavers.map((ens) => (
                <div
                  key={ens.id}
                  className="density-card-sm p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
                      {ens.name}
                    </h3>
                    <span className="text-xs font-mono font-bold tabular-nums text-zinc-500">
                      {ens.activeYears[0]}–{ens.activeYears[1]}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-2xs font-mono text-zinc-600 dark:text-zinc-400">
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">{ens.primaryNationality}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ens.roles.join(' · ')}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-3xs font-mono text-zinc-400 uppercase">{tOr('slave_trade.voyages_financed', 'Voyages Financed')}</p>
                      <p className="font-bold text-zinc-800 dark:text-zinc-200">{ens.voyagesCount} {tOr('slave_trade.transatlantic_voyages_unit', 'transatlantic voyages')}</p>
                    </div>
                    <div>
                      <p className="text-3xs font-mono text-zinc-400 uppercase">{tOr('slave_trade.captives_trafficked', 'Captives Trafficked')}</p>
                      <p className="font-bold text-zinc-800 dark:text-zinc-200">{fmtNum(ens.totalCaptivesHandled)} {tOr('slave_trade.souls_unit', 'souls')}</p>
                    </div>
                  </div>

                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {ens.historicalNotes}
                  </p>

                  <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800/80 text-2xs text-zinc-500 font-serif italic">
                    <strong>{tOr('slave_trade.source_label', 'Source:')}</strong> {ens.biographicalSource}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SlaveTradeRegistriesSection;
