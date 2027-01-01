import { AFRIATA_COUNTRY_CONDUITS } from '../../data/afriataMasterTreeData';
import { getCanonicalCountryForEthnic } from '../../data/ethnicToCountryMap';
import { findWikipediaEntry } from '../../data/wikipediaEthnicAtlas';
import type { SelectedEntityData } from './afriataExplorerMaps';
import { resolveEntityFromSvgElementData } from './afriataExplorerResolver';

export interface EthnicSearchCandidate {
  id: string;
  name: string;
  type: string;
  country?: string;
  region?: string;
  languages?: string;
  x?: number;
  y?: number;
}

export interface InitialEthnicGroupResolution {
  searchQuery: string;
  entity: SelectedEntityData;
  countryToSelect?: string;
  zoomCoords?: { x: number; y: number; r?: number };
  panCoords?: { x: number; y: number };
  announcement: string;
}

export function resolveInitialEthnicGroup(params: {
  initialEthnicGroupId: string;
  searchIndex: EthnicSearchCandidate[];
  containerEl: HTMLDivElement | null;
  lineageFallbackDesc: string;
  focusedAnnouncementTemplate: string;
}): InitialEthnicGroupResolution | null {
  const {
    initialEthnicGroupId,
    searchIndex,
    containerEl,
    lineageFallbackDesc,
    focusedAnnouncementTemplate,
  } = params;

  const rawTrimmed = decodeURIComponent(initialEthnicGroupId).trim();
  const norm = rawTrimmed.toLowerCase();
  const normSlug = norm.replace(/[^a-z0-9]+/g, '-');

  const matchedItem = searchIndex.find((item) => {
    if (item.type !== 'ethnic') return false;
    const itemNameLower = item.name.toLowerCase();
    const itemIdLower = item.id.toLowerCase();
    const itemSlug = itemNameLower.replace(/[^a-z0-9]+/g, '-');
    return (
      itemIdLower === norm ||
      itemIdLower.endsWith(`-${normSlug}`) ||
      itemNameLower === norm ||
      itemSlug === normSlug ||
      itemNameLower.includes(norm) ||
      norm.includes(itemNameLower)
    );
  });

  if (matchedItem) {
    const resolved = resolveEntityFromSvgElementData(
      matchedItem.id,
      undefined,
      containerEl
    );
    const wiki = findWikipediaEntry(matchedItem.name);
    const entity: SelectedEntityData = resolved || {
      id: matchedItem.id,
      name: matchedItem.name,
      type: 'ethnic',
      country: matchedItem.country || getCanonicalCountryForEthnic(matchedItem.name) || undefined,
      region: matchedItem.region,
      linguisticFamily: matchedItem.languages || wiki?.languages,
      description: wiki?.extract || lineageFallbackDesc.replace('{name}', matchedItem.name),
      coords: matchedItem.x && matchedItem.y ? { x: matchedItem.x, y: matchedItem.y, r: 16 } : undefined,
    };

    const hasCountry = Boolean(entity.country && entity.country !== 'African Continent');
    const shouldPan = !hasCountry && Boolean(entity.coords && entity.coords.x > 100 && entity.coords.y > 100);

    return {
      searchQuery: matchedItem.name,
      entity,
      countryToSelect: hasCountry ? entity.country : undefined,
      zoomCoords: hasCountry ? entity.coords : undefined,
      panCoords: shouldPan && entity.coords ? { x: entity.coords.x, y: entity.coords.y } : undefined,
      announcement: focusedAnnouncementTemplate.replace('{name}', matchedItem.name),
    };
  }

  const wikiFallback = findWikipediaEntry(rawTrimmed);
  if (!wikiFallback) return null;

  const canonicalCountry = getCanonicalCountryForEthnic(wikiFallback.name);
  const conduit = AFRIATA_COUNTRY_CONDUITS.find(
    (c) => canonicalCountry && c.name.toLowerCase() === canonicalCountry.toLowerCase()
  );

  return {
    searchQuery: wikiFallback.name,
    entity: {
      id: `wiki-${wikiFallback.name.toLowerCase().replace(/\s+/g, '-')}`,
      name: wikiFallback.name,
      type: 'ethnic',
      country: canonicalCountry || conduit?.name,
      region: conduit?.region || 'African Continent',
      linguisticFamily: wikiFallback.languages,
      description: wikiFallback.extract,
      coords: conduit ? { x: conduit.labelX, y: conduit.labelY, r: 16 } : undefined,
    },
    countryToSelect: canonicalCountry || undefined,
    announcement: focusedAnnouncementTemplate.replace('{name}', wikiFallback.name),
  };
}
