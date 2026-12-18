import { AFRIATA_COUNTRY_CONDUITS } from '../../data/afriataMasterTreeData';
import { AFRIATA_REGIONS } from '../../data/afriataSourceData';
import { findWikipediaEntry, WIKIPEDIA_TABLE_ENTRIES } from '../../data/wikipediaEthnicAtlas';
import { ALL_ADMIN1_SUBDIVISIONS } from '../../data/afriataGeographyData';
import {
  findConduitForCountry,
  HISTORICAL_REGION_COUNTRY_MAP,
} from './afriataExplorerMaps';

export interface AfriataSearchIndexItem {
  id: string;
  name: string;
  type: 'country' | 'ethnic' | 'region' | 'admin1';
  region: string;
  country?: string;
  languages?: string;
  x?: number;
  y?: number;
}

export interface AfriataWorkerSearchItem {
  id: string;
  name: string;
  type: 'ethnic' | 'country';
  region: string;
  country?: string;
  languages?: string;
  x?: number;
  y?: number;
}

export function buildAfriataSearchIndex(): AfriataSearchIndexItem[] {
  const list: AfriataSearchIndexItem[] = [];
  const seenNamesLower = new Set<string>();

  // Regions
  AFRIATA_REGIONS.forEach((r) => {
    seenNamesLower.add(r.label.toLowerCase());
    list.push({ id: `region-${r.value}`, name: r.label, type: 'region', region: r.label });
  });

  // Countries & Ethnic Groups from Conduits
  AFRIATA_COUNTRY_CONDUITS.forEach((c) => {
    seenNamesLower.add(c.name.toLowerCase());
    list.push({
      id: c.id,
      name: c.name,
      type: 'country',
      region: c.region,
      x: c.labelX,
      y: c.labelY,
    });
    c.ethnicGroups.forEach((eg) => {
      const wiki = findWikipediaEntry(eg.name);
      seenNamesLower.add(eg.name.toLowerCase());
      list.push({
        id: `${c.id}-${eg.name.toLowerCase().replace(/\s+/g, '-')}`,
        name: eg.name,
        type: 'ethnic',
        region: c.region,
        country: c.name,
        languages: wiki?.languages,
        x: eg.nodeX,
        y: eg.nodeY,
      });
    });
  });

  // Additional entries from Wikipedia Master Table (O(1) deduplication)
  WIKIPEDIA_TABLE_ENTRIES.forEach((w) => {
    const lowerName = w.name.toLowerCase();
    if (!seenNamesLower.has(lowerName)) {
      seenNamesLower.add(lowerName);
      list.push({
        id: `wiki-${lowerName.replace(/\s+/g, '-')}`,
        name: w.name,
        type: 'ethnic',
        region: 'African Continent',
        country: w.homeland ? w.homeland.split('(')[0].trim() : undefined,
        languages: w.languages,
      });
    }
  });

  // UN M49 Level 1 Administrative Subdivisions (Admin-1, O(1) conduit lookup)
  ALL_ADMIN1_SUBDIVISIONS.forEach((adm) => {
    const conduit = findConduitForCountry(adm.iso3) || findConduitForCountry(adm.countryName);
    list.push({
      id: adm.id,
      name: `${adm.name} (${adm.admin1Code})`,
      type: 'admin1',
      region: adm.regionName || 'UN Geoscheme',
      country: adm.countryName,
      x: conduit?.labelX,
      y: conduit?.labelY,
    });
  });

  return list;
}

interface FilterAfriataSearchResultsParams {
  searchQuery: string;
  searchIndex: AfriataSearchIndexItem[];
  workerSearchResults: AfriataWorkerSearchItem[] | null;
}

export function filterAfriataSearchResults({
  searchQuery,
  searchIndex,
  workerSearchResults,
}: FilterAfriataSearchResultsParams): AfriataSearchIndexItem[] {
  if (!searchQuery.trim()) return [];

  // If worker results are populated, prioritize enriched worker results
  if (workerSearchResults && workerSearchResults.length > 0) {
    return workerSearchResults.slice(0, 10);
  }

  const q = searchQuery.toLowerCase();
  return searchIndex
    .filter((item) => {
      if (item.name.toLowerCase().includes(q) || item.region.toLowerCase().includes(q)) return true;
      if (item.country && item.country.toLowerCase().includes(q)) return true;
      if (item.languages && item.languages.toLowerCase().includes(q)) return true;

      // Match historical region names if applicable
      for (const [histRegion, countryIds] of Object.entries(HISTORICAL_REGION_COUNTRY_MAP)) {
        if (histRegion.toLowerCase().includes(q)) {
          const conduit = AFRIATA_COUNTRY_CONDUITS.find(
            (c) =>
              (item.type === 'country' && c.name.toLowerCase() === item.name.toLowerCase() && countryIds.includes(c.id)) ||
              (item.type === 'ethnic' && c.name.toLowerCase() === item.country?.toLowerCase() && countryIds.includes(c.id))
          );
          if (conduit) return true;
        }
      }
      return false;
    })
    .slice(0, 10);
}
