import React from 'react';
import { HeritageSite } from '../../data/types';
import { EntityBlocId } from '../../data/entityBlocs';
import { EntityBlocsBrowser } from '../EntityBlocsBrowser';
import { RegionalAfcftaTradeSection } from '../RegionalAfcftaTradeSection';
import { RegionalEcologySection } from '../RegionalEcologySection';
import { RegionalPowerPoolsSection } from '../RegionalPowerPoolsSection';
import { ClimateEcologySection } from '../ClimateEcologySection';
import type { PillarSectionCommonProps } from './PhysicalHumanPillars';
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
}) => (
  <div className="space-y-8 animate-in fade-in duration-200">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
      <div
        className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between ${calmClass}`}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-3">
            <div className="space-y-1">
              <span className={`text-3xs font-mono font-bold uppercase tracking-wider block ${tonalBadgeText}`}>
                LINGUISTIC GEOGRAPHY &amp; SCRIPTS
              </span>
              <h3 className="text-lg md:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
                <Languages className="w-5 h-5 text-violet-600 dark:text-violet-400 shrink-0" />
                <span>{currentEntity.name} Polyglot Lineages</span>
              </h3>
            </div>
          </div>

          <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            The Niger-Congo, Afroasiatic, Nilo-Saharan, and Khoisan phyla, vehicular lingua francas, national mother tongues, and classical African orthographies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60">
          <span className="text-xs font-mono font-bold text-violet-800 dark:text-violet-300">
            {currentEntity.languages.official.length} Official Tongues
          </span>
          {onNavigateTab && (
            <div className="flex flex-wrap items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => onNavigateTab(ethnicTreeRoute)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-zinc-900 border border-violet-300 dark:border-violet-800 text-violet-800 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-950/60 text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <span>Ethnic Tree</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab(languagesRoute)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5" />
                <span>Languages Page</span>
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
                  CONTINENTAL LINGUISTIC ATLAS
                </span>
                <h4 className="font-bold text-sm md:text-base text-zinc-900 dark:text-zinc-100 font-display">
                  Pan-African Languages Directory
                </h4>
              </div>
            </div>
            {onNavigateTab && (
              <button
                onClick={() => onNavigateTab(languagesRoute)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer shrink-0"
              >
                <span>Open Atlas</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Inspect linguistic trees, Afroasiatic, Niger-Congo, Nilo-Saharan, and Khoisan distributions, official constitutional language registers, and dialect metrics across all 54 African countries.
          </p>
        </div>

        <div className="pt-2 border-t border-violet-200/60 dark:border-violet-800/40 flex items-center justify-between text-xs font-mono text-violet-700 dark:text-violet-300 font-semibold">
          <span>Ge&apos;ez · Tifinagh · N&apos;Ko · Vai</span>
          <span className="text-2xs text-zinc-500 dark:text-zinc-400 font-normal">54 Nations Covered</span>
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
                Official &amp; Widely Spoken Languages
              </h4>
            </div>
            <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">National Register</span>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-2xs font-mono uppercase font-bold text-zinc-500 dark:text-zinc-400">Constitutionally Official</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {currentEntity.languages.official.map(lang => (
                  <span key={lang} className="px-3 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800/80 text-xs font-bold text-violet-900 dark:text-violet-200 font-mono">
                    {lang}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <span className="text-2xs font-mono uppercase font-bold text-zinc-500 dark:text-zinc-400">Most Spoken &amp; Regional Tongues</span>
              <div className="space-y-2 mt-2">
                {headerData?.languages?.mostSpoken?.map((spoken, idx) => (
                  <div key={idx} className={`p-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-between text-xs ${calmClass}`}>
                    <span className="font-bold text-zinc-800 dark:text-zinc-200">{spoken}</span>
                    <span className="text-3xs font-mono text-zinc-500 font-semibold">Prevalent</span>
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
                African Script Heritage &amp; Phyla
              </h4>
            </div>
            <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">Orthographic Atlas</span>
          </div>

          <div className="space-y-3">
            <div className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 space-y-1.5 ${calmClass}`}>
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-zinc-900 dark:text-zinc-100">Niger-Congo &amp; Bantu Continuum</span>
                <span className="text-3xs font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-bold">Pan-African</span>
              </div>
              <p className="text-2xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                The world&apos;s largest language family by number of languages (over 1,500 idioms), renowned for noun class systems and tonal inflection.
              </p>
            </div>

            <div className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 space-y-1.5 ${calmClass}`}>
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-zinc-900 dark:text-zinc-100">Classical &amp; Indigenous Writing Systems</span>
                <span className="text-3xs font-mono uppercase tracking-wider text-amber-700 dark:text-amber-400 font-bold">Historical Scripts</span>
              </div>
              <p className="text-2xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Featuring Ge&apos;ez (Fidel), Tifinagh, N&apos;Ko, Vai syllabary, Osmanya, and centuries of Ajami calligraphic scholarship.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export const CulturePillarSection: React.FC<
  PillarSectionCommonProps & { heritageSites: HeritageSite[] }
> = ({ currentEntity, tonalBadgeText, calmClass, continentalHeritageCount, onNavigateTab, heritageSites }) => (
  <div className="space-y-8 animate-in fade-in duration-200">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
      <div
        className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between ${calmClass}`}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-3">
            <div className="space-y-1">
              <span className={`text-3xs font-mono font-bold uppercase tracking-wider block ${tonalBadgeText}`}>
                WORLD HERITAGE &amp; ARCHITECTURES
              </span>
              <h3 className="text-lg md:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
                <Landmark className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>{currentEntity.name} UNESCO Monuments</span>
              </h3>
            </div>
          </div>

          <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            World Heritage monuments, ancient architectural traditions, sacred cosmological sites, and contemporary creative arts across {currentEntity.name}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60">
          <span className="text-xs font-mono font-bold text-amber-800 dark:text-amber-300">
            {heritageSites.length} UNESCO Sites Inscribed
          </span>
          {onNavigateTab && (
            <button
              onClick={() => onNavigateTab('heritage')}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer ml-auto"
            >
              <Landmark className="w-3.5 h-3.5" />
              <span>Heritage Sites Page</span>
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
                  CONTINENTAL HERITAGE ARCHIVE
                </span>
                <h4 className="font-bold text-sm md:text-base text-zinc-900 dark:text-zinc-100 font-display">
                  UNESCO World Heritage Database
                </h4>
              </div>
            </div>
            {onNavigateTab && (
              <button
                onClick={() => onNavigateTab('heritage')}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer shrink-0"
              >
                <span>Open Database</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Access, filter, and inspect inscribed UNESCO World Heritage cultural, natural, and mixed sites across 54 African nations, complete with conservation statuses and tentative lists.
          </p>
        </div>

        <div className="pt-2 border-t border-amber-200/60 dark:border-amber-800/40 flex items-center justify-between text-xs font-mono text-amber-700 dark:text-amber-300 font-semibold">
          <span>{continentalHeritageCount && continentalHeritageCount > 0 ? continentalHeritageCount : 156} UNESCO Sites Inscribed</span>
          <span className="text-2xs text-zinc-500 dark:text-zinc-400 font-normal">Cultural · Natural · Mixed</span>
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
                  Inscribed {site.inscribedYear}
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
              <span>UNESCO World Heritage</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </div>
          </div>
        ))
      ) : (
        <div className="col-span-full rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 text-center space-y-2">
          <Landmark className="w-8 h-8 mx-auto text-zinc-400" />
          <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">National Heritage Inventory</h4>
          <p className="text-xs text-zinc-500 max-w-md mx-auto">
            {currentEntity.name} maintains a register of cultural monuments, intangible traditions, and tentative UNESCO properties.
          </p>
        </div>
      )}
    </div>
  </div>
);

