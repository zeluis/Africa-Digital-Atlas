import type { UnescoSiteMetadata } from './slaveTradeIllustrations';
import {
  cleanUnescoHtml,
  enrichWithPhotoRegistry,
  ISO2_TO_ISO3_MAP,
  normalizeUnescoUrl,
  UNESCO_DEFAULT_META,
} from './unescoHeritageRegistry';

/**
 * Parses an official UNESCO World Heritage XML string and extracts rows.
 * Loaded on demand when a user uploads or submits custom UNESCO XML in HeritageView.
 */
export const parseUnescoXmlRows = (xmlString: string): UnescoSiteMetadata[] => {
  if (typeof window === 'undefined' || !xmlString.trim()) return [];
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlString, 'text/xml');
  const rows = Array.from(doc.querySelectorAll('row'));

  const extracted: UnescoSiteMetadata[] = [];

  for (const row of rows) {
    const getText = (tag: string): string => row.querySelector(tag)?.textContent?.trim() || '';

    const rawRegion = getText('region') || getText('regions');
    const isAfrica = /africa/i.test(rawRegion);
    const isArabStates = /arab\s*states/i.test(rawRegion);

    if (!isAfrica && !isArabStates) {
      continue;
    }

    const region: 'Africa' | 'Arab States' = isArabStates ? 'Arab States' : 'Africa';
    const idNumber = parseInt(getText('id_number') || getText('unique_number') || '0', 10);
    if (!idNumber) continue;

    const rawCat = getText('category');
    const category: 'Cultural' | 'Natural' | 'Mixed' =
      /natural/i.test(rawCat) ? 'Natural' : /mixed/i.test(rawCat) ? 'Mixed' : 'Cultural';

    const isoRaw = getText('iso_code').toLowerCase();
    const firstIso2 = isoRaw.split(',')[0]?.trim() || '';
    const entityId = ISO2_TO_ISO3_MAP[firstIso2];

    const dangerRaw = getText('danger');
    const isDanger = Boolean(dangerRaw && dangerRaw !== '0' && dangerRaw.toLowerCase() !== 'false');

    const latNum = parseFloat(getText('latitude'));
    const lngNum = parseFloat(getText('longitude'));

    const httpUrl = normalizeUnescoUrl(getText('http_url')) || `https://whc.unesco.org/en/list/${idNumber}`;
    const rawImg = normalizeUnescoUrl(getText('image_url')) || `https://whc.unesco.org/uploads/sites/site_${idNumber}.jpg`;
    const statesClean = cleanUnescoHtml(getText('states')) || 'UNESCO State Party';
    const criteriaTxt = getText('criteria_txt') || '(i)';

    let shortDesc = cleanUnescoHtml(getText('short_description'));
    if (!shortDesc) {
      if (idNumber === 1809) {
        shortDesc = 'Sebastia (ancient Samaria), situated northwest of Nablus in the West Bank, is a landmark archaeological complex encompassing stratified layers of Canaanite, Israelite, Hellenistic, Herodian Roman, Byzantine, and Islamic civilization, featuring monumental columned streets, civic basilicas, royal acropolises, and venerated medieval sanctuaries.';
      } else {
        shortDesc = `Official UNESCO ${category} World Heritage property inscribed by the State Party of ${statesClean} under criteria ${criteriaTxt}.`;
      }
    }

    const baseMeta: UnescoSiteMetadata = {
      idNumber,
      uniqueNumber: parseInt(getText('unique_number') || String(idNumber), 10),
      site: cleanUnescoHtml(getText('site')),
      category,
      criteriaTxt,
      dateInscribed: parseInt(getText('date_inscribed') || '1978', 10),
      secondaryDates: getText('secondary_dates') || undefined,
      danger: isDanger,
      dangerDates: isDanger ? dangerRaw : undefined,
      states: statesClean,
      region,
      isoCode: isoRaw || undefined,
      udnpCode: getText('udnp_code') || undefined,
      entityId,
      transboundary: getText('transboundary') === '1' || isoRaw.includes(',') || statesClean.includes(','),
      latitude: Number.isFinite(latNum) ? latNum : undefined,
      longitude: Number.isFinite(lngNum) ? lngNum : undefined,
      areaHectares: getText('area_hectares') || undefined,
      location: cleanUnescoHtml(getText('location')) || undefined,
      shortDescription: shortDesc,
      longDescription: cleanUnescoHtml(getText('long_description')) || undefined,
      historicalDescription: cleanUnescoHtml(getText('historical_description')) || undefined,
      justification: cleanUnescoHtml(getText('justification')) || undefined,
      httpUrl,
      imageUrl: rawImg,
      creator: `UNESCO / State Party of ${statesClean}`,
      ...UNESCO_DEFAULT_META,
      attributionText: `Photo © UNESCO / WHC (${statesClean}) • WHC #${idNumber} (${UNESCO_DEFAULT_META.license})`,
      collectionOrRegistryId: `WHC-${idNumber}`,
      primaryUrl: httpUrl,
      highResDownloadUrl: rawImg,
    };

    extracted.push(enrichWithPhotoRegistry(baseMeta));
  }

  return extracted.sort((a, b) => a.idNumber - b.idNumber);
};
