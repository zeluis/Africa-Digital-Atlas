import type {
  EnslavedPerson,
  EnslaverRecord,
  RegionalRouteFlow,
} from './slaveVoyagesTypes';

export const REGIONAL_ROUTE_FLOWS: RegionalRouteFlow[] = [
  {
    id: 'flow-wca-brazil',
    sourceRegion: 'West Central Africa',
    targetRegion: 'Brazil',
    sourceCoords: [-8.8390, 13.2894], // Luanda / Benguela / Cabinda
    targetCoords: [-12.9777, -38.5016], // Bahia / Rio / Recife
    voyagesCount: 14850,
    embarkedCount: 5694200,
    disembarkedCount: 5040100,
    avgMortalityRate: 11.48,
    primaryCarriers: [
      { carrier: 'Portugal / Brazil', percentage: 92.5 },
      { carrier: 'France', percentage: 4.2 },
      { carrier: 'Netherlands', percentage: 2.1 },
      { carrier: 'Great Britain', percentage: 1.2 }
    ],
    peakCentury: '18th & 19th Century (1700–1850)'
  },
  {
    id: 'flow-benin-carib-brazil',
    sourceRegion: 'Bight of Benin',
    targetRegion: 'Brazil',
    sourceCoords: [6.3631, 2.0851], // Ouidah / Porto-Novo / Lagos
    targetCoords: [-12.9777, -38.5016], // Salvador da Bahia
    voyagesCount: 4320,
    embarkedCount: 1998500,
    disembarkedCount: 1735400,
    avgMortalityRate: 13.16,
    primaryCarriers: [
      { carrier: 'Portugal / Brazil', percentage: 76.4 },
      { carrier: 'France', percentage: 14.8 },
      { carrier: 'Great Britain', percentage: 6.5 },
      { carrier: 'Netherlands', percentage: 2.3 }
    ],
    peakCentury: '18th Century (1701–1800)'
  },
  {
    id: 'flow-biafra-brit-carib',
    sourceRegion: 'Bight of Biafra',
    targetRegion: 'British Caribbean',
    sourceCoords: [4.4539, 7.1639], // Bonny / Calabar
    targetCoords: [17.9712, -76.7936], // Kingston / Barbados
    voyagesCount: 3980,
    embarkedCount: 1594800,
    disembarkedCount: 1362900,
    avgMortalityRate: 14.54,
    primaryCarriers: [
      { carrier: 'Great Britain', percentage: 84.1 },
      { carrier: 'France', percentage: 9.3 },
      { carrier: 'Spain / Uruguay', percentage: 4.2 },
      { carrier: 'United States', percentage: 2.4 }
    ],
    peakCentury: '18th Century (1740–1807)'
  },
  {
    id: 'flow-gold-coast-carib',
    sourceRegion: 'Gold Coast',
    targetRegion: 'British Caribbean',
    sourceCoords: [5.1054, -1.2466], // Cape Coast / Elmina / Anomabu
    targetCoords: [17.9712, -76.7936], // Jamaica
    voyagesCount: 3450,
    embarkedCount: 1209300,
    disembarkedCount: 1065800,
    avgMortalityRate: 11.86,
    primaryCarriers: [
      { carrier: 'Great Britain', percentage: 68.2 },
      { carrier: 'Netherlands', percentage: 18.5 },
      { carrier: 'Denmark / Baltic', percentage: 6.8 },
      { carrier: 'France', percentage: 4.5 },
      { carrier: 'United States', percentage: 2.0 }
    ],
    peakCentury: '18th Century (1700–1790)'
  },
  {
    id: 'flow-senegambia-french-carib',
    sourceRegion: 'Senegambia',
    targetRegion: 'French Caribbean',
    sourceCoords: [14.6708, -17.4381], // Gorée / Saint-Louis
    targetCoords: [19.7595, -72.2008], // Cap-Français / Martinique
    voyagesCount: 2210,
    embarkedCount: 755200,
    disembarkedCount: 645100,
    avgMortalityRate: 14.58,
    primaryCarriers: [
      { carrier: 'France', percentage: 71.0 },
      { carrier: 'Great Britain', percentage: 19.4 },
      { carrier: 'United States', percentage: 6.2 },
      { carrier: 'Portugal / Brazil', percentage: 3.4 }
    ],
    peakCentury: '18th Century (1720–1791)'
  },
  {
    id: 'flow-southeast-africa-brazil',
    sourceRegion: 'Southeast Africa & Indian Ocean',
    targetRegion: 'Brazil',
    sourceCoords: [-15.0342, 40.7358], // Mozambique Island / Quelimane
    targetCoords: [-22.9068, -43.1729], // Rio de Janeiro
    voyagesCount: 1840,
    embarkedCount: 542900,
    disembarkedCount: 421000,
    avgMortalityRate: 22.45,
    primaryCarriers: [
      { carrier: 'Portugal / Brazil', percentage: 89.2 },
      { carrier: 'France', percentage: 9.1 },
      { carrier: 'Spain / Uruguay', percentage: 1.7 }
    ],
    peakCentury: '19th Century (1800–1850)'
  },
  {
    id: 'flow-windward-sierra-north-america',
    sourceRegion: 'Sierra Leone',
    targetRegion: 'Mainland North America (USA)',
    sourceCoords: [8.4844, -13.2344], // Bunce Island / Gallinas
    targetCoords: [32.7765, -79.9311], // Charleston / Savannah / Virginia
    voyagesCount: 1120,
    embarkedCount: 388900,
    disembarkedCount: 336200,
    avgMortalityRate: 13.55,
    primaryCarriers: [
      { carrier: 'Great Britain', percentage: 56.4 },
      { carrier: 'United States', percentage: 38.2 },
      { carrier: 'France', percentage: 5.4 }
    ],
    peakCentury: '18th Century (1750–1807)'
  },
  {
    id: 'flow-benin-cuba-spanish',
    sourceRegion: 'Bight of Benin',
    targetRegion: 'Spanish Americas',
    sourceCoords: [6.3631, 2.0851], // Ouidah / Lagos
    targetCoords: [23.1136, -82.3666], // Havana / Matanzas / Santiago
    voyagesCount: 2650,
    embarkedCount: 1045000,
    disembarkedCount: 914500,
    avgMortalityRate: 12.48,
    primaryCarriers: [
      { carrier: 'Spain / Uruguay', percentage: 78.5 },
      { carrier: 'United States', percentage: 14.2 },
      { carrier: 'Portugal / Brazil', percentage: 7.3 }
    ],
    peakCentury: '19th Century (1815–1866)'
  }
];

