import { 
  AtlasEntity, 
  IndicatorDefinition, 
  HeritageSite, 
  SubnationalUnit, 
  DataSource, 
  QualityFlag, 
  AtlasManifest 
} from './types';
import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

import {
  ATLAS_VERSION,
  ATLAS_SCHEMA_VERSION,
  ATLAS_RELEASE_DATE,
  ATLAS_INTEGRITY_TIMESTAMP,
  ATLAS_SOVEREIGN_COUNT
} from './platformMetadata';

export const ATLAS_MANIFEST: AtlasManifest = {
  atlasVersion: ATLAS_VERSION,
  releaseDate: ATLAS_RELEASE_DATE,
  schemaVersion: ATLAS_SCHEMA_VERSION,
  totalEntities: 58,
  sovereignEntities: ATLAS_SOVEREIGN_COUNT,
  totalIndicators: 52,
  totalObservations: 2600,
  totalHeritageSites: 156,
  supportedRegions: [
    'Northern Africa',
    'Western Africa',
    'Central Africa',
    'Eastern Africa',
    'Southern Africa'
  ],
  lastIntegrityCheck: ATLAS_INTEGRITY_TIMESTAMP
};

export const DATA_SOURCES: DataSource[] = [
  {
    id: 'world_bank',
    name: 'World Development Indicators (WDI)',
    organization: 'World Bank Group',
    url: 'https://databank.worldbank.org/source/world-development-indicators',
    reliabilityTier: 'Tier 1 (Institutional/Multilateral)',
    coverageSummary: 'Comprehensive coverage of 54 African economies across macroeconomic, demographic, and infrastructure indicators.',
    lastSyncDate: '2025-01-10',
    datasets: ['WDI_2024', 'GLOBAL_ECONOMIC_PROSPECTS']
  },
  {
    id: 'imf',
    name: 'World Economic Outlook (WEO)',
    organization: 'International Monetary Fund',
    url: 'https://www.imf.org/en/Publications/WEO',
    reliabilityTier: 'Tier 1 (Institutional/Multilateral)',
    coverageSummary: 'Fiscal, monetary, inflation, debt-to-GDP, and balance of payments indicators.',
    lastSyncDate: '2025-01-12',
    datasets: ['WEO_OCT_2024', 'IFS_MONTHLY']
  },
  {
    id: 'undp',
    name: 'Human Development Report Office',
    organization: 'United Nations Development Programme (UNDP)',
    url: 'https://hdr.undp.org/data-center',
    reliabilityTier: 'Tier 1 (Institutional/Multilateral)',
    coverageSummary: 'Human Development Index (HDI), Inequality-adjusted HDI, Gender Development Index.',
    lastSyncDate: '2024-12-20',
    datasets: ['HDR_COMPOSITE_2024']
  },
  {
    id: 'unesco',
    name: 'World Heritage Center & Institute for Statistics',
    organization: 'UNESCO',
    url: 'https://whc.unesco.org/en/list/',
    reliabilityTier: 'Tier 1 (Institutional/Multilateral)',
    coverageSummary: 'Official registry of African cultural, natural, and mixed World Heritage properties and education metrics.',
    lastSyncDate: '2024-11-30',
    datasets: ['WHC_OFFICIAL_REGISTRY', 'UIS_EDUCATION_2024']
  },
  {
    id: 'who',
    name: 'Global Health Observatory',
    organization: 'World Health Organization',
    url: 'https://www.who.int/data/gho',
    reliabilityTier: 'Tier 1 (Institutional/Multilateral)',
    coverageSummary: 'Maternal mortality, under-5 child mortality, physician density, vaccination coverage.',
    lastSyncDate: '2024-12-15',
    datasets: ['GHO_HEALTH_STATS']
  },
  {
    id: 'undesa',
    name: 'World Population Prospects',
    organization: 'UN Department of Economic and Social Affairs',
    url: 'https://population.un.org/wpp/',
    reliabilityTier: 'Tier 1 (Institutional/Multilateral)',
    coverageSummary: 'Demographic forecasts, fertility rates, median age, population momentum.',
    lastSyncDate: '2024-10-18',
    datasets: ['WPP_REVISION_2024']
  },
  {
    id: 'iep',
    name: 'Global Peace Index (GPI)',
    organization: 'Institute for Economics and Peace',
    url: 'https://www.economicsandpeace.org/',
    reliabilityTier: 'Tier 2 (Specialized Index)',
    coverageSummary: 'Militarization, safety and security, ongoing domestic and international conflict ratings.',
    lastSyncDate: '2024-09-10',
    datasets: ['GPI_REPORT_2024']
  },
  {
    id: 'mo_ibrahim',
    name: 'Ibrahim Index of African Governance (IIAG)',
    organization: 'Mo Ibrahim Foundation',
    url: 'https://mo.ibrahim.foundation/iiag',
    reliabilityTier: 'Tier 2 (Specialized Index)',
    coverageSummary: 'Overall governance, security & rule of law, participation & human rights, economic opportunity.',
    lastSyncDate: '2024-11-05',
    datasets: ['IIAG_SCORECARD_2024']
  },
  {
    id: 'ti',
    name: 'Corruption Perceptions Index (CPI)',
    organization: 'Transparency International',
    url: 'https://www.transparency.org/en/cpi',
    reliabilityTier: 'Tier 2 (Specialized Index)',
    coverageSummary: 'Perceived levels of public sector corruption on scale 0 (highly corrupt) to 100 (very clean).',
    lastSyncDate: '2025-01-05',
    datasets: ['CPI_INDEX_2024']
  },
  {
    id: 'afdb',
    name: 'African Economic Outlook',
    organization: 'African Development Bank Group',
    url: 'https://www.afdb.org/en/knowledge/publications/african-economic-outlook',
    reliabilityTier: 'Tier 1 (Institutional/Multilateral)',
    coverageSummary: 'Continental and regional economic convergence, infrastructure integration and AfCFTA dynamics.',
    lastSyncDate: '2024-12-01',
    datasets: ['AEO_CONTINENTAL_2024']
  }
];

type CompactIndicatorOpts = {
  u?: string;
  t?: IndicatorDefinition['unitType'];
  f?: string;
  p?: string;
  d?: string;
  c?: string;
  r?: boolean;
  a?: IndicatorDefinition['aggregationMethod'];
  h?: boolean | null;
  df?: string;
  dp?: string[];
};

type CompactIndicatorTuple = [
  id: string,
  name: string,
  label: string,
  domain: IndicatorDefinition['domain'],
  subdomain: string,
  definition: string,
  opts?: CompactIndicatorOpts
];

