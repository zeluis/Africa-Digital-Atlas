import React, { useState, useRef, useCallback, useEffect, Suspense } from 'react';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { m, AnimatePresence } from 'motion/react';
import { useFullscreenContainer } from '../../hooks/useFullscreenContainer';
import { dispatchViewportKeyboardShortcut, isScrollablePanelTarget } from '../../hooks/useCanvasViewport';
import { 
  HistoricalMapPlate, 
  PreColonialEntity, 
  PRE_COLONIAL_ENTITIES,
  HISTORICAL_MAP_PLATES 
} from '../../data/archivalCartographyData';
import { 
  SlidersHorizontal, 
  Columns2, 
  Layers, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Maximize2,
  Minimize2,
  Info, 
  Sparkles, 
  MapPin, 
  BookOpen, 
  Check, 
  Copy,
  Download,
  FileDown,
  ExternalLink,
  ChevronRight,
  Eye,
  EyeOff,
  Compass,
  Palette,
  Shield,
  X,
  PanelRightClose,
  PanelRightOpen,
  PanelLeftClose,
  PanelLeftOpen,
  Image as ImageIcon,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  Move,
  Wind,
  Globe2,
  Calendar,
  ArrowRight,
  Link2,
  Unlink2,
  Share2,
  Clock,
  History,
  Crosshair
} from 'lucide-react';
import { AfricaMapFinalLayer } from '../AfricaMapFinalLayer';
import { AfricanRegion } from '../../data/types';
import { useAfricaFinalMap } from '../../utils/svgMapLoader';
import { getRegionTonalPalette } from '../../data/unGeoschemeColors';
import { AFRICA_FINAL_VIEWBOX, AFRICA_FINAL_TRANSFORM } from '../../data/africaFinalGeometry';
import { getCanonicalCountryColor } from '../../data/africaCanonicalColorPalette';
import { AntiquePlateCanvas } from './AntiquePlateCanvas';
import { KingdomRichBottomPanel } from './KingdomRichBottomPanel';
import { TradeCorridorParticleCanvas, TradeCorridorVectorLayer } from './TradeCorridorParticleCanvas';
import { TradeCorridorDetailPanel } from './TradeCorridorDetailPanel';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard';

const KingdomDynasticTreeModal = lazyWithRetry(() => import('./KingdomDynasticTreeModal').then(m => ({ default: m.KingdomDynasticTreeModal })), 'KingdomDynasticTreeModal');
const KingdomArtifact3DViewerModal = lazyWithRetry(() => import('./KingdomArtifact3DViewerModal').then(m => ({ default: m.KingdomArtifact3DViewerModal })), 'KingdomArtifact3DViewerModal');
const ToponymConcordanceModal = lazyWithRetry(() => import('./ToponymConcordanceModal').then(m => ({ default: m.ToponymConcordanceModal })), 'ToponymConcordanceModal');
import { 
  DETAILED_KINGDOMS_DATA, 
  ToponymConcordanceItem, 
  ALL_TRADE_CORRIDORS, 
  TradeCorridorPath,
  TOPONYM_CONCORDANCE_INDEX,
  useDetailedKingdomsLoaded
} from '../../data/preColonialKingdomsDetailed';
import { 
  exportHistoricalPlatePDF,
  exportHistoricalMapPlateBibTeX,
  exportHistoricalMapPlateRIS
} from '../../utils/academicExport';
import { resolveAssetPath } from '../../utils/assetPath';

interface ToponymLocation {
  x: number;
  y: number;
  zoom: number;
  note: string;
}

