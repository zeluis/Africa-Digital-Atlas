import {
  AtlasEntity,
  IndicatorDefinition,
  Observation,
  HeritageSite,
  SubnationalUnit,
  DataSource,
  MediaLinks,
  QualityFlag,
  AtlasManifest,
  AfricanRegion,
  RegionalBloc,
  AtlasEntityFacts
} from './types';
import {
  ATLAS_MANIFEST,
  DATA_SOURCES,
  INDICATOR_CATALOG,
  getInitialEntities,
  ensureAtlasRawSupplementaryLoaded
} from './atlas-raw-data';
import { generateFullObservations, MEDIA_REGISTRY } from './atlas-observations-seed';
import { ENTITY_BLOCS, EntityBlocId } from './entityBlocs';
import {
  COUNTRY_HEADER_DATA,
  ensureCountryHeaderDataLoaded,
  isCountryHeaderDataLoaded,
  subscribeCountryHeaderData,
} from './countryHeaderData';
import type { 
  ExternalApiConnector,
  LiveApiTestResult
} from './externalApisIngestion';
import { readSessionString, writeSessionString, removeSessionKey } from '../utils/storageCache';
import {
  DIRECT_THEMATIC_INDICATOR_MAP,
  resolveThematicIndicatorAlias,
} from './atlasVirtualIndicators';

export const LIVE_OBSERVATIONS_STORAGE_KEY = 'afriata_live_observations_v1';
export const REGISTERED_API_CONNECTOR_COUNT = 17;

class AtlasDataStore {
  private manifest: AtlasManifest;
  private entities: Map<string, AtlasEntity> = new Map();
  private indicators: Map<string, IndicatorDefinition> = new Map();
  private sources: Map<string, DataSource> = new Map();
  private heritageSites: Map<string, HeritageSite[]> = new Map();
  private subnationalUnits: Map<string, SubnationalUnit[]> = new Map();
  private qualityFlags: Map<string, QualityFlag[]> = new Map();
  private mediaLinks: Map<string, MediaLinks> = new Map();

  // Indexes for fast lookup
  private observationsByEntity: Map<string, Observation[]> = new Map();
  private observationsByIndicator: Map<string, Observation[]> = new Map();
  private observationsByEntityAndIndicator: Map<string, Observation[]> = new Map();

  private isInitialized = false;
  private extendedCatalogLoaded = false;
  private extendedCatalogPromise: Promise<void> | null = null;
  private extendedCatalogListeners = new Set<() => void>();
  private observationListeners = new Set<() => void>();
  private observationRevision = 0;
  private rawEntitiesCache: AtlasEntity[] = [];
  private existingObsKeys: Set<string> = new Set();
  private apiConnectors: ExternalApiConnector[] = [];
  private liveOverrides: Map<string, Observation> = new Map();
  private baselineSnapshots: Map<string, Observation | null> = new Map();
  private baselineObsKeys: Set<string> = new Set();
  private virtualProxyCache: Map<string, IndicatorDefinition> = new Map();
  private sovereignEntitiesCache: AtlasEntity[] | null = null;
  private territoryEntitiesCache: AtlasEntity[] | null = null;

  constructor() {
    this.manifest = ATLAS_MANIFEST;
    this.initialize();
    subscribeCountryHeaderData(() => {
      this.observationRevision += 1;
      this.observationListeners.forEach((fn) => fn());
    });
  }