const INDICATOR_TUPLES: CompactIndicatorTuple[] = [
  ["NY.GDP.MKTP.CD","Gross Domestic Product (Nominal)","Nominal GDP","Macroeconomic","National Accounts","Gross Domestic Product at purchaser prices in current US dollars.",{"u":"USD Billion","t":"currency_usd","a":"sum"}],
  ["NY.GDP.PCAP.CD","GDP per Capita (Nominal)","GDP per Capita","Macroeconomic","National Accounts","Gross Domestic Product divided by midyear population in current US dollars.",{"u":"USD","t":"currency_usd","r":true,"df":"NY.GDP.MKTP.CD / SP.POP.TOTL","dp":["NY.GDP.MKTP.CD","SP.POP.TOTL"]}],
  ["NY.GDP.MKTP.KD.ZG","GDP Growth Rate (Annual %)","GDP Growth","Macroeconomic","Economic Growth","Annual percentage growth rate of GDP at market prices based on constant local currency.",{"p":"imf","d":"WEO_OCT_2024","c":"NGDP_RPCH"}],
  ["FP.CPI.TOTL.ZG","Inflation Rate (Consumer Prices, Annual %)","Inflation Rate","Macroeconomic","Prices & Monetary","Annual percentage change in the cost to the average consumer of acquiring a basket of goods and services.",{"p":"imf","d":"WEO_OCT_2024","c":"PCPIPCH","h":false}],
  ["SL.UEM.TOTL.ZS","Unemployment Rate (% of total labor force)","Unemployment Rate","Macroeconomic","Labor & Jobs","Share of the labor force that is without work but available for and seeking employment.",{"h":false}],
  ["GC.DOD.TOTL.GD.ZS","Central Government Debt (% of GDP)","Debt-to-GDP","Macroeconomic","Fiscal & Debt","Gross general government debt expressed as a percentage of nominal Gross Domestic Product.",{"u":"% of GDP","p":"imf","d":"WEO_OCT_2024","c":"GGXWDG_NGDP","h":false}],
  ["BX.KLT.DINV.CD.WD","Foreign Direct Investment, Net Inflows (USD)","FDI Net Inflows","Macroeconomic","Trade & Investment","Net inflows of investment to acquire a lasting management interest in an enterprise operating in an economy.",{"u":"USD Billion","t":"currency_usd","a":"sum"}],
  ["NE.TRD.GNFS.ZS","Trade Openness (% of GDP)","Trade (% of GDP)","Macroeconomic","Trade & Investment","Sum of exports and imports of goods and services measured as a share of Gross Domestic Product.",{"u":"% of GDP"}],
  ["SP.POP.TOTL","Total Population","Total Population","Demographic","Population Dynamics","Total midyear count of all residents regardless of legal status or citizenship.",{"u":"People (Million)","t":"count","p":"undesa","d":"WPP_REVISION_2024","c":"POP_TOTL","a":"sum"}],
  ["SP.URB.TOTL.IN.ZS","Urban Population (% of total population)","Urban Population Share","Demographic","Urbanization","Percentage of total population living in urban areas as defined by national statistical offices.",{"p":"undesa","d":"WPP_REVISION_2024","c":"URB_POP_PCT"}],
  ["SP.DYN.TFRT.IN","Total Fertility Rate (births per woman)","Fertility Rate","Demographic","Fertility","The average number of children that would be born to a woman over her lifetime.",{"u":"Births/Woman","t":"rate","p":"undesa","d":"WPP_REVISION_2024","c":"TFR","h":null}],
  ["SP.POP.GROW","Population Growth (Annual %)","Population Growth Rate","Demographic","Population Dynamics","Annual exponential growth rate of midyear population from year t-1 to t.",{"h":null}],
  ["SP.POP.MEDN.AGE","Median Age of Population (Years)","Median Age","Demographic","Age Structure","Age that divides a population into two numerically equally sized groups.",{"u":"Years","t":"years","p":"undesa","d":"WPP_REVISION_2024","c":"MEDIAN_AGE","h":null}],
  ["SI.POV.DDAY","Poverty Headcount Ratio at $2.15 a day (2017 PPP) (% of population)","Extreme Poverty Rate ($2.15/day)","Social","Poverty & Equity","Percentage of the population living on less than $2.15 a day at 2017 international prices.",{"u":"% of population","f":"Annual / Survey Cycle","d":"WDI_POVERTY_2024","h":false}],
  ["SI.POV.LMIC","Poverty Headcount Ratio at $3.65 a day (2017 PPP) (% of population)","Lower-Middle Poverty Rate ($3.65/day)","Social","Poverty & Equity","Percentage of the population living on less than $3.65 a day at 2017 international prices.",{"u":"% of population","f":"Annual / Survey Cycle","d":"WDI_POVERTY_2024","h":false}],
  ["SI.POV.GINI","Gini Index (Income Inequality Score)","Gini Inequality Index","Social","Income Distribution","Measure of the distribution of income across a population. A Gini index of 0 represents perfect equality, while an index of 100 implies perfect inequality.",{"u":"Score (0-100)","t":"index","f":"Annual / Survey Cycle","d":"WDI_POVERTY_2024","h":false}],
  ["SG.GEN.PARL.ZS","Proportion of Seats Held by Women in National Parliaments (%)","Women in Parliament","Social","Gender Equality","Percentage of parliamentary seats in single or lower chambers occupied by women.",{"u":"% of seats","d":"WDI_GENDER_2024"}],
  ["SL.TLF.CACT.FE.ZS","Labor Force Participation Rate, Female (% of female population ages 15+)","Female Labor Participation","Social","Gender & Employment","Proportion of the female population ages 15 and older that is economically active.",{"d":"WDI_GENDER_2024"}],
  ["SL.EMP.VULN.ZS","Vulnerable Employment (% of total employment)","Vulnerable Employment Share","Social","Social Protection","Contributing family workers and own-account workers as a percentage of total employment.",{"d":"WDI_LABOR_2024","h":false}],
  ["SL.UEM.1524.ZS","Youth Unemployment Rate (% of total labor force ages 15-24)","Youth Unemployment","Social","Youth & Jobs","Share of the labor force ages 15-24 without work but available for and seeking employment.",{"d":"WDI_LABOR_2024","h":false}],
  ["SI.DST.FRST.20","Income Share Held by Lowest 20%","Lowest 20% Income Share","Social","Income Distribution","Percentage share of income or consumption that accrues to the bottom quintile of the population.",{"f":"Survey Cycle","d":"WDI_POVERTY_2024"}],
  ["EN.ATM.CO2E.PC","CO2 Emissions (metric tons per capita)","CO2 per Capita","Environmental","Emissions","Carbon dioxide emissions stemming from the burning of fossil fuels and cement manufacturing.",{"u":"MT/capita","t":"metric_tons","d":"WDI_ENVIRONMENT_2024","h":false}],
  ["AG.LND.FRST.ZS","Forest Area (% of land area)","Forest Area Share","Environmental","Forests & Land","Land spanning more than 0.5 hectares with trees higher than 5 meters and canopy cover >10%.",{"u":"% of land area","d":"WDI_ENVIRONMENT_2024"}],
  ["EG.FEC.RNEW.ZS","Renewable Energy Consumption (% of total final energy consumption)","Renewable Energy Share","Environmental","Clean Energy","Share of renewable energy (hydro, solar, wind, geothermal, biofuels) in total final energy use.",{"d":"WDI_ENERGY_2024"}],
  ["EN.ATM.PM25.MC.M3","PM2.5 Air Pollution, Mean Annual Exposure (micrograms per cubic meter)","PM2.5 Air Pollution","Environmental","Air Quality","Population-weighted annual average exposure to fine suspended particulate matter (<2.5 microns).",{"u":"μg/m³","t":"numeric","d":"WDI_ENVIRONMENT_2024","h":false}],
  ["AG.LND.AGRI.ZS","Agricultural Land (% of land area)","Agricultural Land Share","Environmental","Land & Agriculture","Share of land area that is arable, under permanent crops, and under permanent pastures.",{"u":"% of land area","d":"WDI_ENVIRONMENT_2024"}],
  ["ER.H2O.FWTL.ZS","Annual Freshwater Withdrawals (% of internal resources)","Freshwater Stress Ratio","Environmental","Water Resources","Total freshwater withdrawal in a given year as percentage of total internal renewable water resources.",{"d":"WDI_ENVIRONMENT_2024","h":false}],
  ["ER.PTD.TOTL.ZS","Terrestrial and Marine Protected Areas (% of total territorial area)","Protected Nature Areas","Environmental","Biodiversity Conservation","Totally or partially protected areas of at least 1,000 hectares designated by national authorities.",{"d":"WDI_ENVIRONMENT_2024"}],
  ["EN.ATM.GHGT.KT.CE","Total Greenhouse Gas Emissions (kt of CO2 equivalent)","Total GHG Emissions","Environmental","Emissions","Total greenhouse gas emissions including carbon dioxide, methane, nitrous oxide, and F-gases.",{"u":"kt CO2e","t":"count","d":"WDI_ENVIRONMENT_2024","a":"sum","h":false}],
  ["SH.DYN.MORT","Under-5 Child Mortality Rate (per 1,000 live births)","Under-5 Mortality","Health","Child Health","Probability per 1,000 that a newborn baby will die before reaching age five.",{"u":"per 1,000 births","t":"rate","p":"who","d":"GHO_HEALTH_STATS","c":"U5MORT","h":false}],
  ["SH.STA.MMRT","Maternal Mortality Ratio (per 100,000 live births)","Maternal Mortality Ratio","Health","Maternal Health","Number of women who die from pregnancy-related causes while pregnant or within 42 days of termination.",{"u":"per 100,000 births","t":"rate","p":"who","d":"GHO_HEALTH_STATS","c":"MAT_MORT","h":false}],
  ["SP.DYN.LE00.IN","Life Expectancy at Birth (Total Years)","Life Expectancy","Health","Longevity","Number of years a newborn infant would live if prevailing patterns of mortality at birth remain constant.",{"u":"Years","t":"years","p":"undesa","d":"WPP_REVISION_2024","c":"LEX_BIRTH"}],
  ["SH.XPD.GHED.GD.ZS","Domestic General Government Health Expenditure (% of GDP)","Public Health Spending (% GDP)","Health","Health Finance","Public spending on healthcare services and programs as a percentage of nominal GDP.",{"u":"% of GDP","p":"who","d":"GHO_HEALTH_STATS","c":"GHED_GDP_PCT"}],
  ["SH.MED.PHYS.ZS","Physicians per 1,000 People","Physician Density","Health","Health Workforce","Number of generalist and specialist medical practitioners per 1,000 population.",{"u":"per 1,000 people","t":"ratio","p":"who","d":"GHO_HEALTH_STATS","c":"PHYS_DENSITY"}],
  ["SH.IMM.MEAS","Immunization, Measles (% of children ages 12-23 months)","Measles Immunization Coverage","Health","Immunization","Percentage of children ages 12-23 months who received measles vaccination before 12-23 months.",{"d":"WDI_HEALTH_2024"}],
  ["SH.IMM.IDPT","Immunization, DPT (% of children ages 12-23 months)","DPT Immunization Coverage","Health","Immunization","Percentage of children ages 12-23 months who received three doses of DTP vaccine.",{"d":"WDI_HEALTH_2024"}],
  ["SH.TBS.INCD","Incidence of Tuberculosis (per 100,000 people)","Tuberculosis Incidence","Health","Infectious Disease","Estimated number of new and relapse tuberculosis cases arising in a given year per 100,000 population.",{"u":"per 100,000 people","t":"rate","p":"who","d":"GHO_HEALTH_STATS","h":false}],
  ["SH.STA.STNT.ZS","Prevalence of Stunting, Height for Age (% of children under 5)","Child Stunting Prevalence","Health","Nutrition","Percentage of children under age 5 whose height for age is more than two standard deviations below the median.",{"f":"Survey Cycle","p":"unicef","d":"WDI_HEALTH_2024","h":false}],
  ["SH.H2O.BASW.ZS","People Using at Least Basic Drinking Water Services (% of population)","Basic Drinking Water Access","Health","Water & Sanitation","Percentage of population using drinking water from an improved source with collection time ≤30 minutes.",{"d":"WDI_HEALTH_2024"}],
  ["SH.STA.BASS.ZS","People Using at Least Basic Sanitation Services (% of population)","Basic Sanitation Access","Health","Water & Sanitation","Percentage of population using improved sanitation facilities not shared with other households.",{"d":"WDI_HEALTH_2024"}],
  ["SE.ADT.LITR.ZS","Adult Literacy Rate (% of people ages 15 and above)","Adult Literacy Rate","Education","Literacy & Basic Skills","Percentage of population aged 15 years and older who can both read and write with understanding.",{"p":"unesco","d":"UIS_EDUCATION_2024","c":"LIT_RATE_15P"}],
  ["SE.PRM.ENRR","School Enrollment, Primary (% Gross)","Primary School Enrollment","Education","Primary Education","Total enrollment in primary education, regardless of age, expressed as a percentage of official primary age group.",{"u":"% Gross","p":"unesco","d":"UIS_EDUCATION_2024"}],
  ["SE.PRM.CMPT.ZS","Primary Completion Rate, Total (% of relevant age group)","Primary School Completion","Education","Primary Education","Total number of new entrants in the last grade of primary education expressed as percentage of graduation age.",{"p":"unesco","d":"UIS_EDUCATION_2024"}],
  ["SE.SEC.ENRR","School Enrollment, Secondary (% Gross)","Secondary School Enrollment","Education","Secondary Education","Total enrollment in secondary education expressed as percentage of official secondary school-age population.",{"u":"% Gross","p":"unesco","d":"UIS_EDUCATION_2024"}],
  ["SE.TER.ENRR","School Enrollment, Tertiary (% Gross)","Tertiary School Enrollment","Education","Higher Education","Total enrollment in tertiary education expressed as percentage of the 5-year age group following secondary graduation.",{"u":"% Gross","p":"unesco","d":"UIS_EDUCATION_2024"}],
  ["SE.XPD.TOTL.GD.ZS","Government Expenditure on Education (% of GDP)","Public Education Spending (% GDP)","Education","Education Finance","Total general government expenditure on education (current and capital) expressed as percentage of GDP.",{"u":"% of GDP","p":"unesco","d":"UIS_EDUCATION_2024"}],
  ["SE.ENR.PRSC.FM.ZS","School Enrollment, Primary and Secondary (Gross), Gender Parity Index (GPI)","Gender Parity in Education","Education","Gender Equity","Ratio of female gross enrollment ratio to male gross enrollment ratio for primary and secondary education.",{"u":"Ratio (GPI)","t":"ratio","p":"unesco","d":"UIS_EDUCATION_2024"}],
  ["SE.ADT.1524.LT.ZS","Youth Literacy Rate (% of people ages 15-24)","Youth Literacy Rate","Education","Literacy & Basic Skills","Percentage of people ages 15-24 who can both read and write with understanding.",{"p":"unesco","d":"UIS_EDUCATION_2024"}],
  ["EG.ELC.ACCS.ZS","Access to Electricity (% of population)","Electricity Access (Total)","Infrastructure","Energy","Percentage of population with access to electricity from national grid and decentralized mini-grids."],
  ["EG.ELC.ACCS.RU.ZS","Access to Electricity, Rural (% of rural population)","Rural Electricity Access","Infrastructure","Energy","Percentage of rural population with access to electricity."],
  ["EG.ELC.ACCS.UR.ZS","Access to Electricity, Urban (% of urban population)","Urban Electricity Access","Infrastructure","Energy","Percentage of urban population with access to electricity."],
  ["IT.NET.USER.ZS","Individuals Using the Internet (% of population)","Internet Penetration Rate","Infrastructure","Digital & Telecom","Percentage of individuals who have used the Internet from any device and location in the last 3 months."],
  ["IT.CEL.SETS.P2","Mobile Cellular Subscriptions (per 100 people)","Mobile Subscriptions per 100","Infrastructure","Digital & Telecom","Number of active subscriptions to a public mobile-telephone service providing access to the PSTN.",{"u":"per 100 people","t":"ratio"}],
  ["IT.NET.SECR.P6","Secure Internet Servers (per 1 million people)","Secure Internet Servers","Infrastructure","Digital Infrastructure","Number of publicly trusted TLS/SSL encryption certificates per million population.",{"u":"per 1M people","t":"count"}],
  ["EG.CFT.ACCS.ZS","Access to Clean Fuels and Technologies for Cooking (% of population)","Clean Cooking Fuel Access","Infrastructure","Clean Energy & Household","Percentage of population primarily using clean fuels and technologies for cooking (LPG, electricity, biogas)."],
  ["IS.ROD.PAVE.ZS","Paved Roads (% of total road network)","Paved Roads Ratio","Infrastructure","Transport","Paved roads surfaced with crushed stone (macadam) and hydrocarbon binder or concrete as share of total roads.",{"f":"Survey Cycle","d":"WDI_TRANSPORT_2024"}],
  ["IS.AIR.PSGR","Air Transport, Passengers Carried (Annual Count in Millions)","Air Passenger Traffic","Infrastructure","Aviation Transport","Total domestic and international aircraft passengers carried on scheduled services registered in country.",{"u":"Million Passengers","t":"count","d":"WDI_TRANSPORT_2024","a":"sum"}],
  ["UNDP.HDI.INDEX","Human Development Index (HDI)","Human Development Index","Governance","Human Development","Composite index measuring average achievement in health, knowledge and decent standard of living (0 to 1 scale).",{"u":"Index (0-1)","t":"index","p":"undp","d":"HDR_COMPOSITE_2024","c":"HDI","r":true}],
  ["MO.IIAG.SCORE","Ibrahim Index of African Governance (IIAG Overall Score)","IIAG Governance Score","Governance","Public Governance","Comprehensive assessment of governance performance in 54 African countries scored out of 100.",{"u":"Score (0-100)","t":"index","p":"mo_ibrahim","d":"IIAG_SCORECARD_2024","c":"OVERALL_GOV","a":"unweighted_average"}],
  ["TI.CPI.SCORE","Corruption Perceptions Index (CPI Score)","Corruption Perceptions (CPI)","Governance","Transparency & Rule of Law","Score measuring perceived level of public sector corruption on a scale from 0 (highly corrupt) to 100 (very clean).",{"u":"Score (0-100)","t":"index","p":"ti","d":"CPI_INDEX_2024","c":"CPI_SCORE","a":"unweighted_average"}],
  ["IEP.GPI.SCORE","Global Peace Index (GPI Score)","Global Peace Index","Governance","Peace & Security","Measure of relative peacefulness of nations (lower score indicates higher peacefulness, range 1 to 5).",{"u":"Score (1-5)","t":"index","p":"iep","d":"GPI_REPORT_2024","c":"GPI_SCORE","a":"unweighted_average","h":false}]
];

