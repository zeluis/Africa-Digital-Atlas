import type {
  ThematicPath,
  ThematicPulseNode,
  ThematicAreaAura,
} from '../../data/akpThematicOverlays';
import type { SubseaCablePath, CableLandingStation } from '../../data/akpTelecomCables';
import type { ConflictBeacon } from '../../data/akpConflictSecurity';
import type { SocialInfrastructureFacility } from '../../data/akpSocialInfrastructure';
import type { HeritageSanctuarySite } from '../../data/akpCulturalReserves';

export type AnyThematicItem =
  | ThematicPulseNode
  | ThematicPath
  | ThematicAreaAura
  | SubseaCablePath
  | CableLandingStation
  | ConflictBeacon
  | SocialInfrastructureFacility
  | HeritageSanctuarySite;

export interface LayerVisibilityState {
  subseaCables: boolean;
  landingStations: boolean;
  conflictBeacons: boolean;
  hospitals: boolean;
  schools: boolean;
  culturalHeritage: boolean;
  naturalSanctuaries: boolean;
  powerCorridors: boolean;
  growthNodes: boolean;
  areaAuras: boolean;
}

export const DEFAULT_LAYER_VISIBILITY: LayerVisibilityState = {
  subseaCables: true,
  landingStations: true,
  conflictBeacons: true,
  hospitals: true,
  schools: true,
  culturalHeritage: true,
  naturalSanctuaries: true,
  powerCorridors: true,
  growthNodes: true,
  areaAuras: true,
};