  private indexObservations(observations: Observation[]) {
    const nextEnt = new Map<string, Observation[]>();
    const nextInd = new Map<string, Observation[]>();
    const nextPair = new Map<string, Observation[]>();

    for (const obs of observations) {
      let byEnt = nextEnt.get(obs.entityId);
      if (!byEnt) {
        const existingEnt = this.observationsByEntity.get(obs.entityId);
        byEnt = existingEnt ? [...existingEnt] : [];
        nextEnt.set(obs.entityId, byEnt);
      }
      byEnt.push(obs);

      let byInd = nextInd.get(obs.indicatorId);
      if (!byInd) {
        const existingInd = this.observationsByIndicator.get(obs.indicatorId);
        byInd = existingInd ? [...existingInd] : [];
        nextInd.set(obs.indicatorId, byInd);
      }
      byInd.push(obs);

      const pairKey = `${obs.entityId}_${obs.indicatorId}`;
      let byPair = nextPair.get(pairKey);
      if (!byPair) {
        const existingPair = this.observationsByEntityAndIndicator.get(pairKey);
        byPair = existingPair ? [...existingPair] : [];
        nextPair.set(pairKey, byPair);
      }
      byPair.push(obs);
    }

    const byPeriodAsc = (a: Observation, b: Observation) => a.period - b.period;
    for (const [k, list] of nextEnt) {
      list.sort(byPeriodAsc);
      this.observationsByEntity.set(k, list);
    }
    for (const [k, list] of nextInd) {
      list.sort(byPeriodAsc);
      this.observationsByIndicator.set(k, list);
    }
    for (const [k, list] of nextPair) {
      list.sort(byPeriodAsc);
      this.observationsByEntityAndIndicator.set(k, list);
    }
  }

  private initialize() {
    if (this.isInitialized) return;

    // Load sources
    for (const src of DATA_SOURCES) {
      this.sources.set(src.id, src);
    }

    // Load indicators
    for (const ind of INDICATOR_CATALOG) {
      this.indicators.set(ind.id, ind);
    }

    // Load entities
    const rawEntities = getInitialEntities();
    this.rawEntitiesCache = rawEntities;
    for (const ent of rawEntities) {
      this.entities.set(ent.id, ent);
    }
    this.sovereignEntitiesCache = null;
    this.territoryEntitiesCache = null;

    // Load media links
    for (const [id, media] of Object.entries(MEDIA_REGISTRY)) {
      this.mediaLinks.set(id, media);
    }

    // Load and index core observations synchronously
    const allObservations = generateFullObservations();
    const existingObsKeys = new Set(allObservations.map(o => `${o.entityId}_${o.indicatorId}_${o.period}`));

    this.existingObsKeys = existingObsKeys;
    this.baselineObsKeys = new Set(existingObsKeys);
    this.indexObservations(allObservations);
    this.hydrateLiveOverridesFromStorage();
    this.isInitialized = true;
  }

  private persistLiveOverridesToStorage(): void {
    const items = Array.from(this.liveOverrides.values());
    if (items.length === 0) {
      removeSessionKey(LIVE_OBSERVATIONS_STORAGE_KEY);
    } else {
      writeSessionString(LIVE_OBSERVATIONS_STORAGE_KEY, JSON.stringify(items));
    }
  }

  private hydrateLiveOverridesFromStorage(): void {
    const raw = readSessionString(LIVE_OBSERVATIONS_STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      for (const item of parsed) {
        if (item && typeof item === 'object') {
          this.applyLiveObservationInternal(item, false);
        }
      }
    } catch {
      // Ignore corrupt session payload
    }
  }