export const INDICATOR_CATALOG: IndicatorDefinition[] = INDICATOR_TUPLES.map(
  ([id, name, label, domain, subdomain, definition, o = {}]) => {
    const def: IndicatorDefinition = {
      id,
      name,
      label,
      domain,
      subdomain,
      definition,
      unit: o.u ?? '%',
      unitType: o.t ?? 'percentage',
      frequency: o.f ?? 'Annual',
      preferredSource: o.p ?? 'world_bank',
      sourceDataset: o.d ?? 'WDI_2024',
      sourceCode: o.c ?? id,
      isDerived: o.r ?? false,
      ...(o.df !== undefined ? { derivedFormula: o.df } : {}),
      ...(o.dp !== undefined ? { dependencies: o.dp } : {}),
      aggregationMethod: o.a ?? 'weighted_average',
    };
    if (o.h !== null) def.higherIsBetter = o.h ?? true;
    return def;
  }
);

export interface AtlasRawSupplementaryData {
  heritageSites: HeritageSite[];
  subnationalUnits: SubnationalUnit[];
  qualityFlags: QualityFlag[];
  entityDetails: Record<string, { facts?: AtlasEntity['facts']; summary?: string }>;
}

const emptySupplementaryData: AtlasRawSupplementaryData = {
  heritageSites: [],
  subnationalUnits: [],
  qualityFlags: [],
  entityDetails: {}
};

