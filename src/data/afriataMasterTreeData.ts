/**
 * Afriata Master Tree — Composite-locked barrel (Wave 99).
 * Re-exports bit-identical partitioned modules with zero runtime shape change.
 * Verify integrity with `npm run research:check && npm run research:integrity`.
 */

import type { AfriataCountryConduit } from './afriataMasterTreeTypes';
import { AFRIATA_CONDUITS_A } from './afriataConduitsA';
import { AFRIATA_CONDUITS_B } from './afriataConduitsB';

export type {
  AfriataEthnicNode,
  AfriataCountryConduit,
  CentralClusterNode,
} from './afriataMasterTreeTypes';

export {
  VBW,
  VBH,
  CX,
  CY,
  TAST_COHORTS,
} from './afriataMasterTreeTypes';

// 41 Sovereign Country Conduits mapped to exact radial coordinates on 4427x4427 canvas
export const AFRIATA_COUNTRY_CONDUITS: AfriataCountryConduit[] = [
  ...AFRIATA_CONDUITS_A,
  ...AFRIATA_CONDUITS_B,
];

export { CENTRAL_LOBE_NODES } from './afriataCentralLobeNodes';