  private applyLiveObservationInternal(
    input: {
      entityId: string;
      indicatorId: string;
      period: number;
      value: number;
      unit?: string;
      sourceId: string;
      datasetId?: string;
      status?: Observation['status'];
      notes?: string;
    },
    persist: boolean
  ): Observation | null {
    const entityId = String(input.entityId || '').trim().toUpperCase();
    const indicatorId = String(input.indicatorId || '').trim();
    if (!entityId || !indicatorId || !this.entities.has(entityId)) return null;
    if (typeof input.value !== 'number' || !Number.isFinite(input.value)) return null;
    if (typeof input.period !== 'number' || !Number.isFinite(input.period)) return null;

    const indDef = this.indicators.get(indicatorId);
    const period = Math.round(input.period);
    const normalized: Observation = {
      entityId,
      indicatorId,
      period,
      value: input.value,
      unit: input.unit || indDef?.unit || '',
      sourceId: input.sourceId || indDef?.preferredSource || 'LIVE_API',
      datasetId: input.datasetId || 'LIVE_API_SESSION',
      status: input.status || 'observed',
      notes: input.notes || 'Synchronized in-session from live institutional API response.',
    };

    const obsKey = `${entityId}_${indicatorId}_${period}`;
    const pairKey = `${entityId}_${indicatorId}`;
    const existingList = this.observationsByEntityAndIndicator.get(pairKey) || [];
    const existingMatch = existingList.find(o => o.period === period) || null;
    if (!this.baselineSnapshots.has(obsKey)) {
      this.baselineSnapshots.set(obsKey, existingMatch ? { ...existingMatch } : null);
    }

    const matchesKey = (o: Observation) =>
      o.entityId === normalized.entityId &&
      o.indicatorId === normalized.indicatorId &&
      o.period === normalized.period;

    const upsertIntoList = (list: Observation[]) => {
      const next = [...list];
      const idx = next.findIndex(matchesKey);
      if (idx >= 0) {
        next[idx] = normalized;
      } else {
        next.push(normalized);
      }
      next.sort((a, b) => a.period - b.period);
      return next;
    };

    this.observationsByEntity.set(entityId, upsertIntoList(this.observationsByEntity.get(entityId) || []));
    this.observationsByIndicator.set(indicatorId, upsertIntoList(this.observationsByIndicator.get(indicatorId) || []));
    this.observationsByEntityAndIndicator.set(pairKey, upsertIntoList(existingList));
    this.existingObsKeys.add(obsKey);
    this.liveOverrides.set(obsKey, normalized);
    if (persist) {
      this.persistLiveOverridesToStorage();
    }
    return normalized;
  }

  public isExtendedCatalogLoaded(): boolean {
    return this.extendedCatalogLoaded;
  }

  public subscribeExtendedCatalog(listener: () => void): () => void {
    this.extendedCatalogListeners.add(listener);
    return () => {
      this.extendedCatalogListeners.delete(listener);
    };
  }

  public getObservationRevision(): number {
    return this.observationRevision;
  }

  public subscribeObservations(listener: () => void): () => void {
    this.observationListeners.add(listener);
    return () => {
      this.observationListeners.delete(listener);
    };
  }

  public getLiveObservationOverrides(): Observation[] {
    return Array.from(this.liveOverrides.values());
  }

  public getLiveObservationDiffs(): Array<{ override: Observation; baseline: Observation | null }> {
    const diffs: Array<{ override: Observation; baseline: Observation | null }> = [];
    for (const [obsKey, override] of this.liveOverrides.entries()) {
      const baseline = this.baselineSnapshots.get(obsKey) ?? null;
      diffs.push({
        override,
        baseline: baseline ? { ...baseline } : null,
      });
    }
    return diffs;
  }

  private reconcileObservationOverride(
    obsKey: string,
    snapshot: Observation | null,
    entityId: string,
    indicatorId: string,
    period: number
  ): void {
    const pairKey = `${entityId}_${indicatorId}`;
    const matchesKey = (o: Observation) =>
      o.entityId === entityId && o.indicatorId === indicatorId && o.period === period;

    const reconcileList = (list: Observation[]) => {
      const next = [...list];
      const idx = next.findIndex(matchesKey);
      if (snapshot) {
        if (idx >= 0) next[idx] = snapshot;
        else next.push(snapshot);
        next.sort((a, b) => a.period - b.period);
      } else if (idx >= 0) {
        next.splice(idx, 1);
      }
      return next;
    };

    this.observationsByEntity.set(entityId, reconcileList(this.observationsByEntity.get(entityId) || []));
    this.observationsByIndicator.set(indicatorId, reconcileList(this.observationsByIndicator.get(indicatorId) || []));
    this.observationsByEntityAndIndicator.set(
      pairKey,
      reconcileList(this.observationsByEntityAndIndicator.get(pairKey) || [])
    );
    if (!snapshot && !this.baselineObsKeys.has(obsKey)) {
      this.existingObsKeys.delete(obsKey);
    }
  }

