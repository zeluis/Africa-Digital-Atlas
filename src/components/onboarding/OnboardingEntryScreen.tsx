import React from 'react';
import { m } from 'motion/react';
import {
  ShieldCheck,
  Building2,
  GraduationCap,
  Database,
  Scale,
  FileText,
  Layers,
  CheckCircle2,
  TreeDeciduous,
  Maximize2,
  Compass,
  ArrowRight,
  Globe2,
  BarChart3,
} from 'lucide-react';
import type { CanonicalNavTab } from '../NavigationDrawer';
import { AfricaUnLogo } from '../AfricaUnLogo';
import { ProgressiveImage } from '../common/ProgressiveImage';

export interface OnboardingEntryScreenProps {
  showDualEntryPanels: boolean;
  setShowDualEntryPanels: React.Dispatch<React.SetStateAction<boolean>>;
  isMethodologyOpen: boolean;
  setIsMethodologyOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onChooseDestination: (destinationTab: CanonicalNavTab) => void;
}

export const OnboardingEntryScreen: React.FC<OnboardingEntryScreenProps> = ({
  showDualEntryPanels,
  setShowDualEntryPanels,
  isMethodologyOpen,
  setIsMethodologyOpen,
  onChooseDestination,
}) => {
  return (
    <div className="relative z-10 w-full space-y-4">
      {!showDualEntryPanels ? (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-stone-50/90 dark:bg-zinc-900/90 border border-stone-200 dark:border-zinc-800 text-sm text-stone-700 dark:text-zinc-300 leading-relaxed shadow-xs">
            {/* Main Title & Status */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-bold font-serif text-base">
                <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Academic Protocol, Provenance &amp; Institutional Independence</span>
              </div>
              <span className="text-2xs font-mono font-bold text-amber-900 dark:text-amber-300">
                Open-Access Scholarly Standard
              </span>
            </div>

            {/* Foundational Framing Callout */}
            <p className="font-medium text-stone-900 dark:text-zinc-100 text-xs sm:text-sm md:text-[14.5px] border-l-4 border-amber-600 pl-4 sm:pl-5 pr-4 py-3 sm:py-3.5 bg-amber-50/80 dark:bg-amber-950/50 rounded-r-2xl mb-5 leading-relaxed sm:leading-loose shadow-2xs">
              Afriata is an independent, open-access digital humanities portal dedicated to historical documentation, demographic cartography, and macroeconomic analysis across the African continent and transatlantic diaspora.
            </p>

            {/* 4 Structured Academic Protocol Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 pt-1">
              <div className="p-4 rounded-xl bg-white dark:bg-zinc-950/90 border border-stone-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <Building2 className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
                    <strong className="text-amber-950 dark:text-amber-200 text-xs font-bold font-serif">
                      Institutional Independence:
                    </strong>
                  </div>
                  <p className="text-2xs text-stone-600 dark:text-zinc-300 font-normal leading-relaxed">
                    Afriata is an independent platform and is <strong>not affiliated with, sponsored by, or an official organ</strong> of the United Nations (UN), African Union (AU), World Bank, AfDB, or national governments. Standard taxonomies (UN Geoscheme, AU RECs) are applied solely for analytical standardization.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-zinc-950/90 border border-stone-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <GraduationCap className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <strong className="text-emerald-950 dark:text-emerald-200 text-xs font-bold font-serif">
                      Scholarly Authorship &amp; Autonomy:
                    </strong>
                  </div>
                  <p className="text-2xs text-stone-600 dark:text-zinc-300 font-normal leading-relaxed">
                    All indexed academic treatises, peer-reviewed monographs, and historical datasets belong exclusively to their respective authors and journals. <strong>Inclusion does not imply that cited scholars endorse or are associated with Afriata</strong> unless formal bilateral affiliation is explicitly documented.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-zinc-950/90 border border-stone-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <Database className="w-3.5 h-3.5 text-indigo-700 dark:text-indigo-300 shrink-0" />
                    <strong className="text-indigo-950 dark:text-indigo-200 text-xs font-bold font-serif">
                      Source Integrity &amp; Verifiability:
                    </strong>
                  </div>
                  <p className="text-2xs text-stone-600 dark:text-zinc-300 font-normal leading-relaxed">
                    Primary archival voyage records (TAST 36,000+ voyages) and multilateral indicators (WDI, IMF WEO) link directly to source DOIs and open repositories. Raw historical records and manifests are rendered <strong>without algorithmic alteration or ideological revisionism</strong>.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-zinc-950/90 border border-stone-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <Scale className="w-3.5 h-3.5 text-stone-700 dark:text-zinc-300 shrink-0" />
                    <strong className="text-stone-950 dark:text-zinc-100 text-xs font-bold font-serif">
                      Sensitive Archival Ethics:
                    </strong>
                  </div>
                  <p className="text-2xs text-stone-600 dark:text-zinc-300 font-normal leading-relaxed">
                    All transatlantic demographic records, captivity manifests, and ethnolinguistic classifications adhere to international digital humanities ethics (UNESCO Slave Route Project), treating sensitive human records with scholarly rigor, dignity, and cultural respect.
                  </p>
                </div>
              </div>
            </div>

            {/* Toggleable Scholarly Methodology & Errata Framework */}
            <div className="mt-3 pt-3 border-t border-stone-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setIsMethodologyOpen(!isMethodologyOpen)}
                className="text-xs text-stone-700 dark:text-zinc-200 hover:text-amber-900 dark:hover:text-amber-200 flex items-center justify-between w-full font-medium transition-colors cursor-pointer bg-white/70 dark:bg-zinc-950/70 hover:bg-white dark:hover:bg-zinc-950 p-2 rounded-xl border border-stone-200/80 dark:border-zinc-800"
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                  <span className="font-semibold text-stone-800 dark:text-zinc-100">
                    {isMethodologyOpen ? 'Hide Scholarly Citation & Methodology Framework' : 'View Full Scholarly Citation, Methodology & Errata Protocol'}
                  </span>
                </div>
                <span className="text-2xs text-amber-800 dark:text-amber-300 font-mono underline">
                  {isMethodologyOpen ? 'Collapse' : 'Expand Details'}
                </span>
              </button>

              {isMethodologyOpen && (
                <m.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2.5 p-3.5 rounded-xl bg-white dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 text-xs text-stone-700 dark:text-zinc-300 space-y-2.5 shadow-xs"
                >
                  <div className="font-semibold text-amber-950 dark:text-amber-200 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Primary Academic Sources &amp; Data Providers:</span>
                  </div>
                  <ul className="space-y-1 text-2xs text-stone-600 dark:text-zinc-300 pl-2">
                    <li className="list-disc ml-3">
                      <strong>Trans-Atlantic Slave Trade Database (TAST)</strong>: Emory University, Harvard Hutchins Center, and W.E.B. Du Bois Institute (36,000+ documented voyages; Eltis et al. methodology).
                    </li>
                    <li className="list-disc ml-3">
                      <strong>Multilateral Macroeconomic Indicators</strong>: World Bank World Development Indicators (WDI), IMF World Economic Outlook, UN DESA Population Division &amp; UNESCO Institute for Statistics.
                    </li>
                    <li className="list-disc ml-3">
                      <strong>Regional Integration &amp; Trade</strong>: AfCFTA Secretariat, African Union Commission Agenda 2063 frameworks, and regional power pool synchronizations (SAPP, WAPP, EAPP).
                    </li>
                  </ul>

                  <div className="pt-2 border-t border-stone-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-3xs text-stone-500 dark:text-zinc-400">
                    <span><strong>Citation Standard:</strong> APA 7th / Chicago 17th / BibTeX formats available in all export modules.</span>
                    <span><strong>Peer Errata Policy:</strong> Corrections welcomed via open research repository audit.</span>
                  </div>
                </m.div>
              )}
            </div>
          </div>

          <button
            onClick={() => setShowDualEntryPanels(true)}
            className="w-full py-3.5 px-6 rounded-2xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-sm sm:text-base transition-all cursor-pointer flex items-center justify-center gap-2 border border-amber-800/40 shadow-sm active:scale-[0.99]"
          >
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>I Understand &amp; Enter Space</span>
          </button>
        </div>
      ) : (
        <m.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', damping: 24, stiffness: 280 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <h2 className="font-serif font-bold text-sm sm:text-base text-stone-900 dark:text-zinc-50">
                Select Your Curated Entry Space
              </h2>
            </div>
            <button
              onClick={() => setShowDualEntryPanels(false)}
              className="text-xs text-stone-500 dark:text-zinc-400 hover:text-stone-800 dark:hover:text-zinc-200 underline cursor-pointer"
            >
              ← Review Academic Protocol
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {/* OPTION 1: ETHNIC TREE EXPLORER */}
            <div
              onClick={() => onChooseDestination('ethnic-tree')}
              className="group relative p-5 rounded-3xl bg-white dark:bg-zinc-900/95 border border-amber-200 dark:border-amber-800/70 hover:border-amber-400 dark:hover:border-amber-600 shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70">
                      <TreeDeciduous className="w-5 h-5 text-amber-700 dark:text-amber-300" />
                    </div>
                    <div>
                      <span className="text-2xs uppercase font-semibold tracking-widest text-amber-700 dark:text-amber-300 block">
                        Option 1 • Atlantic Lineages
                      </span>
                      <h3 className="font-serif font-bold text-lg sm:text-xl text-stone-900 dark:text-zinc-50 group-hover:text-amber-800 dark:group-hover:text-amber-300 transition-colors">
                        Ethnic Tree Explorer
                      </h3>
                    </div>
                  </div>
                  <span className="text-2xs uppercase font-mono font-semibold tracking-wider text-amber-800 dark:text-amber-200 shrink-0">
                    TAST · Lineages
                  </span>
                </div>

                <div className="relative w-full h-44 sm:h-48 md:h-52 rounded-2xl overflow-hidden bg-stone-100 dark:bg-zinc-800 border border-amber-200/80 dark:border-amber-800/60 flex items-center justify-center mb-3">
                  <ProgressiveImage
                    src="/afriata-ethnic-tree.svg"
                    alt="Ethnic Tree of Life Vector Diagram"
                    width={640}
                    height={360}
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover object-center group-hover:scale-103 transition-transform duration-500"
                  />
                  <div className="absolute bottom-2.5 right-2.5 px-3 py-1 rounded-xl bg-white/95 dark:bg-zinc-900/95 text-stone-800 dark:text-zinc-100 border border-stone-200 dark:border-zinc-700 text-xs font-medium flex items-center gap-1.5 shadow-sm backdrop-blur-md">
                    <Maximize2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span className="font-semibold text-stone-900 dark:text-zinc-50">Ethnolinguistic Tree</span>
                    <span className="text-stone-500 dark:text-zinc-400">| 36K+ Voyages</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-zinc-950/90 border border-stone-200 dark:border-zinc-800 text-stone-700 dark:text-zinc-300 space-y-1">
                  <div className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300 text-xs font-semibold uppercase tracking-wider">
                    <Compass className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Ancestral Homeland &amp; Genetic Blueprint</span>
                  </div>
                  <p className="text-xs sm:text-sm text-stone-600 dark:text-zinc-300 leading-relaxed font-normal">
                    Immerse in the Transatlantic Ethnic Tree of Life — indexing 36,000+ historical slave trade voyages, ancestral homelands, linguistic branches, and molecular genetic blueprints connecting the Atlantic Diaspora across continents.
                  </p>
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onChooseDestination('ethnic-tree');
                }}
                className="w-full py-3 px-5 rounded-2xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 border border-amber-800/40 shadow-sm"
              >
                <span>Launch Ethnic Tree Explorer</span>
                <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* OPTION 2: DIGITAL DATA ATLAS */}
            <div
              onClick={() => onChooseDestination('overview')}
              className="group relative p-5 rounded-3xl bg-white dark:bg-zinc-900/95 border border-emerald-200 dark:border-emerald-800/70 hover:border-emerald-400 dark:hover:border-emerald-600 shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70">
                      <Database className="w-5 h-5 text-emerald-700 dark:text-emerald-300" />
                    </div>
                    <div>
                      <span className="text-2xs uppercase font-semibold tracking-widest text-emerald-700 dark:text-emerald-300 block">
                        Option 2 • Continental Intelligence
                      </span>
                      <h3 className="font-serif font-bold text-lg sm:text-xl text-stone-900 dark:text-zinc-50 group-hover:text-emerald-800 dark:group-hover:text-emerald-300 transition-colors">
                        Digital Data Atlas
                      </h3>
                    </div>
                  </div>
                  <span className="text-2xs uppercase font-mono font-semibold tracking-wider text-emerald-800 dark:text-emerald-200 shrink-0">
                    Overview · GIS
                  </span>
                </div>

                <div className="relative w-full h-44 sm:h-48 md:h-52 rounded-2xl overflow-hidden bg-stone-100 dark:bg-zinc-800 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center mb-3">
                  <ProgressiveImage
                    src="/hero-preview.webp"
                    alt="Digital Data Atlas Continental Overview Screenshot"
                    width={640}
                    height={360}
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover object-center group-hover:scale-103 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <AfricaUnLogo size={70} interactive={false} glow={false} />
                  </div>
                  <div className="absolute bottom-2.5 right-2.5 px-3 py-1 rounded-xl bg-white/95 dark:bg-zinc-900/95 text-stone-800 dark:text-zinc-100 border border-stone-200 dark:border-zinc-700 text-xs font-medium flex items-center gap-1.5 shadow-sm backdrop-blur-md">
                    <Globe2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="font-semibold text-stone-900 dark:text-zinc-50">54 Nations GIS</span>
                    <span className="text-stone-500 dark:text-zinc-400">| 2015–2024 Snapshot</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-zinc-950/90 border border-stone-200 dark:border-zinc-800 text-stone-700 dark:text-zinc-300 space-y-1">
                  <div className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 text-xs font-semibold uppercase tracking-wider">
                    <BarChart3 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Multilateral Indicators &amp; AfCFTA Corridor</span>
                  </div>
                  <p className="text-xs sm:text-sm text-stone-600 dark:text-zinc-300 leading-relaxed font-normal">
                    Explore curated 2015–2024 multilateral indicator snapshots with per-value status flags, 54 sovereign country dossiers across 8 thematic pillars, $3.4T AfCFTA trade corridors, and AU Agenda 2063 benchmarks.
                  </p>
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onChooseDestination('overview');
                }}
                className="w-full py-3 px-5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 border border-emerald-800/40 shadow-sm"
              >
                <span>Launch Digital Data Atlas</span>
                <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </m.div>
      )}
    </div>
  );
};

export default OnboardingEntryScreen;