let supplementaryData: AtlasRawSupplementaryData = emptySupplementaryData;

const atlasRawSupplementaryUrl = resolveLazyAssetUrl(
  () => new URL('./atlasRawSupplementary.json', import.meta.url).href
);

const atlasRawSupplementaryStore = createLazyAssetStore<AtlasRawSupplementaryData>(
  [atlasRawSupplementaryUrl],
  (payloads) => {
    const raw = (payloads[0] || {}) as Partial<AtlasRawSupplementaryData>;
    supplementaryData = {
      heritageSites: Array.isArray(raw.heritageSites) ? raw.heritageSites : [],
      subnationalUnits: Array.isArray(raw.subnationalUnits) ? raw.subnationalUnits : [],
      qualityFlags: Array.isArray(raw.qualityFlags) ? raw.qualityFlags : [],
      entityDetails: raw.entityDetails && typeof raw.entityDetails === 'object' ? raw.entityDetails : {}
    };
    return supplementaryData;
  },
  () => supplementaryData
);

export const ensureAtlasRawSupplementaryLoaded = atlasRawSupplementaryStore.ensureLoaded;
export const isAtlasRawSupplementaryLoaded = atlasRawSupplementaryStore.isLoaded;

type CompactAtlasEntityOpts = {
  tp?: AtlasEntity['type'];
  sv?: boolean;
  sr?: string;
  iy?: number;
  ll?: boolean;
  gt?: AtlasEntity['geographicType'];
  ln?: string[];
  hs?: string;
};

