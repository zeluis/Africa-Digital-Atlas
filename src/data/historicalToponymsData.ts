/**
 * Archival Toponym & Pre-Colonial Kingdom Spatial Reference Coordinates
 * Extracted from HistoricalMapCurtainViewer for modular cartographic data separation.
 */

export interface ToponymLocation {
  x: number;
  y: number;
  zoom: number;
  note: string;
}

export const TOPONYM_LOCATIONS: Record<string, ToponymLocation> = {
  "Mountains of the Moon": { x: -280, y: -220, zoom: 2.2, note: "Legendary Ptolemaic equatorial lunar range reputed as the source of the White Nile." },
  "Kingdom of Nubia": { x: -480, y: 650, zoom: 2.2, note: "Ancient Nile kingdoms of Kush, Dongola, and Christian Nubia along the Upper Nile." },
  "Barbary": { x: -200, y: 850, zoom: 2.0, note: "North African Mediterranean littoral (Maghreb and Ottoman Regencies)." },
  "Barbarie": { x: -200, y: 850, zoom: 2.0, note: "North African Mediterranean littoral (Maghreb and Ottoman Regencies)." },
  "Barbaria": { x: -200, y: 850, zoom: 2.0, note: "North African Mediterranean littoral (Maghreb and Ottoman Regencies)." },
  "Barbary States": { x: -200, y: 850, zoom: 2.0, note: "North African Mediterranean littoral (Maghreb and Ottoman Regencies)." },
  "Congo": { x: 200, y: -260, zoom: 2.2, note: "Sovereign Kingdom of Kongo and the vast equatorial Congo river basin." },
  "Royaume de Congo": { x: 200, y: -260, zoom: 2.2, note: "Sovereign Kingdom of Kongo (Kongo dya Ntotila) on the Atlantic coast." },
  "Congo Regnum": { x: 200, y: -260, zoom: 2.2, note: "Sovereign Kingdom of Kongo (Kongo dya Ntotila) on the Atlantic coast." },
  "Congo Free State": { x: 200, y: -260, zoom: 2.2, note: "Late 19th-century colonial territory encompassing the Congo River basin." },
  "Monomotapa": { x: -550, y: -750, zoom: 2.3, note: "Mutapa Empire and gold-bearing plateau between the Zambezi and Limpopo." },
  "Monomotapa Regnum": { x: -550, y: -750, zoom: 2.3, note: "Mutapa Empire and gold-bearing plateau between the Zambezi and Limpopo." },
  "Caput Bonae Spei": { x: -200, y: -1100, zoom: 2.2, note: "Cape of Good Hope and Table Bay maritime navigation point." },
  "Cape of Good Hope": { x: -200, y: -1100, zoom: 2.2, note: "Cape of Good Hope and Table Bay maritime navigation point." },
  "Cap de Bonne-Espérance": { x: -200, y: -1100, zoom: 2.2, note: "Cape of Good Hope and Table Bay maritime navigation point." },
  "Cape Colony": { x: -200, y: -1100, zoom: 2.2, note: "Southern tip of the continent and Table Bay anchorage." },
  "The Hottentots": { x: -200, y: -1100, zoom: 2.2, note: "Historical designation for indigenous Khoekhoe pastoralists of Southern Africa." },
  "Guinée": { x: 550, y: 150, zoom: 2.1, note: "West African Upper and Lower Guinea coastlines and river kingdoms." },
  "Guinea": { x: 550, y: 150, zoom: 2.1, note: "West African Upper and Lower Guinea coastlines and river kingdoms." },
  "Guineae Pars": { x: 550, y: 150, zoom: 2.1, note: "West African Upper and Lower Guinea coastlines and river kingdoms." },
  "Guineae Nova Descriptio": { x: 550, y: 150, zoom: 2.1, note: "Detailed 17th-century coastal charting of West African trading forts." },
  "Haute Guinée": { x: 550, y: 150, zoom: 2.1, note: "Upper Guinea coast and forested interior polities." },
  "Guinea-Küste": { x: 550, y: 150, zoom: 2.1, note: "West African maritime Guinea coast." },
  "Côte de l'Or": { x: 550, y: 120, zoom: 2.3, note: "Gold Coast (modern Ghana) and coastal Akan trading forts." },
  "Côte des Esclaves": { x: 420, y: 100, zoom: 2.3, note: "Bight of Benin coastal trade embouchures." },
  "Royaume de Juda": { x: 420, y: 100, zoom: 2.4, note: "Kingdom of Whydah (Ouidah) along the Bight of Benin." },
  "Abyssinie": { x: -750, y: 280, zoom: 2.2, note: "Ethiopian Highlands and historic Solomonic Empire / Kingdom of Aksum." },
  "Abissinia": { x: -750, y: 280, zoom: 2.2, note: "Ethiopian Highlands and historic Solomonic Empire / Kingdom of Aksum." },
  "Habeşistan (Abyssinia)": { x: -750, y: 280, zoom: 2.2, note: "Ottoman designation for the historic Abyssinian Empire in the Horn of Africa." },
  "Trablusgarp (Tripoli)": { x: -250, y: 750, zoom: 2.2, note: "Ottoman Eyalet and Vilayet of Tripoli along the Libyan Mediterranean coast." },
  "Mısır (Egypt)": { x: -650, y: 780, zoom: 2.2, note: "Khedivate of Egypt and Lower Nile river delta." },
  "Egypt": { x: -650, y: 780, zoom: 2.2, note: "Lower Nile Valley, Cairo, and Red Sea trading ports." },
  "Aegyptus": { x: -650, y: 780, zoom: 2.2, note: "Lower Nile Valley and Delta recorded in classical Latin." },
  "Sahara": { x: 0, y: 550, zoom: 2.0, note: "Great Sahara Desert and trans-Saharan camel caravan trade routes." },
  "Sahara Desert": { x: 0, y: 550, zoom: 2.0, note: "Great Sahara Desert and trans-Saharan camel caravan trade routes." },
  "Zaara or Desert": { x: 0, y: 550, zoom: 2.0, note: "Emanuel Bowen's 18th-century recording of the Sahara Desert expanse." },
  "Soudan": { x: 150, y: 250, zoom: 2.0, note: "Bilad al-Sudan / Sahelian grassland belt spanning from Senegal to Chad." },
  "Sudan": { x: 150, y: 250, zoom: 2.0, note: "Sahelian savanna belt connecting West Africa to the Nile basin." },
  "Nigritia": { x: 200, y: 300, zoom: 2.0, note: "17th-century European cartographic designation for the Niger River basin and Sahel." },
  "Negroland": { x: 200, y: 300, zoom: 2.0, note: "18th-century British map term for the interior Sahel and savanna nations." },
  "Timbuktu": { x: 450, y: 380, zoom: 2.4, note: "Historic trans-Saharan scholastic and gold/salt entrepôt on the Niger River bend." },
  "Biafara Regnum": { x: 100, y: 80, zoom: 2.3, note: "Legendary Biafara kingdom inland from the Bight of Biafra." },
  "Zanguebar": { x: -800, y: -300, zoom: 2.2, note: "Swahili Coast maritime trade corridor from Mogadishu to Sofala." },
  "Zanzibar": { x: -800, y: -300, zoom: 2.3, note: "Sultanate of Zanzibar and Indian Ocean spice & clove trade hub." },
  "Nil Nehri": { x: -600, y: 500, zoom: 2.2, note: "The Nile River system flowing north from Lake Victoria and the Ethiopian Highlands." },
  "Afrika Kıtası": { x: 0, y: 0, zoom: 1.0, note: "Pan-African continental overview in Ottoman Turkish cartography." },
  "大沙漠 (Great Desert)": { x: 0, y: 550, zoom: 2.0, note: "The Sahara Desert designated in historical Japanese kanji." },
  "泥児利亜 (Nigeria)": { x: 300, y: 150, zoom: 2.2, note: "Early phonetic kanji representation for Nigeria / Niger basin." },
  "喜望峰 (Cape of Good Hope)": { x: -200, y: -1100, zoom: 2.2, note: "Cape of Good Hope rendered in traditional Japanese characters." },
  "エギプト (Egypt)": { x: -650, y: 780, zoom: 2.2, note: "Egypt and Nile valley documented in early katakana." },
  "未詳地 (Unexplored Region)": { x: -50, y: -150, zoom: 2.2, note: "Central African deep interior marked as uncharted terra incognita." }
};

