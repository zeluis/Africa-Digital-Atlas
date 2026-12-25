/**
 * Africa Data Atlas v1.3 - 21 Sovereign and Regional Entity Blocs
 * Harmonized classifications covering continental groupings, income tiers,
 * resource intensity profiles, and Regional Economic Communities (RECs).
 * Descriptive metadata (descriptions, headquarters, founding years) is
 * hydrated lazily from entityBlocsDetails.json on demand.
 */

import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export type EntityBlocId =
  // Continental & Income Tiers
  | 'NOA'      // Northern Africa (6)
  | 'SSA'      // Sub-Saharan Africa (48)
  | 'MIC'      // Middle-Income Countries (21)
  | 'LIC'      // Low-Income Countries (23)
  | 'CFS'      // Countries in Fragile Situations (19)
  | 'OEC'      // Oil-Exporting Countries (8)
  | 'ORIC'     // Other Resource-Intensive Countries (15)
  | 'NRIC'     // Non-Resource Intensive Countries (22)
  // Regional Economic Communities (RECs) & Customs Unions
  | 'ECOWAS'   // Economic Community of West African States (15)
  | 'WAEMU'    // West African Economic and Monetary Union (8)
  | 'CEMAC'    // Central African Economic and Monetary Community (6)
  | 'ECCAS'    // Economic Community of Central African States (11)
  | 'EAC'      // East African Community (7)
  | 'EAC5'     // East African Community Core Five (6)
  | 'SADC'     // Southern African Development Community (16)
  | 'SACU'     // Southern African Customs Union (5)
  | 'COMESA'   // Common Market for Eastern and Southern Africa (21)
  | 'AMU'      // Arab Maghreb Union (5)
  | 'CEN_SAD'  // Community of Sahel-Saharan States (29)
  | 'IGAD'     // Intergovernmental Authority on Development (8)
  | 'CwA';     // G20 Compact with Africa (13)

export type BlocCategory =
  | 'Continental Tiers'
  | 'Income & Vulnerability'
  | 'Resource Intensity'
  | 'Regional Economic Communities'
  | 'Trade & Customs Unions';

export interface EntityBlocDefinition {
  id: EntityBlocId;
  name: string;
  shortName: string;
  category: BlocCategory;
  description: string;
  headquarters?: string;
  establishedYear?: number;
  memberCount: number;
  memberIso3s: string[];
  color: string;
}

interface EntityBlocDetailsEntry {
  description?: string;
  headquarters?: string;
  establishedYear?: number;
}

type CompactBlocTuple = [
  id: EntityBlocId,
  name: string,
  shortName: string,
  category: BlocCategory,
  memberCount: number,
  memberIso3s: string[],
  color: string
];

