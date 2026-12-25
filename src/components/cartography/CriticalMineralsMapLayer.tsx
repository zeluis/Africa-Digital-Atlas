import React, { useMemo } from 'react';
import { m } from 'motion/react';
import { 
  CRITICAL_MINERALS_REGISTRY, 
  useCriticalMineralsLoaded
} from '../../data/criticalMineralsData';
import { 
  ExternalLink, 
  X
} from 'lucide-react';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

import {
  SPATIAL_MINERAL_NODES,
  useSpatialMineralNodesLoaded,
  type SpatialMineralNode,
} from '../../data/spatialMineralNodes';
import { MINERAL_REFINING_AMBITION_KEY } from '../../data/countryMetadataI18n';

export { SPATIAL_MINERAL_NODES, type SpatialMineralNode };

export const CATEGORY_COLORS: Record<string, { bg: string; text: string; ring: string; fill: string }> = {
  'Battery Mineral': {
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-700 dark:text-emerald-300',
    ring: 'border-emerald-500/40',
    fill: '#10b981'
  },
  'Clean Tech Catalyst': {
    bg: 'bg-blue-500/15',
    text: 'text-blue-700 dark:text-blue-300',
    ring: 'border-blue-500/40',
    fill: '#3b82f6'
  },
  'Industrial Metallurgy': {
    bg: 'bg-amber-500/15',
    text: 'text-amber-700 dark:text-amber-300',
    ring: 'border-amber-500/40',
    fill: '#f59e0b'
  },
  'Magnet & REE': {
    bg: 'bg-purple-500/15',
    text: 'text-purple-700 dark:text-purple-300',
    ring: 'border-purple-500/40',
    fill: '#8b5cf6'
  }
};

export const REFINING_BADGE_STYLE: Record<string, { labelKey: string; text: string; bg: string }> = {
  'Raw Ore Export': {
    labelKey: 'cm_layer.ref_raw',
    text: 'text-amber-700 dark:text-amber-400',
    bg: 'bg-amber-500/10'
  },
  'Local Primary Smelting': {
    labelKey: 'cm_layer.ref_smelt',
    text: 'text-blue-700 dark:text-blue-400',
    bg: 'bg-blue-500/10'
  },
  'Downstream Processing Planned': {
    labelKey: 'cm_layer.ref_plan',
    text: 'text-purple-700 dark:text-purple-400',
    bg: 'bg-purple-500/10'
  },
  'Domestic Value Addition': {
    labelKey: 'cm_layer.ref_dom',
    text: 'text-emerald-700 dark:text-emerald-400',
    bg: 'bg-emerald-500/10'
  }
};

const CATEGORY_KEY: Record<string, string> = {
  'Battery Mineral': 'cm_layer.cat_battery',
  'Clean Tech Catalyst': 'cm_layer.cat_clean',
  'Industrial Metallurgy': 'cm_layer.cat_ind',
  'Magnet & REE': 'cm_layer.cat_ree'
};

const AFRICAN_RANK_KEY: Record<string, string> = {
  '#1 in Africa & Global': 'cm_layer.rank_1_global',
  '#1 in Africa': 'cm_layer.rank_1_africa',
  '#1 Potential Hard-Rock Deposit in Africa': 'cm_layer.rank_1_hardrock',
  '#1 in Africa (#2 Global Reserves)': 'cm_layer.rank_1_res2',
  '#1 Producing Lithium Nation in Africa': 'cm_layer.rank_1_lithium',
  '#2 in Africa': 'cm_layer.rank_2_africa',
  '#2 Cobalt Producer in Africa': 'cm_layer.rank_2_cobalt',
  'Top 5 in Africa': 'cm_layer.rank_top5',
  '#1 in Africa (#3 Global)': 'cm_layer.rank_1_global3'
};

const STRATEGIC_APP_KEY: Record<string, string> = {
  'min-cod-co-1': 'cm_layer.app_cod_co',
  'min-cod-cu-1': 'cm_layer.app_cod_cu',
  'min-cod-li-1': 'cm_layer.app_cod_li',
  'min-zaf-pt-1': 'cm_layer.app_zaf_pt',
  'min-zaf-mn-1': 'cm_layer.app_zaf_mn',
  'min-gin-al-1': 'cm_layer.app_gin_al',
  'min-zwe-li-1': 'cm_layer.app_zwe_li',
  'min-moz-c-1': 'cm_layer.app_moz_c',
  'min-zmb-cu-1': 'cm_layer.app_zmb_cu',
  'min-mar-co-1': 'cm_layer.app_mar_co',
  'min-mdg-ni-1': 'cm_layer.app_mdg_ni',
  'min-nam-u-1': 'cm_layer.app_nam_u',
};