export interface PreColonialEraSpan {
  id: string;
  start: number;
  end: number;
}

export const KINGDOM_CHRONOLOGY: Record<string, PreColonialEraSpan> = {
  'axum-empire': { id: 'axum-empire', start: 100, end: 940 },
  'kanem-bornu': { id: 'kanem-bornu', start: 700, end: 1900 },
  'benin-kingdom': { id: 'benin-kingdom', start: 1180, end: 1897 },
  'great-zimbabwe': { id: 'great-zimbabwe', start: 1220, end: 1450 },
  'mali-empire': { id: 'mali-empire', start: 1235, end: 1670 },
  'oyo-empire': { id: 'oyo-empire', start: 1300, end: 1896 },
  'kongo-kingdom': { id: 'kongo-kingdom', start: 1390, end: 1914 },
  'songhai-empire': { id: 'songhai-empire', start: 1464, end: 1591 },
  'dahomey-kingdom': { id: 'dahomey-kingdom', start: 1600, end: 1904 },
  'ashanti-empire': { id: 'ashanti-empire', start: 1701, end: 1957 },
};

export const CHRONOLOGY_MILESTONES: { year: number; title: string; desc: string }[] = [
  { year: 350, title: "Aksumite Golden Age", desc: "King Ezana expands trade across the Red Sea and adopts coinage." },
  { year: 800, title: "Rise of Kanem-Bornu", desc: "Duguwa dynasty consolidates trans-Saharan Lake Chad trade." },
  { year: 1250, title: "Sundiata Keita & Mali", desc: "Kouroukan Fouga charter and unification of the Manden empire." },
  { year: 1324, title: "Mansa Musa & Great Zimbabwe", desc: "Legendary Hajj pilgrimage and dry-stone Great Enclosure masonry." },
  { year: 1490, title: "Songhai & Kingdom of Kongo", desc: "Askia Muhammad's scholastic empire and early Kongo-Lisbon diplomacy." },
  { year: 1650, title: "Oyo & Benin Flowering", desc: "Yoruba cavalry supremacy and zenith of royal lost-wax bronze casting." },
  { year: 1701, title: "Golden Stool of Ashanti", desc: "Osei Tutu I unifies the Ashanti Kingdom; Dahomey palace militarization." },
  { year: 1850, title: "Late Pre-Colonial Era", desc: "Vibrant coastal kingdoms prior to the 1884–1885 Berlin Conference." }
];

export const KINGDOM_SPATIAL_COORDINATES: Record<string, { zoom: number; panOffset: { x: number; y: number } }> = {
  'axum-empire': { zoom: 1.40, panOffset: { x: 15, y: 65 } },
  'kanem-bornu': { zoom: 1.38, panOffset: { x: 110, y: 65 } },
  'benin-kingdom': { zoom: 1.45, panOffset: { x: 155, y: 30 } },
  'great-zimbabwe': { zoom: 1.38, panOffset: { x: 30, y: -125 } },
  'mali-empire': { zoom: 1.38, panOffset: { x: 215, y: 65 } },
  'oyo-empire': { zoom: 1.45, panOffset: { x: 160, y: 40 } },
  'kongo-kingdom': { zoom: 1.38, panOffset: { x: 110, y: -45 } },
  'songhai-empire': { zoom: 1.38, panOffset: { x: 195, y: 85 } },
  'dahomey-kingdom': { zoom: 1.45, panOffset: { x: 170, y: 42 } },
  'ashanti-empire': { zoom: 1.45, panOffset: { x: 185, y: 35 } }
};
