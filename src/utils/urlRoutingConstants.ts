/**
 * Route allowlists, URL query helpers, and Explore hash parser/builder
 * extracted from urlRouting.ts (Wave 86).
 */

import type { AfricanRegion } from '../data/types';
import { ALL_AFRICAN_REGIONS_SET } from './countryClassification';

export const VALID_MAP_MODES = new Set<string>([
  'authentic_palette',
  'un_geoscheme',
  'choropleth',
  'bivariate',
  'antique_parchment',
]);

export const REGION_ID_TO_NAME: Record<string, AfricanRegion> = {
  'region-northern': 'Northern Africa',
  'region-western': 'Western Africa',
  'region-central': 'Central Africa',
  'region-eastern': 'Eastern Africa',
  'region-southern': 'Southern Africa',
};

export const VALID_SLAVE_TRADE_SUBTABS = new Set<string>([
  'overview',
  'flow-map',
  'ports',
  'essays',
  'voyages',
  'routes',
  'people',
  'enslavers',
  'analytics',
  'query',
  'methodology',
  'molecular',
  'foundations',
  'iconography',
  'cartography',
]);

export const VALID_COUNTRY_TABS = new Set<string>([
  'overview',
  'climate',
  'economy',
  'demographics',
  'health_edu',
  'infrastructure',
  'governance',
  'heritage',
  'subnational',
  'provenance',
]);

export const VALID_PILLAR_IDS = new Set<string>([
  'people',
  'climate',
  'future',
  'history',
  'culture',
  'economy',
  'languages',
  'geography',
]);

export const VALID_OVERVIEW_PERSPECTIVES = new Set<string>([
  'mosaic',
  'pulse',
  'observatories',
  'provenance',
]);

export const VALID_REGIONAL_SECTIONS = new Set<string>([
  'overview',
  'economy',
  'afcfta',
  'historic-routes',
  'ecology',
  'power-pools',
  'demographics',
  'politics',
  'languages',
  'tast',
  'climate',
]);

export const VALID_APP_MODALS = new Set<string>([
  'search',
  'apiHub',
  'shortcuts',
  'onboarding',
  'colophon',
  'workingPapers',
  'academicExport',
  'methodologyAudit',
  'afcftaSimulator',
  'monograph',
  'citePublication',
  'doiVerification',
]);

export const VALID_PROVENANCE_SECTIONS = new Set<string>([
  'all',
  'pipeline',
  'connectors',
  'export',
  'flags',
]);

export const VALID_TAST_LAYERS = new Set<string>(['all', 'first', 'second', 'third']);

export const VALID_LANGUAGE_TABS = new Set<string>([
  'families',
  'waveforms',
  'comparator',
  'typology',
  'lingua-francas',
  'countries',
]);

export const VALID_HERITAGE_REGIONS = new Set<string>(['All', 'Africa', 'Arab States']);
export const VALID_HERITAGE_CATEGORIES = new Set<string>([
  'All',
  'Cultural',
  'Natural',
  'Mixed',
  'Danger',
]);

export const isReportScopedModal = (modal?: string | null): boolean =>
  modal === 'citePublication' || modal === 'doiVerification';

export function isValidAfricanRegion(value: string): value is AfricanRegion {
  return ALL_AFRICAN_REGIONS_SET.has(value as AfricanRegion);
}

export type ExploreTopologyFilter = 'all' | 'coastal' | 'landlocked' | 'sids';
export type ExploreSortField = 'name' | 'population' | 'gdp' | 'hdi' | 'area';
export type ExploreSortOrder = 'asc' | 'desc';
export type ExploreViewLayout = 'grid' | 'table' | 'matrix';

export interface ParsedExploreQuery {
  q?: string;
  region?: AfricanRegion | 'All';
  topology?: ExploreTopologyFilter;
  savedOnly?: boolean;
  sort?: ExploreSortField;
  order?: ExploreSortOrder;
  view?: ExploreViewLayout;
  queue?: string[];
  screener?: boolean;
  minPop?: number;
  minGdp?: number;
  minHdi?: number;
  minTrade?: number;
  rec?: string;
}

const VALID_EXPLORE_TOPOLOGIES = new Set<ExploreTopologyFilter>(['all', 'coastal', 'landlocked', 'sids']);
const VALID_EXPLORE_SORT_FIELDS = new Set<ExploreSortField>(['name', 'population', 'gdp', 'hdi', 'area']);
const VALID_EXPLORE_LAYOUTS = new Set<ExploreViewLayout>(['grid', 'table', 'matrix']);