export const ClimatePillarSection: React.FC<PillarSectionCommonProps> = ({
  currentEntity,
  headerData,
  tonalBadgeText,
  calmClass,
}) => {
  const baseTempDisplay =
    typeof headerData?.climate?.baseTempC === 'number' && Number.isFinite(headerData.climate.baseTempC)
      ? `${headerData.climate.baseTempC}°C Mean Base`
      : 'Mean Temp —';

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
                  ECOLOGICAL RESILIENCE &amp; BIOMES
                </span>
                <h3 className="text-lg md:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
                  <Trees className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{currentEntity.name} Bioclimatic Systems</span>
                </h3>
              </div>
            </div>

            <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Live atmospheric metrics, seasonal temperature/precipitation normals, transboundary conservation complexes, and carbon sequestration peatlands.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60 text-xs font-mono font-bold">
            <span className="text-emerald-800 dark:text-emerald-300">
              {baseTempDisplay}
            </span>
            <span className="text-zinc-400" aria-hidden="true">·</span>
            <span className="text-zinc-700 dark:text-zinc-300">
              {currentEntity.region} Macro-Biome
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
                    TRANSBOUNDARY CONSERVATION
                  </span>
                  <h4 className="font-bold text-sm md:text-base text-zinc-900 dark:text-zinc-100 font-display">
                    Ecology &amp; Biodiversity Corridors
                  </h4>
                </div>
              </div>
              <span className="text-3xs font-mono font-bold px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                IPCC / UNEP
              </span>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Continental biomes spanning Congo Basin carbon sinks, Sahelian Great Green Wall corridors, Guinean montane forests, and coastal mangrove preservation complexes.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-emerald-200/60 dark:border-emerald-800/40 text-xs">
            <div className="p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-emerald-200/70 dark:border-emerald-900/40 flex items-center justify-between">
              <span className="text-zinc-500 text-2xs">Carbon Sinks</span>
              <span className="font-bold font-mono text-emerald-700 dark:text-emerald-400">Documented</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-emerald-200/70 dark:border-emerald-900/40 flex items-center justify-between">
              <span className="text-zinc-500 text-2xs">Weather Stream</span>
              <span className="font-bold font-mono text-emerald-700 dark:text-emerald-400">Open-Meteo</span>
            </div>
          </div>
        </div>
      </div>

      <ClimateEcologySection
        entityId={currentEntity.id}
        countryName={currentEntity.name}
      />

      <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800">
        <RegionalEcologySection region={currentEntity.region} />
      </div>
    </div>
  );
};