const ENTITY_BLOC_TUPLES: CompactBlocTuple[] = [
  ['NOA', 'Northern Africa Regional Tier', 'North Africa', 'Continental Tiers', 6, ['DZA', 'EGY', 'LBY', 'MAR', 'SDN', 'TUN'], '#0284c7'],
  ['SSA', 'Sub-Saharan Africa Regional Tier', 'Sub-Saharan Africa', 'Continental Tiers', 48, ['AGO', 'BEN', 'BWA', 'BFA', 'BDI', 'CMR', 'CPV', 'CAF', 'TCD', 'COM', 'COG', 'COD', 'CIV', 'DJI', 'GNQ', 'ERI', 'SWZ', 'ETH', 'GAB', 'GMB', 'GHA', 'GIN', 'GNB', 'KEN', 'LSO', 'LBR', 'MDG', 'MWI', 'MLI', 'MRT', 'MUS', 'MOZ', 'NAM', 'NER', 'NGA', 'RWA', 'STP', 'SEN', 'SYC', 'SLE', 'SOM', 'ZAF', 'SSD', 'TZA', 'TGO', 'UGA', 'ZMB', 'ZWE'], '#10b981'],
  ['MIC', 'Middle-Income African Economies', 'Middle-Income (MIC)', 'Income & Vulnerability', 21, ['DZA', 'AGO', 'BWA', 'CPV', 'CMR', 'COG', 'CIV', 'DJI', 'EGY', 'GNQ', 'SWZ', 'GAB', 'GHA', 'KEN', 'LSO', 'MRT', 'MUS', 'MAR', 'NAM', 'NGA', 'SEN', 'ZAF', 'TUN'], '#3b82f6'],
  ['LIC', 'Low-Income African Economies', 'Low-Income (LIC)', 'Income & Vulnerability', 23, ['BDI', 'BFA', 'CAF', 'TCD', 'COM', 'COD', 'ERI', 'ETH', 'GMB', 'GIN', 'GNB', 'LBR', 'MDG', 'MWI', 'MLI', 'MOZ', 'NER', 'RWA', 'SLE', 'SOM', 'SSD', 'SDN', 'TGO', 'UGA', 'ZMB'], '#f59e0b'],
  ['CFS', 'Countries in Fragile & Conflict-Affected Situations', 'Fragile Situations (CFS)', 'Income & Vulnerability', 19, ['BDI', 'BFA', 'CMR', 'CAF', 'TCD', 'COM', 'COG', 'COD', 'ERI', 'GNB', 'LBR', 'LBY', 'MLI', 'MOZ', 'NER', 'NGA', 'SOM', 'SSD', 'SDN', 'ZWE'], '#ef4444'],
  ['OEC', 'Oil-Exporting African Economies', 'Oil Exporters (OEC)', 'Resource Intensity', 8, ['DZA', 'AGO', 'TCD', 'COG', 'GNQ', 'GAB', 'LBY', 'NGA'], '#8b5cf6'],
  ['ORIC', 'Other Resource-Intensive Economies', 'Mineral / Resource Rich', 'Resource Intensity', 15, ['BWA', 'BFA', 'CAF', 'COD', 'GHA', 'GIN', 'LBR', 'MLI', 'MRT', 'NAM', 'NER', 'SLE', 'ZAF', 'ZMB', 'ZWE'], '#d97706'],
  ['NRIC', 'Non-Resource Intensive Economies', 'Diversified / Non-Resource', 'Resource Intensity', 22, ['BEN', 'BDI', 'CPV', 'COM', 'CIV', 'DJI', 'EGY', 'ERI', 'ETH', 'GMB', 'GNB', 'KEN', 'LSO', 'MDG', 'MWI', 'MUS', 'MAR', 'RWA', 'STP', 'SEN', 'SYC', 'SOM', 'SWZ', 'TZA', 'TGO', 'TUN', 'UGA'], '#06b6d4'],
  ['ECOWAS', 'Economic Community of West African States', 'ECOWAS', 'Regional Economic Communities', 15, ['BEN', 'BFA', 'CPV', 'CIV', 'GMB', 'GHA', 'GIN', 'GNB', 'LBR', 'MLI', 'NER', 'NGA', 'SEN', 'SLE', 'TGO'], '#10b981'],
  ['WAEMU', 'West African Economic and Monetary Union (UEMOA)', 'WAEMU / UEMOA', 'Trade & Customs Unions', 8, ['BEN', 'BFA', 'CIV', 'GNB', 'MLI', 'NER', 'SEN', 'TGO'], '#059669'],
  ['CEMAC', 'Central African Economic and Monetary Community', 'CEMAC', 'Trade & Customs Unions', 6, ['CMR', 'CAF', 'TCD', 'COG', 'GNQ', 'GAB'], '#f97316'],
  ['ECCAS', 'Economic Community of Central African States (CEEAC)', 'ECCAS / CEEAC', 'Regional Economic Communities', 11, ['AGO', 'BDI', 'CMR', 'CAF', 'TCD', 'COG', 'COD', 'GNQ', 'GAB', 'RWA', 'STP'], '#ea580c'],
  ['EAC', 'East African Community', 'EAC', 'Regional Economic Communities', 8, ['BDI', 'COD', 'KEN', 'RWA', 'SOM', 'SSD', 'TZA', 'UGA'], '#6366f1'],
  ['EAC5', 'East African Community Core Five Founders', 'EAC Core 5', 'Regional Economic Communities', 6, ['BDI', 'KEN', 'RWA', 'SSD', 'TZA', 'UGA'], '#4f46e5'],
  ['SADC', 'Southern African Development Community', 'SADC', 'Regional Economic Communities', 16, ['AGO', 'BWA', 'COM', 'COD', 'SWZ', 'LSO', 'MDG', 'MWI', 'MUS', 'MOZ', 'NAM', 'SYC', 'ZAF', 'TZA', 'ZMB', 'ZWE'], '#ec4899'],
  ['SACU', 'Southern African Customs Union', 'SACU', 'Trade & Customs Unions', 5, ['BWA', 'SWZ', 'LSO', 'NAM', 'ZAF'], '#db2777'],
  ['COMESA', 'Common Market for Eastern and Southern Africa', 'COMESA', 'Trade & Customs Unions', 21, ['BDI', 'COM', 'COD', 'DJI', 'EGY', 'ERI', 'SWZ', 'ETH', 'KEN', 'LBY', 'MDG', 'MWI', 'MUS', 'RWA', 'SYC', 'SOM', 'SDN', 'TUN', 'UGA', 'ZMB', 'ZWE'], '#14b8a6'],
  ['AMU', 'Arab Maghreb Union (UMA)', 'AMU / UMA', 'Regional Economic Communities', 5, ['DZA', 'LBY', 'MAR', 'MRT', 'TUN'], '#0284c7'],
  ['CEN_SAD', 'Community of Sahel-Saharan States', 'CEN-SAD', 'Regional Economic Communities', 25, ['BEN', 'BFA', 'CAF', 'TCD', 'COM', 'CIV', 'DJI', 'EGY', 'ERI', 'GMB', 'GHA', 'GIN', 'GNB', 'LBY', 'MLI', 'MRT', 'MAR', 'NER', 'NGA', 'SEN', 'SLE', 'SOM', 'SDN', 'TGO', 'TUN'], '#84cc16'],
  ['IGAD', 'Intergovernmental Authority on Development', 'IGAD', 'Regional Economic Communities', 8, ['DJI', 'ERI', 'ETH', 'KEN', 'SOM', 'SSD', 'SDN', 'UGA'], '#f59e0b'],
  ['CwA', 'G20 Compact with Africa', 'G20 CwA', 'Trade & Customs Unions', 13, ['BEN', 'BFA', 'CIV', 'COD', 'EGY', 'ETH', 'GHA', 'GIN', 'MAR', 'RWA', 'SEN', 'TGO', 'TUN'], '#a855f7'],
];

