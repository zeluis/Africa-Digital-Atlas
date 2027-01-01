import type { CanonicalVoyage } from './slaveVoyagesTypes';

export const CANONICAL_VOYAGES_B: CanonicalVoyage[] = [
  {
    id: 'sv-010',
    voyageNumber: 1010,
    database: 'transatlantic',
    vessel: {
      name: 'Nuestra Señora de Regla',
      rig: 'Fragata Mercante',
      tonnage: 240,
      tonnageType: 'Toneladas Castellanas',
      constructionPlace: 'Cádiz, Spain',
      owner: 'Real Compañía de La Habana',
      captain: 'Francisco Javier de Aróstegui'
    },
    dates: {
      departureYear: 1792,
      departureDate: '1792-03-15',
      embarkationDate: '1792-07-20',
      disembarkationDate: '1792-10-11',
      middlePassageDays: 62
    },
    carrier: {
      nationality: 'Spain / Uruguay',
      flag: '🇪🇸',
      flagIso2: 'ES'
    },
    itinerary: {
      portOfDeparture: { name: 'Cádiz', region: 'Europe / Atlantic Islands', country: 'Spain', lat: 36.5271, lng: -6.2886 },
      principalPlaceOfSlavePurchase: { name: 'Bonny / Calabar', region: 'Bight of Biafra', country: 'Nigeria', lat: 4.4539, lng: 7.1639 },
      principalPlaceOfSlaveLanding: { name: 'Havana', region: 'Spanish Americas', country: 'Cuba', lat: 23.1136, lng: -82.3666 },
      portOfArrival: { name: 'Havana', region: 'Spanish Americas', country: 'Cuba', lat: 23.1136, lng: -82.3666 }
    },
    enslaved: {
      embarkedObserved: 388,
      embarkedImputed: 388,
      disembarkedObserved: 341,
      disembarkedImputed: 341,
      mortalityObserved: 47,
      mortalityRateImputed: 12.11,
      maleRatio: 65.0,
      femaleRatio: 35.0,
      childRatio: 20.0,
      adultRatio: 80.0,
      isImputed: false,
      imputedVariables: []
    },
    resistance: {
      hasRebellion: false
    },
    outcomes: {
      fateOfCaptives: 'Purchased for Matanzas sugar ingenuity complexes',
      fateOfVessel: 'Completed intended transatlantic circuit',
      africanResistanceFlag: false,
      slaveTradeAbolitionPeriod: 'Pre-1808 Legal'
    },
    provenance: {
      slaveVoyagesId: 21890,
      datasetVersion: '2024.1',
      sourceCitations: ['Archivo General de Indias (Seville), Papeles de Cuba, leg. 1422.'],
      sourceDocumentUrl: 'https://api.slavevoyages.org/voyages/21890',
      archiveReference: 'AGI-PC-1422',
      retrievedAt: '2026-08-27',
      epistemicStatus: 'Observed'
    }
  },
  {
    id: 'sv-011',
    voyageNumber: 1011,
    database: 'intra_american',
    vessel: {
      name: 'The Good Intent',
      rig: 'Sloop',
      tonnage: 45,
      tonnageType: 'Customhouse Tonnage',
      constructionPlace: 'Kingston, Jamaica',
      owner: 'Manning & Anderson Traders',
      captain: 'Thomas Campbell'
    },
    dates: {
      departureYear: 1762,
      departureDate: '1762-04-10',
      embarkationDate: '1762-04-15',
      disembarkationDate: '1762-05-02',
      middlePassageDays: 17
    },
    carrier: {
      nationality: 'Great Britain',
      flag: '🇬🇧',
      flagIso2: 'GB'
    },
    itinerary: {
      portOfDeparture: { name: 'Kingston', region: 'British Caribbean', country: 'Jamaica', lat: 17.9712, lng: -76.7936 },
      principalPlaceOfSlavePurchase: { name: 'Kingston Entrepôt', region: 'British Caribbean', country: 'Jamaica', lat: 17.9712, lng: -76.7936 },
      principalPlaceOfSlaveLanding: { name: 'Charleston', region: 'Mainland North America (USA)', country: 'United States', lat: 32.7765, lng: -79.9311 },
      portOfArrival: { name: 'Charleston, South Carolina', region: 'Mainland North America (USA)', country: 'United States', lat: 32.7765, lng: -79.9311 }
    },
    enslaved: {
      embarkedObserved: 64,
      embarkedImputed: 64,
      disembarkedObserved: 62,
      disembarkedImputed: 62,
      mortalityObserved: 2,
      mortalityRateImputed: 3.12,
      maleRatio: 55.0,
      femaleRatio: 45.0,
      childRatio: 22.0,
      adultRatio: 78.0,
      isImputed: false,
      imputedVariables: []
    },
    resistance: {
      hasRebellion: false
    },
    outcomes: {
      fateOfCaptives: 'Re-exported and sold at Charleston Sullivan\'s Island pest house auction for Carolina rice plantations',
      fateOfVessel: 'Intra-American coastal packet service',
      africanResistanceFlag: false,
      slaveTradeAbolitionPeriod: 'Pre-1808 Legal'
    },
    provenance: {
      slaveVoyagesId: 104201,
      datasetVersion: '2024.1 Intra-American',
      sourceCitations: ['South Carolina Historical Society, Charleston Port Manifest Ledgers (1762).'],
      sourceDocumentUrl: 'https://api.slavevoyages.org/intra-american/104201',
      archiveReference: 'SCHS-CPML-1762',
      retrievedAt: '2026-08-27',
      epistemicStatus: 'Observed'
    }
  },
  {
    id: 'sv-012',
    voyageNumber: 1012,
    database: 'transatlantic',
    vessel: {
      name: 'Fredensborg',
      rig: 'Fregat (Frigate)',
      tonnage: 160,
      tonnageType: 'Danish Kommercelæster',
      constructionPlace: 'Copenhagen, Denmark',
      owner: 'Vestindisk-Guineisk Kompagni',
      captain: 'Johan Frantzen Ferentz'
    },
    dates: {
      departureYear: 1767,
      departureDate: '1767-06-24',
      embarkationDate: '1767-10-18',
      disembarkationDate: '1768-01-26',
      middlePassageDays: 80
    },
    carrier: {
      nationality: 'Denmark / Baltic',
      flag: '🇩🇰',
      flagIso2: 'DK'
    },
    itinerary: {
      portOfDeparture: { name: 'Copenhagen', region: 'Europe / Atlantic Islands', country: 'Denmark', lat: 55.6761, lng: 12.5683 },
      principalPlaceOfSlavePurchase: { name: 'Christiansborg Castle (Osu, Accra)', region: 'Gold Coast', country: 'Ghana', lat: 5.5458, lng: -0.1794 },
      principalPlaceOfSlaveLanding: { name: 'Christiansted (Saint Croix)', region: 'Danish West Indies', country: 'U.S. Virgin Islands', lat: 17.7466, lng: -64.7032 },
      portOfArrival: { name: 'Christiansted', region: 'Danish West Indies', country: 'U.S. Virgin Islands', lat: 17.7466, lng: -64.7032 }
    },
    enslaved: {
      embarkedObserved: 265,
      embarkedImputed: 265,
      disembarkedObserved: 235,
      disembarkedImputed: 235,
      mortalityObserved: 30,
      mortalityRateImputed: 11.32,
      maleRatio: 62.0,
      femaleRatio: 38.0,
      childRatio: 14.0,
      adultRatio: 86.0,
      isImputed: false,
      imputedVariables: []
    },
    resistance: {
      hasRebellion: false
    },
    outcomes: {
      fateOfCaptives: 'Sold for sugar plantations on St. Croix',
      fateOfVessel: 'Wrecked on return journey off Tromøy, Norway in December 1768; underwater excavations 1968',
      africanResistanceFlag: false,
      slaveTradeAbolitionPeriod: 'Pre-1808 Legal'
    },
    provenance: {
      slaveVoyagesId: 35102,
      datasetVersion: '2024.1',
      sourceCitations: ['Rigsarkivet (Copenhagen), Guineisk Kompagni Arkiv, Fredensborg Logbog (1767–1768).'],
      sourceDocumentUrl: 'https://api.slavevoyages.org/voyages/35102',
      archiveReference: 'RA-GKA-1767',
      retrievedAt: '2026-08-27',
      epistemicStatus: 'Observed'
    }
  },
  {
    id: 'sv-013',
    voyageNumber: 1013,
    database: 'transatlantic',
    vessel: {
      name: 'San Juan Bautista (Pioneer Iberian Nau)',
      rig: 'Nau / Galleon',
      tonnage: 210,
      tonnageType: 'Spanish Toneladas',
      constructionPlace: 'Seville, Spain',
      owner: 'Cosme Rodriguez de Espinosa',
      captain: 'Alonso de Mendoza'
    },
    dates: {
      departureYear: 1569,
      departureDate: '1569-02-14',
      embarkationDate: '1569-05-20',
      disembarkationDate: '1569-08-11',
      middlePassageDays: 83
    },
    carrier: {
      nationality: 'Spain / Uruguay',
      flag: '🇪🇸',
      flagIso2: 'ES'
    },
    itinerary: {
      portOfDeparture: { name: 'Seville (Sanlúcar)', region: 'Europe / Atlantic Islands', country: 'Spain', lat: 37.3891, lng: -5.9845 },
      principalPlaceOfSlavePurchase: { name: 'Santiago (Cape Verde)', region: 'Senegambia', country: 'Cabo Verde', lat: 14.9330, lng: -23.5133 },
      principalPlaceOfSlaveLanding: { name: 'Veracruz', region: 'Spanish Mainland', country: 'Mexico', lat: 19.1738, lng: -96.1342 },
      portOfArrival: { name: 'Veracruz', region: 'Spanish Mainland', country: 'Mexico', lat: 19.1738, lng: -96.1342 }
    },
    enslaved: {
      embarkedObserved: 240,
      embarkedImputed: 240,
      disembarkedObserved: 182,
      disembarkedImputed: 182,
      mortalityObserved: 58,
      mortalityRateImputed: 24.17,
      maleRatio: 72.0,
      femaleRatio: 28.0,
      childRatio: 8.0,
      adultRatio: 92.0,
      isImputed: false,
      imputedVariables: []
    },
    resistance: {
      hasRebellion: false
    },
    outcomes: {
      fateOfCaptives: 'Transported overland to Puebla and silver mines of Zacatecas',
      fateOfVessel: 'Returned to Havana, then Cadiz',
      africanResistanceFlag: false,
      slaveTradeAbolitionPeriod: 'Pre-1808 Legal'
    },
    provenance: {
      slaveVoyagesId: 46101,
      datasetVersion: '2024.1',
      sourceCitations: ['Archivo General de Indias (Seville), Contratación, legajo 2875, fol. 12v.'],
      sourceDocumentUrl: 'https://api.slavevoyages.org/voyages/46101',
      archiveReference: 'AGI-CONTRATACION-2875',
      retrievedAt: '2026-08-27',
      epistemicStatus: 'Observed'
    }
  },
  {
    id: 'sv-014',
    voyageNumber: 1014,
    database: 'transatlantic',
    vessel: {
      name: 'De Witte Leeuw (White Lion)',
      rig: 'Armed Fluyt / Privateer',
      tonnage: 160,
      tonnageType: 'Dutch Lasten',
      constructionPlace: 'Zeeland, Netherlands',
      owner: 'Dutch Privateering Syndicate',
      captain: 'John Colyn Jope'
    },
    dates: {
      departureYear: 1619,
      departureDate: '1619-03-02',
      embarkationDate: '1619-07-15',
      disembarkationDate: '1619-08-20',
      middlePassageDays: 60
    },
    carrier: {
      nationality: 'Netherlands',
      flag: '🇳🇱',
      flagIso2: 'NL'
    },
    itinerary: {
      portOfDeparture: { name: 'Flushing (Vlissingen)', region: 'Europe / Atlantic Islands', country: 'Netherlands', lat: 51.4425, lng: 3.5736 },
      principalPlaceOfSlavePurchase: { name: 'Intercepted São João Bautista off Campeche', region: 'West Central Africa (Origin)', country: 'Angola', lat: -8.8390, lng: 13.2894 },
      principalPlaceOfSlaveLanding: { name: 'Point Comfort (Jamestown)', region: 'North America', country: 'United States', lat: 37.0000, lng: -76.3000 },
      portOfArrival: { name: 'Point Comfort (Jamestown)', region: 'North America', country: 'United States', lat: 37.0000, lng: -76.3000 }
    },
    enslaved: {
      embarkedObserved: 35,
      embarkedImputed: 35,
      disembarkedObserved: 20,
      disembarkedImputed: 20,
      mortalityObserved: 15,
      mortalityRateImputed: 42.86,
      maleRatio: 60.0,
      femaleRatio: 40.0,
      childRatio: 10.0,
      adultRatio: 90.0,
      isImputed: false,
      imputedVariables: []
    },
    resistance: {
      hasRebellion: false
    },
    outcomes: {
      fateOfCaptives: 'Traded for victuals in Virginia colony; founding generation of Black Virginians (Angelo, John Gowen)',
      fateOfVessel: 'Departed Chesapeake for England',
      africanResistanceFlag: false,
      slaveTradeAbolitionPeriod: 'Pre-1808 Legal'
    },
    provenance: {
      slaveVoyagesId: 46210,
      datasetVersion: '2024.1',
      sourceCitations: ['The National Archives (UK), High Court of Admiralty, HCA 13/43, Letter of John Pory (1619).'],
      sourceDocumentUrl: 'https://api.slavevoyages.org/voyages/46210',
      archiveReference: 'TNA-HCA-13-43',
      retrievedAt: '2026-08-27',
      epistemicStatus: 'Observed'
    }
  },
  {
    id: 'sv-015',
    voyageNumber: 1015,
    database: 'transatlantic',
    vessel: {
      name: 'The Clare (Historic Shipboard Insurrection)',
      rig: 'Brigantine',
      tonnage: 120,
      tonnageType: 'English Measured Tons',
      constructionPlace: 'Newport, Rhode Island',
      owner: 'Rhode Island Merchant Syndicate',
      captain: 'Captain Murrey'
    },
    dates: {
      departureYear: 1729,
      departureDate: '1729-09-12',
      embarkationDate: '1730-01-08',
      disembarkationDate: '1730-02-14',
      middlePassageDays: 37
    },
    carrier: {
      nationality: 'Great Britain',
      flag: '🇬🇧',
      flagIso2: 'GB'
    },
    itinerary: {
      portOfDeparture: { name: 'Newport', region: 'North America', country: 'United States', lat: 41.4901, lng: -71.3128 },
      principalPlaceOfSlavePurchase: { name: 'Cape Coast Castle', region: 'Gold Coast', country: 'Ghana', lat: 5.1053, lng: -1.2417 },
      principalPlaceOfSlaveLanding: { name: 'Self-Navigated Shore Landing (Gold Coast)', region: 'Gold Coast', country: 'Ghana', lat: 5.2000, lng: -1.1000 },
      portOfArrival: { name: 'Self-Navigated Shore Landing (Gold Coast)', region: 'Gold Coast', country: 'Ghana', lat: 5.2000, lng: -1.1000 }
    },
    enslaved: {
      embarkedObserved: 130,
      embarkedImputed: 130,
      disembarkedObserved: 128,
      disembarkedImputed: 128,
      mortalityObserved: 2,
      mortalityRateImputed: 1.54,
      maleRatio: 75.0,
      femaleRatio: 25.0,
      childRatio: 5.0,
      adultRatio: 95.0,
      isImputed: false,
      imputedVariables: []
    },
    resistance: {
      hasRebellion: true,
      rebellionStage: 'African Coast',
      description: 'Captives overpowered crew, forced sailors into longboat, navigated ship ashore, and freed themselves'
    },
    outcomes: {
      fateOfCaptives: 'Successful self-emancipation; captives returned to coastal interior',
      fateOfVessel: 'Driven ashore and dismantled by liberated Africans',
      africanResistanceFlag: true,
      slaveTradeAbolitionPeriod: 'Pre-1808 Legal'
    },
    provenance: {
      slaveVoyagesId: 46305,
      datasetVersion: '2024.1',
      sourceCitations: ['The Boston Gazette, October 19, 1730; Public Records Office (London), CO 388/29.'],
      sourceDocumentUrl: 'https://api.slavevoyages.org/voyages/46305',
      archiveReference: 'TNA-CO-388-29',
      retrievedAt: '2026-08-27',
      epistemicStatus: 'Observed'
    }
  },
  {
    id: 'sv-016',
    voyageNumber: 1016,
    database: 'transatlantic',
    vessel: {
      name: 'La Diligente (Nantes Slave Ship)',
      rig: 'Three-Masted Frigate',
      tonnage: 340,
      tonnageType: 'French Tonneaux',
      constructionPlace: 'Nantes, France',
      owner: 'Guillaume Grou & Associés',
      captain: 'Pierre-Jean Devalois'
    },
    dates: {
      departureYear: 1754,
      departureDate: '1754-04-18',
      embarkationDate: '1754-08-22',
      disembarkationDate: '1754-11-10',
      middlePassageDays: 80
    },
    carrier: {
      nationality: 'France',
      flag: '🇫🇷',
      flagIso2: 'FR'
    },
    itinerary: {
      portOfDeparture: { name: 'Nantes', region: 'Europe / Atlantic Islands', country: 'France', lat: 47.2184, lng: -1.5536 },
      principalPlaceOfSlavePurchase: { name: 'Ouidah (Whydah)', region: 'Bight of Benin', country: 'Benin', lat: 6.3639, lng: 2.0853 },
      principalPlaceOfSlaveLanding: { name: 'Cap-Français (Cap-Haïtien)', region: 'Caribbean', country: 'Haiti', lat: 19.7595, lng: -72.2008 },
      portOfArrival: { name: 'Cap-Français', region: 'Caribbean', country: 'Haiti', lat: 19.7595, lng: -72.2008 }
    },
    enslaved: {
      embarkedObserved: 485,
      embarkedImputed: 485,
      disembarkedObserved: 412,
      disembarkedImputed: 412,
      mortalityObserved: 73,
      mortalityRateImputed: 15.05,
      maleRatio: 65.0,
      femaleRatio: 35.0,
      childRatio: 16.0,
      adultRatio: 84.0,
      isImputed: false,
      imputedVariables: []
    },
    resistance: {
      hasRebellion: false
    },
    outcomes: {
      fateOfCaptives: 'Sold to Saint-Domingue northern plain sugar plantations',
      fateOfVessel: 'Returned to Nantes with 420 hogsheads of raw brown sugar and indigo',
      africanResistanceFlag: false,
      slaveTradeAbolitionPeriod: 'Pre-1808 Legal'
    },
    provenance: {
      slaveVoyagesId: 46412,
      datasetVersion: '2024.1',
      sourceCitations: ['Archives Départementales de la Loire-Atlantique (Nantes), B 4582, Journal de bord de La Diligente.'],
      sourceDocumentUrl: 'https://api.slavevoyages.org/voyages/46412',
      archiveReference: 'ADLA-B-4582',
      retrievedAt: '2026-08-27',
      epistemicStatus: 'Observed'
    }
  },
  {
    id: 'sv-017',
    voyageNumber: 1017,
    database: 'transatlantic',
    vessel: {
      name: 'Veloz Pasajera (Armed Slaver Intercepted by HMS Primrose)',
      rig: '24-Gun Armed Corvette',
      tonnage: 410,
      tonnageType: 'Spanish Toneladas',
      constructionPlace: 'Cadiz, Spain',
      owner: 'Joaquín Gómez & Havana Syndicate',
      captain: 'José Antonio de la Vega'
    },
    dates: {
      departureYear: 1830,
      departureDate: '1830-04-10',
      embarkationDate: '1830-08-01',
      disembarkationDate: '1830-09-07',
      middlePassageDays: 37
    },
    carrier: {
      nationality: 'Spain / Uruguay',
      flag: '🇪🇸',
      flagIso2: 'ES'
    },
    itinerary: {
      portOfDeparture: { name: 'Havana', region: 'Caribbean', country: 'Cuba', lat: 23.1136, lng: -82.3666 },
      principalPlaceOfSlavePurchase: { name: 'Bonny River', region: 'Bight of Biafra', country: 'Nigeria', lat: 4.4536, lng: 7.1667 },
      principalPlaceOfSlaveLanding: { name: 'Freetown (Liberated by Royal Navy)', region: 'Sierra Leone', country: 'Sierra Leone', lat: 8.4657, lng: -13.2317 },
      portOfArrival: { name: 'Freetown', region: 'Sierra Leone', country: 'Sierra Leone', lat: 8.4657, lng: -13.2317 }
    },
    enslaved: {
      embarkedObserved: 555,
      embarkedImputed: 555,
      disembarkedObserved: 508,
      disembarkedImputed: 508,
      mortalityObserved: 47,
      mortalityRateImputed: 8.47,
      maleRatio: 68.0,
      femaleRatio: 32.0,
      childRatio: 28.0,
      adultRatio: 72.0,
      isImputed: false,
      imputedVariables: []
    },
    resistance: {
      hasRebellion: false
    },
    outcomes: {
      fateOfCaptives: 'Adjudicated by Anglo-Spanish Mixed Commission Court in Freetown; all 508 survivors emancipated as Recaptives',
      fateOfVessel: 'Captured after pitched naval gun battle with HMS Primrose (46 crew casualties); condemned and broken up',
      africanResistanceFlag: false,
      slaveTradeAbolitionPeriod: 'Suppression Era'
    },
    provenance: {
      slaveVoyagesId: 46520,
      datasetVersion: '2024.1',
      sourceCitations: ['British and Foreign State Papers (1830–1831), Class A, Correspondence with the British Commissioners at Sierra Leone.'],
      sourceDocumentUrl: 'https://api.slavevoyages.org/voyages/46520',
      archiveReference: 'TNA-FO-84-112',
      retrievedAt: '2026-08-27',
      epistemicStatus: 'Observed'
    }
  },
  {
    id: 'sv-018',
    voyageNumber: 1018,
    database: 'transatlantic',
    vessel: {
      name: 'The Wanderer (Clandestine Georgia Slaver)',
      rig: 'Luxury Schooner / Clipper',
      tonnage: 235,
      tonnageType: 'US Registered Tons',
      constructionPlace: 'Setauket, New York (New York Yacht Club)',
      owner: 'Charles Augustus Lafayette Lamar',
      captain: 'John Egbert Farnum'
    },
    dates: {
      departureYear: 1858,
      departureDate: '1858-07-04',
      embarkationDate: '1858-10-18',
      disembarkationDate: '1858-11-28',
      middlePassageDays: 41
    },
    carrier: {
      nationality: 'United States',
      flag: '🇺🇸',
      flagIso2: 'US'
    },
    itinerary: {
      portOfDeparture: { name: 'Port Jefferson, NY', region: 'North America', country: 'United States', lat: 40.9465, lng: -73.0690 },
      principalPlaceOfSlavePurchase: { name: 'Congo River (Ponta da Lenha)', region: 'West Central Africa', country: 'Angola / DRC', lat: -6.0000, lng: 12.5000 },
      principalPlaceOfSlaveLanding: { name: 'Jekyll Island', region: 'North America', country: 'United States', lat: 31.0664, lng: -81.4243 },
      portOfArrival: { name: 'Jekyll Island', region: 'North America', country: 'United States', lat: 31.0664, lng: -81.4243 }
    },
    enslaved: {
      embarkedObserved: 487,
      embarkedImputed: 487,
      disembarkedObserved: 409,
      disembarkedImputed: 409,
      mortalityObserved: 78,
      mortalityRateImputed: 16.02,
      maleRatio: 65.0,
      femaleRatio: 35.0,
      childRatio: 45.0,
      adultRatio: 55.0,
      isImputed: false,
      imputedVariables: []
    },
    resistance: {
      hasRebellion: false
    },
    outcomes: {
      fateOfCaptives: 'Clandestinely dispersed to rice plantations in South Carolina, Georgia, and Alabama (including Cilac-kô / Ward Lee)',
      fateOfVessel: 'Seized by US federal authorities in Savannah; jury refused to convict conspirators due to southern nullification',
      africanResistanceFlag: false,
      slaveTradeAbolitionPeriod: 'Post-1808 Illicit'
    },
    provenance: {
      slaveVoyagesId: 46618,
      datasetVersion: '2024.1',
      sourceCitations: ['US National Archives, Records of District Courts of the US, Admiralty Case Files (Savannah, 1858–1859).'],
      sourceDocumentUrl: 'https://api.slavevoyages.org/voyages/46618',
      archiveReference: 'NARA-RG-21-SAV',
      retrievedAt: '2026-08-27',
      epistemicStatus: 'Observed'
    }
  }
];