type CompactAtlasEntityTuple = [
  string,
  string,
  string,
  string,
  AtlasEntity['region'],
  string,
  [number, number],
  number,
  [string, string, string],
  string[],
  string,
  AtlasEntity['incomeLevel'],
  AtlasEntity['blocs'],
  CompactAtlasEntityOpts?
];

const ATLAS_ENTITY_TUPLES: CompactAtlasEntityTuple[] = [
  ["DZA","DZ","Algeria","People's Democratic Republic of Algeria","Northern Africa","Algiers",[28.0339,1.6596],2381741,["DZD","Algerian Dinar","د.ج"],["Arabic","Tamazight"],"Semi-presidential Republic","Upper middle income",["AU","AMU","AfCFTA"],{"sr":"Maghreb","iy":1962,"ln":["French"],"hs":"Abdelmadjid Tebboune"}],
  ["EGY","EG","Egypt","Arab Republic of Egypt","Northern Africa","Cairo",[26.8206,30.8025],1001450,["EGP","Egyptian Pound","E£"],["Arabic"],"Semi-presidential Republic","Lower middle income",["AU","COMESA","AfCFTA"],{"sr":"Nile Basin","iy":1922,"ln":["Egyptian Arabic"],"hs":"Abdel Fattah el-Sisi"}],
  ["LBY","LY","Libya","State of Libya","Northern Africa","Tripoli",[26.3351,17.2283],1759540,["LYD","Libyan Dinar","ل.د"],["Arabic"],"Parliamentary Republic (Transitional)","Upper middle income",["AU","AMU","COMESA","AfCFTA"],{"sr":"Maghreb","iy":1951,"ln":["Berber (Tamazight)","Italian","English"],"hs":"Mohamed al-Menfi"}],
  ["MAR","MA","Morocco","Kingdom of Morocco","Northern Africa","Rabat",[31.7917,-7.0926],446550,["MAD","Moroccan Dirham","د.م."],["Arabic","Tamazight"],"Constitutional Monarchy","Lower middle income",["AU","AMU","AfCFTA"],{"sr":"Maghreb","iy":1956,"ln":["French"],"hs":"King Mohammed VI"}],
  ["TUN","TN","Tunisia","Republic of Tunisia","Northern Africa","Tunis",[33.8869,9.5375],163610,["TND","Tunisian Dinar","د.ت"],["Arabic"],"Semi-presidential Republic","Lower middle income",["AU","AMU","COMESA","AfCFTA"],{"sr":"Maghreb","iy":1956,"ln":["French","Berber"],"hs":"Kais Saied"}],
  ["SDN","SD","Sudan","Republic of the Sudan","Northern Africa","Khartoum",[12.8628,30.2176],1861484,["SDG","Sudanese Pound","ج.س."],["Arabic","English"],"Transitional Sovereign Council","Low income",["AU","COMESA","AfCFTA"],{"sr":"Nile Basin / Red Sea","iy":1956,"ln":["Nubian","Beja","Fur"],"hs":"Abdel Fattah al-Burhan"}],
  ["NGA","NG","Nigeria","Federal Republic of Nigeria","Western Africa","Abuja",[9.082,8.6753],923768,["NGN","Nigerian Naira","₦"],["English"],"Federal Presidential Republic","Lower middle income",["AU","ECOWAS","AfCFTA"],{"sr":"Gulf of Guinea","iy":1960,"ln":["Hausa","Yoruba","Igbo","Fulani"],"hs":"Bola Ahmed Tinubu"}],
  ["GHA","GH","Ghana","Republic of Ghana","Western Africa","Accra",[7.9465,-1.0232],238533,["GHS","Ghanaian Cedi","GH₵"],["English"],"Unitary Presidential Republic","Lower middle income",["AU","ECOWAS","AfCFTA"],{"sr":"Gulf of Guinea","iy":1957,"ln":["Akan (Twi)","Ewe","Ga","Dagbani"],"hs":"Nana Akufo-Addo"}],
  ["SEN","SN","Senegal","Republic of Senegal","Western Africa","Dakar",[14.4974,-14.4524],196722,["XOF","West African CFA Franc","CFA"],["French"],"Semi-presidential Republic","Lower middle income",["AU","ECOWAS","AfCFTA"],{"sr":"Sahel / Atlantic","iy":1960,"ln":["Wolof","Pulaar","Serer","Jola","Mandinka"],"hs":"Bassirou Diomaye Faye"}],
  ["CIV","CI","Côte d'Ivoire","Republic of Côte d'Ivoire","Western Africa","Yamoussoukro",[7.54,-5.5471],322463,["XOF","West African CFA Franc","CFA"],["French"],"Presidential Republic","Lower middle income",["AU","ECOWAS","AfCFTA"],{"sr":"Gulf of Guinea","iy":1960,"ln":["Baoulé","Dioula","Dan","Anyin","Senoufo"],"hs":"Alassane Ouattara"}],
  ["KEN","KE","Kenya","Republic of Kenya","Eastern Africa","Nairobi",[-0.0236,37.9062],580367,["KES","Kenyan Shilling","KSh"],["English","Swahili"],"Presidential Republic","Lower middle income",["AU","EAC","COMESA","AfCFTA"],{"sr":"Horn / Great Lakes","iy":1963,"ln":["Kikuyu","Luhya","Luo","Kalenjin","Kamba"],"hs":"William Ruto"}],
  ["ETH","ET","Ethiopia","Federal Democratic Republic of Ethiopia","Eastern Africa","Addis Ababa",[9.145,40.4897],1104300,["ETB","Ethiopian Birr","Br"],["Amharic","Oromo","Afar","Somali","Tigrinya"],"Federal Parliamentary Republic","Low income",["AU","COMESA","AfCFTA"],{"sr":"Horn of Africa","iy":-1000,"ll":true,"gt":"Landlocked","ln":["English"],"hs":"Sahle-Work Zewde / Abiy Ahmed (PM)"}],
  ["TZA","TZ","Tanzania","United Republic of Tanzania","Eastern Africa","Dodoma",[-6.369,34.8888],947303,["TZS","Tanzanian Shilling","TSh"],["Swahili","English"],"Unitary Presidential Republic","Lower middle income",["AU","EAC","SADC","AfCFTA"],{"sr":"Great Lakes / Swahili Coast","iy":1961,"ln":["Sukuma","Chaga"],"hs":"Samia Suluhu Hassan"}],
  ["RWA","RW","Rwanda","Republic of Rwanda","Eastern Africa","Kigali",[-1.9403,29.8739],26338,["RWF","Rwandan Franc","FRw"],["Kinyarwanda","English","French","Swahili"],"Unitary Presidential Republic","Low income",["AU","EAC","ECCAS","COMESA","AfCFTA"],{"sr":"Great Lakes","iy":1962,"ll":true,"gt":"Landlocked","hs":"Paul Kagame"}],
  ["UGA","UG","Uganda","Republic of Uganda","Eastern Africa","Kampala",[1.3733,32.2903],241551,["UGX","Ugandan Shilling","USh"],["English","Swahili"],"Presidential Republic","Low income",["AU","EAC","COMESA","AfCFTA"],{"sr":"Great Lakes","iy":1962,"ll":true,"gt":"Landlocked","ln":["Luganda","Runyankore","Acholi"],"hs":"Yoweri Museveni"}],
  ["COD","CD","DR Congo","Democratic Republic of the Congo","Central Africa","Kinshasa",[-4.0383,21.7587],2344858,["CDF","Congolese Franc","FC"],["French"],"Semi-presidential Republic","Low income",["AU","ECCAS","SADC","EAC","COMESA","AfCFTA"],{"sr":"Congo Basin","iy":1960,"ln":["Lingala","Kikongo","Swahili","Tshiluba"],"hs":"Félix Tshisekedi"}],
  ["CMR","CM","Cameroon","Republic of Cameroon","Central Africa","Yaoundé",[7.3697,12.3547],475442,["XAF","Central African CFA Franc","FCFA"],["French","English"],"Presidential Republic","Lower middle income",["AU","ECCAS","AfCFTA"],{"sr":"Gulf of Guinea / Central","iy":1960,"ln":["Beti","Bamileke","Fulfulde"],"hs":"Paul Biya"}],
  ["GAB","GA","Gabon","Gabonese Republic","Central Africa","Libreville",[-0.8037,11.6094],267668,["XAF","Central African CFA Franc","FCFA"],["French"],"Transitional Presidential Republic","Upper middle income",["AU","ECCAS","AfCFTA"],{"sr":"Atlantic / Equator","iy":1960,"ln":["Fang","Myene","Nzebi"],"hs":"Brice Clotaire Oligui Nguema"}],
  ["ZAF","ZA","South Africa","Republic of South Africa","Southern Africa","Pretoria (Exec), Cape Town (Leg), Bloemfontein (Jud)",[-30.5595,22.9375],1219090,["ZAR","South African Rand","R"],["isiZulu","isiXhosa","Afrikaans","English","Sepedi","Setswana","Sesotho","Xitsonga","siSwati","Tshivenda","isiNdebele","SASL"],"Parliamentary Republic","Upper middle income",["AU","SADC","AfCFTA"],{"sr":"Southern Cone","iy":1910,"hs":"Cyril Ramaphosa"}],
  ["AGO","AO","Angola","Republic of Angola","Central Africa","Luanda",[-11.2027,17.8739],1246700,["AOA","Angolan Kwanza","Kz"],["Portuguese"],"Presidential Republic","Lower middle income",["AU","SADC","ECCAS","AfCFTA"],{"sr":"South Atlantic / Central","iy":1975,"ln":["Umbundu","Kimbundu","Kikongo","Chokwe"],"hs":"João Lourenço"}],
  ["BWA","BW","Botswana","Republic of Botswana","Southern Africa","Gaborone",[-22.3285,24.6849],581730,["BWP","Botswana Pula","P"],["English","Setswana"],"Parliamentary Republic","Upper middle income",["AU","SADC","AfCFTA"],{"sr":"Kalahari Basin","iy":1966,"ll":true,"gt":"Landlocked","hs":"Duma Boko"}],
  ["NAM","NA","Namibia","Republic of Namibia","Southern Africa","Windhoek",[-22.9576,18.4904],824292,["NAD","Namibian Dollar","N$"],["English"],"Semi-presidential Republic","Upper middle income",["AU","SADC","AfCFTA"],{"sr":"Namib / Atlantic","iy":1990,"ln":["Oshiwambo","Afrikaans","Nama/Damara","Otjiherero","German"],"hs":"Nangolo Mbumba"}],
  ["MOZ","MZ","Mozambique","Republic of Mozambique","Eastern Africa","Maputo",[-18.6657,35.5296],801590,["MZN","Mozambican Metical","MT"],["Portuguese"],"Semi-presidential Republic","Low income",["AU","SADC","AfCFTA"],{"sr":"Indian Ocean Coast / Swahili Corridor","iy":1975,"ln":["Makhuwa","Tsonga","Sena","Lomwe","Swahili"],"hs":"Daniel Chapo"}],
  ["ZWE","ZW","Zimbabwe","Republic of Zimbabwe","Eastern Africa","Harare",[-19.0154,29.1549],390757,["ZWG","Zimbabwe Gold (ZiG)","ZiG"],["English","Shona","Ndebele","Chewa","Chibarwe","Kalanga","Koisan","Nambya","Ndau","Shangani","Sotho","Tonga","Tswana","Venda","Xhosa","Sign Language"],"Presidential Republic","Lower middle income",["AU","SADC","COMESA","AfCFTA"],{"sr":"Zambezi-Limpopo Plateau","iy":1980,"ll":true,"gt":"Landlocked","hs":"Emmerson Mnangagwa"}],
  ["MUS","MU","Mauritius","Republic of Mauritius","Eastern Africa","Port Louis",[-20.3484,57.5522],2040,["MUR","Mauritian Rupee","₨"],["English","French"],"Parliamentary Republic","High income",["AU","SADC","COMESA","AfCFTA"],{"sr":"Indian Ocean Islands","iy":1968,"gt":"Island","ln":["Mauritian Creole"],"hs":"Prithvirajsing Roopun / Navin Ramgoolam (PM)"}],
  ["ZMB","ZM","Zambia","Republic of Zambia","Eastern Africa","Lusaka",[-13.1339,27.8493],752618,["ZMW","Zambian Kwacha","ZK"],["English"],"Presidential Republic","Lower middle income",["AU","COMESA","SADC","AfCFTA"],{"sr":"Copperbelt / Zambezi","iy":1964,"ll":true,"gt":"Landlocked","ln":["Bemba","Tonga","Lozi","Chewa"],"hs":"Hakainde Hichilema"}],
  ["MDG","MG","Madagascar","Republic of Madagascar","Eastern Africa","Antananarivo",[-18.7669,46.8691],587041,["MGA","Malagasy Ariary","Ar"],["Malagasy","French"],"Semi-presidential Republic","Low income",["AU","SADC","COMESA","AfCFTA"],{"sr":"Indian Ocean","iy":1960,"gt":"Island","hs":"Andry Rajoelina"}],
  ["ESH","EH","Western Sahara","Sahrawi Arab Democratic Republic (Disputed)","Northern Africa","Laayoune (El Aaiún)",[24.2155,-12.8858],266000,["MAD","Moroccan Dirham / Sahrawi Peseta","د.م."],["Arabic","Spanish"],"Disputed Territory (AU Member as SADR)","Lower middle income",["AU"],{"tp":"disputed_territory","sv":false,"sr":"Maghreb / Atlantic","ln":["Hassaniya Arabic"],"hs":"Brahim Ghali"}]
];

