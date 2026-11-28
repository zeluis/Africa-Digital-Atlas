import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';
import {
  EXTENDED_ILLUSTRATION_RECORDS,
  extendedIllustrationsJsonAssetUrl,
  mapCompactToFullIllustration,
  type CompactIllustrationRecord
} from './slaveTradeIllustrationsExtended';

const recordsJsonAssetUrl = resolveLazyAssetUrl(() => new URL('./records-with-descriptions.json', import.meta.url).href);
const baseIllustrationsJsonAssetUrl = resolveLazyAssetUrl(() => new URL('./slaveTradeIllustrationsBase.json', import.meta.url).href);

export interface UnescoSiteMetadata {
  idNumber: number;
  site: string;
  category: 'Cultural' | 'Natural' | 'Mixed';
  criteriaTxt: string;
  dateInscribed: number;
  secondaryDates?: string;
  danger?: boolean;
  dangerDates?: string;
  states: string;
  region: 'Africa' | 'Arab States' | string;
  isoCode?: string;
  udnpCode?: string;
  entityId?: string;
  transboundary?: boolean;
  latitude?: number;
  longitude?: number;
  x?: number;
  y?: number;
  areaHectares?: number | string;
  location?: string;
  shortDescription?: string;
  longDescription?: string;
  historicalDescription?: string;
  justification?: string;
  httpUrl?: string;
  imageUrl?: string;
  uniqueNumber?: number;
  // Expanded Attribution & Rights Fields
  creator?: string;
  photographer?: string;
  author?: string;
  authorRole?: string;
  attributionText?: string;
  attribution?: string;
  institution?: string;
  copyright?: string;
  collectionOrRegistryId?: string;
  license?: string;
  licenseShort?: string;
  licenseUrl?: string;
  rightsStatement?: string;
  primaryUrl?: string;
  highResDownloadUrl?: string;
  fileUrl?: string;
  thumbUrl?: string;
  year?: string;
}

export interface SlaveTradeIllustration {
  objectId: number;
  sourceFile: string;
  sourceSha256: string;
  title: string;
  regId: string;
  date?: string;
  source: string;
  language?: string;
  itemSets: string[];
  spatialCoverage?: string[];
  reproducedIn?: string;
  researchers: string[];
  identifier: string;
  imageUrls: string[];
  description?: string;
  descriptionPresentInArchive?: boolean;
  slaveryImagesPage?: string;
  downloadUrl?: string;
  externalAssetLinks?: Array<{ url: string; text: string; download: boolean }>;
  backgroundImagePath?: string;
  backgroundImageUrl?: string;
  coordinates?: number[];
  collectionIds: number[];
  collectionNames: string[];
  unescoMeta?: UnescoSiteMetadata;
  // Expanded Attribution & Licensing Fields
  creator?: string;
  photographer?: string;
  author?: string;
  authorRole?: string;
  attributionText?: string;
  attribution?: string;
  institution?: string;
  copyright?: string;
  collectionOrRegistryId?: string;
  license?: string;
  licenseShort?: string;
  licenseUrl?: string;
  rightsStatement?: string;
  primaryUrl?: string;
  highResDownloadUrl?: string;
  fileUrl?: string;
  thumbUrl?: string;
  year?: string;
}

export const BASE_SLAVE_TRADE_ILLUSTRATIONS: SlaveTradeIllustration[] = [];

// Categorization helper based on original object ID ranges
function getCategoryForObjectId(id: number): { cardId: number; cardTitle: string } {
  if (id >= 1 && id <= 45) {
    return { cardId: 1, cardTitle: "Capture of Slaves & Coffles in Africa" };
  } else if (id >= 46 && id <= 71) {
    return { cardId: 2, cardTitle: "Domestic Servants & Free People of Color" };
  } else if (id >= 72 && id <= 84) {
    return { cardId: 3, cardTitle: "Emancipation & Post-Slavery Life" };
  } else if (id >= 85 && id <= 110) {
    return { cardId: 4, cardTitle: "European Forts & Trading Posts in Africa" };
  } else if (id >= 111 && id <= 140) {
    return { cardId: 5, cardTitle: "Family Life, Child Care, Schools" };
  } else if (id >= 141 && id <= 180) {
    return { cardId: 6, cardTitle: "Marketing & Urban Scenes" };
  } else if (id >= 181 && id <= 210) {
    return { cardId: 7, cardTitle: "Military Activities & U.S. Civil War" };
  } else if (id >= 211 && id <= 260) {
    return { cardId: 8, cardTitle: "Miscellaneous Occupations & Economic Activities" };
  } else if (id >= 261 && id <= 310) {
    return { cardId: 9, cardTitle: "Music, Dance & Recreational Activities" };
  } else if (id >= 311 && id <= 399) {
    return { cardId: 10, cardTitle: "New World Agriculture & Plantation Labor" };
  } else if (id >= 400 && id <= 455) {
    return { cardId: 11, cardTitle: "Physical Punishment, Rebellion, Running Away" };
  } else if (id >= 456 && id <= 520) {
    return { cardId: 12, cardTitle: "Plantation Scenes, Slave Settlements & Houses" };
  } else if (id >= 521 && id <= 650) {
    return { cardId: 13, cardTitle: "Portraits & Illustrations of Individuals" };
  } else if (id >= 651 && id <= 725) {
    return { cardId: 15, cardTitle: "Religion & Mortuary Practices" };
  } else if (id >= 726 && id <= 770) {
    return { cardId: 16, cardTitle: "Slave Sales & Auctions: African Coast & the Americas" };
  } else if (id >= 771 && id <= 825) {
    return { cardId: 17, cardTitle: "Slave Ships & the Atlantic Crossing (Middle Passage)" };
  } else if (id >= 826 && id <= 920) {
    return { cardId: 14, cardTitle: "Pre-Colonial Africa: Society, Polity, Culture" };
  } else {
    // Distribute higher IDs across key active categories
    const fallbackCategories = [
      { cardId: 1, cardTitle: "Capture of Slaves & Coffles in Africa" },
      { cardId: 2, cardTitle: "Domestic Servants & Free People of Color" },
      { cardId: 14, cardTitle: "Pre-Colonial Africa: Society, Polity, Culture" },
      { cardId: 11, cardTitle: "Physical Punishment, Rebellion, Running Away" },
      { cardId: 13, cardTitle: "Portraits & Illustrations of Individuals" },
      { cardId: 17, cardTitle: "Slave Ships & the Atlantic Crossing (Middle Passage)" },
      { cardId: 15, cardTitle: "Religion & Mortuary Practices" },
      { cardId: 7, cardTitle: "Military Activities & U.S. Civil War" }
    ];
    return fallbackCategories[id % fallbackCategories.length];
  }
}

