import type { CanonicalVoyage } from './slaveVoyagesTypes';

export const CANONICAL_VOYAGES_A: CanonicalVoyage[] = [
  {
    id: 'sv-001',
    voyageNumber: 1001,
    database: 'transatlantic',
    vessel: {
      name: 'Nossa Senhora da Conceição',
      rig: 'Nau / Carrack',
      tonnage: 280,
      tonnageType: 'Portuguese Palmos',
      constructionPlace: 'Lisbon, Portugal',
      owner: 'Companhia Geral de Comércio',
      captain: 'Manuel Fernandes de Castro'
    },
    dates: {
      departureYear: 1618,
      departureDate: '1618-04-12',
      embarkationDate: '1618-07-02',
      disembarkationDate: '1618-09-18',
      middlePassageDays: 78
    },
    carrier: {
      nationality: 'Portugal / Brazil',
      flag: '🇵🇹',
      flagIso2: 'PT'
    },
    itinerary: {
      portOfDeparture: { name: 'Lisbon', region: 'Europe / Atlantic Islands', country: 'Portugal', lat: 38.7223, lng: -9.1393 },
      principalPlaceOfSlavePurchase: { name: 'Luanda', region: 'West Central Africa', country: 'Angola', lat: -8.8390, lng: 13.2894 },
      principalPlaceOfSlaveLanding: { name: 'Salvador da Bahia', region: 'Brazil', country: 'Brazil', lat: -12.9777, lng: -38.5016 },
      portOfArrival: { name: 'Salvador da Bahia', region: 'Brazil', country: 'Brazil', lat: -12.9777, lng: -38.5016 }
    },
    enslaved: {
      embarkedObserved: 420,
      embarkedImputed: 420,
      disembarkedObserved: 345,
      disembarkedImputed: 345,
      mortalityObserved: 75,
      mortalityRateImputed: 17.86,
      maleRatio: 64.0,
      femaleRatio: 36.0,
      childRatio: 18.0,
      adultRatio: 82.0,
      isImputed: false,
      imputedVariables: []
    },
    resistance: {
      hasRebellion: false
    },
    outcomes: {
      fateOfCaptives: 'Sold to Recôncavo sugar plantations',
      fateOfVessel: 'Completed intended journey',
      africanResistanceFlag: false,
      slaveTradeAbolitionPeriod: 'Pre-1808 Legal'
    },
    provenance: {
      slaveVoyagesId: 41201,
      datasetVersion: '2024.1',
      sourceCitations: ['Arquivo Nacional da Torre do Tombo (Lisbon), Cartas dos Governadores de Angola, mç. 14, doc. 8.'],
      sourceDocumentUrl: 'https://api.slavevoyages.org/voyages/41201',
      archiveReference: 'ANTT-CGA-14-8',
      retrievedAt: '2026-08-27',
      epistemicStatus: 'Observed'
    }
  },
  {
    id: 'sv-002',
    voyageNumber: 1002,
    database: 'transatlantic',
    vessel: {
      name: 'The Brooks (Brookes)',
      rig: 'Full-rigged Ship',
      tonnage: 320,
      tonnageType: 'British Builder Measure',
      constructionPlace: 'Liverpool, England',
      owner: 'Joseph Brooks & Partners',
      captain: 'Clement Noble'
    },
    dates: {
      departureYear: 1783,
      departureDate: '1783-05-14',
      embarkationDate: '1783-08-22',
      disembarkationDate: '1783-11-09',
      middlePassageDays: 52
    },
    carrier: {
      nationality: 'Great Britain',
      flag: '🇬🇧',
      flagIso2: 'GB'
    },
    itinerary: {
      portOfDeparture: { name: 'Liverpool', region: 'Europe / Atlantic Islands', country: 'Great Britain', lat: 53.4084, lng: -2.9916 },
      principalPlaceOfSlavePurchase: { name: 'Gold Coast (Anomabu / Cape Coast)', region: 'Gold Coast', country: 'Ghana', lat: 5.1054, lng: -1.2466 },
      principalPlaceOfSlaveLanding: { name: 'Kingston', region: 'British Caribbean', country: 'Jamaica', lat: 17.9712, lng: -76.7936 },
      portOfArrival: { name: 'Kingston', region: 'British Caribbean', country: 'Jamaica', lat: 17.9712, lng: -76.7936 }
    },
    enslaved: {
      embarkedObserved: 609,
      embarkedImputed: 609,
      disembarkedObserved: 546,
      disembarkedImputed: 546,
      mortalityObserved: 63,
      mortalityRateImputed: 10.34,
      maleRatio: 58.5,
      femaleRatio: 41.5,
      childRatio: 26.8,
      adultRatio: 73.2,
      isImputed: false,
      imputedVariables: []
    },
    resistance: {
      hasRebellion: true,
      rebellionStage: 'African Coast',
      description: 'Insurrection suppressed while loading off Cape Coast Castle.'
    },
    outcomes: {
      fateOfCaptives: 'Sold at public auction in Kingston',
      fateOfVessel: 'Completed voyage; immortalized in Clarkson 1789 abolitionist print',
      africanResistanceFlag: true,
      slaveTradeAbolitionPeriod: 'Pre-1808 Legal'
    },
    provenance: {
      slaveVoyagesId: 80666,
      datasetVersion: '2024.1',
      sourceCitations: ['House of Commons Sessional Papers (1789), Evidence on the Slave Trade, Vol. 68.', 'TNA UK, CO 137/88.'],
      sourceDocumentUrl: 'https://api.slavevoyages.org/voyages/80666',
      archiveReference: 'HC-SP-1789-V68',
      retrievedAt: '2026-08-27',
      epistemicStatus: 'Observed'
    }
  },
  {
    id: 'sv-003',
    voyageNumber: 1003,
    database: 'transatlantic',
    vessel: {
      name: 'La Marie-Séraphique',
      rig: 'Brigantin / Two-masted Snow',
      tonnage: 150,
      tonnageType: 'Tonneaux de Mer',
      constructionPlace: 'Nantes, France',
      owner: 'Jacques Gruel',
      captain: 'Jean-Baptiste Fautrel-Gaugy'
    },
    dates: {
      departureYear: 1769,
      departureDate: '1769-02-25',
      embarkationDate: '1769-06-15',
      disembarkationDate: '1769-09-12',
      middlePassageDays: 68
    },
    carrier: {
      nationality: 'France',
      flag: '🇫🇷',
      flagIso2: 'FR'
    },
    itinerary: {
      portOfDeparture: { name: 'Nantes', region: 'Europe / Atlantic Islands', country: 'France', lat: 47.2184, lng: -1.5536 },
      principalPlaceOfSlavePurchase: { name: 'Loango / Cabinda', region: 'West Central Africa', country: 'Angola', lat: -5.5583, lng: 12.1950 },
      principalPlaceOfSlaveLanding: { name: 'Cap-Français (Cap-Haïtien)', region: 'French Caribbean', country: 'Saint-Domingue (Haiti)', lat: 19.7595, lng: -72.2008 },
      portOfArrival: { name: 'Cap-Français', region: 'French Caribbean', country: 'Saint-Domingue (Haiti)', lat: 19.7595, lng: -72.2008 }
    },
    enslaved: {
      embarkedObserved: 312,
      embarkedImputed: 312,
      disembarkedObserved: 284,
      disembarkedImputed: 284,
      mortalityObserved: 28,
      mortalityRateImputed: 8.97,
      maleRatio: 61.0,
      femaleRatio: 39.0,
      childRatio: 22.0,
      adultRatio: 78.0,
      isImputed: false,
      imputedVariables: []
    },
    resistance: {
      hasRebellion: false
    },
    outcomes: {
      fateOfCaptives: 'Purchased for northern plain sugar habitations',
      fateOfVessel: 'Returned to Nantes with sugar, indigo and coffee',
      africanResistanceFlag: false,
      slaveTradeAbolitionPeriod: 'Pre-1808 Legal'
    },
    provenance: {
      slaveVoyagesId: 30784,
      datasetVersion: '2024.1',
      sourceCitations: ['Musée d\'Histoire de Nantes, Château des ducs de Bretagne, Fonds Marie-Séraphique, Inv. 984.7.1.'],
      sourceDocumentUrl: 'https://api.slavevoyages.org/voyages/30784',
      archiveReference: 'MHN-MS-984',
      retrievedAt: '2026-08-27',
      epistemicStatus: 'Observed'
    }
  },
  {
    id: 'sv-004',
    voyageNumber: 1004,
    database: 'transatlantic',
    vessel: {
      name: 'São José Paquete de Africa',
      rig: 'Nau Mercante',
      tonnage: 210,
      tonnageType: 'Toneladas',
      constructionPlace: 'Porto, Portugal',
      owner: 'António Pereira Silva',
      captain: 'Manuel João Pereira'
    },
    dates: {
      departureYear: 1794,
      departureDate: '1794-04-27',
      embarkationDate: '1794-11-28',
      disembarkationDate: '1794-12-27',
      middlePassageDays: 30
    },
    carrier: {
      nationality: 'Portugal / Brazil',
      flag: '🇵🇹',
      flagIso2: 'PT'
    },
    itinerary: {
      portOfDeparture: { name: 'Lisbon', region: 'Europe / Atlantic Islands', country: 'Portugal', lat: 38.7223, lng: -9.1393 },
      principalPlaceOfSlavePurchase: { name: 'Mozambique Island / Quelimane', region: 'Southeast Africa & Indian Ocean', country: 'Mozambique', lat: -15.0342, lng: 40.7358 },
      principalPlaceOfSlaveLanding: { name: 'Maringouin / Cape Town (Shipwrecked)', region: 'Southern Africa', country: 'South Africa', lat: -33.9576, lng: 18.3756 },
      portOfArrival: { name: 'Intended: Rio de Janeiro', region: 'Brazil', country: 'Brazil', lat: -22.9068, lng: -43.1729 }
    },
    enslaved: {
      embarkedObserved: 512,
      embarkedImputed: 512,
      disembarkedObserved: 298,
      disembarkedImputed: 298,
      mortalityObserved: 214,
      mortalityRateImputed: 41.80,
      maleRatio: 67.0,
      femaleRatio: 33.0,
      childRatio: 25.0,
      adultRatio: 75.0,
      isImputed: false,
      imputedVariables: []
    },
    resistance: {
      hasRebellion: false
    },
    outcomes: {
      fateOfCaptives: '212 drowned in shipwreck off Clifton Beach, Cape Town; 298 survivors sold into local servitude',
      fateOfVessel: 'Wrecked in gale near Camps Bay, Cape Town (discovered by archaeological team 2015)',
      africanResistanceFlag: false,
      slaveTradeAbolitionPeriod: 'Pre-1808 Legal'
    },
    provenance: {
      slaveVoyagesId: 46199,
      datasetVersion: '2024.1',
      sourceCitations: ['Western Cape Archives and Records Service (Cape Town), 1/CT 6/11.', 'Slave Wrecks Project Smithsonian.'],
      sourceDocumentUrl: 'https://api.slavevoyages.org/voyages/46199',
      archiveReference: 'WCARS-CT-6-11',
      retrievedAt: '2026-08-27',
      epistemicStatus: 'Observed'
    }
  },
  {
    id: 'sv-005',
    voyageNumber: 1005,
    database: 'transatlantic',
    vessel: {
      name: 'La Amistad',
      rig: 'Schooner / Goleta',
      tonnage: 120,
      tonnageType: 'Cuban Builder Measure',
      constructionPlace: 'Baltimore / Havana',
      owner: 'Ramón Ferrer / José Ruiz / Pedro Montez',
      captain: 'Ramón Ferrer'
    },
    dates: {
      departureYear: 1839,
      departureDate: '1839-06-28',
      embarkationDate: '1839-06-28',
      disembarkationDate: '1839-08-26',
      middlePassageDays: 59
    },
    carrier: {
      nationality: 'Spain / Uruguay',
      flag: '🇪🇸',
      flagIso2: 'ES'
    },
    itinerary: {
      portOfDeparture: { name: 'Havana', region: 'Spanish Americas', country: 'Cuba', lat: 23.1136, lng: -82.3666 },
      principalPlaceOfSlavePurchase: { name: 'Gallinas / Lomboko (Transferred in Havana)', region: 'Sierra Leone', country: 'Sierra Leone', lat: 7.0255, lng: -11.6028 },
      principalPlaceOfSlaveLanding: { name: 'Intended: Puerto Príncipe (Camagüey); Landed: Long Island / New Haven', region: 'Mainland North America (USA)', country: 'United States', lat: 41.3083, lng: -72.9279 },
      portOfArrival: { name: 'New Haven, Connecticut', region: 'Mainland North America (USA)', country: 'United States', lat: 41.3083, lng: -72.9279 }
    },
    enslaved: {
      embarkedObserved: 53,
      embarkedImputed: 53,
      disembarkedObserved: 49,
      disembarkedImputed: 49,
      mortalityObserved: 4,
      mortalityRateImputed: 7.55,
      maleRatio: 79.2,
      femaleRatio: 20.8,
      childRatio: 7.5,
      adultRatio: 92.5,
      isImputed: false,
      imputedVariables: []
    },
    resistance: {
      hasRebellion: true,
      rebellionStage: 'Middle Passage',
      description: 'Famous revolt led by Sengbe Pieh (Joseph Cinqué); captain killed; Africans declared free by US Supreme Court in 1841.'
    },
    outcomes: {
      fateOfCaptives: 'Freed by US Supreme Court ruling (United States v. The Amistad, 1841); 35 survivors repatriated to Sierra Leone 1842',
      fateOfVessel: 'Impounded by US Revenue Cutter Washington',
      africanResistanceFlag: true,
      slaveTradeAbolitionPeriod: 'Suppression Era'
    },
    provenance: {
      slaveVoyagesId: 900234,
      datasetVersion: '2024.1',
      sourceCitations: ['US Supreme Court Reports, 40 U.S. (15 Pet.) 518 (1841).', 'Yale University Special Collections.'],
      sourceDocumentUrl: 'https://api.slavevoyages.org/voyages/900234',
      archiveReference: 'USSC-40-US-518',
      retrievedAt: '2026-08-27',
      epistemicStatus: 'Observed'
    }
  },
  {
    id: 'sv-006',
    voyageNumber: 1006,
    database: 'transatlantic',
    vessel: {
      name: 'Clotilda',
      rig: 'Two-masted Schooner',
      tonnage: 120,
      tonnageType: 'Customhouse Measure',
      constructionPlace: 'Mobile, Alabama',
      owner: 'Timothy Meaher',
      captain: 'William Foster'
    },
    dates: {
      departureYear: 1860,
      departureDate: '1860-03-04',
      embarkationDate: '1860-05-15',
      disembarkationDate: '1860-07-09',
      middlePassageDays: 45
    },
    carrier: {
      nationality: 'United States',
      flag: '🇺🇸',
      flagIso2: 'US'
    },
    itinerary: {
      portOfDeparture: { name: 'Mobile', region: 'Mainland North America (USA)', country: 'United States', lat: 30.6954, lng: -88.0399 },
      principalPlaceOfSlavePurchase: { name: 'Ouidah (Whydah)', region: 'Bight of Benin', country: 'Benin', lat: 6.3631, lng: 2.0851 },
      principalPlaceOfSlaveLanding: { name: 'Mobile Bay', region: 'Mainland North America (USA)', country: 'United States', lat: 30.6954, lng: -88.0399 },
      portOfArrival: { name: 'Mobile, Alabama', region: 'Mainland North America (USA)', country: 'United States', lat: 30.6954, lng: -88.0399 }
    },
    enslaved: {
      embarkedObserved: 110,
      embarkedImputed: 110,
      disembarkedObserved: 110,
      disembarkedImputed: 110,
      mortalityObserved: 2,
      mortalityRateImputed: 1.82,
      maleRatio: 52.0,
      femaleRatio: 48.0,
      childRatio: 42.0,
      adultRatio: 58.0,
      isImputed: false,
      imputedVariables: []
    },
    resistance: {
      hasRebellion: false
    },
    outcomes: {
      fateOfCaptives: 'Enslaved in Alabama; post-emancipation founded Africatown (Cudjo Lewis / Oluale Kossola oral histories)',
      fateOfVessel: 'Burned and scuttled in Mobile River to destroy illicit evidence; wreck identified 2019',
      africanResistanceFlag: false,
      slaveTradeAbolitionPeriod: 'Suppression Era'
    },
    provenance: {
      slaveVoyagesId: 49832,
      datasetVersion: '2024.1',
      sourceCitations: ['Foster Journal (1860), Mobile Historical Society.', 'Zora Neale Hurston, Barracoon (1927).'],
      sourceDocumentUrl: 'https://api.slavevoyages.org/voyages/49832',
      archiveReference: 'MHS-FJ-1860',
      retrievedAt: '2026-08-27',
      epistemicStatus: 'Observed'
    }
  },
  {
    id: 'sv-007',
    voyageNumber: 1007,
    database: 'transatlantic',
    vessel: {
      name: 'Zong (originally Zorg)',
      rig: 'Square-stern Ship',
      tonnage: 110,
      tonnageType: 'Dutch Register Tonnage',
      constructionPlace: 'Middelburg, Netherlands',
      owner: 'William Gregson & Sons',
      captain: 'Luke Collingwood'
    },
    dates: {
      departureYear: 1781,
      departureDate: '1781-08-18',
      embarkationDate: '1781-09-06',
      disembarkationDate: '1781-12-22',
      middlePassageDays: 108
    },
    carrier: {
      nationality: 'Great Britain',
      flag: '🇬🇧',
      flagIso2: 'GB'
    },
    itinerary: {
      portOfDeparture: { name: 'Liverpool', region: 'Europe / Atlantic Islands', country: 'Great Britain', lat: 53.4084, lng: -2.9916 },
      principalPlaceOfSlavePurchase: { name: 'Cape Coast / Accra', region: 'Gold Coast', country: 'Ghana', lat: 5.1054, lng: -1.2466 },
      principalPlaceOfSlaveLanding: { name: 'Black River', region: 'British Caribbean', country: 'Jamaica', lat: 18.0264, lng: -77.8487 },
      portOfArrival: { name: 'Black River', region: 'British Caribbean', country: 'Jamaica', lat: 18.0264, lng: -77.8487 }
    },
    enslaved: {
      embarkedObserved: 442,
      embarkedImputed: 442,
      disembarkedObserved: 208,
      disembarkedImputed: 208,
      mortalityObserved: 234,
      mortalityRateImputed: 52.94,
      maleRatio: 63.0,
      femaleRatio: 37.0,
      childRatio: 19.0,
      adultRatio: 81.0,
      isImputed: false,
      imputedVariables: []
    },
    resistance: {
      hasRebellion: false
    },
    outcomes: {
      fateOfCaptives: '133+ enslaved Africans deliberately thrown overboard alive by crew to claim insurance (Gregson v Gilbert 1783)',
      fateOfVessel: 'Condemned in Jamaica',
      africanResistanceFlag: false,
      slaveTradeAbolitionPeriod: 'Pre-1808 Legal'
    },
    provenance: {
      slaveVoyagesId: 84107,
      datasetVersion: '2024.1',
      sourceCitations: ['Court of King\'s Bench, Gregson v. Gilbert (1783) 3 Dougl 232.', 'Equiano Papers.'],
      sourceDocumentUrl: 'https://api.slavevoyages.org/voyages/84107',
      archiveReference: 'KB-GVG-1783',
      retrievedAt: '2026-08-27',
      epistemicStatus: 'Observed'
    }
  },
  {
    id: 'sv-008',
    voyageNumber: 1008,
    database: 'transatlantic',
    vessel: {
      name: 'Brilhante',
      rig: 'Bergantim',
      tonnage: 195,
      tonnageType: 'Toneladas Brasileiras',
      constructionPlace: 'Santos, Brazil',
      owner: 'Manoel Pinto da Fonseca Syndicate',
      captain: 'Joaquim Gonçalves da Silva'
    },
    dates: {
      departureYear: 1848,
      departureDate: '1848-02-10',
      embarkationDate: '1848-04-18',
      disembarkationDate: '1848-06-02',
      middlePassageDays: 45
    },
    carrier: {
      nationality: 'Portugal / Brazil',
      flag: '🇧🇷',
      flagIso2: 'BR'
    },
    itinerary: {
      portOfDeparture: { name: 'Rio de Janeiro', region: 'Brazil', country: 'Brazil', lat: -22.9068, lng: -43.1729 },
      principalPlaceOfSlavePurchase: { name: 'Benguela', region: 'West Central Africa', country: 'Angola', lat: -12.5763, lng: 13.4055 },
      principalPlaceOfSlaveLanding: { name: 'Praia do Flamengo (Illicit Night Landing)', region: 'Brazil', country: 'Brazil', lat: -22.9290, lng: -43.1750 },
      portOfArrival: { name: 'Rio de Janeiro', region: 'Brazil', country: 'Brazil', lat: -22.9068, lng: -43.1729 }
    },
    enslaved: {
      embarkedObserved: undefined,
      embarkedImputed: 480,
      disembarkedObserved: 428,
      disembarkedImputed: 428,
      mortalityObserved: undefined,
      mortalityRateImputed: 10.83,
      maleRatio: 68.0,
      femaleRatio: 32.0,
      childRatio: 34.0,
      adultRatio: 66.0,
      isImputed: true,
      imputedVariables: ['embarked', 'mortality']
    },
    resistance: {
      hasRebellion: false
    },
    outcomes: {
      fateOfCaptives: 'Smuggled to Paraíba Valley coffee fazendas',
      fateOfVessel: 'Operated clandestinely under Brazilian coastal flag',
      africanResistanceFlag: false,
      slaveTradeAbolitionPeriod: 'Post-1808 Illicit'
    },
    provenance: {
      slaveVoyagesId: 48123,
      datasetVersion: '2024.1',
      sourceCitations: ['British and Foreign State Papers (1849), Vol. 38, Correspondence with British Commissioners at Rio de Janeiro.'],
      sourceDocumentUrl: 'https://api.slavevoyages.org/voyages/48123',
      archiveReference: 'BFSP-1849-V38',
      retrievedAt: '2026-08-27',
      epistemicStatus: 'Imputed Values Included'
    }
  },
  {
    id: 'sv-009',
    voyageNumber: 1009,
    database: 'transatlantic',
    vessel: {
      name: 'De Vrouw Elisabeth',
      rig: 'Snow / Snauw',
      tonnage: 175,
      tonnageType: 'Dutch Lasten',
      constructionPlace: 'Amsterdam, Netherlands',
      owner: 'Middelburgsche Commercie Compagnie (MCC)',
      captain: 'Jan Menkenveld'
    },
    dates: {
      departureYear: 1754,
      departureDate: '1754-06-12',
      embarkationDate: '1754-10-04',
      disembarkationDate: '1755-02-18',
      middlePassageDays: 82
    },
    carrier: {
      nationality: 'Netherlands',
      flag: '🇳🇱',
      flagIso2: 'NL'
    },
    itinerary: {
      portOfDeparture: { name: 'Middelburg', region: 'Europe / Atlantic Islands', country: 'Netherlands', lat: 51.5000, lng: 3.6139 },
      principalPlaceOfSlavePurchase: { name: 'Elmina / Little Popo', region: 'Gold Coast', country: 'Ghana / Togo', lat: 5.0833, lng: -1.3500 },
      principalPlaceOfSlaveLanding: { name: 'Paramaribo', region: 'Dutch Caribbean & Guianas', country: 'Suriname', lat: 5.8520, lng: -55.2038 },
      portOfArrival: { name: 'Paramaribo', region: 'Dutch Caribbean & Guianas', country: 'Suriname', lat: 5.8520, lng: -55.2038 }
    },
    enslaved: {
      embarkedObserved: 340,
      embarkedImputed: 340,
      disembarkedObserved: 292,
      disembarkedImputed: 292,
      mortalityObserved: 48,
      mortalityRateImputed: 14.12,
      maleRatio: 60.0,
      femaleRatio: 40.0,
      childRatio: 16.0,
      adultRatio: 84.0,
      isImputed: false,
      imputedVariables: []
    },
    resistance: {
      hasRebellion: true,
      rebellionStage: 'Middle Passage',
      description: 'Attempted uprising off the coast of Surinam quelled with loss of 6 captives.'
    },
    outcomes: {
      fateOfCaptives: 'Sold to sugar and coffee plantations along the Commewijne River',
      fateOfVessel: 'Returned to Zeeland with sugar cargo',
      africanResistanceFlag: true,
      slaveTradeAbolitionPeriod: 'Pre-1808 Legal'
    },
    provenance: {
      slaveVoyagesId: 10564,
      datasetVersion: '2024.1',
      sourceCitations: ['Zeeuws Archief (Middelburg), MCC Archief 20.1.'],
      sourceDocumentUrl: 'https://api.slavevoyages.org/voyages/10564',
      archiveReference: 'ZA-MCC-20-1',
      retrievedAt: '2026-08-27',
      epistemicStatus: 'Observed'
    }
  }
];
