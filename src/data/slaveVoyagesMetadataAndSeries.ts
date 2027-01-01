import type { TimelineMilestone } from './slaveVoyagesTypes';

export const SLAVEVOYAGES_METADATA = {
  version: '2024.1 (Expanded Multi-Tiered)',
  databaseRelease: 'SlaveVoyages 2019-2024 Consolidated Snapshot',
  retrievedAt: '2026-08-27T08:00:00Z',
  totalDocumentedVoyages: 36108,
  intraAmericanVoyages: 11432,
  yearsCovered: '1514–1866',
  epistemicNotes: {
    observed: 'Restricted strictly to surviving logbooks, manifest registries, port ledger entries, and admiralty trial records.',
    imputed: 'Standard Eltis-Richardson algorithm applying statistical regression and modal imputation for missing captives, tonnage, and vessel flag.',
    estimates: 'Continental demographic models accounting for unrecorded illicit crossings, early Iberian trade, and missing documentation.'
  },
  headlineTotals: {
    observed: {
      voyages: 36108,
      embarked: 8942120,
      disembarked: 7854610,
      mortalityRate: 12.16,
      years: '1514–1866'
    },
    imputed: {
      voyages: 36108,
      embarked: 10702550,
      disembarked: 9371200,
      mortalityRate: 12.44,
      years: '1514–1866'
    },
    estimates: {
      voyages: 41200,
      embarked: 12521330,
      disembarked: 10702000,
      mortalityRate: 14.53,
      years: '1501–1866'
    }
  }
};

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    year: 1518,
    title: 'Crown Authorization of Direct Asiento (Charles V)',
    category: 'Imperial Treaty',
    description: 'Emperor Charles V signs the first formal Asiento granting direct slave ship passage from the African continent to Spanish Santo Domingo, bypassing Seville.',
    impactOnTrade: 'Inaugurated four centuries of legal trans-Atlantic slave trafficking to the Americas.'
  },
  {
    year: 1619,
    title: 'Arrival of "20 and odd Negroes" in Virginia',
    category: 'Demographic Shift',
    description: 'English privateer White Lion delivers the first documented group of enslaved Angolans to Point Comfort (Jamestown, Virginia).',
    impactOnTrade: 'Marked the institutional beginning of chattel slavery in British mainland North America.'
  },
  {
    year: 1672,
    title: 'Charter of the Royal African Company',
    category: 'Imperial Treaty',
    description: 'King Charles II charters the Royal African Company led by the Duke of York (later James II), granting monopoly over British slave trading.',
    impactOnTrade: 'Rapidly accelerated British slave exports to Barbados, Jamaica, and the Chesapeake.'
  },
  {
    year: 1788,
    title: 'British Dolben Act (Slave Trade Act 1788)',
    category: 'Legislation & Abolition',
    description: 'First British parliamentary regulation limiting captive density per registered vessel tonnage to curb extreme shipboard mortality.',
    impactOnTrade: 'Introduced medical logbook requirements and reduced shipboard mortality from ~16% to ~9% on British vessels.'
  },
  {
    year: 1791,
    title: 'Haitian Revolution Begins (Bois Caïman)',
    category: 'Resistance & Revolt',
    description: 'Enslaved Africans led by Dutty Boukman and Toussaint Louverture rise up in Saint-Domingue, the most profitable sugar colony in the world.',
    impactOnTrade: 'Destroyed the French colonial slave economy and culminated in the founding of Haiti in 1804.'
  },
  {
    year: 1807,
    title: 'Abolition of the Slave Trade (Britain & USA)',
    category: 'Legislation & Abolition',
    description: 'British Parliament passes the Abolition of the Slave Trade Act; US Congress passes Act Prohibiting Importation of Slaves (effective Jan 1, 1808).',
    impactOnTrade: 'Transformed trans-Atlantic commerce into an illicit trade; British Royal Navy established the West Africa Squadron.'
  },
  {
    year: 1833,
    title: 'British Slavery Abolition Act',
    category: 'Legislation & Abolition',
    description: 'Abolished slavery throughout most of the British Empire with compensation paid to enslavers (£20 million).',
    impactOnTrade: 'Accelerated international diplomatic pressure on Spain and Brazil.'
  },
  {
    year: 1839,
    title: 'Amistad Captives Revolt off Cuba',
    category: 'Resistance & Revolt',
    description: 'Fifty-three Mende captives led by Sengbe Pieh revolt on schooner La Amistad; defended by John Quincy Adams before the US Supreme Court.',
    impactOnTrade: 'Landmark judicial victory affirming the natural liberty of Africans captured in violation of treaties.'
  },
  {
    year: 1850,
    title: 'Eusébio de Queirós Law (Brazil)',
    category: 'Legislation & Abolition',
    description: 'Imperial Brazilian law strictly suppressing the illicit importation of African captives under threat of British naval intervention.',
    impactOnTrade: 'Effectively collapsed the massive transatlantic traffic into Rio de Janeiro and Bahia within two years.'
  },
  {
    year: 1866,
    title: 'Last Known Trans-Atlantic Slave Ship Landing',
    category: 'Demographic Shift',
    description: 'Spanish/American brigantine vessel disembarks captives in Cuba, marking the final verified voyage in the 350-year SlaveVoyages register.',
    impactOnTrade: 'Closed the trans-Atlantic maritime slave trade forever.'
  }
];