const TOPONYM_LOCATIONS: Record<string, ToponymLocation> = {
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

interface PreColonialEraSpan {
  id: string;
  start: number;
  end: number;
}

const KINGDOM_CHRONOLOGY: Record<string, PreColonialEraSpan> = {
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

const CHRONOLOGY_MILESTONES: { year: number; title: string; desc: string }[] = [
  { year: 350, title: "Aksumite Golden Age", desc: "King Ezana expands trade across the Red Sea and adopts coinage." },
  { year: 800, title: "Rise of Kanem-Bornu", desc: "Duguwa dynasty consolidates trans-Saharan Lake Chad trade." },
  { year: 1250, title: "Sundiata Keita & Mali", desc: "Kouroukan Fouga charter and unification of the Manden empire." },
  { year: 1324, title: "Mansa Musa & Great Zimbabwe", desc: "Legendary Hajj pilgrimage and dry-stone Great Enclosure masonry." },
  { year: 1490, title: "Songhai & Kingdom of Kongo", desc: "Askia Muhammad's scholastic empire and early Kongo-Lisbon diplomacy." },
  { year: 1650, title: "Oyo & Benin Flowering", desc: "Yoruba cavalry supremacy and zenith of royal lost-wax bronze casting." },
  { year: 1701, title: "Golden Stool of Ashanti", desc: "Osei Tutu I unifies the Ashanti Kingdom; Dahomey palace militarization." },
  { year: 1850, title: "Late Pre-Colonial Era", desc: "Vibrant coastal kingdoms prior to the 1884–1885 Berlin Conference." }
];

const KINGDOM_SPATIAL_COORDINATES: Record<string, { zoom: number; panOffset: { x: number; y: number } }> = {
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

interface HistoricalMapCurtainViewerProps {
  selectedPlate: HistoricalMapPlate;
  onSelectPlate?: (plate: HistoricalMapPlate) => void;
  onSelectPreColonialEntity?: (entity: PreColonialEntity) => void;
  activeWorkbenchTab?: 'curtain' | 'streamlines' | 'kingdoms';
  onSelectWorkbenchTab?: (tab: 'curtain' | 'streamlines' | 'kingdoms') => void;
  focusedEntity?: PreColonialEntity | null;
  onClearFocusedEntity?: () => void;
  onNavigateToCountry?: (iso3: string) => void;
}

type ComparisonMode = 'curtain' | 'opacity' | 'sideBySide';
type BorderVibrancy = 'vibrant' | 'balanced' | 'subdued' | 'contrast';

export const HistoricalMapCurtainViewer: React.FC<HistoricalMapCurtainViewerProps> = ({
  selectedPlate,
  onSelectPlate,
  onSelectPreColonialEntity,
  activeWorkbenchTab = 'curtain',
  onSelectWorkbenchTab,
  focusedEntity,
  onClearFocusedEntity,
  onNavigateToCountry
}) => {
  const { mapData } = useAfricaFinalMap();
  useDetailedKingdomsLoaded();

  // Mode & Controls state
  const [comparisonMode, setComparisonMode] = useState<ComparisonMode>('curtain');
  const [curtainPosition, setCurtainPosition] = useState<number>(50); // percentage (0 - 100)
  const [opacityLevel, setOpacityLevel] = useState<number>(65); // percentage (0 - 100)
  const [borderVibrancy, setBorderVibrancy] = useState<BorderVibrancy>('vibrant');
  
  // High-precision Zoom & Pan state (supporting synchronized dual-pane in sideBySide as well as curtain/opacity)
  const [zoomLevel, setZoomLevel] = useState<number>(1.0); // 100% uncropped full continent view
  const [plateZoom, setPlateZoom] = useState<number>(1.0);
  const [vectorZoom, setVectorZoom] = useState<number>(1.0);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [platePanOffset, setPlatePanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [vectorPanOffset, setVectorPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDraggingPan, setIsDraggingPan] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isSyncedPanZoom, setIsSyncedPanZoom] = useState<boolean>(true);
  const [activePanTarget, setActivePanTarget] = useState<'both' | 'plate' | 'vector'>('both');

  // Overlays & Panels state
  const [showPreColonialKingdoms, setShowPreColonialKingdoms] = useState<boolean>(true);
  const [showKingdomTerritoryPolygons, setShowKingdomTerritoryPolygons] = useState<boolean>(true);
  const [showTradeCorridors, setShowTradeCorridors] = useState<boolean>(true);
  const [activeCommodityFilter, setActiveCommodityFilter] = useState<string>('all');
  const [showModernBorders, setShowModernBorders] = useState<boolean>(true);
  const [showGraticules, setShowGraticules] = useState<boolean>(true);
  const [selectedEntity, setSelectedEntity] = useState<PreColonialEntity | null>(null);
  const [hoveredEntity, setHoveredEntity] = useState<PreColonialEntity | null>(null);
  const [selectedTradeCorridor, setSelectedTradeCorridor] = useState<TradeCorridorPath | null>(null);
  const [hoveredTradeCorridor, setHoveredTradeCorridor] = useState<TradeCorridorPath | null>(null);

  // Modal dialog states
  const [isDynasticTreeOpen, setIsDynasticTreeOpen] = useState<boolean>(false);
  const [isArtifact3DOpen, setIsArtifact3DOpen] = useState<boolean>(false);
  const [isToponymConcordanceOpen, setIsToponymConcordanceOpen] = useState<boolean>(false);
  const [selectedToponymForModal, setSelectedToponymForModal] = useState<string>('');
  const [activeArtifactId, setActiveArtifactId] = useState<string | undefined>(undefined);

  // Chronology Scrubber state for Pre-Colonial Kingdoms
  const [selectedChronologyYear, setSelectedChronologyYear] = useState<number | null>(null);
  const [isChronologyOpen, setIsChronologyOpen] = useState<boolean>(false);
  const [dimInactiveKingdoms, setDimInactiveKingdoms] = useState<boolean>(true);

  // Toponym Spatial Callout state
  const [activeToponymFocus, setActiveToponymFocus] = useState<{ name: string; note: string } | null>(null);
  const [showToponymPins, setShowToponymPins] = useState<boolean>(false);
  const [selectedToponymPin, setSelectedToponymPin] = useState<ToponymConcordanceItem | null>(null);

  // Deep link & citation sharing state
  const {
    copiedKey: copiedItemKey,
    liveAnnouncement: copyLiveAnnouncement,
    copyToClipboard,
  } = useCopyToClipboard({ resetMs: 2500 });
  const copiedDeepLink = copiedItemKey === 'deeplink';
  const copiedCitation = copiedItemKey === 'citation';
  const [isExportingPlatePDF, setIsExportingPlatePDF] = useState<boolean>(false);

  // Vector map country hover in side-by-side
  const [hoveredCountryInfo, setHoveredCountryInfo] = useState<{ name: string; region: string } | null>(null);

  // Immersive layout state - Single-Active Drawer System
  const [isDossierOpen, setIsDossierOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return true;
  });
  const [isFilmstripOpen, setIsFilmstripOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1440;
    }
    return false;
  });

  // Single-Active Drawer System: Prevents overlapping panels from cluttering the cartographic canvas
  const handleOpenFilmstrip = useCallback(() => {
    setIsFilmstripOpen(true);
    if (typeof window !== 'undefined' && window.innerWidth < 1440) {
      setIsDossierOpen(false);
    }
  }, []);

  const handleCloseFilmstrip = useCallback(() => {
    setIsFilmstripOpen(false);
  }, []);

  const handleOpenDossier = useCallback(() => {
    setIsDossierOpen(true);
    if (typeof window !== 'undefined' && window.innerWidth < 1440) {
      setIsFilmstripOpen(false);
    }
  }, []);

  const handleCloseDossier = useCallback(() => {
    setIsDossierOpen(false);
  }, []);

  const viewerRootRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const filmstripScrollRef = useRef<HTMLDivElement>(null);
  const isDraggingCurtainRef = useRef<boolean>(false);
  const { isFullscreen, toggleFullscreen } = useFullscreenContainer({ targetRef: viewerRootRef });

  // Reset viewport upon new plate selection to 100% full uncropped view
  useEffect(() => {
    setZoomLevel(1.0);
    setPlateZoom(1.0);
    setVectorZoom(1.0);
    setPanOffset({ x: 0, y: 0 });
    setPlatePanOffset({ x: 0, y: 0 });
    setVectorPanOffset({ x: 0, y: 0 });
    setActiveToponymFocus(null);
  }, [selectedPlate.id]);

  // Deep-linking hash parsing on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash.replace(/^#\/?/, '').trim();
    if (hash.startsWith('cartography') || hash.startsWith('archival-cartography')) {
      const params = new URLSearchParams(hash.includes('?') ? hash.split('?')[1] : '');
      const modeParam = params.get('mode');
      if (modeParam === 'curtain' || modeParam === 'opacity' || modeParam === 'sideBySide') {
        setComparisonMode(modeParam);
      }
      const kingdomParam = params.get('kingdom');
      if (kingdomParam) {
        const found = PRE_COLONIAL_ENTITIES.find(e => e.id === kingdomParam);
        if (found) {
          setSelectedEntity(found);
          setIsDossierOpen(true);
        }
      }
      const yearParam = params.get('year');
      if (yearParam && !isNaN(Number(yearParam))) {
        setSelectedChronologyYear(Number(yearParam));
        setIsChronologyOpen(true);
      }
    }
  }, []);

  // Sync state to URL hash query parameters
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (HISTORICAL_MAP_PLATES[0] && selectedPlate.id !== HISTORICAL_MAP_PLATES[0].id) {
      params.set('plate', selectedPlate.id);
    }
    if (comparisonMode !== 'curtain') {
      params.set('mode', comparisonMode);
    }
    if (selectedEntity) {
      params.set('kingdom', selectedEntity.id);
    }
    if (selectedChronologyYear !== null) {
      params.set('year', String(selectedChronologyYear));
    }
    const query = params.toString();
    const targetHash = query ? `archival-cartography?${query}` : 'archival-cartography';
    const currentHash = window.location.hash.replace(/^#\/?/, '').trim();
    if (currentHash !== targetHash) {
      window.history.replaceState(null, '', `#${targetHash}`);
    }
  }, [selectedPlate.id, comparisonMode, selectedEntity, selectedChronologyYear]);

  // Curtain slider drag handlers
  const handleCurtainMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setCurtainPosition(percentage);
  }, []);

  const handleMouseDownCurtain = (e: React.MouseEvent) => {
    e.stopPropagation();
    isDraggingCurtainRef.current = true;
    const onMouseMove = (moveEvent: MouseEvent) => {
      if (isDraggingCurtainRef.current) {
        handleCurtainMove(moveEvent.clientX);
      }
    };
    const onMouseUp = () => {
      isDraggingCurtainRef.current = false;
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleTouchMoveCurtain = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      handleCurtainMove(e.touches[0].clientX);
    }
  };

  // Zoom Pane function (supports both synchronized and independent zoom)
  const zoomPane = useCallback((target: 'both' | 'plate' | 'vector', delta: number) => {
    if (target === 'both' || isSyncedPanZoom) {
      setZoomLevel(prev => {
        const next = Math.max(0.6, Math.min(4.0, Number((prev + delta).toFixed(2))));
        setPlateZoom(next);
        setVectorZoom(next);
        if (next === 1.0) {
          setPanOffset({ x: 0, y: 0 });
          setPlatePanOffset({ x: 0, y: 0 });
          setVectorPanOffset({ x: 0, y: 0 });
        }
        return next;
      });
    } else if (target === 'plate') {
      setPlateZoom(prev => {
        const next = Math.max(0.6, Math.min(4.0, Number((prev + delta).toFixed(2))));
        if (next === 1.0) setPlatePanOffset({ x: 0, y: 0 });
        return next;
      });
    } else if (target === 'vector') {
      setVectorZoom(prev => {
        const next = Math.max(0.6, Math.min(4.0, Number((prev + delta).toFixed(2))));
        if (next === 1.0) setVectorPanOffset({ x: 0, y: 0 });
        return next;
      });
    }
  }, [isSyncedPanZoom]);

  const resetPane = useCallback((target: 'both' | 'plate' | 'vector') => {
    if (target === 'both' || isSyncedPanZoom) {
      setZoomLevel(1.0);
      setPlateZoom(1.0);
      setVectorZoom(1.0);
      setPanOffset({ x: 0, y: 0 });
      setPlatePanOffset({ x: 0, y: 0 });
      setVectorPanOffset({ x: 0, y: 0 });
      setActiveToponymFocus(null);
    } else if (target === 'plate') {
      setPlateZoom(1.0);
      setPlatePanOffset({ x: 0, y: 0 });
    } else if (target === 'vector') {
      setVectorZoom(1.0);
      setVectorPanOffset({ x: 0, y: 0 });
    }
  }, [isSyncedPanZoom]);

  const nudgePan = useCallback((dx: number, dy: number, target: 'both' | 'plate' | 'vector' = 'both') => {
    if (target === 'both' || isSyncedPanZoom) {
      setPanOffset(p => ({ x: p.x + dx, y: p.y + dy }));
      setPlatePanOffset(p => ({ x: p.x + dx, y: p.y + dy }));
      setVectorPanOffset(p => ({ x: p.x + dx, y: p.y + dy }));
    } else if (target === 'plate') {
      setPlatePanOffset(p => ({ x: p.x + dx, y: p.y + dy }));
    } else if (target === 'vector') {
      setVectorPanOffset(p => ({ x: p.x + dx, y: p.y + dy }));
    }
  }, [isSyncedPanZoom]);

  // Wheel zoom handler across all viewport modes
  const handleWheelZoom = useCallback((e: React.WheelEvent) => {
    if (isScrollablePanelTarget(e.target)) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.15 : -0.15;
    zoomPane('both', delta);
  }, [zoomPane]);

  // Wheel zoom handler per individual pane in side-by-side mode
  const handlePaneWheel = useCallback((e: React.WheelEvent, target: 'both' | 'plate' | 'vector') => {
    e.preventDefault();
    e.stopPropagation();
    const delta = e.deltaY < 0 ? 0.15 : -0.15;
    zoomPane(target, delta);
  }, [zoomPane]);

  // Pointer drag pan handlers using PointerCapture for seamless dragging across all browsers and devices
  const handlePointerDownPan = (
    e: React.PointerEvent<HTMLDivElement>,
    target: 'both' | 'plate' | 'vector' = 'both'
  ) => {
    if (e.button !== 0) return; // Only primary mouse button or touch
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}

    setIsDraggingPan(true);
    setActivePanTarget(target);

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (target === 'plate' && !isSyncedPanZoom) {
      setDragStart({ x: clientX - platePanOffset.x, y: clientY - platePanOffset.y });
    } else if (target === 'vector' && !isSyncedPanZoom) {
      setDragStart({ x: clientX - vectorPanOffset.x, y: clientY - vectorPanOffset.y });
    } else {
      setDragStart({ x: clientX - panOffset.x, y: clientY - panOffset.y });
    }
  };

  const handlePointerMovePan = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingPan) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    const newX = clientX - dragStart.x;
    const newY = clientY - dragStart.y;

    if (activePanTarget === 'plate' && !isSyncedPanZoom) {
      setPlatePanOffset({ x: newX, y: newY });
    } else if (activePanTarget === 'vector' && !isSyncedPanZoom) {
      setVectorPanOffset({ x: newX, y: newY });
    } else {
      setPanOffset({ x: newX, y: newY });
      if (isSyncedPanZoom) {
        setPlatePanOffset({ x: newX, y: newY });
        setVectorPanOffset({ x: newX, y: newY });
      }
    }
  };

  const handlePointerUpPan = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDraggingPan) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {}
      setIsDraggingPan(false);
    }
  };

  // Toponym spatial focus handler
  const handleFocusToponym = (toponymName: string) => {
    const cleanName = toponymName.replace(/["'()]/g, '').trim();
    const match = TOPONYM_LOCATIONS[toponymName] || 
      Object.entries(TOPONYM_LOCATIONS).find(([k]) => cleanName.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(cleanName.toLowerCase()))?.[1];

    if (match) {
      setZoomLevel(match.zoom);
      setPlateZoom(match.zoom);
      setVectorZoom(match.zoom);
      setPanOffset({ x: match.x, y: match.y });
      setPlatePanOffset({ x: match.x, y: match.y });
      setVectorPanOffset({ x: match.x, y: match.y });
      setActiveToponymFocus({ name: toponymName, note: match.note });
    } else {
      setZoomLevel(1.85);
      setPlateZoom(1.85);
      setVectorZoom(1.85);
      setActiveToponymFocus({ name: toponymName, note: `Historic territory or maritime landmark observed on ${selectedPlate.title}.` });
    }
  };

  // Pre-colonial kingdom spatial focus and centering handler
  const focusOnEntity = useCallback((entity: PreColonialEntity) => {
    const custom = KINGDOM_SPATIAL_COORDINATES[entity.id];
    const zoom = custom?.zoom || 1.40;
    const pan = custom?.panOffset || {
      x: Math.max(-180, Math.min(240, -((entity.svgCoordinates[0] - 2778) * 0.075) + 120)),
      y: Math.max(-150, Math.min(150, -((entity.svgCoordinates[1] - 2933) * 0.075)))
    };

    setShowPreColonialKingdoms(true);
    setSelectedEntity(entity);
    setSelectedTradeCorridor(null); // Clear trade corridor selection when a kingdom is selected
    setIsDossierOpen(false); // Hide Cartographic Dossier when an Old Kingdom is selected
    setIsFilmstripOpen(false); // Close Filmstrip to prevent viewport collision
    setZoomLevel(zoom);
    setPlateZoom(zoom);
    setVectorZoom(zoom);
    setPanOffset(pan);
    setPlatePanOffset(pan);
    setVectorPanOffset(pan);
    setActiveToponymFocus(null);
  }, []);

  // Pre-colonial trade corridor spatial focus and centering handler
  const focusOnTradeCorridor = useCallback((corridor: TradeCorridorPath) => {
    setSelectedTradeCorridor(corridor);
    setSelectedEntity(null);
    setIsDossierOpen(false);
    setIsFilmstripOpen(false); // Close Filmstrip to prevent viewport collision
    if (corridor.points.length > 0) {
      const xs = corridor.points.map(p => p[0]);
      const ys = corridor.points.map(p => p[1]);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      const avgX = (minX + maxX) / 2;
      const avgY = (minY + maxY) / 2;
      const spanX = maxX - minX;
      const spanY = maxY - minY;
      const maxSpan = Math.max(spanX, spanY);

      let zoom = 1.35;
      if (maxSpan > 2000) zoom = 1.20;
      else if (maxSpan > 1000) zoom = 1.28;
      else if (maxSpan < 600) zoom = 1.42;

      const pan = {
        x: Math.max(-160, Math.min(220, -((avgX - 2778) * 0.065) + 110)),
        y: Math.max(-130, Math.min(130, -((avgY - 2933) * 0.065)))
      };
      setZoomLevel(zoom);
      setPlateZoom(zoom);
      setVectorZoom(zoom);
      setPanOffset(pan);
      setPlatePanOffset(pan);
      setVectorPanOffset(pan);
      setActiveToponymFocus(null);
    }
  }, []);

  // Universal Keyboard Cartographic Navigation (Arrow pan, +/- zoom, 0 reset, F fullscreen, Alt+Arrows plate step, Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      dispatchViewportKeyboardShortcut(e, {
        containerRef,
        panStep: 48,
        onEscape: () => {
          if (selectedEntity || selectedTradeCorridor || activeToponymFocus) {
            setSelectedEntity(null);
            setSelectedTradeCorridor(null);
            setActiveToponymFocus(null);
            if (onClearFocusedEntity) onClearFocusedEntity();
            resetPane('both');
          }
        },
        onPrev: () => {
          const prevIdx = (HISTORICAL_MAP_PLATES.findIndex(p => p.id === selectedPlate.id) - 1 + HISTORICAL_MAP_PLATES.length) % HISTORICAL_MAP_PLATES.length;
          const prevPlate = HISTORICAL_MAP_PLATES[prevIdx];
          if (onSelectPlate) onSelectPlate(prevPlate);
          resetPane('both');
        },
        onNext: () => {
          const nextIdx = (HISTORICAL_MAP_PLATES.findIndex(p => p.id === selectedPlate.id) + 1) % HISTORICAL_MAP_PLATES.length;
          const nextPlate = HISTORICAL_MAP_PLATES[nextIdx];
          if (onSelectPlate) onSelectPlate(nextPlate);
          resetPane('both');
        },
        onPan: (dx, dy) => nudgePan(dx, dy, 'both'),
        onZoomIn: () => zoomPane('both', 0.2),
        onZoomOut: () => zoomPane('both', -0.2),
        onReset: () => resetPane('both'),
        onToggleFullscreen: toggleFullscreen,
      });
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedEntity, selectedTradeCorridor, activeToponymFocus, onClearFocusedEntity, resetPane, nudgePan, zoomPane, selectedPlate.id, onSelectPlate, toggleFullscreen]);

  // Selection of an antique plate: opens Provenance dossier, collapses kingdom panel, and resets zoom
  const handleSelectPlateItem = useCallback((plate: HistoricalMapPlate) => {
    if (onSelectPlate) onSelectPlate(plate);
    setIsDossierOpen(true);
    if (typeof window !== 'undefined' && window.innerWidth < 1280) {
      setIsFilmstripOpen(false);
    }
    setSelectedEntity(null);
    setZoomLevel(1.0);
    setPlateZoom(1.0);
    setVectorZoom(1.0);
    setPanOffset({ x: 0, y: 0 });
    setPlatePanOffset({ x: 0, y: 0 });
    setVectorPanOffset({ x: 0, y: 0 });
    setActiveToponymFocus(null);
  }, [onSelectPlate]);

  // Plate pagination handlers
  const currentPlateIndex = HISTORICAL_MAP_PLATES.findIndex(p => p.id === selectedPlate.id);
  const handlePrevPlate = useCallback(() => {
    const prevIdx = (currentPlateIndex - 1 + HISTORICAL_MAP_PLATES.length) % HISTORICAL_MAP_PLATES.length;
    handleSelectPlateItem(HISTORICAL_MAP_PLATES[prevIdx]);
  }, [currentPlateIndex, handleSelectPlateItem]);

  const handleNextPlate = useCallback(() => {
    const nextIdx = (currentPlateIndex + 1) % HISTORICAL_MAP_PLATES.length;
    handleSelectPlateItem(HISTORICAL_MAP_PLATES[nextIdx]);
  }, [currentPlateIndex, handleSelectPlateItem]);

  // Center and zoom when focusedEntity prop is supplied (e.g. from Kingdoms matrix view)
  useEffect(() => {
    if (focusedEntity) {
      focusOnEntity(focusedEntity);
    }
  }, [focusedEntity, focusOnEntity]);

  // Pre-colonial kingdom active checker based on chronology
  const isEntityActiveInChronology = useCallback((entityId: string): boolean => {
    if (selectedChronologyYear === null) return true;
    const span = KINGDOM_CHRONOLOGY[entityId];
    if (!span) return true;
    return selectedChronologyYear >= span.start && selectedChronologyYear <= span.end;
  }, [selectedChronologyYear]);

  // Deep-link copy handler
  const handleCopyDeepLink = async () => {
    const origin = window.location.origin;
    const pathname = window.location.pathname;
    const params = new URLSearchParams();
    params.set('plate', selectedPlate.id);
    if (comparisonMode !== 'curtain') params.set('mode', comparisonMode);
    if (selectedEntity) params.set('kingdom', selectedEntity.id);
    if (selectedChronologyYear !== null) params.set('year', String(selectedChronologyYear));
    const url = `${origin}${pathname}#archival-cartography?${params.toString()}`;
    await copyToClipboard(url, 'deeplink', 'Copied deep link to clipboard');
  };

  // Copy citation handler
  const handleCopyCitation = async () => {
    const text = `${selectedPlate.cartographer} (${selectedPlate.year}). "${selectedPlate.title}." ${selectedPlate.source}. Preserved at ${selectedPlate.institution}.`;
    await copyToClipboard(text, 'citation', 'Copied archival plate citation to clipboard');
  };

  // Dynamic Country fill function
  const getCountryFill = useCallback((country: { id: string; unRegion: AfricanRegion; originalColor?: string; name?: string }) => {
    const canonicalColor = getCanonicalCountryColor(country.id);
    const baseColor = canonicalColor || country.originalColor || getRegionTonalPalette(country.unRegion).unBaseColor || '#0a9bc3';

    const activeTarget = hoveredEntity || selectedEntity;
    if (activeTarget) {
      const isEncompassed = activeTarget.modernCountries.some(
        c => c.toLowerCase() === (country.name || '').toLowerCase() || country.id.toLowerCase().includes(c.toLowerCase().slice(0, 3))
      );
      if (isEncompassed) {
        return activeTarget.color;
      }
    }

    const hex = baseColor.startsWith('#') ? baseColor.slice(0, 7) : baseColor;

    if (borderVibrancy === 'vibrant') {
      return hex;
    } else if (borderVibrancy === 'balanced') {
      return `${hex}cc`;
    } else if (borderVibrancy === 'subdued') {
      return `${hex}80`;
    } else if (borderVibrancy === 'contrast') {
      return hex;
    }
    return hex;
  }, [borderVibrancy, hoveredEntity, selectedEntity]);

  return (
    <div
      ref={viewerRootRef}
      className={`w-full flex flex-col overflow-hidden bg-[#FAF8F5] dark:bg-stone-950 select-none ${
        isFullscreen ? 'fixed inset-0 z-50 h-[100dvh]' : 'relative h-[calc(100vh-64px)] min-h-[600px]'
      }`}
    >
      
      {/* =========================================================================
          1. INTEGRATED FULL-BLEED FIXED VIEWER HEADER CONTROLS BAR
          (2 neatly tightened control rows with dedicated left spacing for nav drawer)
          ========================================================================= */}
      <header className="w-full shrink-0 border-b border-stone-200/90 dark:border-stone-800/90 bg-[#FAF8F5]/98 dark:bg-stone-950/98 backdrop-blur-md pl-14 sm:pl-16 lg:pl-18 pr-3 sm:pr-4 lg:pr-5 py-2 flex flex-col gap-1.5 z-20 overflow-x-auto no-scrollbar shadow-xs">
        
        {/* ROW 1: Title, Plate Badge, Layer Toggles, and Zoom Controls */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 min-w-0">
          
          {/* Left: View Title & Active Plate Badge */}
          <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 min-w-0 flex-1">
            <h1 className="font-serif font-bold text-xs sm:text-sm md:text-base text-stone-900 dark:text-stone-100 whitespace-nowrap">
              Georeferenced Map Curtain
            </h1>
            <span className="text-stone-400" aria-hidden="true">·</span>
            <span className="font-mono text-[10px] font-bold text-amber-900 dark:text-amber-300 truncate max-w-[260px] sm:max-w-none">
              {selectedPlate.year} · {selectedPlate.shortTitle || selectedPlate.cartographer}
            </span>
            <span className="text-[10px] font-mono text-stone-500 dark:text-stone-400 hidden 2xl:inline truncate">
              · 17th–18th Century Cartography vs. 2026 Borders
            </span>
          </div>

          {/* Right: Layer Toggles & Zoom Controls */}
          <div className="flex items-center flex-wrap gap-1 sm:gap-2 shrink-0 text-xs">
            {/* Layer Toggles (Kingdoms & Borders) + Chronology Scrubber Trigger */}
            <div className="flex items-center gap-1 p-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[#E5DDD0] dark:border-[#38322B]">
              <button
                type="button"
                onClick={() => setShowPreColonialKingdoms(v => !v)}
                className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all cursor-pointer border ${
                  showPreColonialKingdoms
                    ? 'bg-purple-500/20 text-purple-900 dark:text-purple-200 border-purple-500/50 shadow-2xs'
                    : 'bg-transparent text-stone-500 border-transparent opacity-60 line-through'
                }`}
                title="Toggle Pre-Colonial Kingdoms overlay"
              >
                <MapPin className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                <span className="hidden sm:inline">Kingdoms</span>
              </button>

              {showPreColonialKingdoms && (
                <button
                  type="button"
                  onClick={() => setIsChronologyOpen(o => !o)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all cursor-pointer border ${
                    isChronologyOpen || selectedChronologyYear !== null
                      ? 'bg-purple-700 text-white border-purple-700 shadow-2xs'
                      : 'bg-transparent text-purple-700 dark:text-purple-300 border-purple-400/40 hover:bg-purple-50 dark:hover:bg-purple-900/30'
                  }`}
                  title="Toggle Chronological Era Scrubber (100–1900 CE)"
                >
                  <Clock className="w-3 h-3" />
                  <span className="hidden md:inline">
                    {selectedChronologyYear ? `${selectedChronologyYear} CE` : 'Timeline'}
                  </span>
                </button>
              )}

              {showPreColonialKingdoms && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowKingdomTerritoryPolygons(p => !p)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all cursor-pointer border ${
                      showKingdomTerritoryPolygons
                        ? 'bg-purple-500/20 text-purple-900 dark:text-purple-200 border-purple-500/50 shadow-2xs'
                        : 'bg-transparent text-stone-500 border-transparent opacity-60 line-through'
                    }`}
                    title="Toggle Pre-Colonial Imperial Extent Polygons"
                  >
                    <Compass className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                    <span className="hidden md:inline">Extents</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowTradeCorridors(tc => !tc);
                      if (showTradeCorridors) {
                        setSelectedTradeCorridor(null);
                      }
                    }}
                    className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all cursor-pointer border ${
                      showTradeCorridors
                        ? 'bg-amber-500/20 text-amber-900 dark:text-amber-200 border-amber-500/50 shadow-2xs'
                        : 'bg-transparent text-stone-500 border-transparent opacity-60 line-through'
                    }`}
                    title="Toggle Historical Trade Corridors (Gold, Salt, Cowries, Copper, Ivory)"
                  >
                    <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                    <span className="hidden md:inline">Trade Corridors</span>
                  </button>

                  {/* Commodity Quick Filter Dropdown/Chips */}
                  {showTradeCorridors && (
                    <div className="hidden xl:flex items-center gap-0.5 p-0.5 rounded-lg bg-black/5 dark:bg-white/5 border border-[#E5DDD0] dark:border-[#38322B] text-[9.5px] font-mono">
                      {(['all', 'gold', 'salt', 'copper', 'cowries', 'kola', 'ivory'] as string[]).map(com => (
                        <button
                          key={com}
                          type="button"
                          onClick={() => setActiveCommodityFilter(com)}
                          className={`px-1.5 py-0.5 rounded uppercase font-bold transition-all cursor-pointer ${
                            activeCommodityFilter === com
                              ? 'bg-amber-700 text-white shadow-2xs'
                              : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
                          }`}
                          title={`Filter trade corridors: ${com}`}
                        >
                          {com}
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsToponymConcordanceOpen(true)}
                    className="px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all cursor-pointer border bg-blue-500/15 text-blue-900 dark:text-blue-200 border-blue-500/40 hover:bg-blue-500/25"
                    title="Open Toponymic Concordance Index (Antique Names ⇄ Indigenous ⇄ 2026 Nations)"
                  >
                    <BookOpen className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                    <span className="hidden lg:inline">Concordance</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowToponymPins(tp => !tp);
                      if (showToponymPins) setSelectedToponymPin(null);
                    }}
                    className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                      showToponymPins
                        ? 'bg-rose-500/20 text-rose-900 dark:text-rose-200 border-rose-500/50 shadow-2xs font-bold'
                        : 'bg-transparent text-stone-600 dark:text-stone-400 border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800'
                    }`}
                    title="Toggle Synchronized Dual-Era Toponym Crosshairs"
                  >
                    <Crosshair className={`w-3 h-3 ${showToponymPins ? 'text-rose-600 dark:text-rose-400' : 'text-stone-500'}`} />
                    <span className="hidden sm:inline">Crosshairs</span>
                    <span className="text-[9px] font-mono px-1 rounded-full bg-rose-500/20 text-rose-800 dark:text-rose-300 font-bold">
                      {TOPONYM_CONCORDANCE_INDEX.length}
                    </span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setShowModernBorders(v => !v)}
                className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all cursor-pointer border ${
                  showModernBorders
                    ? 'bg-emerald-500/20 text-emerald-900 dark:text-emerald-200 border-emerald-500/50 shadow-2xs'
                    : 'bg-transparent text-stone-500 border-transparent opacity-60 line-through'
                }`}
                title="Toggle Modern 2026 Sovereign Borders"
              >
                <Layers className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span className="hidden sm:inline">Borders</span>
              </button>
            </div>

            {/* Side-by-Side Pan/Zoom Synchronization Toggle */}
            {comparisonMode === 'sideBySide' && (
              <div className="flex items-center gap-1 p-0.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
                <button
                  type="button"
                  onClick={() => setIsSyncedPanZoom(s => !s)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    isSyncedPanZoom
                      ? 'bg-amber-600 text-white shadow-2xs'
                      : 'bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
                  }`}
                  title={isSyncedPanZoom ? "Pan & Zoom is Synchronized between panes (Click to unlock independent pan)" : "Pan & Zoom is Independent (Click to synchronize)"}
                >
                  {isSyncedPanZoom ? <Link2 className="w-3 h-3" /> : <Unlink2 className="w-3 h-3 text-stone-400" />}
                  <span className="hidden md:inline">{isSyncedPanZoom ? "Synced" : "Independent"}</span>
                </button>
              </div>
            )}

            <div className="w-[1px] h-4 bg-[#E5DDD0] dark:bg-[#38322B] shrink-0 hidden sm:block" />

            {/* Zoom Controls */}
            <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[#E5DDD0] dark:border-[#38322B]">
              <button
                type="button"
                onClick={() => zoomPane('both', -0.15)}
                aria-label="Zoom Out"
                className="w-6 h-6 rounded-lg flex items-center justify-center text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                title="Zoom Out (or Mouse Wheel down)"
              >
                <ZoomOut className="w-3 h-3" aria-hidden="true" />
              </button>

              <span className="text-[10px] font-mono font-bold text-stone-800 dark:text-stone-200 min-w-[2.2rem] text-center font-tabular">
                {Math.round(zoomLevel * 100)}%
              </span>

              <button
                type="button"
                onClick={() => zoomPane('both', 0.15)}
                aria-label="Zoom In"
                className="w-6 h-6 rounded-lg flex items-center justify-center text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                title="Zoom In (or Mouse Wheel up)"
              >
                <ZoomIn className="w-3 h-3" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => resetPane('both')}
                aria-label="Reset View to 100%"
                className="w-6 h-6 rounded-lg flex items-center justify-center text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                title="Reset to 100% Uncropped Full Africa View"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
                className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                  isFullscreen
                    ? 'bg-amber-700 text-white shadow-xs'
                    : 'text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/10'
                }`}
                title={isFullscreen ? 'Exit Fullscreen (F)' : 'Enter Fullscreen (F)'}
              >
                {isFullscreen ? <Minimize2 className="w-3 h-3" aria-hidden="true" /> : <Maximize2 className="w-3 h-3" aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>

        {/* ROW 2: Workbench Switcher, Comparison Modes, Slider, and Border Vibrancy */}
        <div className="flex items-center justify-between gap-2 min-w-0 pt-0.5 border-t border-stone-200/60 dark:border-stone-800/60">
          
          {/* Left: Workbench Switcher */}
          <div className="flex items-center gap-1 shrink-0">
            {onSelectWorkbenchTab && (
              <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[#E5DDD0] dark:border-[#38322B]">
                <button
                  type="button"
                  onClick={() => onSelectWorkbenchTab('curtain')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer ${
                    activeWorkbenchTab === 'curtain'
                      ? 'bg-amber-700 text-white shadow-xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                  title="Georeferenced Map Curtain Workbench"
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  <span>Curtain</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectWorkbenchTab('streamlines')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer ${
                    activeWorkbenchTab === 'streamlines'
                      ? 'bg-cyan-700 text-white shadow-xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                  title="Seasonal Oceanic Streamlines Workbench"
                >
                  <Wind className="w-3 h-3 text-cyan-400" />
                  <span>Streamlines</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectWorkbenchTab('kingdoms')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer ${
                    activeWorkbenchTab === 'kingdoms'
                      ? 'bg-purple-700 text-white shadow-xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                  title="Pre-Colonial Kingdoms Matrix Workbench"
                >
                  <Compass className="w-3 h-3 text-purple-400" />
                  <span>Kingdoms</span>
                </button>
              </div>
            )}
          </div>

          {/* Right: Comparison Mode Tabs, Dynamic Slider & Vibrancy */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0 text-xs">
            {/* Comparison Mode Switcher */}
            <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[#E5DDD0] dark:border-[#38322B]">
              <button
                type="button"
                onClick={() => setComparisonMode('curtain')}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer ${
                  comparisonMode === 'curtain'
                    ? 'bg-amber-700 text-white shadow-xs'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
                title="Interactive Split Curtain Comparison"
              >
                <SlidersHorizontal className="w-3 h-3" aria-hidden="true" />
                <span>Split Curtain</span>
              </button>

              <button
                type="button"
                onClick={() => setComparisonMode('opacity')}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer ${
                  comparisonMode === 'opacity'
                    ? 'bg-amber-700 text-white shadow-xs'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
                title="Alpha Opacity Blend Mode"
              >
                <Layers className="w-3 h-3" aria-hidden="true" />
                <span>Opacity</span>
              </button>

              <button
                type="button"
                onClick={() => setComparisonMode('sideBySide')}
                className={`hidden md:flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer ${
                  comparisonMode === 'sideBySide'
                    ? 'bg-amber-700 text-white shadow-xs'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
                title="Dual Side-by-Side Viewport"
              >
                <Columns2 className="w-3 h-3" aria-hidden="true" />
                <span>Side-by-Side</span>
              </button>
            </div>

            {/* Dynamic Slider */}
            {comparisonMode === 'curtain' && (
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[#E5DDD0] dark:border-[#38322B] text-[10px] font-mono">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={curtainPosition}
                  aria-label="Curtain Position Percentage"
                  onChange={e => setCurtainPosition(Number(e.target.value))}
                  className="w-14 sm:w-20 accent-amber-700 cursor-pointer"
                  title="Curtain Position"
                />
                <span className="w-7 text-right font-bold text-amber-800 dark:text-amber-300 font-tabular">{Math.round(curtainPosition)}%</span>
              </div>
            )}

            {comparisonMode === 'opacity' && (
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[#E5DDD0] dark:border-[#38322B] text-[10px] font-mono">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={opacityLevel}
                  aria-label="Historical Plate Opacity Percentage"
                  onChange={e => setOpacityLevel(Number(e.target.value))}
                  className="w-14 sm:w-20 accent-amber-700 cursor-pointer"
                  title="Plate Opacity"
                />
                <span className="w-7 text-right font-bold text-amber-800 dark:text-amber-300 font-tabular">{Math.round(opacityLevel)}%</span>
              </div>
            )}

            {/* 2026 Borders Vibrancy */}
            <div className="hidden xl:flex items-center gap-0.5 p-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[#E5DDD0] dark:border-[#38322B]">
              {(['vibrant', 'balanced', 'subdued', 'contrast'] as BorderVibrancy[]).map(mode => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setBorderVibrancy(mode)}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold capitalize transition-all cursor-pointer ${
                    borderVibrancy === mode
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                  title={`2026 Sovereign Boundaries: ${mode}`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chronology Scrubber Drawer (Expandable when user toggles Chronology) */}
        <AnimatePresence>
          {showPreColonialKingdoms && isChronologyOpen && (
            <m.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="w-full pt-1.5 pb-1 border-t border-purple-500/25 bg-purple-500/10 dark:bg-purple-950/30 px-3 rounded-xl flex flex-col gap-1.5 overflow-hidden"
            >
              <div className="flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <History className="w-3.5 h-3.5 text-purple-700 dark:text-purple-300" />
                  <span className="text-[10.5px] font-mono font-bold text-purple-950 dark:text-purple-200">
                    Dynastic Chronology Scrubber · {selectedChronologyYear ? `${selectedChronologyYear} CE` : 'All Eras (100–1900 CE)'}
                  </span>
                </div>

                {/* Quick Era Presets */}
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
                  <button
                    type="button"
                    onClick={() => setSelectedChronologyYear(null)}
                    className={`px-2 py-0.5 rounded-lg text-[9.5px] font-mono font-bold transition-all cursor-pointer ${
                      selectedChronologyYear === null
                        ? 'bg-purple-700 text-white shadow-2xs'
                        : 'bg-white/80 dark:bg-stone-900/80 text-stone-700 dark:text-stone-300 hover:bg-purple-100 dark:hover:bg-purple-900/50'
                    }`}
                  >
                    All Eras
                  </button>
                  {[
                    { year: 350, label: '350 CE (Aksum)' },
                    { year: 800, label: '800 CE (Kanem)' },
                    { year: 1250, label: '1250 CE (Mali)' },
                    { year: 1350, label: '1350 CE (Zimbabwe)' },
                    { year: 1500, label: '1500 CE (Songhai/Kongo)' },
                    { year: 1650, label: '1650 CE (Oyo/Benin)' },
                    { year: 1750, label: '1750 CE (Ashanti/Dahomey)' }
                  ].map(p => (
                    <button
                      key={p.year}
                      type="button"
                      onClick={() => setSelectedChronologyYear(p.year)}
                      className={`px-2 py-0.5 rounded-lg text-[9.5px] font-mono font-bold transition-all cursor-pointer whitespace-nowrap ${
                        selectedChronologyYear === p.year
                          ? 'bg-purple-700 text-white shadow-2xs'
                          : 'bg-white/80 dark:bg-stone-900/80 text-stone-700 dark:text-stone-300 hover:bg-purple-100 dark:hover:bg-purple-900/50'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setDimInactiveKingdoms(d => !d)}
                  className="text-[9.5px] font-mono text-purple-700 dark:text-purple-300 hover:underline cursor-pointer hidden lg:inline"
                >
                  {dimInactiveKingdoms ? 'Mode: Dim Inactive' : 'Mode: Hide Inactive'}
                </button>
              </div>

              {/* Slider Bar */}
              <div className="flex items-center gap-3 w-full">
                <span className="text-[9px] font-mono font-bold text-stone-500">100 CE</span>
                <input
                  type="range"
                  min="100"
                  max="1900"
                  step="25"
                  value={selectedChronologyYear ?? 1350}
                  onChange={e => setSelectedChronologyYear(Number(e.target.value))}
                  className="flex-1 accent-purple-600 h-1.5 bg-stone-200 dark:bg-stone-700 rounded-lg cursor-pointer"
                />
                <span className="text-[9px] font-mono font-bold text-stone-500">1900 CE</span>
              </div>

              {/* Contextual Milestone Banner */}
              {selectedChronologyYear && (
                <div className="text-[10.5px] font-serif text-purple-950 dark:text-purple-100 bg-white/80 dark:bg-stone-900/80 px-2.5 py-1 rounded-lg border border-purple-200/60 dark:border-purple-800/50 flex items-center justify-between">
                  <span>
                    {(() => {
                      const activeCount = PRE_COLONIAL_ENTITIES.filter(e => isEntityActiveInChronology(e.id)).length;
                      const closestMilestone = CHRONOLOGY_MILESTONES.reduce((prev, curr) => 
                        Math.abs(curr.year - selectedChronologyYear) < Math.abs(prev.year - selectedChronologyYear) ? curr : prev
                      );
                      return `${activeCount} kingdoms active in ${selectedChronologyYear} CE • ${closestMilestone.title}: ${closestMilestone.desc}`;
                    })()}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedChronologyYear(null)}
                    className="text-[9.5px] font-mono text-purple-700 dark:text-purple-300 hover:underline ml-2 cursor-pointer"
                  >
                    Clear Filter
                  </button>
                </div>
              )}
            </m.div>
          )}
        </AnimatePresence>
      </header>

      {/* =========================================================================
          2. MIDDLE VIEWPORT: VERTICAL FILMSTRIP (LEFT) + MAP CANVAS + DOSSIER (RIGHT)
          (Dossier extends full-height to the bottom; Filmstrip is docked on the left)
          ========================================================================= */}
      <div className="flex-1 w-full flex flex-row overflow-hidden relative min-h-0">
        
        {/* Floating Toponym Callout Indicator */}
        <AnimatePresence>
          {activeToponymFocus && (
            <m.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-3 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-2xl bg-amber-950/95 text-amber-200 backdrop-blur-md border border-amber-500/50 shadow-xl text-xs font-serif flex items-center gap-3 max-w-[90vw]"
            >
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <div className="text-left truncate">
                <strong className="text-amber-100 font-bold">{activeToponymFocus.name}:</strong>{' '}
                <span className="text-[11px] text-amber-200/90 font-sans">{activeToponymFocus.note}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveToponymFocus(null);
                  setZoomLevel(1.0);
                  setPanOffset({ x: 0, y: 0 });
                  setPlatePanOffset({ x: 0, y: 0 });
                  setVectorPanOffset({ x: 0, y: 0 });
                }}
                className="px-2 py-0.5 rounded-lg bg-amber-500/30 hover:bg-amber-500/50 text-amber-100 font-mono text-[9px] font-bold transition-colors cursor-pointer shrink-0"
              >
                Reset View
              </button>
            </m.div>
          )}
        </AnimatePresence>

        {/* Floating Left Button when Filmstrip is collapsed */}
        <AnimatePresence>
          {!isFilmstripOpen && (
            <m.button
              type="button"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ type: "spring", damping: 28, stiffness: 350 }}
              onClick={handleOpenFilmstrip}
              className="absolute top-3.5 left-3.5 z-30 flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border border-stone-300 dark:border-stone-700 text-xs font-mono font-bold text-amber-800 dark:text-amber-300 shadow-md hover:shadow-lg cursor-pointer transition-all active:scale-95"
              title="Expand Antique Plates Filmstrip"
            >
              <PanelLeftOpen className="w-3.5 h-3.5 text-amber-600" />
              <span>Plates ({HISTORICAL_MAP_PLATES.length})</span>
            </m.button>
          )}
        </AnimatePresence>

        {/* Vertical Left-Aligned Thumbnail Filmstrip */}
        <AnimatePresence>
          {isFilmstripOpen && (
            <m.aside
              initial={{ opacity: 0, x: -60, width: 0 }}
              animate={{ opacity: 1, x: 0, width: 230 }}
              exit={{ opacity: 0, x: -60, width: 0 }}
              transition={{ type: "spring", damping: 28, stiffness: 350 }}
              className="w-52 sm:w-56 lg:w-[230px] shrink-0 h-full border-r border-stone-200 dark:border-stone-800 bg-[#FAF8F5] dark:bg-stone-950 flex flex-col z-20 shadow-xs overflow-hidden"
              id="vertical-thumbnail-filmstrip"
            >
              {/* Vertical Filmstrip Header */}
              <div className="p-3 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between gap-2 bg-[#FAF8F5]/80 dark:bg-stone-950/80 shrink-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <ImageIcon className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span className="text-[10px] font-mono uppercase font-bold tracking-wider text-amber-800 dark:text-amber-400 truncate">
                    Plates ({HISTORICAL_MAP_PLATES.length})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCloseFilmstrip}
                  className="p-1 rounded-lg text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer shrink-0"
                  title="Collapse filmstrip"
                  aria-label="Collapse filmstrip"
                >
                  <PanelLeftClose className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Scrollable Vertical Card List */}
              <div 
                ref={filmstripScrollRef}
                className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-2"
              >
                {HISTORICAL_MAP_PLATES.map(plate => {
                  const isSelected = selectedPlate.id === plate.id;
                  return (
                    <button
                      key={plate.id}
                      type="button"
                      onClick={() => handleSelectPlateItem(plate)}
                      className={`w-full p-1.5 rounded-xl border text-left transition-all cursor-pointer group flex flex-col gap-1.5 ${
                        isSelected
                          ? 'bg-amber-500/15 border-amber-500/70 shadow-xs ring-2 ring-amber-500/40'
                          : 'bg-white/80 dark:bg-stone-900/80 border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600'
                      }`}
                      title={`${plate.title} (${plate.year}) by ${plate.cartographer}`}
                    >
                      <div className="relative aspect-16/10 rounded-lg overflow-hidden bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">
                        <AntiquePlateCanvas
                          plate={plate}
                          isThumbnail={true}
                          className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-1 right-1 z-10 px-1 py-0.2 rounded bg-stone-900/90 text-amber-300 font-mono text-[8.5px] font-bold border border-amber-500/30">
                          {plate.year}
                        </div>
                      </div>

                      <div className="w-full min-w-0 px-0.5 overflow-hidden">
                        <h2 
                          className="w-full font-serif font-bold text-[11px] text-stone-900 dark:text-stone-100 truncate group-hover:text-amber-800 dark:group-hover:text-amber-400 leading-tight block overflow-hidden text-ellipsis whitespace-nowrap"
                          title={plate.title}
                        >
                          {plate.shortTitle || plate.title}
                        </h2>
                        <p 
                          className="w-full text-[9.5px] font-mono text-stone-700 dark:text-stone-300 truncate block overflow-hidden text-ellipsis whitespace-nowrap"
                          title={plate.cartographer}
                        >
                          {plate.cartographer}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </m.aside>
          )}
        </AnimatePresence>

        {/* Main Map Viewport */}
        <div 
          ref={containerRef}
          tabIndex={0}
          aria-label="Historical map comparison viewport. Use arrow keys to pan, plus or minus to zoom, 0 to reset, F for fullscreen, and Alt plus arrows to switch plates."
          onWheel={handleWheelZoom}
          className={`flex-1 relative w-full ${isDossierOpen ? 'lg:w-7/12 xl:w-2/3' : ''} h-full overflow-hidden flex items-center justify-center select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500`}
        >
          {comparisonMode === 'sideBySide' ? (
            /* Side-by-Side Dual Viewport Mode with Full Synchronized Zoom & Pan */
            <div className="w-full h-full grid grid-cols-1 lg:grid-cols-2 gap-3 p-2 sm:p-3 relative overflow-hidden">
              
              {/* Historical Plate Pane */}
              <div 
                className="relative rounded-2xl overflow-hidden border border-stone-300 dark:border-stone-800 bg-[#F4EFE6] dark:bg-stone-900 flex flex-col shadow-xs select-none touch-none cursor-grab active:cursor-grabbing group"
                onPointerDown={(e) => handlePointerDownPan(e, 'plate')}
                onPointerMove={handlePointerMovePan}
                onPointerUp={handlePointerUpPan}
                onPointerCancel={handlePointerUpPan}
                onWheel={(e) => handlePaneWheel(e, 'plate')}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  zoomPane('plate', 0.25);
                }}
              >
                {/* Pane Header Info */}
                <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-2 max-w-[calc(100%-170px)] pointer-events-none">
                  <div className="px-2.5 py-0.5 rounded-md bg-stone-900/85 text-amber-300 font-mono text-[10px] font-bold backdrop-blur-md border border-amber-500/30 truncate shadow-xs">
                    {selectedPlate.year} · {selectedPlate.shortTitle || selectedPlate.cartographer}
                  </div>
                </div>

                {/* Pane Floating Zoom HUD */}
                <div 
                  className="absolute top-2.5 right-2.5 z-20 flex items-center gap-0.5 bg-stone-900/90 text-white rounded-xl p-0.5 border border-white/20 backdrop-blur-md shadow-md"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => zoomPane('plate', -0.2)}
                    className="p-1 rounded-lg hover:bg-white/20 text-stone-200 hover:text-white transition-colors cursor-pointer"
                    title={isSyncedPanZoom ? "Zoom Out Both Viewports" : "Zoom Out Historical Plate"}
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono text-[9px] font-bold px-1.5 min-w-[2.6rem] text-center font-tabular text-amber-300">
                    {Math.round((isSyncedPanZoom ? zoomLevel : plateZoom) * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => zoomPane('plate', 0.2)}
                    className="p-1 rounded-lg hover:bg-white/20 text-stone-200 hover:text-white transition-colors cursor-pointer"
                    title={isSyncedPanZoom ? "Zoom In Both Viewports" : "Zoom In Historical Plate"}
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => resetPane('plate')}
                    className="p-1 rounded-lg hover:bg-white/20 text-stone-300 hover:text-white transition-colors cursor-pointer"
                    title={isSyncedPanZoom ? "Reset Both to 100%" : "Reset Historical Plate to 100%"}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Pane Canvas with Zoom & Pan Transform */}
                <div className="w-full h-full flex items-center justify-center p-2 overflow-hidden pointer-events-none">
                  <div 
                    className="w-full h-full flex items-center justify-center transition-transform duration-75 origin-center pointer-events-none"
                    style={{
                      transform: `scale(${isSyncedPanZoom ? zoomLevel : plateZoom}) translate(${((isSyncedPanZoom ? panOffset.x : platePanOffset.x) / (isSyncedPanZoom ? zoomLevel : plateZoom))}px, ${((isSyncedPanZoom ? panOffset.y : platePanOffset.y) / (isSyncedPanZoom ? zoomLevel : plateZoom))}px)`
                    }}
                  >
                    <AntiquePlateCanvas plate={selectedPlate} className="w-full h-full max-h-[78vh] rounded-xl object-contain pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Contemporary Sovereign Vector Pane */}
              <div 
                className="relative rounded-2xl overflow-hidden border border-stone-300 dark:border-stone-800 bg-[#FAF8F5] dark:bg-stone-950 flex flex-col items-center justify-center p-2 shadow-xs select-none touch-none cursor-grab active:cursor-grabbing group"
                onPointerDown={(e) => handlePointerDownPan(e, 'vector')}
                onPointerMove={handlePointerMovePan}
                onPointerUp={handlePointerUpPan}
                onPointerCancel={handlePointerUpPan}
                onWheel={(e) => handlePaneWheel(e, 'vector')}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  zoomPane('vector', 0.25);
                }}
              >
                {/* Pane Header Info */}
                <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-2 max-w-[calc(100%-170px)] pointer-events-none">
                  <div className="px-2.5 py-0.5 rounded-md bg-emerald-950/85 text-emerald-300 font-mono text-[10px] font-bold backdrop-blur-md border border-emerald-500/30 truncate shadow-xs">
                    2026 Sovereign Map (54 Nations)
                  </div>
                </div>

                {/* Pane Floating Zoom HUD */}
                <div 
                  className="absolute top-2.5 right-2.5 z-20 flex items-center gap-0.5 bg-stone-900/90 text-white rounded-xl p-0.5 border border-white/20 backdrop-blur-md shadow-md"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => zoomPane('vector', -0.2)}
                    className="p-1 rounded-lg hover:bg-white/20 text-stone-200 hover:text-white transition-colors cursor-pointer"
                    title={isSyncedPanZoom ? "Zoom Out Both Viewports" : "Zoom Out Contemporary Map"}
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono text-[9px] font-bold px-1.5 min-w-[2.6rem] text-center font-tabular text-emerald-300">
                    {Math.round((isSyncedPanZoom ? zoomLevel : vectorZoom) * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => zoomPane('vector', 0.2)}
                    className="p-1 rounded-lg hover:bg-white/20 text-stone-200 hover:text-white transition-colors cursor-pointer"
                    title={isSyncedPanZoom ? "Zoom In Both Viewports" : "Zoom In Contemporary Map"}
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => resetPane('vector')}
                    className="p-1 rounded-lg hover:bg-white/20 text-stone-300 hover:text-white transition-colors cursor-pointer"
                    title={isSyncedPanZoom ? "Reset Both to 100%" : "Reset Contemporary Map to 100%"}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Pane Canvas with Zoom & Pan Transform */}
                <div className="w-full h-full flex items-center justify-center overflow-hidden pointer-events-none">
                  <div 
                    className="w-full h-full flex items-center justify-center transition-transform duration-75 origin-center pointer-events-none"
                    style={{
                      transform: `scale(${isSyncedPanZoom ? zoomLevel : vectorZoom}) translate(${((isSyncedPanZoom ? panOffset.x : vectorPanOffset.x) / (isSyncedPanZoom ? zoomLevel : vectorZoom))}px, ${((isSyncedPanZoom ? panOffset.y : vectorPanOffset.y) / (isSyncedPanZoom ? zoomLevel : vectorZoom))}px)`
                    }}
                  >
                    <svg
                      viewBox={AFRICA_FINAL_VIEWBOX}
                      className="w-full h-full max-w-[92vw] max-h-[78vh] select-none"
                      preserveAspectRatio="xMidYMid meet"
                    >
                      <g key={`side-by-side-vibrancy-${borderVibrancy}`} opacity={0.92}>
                        <AfricaMapFinalLayer
                          mapData={mapData}
                          selectedEntityId={null}
                          activeTooltipEntityId={null}
                          hoveredEntityId={null}
                          hoveredAdmin1={null}
                          showAdmin1Borders={borderVibrancy === 'contrast' || borderVibrancy === 'vibrant'}
                          showGraticuleAndCompass={showGraticules}
                          showThematicOverlays={false}
                          showPowerPlants={false}
                          showProtectedAreas={false}
                          visibleRegions={new Set(['Northern Africa', 'Western Africa', 'Central Africa', 'Eastern Africa', 'Southern Africa'])}
                          activeRegionFilter="All"
                          getCountryFill={getCountryFill}
                          handleCountryHover={() => {}}
                          handleCountryLeave={() => {}}
                          handleCountryClick={() => {}}
                          setHoveredAdmin1={() => {}}
                        />
                      </g>

                      {/* Optional Pre-Colonial Kingdoms Beacons in Side-by-Side */}
                      {showPreColonialKingdoms && (
                        <g id="preColonialKingdomBeaconsSideBySide" transform={AFRICA_FINAL_TRANSFORM} className="pointer-events-auto">
                          {PRE_COLONIAL_ENTITIES.map(entity => {
                            const [x, y] = entity.svgCoordinates;
                            const isSelected = selectedEntity?.id === entity.id;
                            const isHovered = hoveredEntity?.id === entity.id;
                            const isChronologyActive = isEntityActiveInChronology(entity.id);
                            if (!isChronologyActive && !dimInactiveKingdoms) return null;

                            let beaconOpacity = 1.0;
                            if (selectedEntity) {
                              beaconOpacity = isSelected ? 1.0 : 0.04;
                            } else if (selectedTradeCorridor) {
                              const isRelatedKingdom = selectedTradeCorridor.kingdomId === entity.id;
                              beaconOpacity = isRelatedKingdom ? 0.9 : 0.04;
                            } else if (!isChronologyActive) {
                              beaconOpacity = 0.22;
                            }

                            const cleanName = entity.name.split('(')[0].trim();
                            const textWidth = Math.max(460, cleanName.length * 52 + 180);
                            
                            let labelOffsetX = 0;
                            let labelOffsetY = -190;
                            if (entity.id === 'dahomey-kingdom') {
                              labelOffsetX = 20;
                              labelOffsetY = -200;
                            } else if (entity.id === 'benin-kingdom') {
                              labelOffsetX = 220;
                              labelOffsetY = 190;
                            } else if (entity.id === 'ashanti-empire') {
                              labelOffsetX = -560;
                              labelOffsetY = 0;
                            } else if (entity.id === 'oyo-empire') {
                              labelOffsetX = 460;
                              labelOffsetY = 2;
                            } else if (entity.id === 'mali-empire') {
                              labelOffsetX = -120;
                              labelOffsetY = -190;
                            } else if (entity.id === 'kongo-kingdom') {
                              labelOffsetX = -100;
                              labelOffsetY = 200;
                            } else if (entity.id === 'great-zimbabwe') {
                              labelOffsetX = -240;
                              labelOffsetY = -190;
                            }

                            return (
                              <g
                                key={`svg-beacon-sbs-${entity.id}`}
                                transform={`translate(${x}, ${y})`}
                                className="cursor-pointer group transition-opacity duration-300 ease-out"
                                opacity={beaconOpacity}
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  focusOnEntity(entity);
                                  if (onSelectPreColonialEntity) onSelectPreColonialEntity(entity);
                                }}
                                onMouseEnter={() => setHoveredEntity(entity)}
                                onMouseLeave={() => setHoveredEntity(null)}
                              >
                                {isChronologyActive && (isSelected || isHovered) && (
                                  <circle cx="0" cy="0" r="100" fill={entity.color}>
                                    <animate attributeName="r" values="90;480" dur="2.6s" repeatCount="indefinite" />
                                    <animate attributeName="opacity" values="0.85;0;0" dur="2.6s" repeatCount="indefinite" />
                                  </circle>
                                )}
                                <circle cx="0" cy="0" r="75" fill={entity.color} stroke="#ffffff" strokeWidth="18" className="drop-shadow-2xl" />
                                <circle cx="0" cy="0" r="26" fill="#ffffff" />
                                <g 
                                  transform={`translate(${labelOffsetX}, ${labelOffsetY})`}
                                  className="cursor-pointer pointer-events-auto"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    focusOnEntity(entity);
                                    if (onSelectPreColonialEntity) onSelectPreColonialEntity(entity);
                                  }}
                                >
                                  <rect 
                                    x={-textWidth / 2} 
                                    y="-90" 
                                    width={textWidth} 
                                    height="170" 
                                    rx="85" 
                                    fill={isSelected ? '#3b0764' : '#09090b'} 
                                    stroke={isSelected || isHovered ? '#fbbf24' : entity.color} 
                                    strokeWidth={isSelected || isHovered ? '16' : '10'} 
                                    className="drop-shadow-2xl pointer-events-auto cursor-pointer" 
                                  />
                                  <text 
                                    x="0" 
                                    y="2" 
                                    textAnchor="middle" 
                                    dominantBaseline="middle" 
                                    fill="#ffffff" 
                                    fontFamily="'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, sans-serif" 
                                    fontSize="72" 
                                    fontWeight="900" 
                                    letterSpacing="1" 
                                    className="select-none pointer-events-none"
                                  >
                                    {cleanName}
                                  </text>
                                </g>
                              </g>
                            );
                          })}
                        </g>
                      )}

                      {/* Pre-Colonial Trade Corridors in Side-by-Side View */}
                      {showTradeCorridors && (
                        <g id="preColonialTradeCorridorsSideBySide" transform={AFRICA_FINAL_TRANSFORM} className="pointer-events-auto">
                          <TradeCorridorVectorLayer
                            selectedCorridorId={selectedTradeCorridor?.id || null}
                            selectedKingdomId={selectedEntity?.id || null}
                            hoveredCorridorId={hoveredTradeCorridor?.id || null}
                            onSelectCorridor={(corr) => focusOnTradeCorridor(corr)}
                            onHoverCorridor={(corr) => setHoveredTradeCorridor(corr)}
                            activeCentury={selectedChronologyYear ? Math.ceil(selectedChronologyYear / 100) : null}
                            activeCommodityFilter={activeCommodityFilter}
                            showLabels={(isSyncedPanZoom ? zoomLevel : vectorZoom) >= 1.25}
                          />
                        </g>
                      )}
                    </svg>
                  </div>
                </div>
              </div>

              {/* Floating Synchronized Navigation & Directional Pan Toolbar */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-stone-900/90 text-white border border-white/20 backdrop-blur-md shadow-xl text-[11px] font-mono">
                <button
                  type="button"
                  onClick={() => setIsSyncedPanZoom(s => !s)}
                  className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg font-bold transition-all cursor-pointer ${
                    isSyncedPanZoom
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-white/10 text-stone-300 hover:text-white'
                  }`}
                  title={isSyncedPanZoom ? "Pan & Zoom is Synchronized between panes (Click to unlock independent pan)" : "Pan & Zoom is Independent (Click to synchronize)"}
                >
                  {isSyncedPanZoom ? <Link2 className="w-3.5 h-3.5" /> : <Unlink2 className="w-3.5 h-3.5 text-stone-400" />}
                  <span>{isSyncedPanZoom ? "Pan & Zoom Synced" : "Independent"}</span>
                </button>

                <div className="w-[1px] h-4 bg-white/20 shrink-0" />

                {/* Directional Nudge D-pad */}
                <div className="flex items-center gap-0.5" title="Directional Pan Nudge">
                  <button
                    type="button"
                    onClick={() => nudgePan(60, 0)}
                    className="p-1 rounded-md hover:bg-white/20 text-stone-300 hover:text-white transition-colors cursor-pointer"
                    title="Pan Left"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgePan(0, 60)}
                    className="p-1 rounded-md hover:bg-white/20 text-stone-300 hover:text-white transition-colors cursor-pointer"
                    title="Pan Up"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgePan(0, -60)}
                    className="p-1 rounded-md hover:bg-white/20 text-stone-300 hover:text-white transition-colors cursor-pointer"
                    title="Pan Down"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgePan(-60, 0)}
                    className="p-1 rounded-md hover:bg-white/20 text-stone-300 hover:text-white transition-colors cursor-pointer"
                    title="Pan Right"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="w-[1px] h-4 bg-white/20 shrink-0" />

                <button
                  type="button"
                  onClick={() => resetPane('both')}
                  className="flex items-center gap-1 px-2 py-0.5 rounded-lg hover:bg-white/20 text-stone-300 hover:text-white transition-colors cursor-pointer"
                  title="Reset Both Viewports to 100%"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span className="hidden sm:inline">Reset Both</span>
                </button>
              </div>
            </div>
          ) : (
            /* Full-Bleed Split-Curtain & Alpha Opacity Layered Viewport */
            <div
              className="w-full h-full flex items-center justify-center transition-transform duration-75 origin-center select-none touch-none cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => handlePointerDownPan(e, 'both')}
              onPointerMove={handlePointerMovePan}
              onPointerUp={handlePointerUpPan}
              onPointerCancel={handlePointerUpPan}
              onDoubleClick={(e) => {
                e.stopPropagation();
                zoomPane('both', 0.25);
              }}
              style={{
                transform: `scale(${zoomLevel}) translate(${panOffset.x / zoomLevel}px, ${panOffset.y / zoomLevel}px)`
              }}
            >
              {/* 1. Underlying Modern 2026 Sovereign Vector Map (Base Layer) */}
              {showModernBorders && (
                <div className="absolute inset-0 flex items-center justify-center p-2 sm:p-4 pointer-events-none">
                  <svg
                    viewBox={AFRICA_FINAL_VIEWBOX}
                    className="w-full h-full max-w-[92vw] max-h-[calc(100vh-140px)] select-none pointer-events-auto"
                    preserveAspectRatio="xMidYMid meet"
                  >
                    <g
                      key={`curtain-vibrancy-${borderVibrancy}`}
                      opacity={0.92}
                    >
                      <AfricaMapFinalLayer
                        mapData={mapData}
                        selectedEntityId={null}
                        activeTooltipEntityId={null}
                        hoveredEntityId={null}
                        hoveredAdmin1={null}
                        showAdmin1Borders={borderVibrancy === 'contrast' || borderVibrancy === 'vibrant'}
                        showGraticuleAndCompass={showGraticules}
                        showThematicOverlays={false}
                        showPowerPlants={false}
                        showProtectedAreas={false}
                        visibleRegions={new Set(['Northern Africa', 'Western Africa', 'Central Africa', 'Eastern Africa', 'Southern Africa'])}
                        activeRegionFilter="All"
                        getCountryFill={getCountryFill}
                        handleCountryHover={() => {}}
                        handleCountryLeave={() => {}}
                        handleCountryClick={() => {}}
                        setHoveredAdmin1={() => {}}
                      />
                    </g>
                  </svg>
                </div>
              )}

              {/* 2. Historical Antique Map Overlay (Controlled by Curtain or Opacity) */}
              <div
                className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center"
                style={{
                  clipPath:
                    comparisonMode === 'curtain'
                      ? `polygon(0% 0%, ${curtainPosition}% 0%, ${curtainPosition}% 100%, 0% 100%)`
                      : undefined,
                  opacity: comparisonMode === 'opacity' ? opacityLevel / 100 : 1
                }}
              >
                <div className="w-full h-full max-w-[92vw] max-h-[calc(100vh-140px)] flex items-center justify-center p-2">
                  <AntiquePlateCanvas plate={selectedPlate} className="w-full h-full object-contain" />
                </div>
              </div>

              {/* 3. Pre-Colonial Empires & Kingdoms Vector Beacons & Extents & Toponym Crosshairs (Top Layer) */}
              {(showPreColonialKingdoms || showToponymPins) && (
                <div className="absolute inset-0 flex items-center justify-center p-2 sm:p-4 pointer-events-auto z-20">
                  <svg
                    viewBox={AFRICA_FINAL_VIEWBOX}
                    className="w-full h-full max-w-[92vw] max-h-[calc(100vh-140px)] select-none pointer-events-auto"
                    preserveAspectRatio="xMidYMid meet"
                  >
                    {/* Pre-Colonial Peak Territorial Extents Polygons */}
                    {showPreColonialKingdoms && showKingdomTerritoryPolygons && (
                      <g id="preColonialTerritoryPolygons" transform={AFRICA_FINAL_TRANSFORM} className="pointer-events-none">
                        {PRE_COLONIAL_ENTITIES.map(entity => {
                          const detailed = DETAILED_KINGDOMS_DATA[entity.id];
                          if (!detailed || !detailed.territoryPolygonPath) return null;
                          const isChronologyActive = isEntityActiveInChronology(entity.id);
                          if (!isChronologyActive && !dimInactiveKingdoms) return null;
                          const isSelected = selectedEntity?.id === entity.id;

                          let polygonOpacity = 1.0;
                          if (selectedEntity) {
                            polygonOpacity = isSelected ? 1.0 : 0.04;
                          } else if (selectedTradeCorridor) {
                            const isRelatedKingdom = selectedTradeCorridor.kingdomId === entity.id;
                            polygonOpacity = isRelatedKingdom ? 0.85 : 0.04;
                          } else if (!isChronologyActive) {
                            polygonOpacity = 0.2;
                          }

                          return (
                            <path
                              key={`polygon-${entity.id}`}
                              d={detailed.territoryPolygonPath}
                              fill={entity.color}
                              fillOpacity={isSelected ? 0.32 : 0.12}
                              stroke={entity.color}
                              strokeWidth={isSelected ? 26 : 14}
                              strokeDasharray={isSelected ? "none" : "32 16"}
                              className="transition-all duration-300"
                              opacity={polygonOpacity}
                            />
                          );
                        })}
                      </g>
                    )}

                    {showPreColonialKingdoms && (
                      <g id="preColonialKingdomBeaconsTop" transform={AFRICA_FINAL_TRANSFORM} className="pointer-events-auto">
                      {PRE_COLONIAL_ENTITIES.map(entity => {
                        const [x, y] = entity.svgCoordinates;
                        const isSelected = selectedEntity?.id === entity.id;
                        const isHovered = hoveredEntity?.id === entity.id;
                        const isChronologyActive = isEntityActiveInChronology(entity.id);
                        if (!isChronologyActive && !dimInactiveKingdoms) return null;

                        let beaconOpacity = 1.0;
                        if (selectedEntity) {
                          beaconOpacity = isSelected ? 1.0 : 0.04;
                        } else if (selectedTradeCorridor) {
                          const isRelatedKingdom = selectedTradeCorridor.kingdomId === entity.id;
                          beaconOpacity = isRelatedKingdom ? 0.9 : 0.04;
                        } else if (!isChronologyActive) {
                          beaconOpacity = 0.22;
                        }

                        const cleanName = entity.name.split('(')[0].trim();
                        const textWidth = Math.max(460, cleanName.length * 52 + 180);
                        
                        let labelOffsetX = 0;
                        let labelOffsetY = -190;
                        if (entity.id === 'dahomey-kingdom') {
                          labelOffsetX = 20;
                          labelOffsetY = -200;
                        } else if (entity.id === 'benin-kingdom') {
                          labelOffsetX = 220;
                          labelOffsetY = 190;
                        } else if (entity.id === 'ashanti-empire') {
                          labelOffsetX = -560;
                          labelOffsetY = 0;
                        } else if (entity.id === 'oyo-empire') {
                          labelOffsetX = 460;
                          labelOffsetY = 2;
                        } else if (entity.id === 'mali-empire') {
                          labelOffsetX = -120;
                          labelOffsetY = -190;
                        } else if (entity.id === 'kongo-kingdom') {
                          labelOffsetX = -100;
                          labelOffsetY = 200;
                        } else if (entity.id === 'great-zimbabwe') {
                          labelOffsetX = -240;
                          labelOffsetY = -190;
                        }

                        return (
                          <g
                            key={`svg-beacon-top-${entity.id}`}
                            transform={`translate(${x}, ${y})`}
                            className="cursor-pointer group transition-opacity duration-300 ease-out"
                            opacity={beaconOpacity}
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              focusOnEntity(entity);
                              if (onSelectPreColonialEntity) onSelectPreColonialEntity(entity);
                            }}
                            onMouseEnter={() => setHoveredEntity(entity)}
                            onMouseLeave={() => setHoveredEntity(null)}
                          >
                            {/* Radiating Pulsating Radar Wave & Rings */}
                            {isChronologyActive && (isSelected || isHovered) && (
                              <>
                                <circle cx="0" cy="0" r="100" fill={entity.color}>
                                  <animate
                                    attributeName="r"
                                    values="90;480"
                                    dur="2.6s"
                                    repeatCount="indefinite"
                                  />
                                  <animate
                                    attributeName="opacity"
                                    values="0.85;0;0"
                                    dur="2.6s"
                                    repeatCount="indefinite"
                                  />
                                </circle>

                                <circle cx="0" cy="0" r="100" fill={entity.color}>
                                  <animate
                                    attributeName="r"
                                    values="90;480"
                                    dur="2.6s"
                                    begin="1.3s"
                                    repeatCount="indefinite"
                                  />
                                  <animate
                                    attributeName="opacity"
                                    values="0.85;0;0"
                                    dur="2.6s"
                                    begin="1.3s"
                                    repeatCount="indefinite"
                                  />
                                </circle>

                                <circle
                                  cx="0"
                                  cy="0"
                                  r="170"
                                  fill="none"
                                  stroke={entity.color}
                                  strokeWidth="20"
                                  strokeDasharray="28,14"
                                  opacity="1"
                                >
                                  <animate
                                    attributeName="r"
                                    values="120;175;120"
                                    dur="2s"
                                    repeatCount="indefinite"
                                  />
                                  <animate
                                    attributeName="opacity"
                                    values="0.9;0.5;0.9"
                                    dur="2s"
                                    repeatCount="indefinite"
                                  />
                                </circle>
                              </>
                            )}

                            {/* Solid Inner Jewel Core with Thick White Rim */}
                            <circle
                              cx="0"
                              cy="0"
                              r="75"
                              fill={entity.color}
                              stroke="#ffffff"
                              strokeWidth="18"
                              className="drop-shadow-2xl"
                            />

                            {/* Core Center White Dot */}
                            <circle cx="0" cy="0" r="26" fill="#ffffff" />

                            {/* High-Contrast Floating Pill Label (Clickable) */}
                            <g 
                              transform={`translate(${labelOffsetX}, ${labelOffsetY})`}
                              className="cursor-pointer pointer-events-auto"
                              onClick={(e) => {
                                e.stopPropagation();
                                focusOnEntity(entity);
                                if (onSelectPreColonialEntity) onSelectPreColonialEntity(entity);
                              }}
                            >
                              <rect
                                x={-textWidth / 2 - 16}
                                y="-105"
                                width={textWidth + 32}
                                height="200"
                                rx="100"
                                fill={entity.color}
                                opacity={isSelected || isHovered ? '0.65' : '0.3'}
                                className="pointer-events-auto cursor-pointer"
                              />

                              <rect
                                x={-textWidth / 2}
                                y="-90"
                                width={textWidth}
                                height="170"
                                rx="85"
                                fill={isSelected ? '#3b0764' : '#09090b'}
                                stroke={isSelected || isHovered ? '#fbbf24' : entity.color}
                                strokeWidth={isSelected || isHovered ? '16' : '10'}
                                className="drop-shadow-2xl pointer-events-auto cursor-pointer"
                              />

                              <text
                                x="0"
                                y="2"
                                textAnchor="middle"
                                dominantBaseline="middle"
                                fill="#ffffff"
                                fontFamily="'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, sans-serif"
                                fontSize="72"
                                fontWeight="900"
                                letterSpacing="1"
                                className="select-none pointer-events-none"
                              >
                                {cleanName}
                              </text>
                            </g>
                          </g>
                        );
                      })}
                      </g>
                    )}

                    {/* Pre-Colonial Trade Corridors Vector Layer (Inside SVG coordinate space) */}
                    {showPreColonialKingdoms && showTradeCorridors && (
                      <g id="preColonialTradeCorridorsTop" transform={AFRICA_FINAL_TRANSFORM} className="pointer-events-auto">
                        <TradeCorridorVectorLayer
                          selectedCorridorId={selectedTradeCorridor?.id || null}
                          selectedKingdomId={selectedEntity?.id || null}
                          hoveredCorridorId={hoveredTradeCorridor?.id || null}
                          onSelectCorridor={(corr) => focusOnTradeCorridor(corr)}
                          onHoverCorridor={(corr) => setHoveredTradeCorridor(corr)}
                          activeCentury={selectedChronologyYear ? Math.ceil(selectedChronologyYear / 100) : null}
                          activeCommodityFilter={activeCommodityFilter}
                          showLabels={zoomLevel >= 1.25}
                        />
                      </g>
                    )}

                    {/* Synchronized Dual-Era Toponym Crosshairs Layer */}
                    {showToponymPins && (
                      <g id="toponymConcordanceCrosshairs" transform={AFRICA_FINAL_TRANSFORM} className="pointer-events-auto">
                        {TOPONYM_CONCORDANCE_INDEX.map((item, idx) => {
                          const [x, y] = item.svgCoordinates;
                          const isSelected = selectedToponymPin?.antiqueName === item.antiqueName;

                          return (
                            <g
                              key={`toponym-pin-${idx}-${item.antiqueName}`}
                              transform={`translate(${x}, ${y})`}
                              className="cursor-pointer group pointer-events-auto"
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedToponymPin(item);
                              }}
                            >
                              {/* Pulse beacon for selected */}
                              {isSelected && (
                                <circle cx="0" cy="0" r="140" fill="#f43f5e" opacity="0.3">
                                  <animate attributeName="r" values="100;320;100" dur="2s" repeatCount="indefinite" />
                                  <animate attributeName="opacity" values="0.45;0.05;0.45" dur="2s" repeatCount="indefinite" />
                                </circle>
                              )}
                              
                              {/* Outer crosshair reticle ring */}
                              <circle
                                cx="0"
                                cy="0"
                                r="120"
                                stroke={isSelected ? '#f43f5e' : '#e11d48'}
                                strokeWidth="16"
                                strokeDasharray="32 20"
                                fill="none"
                                opacity={isSelected ? 1.0 : 0.85}
                                className="group-hover:stroke-rose-400 transition-colors"
                              />

                              {/* Crosshair reticle lines */}
                              <line x1="-180" y1="0" x2="-80" y2="0" stroke={isSelected ? '#f43f5e' : '#e11d48'} strokeWidth="14" />
                              <line x1="80" y1="0" x2="180" y2="0" stroke={isSelected ? '#f43f5e' : '#e11d48'} strokeWidth="14" />
                              <line x1="0" y1="-180" x2="0" y2="-80" stroke={isSelected ? '#f43f5e' : '#e11d48'} strokeWidth="14" />
                              <line x1="0" y1="80" x2="0" y2="180" stroke={isSelected ? '#f43f5e' : '#e11d48'} strokeWidth="14" />

                              {/* Center Ruby Jewel Core */}
                              <circle
                                cx="0"
                                cy="0"
                                r="55"
                                fill={isSelected ? '#e11d48' : '#be123c'}
                                stroke="#ffffff"
                                strokeWidth="14"
                                className="drop-shadow-lg"
                              />
                              <circle cx="0" cy="0" r="18" fill="#ffffff" />

                              {/* Toponym Label Tag */}
                              <g transform="translate(0, 160)" className="pointer-events-none">
                                <rect
                                  x={-(item.antiqueName.length * 28 + 140) / 2}
                                  y="-60"
                                  width={item.antiqueName.length * 28 + 140}
                                  height="120"
                                  rx="60"
                                  fill={isSelected ? '#881337' : '#0c0a09'}
                                  stroke={isSelected ? '#fb7185' : '#e11d48'}
                                  strokeWidth="10"
                                  opacity="0.94"
                                />
                                <text
                                  x="0"
                                  y="6"
                                  textAnchor="middle"
                                  dominantBaseline="middle"
                                  fill="#ffffff"
                                  fontFamily="'Plus Jakarta Sans Variable', system-ui, sans-serif"
                                  fontSize="46"
                                  fontWeight="800"
                                >
                                  {item.antiqueName}
                                </text>
                              </g>
                            </g>
                          );
                        })}
                      </g>
                    )}
                  </svg>
                </div>
              )}

              {/* Floating Toponym Concordance Placard */}
              <AnimatePresence>
                {selectedToponymPin && (
                  <m.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 w-[92vw] max-w-xl p-4 rounded-2xl bg-stone-900/95 dark:bg-zinc-950/95 text-stone-100 border border-rose-500/50 shadow-2xl backdrop-blur-md"
                  >
                    <div className="flex items-start justify-between gap-3 border-b border-stone-800 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
                          <Crosshair className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-[10px] font-mono uppercase tracking-wider text-rose-400 font-bold">
                            Dual-Era Toponym Crosshair
                          </div>
                          <h2 className="text-base font-serif font-bold text-stone-50">
                            {selectedToponymPin.antiqueName}
                          </h2>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedToponymForModal(selectedToponymPin.antiqueName);
                            setIsToponymConcordanceOpen(true);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/40 font-mono text-[10px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>Concordance</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedToponymPin(null)}
                          className="p-1 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 py-3 text-xs">
                      <div className="p-2.5 rounded-xl bg-stone-800/60 border border-stone-700/60">
                        <div className="text-[9.5px] font-mono uppercase text-stone-400 font-bold">Modern Toponym & Nation</div>
                        <div className="text-sm font-semibold text-emerald-300 mt-0.5">{selectedToponymPin.modernName}</div>
                        <div className="text-[11px] text-stone-300">{selectedToponymPin.modernCountry}</div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-stone-800/60 border border-stone-700/60">
                        <div className="text-[9.5px] font-mono uppercase text-stone-400 font-bold">Indigenous / Canonical Name</div>
                        <div className="text-sm font-semibold text-amber-300 mt-0.5">{selectedToponymPin.indigenousName}</div>
                        <div className="text-[10px] font-mono text-stone-400 mt-0.5">
                          {selectedToponymPin.coordinates[0].toFixed(2)}°N, {selectedToponymPin.coordinates[1].toFixed(2)}°E
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-stone-300 leading-relaxed font-sans bg-black/30 p-2.5 rounded-xl border border-stone-800/80">
                      {selectedToponymPin.note}
                    </p>

                    <div className="mt-2 text-[10px] font-mono text-stone-400 flex items-center justify-between">
                      <span className="truncate">Source: {selectedToponymPin.plateSource}</span>
                      <span className="uppercase tracking-wider px-1.5 py-0.5 rounded bg-stone-800 text-stone-300 font-bold">
                        {selectedToponymPin.category}
                      </span>
                    </div>
                  </m.div>
                )}
              </AnimatePresence>

              {/* Floating Trade Corridor Hover Indicator */}
              <AnimatePresence>
                {hoveredTradeCorridor && !selectedTradeCorridor && (
                  <m.div
                    initial={{ opacity: 0, y: -15, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -15, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-16 left-1/2 -translate-x-1/2 z-35 px-4 py-2 rounded-2xl bg-stone-950/95 text-stone-100 border border-amber-500/50 shadow-2xl backdrop-blur-md text-xs font-sans flex items-center gap-3 pointer-events-none"
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0 animate-pulse"
                      style={{ backgroundColor: hoveredTradeCorridor.color }}
                    />
                    <div className="text-left">
                      <span className="font-bold text-amber-300 font-serif">{hoveredTradeCorridor.name}</span>
                      <span className="text-[11px] text-stone-300 ml-2 font-mono">({hoveredTradeCorridor.startName} → {hoveredTradeCorridor.endName})</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-mono uppercase font-bold border border-amber-500/40">
                      Click to Inspect Dossier
                    </span>
                  </m.div>
                )}
              </AnimatePresence>

              {/* 5. Split-Curtain Draggable Divider Line */}
              {comparisonMode === 'curtain' && (
                <div
                  style={{ left: `${curtainPosition}%` }}
                  onMouseDown={handleMouseDownCurtain}
                  onTouchMove={handleTouchMoveCurtain}
                  className="absolute top-0 bottom-0 -translate-x-1/2 w-9 flex items-center justify-center cursor-ew-resize z-30 group"
                >
                  <div className="w-0.5 h-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.7)]" />
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-stone-900 text-amber-400 border-2 border-amber-500 shadow-md flex items-center justify-center group-hover:scale-110 transition-transform">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                  </div>
                  <div className="absolute top-4 -translate-x-1/2 px-2 py-0.5 rounded-md bg-stone-900/95 text-amber-300 text-[9.5px] font-mono font-bold font-tabular border border-amber-500/50 shadow-xs pointer-events-none">
                    {Math.round(curtainPosition)}%
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* =========================================================================
            RIGHT DOCKED CARTOGRAPHIC DOSSIER & PROVENANCE PANEL
            (Docked strictly inside the middle container: below the header, above the filmstrip)
            ========================================================================= */}
        {/* Right-aligned Floating Pill when dossier is collapsed */}
        <AnimatePresence>
          {!isDossierOpen && (
            <m.button
              type="button"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ type: "spring", damping: 28, stiffness: 350 }}
              onClick={handleOpenDossier}
              className="absolute top-3.5 right-3.5 z-30 flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border border-stone-300 dark:border-stone-700 text-xs font-mono font-bold text-amber-800 dark:text-amber-300 shadow-md hover:shadow-lg cursor-pointer transition-all active:scale-95"
              title="Expand Cartographic Dossier & Provenance"
            >
              <PanelRightOpen className="w-3.5 h-3.5 text-amber-600" />
              <span className="hidden sm:inline">Dossier</span>
            </m.button>
          )}
        </AnimatePresence>

        {/* Docked Dossier Panel / Mobile Bottom Sheet */}
        <AnimatePresence>
          {isDossierOpen && (
            <m.aside
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              transition={{ type: "spring", damping: 28, stiffness: 350 }}
              className="fixed inset-x-0 bottom-0 max-h-[85dvh] lg:static lg:max-h-none w-full lg:w-5/12 xl:w-1/3 lg:h-full shrink-0 z-40 lg:z-20 rounded-t-3xl lg:rounded-none border-t lg:border-t-0 lg:border-l border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 flex flex-col shadow-2xl lg:shadow-md overflow-hidden touch-sheet"
              id="cartographic-dossier-panel"
            >
              {/* Mobile Tactile Grab Handle */}
              <div 
                onClick={handleCloseDossier}
                className="lg:hidden pt-2.5 pb-1 flex justify-center cursor-grab shrink-0"
                title="Tap to close"
              >
                <div className="w-12 h-1.5 bg-stone-300 dark:bg-stone-700 rounded-full" />
              </div>

              {/* Dossier Header (Unobscured & below main header) */}
              <div className="p-4 border-b border-stone-200 dark:border-stone-800 flex items-start justify-between gap-3 bg-[#FAF8F5]/80 dark:bg-stone-950/80 shrink-0">
                <div className="space-y-0.5 min-w-0 text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono uppercase font-bold tracking-wider text-amber-800 dark:text-amber-400">
                      Cartographic Dossier &amp; Provenance
                    </span>
                  </div>
                  <h2 className="text-sm sm:text-base font-serif font-bold text-stone-900 dark:text-stone-100 leading-snug line-clamp-2">
                    {selectedPlate.title.includes(selectedPlate.year) ? selectedPlate.title : `${selectedPlate.title} (${selectedPlate.year})`}
                  </h2>
                  <p className="text-[11px] font-mono text-stone-500 dark:text-stone-400 truncate">
                    {selectedPlate.cartographer} • {selectedPlate.century}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {/* Plate Pagination Controls */}
                  <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-stone-200 dark:border-stone-800 text-xs font-mono">
                    <button
                      type="button"
                      onClick={handlePrevPlate}
                      className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
                      title="Previous Antique Plate"
                      aria-label="Previous Antique Plate"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[9.5px] font-bold px-1 text-stone-600 dark:text-stone-400 font-tabular">
                      {currentPlateIndex + 1}/{HISTORICAL_MAP_PLATES.length}
                    </span>
                    <button
                      type="button"
                      onClick={handleNextPlate}
                      className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
                      title="Next Antique Plate"
                      aria-label="Next Antique Plate"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Close / Collapse Button in Dossier Header */}
                  <button
                    type="button"
                    onClick={handleCloseDossier}
                    className="p-1.5 rounded-xl text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer shrink-0"
                    title="Collapse dossier panel"
                    aria-label="Collapse dossier panel"
                  >
                    <PanelRightClose className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Dossier Content with Sleek Scrollbar & Bottom Fade */}
              <div className="relative flex-1 min-h-0 overflow-hidden flex flex-col">
                <div className="flex-1 overflow-y-auto stable-gutter sleek-scrollbar-amber p-4 sm:p-5 space-y-4 text-left pb-16">
                  {/* Quick Actions (Citation & High-Res Scan) */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyCitation}
                      className="flex-1 min-w-[135px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-mono font-bold transition-all shadow-2xs cursor-pointer active:scale-95"
                    >
                      {copiedCitation ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-300" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Citation</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={isExportingPlatePDF}
                      onClick={async () => {
                        setIsExportingPlatePDF(true);
                        try {
                          await exportHistoricalPlatePDF(selectedPlate);
                        } finally {
                          setIsExportingPlatePDF(false);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-mono font-bold transition-all shadow-2xs cursor-pointer active:scale-95 disabled:opacity-50 shrink-0"
                      title="Download publication-grade academic PDF dossier with high-resolution plate scan"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isExportingPlatePDF ? 'Rendering PDF...' : 'Archival PDF'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => exportHistoricalMapPlateBibTeX(selectedPlate)}
                      className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-mono font-semibold transition-colors shrink-0 cursor-pointer"
                      title="Download BibTeX citation (.bib) for LaTeX, Overleaf, and Paperpile"
                    >
                      <FileDown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>.bib</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => exportHistoricalMapPlateRIS(selectedPlate)}
                      className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-mono font-semibold transition-colors shrink-0 cursor-pointer"
                      title="Download RIS citation (.ris) for Zotero, EndNote, and Mendeley"
                    >
                      <FileDown className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      <span>.ris</span>
                    </button>

                    <a
                      href={resolveAssetPath(selectedPlate.imageUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-mono font-semibold transition-colors shrink-0"
                      title="Open Full-Resolution Plate Scan"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open full resolution</span>
                    </a>
                  </div>

                  {/* Historical & Epistemological Significance */}
                  <div className="space-y-1.5">
                    <h3 className="text-[10px] font-mono uppercase font-bold text-stone-600 dark:text-stone-400">
                      Historical &amp; Epistemological Significance
                    </h3>
                    <p className="text-xs font-serif leading-relaxed text-stone-800 dark:text-stone-200">
                      {selectedPlate.description}
                    </p>
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs font-serif text-stone-800 dark:text-stone-200">
                      <strong className="text-amber-900 dark:text-amber-300 font-bold block mb-1">Scholarly Takeaway:</strong>
                      {selectedPlate.historicalSignificance}
                    </div>
                  </div>

                  {/* Toponyms & Historic Regions to Observe */}
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[10px] font-mono uppercase font-bold text-stone-600 dark:text-stone-400">
                        Toponyms &amp; Historic Regions to Observe
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedToponymForModal('');
                          setIsToponymConcordanceOpen(true);
                        }}
                        className="text-[10px] font-mono font-bold text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 hover:underline cursor-pointer flex items-center gap-1"
                        title="Open Archaic Toponym Concordance Table"
                      >
                        <span>Concordance</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedPlate.toponymsToObserve.map((toponym, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setSelectedToponymForModal(toponym);
                            setIsToponymConcordanceOpen(true);
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-amber-100/80 dark:bg-stone-800 dark:hover:bg-amber-950/50 border border-stone-200 dark:border-stone-700 hover:border-amber-400/50 text-[10.5px] font-mono font-medium text-stone-800 dark:text-stone-200 hover:text-amber-900 dark:hover:text-amber-300 transition-all cursor-pointer group active:scale-95 shadow-2xs"
                          title={`Inspect ${toponym} in Concordance Table`}
                        >
                          <span>{toponym}</span>
                          <ExternalLink className="w-2.5 h-2.5 opacity-40 group-hover:opacity-100 transition-opacity text-amber-600 dark:text-amber-400" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bibliographical Reference */}
                  <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 text-xs font-serif text-stone-700 dark:text-stone-300 space-y-1">
                    <span className="text-[9.5px] font-mono uppercase font-bold text-stone-600 dark:text-stone-400 block">
                      Bibliographical Source
                    </span>
                    <p className="italic">{selectedPlate.source}</p>
                    <p className="text-[10px] font-mono text-stone-600 dark:text-stone-400 pt-0.5">
                      Preserved at: <strong>{selectedPlate.institution}</strong>
                    </p>
                  </div>
                </div>

                {/* Click-Through Bottom Fade Overlay */}
                <div 
                  className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-white dark:from-stone-900 to-transparent pointer-events-none z-10" 
                  aria-hidden="true" 
                />
              </div>
            </m.aside>
          )}
        </AnimatePresence>

        {/* Sleek Floating Rich Bottom-Left Kingdom Panel */}
        <AnimatePresence>
          {selectedEntity && (
            <KingdomRichBottomPanel
              entity={selectedEntity}
              isFilmstripOpen={isFilmstripOpen}
              onClose={() => {
                setSelectedEntity(null);
                if (onClearFocusedEntity) onClearFocusedEntity();
                resetPane('both');
              }}
              onRecenterMap={(ent) => focusOnEntity(ent)}
              onOpenDynasticTree={() => setIsDynasticTreeOpen(true)}
              onOpenArtifact3D={(artId) => {
                setActiveArtifactId(artId);
                setIsArtifact3DOpen(true);
              }}
              onNavigateToCountry={onNavigateToCountry}
              currentIndex={PRE_COLONIAL_ENTITIES.findIndex(e => e.id === selectedEntity.id)}
              totalCount={PRE_COLONIAL_ENTITIES.length}
              onPrevKingdom={() => {
                const currIdx = PRE_COLONIAL_ENTITIES.findIndex(e => e.id === selectedEntity.id);
                const prevIdx = (currIdx - 1 + PRE_COLONIAL_ENTITIES.length) % PRE_COLONIAL_ENTITIES.length;
                focusOnEntity(PRE_COLONIAL_ENTITIES[prevIdx]);
              }}
              onNextKingdom={() => {
                const currIdx = PRE_COLONIAL_ENTITIES.findIndex(e => e.id === selectedEntity.id);
                const nextIdx = (currIdx + 1) % PRE_COLONIAL_ENTITIES.length;
                focusOnEntity(PRE_COLONIAL_ENTITIES[nextIdx]);
              }}
            />
          )}
        </AnimatePresence>

        {/* Sleek Floating Rich Trade Corridor Dossier Panel */}
        <AnimatePresence>
          {selectedTradeCorridor && (
            <TradeCorridorDetailPanel
              corridor={selectedTradeCorridor}
              allCorridors={ALL_TRADE_CORRIDORS}
              isFilmstripOpen={isFilmstripOpen}
              onClose={() => {
                setSelectedTradeCorridor(null);
                resetPane('both');
              }}
              onSelectCorridor={(corr) => focusOnTradeCorridor(corr)}
              onRecenterMap={(corr) => focusOnTradeCorridor(corr)}
              onNavigateToKingdom={(kingdomId) => {
                const found = PRE_COLONIAL_ENTITIES.find(k => k.id === kingdomId);
                if (found) {
                  focusOnEntity(found);
                }
              }}
            />
          )}
        </AnimatePresence>

        <Suspense fallback={null}>
          {/* 1. Interactive Dynastic Succession & Queen Mothers Tree Modal */}
          <AnimatePresence>
            {isDynasticTreeOpen && (DETAILED_KINGDOMS_DATA[selectedEntity?.id || 'kongo-kingdom'] || DETAILED_KINGDOMS_DATA['kongo-kingdom']) && (
              <KingdomDynasticTreeModal
                kingdom={DETAILED_KINGDOMS_DATA[selectedEntity?.id || 'kongo-kingdom'] || DETAILED_KINGDOMS_DATA['kongo-kingdom']}
                onClose={() => setIsDynasticTreeOpen(false)}
              />
            )}
          </AnimatePresence>

          {/* 2. Interactive 3D & 360° Material Culture Artifact Inspector Modal */}
          <AnimatePresence>
            {isArtifact3DOpen && (DETAILED_KINGDOMS_DATA[selectedEntity?.id || 'benin-kingdom'] || DETAILED_KINGDOMS_DATA['benin-kingdom']) && (
              <KingdomArtifact3DViewerModal
                kingdom={DETAILED_KINGDOMS_DATA[selectedEntity?.id || 'benin-kingdom'] || DETAILED_KINGDOMS_DATA['benin-kingdom']}
                initialArtifactId={activeArtifactId}
                onClose={() => setIsArtifact3DOpen(false)}
              />
            )}
          </AnimatePresence>

          {/* 3. Toponymic Concordance Table Modal */}
          <AnimatePresence>
            {isToponymConcordanceOpen && (
              <ToponymConcordanceModal
                initialToponym={selectedToponymForModal}
                onClose={() => setIsToponymConcordanceOpen(false)}
                onLocateToponym={(item: ToponymConcordanceItem) => {
                  setIsToponymConcordanceOpen(false);
                  handleFocusToponym(item.antiqueName);
                }}
              />
            )}
          </AnimatePresence>
        </Suspense>
      </div>
    </div>
  );
};

export default HistoricalMapCurtainViewer;