interface RawRecordItem {
  id: number;
  regId: string;
  metadata: {
    title: string;
    date?: string;
    source: string;
    language?: string;
    itemSets?: string[];
    spatialCoverage?: string[];
    reproducedIn?: string;
    researchers?: string[];
    identifier?: string;
    collectionIds?: number[];
    collectionNames?: string[];
    coordinates?: number[];
  };
  description?: string;
  descriptionPresentInArchive?: boolean;
  links?: {
    slaveryImagesPage?: string;
    image?: string;
    download?: string;
  };
  provenance?: {
    sourceFile?: string;
    sourceSha256?: string;
    descriptionSource?: string;
  };
}

// Programmatic generation to guarantee all images with authentic archive descriptions are accessible
const buildIllustrationsFromRaw = (rawRecords: RawRecordItem[]): SlaveTradeIllustration[] => {
  const result: SlaveTradeIllustration[] = [];
  
  const recordsMap = new Map<number, RawRecordItem>();
  rawRecords.forEach(rec => {
    if (rec && typeof rec.id === 'number') {
      recordsMap.set(rec.id, rec);
    }
  });

  const maxId = Math.max(1220, ...rawRecords.map(r => r.id || 0));
  
  for (let id = 1; id <= maxId; id++) {
    // 1. Check if the objectId exists in the full archival description dataset
    const archiveRecord = recordsMap.get(id);
    if (archiveRecord) {
      const regId = archiveRecord.regId || `SI-OB-${id}`;
      const imgUrl = archiveRecord.links?.image || `https://si.regeneratedidentities.org/project/DataFiles/SI-OB-${id}/${id}-4.jpg`;
      const downloadTif = archiveRecord.links?.download || `https://si.regeneratedidentities.org/project/DataFiles/SI-OB-${id}/${id}-1.tif`;
      
      const externalAssetLinks: Array<{ url: string; text: string; download: boolean }> = [];
      if (downloadTif) {
        externalAssetLinks.push({
          url: downloadTif,
          text: `${regId}_Archive_Scan.tif`,
          download: true
        });
      }
      if (imgUrl) {
        externalAssetLinks.push({
          url: imgUrl,
          text: "Enlarge High-Res Scan",
          download: false
        });
      }
      if (archiveRecord.links?.slaveryImagesPage) {
        externalAssetLinks.push({
          url: archiveRecord.links.slaveryImagesPage,
          text: "Slavery Images Database Canonical Record",
          download: false
        });
      }

      const collectionNames = archiveRecord.metadata.collectionNames && archiveRecord.metadata.collectionNames.length > 0
        ? archiveRecord.metadata.collectionNames
        : [getCategoryForObjectId(id).cardTitle];

      const collectionIds = archiveRecord.metadata.collectionIds && archiveRecord.metadata.collectionIds.length > 0
        ? archiveRecord.metadata.collectionIds
        : [getCategoryForObjectId(id).cardId];

      result.push({
        objectId: id,
        sourceFile: archiveRecord.provenance?.sourceFile || `image-result-objectid=${id}.php.html`,
        sourceSha256: archiveRecord.provenance?.sourceSha256 || "",
        title: archiveRecord.metadata.title || `Archival Plate ${regId}`,
        regId: regId,
        date: archiveRecord.metadata.date || undefined,
        source: archiveRecord.metadata.source || `Slavery Images: A Visual Record of the African Slave Trade, item ${id}`,
        language: archiveRecord.metadata.language || "English",
        itemSets: archiveRecord.metadata.itemSets || collectionNames,
        spatialCoverage: archiveRecord.metadata.spatialCoverage || [],
        reproducedIn: archiveRecord.metadata.reproducedIn,
        researchers: archiveRecord.metadata.researchers || ["Jerome Handler", "Michael Tuite", "Henry B. Lovejoy"],
        identifier: archiveRecord.metadata.identifier || regId,
        imageUrls: [imgUrl],
        description: archiveRecord.description,
        descriptionPresentInArchive: archiveRecord.descriptionPresentInArchive,
        slaveryImagesPage: archiveRecord.links?.slaveryImagesPage,
        downloadUrl: downloadTif,
        externalAssetLinks,
        backgroundImagePath: `DataFiles/SI-OB-${id}/${id}-4.jpg`,
        backgroundImageUrl: imgUrl,
        coordinates: archiveRecord.metadata.coordinates || [],
        collectionIds,
        collectionNames
      });
      continue;
    }

    // 2. Check if the objectId exists in BASE hand-curated list
    const baseMatch = BASE_SLAVE_TRADE_ILLUSTRATIONS.find(b => b.objectId === id);
    if (baseMatch) {
      result.push(baseMatch);
      continue;
    }
    
    // 3. Check if the objectId exists in EXTENDED curated list
    const extMatch = EXTENDED_ILLUSTRATION_RECORDS.find(rec => rec.objectId === id);
    if (extMatch) {
      result.push(mapCompactToFullIllustration(extMatch));
      continue;
    }
    
    // 4. Programmatic entry with fallback URLs for complete coverage
    const category = getCategoryForObjectId(id);
    const largeUrl = `https://si.regeneratedidentities.org/project/DataFiles/SI-OB-${id}/${id}-4.jpg`;
    
    result.push({
      objectId: id,
      sourceFile: `image-objectid=${id}.html`,
      sourceSha256: "",
      title: `Archival Document SI-OB-${id}: Illustration of ${category.cardTitle.toLowerCase()}`,
      regId: `SI-OB-${id}`,
      date: undefined,
      source: `Slavery Images: A Visual Record of the African Slave Trade and Slave Life (si.regeneratedidentities.org), item ${id}`,
      language: "English",
      itemSets: [category.cardTitle],
      spatialCoverage: [],
      reproducedIn: "Slavery Images Archive",
      researchers: ["Jerome Handler", "Michael Tuite", "Henry B. Lovejoy"],
      identifier: `SI-OB-${id}`,
      imageUrls: [largeUrl],
      externalAssetLinks: [
        {
          url: `https://si.regeneratedidentities.org/project/DataFiles/SI-OB-${id}/${id}-1.tif`,
          text: `SI-OB-${id}_Archive_Scan.tif`,
          download: true
        },
        {
          url: largeUrl,
          text: "Enlarge Original Scan",
          download: false
        }
      ],
      backgroundImagePath: `DataFiles/SI-OB-${id}/${id}-4.jpg`,
      backgroundImageUrl: largeUrl,
      coordinates: [],
      collectionIds: [category.cardId],
      collectionNames: [category.cardTitle]
    });
  }
  
  return result;
};