  public revertLiveObservation(entityId: string, indicatorId: string, period: number): boolean {
    const normEnt = String(entityId || '').trim().toUpperCase();
    const normInd = String(indicatorId || '').trim();
    const normPeriod = Math.round(period);
    const obsKey = `${normEnt}_${normInd}_${normPeriod}`;
    const overrideObs = this.liveOverrides.get(obsKey);
    if (!overrideObs) return false;

    const snapshot = this.baselineSnapshots.get(obsKey) ?? null;
    this.reconcileObservationOverride(obsKey, snapshot, normEnt, normInd, normPeriod);
    this.liveOverrides.delete(obsKey);
    this.baselineSnapshots.delete(obsKey);
    this.persistLiveOverridesToStorage();
    this.observationRevision += 1;
    this.observationListeners.forEach((fn) => fn());
    return true;
  }

  public isLiveObservationOverride(entityId: string, indicatorId: string, period?: number): boolean {
    const normEnt = String(entityId || '').trim().toUpperCase();
    const normInd = String(indicatorId || '').trim();
    if (!normEnt || !normInd) return false;
    if (typeof period === 'number' && Number.isFinite(period)) {
      return this.liveOverrides.has(`${normEnt}_${normInd}_${Math.round(period)}`);
    }
    const prefix = `${normEnt}_${normInd}_`;
    for (const key of this.liveOverrides.keys()) {
      if (key.startsWith(prefix)) return true;
    }
    return false;
  }

  public clearLiveObservationOverrides(): number {
    const count = this.liveOverrides.size;
    if (count === 0) return 0;

    for (const [obsKey, snapshot] of this.baselineSnapshots.entries()) {
      const overrideObs = this.liveOverrides.get(obsKey);
      if (!overrideObs) continue;
      this.reconcileObservationOverride(
        obsKey,
        snapshot,
        overrideObs.entityId,
        overrideObs.indicatorId,
        overrideObs.period
      );
    }

    this.liveOverrides.clear();
    this.baselineSnapshots.clear();
    this.persistLiveOverridesToStorage();
    this.observationRevision += 1;
    this.observationListeners.forEach((fn) => fn());
    return count;
  }

  public upsertLiveObservation(input: {
    entityId: string;
    indicatorId: string;
    period: number;
    value: number;
    unit?: string;
    sourceId: string;
    datasetId?: string;
    status?: Observation['status'];
    notes?: string;
  }): Observation | null {
    const normalized = this.applyLiveObservationInternal(input, true);
    if (!normalized) return null;
    this.observationRevision += 1;
    this.observationListeners.forEach((fn) => fn());
    return normalized;
  }

