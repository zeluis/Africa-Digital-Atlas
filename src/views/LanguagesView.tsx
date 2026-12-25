import React, { useState, useMemo, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { useAtlasEntities } from '../hooks/useAtlasExtendedLoaded';
import { COUNTRY_HEADER_DATA, useCountryHeaderDataLoaded } from '../data/countryHeaderData';
import { getRegionTonalPalette } from '../data/unGeoschemeColors';
import { useCountrySilhouettesLoaded } from '../data/countrySilhouettes';
import {
  Sparkles,
  Layers,
  Radio,
  ArrowRightLeft,
} from 'lucide-react';
import { VoiceWelcomeFab } from '../components/VoiceWelcomeFab';
import { LANGUAGE_FAMILY_GREETINGS } from '../utils/africanLanguageGreetings';
import { AFRICAN_MOTHER_TONGUES, useMotherTonguesAudioLoaded } from '../data/motherTonguesAudioData';
import { MotherTonguesWaveformScrubber } from '../components/MotherTonguesWaveformScrubber';
import { useAfricanTypologyLoaded } from '../data/africanLinguisticTypology';
const LinguisticTypologyComparator = lazyWithRetry(
  () => import('../components/languages/LinguisticTypologyComparator').then(m => ({ default: m.LinguisticTypologyComparator })),
  'LinguisticTypologyComparator'
);
const LanguagesCountriesMatrix = lazyWithRetry(
  () => import('../components/languages/LanguagesCountriesMatrix').then(m => ({ default: m.LanguagesCountriesMatrix })),
  'LanguagesCountriesMatrix'
);
const LanguagesTypologyLab = lazyWithRetry(
  () => import('../components/languages/LanguagesTypologyLab').then(m => ({ default: m.LanguagesTypologyLab })),
  'LanguagesTypologyLab'
);
import { navigateToAtlasRoute } from '../utils/urlRouting';
import { m } from 'motion/react';
import { SPRING_TACTILE, AnimatedTabPanel, usePrefersReducedMotion } from '../utils/motion';
import { AtlasTabList } from '../components/common/AtlasTabList';
import { useDensity } from '../contexts/DensityContext';
import { useTOr, useLocaleNamespace } from '../i18n/LanguageContext';

import {
  LANGUAGE_FAMILIES,
  INDIGENOUS_LINGUA_FRANCAS,
  FAMILY_ETHNIC_SEED,
  UN_REGION_LIST,
  useLanguagesCatalogLoaded,
} from '../components/languages/languagesCatalog';

interface LanguagesViewProps {
  onSelectCountry: (entityId: string) => void;
  initialLanguageId?: string;
  onSelectLanguage?: (langId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

type LangSubTab = 'families' | 'waveforms' | 'comparator' | 'typology' | 'lingua-francas' | 'countries';
type LangPrimaryGroup = 'families' | 'phonetics-labs' | 'lingua-francas' | 'countries';

const LANG_TAB_TO_GROUP: Record<LangSubTab, LangPrimaryGroup> = {
  families: 'families',
  waveforms: 'phonetics-labs',
  comparator: 'phonetics-labs',
  typology: 'phonetics-labs',
  'lingua-francas': 'lingua-francas',
  countries: 'countries',
};

export const LanguagesView: React.FC<LanguagesViewProps> = ({
  onSelectCountry,
  initialLanguageId,
  onSelectLanguage,
  onNavigateTab
}) => {
  useCountrySilhouettesLoaded();
  const languagesCatalogLoaded = useLanguagesCatalogLoaded();
  const motherTonguesLoaded = useMotherTonguesAudioLoaded();
  const typologyLoaded = useAfricanTypologyLoaded();
  const prefersReducedMotion = usePrefersReducedMotion();
  const { density } = useDensity();
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  const resolvedInitialLang = initialLanguageId && AFRICAN_MOTHER_TONGUES[initialLanguageId] ? initialLanguageId : 'yoruba';
  const [activeTab, setActiveTab] = useState<LangSubTab>(() =>
    initialLanguageId && AFRICAN_MOTHER_TONGUES[initialLanguageId] ? 'waveforms' : 'families'
  );
  const [lastLabTab, setLastLabTab] = useState<'waveforms' | 'comparator' | 'typology'>('waveforms');
  const headerLoaded = useCountryHeaderDataLoaded();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFamilyId, setSelectedFamilyId] = useState<string>('niger-congo');
  const [activeWaveformLangId, setActiveWaveformLangId] = useState<string>(resolvedInitialLang);
  const [selectedTypologyId, setSelectedTypologyId] = useState<string>('clicks');

  React.useEffect(() => {
    if (initialLanguageId && AFRICAN_MOTHER_TONGUES[initialLanguageId]) {
      setActiveWaveformLangId(initialLanguageId);
      setActiveTab('waveforms');
    }
  }, [initialLanguageId, motherTonguesLoaded]);

  const allEntities = useAtlasEntities();

  // Filter countries by language search
  const filteredCountries = useMemo(() => {
    if (!searchQuery) return allEntities;
    const q = searchQuery.toLowerCase();
    return allEntities.filter(entity => {
      const meta = COUNTRY_HEADER_DATA[entity.id];
      const nameMatch = entity.name.toLowerCase().includes(q);
      const officialMatch = meta?.languages.official.some(l => l.toLowerCase().includes(q));
      const spokenMatch = meta?.languages.mostSpoken.some(l => l.toLowerCase().includes(q));
      return nameMatch || officialMatch || spokenMatch;
    });
  }, [allEntities, searchQuery, headerLoaded]);

  const activeGroup = LANG_TAB_TO_GROUP[activeTab];

  const handleSelectWaveformLang = (langId: string) => {
    setActiveWaveformLangId(langId);
    onSelectLanguage?.(langId);
  };

  const selectSubTab = (tab: LangSubTab) => {
    setActiveTab(tab);
    if (tab === 'waveforms' || tab === 'comparator' || tab === 'typology') {
      setLastLabTab(tab);
    }
  };

  const selectPrimaryGroup = (group: LangPrimaryGroup) => {
    if (group === 'phonetics-labs') {
      setActiveTab(lastLabTab);
    } else {
      setActiveTab(group);
    }
  };

  const primaryGroups: { id: LangPrimaryGroup; label: string; icon: React.ReactNode }[] = [
    { id: 'families', label: tOr('languages.tab_families', 'Language Families (6)'), icon: null },
    { id: 'phonetics-labs', label: tOr('languages.tab_labs', 'Phonetics & Typology Labs'), icon: <Radio className="w-3.5 h-3.5" /> },
    { id: 'lingua-francas', label: tOr('languages.tab_lingua_francas', 'Major Lingua Francas'), icon: null },
    { id: 'countries', label: tOr('languages.tab_countries', 'Country Matrix (54)'), icon: null },
  ];

  const labSubTabs: { id: 'waveforms' | 'comparator' | 'typology'; label: string; icon: React.ReactNode }[] = [
    { id: 'waveforms', label: `${tOr('languages.sub_waveforms', 'Waveform Lab')} (${Object.keys(AFRICAN_MOTHER_TONGUES).length})`, icon: <Radio className="w-3.5 h-3.5" /> },
    { id: 'comparator', label: tOr('languages.sub_comparator', 'Typology Comparator'), icon: <ArrowRightLeft className="w-3.5 h-3.5" /> },
    { id: 'typology', label: tOr('languages.sub_typology', 'Phonemic & Typology Lab (5)'), icon: <Sparkles className="w-3.5 h-3.5" /> },
  ];

  return (
    <section aria-label={tOr('languages.aria_label', 'Languages and Linguistics of Africa Observatory')} data-density={density} className="density-section">
      {/* Header Banner */}
      <header className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-8 shadow-sm transition-colors space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {tOr('languages.africa_atlas_eyebrow', 'Africa Atlas')} · {tOr('languages.title', 'Languages & Linguistics')}
            </p>
            <h1 className="text-2xl md:text-4xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display text-balance">
              {tOr('languages.main_headline', 'Languages & Linguistics of Africa')}
            </h1>
            <p className="density-prose text-sm text-zinc-600 dark:text-zinc-400 max-w-3xl leading-relaxed">
              {e('languages.subtitle')}
            </p>
          </div>

          {/* Primary 4-Section WAI-ARIA Tablist */}
          <AtlasTabList
            ariaLabel={tOr('languages.sections_aria', 'Linguistic sections')}
            value={activeGroup}
            onChange={selectPrimaryGroup}
            className="flex flex-nowrap lg:flex-wrap items-center gap-1.5 bg-zinc-100 dark:bg-zinc-900 p-1.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-x-auto no-scrollbar shrink-0"
            items={primaryGroups.map(group => ({
              id: group.id,
              tabId: `lang-group-tab-${group.id}`,
              controlsId: `lang-group-panel-${group.id}`,
              icon: group.icon,
              label: group.label,
            }))}
            getTabClassName={(_item, isActive) =>
              `relative px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer select-none flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                isActive
                  ? 'text-white shadow-xs'
                  : 'text-zinc-700 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`
            }
            renderActiveIndicator={() => (
              <m.div
                layoutId="languagesViewTabPill"
                className="absolute inset-0 rounded-xl bg-emerald-700 shadow-md shadow-emerald-950/20"
                transition={prefersReducedMotion ? { duration: 0 } : SPRING_TACTILE}
              />
            )}
            renderItem={({ item, activeIndicator }) => (
              <>
                {activeIndicator}
                <span className="relative z-10 flex items-center gap-1.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
              </>
            )}
          />
        </div>

        {/* Contextual Sub-Switcher for Phonetics & Typology Labs */}
        {activeGroup === 'phonetics-labs' && (
          <div className="pt-3 border-t border-zinc-200/80 dark:border-zinc-800/80">
            <AtlasTabList
              ariaLabel={tOr('languages.labs_aria', 'Phonetics and typology laboratory tools')}
              value={activeTab}
              onChange={selectSubTab}
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
              items={labSubTabs.map(sub => ({
                id: sub.id,
                tabId: `lang-subtab-${sub.id}`,
                controlsId: `lang-subpanel-${sub.id}`,
                icon: sub.icon,
                label: sub.label,
              }))}
              getTabClassName={(_item, isSelected) =>
                `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  isSelected
                    ? 'bg-white dark:bg-zinc-800 text-emerald-700 dark:text-emerald-300 shadow-2xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`
              }
            />
          </div>
        )}
      </header>

      <div
        id={`lang-group-panel-${activeGroup}`}
        role="tabpanel"
        aria-labelledby={`lang-group-tab-${activeGroup}`}
      >
        <div
          id={`lang-subpanel-${activeTab}`}
          role={activeGroup === 'phonetics-labs' ? 'tabpanel' : undefined}
          aria-labelledby={activeGroup === 'phonetics-labs' ? `lang-subtab-${activeTab}` : undefined}
        >
        <AnimatedTabPanel tabKey={activeTab} className="space-y-6">

      {/* TAB: TYPOLOGICAL DISTANCE COMPARATOR */}
      {activeTab === 'comparator' && (
        <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">{tOr('languages.loading_comparator', 'Loading Typology Comparator...')}</div>}>
          <LinguisticTypologyComparator
            onOpenWaveform={(langId) => {
              handleSelectWaveformLang(langId);
              selectSubTab('waveforms');
            }}
          />
        </Suspense>
      )}

      {/* TAB: WAVEFORM LABORATORY */}
      {activeTab === 'waveforms' && (
        <div className="space-y-6">
          <MotherTonguesWaveformScrubber
            initialLanguageId={activeWaveformLangId}
            onSelectLanguage={handleSelectWaveformLang}
          />
        </div>
      )}

      {/* TAB 1: LANGUAGE FAMILIES */}
      {activeTab === 'families' && (
        <div className="space-y-8">
          {/* Featured Phonetic & Waveform Scrubber Highlight */}
          <MotherTonguesWaveformScrubber
            initialLanguageId={activeWaveformLangId}
            onSelectLanguage={handleSelectWaveformLang}
          />

          {!languagesCatalogLoaded && LANGUAGE_FAMILIES.length === 0 ? (
            <div className="p-12 text-center text-xs font-mono text-zinc-500 dark:text-zinc-400">
              {tOr('languages.loading_families', 'Loading African Language Families...')}
            </div>
          ) : (
          <div className="density-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {LANGUAGE_FAMILIES.map(family => {
              const greeting = LANGUAGE_FAMILY_GREETINGS[family.id];
              const isFamilySelected = selectedFamilyId === family.id;
              return (
                <article
                  key={family.id}
                  className={`density-card relative rounded-3xl border p-6 transition-all flex flex-col justify-between ${
                    isFamilySelected
                      ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30 shadow-xl ring-1 ring-emerald-500'
                      : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3 gap-2 text-xs">
                      <span className="font-mono font-bold text-emerald-800 dark:text-emerald-400">
                        {family.languagesCount} · {family.speakers}
                      </span>
                      {greeting && (
                        <VoiceWelcomeFab
                          text={greeting.nativePhrase}
                          audioClipId={greeting.audioClipId}
                          langTag={greeting.langTag}
                          languageName={greeting.languageName}
                          subtitle={greeting.meaningEn}
                          tooltip={tOr('languages.listen_welcome_tpl', 'Listen to Welcome in {lang}').replace('{lang}', greeting.languageName)}
                          ariaLabel={tOr('languages.listen_family_aria_tpl', 'Listen to welcome greeting in {family}').replace('{family}', family.name)}
                        />
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedFamilyId(family.id)}
                      aria-pressed={isFamilySelected}
                      className="text-left w-full group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-lg"
                    >
                      <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100 mb-2 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                        {family.name}
                      </h2>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4 line-clamp-3">
                        {family.description}
                      </p>
                    </button>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                    <div className="text-2xs font-semibold text-zinc-700 dark:text-zinc-400">
                      {tOr('languages.key_languages', 'Key Languages:')} <span className="font-medium text-zinc-900 dark:text-zinc-200">{family.keyLanguages.slice(0, 4).join(' · ')}</span>
                    </div>

                    <div className="pt-2 flex items-center justify-between border-t border-zinc-200/70 dark:border-zinc-900 mt-2">
                      <button
                        type="button"
                        onClick={() => {
                          const targetMap: Record<string, string> = {
                            'niger-congo': 'yoruba',
                            'afroasiatic': 'amharic',
                            'nilo-saharan': 'swahili',
                            'austronesian': 'swahili',
                            'khoisan': 'khoekhoegowab',
                            'indo-european': 'kabuverdianu'
                          };
                          handleSelectWaveformLang(targetMap[family.id] || 'yoruba');
                          selectSubTab('waveforms');
                        }}
                        className="text-2xs font-mono text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 font-bold flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
                      >
                        <Radio className="w-3 h-3" />
                        <span>{tOr('languages.inspect_waveform', 'Inspect Phonetic Waveform →')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedFamilyId(family.id)}
                        className="text-2xs font-mono font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
                      >
                        {isFamilySelected ? tOr('languages.inspecting', 'Inspecting ↓') : tOr('languages.deep_dive', 'Deep Dive')}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          )}

          {/* Detailed Selected Family Deep Dive */}
          {(() => {
            const family = LANGUAGE_FAMILIES.find(f => f.id === selectedFamilyId) || LANGUAGE_FAMILIES[0];
            if (!family) return null;
            const deepGreeting = LANGUAGE_FAMILY_GREETINGS[family.id];
            return (
              <div className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-8 shadow-xl space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
                  <div>
                    <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase">
                      {tOr('languages.phylum_deep_dive', 'Linguistic Phylum Deep Dive')}
                    </span>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 mt-1">
                      {family.name} {tOr('languages.phylum_word', 'Phylum')}
                    </h2>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs font-mono text-zinc-600 dark:text-zinc-400 tabular-nums">
                    <span>{tOr('languages.speakers_label', 'Speakers:')} <strong className="text-zinc-900 dark:text-zinc-100">{family.speakers}</strong></span>
                    <span aria-hidden="true">·</span>
                    <span>{tOr('languages.total_label', 'Total:')} <strong className="text-zinc-900 dark:text-zinc-100">{family.languagesCount}</strong></span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 space-y-4">
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                      {tOr('languages.phylum_overview', 'Phylum Overview & Origins')}
                    </h3>
                    <p className="density-prose text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      {family.description}
                    </p>

                    {/* Welcoming Voice Greeting Bar */}
                    {deepGreeting && (
                      <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="text-2xs font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-bold">
                            {tOr('languages.welcome_greeting_label', 'Welcome Greeting')} · {deepGreeting.languageName}
                          </div>
                          <p className="text-sm font-serif font-bold text-zinc-900 dark:text-zinc-100 italic">
                            "{deepGreeting.nativePhrase}"
                          </p>
                          <p className="text-xs text-zinc-600 dark:text-zinc-400">
                            {tOr('languages.phonetics_label', 'Phonetics:')} <code className="font-mono text-2xs text-emerald-800 dark:text-emerald-400">{deepGreeting.phoneticGuide}</code> · <em>"{deepGreeting.meaningEn}"</em>
                          </p>
                        </div>
                        <VoiceWelcomeFab
                          text={deepGreeting.nativePhrase}
                          audioClipId={deepGreeting.audioClipId}
                          langTag={deepGreeting.langTag}
                          languageName={deepGreeting.languageName}
                          subtitle={deepGreeting.meaningEn}
                          tooltip={tOr('languages.listen_welcome_tpl', 'Listen to Welcome in {lang}').replace('{lang}', deepGreeting.languageName)}
                        />
                      </div>
                    )}

                    <div className="space-y-2 pt-3">
                      <h4 className="text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase">
                        {tOr('languages.primary_regions', 'Primary Geographic Regions')}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs font-semibold">
                        {family.primaryRegions.map((r, rIdx) => {
                          const tonal = getRegionTonalPalette(r);
                          const matchedUnRegion = UN_REGION_LIST.find((un) => r.startsWith(un));
                          return (
                            <React.Fragment key={r}>
                              {rIdx > 0 && <span aria-hidden="true" className="text-zinc-400">·</span>}
                              {matchedUnRegion ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    navigateToAtlasRoute(
                                      `regions/${encodeURIComponent(matchedUnRegion)}?section=languages`,
                                      onNavigateTab
                                    )
                                  }
                                  className={`${tonal.badge.text} hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500`}
                                  title={tOr('languages.explore_region_langs_tpl', 'Explore {region} Regional Languages & Scripts').replace('{region}', matchedUnRegion)}
                                >
                                  {r}
                                </button>
                              ) : (
                                <span className={tonal.badge.text}>{r}</span>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </div>
                      {FAMILY_ETHNIC_SEED[family.id] && (
                        <div className="pt-1 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              navigateToAtlasRoute(
                                `ethnic-tree?group=${encodeURIComponent(FAMILY_ETHNIC_SEED[family.id])}`,
                                onNavigateTab
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-2xs font-mono font-bold text-emerald-800 dark:text-emerald-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                          >
                            <span>{tOr('languages.trace_ethnic_tpl', 'Trace {group} in Ethnic Tree →').replace('{group}', FAMILY_ETHNIC_SEED[family.id])}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div 
                    className="space-y-4 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 shadow-xs transition-colors bg-[var(--region-pan-african-calm)]"
                  >
                    <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider flex items-center gap-2">
                      <Layers className="w-4 h-4 text-emerald-500" /> {tOr('languages.sub_branches', 'Sub-Branches & Taxa')}
                    </h3>
                    <div className="space-y-1.5">
                      {family.majorBranches.map(b => (
                        <div key={b} className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          <span>{b}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800">
                      <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider mb-1.5">
                        {tOr('languages.exemplar_langs', 'Key Exemplar Languages')}
                      </h3>
                      <p className="text-xs text-zinc-700 dark:text-zinc-300 font-medium leading-relaxed">
                        {family.keyLanguages.join(' · ')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 2: INDIGENOUS LINGUA FRANCAS */}
      {activeTab === 'lingua-francas' && (
        !languagesCatalogLoaded && INDIGENOUS_LINGUA_FRANCAS.length === 0 ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500 dark:text-zinc-400">
            {tOr('languages.loading_lingua_francas', 'Loading Indigenous Lingua Francas...')}
          </div>
        ) : (
        <div className="density-grid grid grid-cols-1 md:grid-cols-2 gap-6">
          {INDIGENOUS_LINGUA_FRANCAS.map(lf => {
            const voiceEntry = AFRICAN_MOTHER_TONGUES[lf.motherTongueId];
            return (
              <div
                key={lf.name}
                className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 shadow-xl space-y-4 hover:border-emerald-500/50 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-2xs font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                      {lf.family}
                    </span>
                    <h3 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100">
                      {lf.name} <span className="text-sm font-normal text-zinc-500 font-sans">({lf.nativeName})</span>
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-mono font-bold text-zinc-800 dark:text-zinc-200 tabular-nums">
                      {lf.speakers}
                    </span>
                    {voiceEntry && (
                      <VoiceWelcomeFab
                        text={voiceEntry.greetingText}
                        audioClipId={voiceEntry.audioClipId}
                        langTag={voiceEntry.bcp47Tag}
                        languageName={voiceEntry.language}
                        subtitle={voiceEntry.greetingMeaning}
                        tooltip={tOr('languages.listen_greeting_tpl', 'Listen to greeting in {lang}').replace('{lang}', voiceEntry.language)}
                        ariaLabel={tOr('languages.listen_greeting_aria_tpl', 'Listen to greeting in {lang}').replace('{lang}', lf.name)}
                      />
                    )}
                  </div>
                </div>

                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {lf.description}
                </p>

                <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-800 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-zinc-500 shrink-0">{tOr('languages.writing_systems', 'Writing Systems:')}</span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200 text-right">{lf.writingSystems.join(', ')}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-zinc-500">{tOr('languages.primary_countries', 'Primary Countries:')}</span>
                    <span className="text-2xs font-medium text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      {lf.countriesSpoken.join(' · ')}
                    </span>
                  </div>
                  <div className="pt-2 text-2xs text-emerald-600 dark:text-emerald-400 font-medium">
                    {lf.status}
                  </div>
                  <div className="pt-2.5 border-t border-zinc-200/70 dark:border-zinc-800/70 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectWaveformLang(lf.motherTongueId);
                        selectSubTab('waveforms');
                      }}
                      className="inline-flex items-center gap-1 text-2xs font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                    >
                      <Radio className="w-3 h-3" />
                      <span>{tOr('languages.sub_waveforms', 'Waveform Lab')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        navigateToAtlasRoute(
                          `ethnic-tree?group=${encodeURIComponent(lf.name.split('/')[0].trim())}`,
                          onNavigateTab
                        )
                      }
                      className="inline-flex items-center gap-1 text-2xs font-mono font-semibold text-zinc-700 dark:text-zinc-300 hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                    >
                      <span>{tOr('languages.lineage_tree_link', 'Lineage Tree →')}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        )
      )}

      {/* TAB 3: 54 COUNTRIES LANGUAGE MATRIX */}
      {activeTab === 'countries' && (
        <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">{tOr('languages.loading_countries', 'Loading Countries Language Matrix...')}</div>}>
          <LanguagesCountriesMatrix
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            filteredCountries={filteredCountries}
            onSelectCountry={onSelectCountry}
          />
        </Suspense>
      )}

      {/* TAB 4: PHONEMIC & TYPOLOGY LAB */}
      {activeTab === 'typology' && (
        <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">{tOr('languages.loading_typology', 'Loading Phonemic & Typology Lab...')}</div>}>
          <LanguagesTypologyLab
            typologyLoaded={typologyLoaded}
            selectedTypologyId={selectedTypologyId}
            onSelectTypologyId={setSelectedTypologyId}
            prefersReducedMotion={prefersReducedMotion}
            onOpenWaveformLang={(langId) => {
              handleSelectWaveformLang(langId);
              selectSubTab('waveforms');
            }}
          />
        </Suspense>
      )}
        </AnimatedTabPanel>
        </div>
      </div>
    </section>
  );
};

export default LanguagesView;
