export type EditorialTranslator = (key: string, fallbackOrParams?: string | Record<string, string | number>) => string;
export type UiTranslator = (key: string, enExact: string) => string;

export const INCOME_LEVEL_KEY: Record<string, string> = {
  'High income': 'country_meta.income_high',
  'Upper middle income': 'country_meta.income_upper_mid',
  'Lower middle income': 'country_meta.income_lower_mid',
  'Low income': 'country_meta.income_low',
};

export const GEO_TYPE_KEY: Record<string, string> = {
  Coastal: 'country_meta.geo_coastal',
  Landlocked: 'country_meta.geo_landlocked',
  Island: 'country_meta.geo_island',
};

export const GOVERNMENT_TYPE_KEY: Record<string, string> = {
  'Absolute Monarchy': 'country_meta.gov_abs_monarchy',
  'Constitutional Monarchy': 'country_meta.gov_const_monarchy',
  'Disputed Territory (AU Member as SADR)': 'country_meta.gov_disputed_sadr',
  'Disputed Territory / Sahrawi Arab Democratic Republic (AU Member)': 'country_meta.gov_disputed_sadr_au',
  'Federal Parliamentary Republic': 'country_meta.gov_fed_parl_rep',
  'Federal Presidential Constitutional Republic': 'country_meta.gov_fed_pres_const_rep',
  'Federal Presidential Republic': 'country_meta.gov_fed_pres_rep',
  'Islamic Presidential Republic': 'country_meta.gov_islamic_pres_rep',
  'Islamic Republic': 'country_meta.gov_islamic_rep',
  'Parliamentary Republic': 'country_meta.gov_parl_rep',
  'Parliamentary Republic (Transitional)': 'country_meta.gov_parl_rep_trans',
  'Parliamentary Republic (Transitional Government of National Unity)': 'country_meta.gov_parl_rep_trans_gnu',
  'Presidential Republic': 'country_meta.gov_pres_rep',
  'Representative Democratic Presidential Republic': 'country_meta.gov_rep_dem_pres_rep',
  Republic: 'country_meta.gov_republic',
  'Semi-presidential Constitutional Republic': 'country_meta.gov_semi_pres_const_rep',
  'Semi-presidential Republic': 'country_meta.gov_semi_pres_rep',
  'Transitional Presidential Republic': 'country_meta.gov_trans_pres_rep',
  'Transitional Republic': 'country_meta.gov_trans_rep',
  'Transitional Sovereign Council': 'country_meta.gov_trans_sov_council',
  'Transitional Sovereignty Council': 'country_meta.gov_trans_sovereignty_council',
  'Unitary Absolute Monarchy (Tinkhundla)': 'country_meta.gov_unitary_abs_monarchy_tinkhundla',
  'Unitary Constitutional Presidential Republic': 'country_meta.gov_unitary_const_pres_rep',
  'Unitary Dominant-party Presidential Republic': 'country_meta.gov_unitary_dom_pres_rep',
  'Unitary One-party Presidential Republic': 'country_meta.gov_unitary_one_pres_rep',
  'Unitary Parliamentary Constitutional Monarchy': 'country_meta.gov_unitary_parl_const_monarchy',
  'Unitary Parliamentary Republic': 'country_meta.gov_unitary_parl_rep',
  'Unitary Parliamentary Republic with an Executive President': 'country_meta.gov_unitary_parl_exec_pres',
  'Unitary Presidential Constitutional Republic': 'country_meta.gov_unitary_pres_const_rep',
  'Unitary Presidential Democratic Republic': 'country_meta.gov_unitary_pres_dem_rep',
  'Unitary Presidential Republic': 'country_meta.gov_unitary_pres_rep',
  'Unitary Semi-presidential Republic': 'country_meta.gov_unitary_semi_pres_rep',
};