  public ensureExtendedCatalogLoaded(): Promise<void> {
    if (this.extendedCatalogLoaded) return Promise.resolve();
    if (this.extendedCatalogPromise) return this.extendedCatalogPromise;
    if (typeof window === 'undefined') return Promise.resolve();

    this.extendedCatalogPromise = Promise.all([
      import('./worldBankComprehensiveData'),
      import('./worldBankObservations'),
      loadExternalApis(),
      import('./externalApisObservations'),
      import('./unescoHeritageRegistry'),
      import('./expandedIndicators'),
      ensureAtlasRawSupplementaryLoaded(),
    ])
      .then(async ([wbMod, wbObsMod, extMod, extObsMod, unescoMod, expMod, supplementary]) => {
        await Promise.all([
          wbMod.ensureWorldBankComprehensiveLoaded(),
          extMod.ensureExternalApisLoaded(),
          unescoMod.ensureUnescoHeritageSitesLoaded(),
          expMod.ensureExpandedIndicatorsLoaded()
        ]);

        // Build supplementary lookup by unescoId so curated local descriptions/media enhance canonical records
        const suppByUnescoId = new Map<number, HeritageSite>();
        if (supplementary?.heritageSites) {
          for (const site of supplementary.heritageSites) {
            suppByUnescoId.set(site.unescoId, site);
          }
        }

        // Hydrate heritageSites from the canonical UNESCO African registry (156 properties across 44 nations)
        this.heritageSites.clear();
        const seenUnescoIds = new Set<number>();
        for (const site of unescoMod.INITIAL_UNESCO_HERITAGE_SITES) {
          const entId = site.entityId?.toUpperCase();
          if (!entId || !this.entities.has(entId)) continue;
          const suppSite = suppByUnescoId.get(site.idNumber);
          const normalized: HeritageSite = {
            id: suppSite?.id || `whc-${site.idNumber}`,
            entityId: entId,
            name: suppSite?.name || site.site,
            category: site.category,
            inscribedYear: site.dateInscribed || suppSite?.inscribedYear || 1978,
            criteria: site.criteriaTxt || suppSite?.criteria || '(i)',
            endangered: Boolean(site.danger),
            description:
              site.shortDescription ||
              suppSite?.description ||
              `Official UNESCO ${site.category} property in ${site.states}.`,
            location: site.location || suppSite?.location || site.states,
            unescoId: site.idNumber,
            imageUrl: site.imageUrl || suppSite?.imageUrl,
          };
          const list = this.heritageSites.get(entId) || [];
          list.push(normalized);
          this.heritageSites.set(entId, list);
          seenUnescoIds.add(site.idNumber);
        }

        // Preserve any supplementary sites if UNESCO registry wasn't populated (e.g., partial offline/test fallback)
        if (supplementary?.heritageSites) {
          for (const site of supplementary.heritageSites) {
            if (seenUnescoIds.has(site.unescoId)) continue;
            const entId = site.entityId.toUpperCase();
            const list = this.heritageSites.get(entId) || [];
            list.push(site);
            this.heritageSites.set(entId, list);
            seenUnescoIds.add(site.unescoId);
          }
        }

        const totalHydratedSites = this.getHeritageSites().length;
        if (totalHydratedSites > 0) {
          this.manifest = {
            ...this.manifest,
            totalHeritageSites: totalHydratedSites,
          };
        }

        // Hydrate subnational units, quality flags, and entity facts/summaries (cloning updated entities for memoization)
        if (supplementary) {
          this.subnationalUnits.clear();
          for (const sub of supplementary.subnationalUnits) {
            const list = this.subnationalUnits.get(sub.entityId) || [];
            list.push(sub);
            this.subnationalUnits.set(sub.entityId, list);
          }

          this.qualityFlags.clear();
          for (const qf of supplementary.qualityFlags) {
            const list = this.qualityFlags.get(qf.entityId) || [];
            list.push(qf);
            this.qualityFlags.set(qf.entityId, list);
          }

          let updatedAnyEntity = false;
          for (const [entId, details] of Object.entries(supplementary.entityDetails)) {
            const normEntId = entId.toUpperCase();
            const ent = this.entities.get(normEntId);
            if (ent && details) {
              const cloned: AtlasEntity = {
                ...ent,
                facts: details.facts ? { ...ent.facts, ...details.facts } : ent.facts,
                summary: details.summary || ent.summary,
              };
              this.entities.set(normEntId, cloned);
              updatedAnyEntity = true;
            }
          }
          if (updatedAnyEntity) {
            this.rawEntitiesCache = Array.from(this.entities.values());
            this.sovereignEntitiesCache = null;
            this.territoryEntitiesCache = null;
          }
        }

        for (const ind of expMod.EXPANDED_INDICATORS) {
          this.indicators.set(ind.id, ind);
        }
        for (const src of extMod.EXTERNAL_DATA_SOURCES) {
          this.sources.set(src.id, src);
        }
        for (const ind of extMod.EXTERNAL_INDICATORS_CATALOG) {
          this.indicators.set(ind.id, ind);
        }
        this.virtualProxyCache.clear();
        this.apiConnectors = extMod.EXTERNAL_API_CONNECTORS;

        const expandedObservations: Observation[] = [];
        for (const ent of this.rawEntitiesCache) {
          const expandedVals = expMod.generateExpandedObservations(ent.id);
          const isCuratedPreset = expMod.EXPANDED_PRESET_COUNTRIES.has(ent.id.toUpperCase());
          for (const [indId, val] of Object.entries(expandedVals)) {
            const indDef = this.indicators.get(indId);
            const key = `${ent.id}_${indId}_2024`;
            if (!this.existingObsKeys.has(key)) {
              const isDerived = !isCuratedPreset || Boolean(indDef?.isDerived);
              expandedObservations.push({
                entityId: ent.id,
                indicatorId: indId,
                period: 2024,
                value: val,
                unit: indDef?.unit || '',
                sourceId: indDef?.preferredSource || 'Harmonized',
                datasetId: indDef?.sourceDataset || 'HARMONIZED_2024',
                status: isDerived ? 'derived' : 'observed',
                ...(isDerived
                  ? {
                      notes: !isCuratedPreset
                        ? 'Derived from regional baseline scaling in generateExpandedObservations for non-preset sovereign profiles.'
                        : indDef?.derivedFormula || 'Derived per indicator catalog formula from component series.'
                    }
                  : {})
              });
              this.existingObsKeys.add(key);
            }
          }
        }

        const wbObs = wbObsMod.generateAllWorldBankObservations(this.rawEntitiesCache, this.existingObsKeys);
        const extObs = extObsMod.generateExternalApisObservations(this.rawEntitiesCache, this.existingObsKeys);
        const combined = [...expandedObservations, ...wbObs, ...extObs];
        for (const obs of combined) {
          this.baselineObsKeys.add(`${obs.entityId}_${obs.indicatorId}_${obs.period}`);
        }
        this.indexObservations(combined);
        this.observationRevision += 1;
        this.extendedCatalogLoaded = true;
        this.extendedCatalogListeners.forEach((fn) => fn());
        this.observationListeners.forEach((fn) => fn());
      })
      .catch(() => {
        this.extendedCatalogPromise = null;
      });

    return this.extendedCatalogPromise;
  }