export const parsePositiveNum = (raw: string | null): number | undefined => {
  if (!raw) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

export const pickValid = <T extends string>(raw: string | null, valid: Set<string>): T | undefined =>
  raw && valid.has(raw) ? (raw as T) : undefined;

export const setIf = (p: URLSearchParams, k: string, v: string | number | boolean | undefined | null, def?: string) => {
  if (v === undefined || v === null || v === false || v === '') return;
  const s = v === true ? '1' : String(v);
  if (def !== undefined && s === def) return;
  p.set(k, s);
};

export const withQs = (base: string, p: URLSearchParams): string => {
  const qs = p.toString();
  return qs ? `${base}?${qs}` : base;
};

export function parseExploreHashQuery(rawHashInput?: string): ParsedExploreQuery {
  const rawHash = (
    rawHashInput ?? (typeof window !== 'undefined' ? window.location.hash : '')
  )
    .replace(/^#\/?/, '')
    .trim();
  if (!rawHash.startsWith('explore')) return {};
  const qIdx = rawHash.indexOf('?');
  const queryStr = qIdx >= 0 ? rawHash.slice(qIdx + 1) : '';
  if (!queryStr) return {};
  const params = new URLSearchParams(queryStr);
  const regionRaw = params.get('region');
  const topoRaw = params.get('topology') as ExploreTopologyFilter | null;
  const sortRaw = params.get('sort') as ExploreSortField | null;
  const orderRaw = params.get('order') as ExploreSortOrder | null;
  const viewRaw = params.get('view') as ExploreViewLayout | null;
  const queueRaw = params.get('queue');
  const recRaw = params.get('rec')?.trim();
  const minPop = parsePositiveNum(params.get('minPop'));
  const minGdp = parsePositiveNum(params.get('minGdp'));
  const minHdi = parsePositiveNum(params.get('minHdi'));
  const minTrade = parsePositiveNum(params.get('minTrade'));
  const screener = params.get('screener') === '1';
  return {
    q: params.get('q') || '',
    region:
      regionRaw && (regionRaw === 'All' || isValidAfricanRegion(regionRaw))
        ? (regionRaw as AfricanRegion | 'All')
        : undefined,
    topology: topoRaw && VALID_EXPLORE_TOPOLOGIES.has(topoRaw) ? topoRaw : undefined,
    savedOnly: params.get('saved') === '1',
    sort: sortRaw && VALID_EXPLORE_SORT_FIELDS.has(sortRaw) ? sortRaw : undefined,
    order: orderRaw === 'asc' || orderRaw === 'desc' ? orderRaw : undefined,
    view: viewRaw && VALID_EXPLORE_LAYOUTS.has(viewRaw) ? viewRaw : undefined,
    queue: queueRaw
      ? queueRaw
          .split(',')
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean)
          .slice(0, 4)
      : undefined,
    ...(screener ? { screener: true } : {}),
    ...(minPop !== undefined ? { minPop } : {}),
    ...(minGdp !== undefined ? { minGdp } : {}),
    ...(minHdi !== undefined ? { minHdi } : {}),
    ...(minTrade !== undefined ? { minTrade } : {}),
    ...(recRaw && recRaw !== 'ALL' ? { rec: recRaw } : {}),
  };
}

export function buildExploreHash(state: ParsedExploreQuery): string {
  const p = new URLSearchParams();
  setIf(p, 'q', state.q?.trim());
  setIf(p, 'region', state.region, 'All');
  setIf(p, 'topology', state.topology, 'all');
  setIf(p, 'saved', state.savedOnly);
  if (state.queue?.length) p.set('queue', state.queue.join(','));
  setIf(p, 'sort', state.sort, 'population');
  setIf(p, 'order', state.order, 'desc');
  setIf(p, 'view', state.view, 'grid');
  setIf(p, 'screener', state.screener);
  setIf(p, 'minPop', state.minPop && state.minPop > 0 ? state.minPop : undefined);
  setIf(p, 'minGdp', state.minGdp && state.minGdp > 0 ? state.minGdp : undefined);
  setIf(p, 'minHdi', state.minHdi && state.minHdi > 0 ? state.minHdi : undefined);
  setIf(p, 'minTrade', state.minTrade && state.minTrade > 0 ? state.minTrade : undefined);
  setIf(p, 'rec', state.rec, 'ALL');
  return withQs('explore', p);
}
