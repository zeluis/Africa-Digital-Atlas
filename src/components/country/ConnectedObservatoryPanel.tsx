import React from 'react';
import {
  Compass,
  GitCompare,
  BookOpen,
  Landmark,
  ArrowUpRight,
  Crown,
  Anchor,
  Volume2,
  Dna,
  MapPin,
} from 'lucide-react';
import type { HeritageSite } from '../../data/types';

export interface ConnectedObservatorySummary {
  unescoMatches: Array<{ id: number; name: string; category: string; danger: boolean }>;
  kingdoms: Array<{ id: string; name: string; period: string; capital: string }>;
  toponyms?: Array<{
    antiqueName: string;
    indigenousName: string;
    modernName: string;
    modernCountry: string;
    category: string;
    plateSource: string;
  }>;
  ports: Array<{ id: string; name: string; region: string; estimatedEmbarkations?: number }>;
  portRegions: string[];
  totalPortEmbarkations: number;
  motherTongues: Array<{ id: string; language: string; autonym: string; family: string; greetingText: string }>;
  ethnicGroups: string[];
  peerId: string;
  peerName: string;
}

export interface ConnectedObservatoryPanelProps {
  entity: { id: string; name: string };
  countryCalmClass: string;
  heritageSites: HeritageSite[];
  connectedObservatory: ConnectedObservatorySummary;
  onNavigateObservatory: (target: string) => void;
  onOpenCiteDossier: () => void;
}