  public getManifest(): AtlasManifest {
    return this.manifest;
  }

  public getEntity(id: string): AtlasEntity | undefined {
    return this.entities.get(id.toUpperCase());
  }

  public getAllEntities(): AtlasEntity[] {
    return Array.from(this.entities.values());
  }

  public getSovereignCountries(): AtlasEntity[] {
    if (!this.sovereignEntitiesCache) {
      this.sovereignEntitiesCache = Array.from(this.entities.values()).filter(e => e.sovereign);
    }
    return this.sovereignEntitiesCache;
  }

  public getTerritories(): AtlasEntity[] {
    if (!this.territoryEntitiesCache) {
      this.territoryEntitiesCache = Array.from(this.entities.values()).filter(e => !e.sovereign);
    }
    return this.territoryEntitiesCache;
  }

  public getEntitiesByRegion(region: AfricanRegion): AtlasEntity[] {
    return Array.from(this.entities.values()).filter(e => e.region === region);
  }

  public getEntitiesByBloc(bloc: RegionalBloc): AtlasEntity[] {
    return Array.from(this.entities.values()).filter(e => e.blocs.includes(bloc));
  }

  public getEntitiesByEntityBloc(blocId: EntityBlocId): AtlasEntity[] {
    const memberIso3s = ENTITY_BLOCS[blocId]?.memberIso3s || [];
    return memberIso3s
      .map(iso => this.entities.get(iso))
      .filter((e): e is AtlasEntity => Boolean(e));
  }

  public getIndicator(id: string): IndicatorDefinition | undefined {
    const direct = this.indicators.get(id);
    if (direct) {
      return direct;
    }

    return resolveThematicIndicatorAlias(
      id,
      (targetId) => this.indicators.get(targetId),
      this.virtualProxyCache
    );
  }

  public getAllIndicators(): IndicatorDefinition[] {
    return Array.from(this.indicators.values());
  }

  public getIndicatorsByDomain(domain: string): IndicatorDefinition[] {
    return Array.from(this.indicators.values()).filter(i => i.domain === domain);
  }

  public getObservations(entityId: string, indicatorId: string): Observation[] {
    const pairKey = `${entityId.toUpperCase()}_${indicatorId}`;
    const obs = this.observationsByEntityAndIndicator.get(pairKey);
    return obs ? obs.slice() : [];
  }

  public getLatestObservation(entityId: string, indicatorId: string): Observation | null {
    const pairKey = `${entityId.toUpperCase()}_${indicatorId}`;
    const obs = this.observationsByEntityAndIndicator.get(pairKey);
    if (!obs || obs.length === 0) return null;
    return obs[obs.length - 1];
  }

