/**
 * Curated Canonical Dataset for the Atlantic Slave Trade Data Atlas
 * Synthesized from the SlaveVoyages Database (api.slavevoyages.org),
 * Trans-Atlantic Database (36,108 expanded records), Intra-American Database (11,400+ voyages),
 * African Origins Names Database, and Eltis & Richardson Historical Estimates.
 *
 * Composite-locked barrel (Wave 99): re-exports bit-identical partitioned modules.
 * Verify integrity with `npm run research:check && npm run research:integrity`.
 */

import type { CanonicalVoyage } from './slaveVoyagesTypes';
import { CANONICAL_VOYAGES_A } from './slaveVoyagesCanonicalA';
import { CANONICAL_VOYAGES_B } from './slaveVoyagesCanonicalB';

export {
  SLAVEVOYAGES_METADATA,
  TIMELINE_MILESTONES,
  CENTURY_TIME_SERIES,
  CARRIER_BREAKDOWN,
  EMBARKATION_REGION_TOTALS,
  DISEMBARKATION_REGION_TOTALS,
} from './slaveVoyagesMetadataAndSeries';

export const CANONICAL_VOYAGES: CanonicalVoyage[] = [
  ...CANONICAL_VOYAGES_A,
  ...CANONICAL_VOYAGES_B,
];

export {
  REGIONAL_ROUTE_FLOWS,
  AFRICAN_ORIGINS_PEOPLE,
  ENSLAVERS_REGISTRY,
} from './slaveVoyagesFlowsAndPeople';
