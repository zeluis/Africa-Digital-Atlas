/**
 * Shared geographic topology classifications (SIDS / LLDC) and country name alias lookup
 * consolidated across ExploreView, atlasCrossLinks, and search indexing.
 */

import type { AfricanRegion } from '../data/types';

export type CountryTopologyType = 'coastal' | 'landlocked' | 'sids';

export const ALL_AFRICAN_REGIONS: readonly AfricanRegion[] = [
  'Northern Africa',
  'Western Africa',
  'Central Africa',
  'Eastern Africa',
  'Southern Africa',
];

export const ALL_AFRICAN_REGIONS_SET: ReadonlySet<AfricanRegion> = new Set<AfricanRegion>(
  ALL_AFRICAN_REGIONS
);

export const AFRICAN_SIDS_ISO3 = new Set<string>(['CPV', 'STP', 'MUS', 'SYC', 'COM']);

export const AFRICAN_LANDLOCKED_ISO3 = new Set<string>([
  'BFA',
  'BDI',
  'CAF',
  'TCD',
  'SWZ',
  'ETH',
  'LSO',
  'MWI',
  'MLI',
  'NER',
  'RWA',
  'SSD',
  'UGA',
  'ZMB',
  'ZWE',
]);

export function getCountryTopologyType(iso3: string): CountryTopologyType {
  const norm = iso3.toUpperCase();
  if (AFRICAN_SIDS_ISO3.has(norm)) return 'sids';
  if (AFRICAN_LANDLOCKED_ISO3.has(norm)) return 'landlocked';
  return 'coastal';
}

export const COUNTRY_NAME_FALLBACK_ISO3: Record<string, string> = {
  drc: 'COD',
  'dr congo': 'COD',
  'democratic republic of the congo': 'COD',
  congo: 'COG',
  'republic of the congo': 'COG',
  'ivory coast': 'CIV',
  'cote d ivoire': 'CIV',
  'cape verde': 'CPV',
  'cabo verde': 'CPV',
  swaziland: 'SWZ',
  eswatini: 'SWZ',
  gambia: 'GMB',
  'the gambia': 'GMB',
  'sao tome and principe': 'STP',
  'guinea bissau': 'GNB',
  tanzania: 'TZA',
  somalia: 'SOM',
  ethiopia: 'ETH',
  eritrea: 'ERI',
  sudan: 'SDN',
  'south sudan': 'SSD',
  egypt: 'EGY',
  morocco: 'MAR',
  tunisia: 'TUN',
  algeria: 'DZA',
  libya: 'LBY',
  nigeria: 'NGA',
  ghana: 'GHA',
  mali: 'MLI',
  senegal: 'SEN',
  mauritania: 'MRT',
  niger: 'NER',
  chad: 'TCD',
  cameroon: 'CMR',
  angola: 'AGO',
  zimbabwe: 'ZWE',
  mozambique: 'MOZ',
  zambia: 'ZMB',
  kenya: 'KEN',
  uganda: 'UGA',
  rwanda: 'RWA',
  madagascar: 'MDG',
  'south africa': 'ZAF',
  namibia: 'NAM',
  botswana: 'BWA',
  benin: 'BEN',
  togo: 'TGO',
  guinea: 'GIN',
  'sierra leone': 'SLE',
  liberia: 'LBR',
  gabon: 'GAB',
};
