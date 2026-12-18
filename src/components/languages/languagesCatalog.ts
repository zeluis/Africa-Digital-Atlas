export interface LanguageFamily {
  id: string;
  name: string;
  nativeScript?: string;
  speakers: string;
  languagesCount: string;
  primaryRegions: string[];
  description: string;
  majorBranches: string[];
  keyLanguages: string[];
  color: string;
}

export const LANGUAGE_FAMILIES: LanguageFamily[] = [
  {
    id: 'niger-congo',
    name: 'Niger-Congo',
    speakers: '600+ Million',
    languagesCount: '1,500+ Languages',
    primaryRegions: ['Western Africa', 'Central Africa', 'Eastern Africa', 'Southern Africa'],
    description: 'The world\'s largest language family by number of languages and Africa\'s most populous. Includes the vast Bantu family that spread across central and southern Africa, as well as Atlantic, Volta-Niger, and Kwa sub-branches.',
    majorBranches: ['Bantu', 'Volta-Niger', 'Atlantic', 'Kwa', 'Gur', 'Mande'],
    keyLanguages: ['Swahili (Kiswahili)', 'Yoruba', 'Igbo', 'Zulu (isiZulu)', 'Shona', 'Lingala', 'Fula (Fulfulde)', 'Wolof', 'Akan (Twi)', 'Xhosa'],
    color: 'emerald'
  },
  {
    id: 'afroasiatic',
    name: 'Afroasiatic',
    speakers: '450+ Million',
    languagesCount: '300+ Languages',
    primaryRegions: ['Northern Africa', 'Eastern Africa', 'Western Africa (Sahel)'],
    description: 'A major language family spanning North Africa, the Horn of Africa, and the Sahel. It includes ancient literary languages like Ge\'ez, Coptic, and Ancient Egyptian, alongside modern continental powerhouses.',
    majorBranches: ['Semitic', 'Cushitic', 'Berber (Tamazight)', 'Chadic', 'Omotic'],
    keyLanguages: ['Arabic (Modern Standard & Maghrebi/Sudanese dialects)', 'Hausa', 'Amharic', 'Oromo', 'Somali', 'Tamazight (Berber)', 'Tigrinya', 'Afar'],
    color: 'indigo'
  },
  {
    id: 'nilo-saharan',
    name: 'Nilo-Saharan',
    speakers: '60+ Million',
    languagesCount: '200+ Languages',
    primaryRegions: ['Central Africa', 'Eastern Africa', 'Sahel'],
    description: 'A distinct group of indigenous African languages centered around the upper Nile, Chad basin, and central Sahelian plateau, noted for tonal systems and rich pastoral vocabulary.',
    majorBranches: ['Nilotic', 'Saharan', 'Songhay', 'Central Sudanic', 'Fur', 'Maban'],
    keyLanguages: ['Dinka (Thuɔŋjäŋ)', 'Luo (Dholuo)', 'Kanuri', 'Maasai (ɔl-Maa)', 'Songhai', 'Nuer (Thok Nath)', 'Lugbara', 'Zarma'],
    color: 'amber'
  },
  {
    id: 'austronesian',
    name: 'Austronesian (Malagasy)',
    speakers: '28+ Million',
    languagesCount: 'Dialects of Malagasy',
    primaryRegions: ['Eastern Africa (Madagascar)'],
    description: 'The sole Austronesian language branch in Africa, spoken across Madagascar. Brought by seafaring Indonesian settlers during the 1st millennium CE, it fused with Bantu influences to form a unique linguistic heritage.',
    majorBranches: ['Barito (East Barito)'],
    keyLanguages: ['Standard Malagasy (Merina)', 'Betsimisaraka', 'Tsimihety', 'Sakalava'],
    color: 'rose'
  },
  {
    id: 'khoisan',
    name: 'Khoisan (Click Language Families)',
    speakers: '400,000+',
    languagesCount: '30+ Languages',
    primaryRegions: ['Southern Africa (Kalahari)', 'Eastern Africa (Rift Valley)'],
    description: 'Indigenous language families of southern and eastern Africa famous for their complex click consonants. Represents some of humanity\'s oldest surviving linguistic lineages.',
    majorBranches: ['Kx\'a (Ju-ǂHoan)', 'Tuu (!Xóõ)', 'Khoe-Kwadi (Nama)', 'Hadza (Isolate)', 'Sandawe'],
    keyLanguages: ['Nama (Khoekhoegowab)', 'Ju/\'hoansi', '!Xóõ (Taa)', 'Hadza', 'Sandawe'],
    color: 'purple'
  },
  {
    id: 'indo-european',
    name: 'Indo-European & Creoles',
    speakers: '180+ Million (L1 + L2)',
    languagesCount: 'Colonial & Creole varieties',
    primaryRegions: ['Continental & Island States'],
    description: 'Includes African-evolved Indo-European languages (Afrikaans in South Africa/Namibia), Portuguese- and French-based Creoles (Cape Verdean Crioulo, Seychellois Creole, Mauritian Kreol), alongside European administrative languages.',
    majorBranches: ['Germanic (Afrikaans)', 'Portuguese Creoles', 'French Creoles', 'English Creoles'],
    keyLanguages: ['Afrikaans', 'Cape Verdean Creole (Kabuverdianu)', 'Mauritian Creole (Morisyen)', 'Seychellois Creole (Seselwa)'],
    color: 'cyan'
  }
];

export interface IndigenousLinguaFranca {
  motherTongueId: string;
  name: string;
  nativeName: string;
  family: string;
  speakers: string;
  writingSystems: string[];
  countriesSpoken: string[];
  status: string;
  description: string;
}