export const AFRICAN_ORIGINS_PEOPLE: EnslavedPerson[] = [
  {
    id: 'ao-001',
    africanOriginsId: 10042,
    name: 'Sengbe Pieh',
    modernSpelling: 'Joseph Cinqué',
    sex: 'Male',
    age: 26,
    statureInches: 68,
    statureCm: 173,
    linguisticGroup: 'Mende',
    languageFamily: 'Mande (Niger-Congo)',
    countryOfOrigin: 'Sierra Leone (Mani country)',
    vesselName: 'La Amistad / Teçora',
    arrivalYear: 1839,
    embarkationPort: 'Lomboko (Gallinas River)',
    embarkationRegion: 'Sierra Leone',
    disembarkationPort: 'Havana / New Haven',
    disembarkationRegion: 'Mainland North America (USA)',
    registerName: 'Amistad Captives Court Record',
    courtLocation: 'United States District Court of Connecticut'
  },
  {
    id: 'ao-002',
    africanOriginsId: 24108,
    name: 'Kossola',
    modernSpelling: 'Cudjo Kazoola Lewis',
    sex: 'Male',
    age: 19,
    statureInches: 66,
    statureCm: 168,
    linguisticGroup: 'Yoruba (Isha)',
    languageFamily: 'Defoid (Niger-Congo)',
    countryOfOrigin: 'Banté Kingdom, Benin / Nigeria',
    vesselName: 'Clotilda',
    arrivalYear: 1860,
    embarkationPort: 'Ouidah (Whydah)',
    embarkationRegion: 'Bight of Benin',
    disembarkationPort: 'Mobile Bay',
    disembarkationRegion: 'Mainland North America (USA)',
    registerName: 'Africatown Oral Register',
    courtLocation: 'Mobile, Alabama'
  },
  {
    id: 'ao-003',
    africanOriginsId: 15432,
    name: 'Mahommah Gardo Baquaqua',
    modernSpelling: 'Mahommah Baquaqua',
    sex: 'Male',
    age: 21,
    statureInches: 67,
    statureCm: 170,
    linguisticGroup: 'Hausa / Dendi',
    languageFamily: 'Chadic (Afroasiatic) / Songhai',
    countryOfOrigin: 'Djougou, Borgu Kingdom (Benin)',
    vesselName: 'Lembrança',
    arrivalYear: 1845,
    embarkationPort: 'Ouidah',
    embarkationRegion: 'Bight of Benin',
    disembarkationPort: 'Pernambuco (Recife)',
    disembarkationRegion: 'Brazil',
    registerName: 'Baquaqua Narrative Registry',
    courtLocation: 'New York Abolitionist Society Register'
  },
  {
    id: 'ao-004',
    africanOriginsId: 31204,
    name: 'Fatima',
    modernSpelling: 'Fatima bint Muhammad',
    sex: 'Female',
    age: 22,
    statureInches: 63,
    statureCm: 160,
    linguisticGroup: 'Fula (Pulaar)',
    languageFamily: 'Senegambian (Niger-Congo)',
    countryOfOrigin: 'Futa Jallon highlands (Guinea)',
    vesselName: 'Hermosa',
    arrivalYear: 1840,
    embarkationPort: 'Rio Pongo',
    embarkationRegion: 'Sierra Leone',
    disembarkationPort: 'Nassau',
    disembarkationRegion: 'British Caribbean',
    registerName: 'Mixed Commission Register of Liberated Africans',
    courtLocation: 'Freetown Vice-Admiralty Court'
  },
  {
    id: 'ao-005',
    africanOriginsId: 48921,
    name: 'Nwanyioma',
    modernSpelling: 'Mary Nwanyioma',
    sex: 'Female',
    age: 18,
    statureInches: 62,
    statureCm: 157,
    linguisticGroup: 'Igbo',
    languageFamily: 'Igboid (Niger-Congo)',
    countryOfOrigin: 'Arochukwu / Bight of Biafra hinterland',
    vesselName: 'Tentativa',
    arrivalYear: 1836,
    embarkationPort: 'Bonny',
    embarkationRegion: 'Bight of Biafra',
    disembarkationPort: 'Havana',
    disembarkationRegion: 'Spanish Americas',
    registerName: 'Registro de Bozales Emancipados',
    courtLocation: 'Havana Mixed Commission'
  },
  {
    id: 'ao-006',
    africanOriginsId: 54109,
    name: 'Nzinga',
    modernSpelling: 'Nzinga / Domingos',
    sex: 'Male',
    age: 24,
    statureInches: 69,
    statureCm: 175,
    linguisticGroup: 'Kikongo',
    languageFamily: 'Bantu (Niger-Congo)',
    countryOfOrigin: 'Kingdom of Kongo (Mbanza Kongo)',
    vesselName: 'Dona Mariana',
    arrivalYear: 1838,
    embarkationPort: 'Cabinda',
    embarkationRegion: 'West Central Africa',
    disembarkationPort: 'Rio de Janeiro',
    disembarkationRegion: 'Brazil',
    registerName: 'Livro de Matrícula de Africanos Livres',
    courtLocation: 'Rio de Janeiro Mixed Commission Court'
  },
  {
    id: 'ao-007',
    africanOriginsId: 62310,
    name: 'Kwasi',
    modernSpelling: 'Kwasi Mensah',
    sex: 'Boy',
    age: 14,
    statureInches: 58,
    statureCm: 147,
    linguisticGroup: 'Akan (Fante)',
    languageFamily: 'Kwa (Niger-Congo)',
    countryOfOrigin: 'Gold Coast (Anomabu region)',
    vesselName: 'San Gabriel',
    arrivalYear: 1827,
    embarkationPort: 'Cape Coast',
    embarkationRegion: 'Gold Coast',
    disembarkationPort: 'Freetown (Intercepted at Sea)',
    disembarkationRegion: 'Sierra Leone / Africa (Intercepted)',
    registerName: 'Freetown Register of Liberated Africans',
    courtLocation: 'Freetown Vice-Admiralty Court'
  },
  {
    id: 'ao-008',
    africanOriginsId: 78103,
    name: 'Mwana-Mwali',
    modernSpelling: 'Mwali',
    sex: 'Girl',
    age: 12,
    statureInches: 54,
    statureCm: 137,
    linguisticGroup: 'Makua',
    languageFamily: 'Bantu (Niger-Congo)',
    countryOfOrigin: 'Nampula / Mozambique Channel',
    vesselName: 'General Silveira',
    arrivalYear: 1832,
    embarkationPort: 'Quelimane',
    embarkationRegion: 'Southeast Africa & Indian Ocean',
    disembarkationPort: 'Port Louis',
    disembarkationRegion: 'Europe / Atlantic Islands',
    registerName: 'Mauritius Liberated African Register',
    courtLocation: 'Port Louis Mixed Commission'
  }
];

