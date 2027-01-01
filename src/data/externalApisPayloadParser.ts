import * as v from 'valibot';

export interface ExtractedLiveObservation {
  entityId: string;
  indicatorId: string;
  period: number;
  value: number;
  unit?: string;
  sourceId: string;
  datasetId?: string;
  notes?: string;
}

const WB_SOURCE_TO_ATLAS_MAP: Record<
  string,
  { indicatorId: string; sourceId: string; scale?: number; unit?: string }
> = {
  'VA.PER.RNK': { indicatorId: 'WGI.VA.PER', sourceId: 'wgi', unit: '%' },
  'SG.LAW.INDX': { indicatorId: 'WB.GEN.WBL', sourceId: 'wb_gender', unit: 'Score (0-100)' },
  'SP.SPL.COV.TOTL': { indicatorId: 'SPID.SSN.COV', sourceId: 'spid', unit: '%' },
  'per_sa_allsa.adq_pop_tot': { indicatorId: 'ASPIRE.ASST.ADEQ', sourceId: 'wb_aspire', unit: '%' },
  'DT.DOD.DECT.CD': { indicatorId: 'WB.IDS.DOD.TOTL', sourceId: 'wb_ids', scale: 1e-9, unit: 'USD Billion' },
  'IQ.CPA.OVRL.XQ': { indicatorId: 'WB.CPIA.OVERALL', sourceId: 'wb_cpia', unit: 'Score (1-6)' },
  'NY.GDP.MKTP.CD': { indicatorId: 'NY.GDP.MKTP.CD', sourceId: 'world_bank', scale: 1e-9, unit: 'USD Billion' },
};

const CONNECTOR_FALLBACK_INDICATOR: Record<
  string,
  { indicatorId: string; sourceId: string; scale?: number; unit?: string }
> = {
  wgi: { indicatorId: 'WGI.VA.PER', sourceId: 'wgi', unit: '%' },
  wb_gender: { indicatorId: 'WB.GEN.WBL', sourceId: 'wb_gender', unit: 'Score (0-100)' },
  spid: { indicatorId: 'SPID.SSN.COV', sourceId: 'spid', unit: '%' },
  wb_aspire: { indicatorId: 'ASPIRE.ASST.ADEQ', sourceId: 'wb_aspire', unit: '%' },
  wb_ids: { indicatorId: 'WB.IDS.DOD.TOTL', sourceId: 'wb_ids', scale: 1e-9, unit: 'USD Billion' },
  wb_cpia: { indicatorId: 'WB.CPIA.OVERALL', sourceId: 'wb_cpia', unit: 'Score (1-6)' },
  cors_worldbank: { indicatorId: 'NY.GDP.MKTP.CD', sourceId: 'world_bank', scale: 1e-9, unit: 'USD Billion' },
};

const FiniteNumberSchema = v.pipe(v.number(), v.finite());

const WbEnvelopeTupleSchema = v.tuple([v.unknown(), v.array(v.unknown())]);
export const WbRowSchema = v.object({
  value: FiniteNumberSchema,
  indicator: v.optional(v.nullable(v.object({ id: v.optional(v.unknown()) }))),
  date: v.optional(v.unknown()),
  countryiso3code: v.optional(v.unknown()),
});

const PipRowSchema = v.object({
  headcount: FiniteNumberSchema,
  reporting_year: v.optional(v.unknown()),
  year: v.optional(v.unknown()),
});

const WhoGhoEnvelopeSchema = v.object({
  value: v.array(v.unknown()),
});
const WhoGhoRowSchema = v.object({
  NumericValue: FiniteNumberSchema,
  TimeDim: v.optional(v.unknown()),
  SpatialDim: v.optional(v.unknown()),
});

const ImfDataMapperEnvelopeSchema = v.object({
  values: v.object({
    NGDP_RPCH: v.record(v.string(), v.record(v.string(), v.unknown())),
  }),
});

const UisRecordsEnvelopeSchema = v.object({
  records: v.array(v.unknown()),
});
const UisRecordRowSchema = v.object({
  value: FiniteNumberSchema,
  year: v.optional(v.unknown()),
  geoUnit: v.optional(v.unknown()),
});

const UisSdmxSeriesSchema = v.object({
  observations: v.record(v.string(), v.unknown()),
});
const UisSdmxTimeValueSchema = v.object({
  id: v.optional(v.unknown()),
  name: v.optional(v.unknown()),
});
const UisSdmxObsDimSchema = v.object({
  id: v.optional(v.string()),
  values: v.optional(v.array(v.unknown())),
});
const UisSdmxEnvelopeSchema = v.object({
  dataSets: v.tupleWithRest(
    [v.object({ series: v.record(v.string(), v.unknown()) })],
    v.unknown()
  ),
  structure: v.optional(
    v.object({
      dimensions: v.optional(
        v.object({
          observation: v.optional(v.array(v.unknown())),
        })
      ),
    })
  ),
});