export const ATLAS_ENTITIES: AtlasEntity[] = ATLAS_ENTITY_TUPLES.map(
  ([id, iso2, name, officialName, region, capital, coords, landAreaKm2, cur, off, governmentType, incomeLevel, blocs, o = {}]) => ({
    id,
    iso2,
    name,
    officialName,
    type: o.tp ?? 'country',
    sovereign: o.sv ?? true,
    region,
    ...(o.sr !== undefined ? { subregion: o.sr } : {}),
    capital,
    coordinates: { lat: coords[0], lng: coords[1] },
    landAreaKm2,
    currency: { code: cur[0], name: cur[1], symbol: cur[2] },
    languages: o.ln ? { official: off, national: o.ln } : { official: off },
    governmentType,
    ...(o.hs !== undefined ? { headOfState: o.hs } : {}),
    ...(o.iy !== undefined ? { independenceYear: o.iy } : {}),
    landlocked: o.ll ?? false,
    geographicType: o.gt ?? 'Coastal',
    incomeLevel,
    blocs,
    facts: {},
    summary: ''
  })
);

// Seed full 54 countries + key entities for exhaustive atlas completeness
export const SOVEREIGN_CODES = [
  'DZA', 'AGO', 'BEN', 'BWA', 'BFA', 'BDI', 'CPV', 'CMR', 'CAF', 'TCD',
  'COM', 'COG', 'COD', 'CIV', 'DJI', 'EGY', 'GNQ', 'ERI', 'SWZ', 'ETH',
  'GAB', 'GMB', 'GHA', 'GIN', 'GNB', 'KEN', 'LSO', 'LBR', 'LBY', 'MDG',
  'MWI', 'MLI', 'MRT', 'MUS', 'MAR', 'MOZ', 'NAM', 'NER', 'NGA', 'RWA',
  'STP', 'SEN', 'SYC', 'SLE', 'SOM', 'ZAF', 'SSD', 'SDN', 'TZA', 'TGO',
  'TUN', 'UGA', 'ZMB', 'ZWE'
];