export const INDIGENOUS_LINGUA_FRANCAS: IndigenousLinguaFranca[] = [
  {
    motherTongueId: 'swahili',
    name: 'Swahili',
    nativeName: 'Kiswahili',
    family: 'Niger-Congo (Bantu)',
    speakers: '150–200 Million',
    writingSystems: ['Latin script', 'Historical Arabic script (Ajami)'],
    countriesSpoken: ['Tanzania', 'Kenya', 'Uganda', 'DR Congo', 'Rwanda', 'Burundi', 'Mozambique', 'Somalia'],
    status: 'Official language of EAC, African Union, SADC, Tanzania, Kenya, Uganda & DR Congo',
    description: 'The premier African lingua franca of the Great Lakes and Swahili Coast, widely used in cross-border trade, media, and diplomacy.'
  },
  {
    motherTongueId: 'hausa',
    name: 'Hausa',
    nativeName: 'Harshen Hausa (هَرْشَن هَوْسَ)',
    family: 'Afroasiatic (Chadic)',
    speakers: '85–90 Million',
    writingSystems: ['Latin (Boko)', 'Arabic (Ajami)'],
    countriesSpoken: ['Nigeria', 'Niger', 'Ghana', 'Cameroon', 'Chad', 'Benin', 'Togo', 'Sudan'],
    status: 'Dominant regional commercial language of West Africa and the Sahel',
    description: 'The most widely spoken indigenous language in West Africa, historically dominant across Trans-Saharan trade routes.'
  },
  {
    motherTongueId: 'yoruba',
    name: 'Yoruba',
    nativeName: 'Èdè Yorùbá',
    family: 'Niger-Congo (Volta-Niger)',
    speakers: '50–55 Million',
    writingSystems: ['Latin script'],
    countriesSpoken: ['Nigeria', 'Benin', 'Togo'],
    status: 'National language in Nigeria, Benin; vibrant global diaspora presence',
    description: 'A major tonal language with rich classical literature, orature (Oriki, Ifá corpus), and prominent cultural diaspora in the Americas.'
  },
  {
    motherTongueId: 'amharic',
    name: 'Amharic',
    nativeName: 'አማርኛ (Amarəñña)',
    family: 'Afroasiatic (Semitic)',
    speakers: '35–40 Million',
    writingSystems: ['Ge\'ez script (Fidel / አቡጊዳ)'],
    countriesSpoken: ['Ethiopia', 'Eritrea (Diaspora)'],
    status: 'Official working language of the Federal Democratic Republic of Ethiopia',
    description: 'Spoken natively and as a working language across Ethiopia, utilizing the historic 3,000-year-old Ge\'ez abugida writing system.'
  },
  {
    motherTongueId: 'oromo',
    name: 'Oromo',
    nativeName: 'Afaan Oromoo',
    family: 'Afroasiatic (Cushitic)',
    speakers: '40–45 Million',
    writingSystems: ['Qubee (Latin-based)', 'Historic Arabic/Sapalo scripts'],
    countriesSpoken: ['Ethiopia', 'Kenya', 'Somalia'],
    status: 'Official working language of Oromia State; largest native language in Horn of Africa',
    description: 'The most populous mother tongue in the Horn of Africa, spoken extensively across the Ethiopian highlands and northern Kenya.'
  },
  {
    motherTongueId: 'zulu',
    name: 'Zulu',
    nativeName: 'isiZulu',
    family: 'Niger-Congo (Bantu/Nguni)',
    speakers: '28–30 Million',
    writingSystems: ['Latin script'],
    countriesSpoken: ['South Africa', 'Eswatini', 'Lesotho', 'Zimbabwe', 'Mozambique'],
    status: 'Official language of South Africa (most spoken first language, ~24% of pop)',
    description: 'The largest home language in South Africa, featuring distinct click consonants adopted from Khoisan languages.'
  },
  {
    motherTongueId: 'lingala',
    name: 'Lingala',
    nativeName: 'Lingála',
    family: 'Niger-Congo (Bantu)',
    speakers: '45–50 Million',
    writingSystems: ['Latin script', 'Mandombe script'],
    countriesSpoken: ['DR Congo', 'Republic of Congo', 'Angola', 'Central African Republic'],
    status: 'National language of DR Congo and Republic of the Congo; language of Soukous & Congolese Rumba',
    description: 'The commercial and musical lingua franca of the Congo River basin, celebrated globally through Congolese musical culture.'
  },
  {
    motherTongueId: 'fula',
    name: 'Fula / Fulfulde',
    nativeName: 'Fulfulde / Pulaar (𞤊𞤵𞤤𞤬𞤵𞤤𞤣𞤫)',
    family: 'Niger-Congo (Senegambian)',
    speakers: '40–45 Million',
    writingSystems: ['ADLaM script', 'Latin', 'Arabic (Ajami)'],
    countriesSpoken: ['Senegal', 'Guinea', 'Mali', 'Nigeria', 'Cameroon', 'Niger', 'Burkina Faso', 'Mauritania'],
    status: 'Cross-continental lingua franca spoken across 18+ African nations from Senegal to Sudan',
    description: 'Spoken across the vast Sahelian belt by the pastoral Fulani people; pioneer of the modern African ADLaM script created in Guinea.'
  }
];

export const FAMILY_ETHNIC_SEED: Record<string, string> = {
  'niger-congo': 'Yoruba',
  afroasiatic: 'Amhara',
  'nilo-saharan': 'Luo',
  austronesian: 'Merina',
  khoisan: 'San',
  'indo-european': 'Cabo Verde',
};

export const UN_REGION_LIST = [
  'Northern Africa',
  'Western Africa',
  'Central Africa',
  'Eastern Africa',
  'Southern Africa',
] as const;