export const SLAVE_TRADE_ILLUSTRATIONS: SlaveTradeIllustration[] = buildIllustrationsFromRaw([]);

const slaveTradeIllustrationsStore = createLazyAssetStore<SlaveTradeIllustration[]>(
  [recordsJsonAssetUrl, baseIllustrationsJsonAssetUrl, extendedIllustrationsJsonAssetUrl],
  (payloads) => {
    const [data, baseRecords, extRecords] = payloads as [
      { records?: RawRecordItem[] },
      SlaveTradeIllustration[],
      CompactIllustrationRecord[]
    ];
    if (Array.isArray(baseRecords) && baseRecords.length > 0) {
      BASE_SLAVE_TRADE_ILLUSTRATIONS.splice(0, BASE_SLAVE_TRADE_ILLUSTRATIONS.length, ...baseRecords);
    }
    if (Array.isArray(extRecords) && extRecords.length > 0 && EXTENDED_ILLUSTRATION_RECORDS.length === 0) {
      EXTENDED_ILLUSTRATION_RECORDS.push(...extRecords);
    }
    const hydrated = buildIllustrationsFromRaw(data?.records || []);
    SLAVE_TRADE_ILLUSTRATIONS.splice(0, SLAVE_TRADE_ILLUSTRATIONS.length, ...hydrated);
    return SLAVE_TRADE_ILLUSTRATIONS;
  },
  () => SLAVE_TRADE_ILLUSTRATIONS
);

export const isSlaveTradeIllustrationsHydrated = slaveTradeIllustrationsStore.isLoaded;
export const subscribeSlaveTradeIllustrations = slaveTradeIllustrationsStore.subscribe;
export const ensureSlaveTradeIllustrationsHydrated = slaveTradeIllustrationsStore.ensureLoaded;
export const retrySlaveTradeIllustrationsHydrated = slaveTradeIllustrationsStore.retry;
export const useSlaveTradeIllustrationsStatus = slaveTradeIllustrationsStore.useStatus;
