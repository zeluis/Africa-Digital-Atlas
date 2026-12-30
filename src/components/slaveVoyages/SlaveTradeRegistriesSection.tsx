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
  AfricanEmbarkationRegion,
  AmericanDisembarkationRegion,
  CarrierNationality,
} from '../../data/slaveVoyagesTypes';
import { filterVoyages, DEFAULT_FILTERS } from '../../services/slaveVoyagesApi';
import { AtlasTabList } from '../common/AtlasTabList';
import { AtlasSelect } from '../common/AtlasSelect';
import {
  Compass,
  Users,
  Layers,
  Building2,
  Search,
  Filter,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Dna,
  Volume2,
  Crown,
} from 'lucide-react';
import { m } from 'motion/react';
import { SPRING_TACTILE, usePrefersReducedMotion } from '../../utils/motion';
import { useTOr, useLocaleNamespace, useFormatNumber } from '../../i18n/LanguageContext';
import { atlas } from '../../data/atlas-store';
import {
  resolveModernCountryIso3,
  resolveMotherTongueAudioMatch,
  buildEntityKingdomsRoute,
} from '../../data/atlasCrossLinks';
import { navigateToAtlasRoute } from '../../utils/urlRouting';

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
  const prefersReducedMotion = usePrefersReducedMotion();
  const tOr = useTOr();
  const ed = useLocaleNamespace('editorial');
  const fmtNum = useFormatNumber();
  const [peopleSearch, setPeopleSearch] = useState('');
  const [enslaverSearch, setEnslaverSearch] = useState('');
  const [showMobileVoyageFilters, setShowMobileVoyageFilters] = useState(false);

  const filterResult = useMemo(() => filterVoyages(filters), [filters]);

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
        <div
          role="tabpanel"
          id="slavetrade-reg-panel-voyages"
          aria-labelledby="slavetrade-reg-tab-voyages"
          className="space-y-6"
        >
          {/* Multi-Parameter Filters Toolbar */}
          <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h2 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
                  {tOr('slave_trade.filter_engine', 'Voyage Filter & Search Engine')}
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowMobileVoyageFilters(prev => !prev)}
                  className="md:hidden inline-flex items-center gap-1 text-xs font-semibold text-zinc-700 dark:text-zinc-300 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 cursor-pointer"
                >
                  <span>{showMobileVoyageFilters ? tOr('slave_trade.hide_filters', 'Hide Filters') : tOr('slave_trade.show_filters', 'Filters')}</span>
                  {showMobileVoyageFilters ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onResetFilters) onResetFilters();
                    else onUpdateFilters(DEFAULT_FILTERS);
                  }}
                  className="text-xs text-zinc-500 hover:text-emerald-600 dark:hover:text-emerald-400 font-mono font-bold transition-colors cursor-pointer"
                >
                  {tOr('heritage.reset_filters', 'Reset Filters')}
                </button>
              </div>
            </div>

            {/* Unified Database Selectors */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-ink-warm-light dark:bg-zinc-950 border border-parchment-sand dark:border-zinc-800">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono text-stone-500 dark:text-zinc-400 font-bold uppercase">{tOr('slave_trade.database_label', 'Database:')}</span>
                <div className="inline-flex flex-wrap p-1 rounded-xl bg-[#E8DFCE] dark:bg-zinc-900 border border-parchment-sand dark:border-zinc-800 text-xs font-medium">
                  {[
                    { id: 'consolidated', label: tOr('slave_trade.db_consolidated', 'Consolidated') },
                    { id: 'transatlantic', label: tOr('slave_trade.db_transatlantic', 'Trans-Atlantic (36,108)') },
                    { id: 'intra_american', label: tOr('slave_trade.db_intra', 'Intra-American (11,432)') }
                  ].map(db => {
                    const isActive = filters.database === db.id;
                    return (
                      <button
                        key={db.id}
                        type="button"
                        onClick={() => onSelectDatabase(db.id as DatabaseType)}
                        className={`relative px-3 py-1.5 rounded-lg transition-colors cursor-pointer select-none ${
                          isActive
                            ? 'text-white font-bold'
                            : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                        }`}
                      >
                        {isActive && (
                          prefersReducedMotion ? (
                            <span className="absolute inset-0 rounded-lg bg-orange-700 shadow-xs" aria-hidden="true" />
                          ) : (
                            <m.div
                              layoutId="slaveVoyagesDbPill"
                              className="absolute inset-0 rounded-lg bg-orange-700 shadow-xs"
                              transition={SPRING_TACTILE}
                            />
                          )
                        )}
                        <span className="relative z-10">{db.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                role="status"
                aria-live="polite"
                className="text-xs font-mono tabular-nums text-stone-500 dark:text-zinc-400"
              >
                {tOr('slave_trade.matches_label', 'Matches:')} <strong className="text-orange-700 dark:text-emerald-400">{fmtNum(filterResult.totalMatches)}</strong> {tOr('slave_trade.curated_voyages', 'curated voyages')}
              </div>
            </div>

            {/* Filter Grid */}
            <div className={`${showMobileVoyageFilters ? 'block' : 'hidden md:block'} space-y-4`}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="sv-vessel-search" className="text-xs font-mono text-zinc-500 uppercase font-bold">
                    {tOr('slave_trade.vessel_captain_port', 'Vessel / Captain / Port')}
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-zinc-400" />
                    <input
                      id="sv-vessel-search"
                      type="text"
                      placeholder={tOr('slave_trade.vessel_search_ph', 'Search Brooks, Amistad, Luanda...')}
                      value={filters.vesselSearch}
                      onChange={(e) => onUpdateFilters({ vesselSearch: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                {[
                  {
                    id: 'sv-embark-region',
                    label: tOr('slave_trade.african_embarkation', 'African Embarkation'),
                    aria: ed('sv_reg.embark_aria'),
                    value: filters.embarkationRegions[0] || '',
                    onChange: (val: string) => onUpdateFilters({ embarkationRegions: val ? [val as AfricanEmbarkationRegion] : [] }),
                    allLabel: tOr('slave_trade.all_coasts', 'All African Coasts'),
                    options: [
                      ['West Central Africa', ed('sv_reg.emb_wca')],
                      ['Bight of Benin', ed('sv_reg.emb_benin')],
                      ['Bight of Biafra', ed('sv_reg.emb_biafra')],
                      ['Gold Coast', ed('sv_reg.emb_gold')],
                      ['Senegambia', ed('sv_reg.emb_senegambia')],
                      ['Sierra Leone', ed('sv_reg.emb_sierra')],
                      ['Southeast Africa & Indian Ocean', ed('sv_reg.emb_sea')],
                    ],
                  },
                  {
                    id: 'sv-disembark-region',
                    label: tOr('slave_trade.american_landing', 'American Landing Zone'),
                    aria: ed('sv_reg.disembark_aria'),
                    value: filters.disembarkationRegions[0] || '',
                    onChange: (val: string) => onUpdateFilters({ disembarkationRegions: val ? [val as AmericanDisembarkationRegion] : [] }),
                    allLabel: tOr('slave_trade.all_landings', 'All American Landing Zones'),
                    options: [
                      ['Brazil', ed('sv_reg.dis_brazil')],
                      ['British Caribbean', ed('sv_reg.dis_brit_carib')],
                      ['French Caribbean', ed('sv_reg.dis_fr_carib')],
                      ['Spanish Americas', ed('sv_reg.dis_span_am')],
                      ['Mainland North America (USA)', ed('sv_reg.dis_usa')],
                      ['Dutch Caribbean & Guianas', ed('sv_reg.dis_dutch')],
                      ['Danish West Indies', ed('sv_reg.dis_danish')],
                    ],
                  },
                  {
                    id: 'sv-carrier',
                    label: tOr('slave_trade.carrier_nat', 'Carrier Nationality'),
                    aria: ed('sv_reg.carrier_aria'),
                    value: filters.carriers[0] || '',
                    onChange: (val: string) => onUpdateFilters({ carriers: val ? [val as CarrierNationality] : [] }),
                    allLabel: tOr('slave_trade.all_carriers', 'All Imperial Carriers'),
                    options: [
                      ['Portugal / Brazil', ed('sv_reg.car_pt_br')],
                      ['Great Britain', ed('sv_reg.car_gb')],
                      ['France', ed('sv_reg.car_fr')],
                      ['Spain / Uruguay', ed('sv_reg.car_es_uy')],
                      ['Netherlands', ed('sv_reg.car_nl')],
                      ['United States', ed('sv_reg.car_us')],
                      ['Denmark / Baltic', ed('sv_reg.car_dk')],
                    ],
                  },
                ].map((sel) => (
                  <div key={sel.id} className="space-y-1.5">
                    <label htmlFor={sel.id} className="text-xs font-mono text-zinc-500 uppercase font-bold">
                      {sel.label}
                    </label>
                    <AtlasSelect
                      id={sel.id}
                      aria-label={sel.aria}
                      value={sel.value}
                      onChange={(e) => sel.onChange(e.target.value)}
                      accent="emerald"
                      size="sm"
                      className="w-full font-medium"
                    >
                      <option value="">{sel.allLabel}</option>
                      {sel.options.map(([v, txt]) => (
                        <option key={v} value={v}>{txt}</option>
                      ))}
                    </AtlasSelect>
                  </div>
                ))}
              </div>

              {/* Interactive Toggles, Year Range & Min Mortality */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-700 dark:text-zinc-300">
                  {([
                    [filters.onlyResistanceRebellions, (checked: boolean) => onUpdateFilters({ onlyResistanceRebellions: checked }), tOr('slave_trade.rebellions_only', 'Rebellions / Insurrections Only')],
                    [filters.post1808IllicitOnly, (checked: boolean) => onUpdateFilters({ post1808IllicitOnly: checked }), tOr('slave_trade.illicit_only', 'Post-1808 Illicit Trade Only')],
                  ] as const).map(([checked, onToggle, label]) => (
                    <label key={label} className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => onToggle(e.target.checked)}
                        className="accent-emerald-500 rounded"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-zinc-600 dark:text-zinc-400">
                  <label className="flex items-center gap-1.5">
                    <span>{tOr('slave_trade.year_from', 'From')}</span>
                    <input
                      type="number"
                      min={1514}
                      max={filters.yearRange[1]}
                      value={filters.yearRange[0]}
                      onChange={(e) => {
                        const val = Math.max(1514, Math.min(filters.yearRange[1], Number(e.target.value) || 1514));
                        onUpdateFilters({ yearRange: [val, filters.yearRange[1]] });
                      }}
                      aria-label={ed('sv_reg.year_from_aria')}
                      className="w-20 px-2 py-1 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 tabular-nums"
                    />
                  </label>
                  <label className="flex items-center gap-1.5">
                    <span>{tOr('slave_trade.year_to', 'To')}</span>
                    <input
                      type="number"
                      min={filters.yearRange[0]}
                      max={1866}
                      value={filters.yearRange[1]}
                      onChange={(e) => {
                        const val = Math.min(1866, Math.max(filters.yearRange[0], Number(e.target.value) || 1866));
                        onUpdateFilters({ yearRange: [filters.yearRange[0], val] });
                      }}
                      aria-label={ed('sv_reg.year_to_aria')}
                      className="w-20 px-2 py-1 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 tabular-nums"
                    />
                  </label>
                  <label className="flex items-center gap-1.5">
                    <span>{tOr('slave_trade.min_mort', 'Min Mort. %')}</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={filters.minMortalityRate}
                      onChange={(e) => onUpdateFilters({ minMortalityRate: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })}
                      aria-label={ed('sv_reg.min_mort_aria')}
                      className="w-16 px-2 py-1 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 tabular-nums"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Voyages Data List (Cards on Mobile, Table on Desktop) */}
          <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 bg-zinc-50/50 dark:bg-zinc-950/50">
              <span className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100">
                {tOr('slave_trade.matching_voyages', 'Matching Voyages')} ({filterResult.totalMatches} {tOr('slave_trade.records_unit', 'records')})
              </span>
              <span className="text-xs text-zinc-500">
                {tOr('slave_trade.select_voyage_hint', 'Select any voyage to inspect the full academic dossier')}
              </span>
            </div>

            {/* Mobile Stacked Cards */}
            <div className="md:hidden divide-y divide-zinc-200 dark:divide-zinc-800">
              {filterResult.voyages.map((v) => {
                const embarkedVal = filters.epistemicMode === 'observed'
                  ? (v.enslaved.embarkedObserved != null ? fmtNum(v.enslaved.embarkedObserved) : tOr('slave_trade.unrecorded', 'Unrecorded'))
                  : fmtNum(v.enslaved.embarkedImputed);
                const mortalityVal = filters.epistemicMode === 'observed'
                  ? (v.enslaved.mortalityObserved != null ? `${v.enslaved.mortalityObserved}%` : '—')
                  : `${v.enslaved.mortalityRateImputed}%`;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => onSelectVoyage(v)}
                    className="w-full p-4 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors space-y-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{v.vessel.name}</span>
                      <span className="font-mono font-bold text-xs text-zinc-700 dark:text-zinc-300 tabular-nums">
                        {v.dates.departureYear} · {v.carrier.nationality}
                      </span>
                    </div>
                    <div className="text-xs text-zinc-600 dark:text-zinc-400">
                      {v.itinerary.principalPlaceOfSlavePurchase.name} → {v.itinerary.principalPlaceOfSlaveLanding.name}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-2xs font-mono tabular-nums text-zinc-500">
                      <span>{tOr('slave_trade.col_embarked_short', 'Embarked')}: <strong className="text-zinc-900 dark:text-zinc-100">{embarkedVal}</strong></span>
                      <span aria-hidden="true">·</span>
                      <span>{tOr('slave_trade.col_mortality_short', 'Mortality')}: <strong className={v.enslaved.mortalityRateImputed > 15 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}>{mortalityVal}</strong></span>
                      {v.resistance.hasRebellion && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-rose-600 dark:text-rose-400 font-bold">{tOr('slave_trade.revolt_documented', 'Revolt documented')}</span>
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-100/70 dark:bg-zinc-950 font-mono uppercase text-3xs text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
                  <tr>
                    <th className="py-3 px-4">{tOr('slave_trade.col_year', 'Year')}</th>
                    <th className="py-3 px-4">{tOr('slave_trade.col_vessel_rig', 'Vessel & Rig')}</th>
                    <th className="py-3 px-4">{tOr('slave_trade.col_carrier', 'Carrier')}</th>
                    <th className="py-3 px-4">{tOr('slave_trade.col_purchase_africa', 'Purchase Place (Africa)')}</th>
                    <th className="py-3 px-4">{tOr('slave_trade.col_landing_americas', 'Landing Place (Americas)')}</th>
                    <th className="py-3 px-4 text-right">{tOr('slave_trade.col_embarked_short', 'Embarked')}</th>
                    <th className="py-3 px-4 text-right">{tOr('slave_trade.col_disembarked_short', 'Disembarked')}</th>
                    <th className="py-3 px-4 text-right">{tOr('slave_trade.col_mortality_short', 'Mortality')}</th>
                    <th className="py-3 px-4 text-center">{tOr('slave_trade.col_resistance', 'Resistance')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-zinc-800 dark:text-zinc-200">
                  {filterResult.voyages.map((v) => {
                    const isObserved = filters.epistemicMode === 'observed';
                    const embarkedStr = isObserved
                      ? (v.enslaved.embarkedObserved != null ? fmtNum(v.enslaved.embarkedObserved) : '—')
                      : fmtNum(v.enslaved.embarkedImputed);
                    const disembarkedStr = isObserved
                      ? (v.enslaved.disembarkedObserved != null ? fmtNum(v.enslaved.disembarkedObserved) : '—')
                      : fmtNum(v.enslaved.disembarkedImputed);
                    const mortalityNum = isObserved ? v.enslaved.mortalityObserved : v.enslaved.mortalityRateImputed;
                    return (
                      <tr
                        key={v.id}
                        tabIndex={0}
                        onClick={() => onSelectVoyage(v)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectVoyage(v);
                          }
                        }}
                        className="hover:bg-emerald-500/5 dark:hover:bg-emerald-500/10 cursor-pointer transition-colors group focus-visible:outline-none focus-visible:bg-amber-500/10"
                      >
                        <td className="py-3 px-4 font-mono font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
                          {v.dates.departureYear}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                            {v.vessel.name}
                          </div>
                          <div className="text-3xs text-zinc-500">
                            {v.vessel.rig || ed('sv_reg.sailing_ship')} · {v.vessel.tonnage ? ed('sv_reg.tons_fmt').replace('{tons}', String(v.vessel.tonnage)) : ed('sv_reg.imputed_tonnage')}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <span>{v.carrier.flag}</span>
                            <span className="font-medium">{v.carrier.nationality}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-zinc-800 dark:text-zinc-200">
                            {v.itinerary.principalPlaceOfSlavePurchase.name}
                          </div>
                          <div className="text-3xs text-zinc-500">
                            {v.itinerary.principalPlaceOfSlavePurchase.region}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-zinc-800 dark:text-zinc-200">
                            {v.itinerary.principalPlaceOfSlaveLanding.name}
                          </div>
                          <div className="text-3xs text-zinc-500">
                            {v.itinerary.principalPlaceOfSlaveLanding.region}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
                          {embarkedStr}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                          {disembarkedStr}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold tabular-nums">
                          {mortalityNum != null ? (
                            <span className={mortalityNum > 15 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}>
                              {mortalityNum}%
                            </span>
                          ) : (
                            <span className="text-zinc-400">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {v.resistance.hasRebellion ? (
                            <span className="inline-flex items-center gap-1 text-2xs font-bold text-rose-700 dark:text-rose-300">
                              <ShieldAlert className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                              <span>{tOr('slave_trade.revolt_short', 'Revolt')}</span>
                            </span>
                          ) : (
                            <span className="text-zinc-400 font-mono text-2xs">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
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