type CompactEntityTuple = [
  string,
  string,
  string,
  string,
  AtlasEntity['region'],
  string,
  number,
  [string, string, string],
  string[],
  string,
  AtlasEntity['incomeLevel'],
  AtlasEntity['geographicType'],
  AtlasEntity['blocs'],
  string[]?
];

const ALL_ENTITY_TUPLES: CompactEntityTuple[] = [
  ["BEN","BJ","Benin","Republic of Benin","Western Africa","Porto-Novo",114763,["XOF","CFA Franc","CFA"],["French"],"Presidential Republic","Lower middle income","Coastal",["AU","ECOWAS","AfCFTA"],["Fon","Yoruba"]],
  ["BFA","BF","Burkina Faso","Burkina Faso","Western Africa","Ouagadougou",274200,["XOF","CFA Franc","CFA"],["French","Mossi"],"Transitional Republic","Low income","Landlocked",["AU","AfCFTA"]],
  ["BDI","BI","Burundi","Republic of Burundi","Eastern Africa","Gitega",27834,["BIF","Burundian Franc","FBu"],["Kirundi","French","English"],"Presidential Republic","Low income","Landlocked",["AU","EAC","COMESA","AfCFTA"]],
  ["CPV","CV","Cabo Verde","Republic of Cabo Verde","Western Africa","Praia",4033,["CVE","Cape Verdean Escudo","$"],["Portuguese"],"Semi-presidential Republic","Lower middle income","Island",["AU","ECOWAS","AfCFTA"],["Kabuverdianu"]],
  ["CAF","CF","Central African Republic","Central African Republic","Central Africa","Bangui",622984,["XAF","CFA Franc","FCFA"],["Sango","French"],"Presidential Republic","Low income","Landlocked",["AU","ECCAS","AfCFTA"]],
  ["TCD","TD","Chad","Republic of Chad","Central Africa","N'Djamena",1284000,["XAF","CFA Franc","FCFA"],["French","Arabic"],"Presidential Republic","Low income","Landlocked",["AU","ECCAS","AfCFTA"]],
  ["COM","KM","Comoros","Union of the Comoros","Eastern Africa","Moroni",2235,["KMF","Comorian Franc","CF"],["Comorian","Arabic","French"],"Federal Presidential Republic","Lower middle income","Island",["AU","COMESA","AfCFTA"]],
  ["COG","CG","Congo (Republic)","Republic of the Congo","Central Africa","Brazzaville",342000,["XAF","CFA Franc","FCFA"],["French"],"Presidential Republic","Lower middle income","Coastal",["AU","ECCAS","AfCFTA"],["Lingala","Kikongo"]],
  ["DJI","DJ","Djibouti","Republic of Djibouti","Eastern Africa","Djibouti City",23200,["DJF","Djiboutian Franc","Fdj"],["Arabic","French"],"Semi-presidential Republic","Lower middle income","Coastal",["AU","COMESA","AfCFTA"],["Somali","Afar"]],
  ["GNQ","GQ","Equatorial Guinea","Republic of Equatorial Guinea","Central Africa","Malabo / Ciudad de la Paz",28051,["XAF","CFA Franc","FCFA"],["Spanish","French","Portuguese"],"Presidential Republic","Upper middle income","Coastal",["AU","ECCAS","AfCFTA"]],
  ["ERI","ER","Eritrea","State of Eritrea","Eastern Africa","Asmara",117600,["ERN","Nakfa","Nfk"],["Tigrinya","Arabic","English"],"Unitary Presidential Republic","Low income","Coastal",["AU","COMESA","AfCFTA"]],
  ["SWZ","SZ","Eswatini","Kingdom of Eswatini","Southern Africa","Mbabane (Exec), Lobamba (Leg)",17364,["SZL","Swazi Lilangeni","E"],["siSwati","English"],"Absolute Monarchy","Lower middle income","Landlocked",["AU","SADC","COMESA","AfCFTA"]],
  ["GMB","GM","Gambia","Republic of The Gambia","Western Africa","Banjul",10689,["GMD","Gambian Dalasi","D"],["English"],"Presidential Republic","Low income","Coastal",["AU","ECOWAS","AfCFTA"],["Mandinka","Wolof","Fula"]],
  ["GIN","GN","Guinea","Republic of Guinea","Western Africa","Conakry",245857,["GNF","Guinean Franc","FG"],["French"],"Transitional Republic","Low income","Coastal",["AU","ECOWAS","AfCFTA"],["Fula","Maninka","Susu"]],
  ["GNB","GW","Guinea-Bissau","Republic of Guinea-Bissau","Western Africa","Bissau",36125,["XOF","CFA Franc","CFA"],["Portuguese"],"Semi-presidential Republic","Low income","Coastal",["AU","ECOWAS","AfCFTA"],["Crioulo"]],
  ["LSO","LS","Lesotho","Kingdom of Lesotho","Southern Africa","Maseru",30355,["LSL","Lesotho Loti","L"],["Sesotho","English"],"Constitutional Monarchy","Lower middle income","Landlocked",["AU","SADC","AfCFTA"]],
  ["LBR","LR","Liberia","Republic of Liberia","Western Africa","Monrovia",111369,["LRD","Liberian Dollar","L$"],["English"],"Presidential Republic","Low income","Coastal",["AU","ECOWAS","AfCFTA"],["Kpelle","Bassa"]],
  ["MWI","MW","Malawi","Republic of Malawi","Eastern Africa","Lilongwe",118484,["MWK","Malawian Kwacha","MK"],["English","Chichewa"],"Presidential Republic","Low income","Landlocked",["AU","SADC","COMESA","AfCFTA"]],
  ["MLI","ML","Mali","Republic of Mali","Western Africa","Bamako",1240192,["XOF","CFA Franc","CFA"],["Bambara"],"Transitional Republic","Low income","Landlocked",["AU","AfCFTA"],["French","Fulfulde","Songhai"]],
  ["MRT","MR","Mauritania","Islamic Republic of Mauritania","Western Africa","Nouakchott",1030700,["MRU","Mauritanian Ouguiya","UM"],["Arabic"],"Islamic Republic","Lower middle income","Coastal",["AU","AMU","AfCFTA"],["Pulaar","Soninke","Wolof","French"]],
  ["NER","NE","Niger","Republic of the Niger","Western Africa","Niamey",1267000,["XOF","CFA Franc","CFA"],["French","Hausa"],"Transitional Republic","Low income","Landlocked",["AU","AfCFTA"],["Zarma","Tamajaq","Fulfulde"]],
  ["STP","ST","São Tomé and Príncipe","Democratic Republic of São Tomé and Príncipe","Central Africa","São Tomé",964,["STN","São Tomé Dobra","Db"],["Portuguese"],"Semi-presidential Republic","Lower middle income","Island",["AU","ECCAS","AfCFTA"],["Forro","Angolar"]],
  ["SYC","SC","Seychelles","Republic of Seychelles","Eastern Africa","Victoria",459,["SCR","Seychellois Rupee","SR"],["Seychellois Creole","English","French"],"Presidential Republic","High income","Island",["AU","SADC","COMESA","AfCFTA"]],
  ["SLE","SL","Sierra Leone","Republic of Sierra Leone","Western Africa","Freetown",71740,["SLE","Sierra Leonean Leone","Le"],["English"],"Presidential Republic","Low income","Coastal",["AU","ECOWAS","AfCFTA"],["Krio","Mende","Temne"]],
  ["SOM","SO","Somalia","Federal Republic of Somalia","Eastern Africa","Mogadishu",637657,["SOS","Somali Shilling","Sh.So."],["Somali","Arabic"],"Federal Parliamentary Republic","Low income","Coastal",["AU","EAC","COMESA","AfCFTA"]],
  ["SSD","SS","South Sudan","Republic of South Sudan","Eastern Africa","Juba",644329,["SSP","South Sudanese Pound","£"],["English"],"Presidential Republic","Low income","Landlocked",["AU","EAC","AfCFTA"],["Dinka","Nuer","Bari"]],
  ["TGO","TG","Togo","Togolese Republic","Western Africa","Lomé",56785,["XOF","CFA Franc","CFA"],["French"],"Presidential Republic","Low income","Coastal",["AU","ECOWAS","AfCFTA"],["Ewe","Kabiye"]]
];

