import React, { useState, useMemo } from 'react';
import { useLocaleNamespace, useFormatNumber } from '../i18n/LanguageContext';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip as RechartsTooltip
} from 'recharts';
import { atlas } from '../data/atlas-store';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { AtlasEntity } from '../data/types';
import { CountryFlag } from './CountryFlag';
import { ThematicPillarId } from '../services/wikipediaService';
import { usePrefersReducedMotion } from '../utils/motion';
import { ChartAccessibleTable } from './common/ChartAccessibleTable';
import { 
  Sparkles, 
  Award, 
  Compass, 
  TrendingUp, 
  Zap, 
  Users, 
  BookOpen, 
  ShieldCheck, 
  Trees 
} from 'lucide-react';

interface MultiCountryRadarMatrixProps {
  countries: AtlasEntity[];
  onSelectCountry?: (entityId: string) => void;
}

// Distinct high-contrast palette for compared nations
export const COUNTRY_RADAR_COLORS = [
  {
    stroke: '#10B981',
    fill: '#10B981',
    name: 'Emerald',
    hex: '#10B981',
    dotClass: 'bg-emerald-500',
    textClass: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    stroke: '#F59E0B',
    fill: '#F59E0B',
    name: 'Amber',
    hex: '#F59E0B',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-600 dark:text-amber-400',
  },
  {
    stroke: '#6366F1',
    fill: '#6366F1',
    name: 'Indigo',
    hex: '#6366F1',
    dotClass: 'bg-indigo-500',
    textClass: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    stroke: '#EC4899',
    fill: '#EC4899',
    name: 'Rose',
    hex: '#EC4899',
    dotClass: 'bg-rose-500',
    textClass: 'text-rose-600 dark:text-rose-400',
  },
];

// Normalized indicator helpers (0 - 100 benchmark against continental extremes)
function computePillarScores(
  countryId: string,
  ed: (key: string, vars?: Record<string, string | number>) => string,
  fmtNum: (value: number, options?: Intl.NumberFormatOptions) => string
): { scores: Record<ThematicPillarId, number>; raw: Record<ThematicPillarId, string> } {
  const entity = atlas.getEntity(countryId);
  if (!entity) {
    return {
      scores: {
        geography: 50,
        history: 50,
        people: 50,
        languages: 50,
        culture: 50,
        climate: 50,
        economy: 50,
        future: 50,
      },
      raw: {
        geography: '—',
        history: '—',
        people: '—',
        languages: '—',
        culture: '—',
        climate: '—',
        economy: '—',
        future: '—',
      }
    };
  }

  // 1. Geography: Land Area (log-scaled) & Maritime access
  const area = entity.landAreaKm2 || 100000;
  const geoScore = Math.min(100, Math.max(25, Math.round((Math.log10(area) - 3) * 30)));

  // 2. History: Liberation & Sovereign Consolidation
  const unDate = entity.independenceYear || (entity.unMemberDate ? parseInt(entity.unMemberDate.slice(0, 4), 10) : 1960);
  const yearsIndependence = Math.max(0, 2026 - unDate);
  const histScore = Math.min(100, Math.max(35, Math.round(yearsIndependence * 1.1 + 20)));

  // 3. People: HDI & Life Expectancy
  const hdi = atlas.getIndicatorValue(countryId, 'UNDP.HDI.INDEX') || 0.52;
  const lifeExp = atlas.getIndicatorValue(countryId, 'SP.DYN.LE00.IN') || 63;
  const peopleScore = Math.min(100, Math.max(20, Math.round(hdi * 85 + (lifeExp / 80) * 25)));

  // 4. Languages & Literacy
  const literacy = atlas.getIndicatorValue(countryId, 'SE.ADT.LITR.ZS') || 65;
  const langCount = (entity.languages?.official?.length || 1) + (entity.languages?.national?.length || 0);
  const langScore = Math.min(100, Math.max(25, Math.round(literacy * 0.8 + Math.min(langCount * 5, 20))));

  // 5. Culture & Heritage
  const heritageSites = atlas.getHeritageSites(countryId).length;
  const cultureScore = Math.min(100, Math.max(30, Math.round(35 + heritageSites * 12)));

  // 6. Climate & Ecological Resilience
  const renewables = atlas.getIndicatorValue(countryId, 'EG.FEC.RNEW.ZS') || 40;
  const climateScore = Math.min(100, Math.max(25, Math.round(renewables * 0.9 + 15)));

  // 7. Economy & Sovereignty
  const gdp = atlas.getIndicatorValue(countryId, 'NY.GDP.MKTP.CD') || 10;
  const growth = atlas.getIndicatorValue(countryId, 'NY.GDP.MKTP.KD.ZG') || 3.5;
  const gdpScore = Math.min(100, Math.max(25, Math.round(Math.log10(Math.max(1, gdp)) * 25 + growth * 4)));

  // 8. Future & Innovation
  const electricity = atlas.getIndicatorValue(countryId, 'EG.ELC.ACCS.ZS') || 50;
  const futureScore = Math.min(100, Math.max(20, Math.round(electricity * 0.9 + 12)));

  return {
    scores: {
      geography: geoScore,
      history: histScore,
      people: peopleScore,
      languages: langScore,
      culture: cultureScore,
      climate: climateScore,
      economy: gdpScore,
      future: futureScore,
    },
    raw: {
      geography: ed('mrm.raw_geo', { area: fmtNum(area) }),
      history: ed('mrm.raw_hist', { year: unDate }),
      people: ed('mrm.raw_people', { hdi: hdi.toFixed(3), years: lifeExp.toFixed(1) }),
      languages: ed('mrm.raw_lang', { lit: literacy.toFixed(0), count: langCount }),
      culture: ed('mrm.raw_cult', { count: heritageSites }),
      climate: ed('mrm.raw_clim', { pct: renewables.toFixed(0) }),
      economy: ed('mrm.raw_econ', { gdp: gdp.toFixed(1), growth: growth.toFixed(1) }),
      future: ed('mrm.raw_fut', { pct: electricity.toFixed(0) }),
    }
  };
}