  public getIndicatorValue(entityId: string, indicatorId: string): number | null {
    const normId = entityId.toUpperCase();
    const obs = this.getLatestObservation(normId, indicatorId);
    if (obs && obs.value !== null && obs.value !== undefined) {
      return obs.value;
    }

    const entity = this.getEntity(normId);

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
        return this.getIndicatorValue(normId, 'AG.LND.FRST.ZS');
      }
      case 'OFFICIAL_LANGUAGES':
        return entity?.languages?.official?.length || 1;
      case 'HERITAGE_SITES':
        return this.getHeritageSites(normId).length;
      case 'CREATIVE_EXPORTS':
        return this.getIndicatorValue(normId, 'ST.INT.ARVL') || this.getIndicatorValue(normId, 'COMTRADE.INTRA.AFRICA.SHARE');
      case 'CLIMATE_VULNERABILITY': {
        if (!isCountryHeaderDataLoaded()) {
          void ensureCountryHeaderDataLoaded();
        }
        const tempC = COUNTRY_HEADER_DATA[normId]?.climate?.baseTempC;
        return typeof tempC === 'number' && !isNaN(tempC) ? tempC : null;
      }
      case 'INNOVATION_INDEX':
        return this.getIndicatorValue(normId, 'EG.ELC.ACCS.ZS');
      case 'CONFLICT_EVENTS':
        return this.getIndicatorValue(normId, 'MO.IIAG.SCORE') || this.getIndicatorValue(normId, 'IEP.GPI.SCORE');
      default: {
        const directTarget = DIRECT_THEMATIC_INDICATOR_MAP[indicatorId];
        return directTarget ? this.getIndicatorValue(normId, directTarget) : null;
      }
    }
  }

  public getFacts(entityId: string): AtlasEntityFacts {
    const entity = this.getEntity(entityId);
    return entity ? entity.facts : {};
  }

  public getHeritageSites(entityId?: string): HeritageSite[] {
    if (entityId) {
      return this.heritageSites.get(entityId.toUpperCase()) || [];
    }
    const all: HeritageSite[] = [];
    for (const list of this.heritageSites.values()) {
      all.push(...list);
    }
    return all;
  }

  public getSubnationalUnits(entityId: string): SubnationalUnit[] {
    return this.subnationalUnits.get(entityId.toUpperCase()) || [];
  }

  public getQualityFlags(entityId?: string): QualityFlag[] {
    if (entityId) {
      return this.qualityFlags.get(entityId.toUpperCase()) || [];
    }
    const all: QualityFlag[] = [];
    for (const list of this.qualityFlags.values()) {
      all.push(...list);
    }
    return all;
  }

  public getMedia(entityId: string): MediaLinks {
    const id = entityId.toUpperCase();
    const existing = this.mediaLinks.get(id);
    if (existing) return existing;

    const entity = this.getEntity(id);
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
      africanUnionUrl: `https://au.int/en/member_states/${encodeURIComponent(name.toLowerCase())}`
    };
  }

  public getSource(sourceId: string): DataSource | undefined {
    return this.sources.get(sourceId);
  }

  public getAllSources(): DataSource[] {
    return Array.from(this.sources.values());
  }

  public getApiConnectors(): ExternalApiConnector[] {
    return this.apiConnectors;
  }

  public getTotalApiConnectorCount(): number {
    return this.apiConnectors.length || REGISTERED_API_CONNECTOR_COUNT;
  }

  public async testLiveApi(connectorId: string, countryIso3 = 'GHA'): Promise<LiveApiTestResult> {
    const { testLiveApiConnection } = await loadExternalApis();
    return testLiveApiConnection(connectorId, countryIso3);
  }
}

const loadExternalApis = () => import('./externalApisIngestion');

// Singleton global instance
export const atlas = new AtlasDataStore();
export { ensureCountryHeaderDataLoaded } from './countryHeaderData';
export { ensureAtlasRawSupplementaryLoaded };