export const ENSLAVERS_REGISTRY: EnslaverRecord[] = [
  {
    id: 'ens-001',
    name: 'Manuel Pinto da Fonseca',
    roles: ['Investor / Owner', 'Financier'],
    primaryNationality: 'Portugal / Brazil',
    activeYears: [1830, 1852],
    voyagesCount: 142,
    totalCaptivesHandled: 64200,
    principalPorts: ['Rio de Janeiro', 'Benguela', 'Luanda', 'Cabinda'],
    historicalNotes: 'The most powerful illegal slave trader in 19th-century Rio de Janeiro. Head of the Praça do Comércio syndicate that controlled hundreds of illicit transatlantic crossings despite British naval blockades.',
    biographicalSource: 'TNA UK FO 84 Series; Soares, Devotos da Cor (2000).'
  },
  {
    id: 'ens-002',
    name: 'Humphrey Morice',
    roles: ['Investor / Owner', 'Financier'],
    primaryNationality: 'Great Britain',
    activeYears: [1704, 1731],
    voyagesCount: 86,
    totalCaptivesHandled: 29400,
    principalPorts: ['London', 'Gold Coast', 'Bight of Benin', 'Jamaica', 'Virginia'],
    historicalNotes: 'Governor of the Bank of England (1716–1718) and Member of Parliament. Financed extensive Guinea slave voyages and specialized in cowrie shell currencies from the Indian Ocean.',
    biographicalSource: 'Bank of England Archives; Rawley, London Slave Trade (1981).'
  },
  {
    id: 'ens-003',
    name: 'Antoine Walsh',
    roles: ['Investor / Owner', 'Consignee'],
    primaryNationality: 'France',
    activeYears: [1735, 1762],
    voyagesCount: 48,
    totalCaptivesHandled: 16800,
    principalPorts: ['Nantes', 'Loango', 'Cap-Français', 'Martinique'],
    historicalNotes: 'Irish-French Nantes merchant and banker who created the Société d\'Angola and financed transatlantic slavers that supplied Saint-Domingue sugar estates.',
    biographicalSource: 'Archives Départementales de Loire-Atlantique; Daget, Traite Nantaise.'
  },
  {
    id: 'ens-004',
    name: 'Félix de Souza (Chacha of Ouidah)',
    roles: ['Consignee', 'Financier', 'Investor / Owner'],
    primaryNationality: 'Portugal / Brazil',
    activeYears: [1800, 1849],
    voyagesCount: 180,
    totalCaptivesHandled: 95000,
    principalPorts: ['Ouidah (Whydah)', 'Salvador da Bahia', 'Lagos', 'Havana'],
    historicalNotes: 'Brazilian-born merchant appointed Chacha (viceroy of trade) by King Ghezo of Dahomey. Monopolized captive exports from the Bight of Benin to Brazil and Cuba across five decades.',
    biographicalSource: 'Bay, Wives of the Leopard; Law, Ouidah: Social History.'
  },
  {
    id: 'ens-005',
    name: 'Edward Colston',
    roles: ['Investor / Owner', 'Financier'],
    primaryNationality: 'Great Britain',
    activeYears: [1680, 1692],
    voyagesCount: 84,
    totalCaptivesHandled: 19000,
    principalPorts: ['Bristol', 'London', 'Gold Coast', 'Barbados', 'Jamaica'],
    historicalNotes: 'Deputy Governor of the Royal African Company (1689–1690) holding monopoly over British transatlantic trade. Statue toppled in Bristol harbour during 2020 protests.',
    biographicalSource: 'Royal African Company Minute Books T70; Morgan, Bristol Slave Trade.'
  },
  {
    id: 'ens-006',
    name: 'Aaron Lopez',
    roles: ['Investor / Owner'],
    primaryNationality: 'United States',
    activeYears: [1761, 1775],
    voyagesCount: 21,
    totalCaptivesHandled: 3400,
    principalPorts: ['Newport, Rhode Island', 'Senegambia', 'Sierra Leone', 'Charleston', 'Jamaica'],
    historicalNotes: 'Prominent merchant of Newport, Rhode Island, whose merchant fleet engaged in the rum-slave-sugar triangular commerce before the American Revolution.',
    biographicalSource: 'Newport Historical Society, Commerce of Rhode Island, 1726–1800.'
  }
];