export const UN_STATUS_KEY: Record<string, string> = {
  'Full Member State': 'country_meta.un_full_member',
  'UN Founding Member State': 'country_meta.un_founding_member',
  'Newest 193rd UN Member State': 'country_meta.un_newest_193',
  'UN Non-Self-Governing Territory / African Union Member': 'country_meta.un_non_self_gov_au',
  'Member State': 'country_meta.un_member_state',
};

export const REGION_KEY_MAP: Record<string, string> = {
  'Northern Africa': 'nav.northern_africa',
  'Western Africa': 'nav.western_africa',
  'Central Africa': 'nav.central_africa',
  'Eastern Africa': 'nav.eastern_africa',
  'Southern Africa': 'nav.southern_africa',
};

export const MINERAL_CATEGORY_KEY: Record<string, string> = {
  'Battery & EV': 'cm_layer.cat_battery_ev',
  'Battery Mineral': 'cm_layer.cat_battery',
  'Clean Tech Catalyst': 'cm_layer.cat_clean',
  'Industrial Metallurgy': 'cm_layer.cat_ind',
  'Magnet & REE': 'cm_layer.cat_ree',
  'Precious & Strategic': 'cm_layer.cat_precious',
};

export const MINERAL_REFINING_KEY: Record<string, string> = {
  'Raw Ore Export': 'cm_layer.ref_raw',
  'Local Primary Smelting': 'cm_layer.ref_smelt',
  'Downstream Processing Planned': 'cm_layer.ref_plan',
  'Domestic Value Addition': 'cm_layer.ref_dom',
};

export const MINERAL_STRATEGIC_APP_KEY: Record<string, string> = {
  'Capacitors in microelectronics, turbine blades, medical implants': 'cm_layer.min_app_capacitors',
  'Certified ethical supply chains for EV battery cathode materials': 'cm_layer.min_app_ethical_ev',
  'Corrosion-resistant marine alloys, aerospace turbine coatings': 'cm_layer.min_app_marine_alloys',
  'Direct reduced iron (DRI) electric arc furnace green steelmaking': 'cm_layer.min_app_green_steel',
  'Domestic infrastructure construction, regional trade corridors, industrial feedstock': 'cm_layer.min_app_default_corridors',
  'EV battery anode material, thermal dissipation foils': 'cm_layer.min_app_anode_foils',
  'Electrical grid transmission, EV motor windings, renewable cabling': 'cm_layer.min_app_grid_cabling',
  'Electrification cabling, wind turbines, transformer substations': 'cm_layer.min_app_wind_substations',
  'Green hydrogen PEM electrolyzers, fuel cells, catalytic converters': 'cm_layer.min_app_pem_electrolyzers',
  'High-nickel EV battery formulations': 'cm_layer.min_app_high_nickel_ev',
  'High-purity Class 1 nickel briquettes for battery cathode chemistry': 'cm_layer.min_app_class1_nickel',
  'High-purity manganese sulphate monohydrate (HPMSM) for EV cathodes': 'cm_layer.min_app_hpmsm',
  'Hydrogen technology catalysts and emissions abatement': 'cm_layer.min_app_h2_catalysts',
  'Lightweighting electric vehicles, solar PV mounting frames, grid cabling': 'cm_layer.min_app_lightweight_ev',
  'Lithium battery cathode chemistry': 'cm_layer.min_app_li_cathode',
  'Lithium iron phosphate (LFP) and NMC battery chemistries': 'cm_layer.min_app_lfp_nmc',
  'Low-carbon baseload electricity generation via civil nuclear power': 'cm_layer.min_app_civil_nuclear',
  'Micro-alloyed structural steels, superconductor alloys': 'cm_layer.min_app_superconductors',
  'NMC lithium-ion battery cathodes, aerospace superalloys': 'cm_layer.app_cod_co',
  'Next-generation LMFP battery cathodes, high-strength structural steel': 'cm_layer.min_app_lmfp_steel',
  'Permanent magnets for offshore wind turbine generators and EV traction motors': 'cm_layer.min_app_permanent_magnets',
  'Purified phosphoric acid for Lithium Iron Phosphate (LFP) battery cells': 'cm_layer.min_app_phosphoric_lfp',
  'Rechargeable EV batteries and specialized heat-resistant glass-ceramics': 'cm_layer.min_app_rechargeable_ceramics',
  'Spherical graphite for EV battery anodes': 'cm_layer.min_app_spherical_graphite',
  'Stainless steel production, heat-resistant coatings': 'cm_layer.min_app_stainless_coatings',
  'Vanadium redox flow batteries (VRFB) for utility-scale grid storage': 'cm_layer.min_app_vrfb',
};

