/**
 * AFRIATA CARTOGRAPHIC & ECONOMETRIC OBSERVATORY
 * Methodological Governance, Multilateral Harmonization, and Working Papers Data
 * Principal Cartographer & Software Architect: ZéLuis F. Correia
 * Dual Licensed: Source Code under MIT (LICENSE-CODE) • Creative Assets under CC BY 4.0 (LICENSE-ASSETS)
 */

import { resolveAssetPath } from '../utils/assetPath';
import { fetchWithTimeout, isBackendApiAvailable, resolveApiUrl } from '../utils/apiClient';

export interface MultilateralHarmonizationRule {
  id: string;
  sourceA: string;
  sourceB: string;
  conflictDomain: string;
  reconciliationProtocol: string;
  rationalization: string;
  scholarlyPrecedent: string;
}

export interface WorkingPaperEntry {
  id: string;
  seriesNumber: string;
  type: 'Policy Brief' | 'Research Note' | 'Working Paper';
  title: string;
  subtitle: string;
  author: string;
  affiliation: string;
  date: string;
  jelCodes: string[];
  abstract: string;
  keyFindings: string[];
  citationApa: string;
  downloadFilename: string;
}

export interface DatasetIntegrityHash {
  datasetName: string;
  fileScope: string;
  recordCount: number;
  bytes: number;
  sha256: string;
  lastAudited: string;
  verificationStatus: 'published' | 'verified' | 'mismatch';
  composite?: boolean;
  partCount?: number;
  originalBytes?: number;
  originalSha256?: string;
}

import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export const MULTILATERAL_HARMONIZATION_RULES: MultilateralHarmonizationRule[] = [];

export const DATASET_INTEGRITY_HASHES: DatasetIntegrityHash[] = [
  {
    datasetName: 'Master Continental Vector Cartography SVG',
    fileScope: 'public/africa-final.svg',
    recordCount: 1071, // 54 sovereign states + 1,017 Admin-1 provincial paths
    bytes: 2115114,
    sha256: '6864db92c360f713294b9a40e7408a4f58c5671fcf9d974746b647161c8843b3',
    lastAudited: '2026-11-18T00:00:00Z',
    verificationStatus: 'published'
  },
  {
    datasetName: 'Continental Geodesy & Centroid Geometry Bounds',
    fileScope: 'src/data/africaFinalGeometry.ts',
    recordCount: 54,
    bytes: 1959,
    sha256: '1cb8e2603cc86863124c2048fd476e716d8c12171c569ea13f471a37ad0df86a',
    lastAudited: '2026-11-18T00:00:00Z',
    verificationStatus: 'published'
  },
  {
    datasetName: 'Ethnic Tree of Life Vector Conduits & Nodes SVG',
    fileScope: 'src/data/authenticEthnicTreeSvg.ts',
    recordCount: 2000,
    bytes: 588876,
    sha256: '07678d869d9fc619bd7d915c8ffc8723e7fcf8f9d9cbd214146bb3058af0574c',
    lastAudited: '2026-12-31T00:00:00Z',
    verificationStatus: 'published'
  },
  {
    datasetName: 'Linguistic & Ethnolinguistic Tree Hierarchy',
    fileScope: 'src/data/afriataMasterTreeData.ts',
    recordCount: 310,
    bytes: 52993,
    sha256: '8b843ec75f063cd383a9a0ae0159780bb86539964c629eaf35099158d2317254',
    lastAudited: '2027-01-01T00:00:00Z',
    verificationStatus: 'published',
    composite: true,
    partCount: 5,
    originalBytes: 51729,
    originalSha256: '32b3af97c6f0eecb14d4c280f5b095217f3979281bd945cfe7083597862be2b1'
  },
  {
    datasetName: 'SlaveVoyages Summary & 18 Curated Dossiers',
    fileScope: 'src/data/slaveVoyagesData.ts',
    recordCount: 36108,
    bytes: 66280,
    sha256: '64075502d2b349b2f6893b387aac8704345774b5c48cacd6edb0c100bfd9355b',
    lastAudited: '2027-01-01T00:00:00Z',
    verificationStatus: 'published',
    composite: true,
    partCount: 5,
    originalBytes: 65317,
    originalSha256: '1796e3d21910ec261f09086cb7a72a361328c318ae303f34bbee763ac6ff7d02'
  },
  {
    datasetName: 'Archival Visual Plates & Curatorial Descriptions',
    fileScope: 'src/data/records-with-descriptions.json',
    recordCount: 1220,
    bytes: 2443257,
    sha256: 'f36b014643fb0297a8d49e2974a0015e6a5fcc941313c4a8e7e45f1fbf6ba63c',
    lastAudited: '2026-11-18T00:00:00Z',
    verificationStatus: 'published'
  },
  {
    datasetName: 'Wikipedia Contemporary Ethnic Groups Table (310 Entries)',
    fileScope: 'src/data/wikipediaTableEntries.json',
    recordCount: 310,
    bytes: 63747,
    sha256: '3f733d727a227fae30ad12b4d960c4bc866d81808b96fef2ec164e0caf90386c',
    lastAudited: '2026-12-30T00:00:00Z',
    verificationStatus: 'published'
  },
  {
    datasetName: 'Socioeconomic Indicators Snapshot Seed (2015–2024)',
    fileScope: 'src/data/atlas-observations-seed.ts',
    recordCount: 54,
    bytes: 46638,
    sha256: '2c2d4a311d3b8a5a79a8a80962dee4be69f0a0df1e02fb4046a4ba28ece81bdf',
    lastAudited: '2026-12-30T00:00:00Z',
    verificationStatus: 'published'
  }
];