interface CriticalMineralsMapLayerProps {
  onSelectCountry?: (countryCode: string) => void;
  activeMineralId?: string | null;
  onSelectMineral?: (node: SpatialMineralNode | null) => void;
  categoryFilter?: string;
  refiningFilter?: string;
}

export const CriticalMineralsMapLayer: React.FC<CriticalMineralsMapLayerProps> = ({
  activeMineralId,
  onSelectMineral,
  categoryFilter = 'All',
  refiningFilter = 'All'
}) => {
  const e = useLocaleNamespace('editorial');
  const nodesLoaded = useSpatialMineralNodesLoaded();
  const filteredNodes = useMemo(() => {
    if (!nodesLoaded && SPATIAL_MINERAL_NODES.length === 0) return [];
    return SPATIAL_MINERAL_NODES.filter(node => {
      const matchCat = categoryFilter === 'All' || node.category === categoryFilter;
      const matchRef = refiningFilter === 'All' || node.refiningStatus === refiningFilter;
      return matchCat && matchRef;
    });
  }, [nodesLoaded, categoryFilter, refiningFilter]);

  const handleNodeClick = (node: SpatialMineralNode, e: React.MouseEvent) => {
    e.stopPropagation();
    if (onSelectMineral) onSelectMineral(node);
  };

  return (
    <g id="critical-minerals-spatial-layer" className="pointer-events-auto">
      {filteredNodes.map(node => {
        const colors = CATEGORY_COLORS[node.category] || CATEGORY_COLORS['Battery Mineral'];
        const isSelected = activeMineralId === node.id;
        const nodeRadius = isSelected ? 46 : 34;

        return (
          <g
            key={node.id}
            transform={`translate(${node.svgX}, ${node.svgY})`}
            className="cursor-pointer transition-transform duration-150 hover:scale-125 focus:outline-none"
            onClick={(e) => handleNodeClick(node, e)}
            role="button"
            tabIndex={0}
            aria-label={e('cm_layer.node_aria', { mineral: node.mineral, country: node.countryName })}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                handleNodeClick(node, e as unknown as React.MouseEvent);
              }
            }}
          >
            <title>{e('cm_layer.node_aria', { mineral: node.mineral, country: node.countryName })}</title>
            {/* Halo pulse when selected */}
            {isSelected && (
              <circle
                cx={0}
                cy={0}
                r={nodeRadius + 22}
                fill={colors.fill}
                fillOpacity={0.25}
                className="motion-safe:animate-pulse"
              />
            )}

            {/* Base White Background Circle */}
            <circle
              cx={0}
              cy={0}
              r={nodeRadius}
              fill="#ffffff"
              stroke={colors.fill}
              strokeWidth={isSelected ? 6 : 4}
              filter="drop-shadow(0px 4px 8px rgba(0,0,0,0.35))"
            />

            {/* Chemical Color Fill Circle */}
            <circle
              cx={0}
              cy={0}
              r={nodeRadius - 7}
              fill={colors.fill}
            />

            {/* Chemical Symbol */}
            <text
              x={0}
              y={node.symbol.length > 1 ? 6 : 7}
              textAnchor="middle"
              fill="#ffffff"
              fontSize={node.symbol.length > 1 ? 21 : 25}
              fontFamily="ui-sans-serif, system-ui, sans-serif"
              fontWeight="800"
              className="pointer-events-none select-none"
            >
              {node.symbol}
            </text>

            {/* Name Kicker */}
            <text
              x={0}
              y={nodeRadius + 20}
              textAnchor="middle"
              fill="#18181b"
              stroke="#ffffff"
              strokeWidth={3}
              paintOrder="stroke fill"
              fontSize={15}
              fontFamily="ui-sans-serif, system-ui, sans-serif"
              fontWeight="700"
              className="pointer-events-none select-none"
            >
              {node.mineral}
            </text>
          </g>
        );
      })}
    </g>
  );
};

export interface CriticalMineralsInspectorProps {
  activeNode: SpatialMineralNode | null;
  onClose: () => void;
  onSelectCountry?: (countryCode: string) => void;
  onOpenEconomyDossier?: (countryCode: string) => void;
}

