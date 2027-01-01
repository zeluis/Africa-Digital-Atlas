import type { AtlasEntity, MediaLinks, Observation } from './types';

export function indexObservationsIntoMaps(
  observations: Observation[],
  observationsByEntity: Map<string, Observation[]>,
  observationsByIndicator: Map<string, Observation[]>,
  observationsByEntityAndIndicator: Map<string, Observation[]>
): void {
  const nextEnt = new Map<string, Observation[]>();
  const nextInd = new Map<string, Observation[]>();
  const nextPair = new Map<string, Observation[]>();

  for (const obs of observations) {
    let byEnt = nextEnt.get(obs.entityId);
    if (!byEnt) {
      const existingEnt = observationsByEntity.get(obs.entityId);
      byEnt = existingEnt ? [...existingEnt] : [];
      nextEnt.set(obs.entityId, byEnt);
    }
    byEnt.push(obs);

    let byInd = nextInd.get(obs.indicatorId);
    if (!byInd) {
      const existingInd = observationsByIndicator.get(obs.indicatorId);
      byInd = existingInd ? [...existingInd] : [];
      nextInd.set(obs.indicatorId, byInd);
    }
    byInd.push(obs);

    const pairKey = `${obs.entityId}_${obs.indicatorId}`;
    let byPair = nextPair.get(pairKey);
    if (!byPair) {
      const existingPair = observationsByEntityAndIndicator.get(pairKey);
      byPair = existingPair ? [...existingPair] : [];
      nextPair.set(pairKey, byPair);
    }
    byPair.push(obs);
  }

  const byPeriodAsc = (a: Observation, b: Observation) => a.period - b.period;
  for (const [k, list] of nextEnt) {
    list.sort(byPeriodAsc);
    observationsByEntity.set(k, list);
  }
  for (const [k, list] of nextInd) {
    list.sort(byPeriodAsc);
    observationsByIndicator.set(k, list);
  }
  for (const [k, list] of nextPair) {
    list.sort(byPeriodAsc);
    observationsByEntityAndIndicator.set(k, list);
  }
}

export function upsertObservationInList(list: Observation[], normalized: Observation): Observation[] {
  const next = [...list];
  const idx = next.findIndex(
    (o) =>
      o.entityId === normalized.entityId &&
      o.indicatorId === normalized.indicatorId &&
      o.period === normalized.period
  );
  if (idx >= 0) {
    next[idx] = normalized;
  } else {
    next.push(normalized);
  }
  next.sort((a, b) => a.period - b.period);
  return next;
}

export function reconcileObservationInList(
  list: Observation[],
  snapshot: Observation | null,
  entityId: string,
  indicatorId: string,
  period: number
): Observation[] {
  const next = [...list];
  const idx = next.findIndex(
    (o) => o.entityId === entityId && o.indicatorId === indicatorId && o.period === period
  );
  if (snapshot) {
    if (idx >= 0) next[idx] = snapshot;
    else next.push(snapshot);
    next.sort((a, b) => a.period - b.period);
  } else if (idx >= 0) {
    next.splice(idx, 1);
  }
  return next;
}

export function buildDefaultEntityMedia(entityId: string, entity?: AtlasEntity): MediaLinks {
  const id = entityId.toUpperCase();
  const iso2 = (entity?.iso2 || id.substring(0, 2)).toLowerCase();
  const name = entity?.name || id;

  return {
    entityId: id,
    flagSvg: `https://flagcdn.com/${iso2}.svg`,
    flagPng: `https://flagcdn.com/w320/${iso2}.png`,
    flagEmoji: '🌍',
    wikipediaUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(name)}`,
    wikidataId: 'Q000',
    wikidataUrl: `https://www.wikidata.org/wiki/Special:Search?search=${encodeURIComponent(name)}`,
    worldBankProfileUrl: `https://data.worldbank.org/country/${encodeURIComponent(name.toLowerCase())}`,
    imfProfileUrl: `https://www.imf.org/en/Countries/${id}`,
    unProfileUrl: `https://data.un.org/en/iso/${iso2}.html`,
    africanUnionUrl: `https://au.int/en/member_states/${encodeURIComponent(name.toLowerCase())}`,
  };
}

export function resolveFallbackIndicatorValue(params: {
  normId: string;
  indicatorId: string;
  entity?: AtlasEntity;
  getIndicatorValue: (entityId: string, indicatorId: string) => number | null;
  getHeritageSitesCount: (entityId: string) => number;
  getBaseTempC: (entityId: string) => number | undefined;
  directThematicMap: Record<string, string>;
}): number | null {
  const {
    normId,
    indicatorId,
    entity,
    getIndicatorValue,
    getHeritageSitesCount,
    getBaseTempC,
    directThematicMap,
  } = params;

  switch (indicatorId) {
    case 'INDEPENDENCE_YEAR':
      return entity?.independenceYear || null;
    case 'UN_MEMBER_DATE':
    case 'UN_MEMBER_YEAR': {
      if (entity?.unMemberDate) {
        const match = entity.unMemberDate.match(/\b(19\d{2}|20\d{2})\b/);
        if (match) return parseInt(match[0], 10);
      }
      return entity?.independenceYear || null;
    }
    case 'LAND_AREA':
      return entity?.landAreaKm2 || null;
    case 'FOREST_COVER': {
      if (entity?.facts?.forestCover) {
        const parsed = parseFloat(entity.facts.forestCover);
        if (!isNaN(parsed)) return parsed;
      }
      return getIndicatorValue(normId, 'AG.LND.FRST.ZS');
    }
    case 'OFFICIAL_LANGUAGES':
      return entity?.languages?.official?.length || 1;
    case 'HERITAGE_SITES':
      return getHeritageSitesCount(normId);
    case 'CREATIVE_EXPORTS':
      return getIndicatorValue(normId, 'ST.INT.ARVL') || getIndicatorValue(normId, 'COMTRADE.INTRA.AFRICA.SHARE');
    case 'CLIMATE_VULNERABILITY': {
      const tempC = getBaseTempC(normId);
      return typeof tempC === 'number' && !isNaN(tempC) ? tempC : null;
    }
    case 'INNOVATION_INDEX':
      return getIndicatorValue(normId, 'EG.ELC.ACCS.ZS');
    case 'CONFLICT_EVENTS':
      return getIndicatorValue(normId, 'MO.IIAG.SCORE') || getIndicatorValue(normId, 'IEP.GPI.SCORE');
    default: {
      const directTarget = directThematicMap[indicatorId];
      return directTarget ? getIndicatorValue(normId, directTarget) : null;
    }
  }
}