export const MultiCountryRadarMatrix: React.FC<MultiCountryRadarMatrixProps> = ({
  countries,
  onSelectCountry
}) => {
  const ed = useLocaleNamespace('editorial');
  const fmtNum = useFormatNumber();
  const extendedLoaded = useAtlasExtendedLoaded();
  const obsRevision = useAtlasObservationRevision();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeView, setActiveView] = useState<'radar' | 'cards' | 'both'>('both');
  const [hoveredPillar, setHoveredPillar] = useState<ThematicPillarId | null>(null);

  // Compute scores for each country
  const countryDossiers = useMemo(() => {
    return countries.map((c, idx) => {
      const { scores, raw } = computePillarScores(c.id, ed, fmtNum);
      const color = COUNTRY_RADAR_COLORS[idx % COUNTRY_RADAR_COLORS.length];
      return {
        country: c,
        scores,
        raw,
        color,
        overallAvg: Math.round(
          Object.values(scores).reduce((a, b) => a + b, 0) / Object.values(scores).length
        )
      };
    });
  }, [countries, extendedLoaded, obsRevision, ed, fmtNum]);

  // Transform into Recharts Radar dataset
  const radarChartData = useMemo(() => {
    const pillars: { id: ThematicPillarId; short: string; label: string }[] = [
      { id: 'geography', short: ed('mrm.p_geo_s'), label: ed('mrm.p_geo_l') },
      { id: 'history', short: ed('mrm.p_hist_s'), label: ed('mrm.p_hist_l') },
      { id: 'people', short: ed('mrm.p_peop_s'), label: ed('mrm.p_peop_l') },
      { id: 'languages', short: ed('mrm.p_lang_s'), label: ed('mrm.p_lang_l') },
      { id: 'culture', short: ed('mrm.p_cult_s'), label: ed('mrm.p_cult_l') },
      { id: 'climate', short: ed('mrm.p_clim_s'), label: ed('mrm.p_clim_l') },
      { id: 'economy', short: ed('mrm.p_econ_s'), label: ed('mrm.p_econ_l') },
      { id: 'future', short: ed('mrm.p_fut_s'), label: ed('mrm.p_fut_l') },
    ];

    return pillars.map(p => {
      const entry: Record<string, string | number> = {
        pillar: p.short,
        pillarId: p.id,
        fullName: p.label
      };
      countryDossiers.forEach(cd => {
        entry[cd.country.id] = cd.scores[p.id];
      });
      return entry;
    });
  }, [countryDossiers, ed]);

  return (
    <div className="space-y-6">
      {/* Control Bar & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 md:p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm md:text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <span>{ed('mrm.title')}</span>
              <span className="text-2xs font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                {ed('mrm.scale')}
              </span>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {ed('mrm.subtitle')}
            </p>
          </div>
        </div>

        {/* View Switcher */}
        <div className="flex items-center bg-zinc-200/70 dark:bg-zinc-800 p-1 rounded-xl text-xs font-semibold self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveView('both')}
            className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
              activeView === 'both'
                ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white shadow-xs font-bold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {ed('mrm.view_both')}
          </button>
          <button
            type="button"
            onClick={() => setActiveView('radar')}
            className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
              activeView === 'radar'
                ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white shadow-xs font-bold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {ed('mrm.view_radar')}
          </button>
          <button
            type="button"
            onClick={() => setActiveView('cards')}
            className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
              activeView === 'cards'
                ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white shadow-xs font-bold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {ed('mrm.view_cards')}
          </button>
        </div>
      </div>

      {/* Main Radar Layout Grid */}
      <div className={`grid gap-6 ${activeView === 'both' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'}`}>
        
        {/* Radar Spider Chart Canvas */}
        {(activeView === 'radar' || activeView === 'both') && (
          <div className={`${activeView === 'both' ? 'lg:col-span-6' : 'w-full'} p-4 md:p-6 rounded-3xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-xl flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                  {ed('mrm.radial_footprint')}
                </span>
                <span className="text-xs text-zinc-500 font-mono">
                  {ed('mrm.nations_overlaid', { count: countryDossiers.length })}
                </span>
              </div>

              {/* Responsive Radar Chart */}
              <div className="h-[340px] md:h-[400px] min-h-[340px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={280}>
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarChartData}>
                    <PolarGrid stroke="#e4e4e7" strokeDasharray="3 3" className="dark:stroke-zinc-800" />
                    <PolarAngleAxis 
                      dataKey="pillar" 
                      tick={{ fill: '#71717a', fontSize: 11, fontWeight: 600 }}
                    />
                    <PolarRadiusAxis 
                      angle={30} 
                      domain={[0, 100]} 
                      tick={{ fill: '#a1a1aa', fontSize: 9 }}
                      stroke="#d4d4d8"
                      className="dark:stroke-zinc-800"
                    />
                    <RechartsTooltip 
                      content={({ active, payload }) => {
                        if (!active || !payload || !payload.length) return null;
                        const data = payload[0].payload;
                        return (
                          <div className="bg-white dark:bg-zinc-900 p-3 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-800 text-xs space-y-2 min-w-[200px]">
                            <div className="font-bold text-zinc-900 dark:text-zinc-100 border-b border-zinc-100 dark:border-zinc-800 pb-1">
                              {data.fullName}
                            </div>
                            <div className="space-y-1.5">
                              {payload.map((item, idx) => {
                                const cd = countryDossiers.find(c => c.country.id === item.dataKey);
                                if (!cd) return null;
                                return (
                                  <div key={idx} className="flex items-center justify-between text-2xs">
                                    <div className="flex items-center gap-1.5">
                                      <span className={`w-2.5 h-2.5 rounded-full ${cd.color.dotClass}`} />
                                      <span className="font-medium text-zinc-700 dark:text-zinc-300">{cd.country.name}</span>
                                    </div>
                                    <span className={`font-mono font-bold ${cd.color.textClass}`}>
                                      {item.value}/100
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      }}
                    />
                    {countryDossiers.map(cd => (
                      <Radar
                        key={cd.country.id}
                        name={cd.country.name}
                        dataKey={cd.country.id}
                        stroke={cd.color.stroke}
                        fill={cd.color.fill}
                        fillOpacity={0.25}
                        strokeWidth={2.5}
                        isAnimationActive={!prefersReducedMotion}
                      />
                    ))}
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <ChartAccessibleTable
                caption={ed('mrm.table_caption')}
                headers={[ed('mrm.col_pillar'), ...countryDossiers.map(cd => cd.country.name)]}
                rows={radarChartData.map(row => [
                  row.fullName,
                  ...countryDossiers.map(cd => `${row[cd.country.id] ?? 0}/100`)
                ])}
              />
            </div>

            {/* Country Color Legend Badges */}
            <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-center gap-3">
              {countryDossiers.map(cd => (
                <div
                  key={cd.country.id}
                  role={onSelectCountry ? 'button' : undefined}
                  tabIndex={onSelectCountry ? 0 : undefined}
                  onClick={() => onSelectCountry?.(cd.country.id)}
                  onKeyDown={(e) => {
                    if (onSelectCountry && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onSelectCountry(cd.country.id);
                    }
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 transition-all cursor-pointer"
                >
                  <span className={`w-3 h-3 rounded-full shrink-0 shadow-xs ${cd.color.dotClass}`} />
                  <CountryFlag entityId={cd.country.id} size="sm" />
                  <span className="font-bold text-xs text-zinc-900 dark:text-zinc-100">{cd.country.name}</span>
                  <span className="font-mono font-bold text-3xs px-1.5 py-0.5 rounded bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                    {ed('mrm.avg_fmt', { avg: cd.overallAvg })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 8 Pillars Breakdown Table & Leaderboard Cards */}
        {(activeView === 'cards' || activeView === 'both') && (
          <div className={`${activeView === 'both' ? 'lg:col-span-6' : 'w-full'} space-y-3`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: 'geography' as ThematicPillarId, name: ed('mrm.p_geo_l'), icon: Compass },
                { id: 'history' as ThematicPillarId, name: ed('mrm.card_history'), icon: ShieldCheck },
                { id: 'people' as ThematicPillarId, name: ed('mrm.card_people'), icon: Users },
                { id: 'languages' as ThematicPillarId, name: ed('mrm.p_lang_l'), icon: BookOpen },
                { id: 'culture' as ThematicPillarId, name: ed('mrm.card_culture'), icon: Award },
                { id: 'climate' as ThematicPillarId, name: ed('mrm.card_climate'), icon: Trees },
                { id: 'economy' as ThematicPillarId, name: ed('mrm.card_economy'), icon: TrendingUp },
                { id: 'future' as ThematicPillarId, name: ed('mrm.card_future'), icon: Zap },
              ].map(p => {
                const IconComponent = p.icon;
                // Determine leader for this pillar
                const leader = [...countryDossiers].sort((a, b) => b.scores[p.id] - a.scores[p.id])[0];

                return (
                  <div
                    key={p.id}
                    onMouseEnter={() => setHoveredPillar(p.id)}
                    onMouseLeave={() => setHoveredPillar(null)}
                    className={`p-3.5 rounded-2xl border transition-all text-left ${
                      hoveredPillar === p.id
                        ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-300 dark:border-amber-700/60 shadow-md'
                        : 'bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <IconComponent className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        <span className="font-bold text-xs text-zinc-900 dark:text-zinc-100 truncate">
                          {p.name}
                        </span>
                      </div>
                      {leader && (
                        <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-semibold shrink-0">
                          {ed('mrm.leader')} <strong className="text-emerald-700 dark:text-emerald-400">{leader.country.id}</strong>
                        </span>
                      )}
                    </div>

                    {/* Progress bars for each compared country */}
                    <div className="space-y-1.5 pt-1">
                      {countryDossiers.map(cd => {
                        const score = cd.scores[p.id];
                        return (
                          <div key={cd.country.id} className="space-y-0.5">
                            <div className="flex items-center justify-between text-3xs">
                              <span className="font-semibold text-zinc-600 dark:text-zinc-400 flex items-center gap-1 truncate">
                                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cd.color.dotClass}`} />
                                {cd.country.id}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span className="text-4xs text-zinc-600 dark:text-zinc-400 font-mono truncate max-w-[120px]">{cd.raw[p.id]}</span>
                                <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">{score}</span>
                              </div>
                            </div>
                            <div className="h-1.5 w-full bg-zinc-100 dark:bg-zinc-800/80 rounded-full overflow-hidden">
                              <svg
                                viewBox="0 0 100 6"
                                preserveAspectRatio="none"
                                className="block w-full h-full"
                                aria-hidden="true"
                              >
                                <rect
                                  x="0"
                                  y="0"
                                  width={Math.max(0, Math.min(100, score))}
                                  height="6"
                                  rx="3"
                                  fill={cd.color.hex}
                                />
                              </svg>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