function parseValidRows<TSchema extends v.BaseSchema<unknown, unknown, v.BaseIssue<unknown>>>(
  schema: TSchema,
  rows: unknown[]
): Array<v.InferOutput<TSchema>> {
  const out: Array<v.InferOutput<TSchema>> = [];
  for (const row of rows) {
    const parsed = v.safeParse(schema, row);
    if (parsed.success) out.push(parsed.output);
  }
  return out;
}

export function extractLiveObservationFromPayload(
  connectorId: string,
  payload: unknown,
  countryIso3: string
): ExtractedLiveObservation | undefined {
  const iso3 = String(countryIso3 || '').trim().toUpperCase();
  if (!iso3 || !payload || typeof payload !== 'object') return undefined;

  // 1. World Bank Open Data v2 envelope: [meta, records[]] (or pre-unwrapped records[] / single row)
  const wbTuple = v.safeParse(WbEnvelopeTupleSchema, payload);
  const wbRows: unknown[] = wbTuple.success
    ? wbTuple.output[1]
    : Array.isArray(payload)
      ? payload
      : [payload];

  for (const rawRow of wbRows) {
    const parsedRow = v.safeParse(WbRowSchema, rawRow);
    if (!parsedRow.success) continue;
    const row = parsedRow.output;
    const sourceCode = String(row.indicator?.id || '');
    const mapping = WB_SOURCE_TO_ATLAS_MAP[sourceCode] || CONNECTOR_FALLBACK_INDICATOR[connectorId];
    if (!mapping) continue;
    const period = parseInt(String(row.date || new Date().getFullYear()), 10) || new Date().getFullYear();
    const scaled = mapping.scale ? Math.round(row.value * mapping.scale * 100) / 100 : Math.round(row.value * 100) / 100;
    const entity = String(row.countryiso3code || iso3).toUpperCase();
    return {
      entityId: entity.length === 3 ? entity : iso3,
      indicatorId: mapping.indicatorId,
      period,
      value: scaled,
      unit: mapping.unit,
      sourceId: mapping.sourceId,
      datasetId: `LIVE_${connectorId.toUpperCase()}_${period}`,
      notes: `Live-verified upstream reading (${sourceCode || connectorId}) synced during current browser session.`,
    };
  }

  // 2. World Bank PIP v1 response: [{ country_code, reporting_year, headcount, ... }]
  if (connectorId === 'wb_pip' && Array.isArray(payload)) {
    for (const rawRow of payload) {
      const parsedRow = v.safeParse(PipRowSchema, rawRow);
      if (!parsedRow.success) continue;
      const row = parsedRow.output;
      const pct = row.headcount <= 1 ? Math.round(row.headcount * 1000) / 10 : Math.round(row.headcount * 10) / 10;
      const period = parseInt(String(row.reporting_year || row.year || 2022), 10) || 2022;
      return {
        entityId: iso3,
        indicatorId: 'WB.PIP.POV215',
        period,
        value: pct,
        unit: '% of population',
        sourceId: 'wb_pip',
        datasetId: `LIVE_WB_PIP_${period}`,
        notes: 'Live-verified World Bank PIP $2.15/day headcount reading synced during current session.',
      };
    }
  }

  // 3. WHO GHO OData response: { value: [{ NumericValue, TimeDim, SpatialDim, IndicatorCode }] }
  if (!Array.isArray(payload)) {
    const ghoEnvelope = v.safeParse(WhoGhoEnvelopeSchema, payload);
    if (ghoEnvelope.success) {
      const ghoRows = parseValidRows(WhoGhoRowSchema, ghoEnvelope.output.value)
        .sort((a, b) => Number(b.TimeDim || 0) - Number(a.TimeDim || 0));
      if (ghoRows.length > 0) {
        const top = ghoRows[0];
        const period = parseInt(String(top.TimeDim || new Date().getFullYear()), 10) || new Date().getFullYear();
        return {
          entityId: String(top.SpatialDim || iso3).toUpperCase().slice(0, 3),
          indicatorId: 'WHO.GHO.UHC.SCI',
          period,
          value: Math.round(top.NumericValue * 10) / 10,
          unit: 'Score (0-100)',
          sourceId: 'who_gho',
          datasetId: `LIVE_WHO_GHO_${period}`,
          notes: 'Live-verified WHO Global Health Observatory reading synced during current session.',
        };
      }
    }
  }

  // 4. IMF DataMapper response: { values: { NGDP_RPCH: { [iso3]: { "2024": 3.5, "2025": 4.1 } } } }
  if (!Array.isArray(payload)) {
    const imfParsed = v.safeParse(ImfDataMapperEnvelopeSchema, payload);
    const yearMap = imfParsed.success ? imfParsed.output.values.NGDP_RPCH[iso3] : undefined;
    if (yearMap) {
      const numericYears = Object.keys(yearMap)
        .map((y) => parseInt(y, 10))
        .filter((y) => {
          const vRaw = yearMap[String(y)];
          return !Number.isNaN(y) && typeof vRaw === 'number' && Number.isFinite(vRaw);
        })
        .sort((a, b) => b - a);
      if (numericYears.length > 0) {
        const latestYr = numericYears[0];
        const val = Number(yearMap[String(latestYr)]);
        return {
          entityId: iso3,
          indicatorId: 'IMF.WEO.NGDP_RPCH_F25',
          period: latestYr,
          value: Math.round(val * 100) / 100,
          unit: '%',
          sourceId: 'imf_weo',
          datasetId: `LIVE_IMF_WEO_${latestYr}`,
          notes: 'Live-verified IMF DataMapper real GDP growth series synced during current session.',
        };
      }
    }
  }

  // 5. UNESCO UIS SDMX 2.1 JSON or UIS API v1 records response
  if (connectorId === 'unesco_uis' && !Array.isArray(payload)) {
    const uisRecordsEnvelope = v.safeParse(UisRecordsEnvelopeSchema, payload);
    if (uisRecordsEnvelope.success) {
      const valid = parseValidRows(UisRecordRowSchema, uisRecordsEnvelope.output.records)
        .sort((a, b) => Number(b.year || 0) - Number(a.year || 0));
      if (valid.length > 0) {
        const top = valid[0];
        const period = parseInt(String(top.year || new Date().getFullYear()), 10) || new Date().getFullYear();
        return {
          entityId: String(top.geoUnit || iso3).toUpperCase().slice(0, 3),
          indicatorId: 'UIS.OOS.RATE.PRIM',
          period,
          value: Math.round(top.value * 10) / 10,
          unit: '%',
          sourceId: 'unesco_uis',
          datasetId: `LIVE_UIS_API_${period}`,
          notes: 'Live-verified UNESCO UIS API reading synced during current session.',
        };
      }
    }

    const sdmxEnvelope = v.safeParse(UisSdmxEnvelopeSchema, payload);
    if (sdmxEnvelope.success) {
      const seriesValues = Object.values(sdmxEnvelope.output.dataSets[0].series);
      const rawObsDims = sdmxEnvelope.output.structure?.dimensions?.observation ?? [];
      const obsDims = parseValidRows(UisSdmxObsDimSchema, rawObsDims);
      const timeDim = obsDims.find((d) => d.id === 'TIME_PERIOD') || obsDims[obsDims.length - 1] || null;
      const timeValues = (timeDim?.values ?? []).map((tv) => {
        const parsedTv = v.safeParse(UisSdmxTimeValueSchema, tv);
        return parsedTv.success ? parsedTv.output : null;
      });
      let bestPeriod = 0;
      let bestValue: number | null = null;
      for (const rawSeries of seriesValues) {
        const parsedSeries = v.safeParse(UisSdmxSeriesSchema, rawSeries);
        if (!parsedSeries.success) continue;
        for (const [idxStr, tuple] of Object.entries(parsedSeries.output.observations)) {
          const val = Array.isArray(tuple) ? tuple[0] : tuple;
          if (typeof val !== 'number' || !Number.isFinite(val)) continue;
          const idx = parseInt(idxStr, 10);
          const timeEntry = timeValues[idx];
          const yrRaw = timeEntry?.id ?? timeEntry?.name ?? new Date().getFullYear();
          const yr = parseInt(String(yrRaw), 10) || 2024;
          if (yr >= bestPeriod) {
            bestPeriod = yr;
            bestValue = val;
          }
        }
      }
      if (bestValue !== null && bestPeriod > 0) {
        return {
          entityId: iso3,
          indicatorId: 'UIS.OOS.RATE.PRIM',
          period: bestPeriod,
          value: Math.round(bestValue * 10) / 10,
          unit: '%',
          sourceId: 'unesco_uis',
          datasetId: `LIVE_UIS_SDMX_${bestPeriod}`,
          notes: 'Live-verified UNESCO UIS SDMX 2.1 observation synced during current session.',
        };
      }
    }
  }

  return undefined;
}