export const ConnectedObservatoryPanel: React.FC<ConnectedObservatoryPanelProps> = ({
  entity,
  countryCalmClass,
  heritageSites,
  connectedObservatory,
  onNavigateObservatory,
  onOpenCiteDossier,
}) => {
  return (
    <div className="lg:col-span-12">
      <div
        className={`density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 md:p-6 space-y-4 shadow-xs transition-colors ${countryCalmClass}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800 pb-3">
          <div>
            <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Connected Observatory Records</span>
            </h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
              Cross-module historical, heritage, maritime, and linguistic records linked to {entity.name}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigateObservatory(`compare?countries=${entity.id},${connectedObservatory.peerId}`)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-300 dark:hover:border-emerald-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <GitCompare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Compare with {connectedObservatory.peerName}</span>
            </button>
            <button
              type="button"
              onClick={onOpenCiteDossier}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Cite / Export Dossier</span>
            </button>
          </div>
        </div>

        <div className="density-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {/* 1. UNESCO Heritage */}
          <div className="density-card-sm rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/80 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400">
                <Landmark className="w-3.5 h-3.5" />
                <span>UNESCO Heritage</span>
              </div>
              {connectedObservatory.unescoMatches.length > 0 ? (
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {connectedObservatory.unescoMatches.length} documented property{connectedObservatory.unescoMatches.length === 1 ? '' : 'ies'}
                  </div>
                  <div className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                    {connectedObservatory.unescoMatches.slice(0, 2).map(s => s.name).join(' · ')}
                  </div>
                </div>
              ) : heritageSites.length > 0 ? (
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {heritageSites.length} curated heritage site{heritageSites.length === 1 ? '' : 's'}
                  </div>
                  <div className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                    {heritageSites.slice(0, 2).map(s => s.name).join(' · ')}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Explore continental UNESCO Cultural &amp; Natural inscriptions archive.
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                const firstWhcId = connectedObservatory.unescoMatches[0]?.id;
                onNavigateObservatory(firstWhcId ? `heritage?id=${firstWhcId}` : 'heritage');
              }}
              className="inline-flex items-center justify-between text-xs font-semibold text-purple-700 dark:text-purple-400 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
            >
              <span>Open Heritage Archive</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 2. Pre-Colonial Kingdoms */}
          <div className="density-card-sm rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/80 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                <Crown className="w-3.5 h-3.5" />
                <span>Pre-Colonial Polities</span>
              </div>
              {connectedObservatory.kingdoms.length > 0 ? (
                <div className="space-y-1.5">
                  <div className="flex flex-wrap gap-1.5">
                    {connectedObservatory.kingdoms.slice(0, 3).map((k) => (
                      <button
                        key={k.id}
                        type="button"
                        onClick={() => onNavigateObservatory(`archival-cartography?tab=kingdoms&kingdom=${k.id}`)}
                        className="text-left text-xs font-semibold text-amber-800 dark:text-amber-300 hover:underline cursor-pointer"
                      >
                        {k.name}
                      </button>
                    ))}
                  </div>
                  <div className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
                    {connectedObservatory.kingdoms[0].period} · Capital {connectedObservatory.kingdoms[0].capital}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Inspect 1688–1851 copperplate cartography &amp; pre-colonial state matrices.
                </p>
              )}
              {connectedObservatory.toponyms && connectedObservatory.toponyms.length > 0 && (
                <div className="pt-1.5 border-t border-zinc-200/70 dark:border-zinc-800 space-y-1">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                    <span>Archival Toponyms</span>
                  </div>
                  <div className="flex flex-wrap gap-x-2 gap-y-1">
                    {connectedObservatory.toponyms.slice(0, 2).map((topo) => (
                      <button
                        key={topo.antiqueName}
                        type="button"
                        onClick={() =>
                          onNavigateObservatory(
                            `archival-cartography?tab=curtain&toponym=${encodeURIComponent(topo.antiqueName)}`
                          )
                        }
                        className="text-left text-[11px] font-serif font-semibold text-amber-800 dark:text-amber-300 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
                        title={`Locate "${topo.antiqueName}" (${topo.plateSource}) on Archival Curtain`}
                      >
                        &ldquo;{topo.antiqueName}&rdquo;
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                const firstK = connectedObservatory.kingdoms[0]?.id;
                const firstToponym = connectedObservatory.toponyms?.[0]?.antiqueName;
                onNavigateObservatory(
                  firstK
                    ? `archival-cartography?tab=kingdoms&kingdom=${firstK}`
                    : firstToponym
                      ? `archival-cartography?tab=curtain&toponym=${encodeURIComponent(firstToponym)}`
                      : 'archival-cartography'
                );
              }}
              className="inline-flex items-center justify-between text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
            >
              <span>Open Archival Cartography</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 3. SlaveVoyages Maritime Ports & Flows */}
          <div className="density-card-sm rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/80 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                <Anchor className="w-3.5 h-3.5" />
                <span>Middle Passage Ports</span>
              </div>
              {connectedObservatory.ports.length > 0 ? (
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {connectedObservatory.ports.length} coastal enclave{connectedObservatory.ports.length === 1 ? '' : 's'} · {connectedObservatory.portRegions.join(' / ')}
                  </div>
                  <div className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                    {connectedObservatory.ports.slice(0, 3).map(p => p.name).join(' · ')}
                    {connectedObservatory.totalPortEmbarkations > 0
                      ? ` · ~${connectedObservatory.totalPortEmbarkations.toLocaleString()} est. embarkations`
                      : ''}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Explore 36,108 documented voyages &amp; 47 African coastal embarkation enclaves.
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                const firstPort = connectedObservatory.ports[0]?.id;
                onNavigateObservatory(
                  firstPort ? `slave-trade?subtab=ports&port=${encodeURIComponent(firstPort)}` : 'slave-trade'
                );
              }}
              className="inline-flex items-center justify-between text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
            >
              <span>Open Voyages Observatory</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 4. Mother Tongues Audio Clips */}
          <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/80 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                <Volume2 className="w-3.5 h-3.5" />
                <span>Mother Tongue Audio</span>
              </div>
              {connectedObservatory.motherTongues.length > 0 ? (
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {connectedObservatory.motherTongues.map(m => `${m.language} (${m.autonym})`).slice(0, 2).join(' · ')}
                  </div>
                  <div className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                    {connectedObservatory.motherTongues[0].family} · &ldquo;{connectedObservatory.motherTongues[0].greetingText}&rdquo;
                  </div>
                </div>
              ) : (
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Listen to 18 documented African mother-tongue waveforms &amp; phonetic typologies.
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                const firstLangId = connectedObservatory.motherTongues[0]?.id;
                onNavigateObservatory(firstLangId ? `languages?lang=${firstLangId}` : 'languages');
              }}
              className="inline-flex items-center justify-between text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
            >
              <span>Open Languages &amp; Audio</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 5. Ethnographic Groups & Ancestral Tree */}
          <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/80 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                <Dna className="w-3.5 h-3.5" />
                <span>Ethnic Lineages</span>
              </div>
              {connectedObservatory.ethnicGroups.length > 0 ? (
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {connectedObservatory.ethnicGroups.length} mapped group{connectedObservatory.ethnicGroups.length === 1 ? '' : 's'}
                  </div>
                  <div className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                    {connectedObservatory.ethnicGroups.slice(0, 4).join(' · ')}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Inspect 310+ documented African ethnic groups &amp; phylogenetic cladograms.
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                const firstGroup = connectedObservatory.ethnicGroups[0];
                onNavigateObservatory(
                  firstGroup ? `ethnic-tree?group=${encodeURIComponent(firstGroup)}` : 'ethnic-tree'
                );
              }}
              className="inline-flex items-center justify-between text-xs font-semibold text-amber-800 dark:text-amber-300 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
            >
              <span>Open Ethnic Tree</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConnectedObservatoryPanel;