export const CriticalMineralsInspector: React.FC<CriticalMineralsInspectorProps> = ({
  activeNode,
  onClose,
  onSelectCountry,
  onOpenEconomyDossier
}) => {
  const e = useLocaleNamespace('editorial');
  useCriticalMineralsLoaded();
  if (!activeNode) return null;

  const colors = CATEGORY_COLORS[activeNode.category] || CATEGORY_COLORS['Battery Mineral'];
  const statusDef = REFINING_BADGE_STYLE[activeNode.refiningStatus] || REFINING_BADGE_STYLE['Raw Ore Export'];
  const fullProfile = CRITICAL_MINERALS_REGISTRY[activeNode.countryCode];

  return (
    <m.aside
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="absolute bottom-6 right-6 z-40 w-96 max-w-[calc(100vw-3rem)] rounded-2xl bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border border-stone-200/90 dark:border-stone-800/90 p-5 shadow-2xl space-y-4"
      aria-label={e('cm_layer.dossier_aria')}
    >
      <div className="flex items-start justify-between gap-3 border-b border-stone-200/80 dark:border-stone-800/80 pb-3">
        <div className="flex items-center gap-3">
          <div className="relative w-11 h-11 rounded-xl overflow-hidden flex items-center justify-center font-bold text-white text-base shadow-sm shrink-0">
            <svg width="44" height="44" viewBox="0 0 44 44" className="absolute inset-0 w-full h-full" aria-hidden="true">
              <rect width="44" height="44" fill={colors.fill} />
            </svg>
            <span className="relative z-10">{activeNode.symbol}</span>
          </div>
          <div>
            <div className="text-2xs font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400">
              {CATEGORY_KEY[activeNode.category] ? e(CATEGORY_KEY[activeNode.category]) : activeNode.category}
            </div>
            <h4 className="text-lg font-bold text-stone-900 dark:text-stone-100 font-display leading-tight">
              {activeNode.mineral}
            </h4>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          aria-label={e('cm_layer.close_aria')}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3 text-xs">
        <div>
          <div className="text-2xs text-stone-500 dark:text-stone-400">{e('cm_layer.district')}</div>
          <div className="font-semibold text-stone-800 dark:text-stone-200 mt-0.5">
            {activeNode.depositName}
          </div>
          <div className="text-2xs text-stone-500 mt-0.5">
            {activeNode.countryName} ({activeNode.countryCode})
          </div>
        </div>

        {/* Global / African Share */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="p-2.5 rounded-xl bg-stone-100/80 dark:bg-stone-800/80">
            <div className="text-3xs text-stone-500">{e('cm_layer.global_share')}</div>
            <div className="text-sm font-bold text-stone-900 dark:text-stone-100 mt-0.5 font-mono">
              {activeNode.globalSharePct ? `${activeNode.globalSharePct}%` : e('cm_layer.strategic_reserve')}
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-stone-100/80 dark:bg-stone-800/80">
            <div className="text-3xs text-stone-500">{e('cm_layer.cont_rank')}</div>
            <div className="text-xs font-bold text-stone-900 dark:text-stone-100 mt-0.5">
              {activeNode.africanRank
                ? (AFRICAN_RANK_KEY[activeNode.africanRank] ? e(AFRICAN_RANK_KEY[activeNode.africanRank]) : activeNode.africanRank)
                : e('cm_layer.top_producer')}
            </div>
          </div>
        </div>

        {/* Value Addition & Beneficiation Status */}
        <div className="pt-1">
          <div className="text-2xs text-stone-500 dark:text-stone-400 mb-1">
            {e('cm_layer.beneficiation')}
          </div>
          <div className={`inline-block px-2.5 py-1 rounded-lg font-medium text-2xs ${statusDef.bg} ${statusDef.text}`}>
            {e(statusDef.labelKey)}
          </div>
        </div>

        {/* Strategic Application */}
        <div>
          <div className="text-2xs text-stone-500 dark:text-stone-400 mb-0.5">
            {e('cm_layer.clean_tech')}
          </div>
          <p className="text-stone-700 dark:text-stone-300 leading-relaxed">
            {STRATEGIC_APP_KEY[activeNode.id] ? e(STRATEGIC_APP_KEY[activeNode.id]) : activeNode.strategicApplication}
          </p>
        </div>

        {fullProfile?.refiningAmbition && (
          <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200/70 dark:border-stone-700/70">
            <div className="text-3xs font-mono text-stone-500 uppercase">{e('cm_layer.nat_policy')}</div>
            <p className="text-2xs text-stone-700 dark:text-stone-300 mt-0.5 leading-snug">
              {MINERAL_REFINING_AMBITION_KEY[activeNode.countryCode]
                ? e(MINERAL_REFINING_AMBITION_KEY[activeNode.countryCode], fullProfile.refiningAmbition)
                : fullProfile.refiningAmbition}
            </p>
          </div>
        )}
      </div>

      {(onSelectCountry || onOpenEconomyDossier) && (
        <div className="flex flex-col gap-1.5">
          {onOpenEconomyDossier && (
            <button
              type="button"
              onClick={() => onOpenEconomyDossier(activeNode.countryCode)}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold text-xs transition-colors cursor-pointer"
            >
              <span>{e('cm_layer.inspect_econ')}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
          {onSelectCountry && (
            <button
              type="button"
              onClick={() => onSelectCountry(activeNode.countryCode)}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-white text-white dark:text-stone-900 font-medium text-xs transition-colors cursor-pointer"
            >
              <span>{e('cm_layer.open_sovereign', { country: activeNode.countryName })}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </m.aside>
  );
};

export default CriticalMineralsMapLayer;