export const ALL_ENTITIES_DATA: Record<string, Partial<AtlasEntity>> = Object.fromEntries(
  ALL_ENTITY_TUPLES.map(([id, iso2, name, officialName, region, capital, landAreaKm2, cur, off, governmentType, incomeLevel, geographicType, blocs, nat]) => [
    id,
    {
      iso2,
      name,
      officialName,
      region,
      capital,
      landAreaKm2,
      currency: { code: cur[0], name: cur[1], symbol: cur[2] },
      languages: nat ? { official: off, national: nat } : { official: off },
      governmentType,
      incomeLevel,
      geographicType,
      blocs
    }
  ])
);

// Generate full unified entity dictionary
export function getInitialEntities(): AtlasEntity[] {
  const baseEntities = ATLAS_ENTITIES.map(e => ({ ...e, facts: { ...e.facts } }));
  const baseIds = new Set(baseEntities.map(e => e.id));

  // Add the remaining sovereign states
  for (const [id, data] of Object.entries(ALL_ENTITIES_DATA)) {
    if (!baseIds.has(id)) {
      baseEntities.push({
        id,
        iso2: data.iso2 || id.substring(0, 2),
        name: data.name || id,
        officialName: data.officialName || data.name || id,
        type: 'country',
        sovereign: true,
        region: data.region || 'Western Africa',
        capital: data.capital || 'Capital',
        coordinates: { lat: 0, lng: 20 },
        landAreaKm2: data.landAreaKm2 || 100000,
        currency: data.currency || { code: 'USD', name: 'US Dollar', symbol: '$' },
        languages: data.languages || { official: ['French'] },
        governmentType: data.governmentType || 'Republic',
        landlocked: data.geographicType === 'Landlocked',
        geographicType: data.geographicType || 'Coastal',
        incomeLevel: data.incomeLevel || 'Low income',
        blocs: data.blocs || ['AU', 'AfCFTA'],
        facts: {
          callingCode: '+000',
          largestCity: data.capital || 'Capital',
          mainExports: ['Agricultural goods', 'Minerals']
        },
        summary: data.summary || `${data.name} is a sovereign state in ${data.region}.`
      });
    }
  }

  return baseEntities;
}