export const EconomyPillarSection: React.FC<
  PillarSectionCommonProps & { initialBlocId: EntityBlocId }
> = ({ currentEntity, tonalBadgeText, calmClass, onSelectCountry, initialBlocId }) => (
  <div className="space-y-8 animate-in fade-in duration-200">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
      <div
        className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between ${calmClass}`}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-3">
            <div className="space-y-1">
              <span className={`text-3xs font-mono font-bold uppercase tracking-wider block ${tonalBadgeText}`}>
                MACROECONOMICS &amp; 21 SOVEREIGN BLOCS
              </span>
              <h3 className="text-lg md:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{currentEntity.name} Economic Sovereignty</span>
              </h3>
            </div>
          </div>

          <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Multi-tier economic communities, customs unions, AfCFTA tariff liberalization schedules, trade transit corridors, and macro financial indicators.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60 text-xs font-mono font-bold">
          <span className="text-emerald-800 dark:text-emerald-300">
            Primary Bloc: {initialBlocId}
          </span>
          <span className="text-zinc-400" aria-hidden="true">·</span>
          <span className="text-zinc-700 dark:text-zinc-300">
            AfCFTA Signatory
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
                  AfCFTA FREE TRADE ARCHITECTURE
                </span>
                <h4 className="font-bold text-sm md:text-base text-zinc-900 dark:text-zinc-100 font-display">
                  Continental Customs &amp; Blocs Matrix
                </h4>
              </div>
            </div>
            <span className="text-3xs font-mono font-bold px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              AfCFTA / AU
            </span>
          </div>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            90% tariff line phase-downs, Guided Trade Initiative protocols, Pan-African Payment and Settlement System (PAPSS), and One-Stop Border Posts.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-emerald-200/60 dark:border-emerald-800/40 text-xs">
          <div className="p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-emerald-200/70 dark:border-emerald-900/40 flex items-center justify-between">
            <span className="text-zinc-500 text-2xs">21 Entity Blocs</span>
            <span className="font-bold font-mono text-emerald-700 dark:text-emerald-400">Integrated</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-emerald-200/70 dark:border-emerald-900/40 flex items-center justify-between">
            <span className="text-zinc-500 text-2xs">PAPSS Enabled</span>
            <span className="font-bold font-mono text-emerald-700 dark:text-emerald-400">Connected</span>
          </div>
        </div>
      </div>
    </div>

    <RegionalAfcftaTradeSection
      region={currentEntity.region}
      onSelectCountry={onSelectCountry}
    />

    <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800">
      <EntityBlocsBrowser
        onSelectCountry={onSelectCountry}
        initialBlocId={initialBlocId}
      />
    </div>
  </div>
);

export const FuturePillarSection: React.FC<PillarSectionCommonProps> = ({
  currentEntity,
  tonalBadgeText,
  calmClass,
}) => (
  <div className="space-y-8 animate-in fade-in duration-200">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
      <div
        className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between ${calmClass}`}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-3">
            <div className="space-y-1">
              <span className={`text-3xs font-mono font-bold uppercase tracking-wider block ${tonalBadgeText}`}>
                AGENDA 2063 &amp; CONTINENTAL POWER POOLS
              </span>
              <h3 className="text-lg md:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500 shrink-0" />
                <span>{currentEntity.name} Future Horizons</span>
              </h3>
            </div>
          </div>

          <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Cross-border high-voltage transmission interconnectors, subsea fiber-optic telecommunications, African Space Agency satellite deployments, and innovation hubs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60 text-xs font-mono font-bold">
          <span className="text-amber-800 dark:text-amber-300">
            AU Agenda 2063 Framework
          </span>
          <span className="text-zinc-400" aria-hidden="true">·</span>
          <span className="text-zinc-700 dark:text-zinc-300">
            Continental Flagship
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
                  PAN-AFRICAN GRIDS &amp; SPACE
                </span>
                <h4 className="font-bold text-sm md:text-base text-zinc-900 dark:text-zinc-100 font-display">
                  Interconnectors &amp; Digital Backbone
                </h4>
              </div>
            </div>
            <span className="text-3xs font-mono font-bold px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
              AUDA-NEPAD
            </span>
          </div>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Regional power pools (WAPP, EAPP, SAPP, CAPP, COMELEC), 2Africa/Equiano subsea fiber conduits, and AfSA satellite earth observation networks.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-amber-200/60 dark:border-amber-800/40 text-xs">
          <div className="p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-amber-200/70 dark:border-amber-900/40 flex items-center justify-between">
            <span className="text-zinc-500 text-2xs">Subsea Cable</span>
            <span className="font-bold font-mono text-amber-700 dark:text-amber-400">Multi-Tbps</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-amber-200/70 dark:border-amber-900/40 flex items-center justify-between">
            <span className="text-zinc-500 text-2xs">Regional Pool</span>
            <span className="font-bold font-mono text-amber-700 dark:text-amber-400">Intertied</span>
          </div>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 space-y-3.5 shadow-sm">
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
          <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
            <Radio className="w-4 h-4 text-emerald-500" />
            Digital Economy &amp; Fintech
          </h4>
          <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">ITU &amp; GSMA</span>
        </div>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          Mobile money ecosystems, fintech startup corridors, and multi-terabit subsea fiber cable landings (2Africa &amp; Equiano).
        </p>
        <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
          Broadband Corridor Expansion
        </div>
      </div>

      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 space-y-3.5 shadow-sm">
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
          <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
            <Satellite className="w-4 h-4 text-cyan-500" />
            Space &amp; Remote Sensing
          </h4>
          <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">African Space Agency</span>
        </div>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          Earth observation satellite constellations monitoring agricultural crop yields, aquifer depths, mineral geology, and climatic drought cycles.
        </p>
        <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-xs font-mono font-bold text-cyan-700 dark:text-cyan-400">
          AfSA Continental Space Policy
        </div>
      </div>

      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 space-y-3.5 shadow-sm">
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
          <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            Agenda 2063 Flagships
          </h4>
          <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">African Union</span>
        </div>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          Single African Air Transport Market (SAATM), Continental Free Trade Area, and Pan-African High-Speed Rail corridors.
        </p>
        <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-xs font-mono font-bold text-amber-700 dark:text-amber-400">
          The Africa We Want
        </div>
      </div>
    </div>

    <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800">
      <RegionalPowerPoolsSection region={currentEntity.region} />
    </div>
  </div>
);