export interface BrowserHashVerificationResult {
  status: 'computed' | 'static-unavailable';
  sha256: string;
  computedDigest?: string;
  reason?: string;
}

/**
 * Computes the real SHA-256 digest of a foundational dataset file in the browser
 * using the Web Crypto API (`crypto.subtle.digest`) and compares it with the
 * build-time published SHA-256 checksum. Never synthesizes a false match on static builds.
 */
export async function computeDatasetSha256InBrowser(fileScope: string): Promise<BrowserHashVerificationResult> {
  // 1. Try fetching exact raw bytes via static asset path or optional backend endpoint
  const candidateUrls: string[] = [];
  if (fileScope === 'public/africa-final.svg') {
    candidateUrls.push(resolveAssetPath('africa-final.svg'));
  }
  if (await isBackendApiAvailable()) {
    candidateUrls.push(resolveApiUrl(`/api/research/dataset-raw?file=${encodeURIComponent(fileScope)}`));
  }

  for (const url of candidateUrls) {
    try {
      const response = await fetchWithTimeout(url, { timeoutMs: 12000 });
      if (response.ok) {
        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('text/html')) {
          const buffer = await response.arrayBuffer();
          const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
          const hashArray = Array.from(new Uint8Array(hashBuffer));
          const computedDigest = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
          return {
            status: 'computed',
            sha256: computedDigest,
            computedDigest
          };
        }
      }
    } catch {
      // Fall through to next candidate
    }
  }

  // 2. Honest static-deploy indicator when bundled .ts/.json source modules aren't served over HTTP
  const entry = DATASET_INTEGRITY_HASHES.find(d => d.fileScope === fileScope);
  if (entry) {
    return {
      status: 'static-unavailable',
      sha256: entry.sha256,
      reason: 'Source module is compiled into the production bundle and not served as a raw file on static hosts; verify locally with npm run research:integrity.'
    };
  }
  throw new Error(`Unknown dataset fileScope: ${fileScope}`);
}

export const WORKING_PAPERS_SERIES: WorkingPaperEntry[] = [];

interface MethodologyDossierDetailsPayload {
  harmonizationRules?: MultilateralHarmonizationRule[];
  workingPapers?: WorkingPaperEntry[];
}

export function seedMethodologyDetailsForTest(payload: MethodologyDossierDetailsPayload): void {
  if (Array.isArray(payload.harmonizationRules) && MULTILATERAL_HARMONIZATION_RULES.length === 0) {
    MULTILATERAL_HARMONIZATION_RULES.push(...payload.harmonizationRules);
  }
  if (Array.isArray(payload.workingPapers) && WORKING_PAPERS_SERIES.length === 0) {
    WORKING_PAPERS_SERIES.push(...payload.workingPapers);
  }
}

const methodologyDetailsUrl = resolveLazyAssetUrl(
  () => new URL('./methodologyDossierDetails.json', import.meta.url).href
);

const methodologyDetailsStore = createLazyAssetStore<MethodologyDossierDetailsPayload>(
  [methodologyDetailsUrl],
  ([payload]) => {
    const data = (payload || {}) as MethodologyDossierDetailsPayload;
    if (Array.isArray(data.harmonizationRules)) {
      MULTILATERAL_HARMONIZATION_RULES.splice(0, MULTILATERAL_HARMONIZATION_RULES.length, ...data.harmonizationRules);
    }
    if (Array.isArray(data.workingPapers)) {
      WORKING_PAPERS_SERIES.splice(0, WORKING_PAPERS_SERIES.length, ...data.workingPapers);
    }
    return data;
  },
  () => ({
    harmonizationRules: MULTILATERAL_HARMONIZATION_RULES,
    workingPapers: WORKING_PAPERS_SERIES
  })
);

export const ensureMethodologyDetailsLoaded = methodologyDetailsStore.ensureLoaded;
export const useMethodologyDetailsLoaded = methodologyDetailsStore.useLoaded;
