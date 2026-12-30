import { Observation, ObservationStatus } from './types';

export type ObservationTuple = [indicatorId: string, value: number, unit: string];
export type ObservationTupleGroup = [sourceId: string, datasetId: string, rows: ObservationTuple[]];

export interface ObservationEmitterOptions {
  entityId: string;
  existingKeys: Set<string>;
  observations: Observation[];
  defaultStatus: ObservationStatus;
  defaultNote?: string;
  derivedNote?: string;
}

/**
 * Creates a deduplicated observation emitter shared by secondary synthetic/derived
 * observation generators so key formatting and notes handling stay consistent.
 */
export function createTupleObservationEmitter({
  entityId,
  existingKeys,
  observations,
  defaultStatus,
  defaultNote,
  derivedNote,
}: ObservationEmitterOptions) {
  const emit = (
    indicatorId: string,
    value: number,
    unit: string,
    sourceId: string,
    datasetId: string,
    period = 2024,
    status: ObservationStatus = defaultStatus,
    notes?: string
  ) => {
    const key = `${entityId}_${indicatorId}_${period}`;
    if (existingKeys.has(key)) return;
    const resolvedNotes = notes ?? defaultNote ?? (status === 'derived' ? derivedNote : undefined);
    observations.push({
      entityId,
      indicatorId,
      period,
      value,
      unit,
      sourceId,
      datasetId,
      status,
      ...(resolvedNotes ? { notes: resolvedNotes } : {}),
    });
    existingKeys.add(key);
  };

  const emitGroups = (groups: ObservationTupleGroup[]) => {
    for (const [sourceId, datasetId, rows] of groups) {
      for (const [indicatorId, value, unit] of rows) {
        emit(indicatorId, value, unit, sourceId, datasetId);
      }
    }
  };

  return { emit, emitGroups };
}
