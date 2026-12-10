import { PRE_COLONIAL_ENTITIES } from './archivalCartographyData';
import {
  DETAILED_KINGDOMS_DATA,
  TOPONYM_CONCORDANCE_INDEX,
  type ToponymConcordanceItem,
} from './preColonialKingdomsDetailed';
import { AFRICAN_MOTHER_TONGUES, type MotherTongueEntry } from './motherTonguesAudioData';
import { AUTHENTIC_ETHNIC_TO_COUNTRY_MAP } from './ethnicToCountryMap';
import { atlas } from './atlas-store';
import { normalizeSearchText } from '../utils/textNormalize';

export interface MatchedKingdomSummary {
  id: string;
  name: string;
  period: string;
  capital: string;
}

export interface MatchedToponymSummary {
  antiqueName: string;
  indigenousName: string;
  modernName: string;
  modernCountry: string;
  category: ToponymConcordanceItem['category'];
  plateSource: string;
}

const COUNTRY_NAME_FALLBACK_ISO3: Record<string, string> = {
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

export function resolveModernCountryIso3(rawCountryText?: string): string | undefined {
  if (!rawCountryText) return undefined;
  const segments = rawCountryText
    .split(/[\/,&()]| and /i)
    .map((s) => normalizeSearchText(s))
    .filter(Boolean);
  const entities = atlas.getAllEntities();

  for (const seg of segments) {
    if (COUNTRY_NAME_FALLBACK_ISO3[seg]) {
      return COUNTRY_NAME_FALLBACK_ISO3[seg];
    }
    const exactEntity = entities.find(
      (e) =>
        normalizeSearchText(e.name) === seg ||
        normalizeSearchText(e.officialName) === seg ||
        e.id.toLowerCase() === seg
    );
    if (exactEntity) return exactEntity.id;
  }

  const whole = normalizeSearchText(rawCountryText);
  for (const [alias, iso3] of Object.entries(COUNTRY_NAME_FALLBACK_ISO3)) {
    if (alias.length >= 4 && whole.includes(alias)) return iso3;
  }
  const fuzzyEntity = entities.find((e) => matchesEntityCountryText(e, rawCountryText));
  return fuzzyEntity?.id;
}

export const getEntitySearchAliases = (name: string, officialName?: string): string[] => {
  const base = [normalizeSearchText(name), normalizeSearchText(officialName || '')].filter(Boolean);
  const joined = base.join(' ');
  const aliases = new Set(base);
  if (joined.includes('cote d')) aliases.add('ivory coast');
  if (joined.includes('cabo verde')) aliases.add('cape verde');
  if (joined.includes('gambia')) aliases.add('gambia');
  if (joined.includes('congo') && joined.includes('democratic')) {
    aliases.add('dr congo');
    aliases.add('drc');
  } else if (joined.includes('congo')) {
    aliases.add('congo');
  }
  if (joined.includes('eswatini')) aliases.add('swaziland');
  if (joined.includes('tanzania')) aliases.add('tanzania');
  return Array.from(aliases);
};

export function matchesEntityCountryText(
  entity: { name: string; officialName?: string },
  rawCountryText?: string
): boolean {
  if (!rawCountryText) return false;
  const aliases = getEntitySearchAliases(entity.name, entity.officialName);
  const norm = normalizeSearchText(rawCountryText);
  return aliases.some((alias) => alias.length >= 4 && norm.includes(alias));
}

export function getCountryKingdomMatches(entity: {
  id: string;
  name: string;
  officialName?: string;
}): MatchedKingdomSummary[] {
  const matchedKingdomIds = new Set<string>();
  const kingdoms: MatchedKingdomSummary[] = [];

  for (const k of PRE_COLONIAL_ENTITIES) {
    const detail = DETAILED_KINGDOMS_DATA[k.id];
    const matchesIso = detail?.modernIso3Codes?.includes(entity.id);
    const matchesName = k.modernCountries.some((c) => matchesEntityCountryText(entity, c));
    if (matchesIso || matchesName) {
      matchedKingdomIds.add(k.id);
      kingdoms.push({ id: k.id, name: k.name, period: k.period, capital: k.capital });
    }
  }

  for (const detail of Object.values(DETAILED_KINGDOMS_DATA)) {
    if (matchedKingdomIds.has(detail.id)) continue;
    if (
      detail.modernIso3Codes?.includes(entity.id) ||
      detail.modernCountries.some((c) => matchesEntityCountryText(entity, c))
    ) {
      matchedKingdomIds.add(detail.id);
      kingdoms.push({
        id: detail.id,
        name: detail.name,
        period: detail.period,
        capital: detail.capital,
      });
    }
  }

  return kingdoms;
}

export function getCountryToponymMatches(entity: {
  id: string;
  name: string;
  officialName?: string;
}): MatchedToponymSummary[] {
  const seen = new Set<string>();
  const results: MatchedToponymSummary[] = [];

  for (const item of TOPONYM_CONCORDANCE_INDEX) {
    const matchesName = matchesEntityCountryText(entity, item.modernCountry);
    const segments = item.modernCountry.split(/[\/,&()]| and /i);
    const matchesIso = segments.some((seg) => resolveModernCountryIso3(seg) === entity.id);
    if (!matchesName && !matchesIso) continue;
    const key = item.antiqueName.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    results.push({
      antiqueName: item.antiqueName,
      indigenousName: item.indigenousName,
      modernName: item.modernName,
      modernCountry: item.modernCountry,
      category: item.category,
      plateSource: item.plateSource,
    });
  }

  return results;
}

export function getCountryMotherTongueMatches(entity: {
  name: string;
  officialName?: string;
}): MotherTongueEntry[] {
  return Object.values(AFRICAN_MOTHER_TONGUES).filter((entry) =>
    matchesEntityCountryText(entity, entry.country)
  );
}

const LANGUAGE_NAME_TO_MOTHER_TONGUE_KEY: Record<string, string> = {
  yoruba: 'yoruba',
  igbo: 'igbo',
  hausa: 'hausa',
  kiswahili: 'swahili',
  swahili: 'swahili',
  zulu: 'zulu',
  isizulu: 'zulu',
  xhosa: 'xhosa',
  isixhosa: 'xhosa',
  akan: 'akan',
  twi: 'akan',
  fante: 'akan',
  fon: 'fon',
  fongbe: 'fon',
  amharic: 'amharic',
  oromo: 'oromo',
  'afaan oromoo': 'oromo',
  somali: 'somali',
  'af soomaali': 'somali',
  wolof: 'wolof',
  lingala: 'lingala',
  fula: 'fula',
  fulfulde: 'fula',
  pulaar: 'fula',
  tamazight: 'tamazight',
  amazigh: 'tamazight',
  kabuverdianu: 'kabuverdianu',
  kriolu: 'kabuverdianu',
  khoekhoegowab: 'khoekhoegowab',
  nama: 'khoekhoegowab',
  arabic: 'arabic_maghrebi',
  darija: 'arabic_maghrebi',
};

export function resolveMotherTongueAudioMatch(languageLabel?: string): MotherTongueEntry | undefined {
  if (!languageLabel) return undefined;
  const norm = normalizeSearchText(languageLabel);
  if (!norm) return undefined;

  for (const [token, key] of Object.entries(LANGUAGE_NAME_TO_MOTHER_TONGUE_KEY)) {
    if (norm.includes(token) && AFRICAN_MOTHER_TONGUES[key]) {
      return AFRICAN_MOTHER_TONGUES[key];
    }
  }

  return Object.values(AFRICAN_MOTHER_TONGUES).find((entry) => {
    const entryNorm = normalizeSearchText(entry.language);
    const autonymNorm = normalizeSearchText(entry.autonym);
    return norm.includes(entryNorm) || entryNorm.includes(norm) || (autonymNorm.length >= 3 && norm.includes(autonymNorm));
  });
}

export function getCountryEthnicGroupMatches(entity: {
  id: string;
  name: string;
  officialName?: string;
}): string[] {
  const normName = normalizeSearchText(entity.name);
  const normOfficial = normalizeSearchText(entity.officialName || '');
  const ethnicGroupSet = new Set<string>();
  const ethnicGroups: string[] = [];

  for (const [slug, mappedCountry] of Object.entries(AUTHENTIC_ETHNIC_TO_COUNTRY_MAP)) {
    const normMapped = normalizeSearchText(mappedCountry);
    const isMatch =
      normMapped === normName ||
      (normOfficial.length > 0 && normMapped === normOfficial) ||
      (entity.id === 'COD' && normMapped === 'dr congo') ||
      (entity.id === 'COG' && normMapped === 'republic of the congo') ||
      (entity.id === 'CIV' && normMapped === 'cote d ivoire') ||
      (entity.id === 'CPV' && normMapped === 'cape verde') ||
      (entity.id === 'SWZ' && (normMapped === 'eswatini' || normMapped === 'swaziland')) ||
      (entity.id === 'GMB' && (normMapped === 'gambia' || normMapped === 'the gambia')) ||
      (entity.id === 'STP' && normMapped === 'sao tome and principe');
    if (!isMatch) continue;

    const cleanLabel = slug
      .replace(/[-_]+/g, ' ')
      .trim()
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
    const dedupeKey = normalizeSearchText(cleanLabel);
    if (cleanLabel && !ethnicGroupSet.has(dedupeKey)) {
      ethnicGroupSet.add(dedupeKey);
      ethnicGroups.push(cleanLabel);
    }
  }

  return ethnicGroups;
}

export function buildEntityEthnicTreeRoute(entity: {
  id: string;
  name: string;
  officialName?: string;
}): string {
  const firstGroup = getCountryEthnicGroupMatches(entity)[0];
  return firstGroup ? `ethnic-tree?group=${encodeURIComponent(firstGroup)}` : 'ethnic-tree';
}

export function buildEntityLanguagesRoute(entity: {
  name: string;
  officialName?: string;
}): string {
  const firstTongue = getCountryMotherTongueMatches(entity)[0];
  return firstTongue ? `languages?lang=${encodeURIComponent(firstTongue.id)}` : 'languages';
}

export function buildEntityKingdomsRoute(entity: {
  id: string;
  name: string;
  officialName?: string;
}): string {
  const firstKingdom = getCountryKingdomMatches(entity)[0];
  return firstKingdom
    ? `archival-cartography?tab=kingdoms&kingdom=${encodeURIComponent(firstKingdom.id)}`
    : 'archival-cartography?tab=kingdoms';
}

export function buildEntityToponymsRoute(entity: {
  id: string;
  name: string;
  officialName?: string;
}): string {
  const firstToponym = getCountryToponymMatches(entity)[0];
  return firstToponym
    ? `archival-cartography?tab=curtain&toponym=${encodeURIComponent(firstToponym.antiqueName)}`
    : 'archival-cartography?tab=curtain';
}