export const CENTURY_TIME_SERIES = [
  { century: '1501–1600', observed: 280100, imputed: 368000, estimates: 520000, mortality: 18.5, voyages: 1250 },
  { century: '1601–1700', observed: 1540300, imputed: 1868000, estimates: 2150000, mortality: 15.2, voyages: 6420 },
  { century: '1701–1800', observed: 5210400, imputed: 6133000, estimates: 6920000, mortality: 12.0, voyages: 20580 },
  { century: '1801–1866', observed: 1911320, imputed: 2333550, estimates: 2931330, mortality: 11.2, voyages: 7858 }
];

export const CARRIER_BREAKDOWN = [
  { carrier: 'Portugal / Brazil', embarkedImputed: 5848200, pct: 46.7, color: '#FFA500', flag: '🇵🇹/🇧🇷' },
  { carrier: 'Great Britain', embarkedImputed: 3259300, pct: 26.0, color: '#1802FF', flag: '🇬🇧' },
  { carrier: 'France', embarkedImputed: 1381400, pct: 11.0, color: '#FF00FE', flag: '🇫🇷' },
  { carrier: 'Spain / Uruguay', embarkedImputed: 1061500, pct: 8.5, color: '#FF0A0A', flag: '🇪🇸' },
  { carrier: 'Netherlands', embarkedImputed: 554300, pct: 4.4, color: '#00FF00', flag: '🇳🇱' },
  { carrier: 'United States', embarkedImputed: 305300, pct: 2.4, color: '#38BDF8', flag: '🇺🇸' },
  { carrier: 'Denmark / Baltic', embarkedImputed: 111500, pct: 0.9, color: '#E879F9', flag: '🇩🇰' },
  { carrier: 'Other / Unspecified', embarkedImputed: 12030, pct: 0.1, color: '#94A3B8', flag: '🏳️' }
];

export const EMBARKATION_REGION_TOTALS = [
  { region: 'West Central Africa', embarkedImputed: 5694200, pct: 45.5, unColor: '#FF00FE' },
  { region: 'Bight of Benin', embarkedImputed: 1998500, pct: 16.0, unColor: '#00FF00' },
  { region: 'Bight of Biafra', embarkedImputed: 1594800, pct: 12.7, unColor: '#00FF00' },
  { region: 'Gold Coast', embarkedImputed: 1209300, pct: 9.7, unColor: '#00FF00' },
  { region: 'Senegambia', embarkedImputed: 755200, pct: 6.0, unColor: '#00FF00' },
  { region: 'Southeast Africa & Indian Ocean', embarkedImputed: 542900, pct: 4.3, unColor: '#FFA500' },
  { region: 'Sierra Leone', embarkedImputed: 388900, pct: 3.1, unColor: '#00FF00' },
  { region: 'Windward Coast', embarkedImputed: 337530, pct: 2.7, unColor: '#00FF00' }
];

export const DISEMBARKATION_REGION_TOTALS = [
  { region: 'Brazil', disembarkedImputed: 4864400, pct: 45.4, primaryFlag: '🇧🇷' },
  { region: 'British Caribbean', disembarkedImputed: 2318300, pct: 21.6, primaryFlag: '🇯🇲/🇧🇧' },
  { region: 'French Caribbean', disembarkedImputed: 1120200, pct: 10.4, primaryFlag: '🇭🇹/🇲🇶' },
  { region: 'Spanish Americas', disembarkedImputed: 1292800, pct: 12.1, primaryFlag: '🇨🇺/🇵🇷' },
  { region: 'Mainland North America (USA)', disembarkedImputed: 388700, pct: 3.6, primaryFlag: '🇺🇸' },
  { region: 'Dutch Caribbean & Guianas', disembarkedImputed: 445200, pct: 4.2, primaryFlag: '🇸🇷/🇨🇼' },
  { region: 'Danish West Indies', disembarkedImputed: 109000, pct: 1.0, primaryFlag: '🇻🇮' },
  { region: 'Europe / Atlantic Islands', disembarkedImputed: 155000, pct: 1.4, primaryFlag: '🇵🇹/🇪🇸' },
  { region: 'Other / Unknown Americas', disembarkedImputed: 38400, pct: 0.4, primaryFlag: '🌎' }
];