export const ENTITY_BLOCS: Record<EntityBlocId, EntityBlocDefinition> = Object.fromEntries(
  ENTITY_BLOC_TUPLES.map(([id, name, shortName, category, memberCount, memberIso3s, color]) => [
    id,
    { id, name, shortName, category, description: '', memberCount, memberIso3s, color },
  ])
) as Record<EntityBlocId, EntityBlocDefinition>;

const entityBlocsDetailsUrl = resolveLazyAssetUrl(() => new URL('./entityBlocsDetails.json', import.meta.url).href);

const entityBlocsDetailsStore = createLazyAssetStore<Record<EntityBlocId, EntityBlocDefinition>>(
  [entityBlocsDetailsUrl],
  ([details]) => {
    if (details && typeof details === 'object') {
      for (const [blocId, meta] of Object.entries(details as Record<string, EntityBlocDetailsEntry>)) {
        const target = ENTITY_BLOCS[blocId as EntityBlocId];
        if (!target || !meta) continue;
        if (typeof meta.description === 'string') target.description = meta.description;
        if (typeof meta.headquarters === 'string') target.headquarters = meta.headquarters;
        if (typeof meta.establishedYear === 'number') target.establishedYear = meta.establishedYear;
      }
    }
    return ENTITY_BLOCS;
  },
  () => ENTITY_BLOCS
);

export const ensureEntityBlocsLoaded = entityBlocsDetailsStore.ensureLoaded;
export const isEntityBlocsLoaded = entityBlocsDetailsStore.isLoaded;
export const subscribeEntityBlocs = entityBlocsDetailsStore.subscribe;
export const useEntityBlocsLoaded = entityBlocsDetailsStore.useLoaded;
export const useEntityBlocsStatus = entityBlocsDetailsStore.useStatus;

/**
 * Multi-dimensional entity-to-bloc membership index
 * Provides O(1) lookup of all 21 blocs a country belongs to.
 */
export const ENTITY_BLOC_MEMBERSHIP: Record<string, EntityBlocId[]> = (() => {
  const map: Record<string, EntityBlocId[]> = {};

  Object.values(ENTITY_BLOCS).forEach(bloc => {
    bloc.memberIso3s.forEach(iso3 => {
      if (!map[iso3]) {
        map[iso3] = [];
      }
      map[iso3].push(bloc.id);
    });
  });

  return map;
})();

/**
 * Lookup helper: Get all bloc IDs for a given country ISO3
 */
export function getCountryBlocs(iso3: string): EntityBlocDefinition[] {
  const blocIds = ENTITY_BLOC_MEMBERSHIP[iso3.toUpperCase()] || [];
  return blocIds.map(id => ENTITY_BLOCS[id]);
}

/**
 * Lookup helper: Get all countries in a given bloc
 */
export function getBlocMembers(blocId: EntityBlocId): string[] {
  return ENTITY_BLOCS[blocId]?.memberIso3s || [];
}

/**
 * Filter all 21 blocs by analytical category
 */
export function getBlocsByCategory(category: BlocCategory): EntityBlocDefinition[] {
  return Object.values(ENTITY_BLOCS).filter(b => b.category === category);
}

/**
 * List all available 21 analytical blocs
 */
export function getAllBlocs(): EntityBlocDefinition[] {
  return Object.values(ENTITY_BLOCS);
}
