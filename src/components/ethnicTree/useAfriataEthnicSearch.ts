import { useState, useEffect, useRef, useMemo } from 'react';
import { AFRIATA_COUNTRY_CONDUITS } from '../../data/afriataMasterTreeData';
import type { WorkerSearchRequest, WorkerSearchResponse } from '../../workers/ethnicAtlasWorker';
import { HISTORICAL_REGION_COUNTRY_MAP } from './afriataExplorerMaps';
import {
  AfriataWorkerSearchItem,
  buildAfriataSearchIndex,
  filterAfriataSearchResults,
} from './afriataSearchIndex';

export interface UseAfriataEthnicSearchParams {
  searchQuery: string;
  selectedRegion: string;
  selectedCountry: string;
  selectedLinguisticFamily: string;
  wikiAtlasLoaded: boolean;
  geographyLoaded: boolean;
  explorerMapsLoaded?: boolean;
}

export function useAfriataEthnicSearch({
  searchQuery,
  selectedRegion,
  selectedCountry,
  selectedLinguisticFamily,
  wikiAtlasLoaded,
  geographyLoaded,
  explorerMapsLoaded,
}: UseAfriataEthnicSearchParams) {
  const [workerSearchResults, setWorkerSearchResults] = useState<AfriataWorkerSearchItem[] | null>(null);
  const ethnicWorkerRef = useRef<Worker | null>(null);

  useEffect(() => {
    try {
      ethnicWorkerRef.current = new Worker(
        new URL('../../workers/ethnicAtlasWorker.ts', import.meta.url),
        { type: 'module' }
      );

      ethnicWorkerRef.current.onmessage = (e: MessageEvent<WorkerSearchResponse>) => {
        if (e.data.type === 'SEARCH_AND_INDEX_RESULT') {
          const mapped = e.data.results.map(entry => {
            const matchedConduit = AFRIATA_COUNTRY_CONDUITS.find(c =>
              (entry.homeland && entry.homeland.toLowerCase().includes(c.name.toLowerCase())) ||
              c.ethnicGroups.some(g => g.name.toLowerCase() === entry.name.toLowerCase())
            );
            const eg = matchedConduit?.ethnicGroups.find(g =>
              g.name.toLowerCase() === entry.name.toLowerCase()
            );

            return {
              id: `worker-${entry.name.toLowerCase().replace(/\s+/g, '-')}`,
              name: entry.name,
              type: 'ethnic' as const,
              region: matchedConduit?.region || 'African Continent',
              country: matchedConduit?.name || entry.homeland || undefined,
              languages: entry.languages || undefined,
              x: eg?.nodeX,
              y: eg?.nodeY,
            };
          });
          setWorkerSearchResults(mapped);
        }
      };
    } catch {
      ethnicWorkerRef.current = null;
    }

    return () => {
      ethnicWorkerRef.current?.terminate();
      ethnicWorkerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setWorkerSearchResults(null);
      return;
    }

    if (ethnicWorkerRef.current) {
      const req: WorkerSearchRequest = {
        type: 'SEARCH_AND_INDEX',
        query: searchQuery,
        region: selectedRegion,
        country: selectedCountry,
        linguisticFamily: selectedLinguisticFamily,
      };
      ethnicWorkerRef.current.postMessage(req);
    }
  }, [searchQuery, selectedRegion, selectedCountry, selectedLinguisticFamily]);

  const searchIndex = useMemo(() => {
    void wikiAtlasLoaded;
    void geographyLoaded;
    return buildAfriataSearchIndex();
  }, [wikiAtlasLoaded, geographyLoaded]);

  const searchResults = useMemo(() => {
    void explorerMapsLoaded;
    return filterAfriataSearchResults({
      searchQuery,
      searchIndex,
      workerSearchResults,
    });
  }, [searchQuery, searchIndex, workerSearchResults, explorerMapsLoaded]);

  const linguisticFilteredGroups = useMemo(() => {
    if (selectedLinguisticFamily === 'All') return [];
    const q = selectedLinguisticFamily.toLowerCase();
    return searchIndex.filter(item =>
      item.type === 'ethnic' && item.languages && item.languages.toLowerCase().includes(q)
    );
  }, [selectedLinguisticFamily, searchIndex]);

  const availableCountries = useMemo(() => {
    void explorerMapsLoaded;
    if (selectedRegion === 'All') return AFRIATA_COUNTRY_CONDUITS;
    const mappedCountrySlugs = HISTORICAL_REGION_COUNTRY_MAP[selectedRegion];
    if (mappedCountrySlugs && mappedCountrySlugs.length > 0) {
      return AFRIATA_COUNTRY_CONDUITS.filter(c => mappedCountrySlugs.includes(c.id));
    }
    return AFRIATA_COUNTRY_CONDUITS.filter(c => c.region === selectedRegion);
  }, [selectedRegion, explorerMapsLoaded]);

  return {
    searchIndex,
    searchResults,
    linguisticFilteredGroups,
    availableCountries,
  };
}

export default useAfriataEthnicSearch;
