import React from 'react';
import { AtlasEntity } from '../../data/types';
import { atlas } from '../../data/atlas-store';
import type { CountryHeaderMetadata } from '../../data/countryHeaderData';
import type { CountrySilhouetteData } from '../../data/countrySilhouettes';
import { CountrySilhouette } from '../CountrySilhouette';
import { CountryFlag } from '../CountryFlag';
import { RegionalHistoricCorridorsSection } from '../RegionalHistoricCorridorsSection';
import {
  Globe2,
  Compass,
  Layers,
  Users,
  Award,
  Sparkles,
  Activity,
  ArrowRight,
  Landmark,
  Anchor,
  Building
} from 'lucide-react';

export interface PillarSectionCommonProps {
  currentEntity: AtlasEntity;
  headerData?: CountryHeaderMetadata;
  silhouette?: CountrySilhouetteData;
  tonalBadgeText: string;
  calmClass: string;
  onSelectCountry: (countryId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

function formatPctMetric(rawFact: string | undefined, indicatorValue: number | null): string {
  if (rawFact && rawFact.trim().length > 0) return rawFact;
  if (indicatorValue !== null && Number.isFinite(indicatorValue)) {
    return `${indicatorValue.toFixed(1)}%`;
  }
  return '—';
}

export const GeographyPillarSection: React.FC<PillarSectionCommonProps> = ({
  currentEntity,
  headerData,
  silhouette,
  tonalBadgeText,
  calmClass,
  onSelectCountry,
}) => {
  const forestCoverDisplay = formatPctMetric(
    currentEntity.facts?.forestCover,
    atlas.getIndicatorValue(currentEntity.id, 'AG.LND.FRST.ZS')
  );
  const arableLandDisplay = formatPctMetric(
    currentEntity.facts?.arableLand,
    atlas.getIndicatorValue(currentEntity.id, 'AG.LND.AGRI.ZS')
  );
  const coastlineDisplay =
    silhouette?.shapeType === 'landlocked'
      ? 'Landlocked'
      : currentEntity.facts?.coastline || 'Littoral';
  const timezoneDisplay = headerData?.utcOffset
    ? `${headerData.utcOffset}${headerData.timeZoneAbbr ? ` (${headerData.timeZoneAbbr})` : ''}`
    : '—';

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div
          className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between ${calmClass}`}
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-3">
              <div className="space-y-1">
                <span className={`text-[10px] font-mono font-bold uppercase tracking-wider block ${tonalBadgeText}`}>
                  SPATIAL MORPHOLOGY &amp; GEODETIC ATLAS
                </span>
                <h3 className="text-lg md:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
                  <Compass className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{currentEntity.name} Territorial Morphology</span>
                </h3>
              </div>
            </div>

            <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Geographic contours, terrestrial boundaries, hydrographic drainage systems, and physical topography defining the territorial sovereignty of {currentEntity.name}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60 text-xs font-mono font-bold">
            <span className="text-zinc-700 dark:text-zinc-300">
              {currentEntity.landAreaKm2 ? `${currentEntity.landAreaKm2.toLocaleString()} km² Surface Area` : 'Surface Area —'}
            </span>
            <span className="text-zinc-400" aria-hidden="true">·</span>
            <span className="text-emerald-700 dark:text-emerald-400 capitalize">
              {currentEntity.geographicType} State
            </span>
          </div>
        </div>

        <div className="rounded-3xl border border-emerald-200/80 dark:border-emerald-900/60 bg-linear-to-br from-emerald-50/70 via-white to-emerald-50/40 dark:from-emerald-950/30 dark:via-zinc-950 dark:to-zinc-900 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 border-b border-emerald-200/60 dark:border-emerald-800/40 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center border border-emerald-200 dark:border-emerald-800/80 shrink-0">
                  <Globe2 className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-emerald-700 dark:text-emerald-400 block">
                    GEODETIC &amp; MORPHOLOGICAL MATRIX
                  </span>
                  <h4 className="font-bold text-sm md:text-base text-zinc-900 dark:text-zinc-100 font-display">
                    Territorial Coordinates &amp; Eco-Zones
                  </h4>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                {currentEntity.subregion}
              </span>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Hydrographic drainage networks, forest canopy cover ({forestCoverDisplay}), agricultural soil reaches, and regional sovereign borders across {currentEntity.region}.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-emerald-200/60 dark:border-emerald-800/40 text-center">
            <div className="p-2 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-emerald-200/70 dark:border-emerald-900/40">
              <div className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400 uppercase">Capital</div>
              <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate mt-0.5">{headerData?.capital || currentEntity.capital || '—'}</div>
            </div>
            <div className="p-2 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-emerald-200/70 dark:border-emerald-900/40">
              <div className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400 uppercase">Forest</div>
              <div className="text-xs font-bold font-mono text-emerald-700 dark:text-emerald-400 mt-0.5">{forestCoverDisplay}</div>
            </div>
            <div className="p-2 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-emerald-200/70 dark:border-emerald-900/40">
              <div className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400 uppercase">Coastline</div>
              <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate mt-0.5">{coastlineDisplay}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 space-y-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display">
                  High-Precision Vector Silhouette
                </h4>
              </div>
              <span className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400">Natural Earth 50m</span>
            </div>

            <div className="flex justify-center items-center py-4 bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl border border-zinc-100 dark:border-zinc-800/80">
              <CountrySilhouette entityId={currentEntity.id} size="lg" interactive={true} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800">
                <div className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400 uppercase">Geographic Center</div>
                <div className="font-mono font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">
                  {silhouette?.geoCenter ? `${silhouette.geoCenter.lat.toFixed(2)}°N, ${silhouette.geoCenter.lng.toFixed(2)}°E` : 'Documented'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800">
                <div className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400 uppercase">Capital City</div>
                <div className="font-mono font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">
                  {headerData?.capital || currentEntity.capital || '—'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800">
                <div className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400 uppercase">Subregion</div>
                <div className="font-mono font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">
                  {currentEntity.subregion}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800">
                <div className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400 uppercase">Timezone / UTC</div>
                <div className="font-mono font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">
                  {timezoneDisplay}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-7 space-y-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display">
                  Hydrographic Basins &amp; Topographical Relief
                </h4>
              </div>
              <span className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400">UN Statistics Division</span>
            </div>

            <div className="space-y-3">
              <div className={`p-4 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 space-y-1.5 ${calmClass}`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Primary Watershed &amp; Drainage Basin</span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-bold">Transboundary</span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Part of the extensive {currentEntity.region} continental aquatic network, anchoring agricultural irrigation, artisanal fisheries, and inland fluvial freight.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 flex flex-col justify-between ${calmClass}`}>
                  <span className="text-[10px] uppercase font-mono text-zinc-500">Forest Canopy</span>
                  <span className="text-base font-extrabold font-mono text-zinc-900 dark:text-zinc-100 mt-1">
                    {forestCoverDisplay}
                  </span>
                  <span className="text-[10px] text-zinc-500 mt-1">WDI AG.LND.FRST.ZS</span>
                </div>
                <div className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 flex flex-col justify-between ${calmClass}`}>
                  <span className="text-[10px] uppercase font-mono text-zinc-500">Agricultural Land</span>
                  <span className="text-base font-extrabold font-mono text-zinc-900 dark:text-zinc-100 mt-1">
                    {arableLandDisplay}
                  </span>
                  <span className="text-[10px] text-zinc-500 mt-1">WDI AG.LND.AGRI.ZS</span>
                </div>
                <div className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 flex flex-col justify-between ${calmClass}`}>
                  <span className="text-[10px] uppercase font-mono text-zinc-500">Coastline Status</span>
                  <span className="text-base font-extrabold font-mono text-zinc-900 dark:text-zinc-100 mt-1">
                    {silhouette?.shapeType === 'landlocked' ? 'Landlocked' : (currentEntity.facts?.coastline || 'Littoral Reach')}
                  </span>
                  <span className="text-[10px] text-zinc-500 mt-1">Territorial waters</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-display text-zinc-800 dark:text-zinc-200">
                  Regional Sovereign Partners ({currentEntity.region})
                </span>
                <span className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400">Click to inspect</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {atlas.getEntitiesByRegion(currentEntity.region).slice(0, 8).map(neighbor => (
                  <button
                    key={neighbor.id}
                    onClick={() => onSelectCountry(neighbor.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      neighbor.id === currentEntity.id
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                        : 'bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <CountryFlag entityId={neighbor.id} size="sm" />
                    <span>{neighbor.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const HistoryPillarSection: React.FC<
  PillarSectionCommonProps & { kingdomsRoute?: string }
> = ({
  currentEntity,
  headerData,
  tonalBadgeText,
  calmClass,
  kingdomsRoute = 'archival-cartography?tab=kingdoms',
  onNavigateTab,
}) => {
  const independenceDisplay = headerData?.independenceDate || currentEntity.independenceYear || '—';
  const unMemberDisplay = headerData?.unMemberDate || '—';

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div
          className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between ${calmClass}`}
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-3">
              <div className="space-y-1">
                <span className={`text-[10px] font-mono font-bold uppercase tracking-wider block ${tonalBadgeText}`}>
                  HISTORIOGRAPHY &amp; LIBERATION CHRONOLOGY
                </span>
                <h3 className="text-lg md:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
                  <Landmark className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>{currentEntity.name} Sovereignty Milestones</span>
                </h3>
              </div>
            </div>

            <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              From pre-colonial monarchies and trans-continental trading arteries to anti-colonial liberation struggles, constitutional declarations, and Pan-African solidarity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60 text-xs font-mono font-bold">
            <span className="text-amber-800 dark:text-amber-300">
              Proclaimed {independenceDisplay}
            </span>
            <span className="text-zinc-400" aria-hidden="true">·</span>
            <span className="text-zinc-700 dark:text-zinc-300">
              UN Admission {unMemberDisplay}
            </span>
          </div>
        </div>

        <div className="rounded-3xl border border-amber-200/80 dark:border-amber-900/60 bg-linear-to-br from-amber-50/70 via-white to-amber-50/40 dark:from-amber-950/30 dark:via-zinc-950 dark:to-zinc-900 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 border-b border-amber-200/60 dark:border-amber-800/40 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 flex items-center justify-center border border-amber-200 dark:border-amber-800/80 shrink-0">
                  <Anchor className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-700 dark:text-amber-400 block">
                    TRANSATLANTIC RESEARCH ARCHIVE
                  </span>
                  <h4 className="font-bold text-sm md:text-base text-zinc-900 dark:text-zinc-100 font-display">
                    Slave Voyages &amp; Master Reports
                  </h4>
                </div>
              </div>
              {onNavigateTab && (
                <button
                  onClick={() => onNavigateTab('slave-trade')}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer shrink-0"
                >
                  <span>Launch</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              36,000+ trans-Atlantic voyages, coastal embarkation corridors, and curated literature syntheses on international law, reparations, and institutions.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-amber-200/60 dark:border-amber-800/40">
            <button
              type="button"
              onClick={() => onNavigateTab?.('slave-trade')}
              className="p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 hover:bg-amber-100/50 dark:hover:bg-zinc-800 border border-amber-200/70 dark:border-amber-900/40 text-left transition-all group cursor-pointer"
            >
              <div className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100 font-display truncate">
                Slave Voyages
              </div>
              <div className="text-[10px] text-zinc-500 truncate">36,000+ records</div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab?.(kingdomsRoute)}
              className="p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 hover:bg-amber-100/50 dark:hover:bg-zinc-800 border border-amber-200/70 dark:border-amber-900/40 text-left transition-all group cursor-pointer"
            >
              <div className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100 font-display truncate">
                Kingdoms Map
              </div>
              <div className="text-[10px] text-zinc-500 truncate">1688–1851 Polities</div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab?.('african-development-foundations')}
              className="p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 hover:bg-amber-100/50 dark:hover:bg-zinc-800 border border-amber-200/70 dark:border-amber-900/40 text-left transition-all group cursor-pointer"
            >
              <div className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100 font-display truncate">
                Foundations
              </div>
              <div className="text-[10px] text-zinc-500 truncate">Economic history</div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab?.('research-directory')}
              className="p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 hover:bg-amber-100/50 dark:hover:bg-zinc-800 border border-amber-200/70 dark:border-amber-900/40 text-left transition-all group cursor-pointer"
            >
              <div className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100 font-display truncate">
                Directory
              </div>
              <div className="text-[10px] text-zinc-500 truncate">10 Monographs</div>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 space-y-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500" />
                <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display">
                  Constitutional &amp; Sovereign Genesis
                </h4>
              </div>
              <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">Treaty Registry</span>
            </div>

            <div className="space-y-3 text-xs">
              <div className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 ${calmClass}`}>
                <div className="text-[10px] font-mono text-zinc-500 uppercase">National Independence Proclamation</div>
                <div className="text-sm font-extrabold font-display text-zinc-900 dark:text-zinc-100 mt-1">
                  {independenceDisplay}
                </div>
                <div className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-1">
                  {headerData?.independenceFrom ? `Independence from ${headerData.independenceFrom}` : 'National Sovereignty formally documented'}
                </div>
              </div>

              <div className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 ${calmClass}`}>
                <div className="text-[10px] font-mono text-zinc-500 uppercase">United Nations General Assembly</div>
                <div className="text-sm font-extrabold font-display text-zinc-900 dark:text-zinc-100 mt-1">
                  {unMemberDisplay}
                </div>
                <div className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-1">
                  {headerData?.unStatus || 'United Nations membership record'}
                </div>
              </div>

              <div className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 ${calmClass}`}>
                <div className="text-[10px] font-mono text-zinc-500 uppercase">Form of Government</div>
                <div className="text-sm font-extrabold font-display text-zinc-900 dark:text-zinc-100 mt-1">
                  {headerData?.governmentType || currentEntity.governmentType || '—'}
                </div>
                <div className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-1">
                  Constitutional authority exercising sovereign jurisdiction
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <RegionalHistoricCorridorsSection region={currentEntity.region} />
        </div>
      </div>
    </div>
  );
};

export const PeoplePillarSection: React.FC<
  PillarSectionCommonProps & { ethnicTreeRoute?: string }
> = ({
  currentEntity,
  headerData,
  tonalBadgeText,
  calmClass,
  ethnicTreeRoute = 'ethnic-tree',
  onNavigateTab,
}) => {
  const rawPop = atlas.getIndicatorValue(currentEntity.id, 'SP.POP.TOTL');
  const factPop = currentEntity.facts?.population ? parseFloat(currentEntity.facts.population) : NaN;
  const populationDisplay =
    rawPop !== null && Number.isFinite(rawPop)
      ? `${(rawPop >= 10_000 ? rawPop / 1_000_000 : rawPop).toFixed(2)}M`
      : Number.isFinite(factPop)
        ? `${factPop.toFixed(2)}M`
        : '—';

  const hdiVal =
    atlas.getIndicatorValue(currentEntity.id, 'UNDP.HDI.INDEX') ??
    (currentEntity.facts?.hdi && Number.isFinite(parseFloat(currentEntity.facts.hdi))
      ? parseFloat(currentEntity.facts.hdi)
      : null);
  const hdiDisplay = hdiVal !== null ? hdiVal.toFixed(3) : '—';

  const urbanDisplay = formatPctMetric(
    currentEntity.facts?.urbanPopulation,
    atlas.getIndicatorValue(currentEntity.id, 'SP.URB.TOTL.IN.ZS')
  );

  const rawLifeExp =
    currentEntity.facts?.lifeExpectancy && Number.isFinite(parseFloat(String(currentEntity.facts.lifeExpectancy)))
      ? parseFloat(String(currentEntity.facts.lifeExpectancy))
      : atlas.getIndicatorValue(currentEntity.id, 'SP.DYN.LE00.IN');
  const lifeExpShort = rawLifeExp !== null && Number.isFinite(rawLifeExp) ? `${rawLifeExp.toFixed(1)}y` : '—';
  const lifeExpFull = rawLifeExp !== null && Number.isFinite(rawLifeExp) ? `${rawLifeExp.toFixed(1)} Years` : '—';

  const literacyDisplay = formatPctMetric(
    currentEntity.facts?.literacyRate,
    atlas.getIndicatorValue(currentEntity.id, 'SE.ADT.LITR.ZS')
  );

  const medianAgeVal = atlas.getIndicatorValue(currentEntity.id, 'SP.POP.MEDN.AGE');
  const medianAgeDisplay =
    medianAgeVal !== null && Number.isFinite(medianAgeVal) ? `${medianAgeVal.toFixed(1)}y` : '—';

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div
          className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between ${calmClass}`}
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-3">
              <div className="space-y-1">
                <span className={`text-[10px] font-mono font-bold uppercase tracking-wider block ${tonalBadgeText}`}>
                  DEMOGRAPHY, GENERATIONAL VIGOR &amp; HDI
                </span>
                <h3 className="text-lg md:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
                  <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <span>{currentEntity.name} Human Capital</span>
                </h3>
              </div>
            </div>

            <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Age cohort distribution, demographic transition indicators, urbanization rates, human capital indices, and longevity across {currentEntity.name}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60 text-xs font-mono font-bold">
            <span className="text-zinc-800 dark:text-zinc-200">
              {populationDisplay !== '—' ? `${populationDisplay} Population` : 'Population —'}
            </span>
            <span className="text-zinc-400" aria-hidden="true">·</span>
            <span className="text-indigo-800 dark:text-indigo-300">
              HDI {hdiDisplay}
            </span>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab(ethnicTreeRoute)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold font-sans transition-all shadow-xs cursor-pointer ml-auto"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Ethnic Tree</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-indigo-200/80 dark:border-indigo-900/60 bg-linear-to-br from-indigo-50/70 via-white to-indigo-50/40 dark:from-indigo-950/30 dark:via-zinc-950 dark:to-zinc-900 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 border-b border-indigo-200/60 dark:border-indigo-800/40 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 flex items-center justify-center border border-indigo-200 dark:border-indigo-800/80 shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-indigo-700 dark:text-indigo-400 block">
                    YOUTH VANGUARD &amp; LONGEVITY
                  </span>
                  <h4 className="font-bold text-sm md:text-base text-zinc-900 dark:text-zinc-100 font-display">
                    Generational Capital &amp; Vitality
                  </h4>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                UN DESA
              </span>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              National median age and longevity snapshot paired with UN DESA demographic cohort patterns across {currentEntity.subregion}.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-indigo-200/60 dark:border-indigo-800/40 text-center">
            <div className="p-2 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-indigo-200/70 dark:border-indigo-900/40">
              <div className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Median Age</div>
              <div className="text-xs font-bold font-mono text-indigo-600 dark:text-indigo-400 mt-0.5">{medianAgeDisplay}</div>
            </div>
            <div className="p-2 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-indigo-200/70 dark:border-indigo-900/40">
              <div className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Urban</div>
              <div className="text-xs font-bold font-mono text-zinc-900 dark:text-zinc-100 mt-0.5">{urbanDisplay}</div>
            </div>
            <div className="p-2 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-indigo-200/70 dark:border-indigo-900/40">
              <div className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Life Exp</div>
              <div className="text-xs font-bold font-mono text-zinc-900 dark:text-zinc-100 mt-0.5">{lifeExpShort}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              Continental Age Cohorts
            </h4>
            <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">AU Avg (UN DESA)</span>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-zinc-600 dark:text-zinc-400">Youth (Under 25 Years, AU Avg)</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">~60%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                <div className="h-full bg-indigo-500 rounded-full w-[60%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-zinc-600 dark:text-zinc-400">Working Age (25–64, AU Avg)</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">~36%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full w-[36%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-zinc-600 dark:text-zinc-400">Elders (65+ Years, AU Avg)</span>
                <span className="font-mono text-amber-600 dark:text-amber-400">~4%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full w-[4%]" />
              </div>
            </div>
          </div>

          <p className="text-[11px] text-zinc-500 leading-relaxed pt-2 border-t border-zinc-100 dark:border-zinc-800">
            Continental UN DESA age-structure benchmark shown alongside {currentEntity.name}&apos;s indexed median age ({medianAgeDisplay}).
          </p>
        </div>

        <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
              <Building className="w-4 h-4 text-emerald-500" />
              Urbanization &amp; Conurbations
            </h4>
            <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">UN Habitat</span>
          </div>

          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800">
              <div className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Capital Conurbation</div>
              <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">
                {headerData?.capital || currentEntity.capital || '—'}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800">
                <div className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Urban Share</div>
                <div className="text-sm font-bold font-mono text-zinc-900 dark:text-zinc-100 mt-0.5">
                  {urbanDisplay}
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800">
                <div className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Population</div>
                <div className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {populationDisplay}
                </div>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-zinc-500 leading-relaxed pt-2 border-t border-zinc-100 dark:border-zinc-800">
            Infrastructure expansion connecting peri-urban growth corridors with regional trading nodes.
          </p>
        </div>

        <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display flex items-center gap-2">
              <Activity className="w-4 h-4 text-rose-500" />
              Human Capital &amp; Longevity
            </h4>
            <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">UNDP HDR</span>
          </div>

          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800">
              <div className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Life Expectancy at Birth</div>
              <div className="text-sm font-bold font-mono text-zinc-900 dark:text-zinc-100 mt-0.5">
                {lifeExpFull}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800">
              <div className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Adult Literacy Rate</div>
              <div className="text-sm font-bold font-mono text-zinc-900 dark:text-zinc-100 mt-0.5">
                {literacyDisplay}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-zinc-500 leading-relaxed pt-2 border-t border-zinc-100 dark:border-zinc-800">
            Documented outcomes across higher education, primary schooling, and community healthcare networks.
          </p>
        </div>
      </div>
    </div>
  );
};