export const HARMATTAN_INTENSITY_KEY: Record<string, string> = {
  Severe: 'streamline.harmattan_severe',
  Moderate: 'streamline.harmattan_moderate',
  Low: 'streamline.harmattan_low',
};

export const MINERAL_REFINING_AMBITION_KEY: Record<string, string> = {
  COD: 'cm_layer.ambition_COD',
  ZAF: 'cm_layer.ambition_ZAF',
  GIN: 'cm_layer.ambition_GIN',
  ZMB: 'cm_layer.ambition_ZMB',
  ZWE: 'cm_layer.ambition_ZWE',
  GAB: 'cm_layer.ambition_GAB',
  MAR: 'cm_layer.ambition_MAR',
  MOZ: 'cm_layer.ambition_MOZ',
  MDG: 'cm_layer.ambition_MDG',
  NAM: 'cm_layer.ambition_NAM',
};

export const THEMATIC_INTENSITY_KEY: Record<string, string> = {
  critical: 'thematic_card.intensity_critical',
  high: 'thematic_card.intensity_high',
  moderate: 'thematic_card.intensity_moderate',
};

export const THEMATIC_CATEGORY_KEY: Record<string, string> = {
  energy_infra: 'thematic_card.cat_energy_infra',
  environment: 'thematic_card.cat_environment',
  agriculture: 'thematic_card.cat_agriculture',
  demographics: 'thematic_card.cat_demographics',
  economic: 'thematic_card.cat_economic',
};

export const AKP_INFRA_TYPE_KEY: Record<string, string> = {
  hydro: 'thematic_card.infra_type_hydro',
  solar: 'thematic_card.infra_type_solar',
  wind: 'thematic_card.infra_type_wind',
  geothermal: 'thematic_card.infra_type_geothermal',
  dam: 'thematic_card.infra_type_dam',
};

export const AKP_PROT_DESIGNATION_KEY: Record<string, string> = {
  'UNESCO World Heritage': 'thematic_card.desig_unesco',
  'Transfrontier Park': 'thematic_card.desig_transfrontier',
  'National Biosphere': 'thematic_card.desig_nat_biosphere',
  'Protected Wildlife Area': 'thematic_card.desig_prot_wildlife',
};

export const AKP_PROT_CATEGORY_KEY: Record<string, string> = {
  'Biosphere Reserve': 'thematic_card.prot_cat_biosphere',
  'National Park': 'thematic_card.prot_cat_nat_park',
  'Wetland of Global Significance': 'thematic_card.prot_cat_wetland',
  'Rainforest Reserve': 'thematic_card.prot_cat_rainforest',
  'Transboundary Biosphere': 'thematic_card.prot_cat_transboundary',
  'Highland Sanctuary': 'thematic_card.prot_cat_highland',
};

export const UNESCO_CATEGORY_KEY: Record<string, string> = {
  Cultural: 'thematic_card.unesco_cat_cultural',
  Natural: 'thematic_card.unesco_cat_natural',
  Mixed: 'thematic_card.unesco_cat_mixed',
};

export function translateEditorialLookup(
  map: Record<string, string>,
  value: string | undefined,
  ed: EditorialTranslator
): string {
  if (!value) return '';
  const key = map[value];
  return key ? ed(key, value) : value;
}

export function localizeRegion(region: string | undefined, tOr: UiTranslator): string {
  if (!region) return '';
  const key = REGION_KEY_MAP[region];
  return key ? tOr(key, region) : region;
}
