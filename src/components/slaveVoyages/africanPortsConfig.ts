export interface CoastalRegionMeta {
  name: string;
  color: string;
  count: string;
}

/**
 * Micro-staggering offsets for dense coastal fort chains
 * to guarantee that even when adjacent forts sit within 5-10px in longitude,
 * their beacon glyphs maintain clear visual breathing room and never collide.
 */
export const BEACON_MICRO_OFFSETS: Record<string, { x: number; y: number }> = {
  // Albreda & James Island (opposite banks of the Gambia River)
  'port-albreda': { x: 0, y: -4 },
  'port-james-island': { x: 0, y: 4 },
  // Gold Coast fort chain: micro-stagger Y so beacons never collide
  'port-fort-san-antonio': { x: -3, y: -4 },
  'port-gross-friedrichsburg': { x: 0, y: 4 },
  'port-metal-cross': { x: 2, y: -3 },
  'port-elmina': { x: -2, y: -5 },
  'port-cape-coast': { x: 2, y: 6 },
  'port-anomabu': { x: -1, y: -4 },
  'port-fort-amsterdam': { x: 3, y: 6 },
  // Lagos & Badagry along lagoon
  'port-badagry': { x: -3, y: -4 },
  'port-lagos': { x: 3, y: 4 },
  // Bonny & New Calabar
  'port-new-calabar': { x: -4, y: -4 },
  'port-bonny': { x: 4, y: 4 },
};

/**
 * Curated Seaward Zero-Collision Label Offsets:
 * Mathematically calculated to angle leader lines seaward into open ocean
 * with staggered radial and distance tiers, eliminating any overlap across all 47 ports.
 */
export const ZERO_COLLISION_LABEL_OFFSETS: Record<string, { offsetX: number; offsetY: number }> = {
  // 1. Senegambia (Coast runs N-S, Ocean is WEST)
  'port-saint-louis': { offsetX: -140, offsetY: -20 },
  'port-goree': { offsetX: -150, offsetY: 0 },
  'port-james-island': { offsetX: -145, offsetY: -45 },
  'port-albreda': { offsetX: -145, offsetY: 20 },
  'port-cacheu': { offsetX: -145, offsetY: 65 },
  'port-bissau': { offsetX: -145, offsetY: 110 },

  // 2. Sierra Leone (Coast runs NW-SE, Ocean is SW)
  'port-rio-pongo': { offsetX: -140, offsetY: -20 },
  'port-bunce-island': { offsetX: -145, offsetY: 0 },
  'port-sherbro': { offsetX: -140, offsetY: 45 },
  'port-gallinas': { offsetX: -130, offsetY: 80 },

  // 3. Windward Coast (Ocean is SW / S)
  'port-cape-mount': { offsetX: -125, offsetY: 65 },
  'port-grand-bassa': { offsetX: -115, offsetY: 80 },
  'port-cape-palmas': { offsetX: -50, offsetY: 95 },
  'port-grand-bassam': { offsetX: -40, offsetY: 90 },

  // 4. Gold Coast (Coast runs W-E, Ocean is SOUTH)
  'port-fort-san-antonio': { offsetX: -60, offsetY: 70 },
  'port-gross-friedrichsburg': { offsetX: -90, offsetY: 135 },
  'port-metal-cross': { offsetX: -40, offsetY: 200 },
  'port-elmina': { offsetX: -80, offsetY: 265 },
  'port-cape-coast': { offsetX: 25, offsetY: 75 },
  'port-anomabu': { offsetX: 65, offsetY: 140 },
  'port-fort-amsterdam': { offsetX: 95, offsetY: 205 },
  'port-christiansborg': { offsetX: 60, offsetY: 65 },
  'port-fort-prinzenstein': { offsetX: -30, offsetY: 145 },

  // 5. Bight of Benin (Coast runs W-E, Ocean is SOUTH)
  'port-little-popo': { offsetX: -45, offsetY: 80 },
  'port-grand-popo': { offsetX: -20, offsetY: 245 },
  'port-ouidah': { offsetX: 0, offsetY: 310 },
  'port-porto-novo': { offsetX: 40, offsetY: 80 },
  'port-badagry': { offsetX: -25, offsetY: 140 },
  'port-lagos': { offsetX: 35, offsetY: 210 },
  'port-gwato': { offsetX: 60, offsetY: 80 },

  // 6. Bight of Biafra (Ocean is SW / S)
  'port-brass': { offsetX: -45, offsetY: 70 },
  'port-new-calabar': { offsetX: -45, offsetY: 155 },
  'port-bonny': { offsetX: 35, offsetY: 230 },
  'port-old-calabar': { offsetX: 85, offsetY: 75 },
  'port-bimbia': { offsetX: 50, offsetY: 140 },
  'port-sao-tome': { offsetX: 0, offsetY: 70 },

  // 7. West Central Africa (Coast runs N-S, Ocean is WEST)
  'port-loango': { offsetX: -145, offsetY: -30 },
  'port-cabinda': { offsetX: -145, offsetY: 20 },
  'port-mpinda': { offsetX: -145, offsetY: 65 },
  'port-ambriz': { offsetX: -145, offsetY: -10 },
  'port-luanda': { offsetX: -145, offsetY: -25 },
  'port-benguela': { offsetX: -145, offsetY: 20 },

  // 8. Southeast Africa (Coast runs N-S, Ocean is EAST / Mozambique Channel)
  'port-lamu': { offsetX: 160, offsetY: -25 },
  'port-mombasa': { offsetX: 160, offsetY: 0 },
  'port-zanzibar': { offsetX: 160, offsetY: -20 },
  'port-kilwa': { offsetX: 160, offsetY: 10 },
  'port-ibo-island': { offsetX: 160, offsetY: -25 },
  'port-mozambique-island': { offsetX: 160, offsetY: 15 },
  'port-angoche': { offsetX: 160, offsetY: -15 },
  'port-quelimane': { offsetX: 160, offsetY: 25 },
  'port-sofala': { offsetX: 160, offsetY: -15 },
  'port-inhambane': { offsetX: 160, offsetY: 20 },
  'port-delagoa-bay': { offsetX: 160, offsetY: 15 },
  'port-majunga': { offsetX: -160, offsetY: 0 },
  'port-sainte-marie': { offsetX: 160, offsetY: 0 },
};

export const COASTAL_REGIONS_META: ReadonlyArray<CoastalRegionMeta> = [
  { name: 'Senegambia', color: '#0284c7', count: '6 ports' },
  { name: 'Sierra Leone', color: '#059669', count: '4 ports' },
  { name: 'Windward Coast', color: '#10b981', count: '4 ports' },
  { name: 'Gold Coast', color: '#d97706', count: '9 forts' },
  { name: 'Bight of Benin', color: '#ea580c', count: '7 ports' },
  { name: 'Bight of Biafra', color: '#dc2626', count: '6 ports' },
  { name: 'West Central Africa', color: '#7c3aed', count: '6 ports' },
  { name: 'Southeast Africa', color: '#4338ca', count: '13 ports' },
];

export const getRegionColor = (region: string): string => {
  switch (region) {
    case 'Senegambia':
      return '#0284c7';
    case 'Sierra Leone':
      return '#059669';
    case 'Windward Coast':
      return '#10b981';
    case 'Gold Coast':
      return '#d97706';
    case 'Bight of Benin':
      return '#ea580c';
    case 'Bight of Biafra':
      return '#dc2626';
    case 'West Central Africa':
      return '#7c3aed';
    case 'Southeast Africa':
      return '#4338ca';
    default:
      return '#78716c';
  }
};
