import React from 'react';
import { AFRICA_FINAL_MAP, AFRICA_FINAL_TRANSFORM, AfricaFinalCountryPath, AfricaFinalAdmin1Path } from '../data/africaFinalGeometry';
import { useAfricaFinalMap } from '../utils/svgMapLoader';
import { AfricanRegion } from '../data/types';
import { AKP_INFRASTRUCTURE_POINTS, AKP_PROTECTED_AREAS, AkpInfrastructurePoint, AkpProtectedArea, AkpCategory, useAkpDatasetsLoaded } from '../data/akpDatasets';
import { ThematicOverlaysLayer, AnyThematicItem, LayerVisibilityState } from './ThematicOverlaysLayer';
import { CartographicCartouche } from './CartographicCartouche';
import { UnescoHeritageMapLayer } from './cartography/UnescoHeritageMapLayer';
import { UnescoSiteMetadata } from '../data/slaveTradeIllustrations';

export interface AfricaMapFinalLayerProps {
  mapData?: Record<string, AfricaFinalCountryPath>;
  selectedEntityId: string | null;
  activeTooltipEntityId: string | null;
  hoveredEntityId: string | null;
  hoveredAdmin1: { id: string; name: string; countryId: string } | null;
  selectedAdmin1?: { id: string; name: string; countryId?: string } | null;
  showAdmin1Borders: boolean;
  showGraticuleAndCompass?: boolean;
  showItcz?: boolean;
  showSolarTerminator?: boolean;
  showCartouche?: boolean;
  activeMetricName?: string;
  showPowerPlants?: boolean;
  showProtectedAreas?: boolean;
  showThematicOverlays?: boolean;
  activeThematicTheme?: AkpCategory;
  layerVisibility?: Partial<LayerVisibilityState>;
  hoveredThematicItem?: AnyThematicItem | null;
  onHoverThematicItem?: (item: AnyThematicItem | null, event?: React.MouseEvent) => void;
  onClickThematicItem?: (item: AnyThematicItem, event?: React.MouseEvent) => void;
  hoveredAkpNode?: AkpInfrastructurePoint | AkpProtectedArea | null;
  onHoverAkpNode?: (node: AkpInfrastructurePoint | AkpProtectedArea | null, event?: React.MouseEvent) => void;
  showUnescoSites?: boolean;
  unescoSites?: UnescoSiteMetadata[];
  selectedUnescoSite?: UnescoSiteMetadata | null;
  hoveredUnescoSite?: UnescoSiteMetadata | null;
  onHoverUnescoSite?: (site: UnescoSiteMetadata | null, event?: React.MouseEvent) => void;
  onSelectUnescoSite?: (site: UnescoSiteMetadata, event?: React.MouseEvent) => void;
  visibleRegions: Set<AfricanRegion>;
  activeRegionFilter: string;
  activeBlocFilter?: string | null;
  blocMemberSet?: Set<string> | null;
  getCountryFill: (country: { id: string; unRegion: AfricanRegion; originalColor?: string }, isSelected: boolean, isHovered: boolean) => string;
  handleCountryHover: (countryId: string, event: React.MouseEvent) => void;
  handleCountryLeave: () => void;
  handleCountryClick: (countryId: string, event: React.MouseEvent) => void;
  handleAdmin1Click?: (admin1: { id: string; name: string; countryId: string }, event: React.MouseEvent) => void;
  setHoveredAdmin1: React.Dispatch<React.SetStateAction<{ id: string; name: string; countryId: string } | null>>;
  onOpenColophonModal?: () => void;
  isolatedCountryId?: string | null;
}

interface CountryVectorGroupFinalProps {
  country: AfricaFinalCountryPath;
  admin1: AfricaFinalAdmin1Path[];
  fill: string;
  isSelected: boolean;
  isHovered: boolean;
  isDimmed: boolean;
  showAdmin1Borders: boolean;
  hoveredAdmin1Id: string | null;
  selectedAdmin1Id: string | null;
  selectedAdmin1NameLower: string | null;
  handleCountryHover: (countryId: string, event: React.MouseEvent) => void;
  handleCountryLeave: () => void;
  handleCountryClick: (countryId: string, event: React.MouseEvent) => void;
  handleAdmin1Click?: (admin1: { id: string; name: string; countryId: string }, event: React.MouseEvent) => void;
  setHoveredAdmin1: React.Dispatch<React.SetStateAction<{ id: string; name: string; countryId: string } | null>>;
}

const CountryVectorGroupFinal = React.memo<CountryVectorGroupFinalProps>(({
  country,
  admin1,
  fill,
  isSelected,
  isHovered,
  isDimmed,
  showAdmin1Borders,
  hoveredAdmin1Id,
  selectedAdmin1Id,
  selectedAdmin1NameLower,
  handleCountryHover,
  handleCountryLeave,
  handleCountryClick,
  handleAdmin1Click,
  setHoveredAdmin1
}) => {
  const resolveAdmin1Target = (target: EventTarget | null): { id: string; name: string } | null => {
    const el = target instanceof Element ? target.closest<SVGPathElement>('path[data-admin1-id]') : null;
    if (!el) return null;
    const id = el.getAttribute('data-admin1-id');
    const name = el.getAttribute('data-admin1-name');
    return id && name ? { id, name } : null;
  };

  return (
    <g
      id={`country-group-${country.id}`}
      style={{
        opacity: isDimmed ? 0.08 : 1,
        transition: 'opacity 0.25s ease'
      }}
      className={isDimmed ? 'pointer-events-none' : ''}
      onMouseOver={(e) => {
        const sub = resolveAdmin1Target(e.target);
        if (sub) {
          setHoveredAdmin1({ id: sub.id, name: sub.name, countryId: country.id });
          handleCountryHover(country.id, e);
        }
      }}
      onMouseLeave={() => {
        setHoveredAdmin1(null);
        handleCountryLeave();
      }}
      onClick={(e) => {
        const sub = resolveAdmin1Target(e.target);
        if (!sub) return;
        if (handleAdmin1Click) {
          handleAdmin1Click({ id: sub.id, name: sub.name, countryId: country.id }, e);
        } else {
          handleCountryClick(country.id, e);
        }
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const sub = resolveAdmin1Target(e.target);
        if (!sub) return;
        e.preventDefault();
        if (handleAdmin1Click) {
          handleAdmin1Click({ id: sub.id, name: sub.name, countryId: country.id }, e as unknown as React.MouseEvent);
        } else {
          handleCountryClick(country.id, e as unknown as React.MouseEvent);
        }
      }}
    >
      {/* Country Boundary Halo when Hovered or Selected */}
      {(isHovered || isSelected) && admin1 && admin1.length > 0 && (
        <g className="pointer-events-none">
          {admin1.map(sub => (
            <path
              key={`halo-${sub.id}`}
              d={sub.d}
              fill="none"
              stroke={isSelected ? '#10b981' : '#38bdf8'}
              strokeWidth={isSelected ? 14 : 9}
              strokeOpacity={isSelected ? 0.6 : 0.45}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}
        </g>
      )}

      {/* Admin-1 subdivision paths streamed from pre-parsed Admin-1 JSON / public/africa-final.svg */}
      {admin1 && admin1.length > 0 ? (
        admin1.map(sub => {
          const isSubSelected =
            selectedAdmin1Id === sub.id ||
            (selectedAdmin1NameLower !== null && selectedAdmin1NameLower === sub.name.toLowerCase());
          const isSubHovered = hoveredAdmin1Id === sub.id;
          return (
            <path
              key={sub.id}
              id={sub.id}
              data-admin1-id={sub.id}
              data-admin1-name={sub.name}
              d={sub.d}
              fill={isSubSelected ? '#10b981' : isSubHovered ? '#38bdf8' : fill}
              stroke={
                isSubSelected
                  ? '#ffffff'
                  : isSelected
                  ? '#059669'
                  : isSubHovered
                  ? '#ffffff'
                  : isHovered
                  ? '#0f172a'
                  : showAdmin1Borders
                  ? 'rgba(30, 41, 59, 0.45)'
                  : 'rgba(30, 41, 59, 0.15)'
              }
              strokeWidth={
                isSubSelected
                  ? 5
                  : isSelected
                  ? 4.5
                  : isSubHovered
                  ? 3.8
                  : isHovered
                  ? 2.8
                  : showAdmin1Borders
                  ? 1.2
                  : 0.4
              }
              strokeLinejoin="round"
              strokeLinecap="round"
              tabIndex={0}
              role="button"
              aria-label={`${sub.name}, ${country.name} (${country.id})`}
              className="cursor-pointer focus:outline-none focus-visible:stroke-amber-400"
            >
              <title>{`${sub.name}, ${country.name} (${country.id})`}</title>
            </path>
          );
        })
      ) : (
        /* Sleek placeholder while streaming */
        country.centroid && (
          <circle
            cx={country.centroid.x}
            cy={country.centroid.y}
            r={24}
            fill={fill}
            opacity={0.3}
          />
        )
      )}

      {/* Generous Target Hit Area for Small Island States */}
      {['CPV', 'STP', 'SYC', 'MUS', 'COM'].includes(country.id) && country.centroid && (
        <circle
          cx={country.centroid.x}
          cy={country.centroid.y}
          r={country.id === 'CPV' ? 180 : 130}
          fill="transparent"
          tabIndex={0}
          role="button"
          aria-label={`Select ${country.name} (${country.id})`}
          className="cursor-pointer focus:outline-none focus-visible:stroke-amber-400"
          onMouseEnter={(e) => handleCountryHover(country.id, e)}
          onMouseLeave={handleCountryLeave}
          onClick={(e) => handleCountryClick(country.id, e)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleCountryClick(country.id, e as unknown as React.MouseEvent);
            }
          }}
        />
      )}

      {/* Dedicated Cabo Verde Oceanic Locator Beacon */}
      {country.id === 'CPV' && country.centroid && (
        <g
          transform={`translate(${country.centroid.x}, ${country.centroid.y})`}
          tabIndex={0}
          role="button"
          aria-label="Select Cabo Verde (CPV)"
          className="cursor-pointer focus:outline-none"
          onMouseEnter={(e) => handleCountryHover('CPV', e)}
          onMouseLeave={handleCountryLeave}
          onClick={(e) => handleCountryClick('CPV', e)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleCountryClick('CPV', e as unknown as React.MouseEvent);
            }
          }}
        >
          {(isSelected || isHovered) && (
            <circle r="170" fill="#81dc05" opacity="0.22" className="pointer-events-none" />
          )}
          <circle
            r="150"
            fill="transparent"
            stroke={isSelected ? '#059669' : isHovered ? '#10b981' : 'rgba(129, 220, 5, 0.75)'}
            strokeWidth={isSelected ? 8 : 5}
            strokeDasharray="16 12"
          />
          {/* Positioned between Barlavento (north) and Sotavento (south), aligned left */}
          <rect
            x="-205"
            y="-38"
            width="115"
            height="76"
            rx="16"
            fill="#81dc05"
            stroke={isSelected ? '#059669' : isHovered ? '#0f172a' : '#4d8a03'}
            strokeWidth="4"
          />
          <text
            x="-147.5"
            y="2"
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#111827"
            fontSize="42"
            fontFamily="monospace"
            fontWeight="900"
            className="pointer-events-none"
          >
            CV
          </text>
        </g>
      )}
    </g>
  );
});

const NAME_OVERRIDES: Record<string, string> = {
  'COD': 'D.R. CONGO',
  'COG': 'CONGO',
  'CAF': 'C.A.R.',
  'TZA': 'TANZANIA',
  'CIV': "CÔTE D'IVOIRE",
  'GNQ': 'EQ. GUINEA',
  'SWZ': 'ESWATINI',
  'ZAF': 'SOUTH AFRICA',
  'SSD': 'S. SUDAN',
  'MDG': 'MADAGASCAR',
  'MOZ': 'MOZAMBIQUE',
  'MRT': 'MAURITANIA',
  'ETH': 'ETHIOPIA',
  'NGA': 'NIGERIA',
  'DZA': 'ALGERIA',
  'LBY': 'LIBYA',
  'SDN': 'SUDAN',
  'EGY': 'EGYPT',
  'AGO': 'ANGOLA',
  'NAM': 'NAMIBIA',
  'BWA': 'BOTSWANA',
  'ZMB': 'ZAMBIA',
  'MLI': 'MALI',
  'NER': 'NIGER',
  'TCD': 'CHAD',
  'SOM': 'SOMALIA',
  'KEN': 'KENYA',
  'MAR': 'MOROCCO',
  'CMR': 'CAMEROON',
  'GAB': 'GABON',
  'GHA': 'GHANA',
  'GIN': 'GUINEA',
  'SEN': 'SENEGAL'
};

interface CountryCentroidLabelProps {
  country: AfricaFinalCountryPath;
  isSelected: boolean;
  isHovered: boolean;
}

const CountryCentroidLabel = React.memo<CountryCentroidLabelProps>(({ country, isSelected, isHovered }) => {
  if (!country.centroid || country.id === 'CPV') return null;

  const bbox = country.bbox;
  const boxWidth = bbox ? (bbox.maxX - bbox.minX) : 0;
  const boxHeight = bbox ? (bbox.maxY - bbox.minY) : 0;
  const area = country.area || (boxWidth * boxHeight);

  const isHuge = area > 1200000;
  const isLarge = area > 450000 && !isHuge;
  const isMedium = area > 100000 && !isLarge && !isHuge;
  const isSmall = !isMedium && !isLarge && !isHuge;

  if (isSmall && !isSelected && !isHovered) return null;

  let fontSize = 22;
  if (isHuge) fontSize = 42;
  else if (isLarge) fontSize = 32;
  else if (isMedium) fontSize = 26;
  else fontSize = 20;

  let displayName = country.id;
  if (isHuge || isLarge) {
    displayName = NAME_OVERRIDES[country.id] || country.name.toUpperCase();
  }

  if (isSmall && (isSelected || isHovered)) {
    const badgeW = displayName.length * 18 + 24;
    return (
      <g transform={`translate(${country.centroid.x}, ${country.centroid.y})`}>
        <rect
          x={-badgeW / 2}
          y="-18"
          width={badgeW}
          height="36"
          rx="10"
          fill="#ffffff"
          stroke={isSelected ? '#059669' : '#0f172a'}
          strokeWidth="3"
          className="shadow-sm"
        />
        <text
          x="0"
          y="2"
          textAnchor="middle"
          dominantBaseline="middle"
          fill={isSelected ? '#059669' : '#0f172a'}
          fontSize="18"
          fontFamily="sans-serif"
          fontWeight="900"
          letterSpacing="0.05em"
        >
          {displayName}
        </text>
      </g>
    );
  }

  return (
    <g>
      <text
        x={country.centroid.x}
        y={country.centroid.y}
        textAnchor="middle"
        dominantBaseline="middle"
        fill={isSelected ? '#047857' : isHovered ? '#0f172a' : '#1e293b'}
        fontSize={fontSize}
        fontFamily="'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
        fontWeight="900"
        letterSpacing={isHuge ? '0.14em' : isLarge ? '0.09em' : '0.05em'}
        paintOrder="stroke fill"
        stroke="#ffffff"
        strokeWidth={isHuge ? '8px' : isLarge ? '6.5px' : '5px'}
        strokeLinejoin="round"
        strokeLinecap="round"
        opacity={isSelected || isHovered ? 1 : 0.88}
        className="cartographic-label select-none"
      >
        {displayName}
      </text>
    </g>
  );
});

export const AfricaMapFinalLayer: React.FC<AfricaMapFinalLayerProps> = React.memo(({
  mapData,
  selectedEntityId,
  activeTooltipEntityId,
  hoveredEntityId,
  hoveredAdmin1,
  selectedAdmin1,
  showAdmin1Borders,
  showGraticuleAndCompass = true,
  showItcz = false,
  showSolarTerminator = false,
  showCartouche = true,
  activeMetricName,
  showPowerPlants = false,
  showProtectedAreas = false,
  showThematicOverlays = true,
  activeThematicTheme = 'all',
  layerVisibility,
  hoveredThematicItem,
  onHoverThematicItem,
  onClickThematicItem,
  hoveredAkpNode,
  onHoverAkpNode,
  showUnescoSites = false,
  unescoSites = [],
  selectedUnescoSite = null,
  hoveredUnescoSite = null,
  onHoverUnescoSite,
  onSelectUnescoSite,
  visibleRegions,
  activeRegionFilter,
  activeBlocFilter,
  blocMemberSet,
  getCountryFill,
  handleCountryHover,
  handleCountryLeave,
  handleCountryClick,
  handleAdmin1Click,
  setHoveredAdmin1,
  onOpenColophonModal,
  isolatedCountryId = null
}) => {
  const { mapData: streamedMap } = useAfricaFinalMap();
  useAkpDatasetsLoaded();
  const finalMap = mapData || streamedMap || AFRICA_FINAL_MAP;
  return (
    <>
      {/* 
        ============================================================================
        AFRIATA CARTOGRAPHIC OBSERVATORY — VECTOR CONTINENTAL TOPOLOGY
        Author & Cartographer: ZéLuis F. Correia
        License: CC BY 4.0 (LICENSE-ASSETS) • Code: MIT (LICENSE-CODE)
        Coordinate Space: 5796 x 5867 High-Precision Vector Cartesian Grid
        Derived Admin-1 Subdivisions & Hydrographic Coastline Calibrations
        ============================================================================
      */}
      {/* Scaled Graticule Latitude / Longitude lines extending edge-to-edge across container */}
      {showGraticuleAndCompass && (
        <g id="graticule-grid-final" className="pointer-events-none select-none">
          {/* 20°W Meridian */}
          <line x1="450" y1="-5000" x2="450" y2="12000" stroke="#0284c7" strokeWidth="0.8" strokeDasharray="8 8" opacity="0.35" />
          <text x="450" y="180" textAnchor="middle" fill="#0284c7" fontSize="28" fontFamily="monospace" fontWeight="bold" opacity="0.8">20°W</text>

          {/* 0° Prime Meridian (Greenwich) */}
          <line x1="1500" y1="-5000" x2="1500" y2="12000" stroke="#0284c7" strokeWidth="1.2" strokeDasharray="14 10" opacity="0.65" />
          <g transform="translate(1500, 160)">
            <rect x="-140" y="-30" width="280" height="60" rx="10" fill="#ffffff" stroke="#0284c7" strokeWidth="1.5" opacity="0.95" />
            <text x="0" y="8" textAnchor="middle" fill="#0369a1" fontSize="26" fontFamily="monospace" fontWeight="900">0° PRIME MERIDIAN</text>
          </g>

          {/* 20°E Meridian */}
          <line x1="2800" y1="-5000" x2="2800" y2="12000" stroke="#64748b" strokeWidth="0.8" strokeDasharray="8 8" opacity="0.35" />
          <text x="2800" y="180" textAnchor="middle" fill="#475569" fontSize="28" fontFamily="monospace" fontWeight="bold" opacity="0.8">20°E</text>

          {/* 40°E Meridian */}
          <line x1="4100" y1="-5000" x2="4100" y2="12000" stroke="#64748b" strokeWidth="0.8" strokeDasharray="8 8" opacity="0.35" />
          <text x="4100" y="180" textAnchor="middle" fill="#475569" fontSize="28" fontFamily="monospace" fontWeight="bold" opacity="0.8">40°E</text>

          {/* Tropic of Cancer 23.4° N */}
          <line x1="-5000" y1="1650" x2="12000" y2="1650" stroke="#d97706" strokeWidth="1.2" strokeDasharray="14 10" opacity="0.65" />
          <g transform="translate(5176, 1622)">
            <rect x="0" y="-28" width="560" height="56" rx="10" fill="#fffbeb" stroke="#d97706" strokeWidth="1.5" opacity="0.95" />
            <circle cx="34" cy="0" r="8" fill="#d97706" />
            <text x="292" y="8" textAnchor="middle" fill="#b45309" fontSize="24" fontFamily="monospace" fontWeight="900">TROPIC OF CANCER 23.4°N</text>
          </g>

          {/* Equator 0° */}
          <line x1="-5000" y1="3280" x2="12000" y2="3280" stroke="#059669" strokeWidth="1.6" strokeDasharray="18 12" opacity="0.85" />
          <g transform="translate(5176, 3252)">
            <rect x="0" y="-30" width="560" height="60" rx="12" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" opacity="0.98" />
            <circle cx="36" cy="0" r="9" fill="#059669" />
            <text x="294" y="10" textAnchor="middle" fill="#047857" fontSize="26" fontFamily="monospace" fontWeight="900">EQUATOR 0° · EQUINOX</text>
          </g>

          {/* Tropic of Capricorn 23.4° S */}
          <line x1="-5000" y1="4800" x2="12000" y2="4800" stroke="#d97706" strokeWidth="1.2" strokeDasharray="14 10" opacity="0.65" />
          <g transform="translate(5136, 4772)">
            <rect x="0" y="-28" width="600" height="56" rx="10" fill="#fffbeb" stroke="#d97706" strokeWidth="1.5" opacity="0.95" />
            <circle cx="34" cy="0" r="8" fill="#d97706" />
            <text x="312" y="8" textAnchor="middle" fill="#b45309" fontSize="24" fontFamily="monospace" fontWeight="900">TROPIC OF CAPRICORN 23.4°S</text>
          </g>

          {/* Polished Light-Themed Nautical Compass Rose in South Atlantic with Hairline Accents */}
          <g transform="translate(1000, 4200) scale(4.8)" className="pointer-events-none select-none">
            {/* Outer Nautical Rings */}
            <circle cx="0" cy="0" r="48" fill="#ffffff" fillOpacity="0.94" stroke="#0284c7" strokeWidth="0.8" strokeOpacity="0.6" />
            <circle cx="0" cy="0" r="44" fill="none" stroke="#94a3b8" strokeWidth="0.4" strokeDasharray="1 2" opacity="0.8" />
            <circle cx="0" cy="0" r="38" fill="none" stroke="#cbd5e1" strokeWidth="0.5" />
            <circle cx="0" cy="0" r="28" fill="none" stroke="#f59e0b" strokeWidth="0.5" opacity="0.7" />

            {/* Corner 8-point Azimuth Points */}
            <g transform="rotate(45)">
              <polygon points="0,-24 3.5,-5 0,0" fill="#0284c7" />
              <polygon points="0,-24 -3.5,-5 0,0" fill="#0369a1" />
              <polygon points="0,24 3.5,5 0,0" fill="#0284c7" />
              <polygon points="0,24 -3.5,5 0,0" fill="#0369a1" />
              <polygon points="24,0 5,3.5 0,0" fill="#0284c7" />
              <polygon points="24,0 5,-3.5 0,0" fill="#0369a1" />
              <polygon points="-24,0 -5,3.5 0,0" fill="#0284c7" />
              <polygon points="-24,0 -5,-3.5 0,0" fill="#0369a1" />
            </g>

            {/* Cardinal 4-point Main Arrows */}
            <polygon points="0,-36 6,-8 0,0" fill="#059669" />
            <polygon points="0,-36 -6,-8 0,0" fill="#047857" />
            <polygon points="0,36 6,8 0,0" fill="#64748b" />
            <polygon points="0,36 -6,8 0,0" fill="#475569" />
            <polygon points="36,0 8,6 0,0" fill="#0284c7" />
            <polygon points="36,0 8,-6 0,0" fill="#0369a1" />
            <polygon points="-36,0 -8,6 0,0" fill="#0284c7" />
            <polygon points="-36,0 -8,-6 0,0" fill="#0369a1" />

            {/* Compass Center Jewel */}
            <circle cx="0" cy="0" r="6" fill="#ffffff" stroke="#d97706" strokeWidth="1" />
            <circle cx="0" cy="0" r="3" fill="#059669" />
            <circle cx="0" cy="0" r="1" fill="#ffffff" />
            <circle cx="0" cy="-42" r="1.5" fill="#059669" />

            {/* Compass Typography */}
            <text x="0" y="-46" textAnchor="middle" dominantBaseline="central" fill="#047857" fontSize="10" fontFamily="serif" fontWeight="900" paintOrder="stroke fill" stroke="#ffffff" strokeWidth="2px">N</text>
            <text x="0" y="50" textAnchor="middle" dominantBaseline="central" fill="#334155" fontSize="8.5" fontFamily="serif" fontWeight="bold" paintOrder="stroke fill" stroke="#ffffff" strokeWidth="2px">S</text>
            <text x="47" y="0" textAnchor="middle" dominantBaseline="central" fill="#334155" fontSize="8.5" fontFamily="serif" fontWeight="bold" paintOrder="stroke fill" stroke="#ffffff" strokeWidth="2px">E</text>
            <text x="-47" y="0" textAnchor="middle" dominantBaseline="central" fill="#334155" fontSize="8.5" fontFamily="serif" fontWeight="bold" paintOrder="stroke fill" stroke="#ffffff" strokeWidth="2px">W</text>
            <text x="0" y="62" textAnchor="middle" fill="#0369a1" fontSize="6.5" fontFamily="monospace" fontWeight="900" letterSpacing="0.1em">SOUTH ATLANTIC</text>
          </g>
        </g>
      )}

      {/* Sovereign Boundaries and 1,017 Admin-1 Subdivisions Layer */}
      <g id="africa-countries-layer-final" transform={AFRICA_FINAL_TRANSFORM}>
        {Object.values(finalMap).map(country => {
          const isSelected = selectedEntityId === country.id || activeTooltipEntityId === country.id;
          const isHovered = hoveredEntityId === country.id;
          const isRegionVisible = visibleRegions.has(country.unRegion);
          const isRegionFiltered = Boolean(activeRegionFilter && activeRegionFilter.toLowerCase() !== 'all' && country.unRegion !== activeRegionFilter);
          const isBlocFiltered = !!blocMemberSet && !blocMemberSet.has(country.id);
          const isIsolated = isolatedCountryId ? country.id === isolatedCountryId : false;
          const isDimmedByIsolation = Boolean(isolatedCountryId && !isIsolated);
          const isDimmed = isDimmedByIsolation || !isRegionVisible || isRegionFiltered || isBlocFiltered;
          const fill = getCountryFill(country, isSelected, isHovered);
          const hoveredAdmin1Id = hoveredAdmin1?.countryId === country.id ? hoveredAdmin1.id : null;
          const selAdminCountry = selectedAdmin1?.countryId || (selectedAdmin1 as { iso3?: string } | null | undefined)?.iso3;
          const matchesSelectedCountry = Boolean(selectedAdmin1 && (!selAdminCountry || selAdminCountry === country.id));
          const selectedAdmin1Id = matchesSelectedCountry ? (selectedAdmin1?.id ?? null) : null;
          const selectedAdmin1NameLower =
            selectedAdmin1 && selectedAdmin1.name && selectedAdmin1.countryId === country.id
              ? selectedAdmin1.name.toLowerCase()
              : null;

          return (
            <CountryVectorGroupFinal
              key={country.id}
              country={country}
              admin1={country.admin1}
              fill={fill}
              isSelected={isSelected}
              isHovered={isHovered}
              isDimmed={isDimmed}
              showAdmin1Borders={showAdmin1Borders}
              hoveredAdmin1Id={hoveredAdmin1Id}
              selectedAdmin1Id={selectedAdmin1Id}
              selectedAdmin1NameLower={selectedAdmin1NameLower}
              handleCountryHover={handleCountryHover}
              handleCountryLeave={handleCountryLeave}
              handleCountryClick={handleCountryClick}
              handleAdmin1Click={handleAdmin1Click}
              setHoveredAdmin1={setHoveredAdmin1}
            />
          );
        })}
      </g>

      {/* Country Centroid Labels Layer (Scaled & Positioned Perfectly on Top of Each Territory) */}
      <g id="africa-labels-layer-final" transform={AFRICA_FINAL_TRANSFORM} className="pointer-events-none select-none">
        {Object.values(finalMap).map(country => {
          const isRegionVisible = visibleRegions.has(country.unRegion);
          const isRegionFiltered = Boolean(activeRegionFilter && activeRegionFilter.toLowerCase() !== 'all' && country.unRegion !== activeRegionFilter);
          const isBlocFiltered = !!blocMemberSet && !blocMemberSet.has(country.id);
          if (!isRegionVisible || isRegionFiltered || isBlocFiltered) return null;
          if (!country.centroid || country.id === 'CPV') return null;

          const isSelected = selectedEntityId === country.id || activeTooltipEntityId === country.id;
          const isHovered = hoveredEntityId === country.id;

          return (
            <CountryCentroidLabel
              key={`final-label-${country.id}`}
              country={country}
              isSelected={isSelected}
              isHovered={isHovered}
            />
          );
        })}
      </g>

      {/* European Commission AKP / BIOPAMA Protected Areas & UNESCO Biospheres Layer */}
      {showProtectedAreas && (
        <g id="akp-protected-areas-layer" className="transition-opacity duration-300 pointer-events-auto">
          {AKP_PROTECTED_AREAS
            .filter((reserve) => {
              // Deduplicate if counterpart is already active in ThematicOverlaysLayer
              if (showThematicOverlays && (activeThematicTheme === 'all' || activeThematicTheme === 'environment')) {
                if (layerVisibility?.naturalSanctuaries !== false && (reserve.id === 'serengeti' || reserve.id === 'kruger' || reserve.id === 'okavango')) {
                  return false;
                }
              }
              return true;
            })
            .map((reserve) => {
              const isHovered = hoveredAkpNode?.id === reserve.id;
              const reserveLabel = reserve.name.length > 22 ? reserve.name.substring(0, 20) + '…' : reserve.name;
              const pillWidth = Math.max(300, reserveLabel.length * 24 + 80);
              const offsetX = reserve.labelOffset?.x ?? 0;
              const offsetY = reserve.labelOffset?.y ?? 68;
              const hasOffset = Math.abs(offsetX) > 40 || Math.abs(offsetY) > 50;

              return (
                <g
                  key={`akp-reserve-${reserve.id}`}
                  transform={`translate(${reserve.x}, ${reserve.y})`}
                  className="cursor-pointer group"
                  onMouseEnter={(e) => {
                    e.stopPropagation();
                    onHoverAkpNode?.(reserve, e);
                  }}
                  onMouseLeave={(e) => {
                    e.stopPropagation();
                    onHoverAkpNode?.(null);
                  }}
                >
                  {/* Generous Hitbox */}
                  <circle cx="0" cy="0" r="120" fill="transparent" />

                  {/* Glowing Radar Halo */}
                  <circle
                    cx="0"
                    cy="0"
                    r={isHovered ? "56" : "36"}
                    fill="#10b981"
                    fillOpacity={isHovered ? "0.45" : "0.22"}
                    stroke="#059669"
                    strokeWidth="3.5"
                    strokeDasharray="6 4"
                    className="transition-all duration-200"
                  />
                  {/* Core Marker */}
                  <circle
                    cx="0"
                    cy="0"
                    r={isHovered ? "26" : "18"}
                    fill="#059669"
                    stroke="#ffffff"
                    strokeWidth="4.5"
                    className="transition-all duration-200 shadow-xl"
                  />
                  {/* Clean Tree Vector Icon Path */}
                  <path
                    d="M0 -10 L7 0 L3 0 L8 8 L-8 8 L-3 0 L-7 0 Z M-1.5 8 L-1.5 12 L1.5 12 L1.5 8 Z"
                    fill="#ffffff"
                    transform="scale(1.1)"
                  />
                  {/* Dynamic Offset Pill Label with Leader Line */}
                  <g transform={`translate(${offsetX}, ${offsetY})`} className="cursor-pointer">
                    {hasOffset && (
                      <line
                        x1={-offsetX * 0.7}
                        y1={-offsetY * 0.7}
                        x2={0}
                        y2={0}
                        stroke="#059669"
                        strokeWidth="3.5"
                        strokeDasharray="6 4"
                        opacity="0.85"
                      />
                    )}
                    <rect
                      x={-pillWidth / 2}
                      y="-26"
                      width={pillWidth}
                      height="52"
                      rx="26"
                      fill="#064e3b"
                      fillOpacity="0.96"
                      stroke="#34d399"
                      strokeWidth="3"
                    />
                    <text
                      x="0"
                      y="10"
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="34"
                      fontFamily="sans-serif"
                      fontWeight="800"
                      letterSpacing="0.02em"
                    >
                      {reserveLabel}
                    </text>
                  </g>
                </g>
              );
            })}
        </g>
      )}

      {/* European Commission AKP Clean Energy Infrastructure & Major Dams Layer */}
      {showPowerPlants && (
        <g id="akp-power-plants-layer" className="transition-opacity duration-300 pointer-events-auto">
          {AKP_INFRASTRUCTURE_POINTS
            .filter((plant) => {
              // Deduplicate if counterpart is already active in ThematicOverlaysLayer
              if (showThematicOverlays && (activeThematicTheme === 'all' || activeThematicTheme === 'energy_infra')) {
                if (layerVisibility?.growthNodes !== false && (plant.id === 'gerd' || plant.id === 'noor' || plant.id === 'benban' || plant.id === 'turkana')) {
                  return false;
                }
              }
              return true;
            })
            .map((plant) => {
              const isHovered = hoveredAkpNode?.id === plant.id;
              const isSolar = plant.type === 'solar';
              const isWind = plant.type === 'wind';
              const isGeo = plant.type === 'geothermal';
              const markerBg = isSolar ? '#f59e0b' : isWind ? '#0284c7' : isGeo ? '#dc2626' : '#0891b2';
              const ringColor = isSolar ? '#fbbf24' : isWind ? '#38bdf8' : isGeo ? '#f87171' : '#22d3ee';
              const capText = plant.capacity;
              const pillWidth = Math.max(260, capText.length * 24 + 60);
              const offsetX = plant.labelOffset?.x ?? 0;
              const offsetY = plant.labelOffset?.y ?? -60;
              const hasOffset = Math.abs(offsetX) > 40 || Math.abs(offsetY) > 50;

              return (
                <g
                  key={`akp-power-${plant.id}`}
                  transform={`translate(${plant.x}, ${plant.y})`}
                  className="cursor-pointer group"
                  onMouseEnter={(e) => {
                    e.stopPropagation();
                    onHoverAkpNode?.(plant, e);
                  }}
                  onMouseLeave={(e) => {
                    e.stopPropagation();
                    onHoverAkpNode?.(null);
                  }}
                >
                  {/* Generous Hitbox */}
                  <circle cx="0" cy="0" r="120" fill="transparent" />

                  {/* Kinetic Pulse Ring */}
                  <circle
                    cx="0"
                    cy="0"
                    r={isHovered ? "58" : "38"}
                    fill={markerBg}
                    fillOpacity={isHovered ? "0.45" : "0.22"}
                    stroke={ringColor}
                    strokeWidth="3.5"
                    strokeDasharray="6 4"
                    className="transition-all duration-200"
                  />
                  {/* Core Power Node */}
                  <circle
                    cx="0"
                    cy="0"
                    r={isHovered ? "26" : "18"}
                    fill={markerBg}
                    stroke="#ffffff"
                    strokeWidth="4.5"
                    className="transition-all duration-200 shadow-xl"
                  />
                  {/* Lightning Bolt Glyph */}
                  <path
                    d="M1 -10 L-7 1 L0 1 L-1 10 L7 -1 L0 -1 Z"
                    fill="#ffffff"
                    transform="scale(1.1)"
                  />
                  {/* Capacity Label Tag with Dynamic Leader Line */}
                  <g transform={`translate(${offsetX}, ${offsetY})`} className="cursor-pointer">
                    {hasOffset && (
                      <line
                        x1={-offsetX * 0.7}
                        y1={-offsetY * 0.7}
                        x2={0}
                        y2={0}
                        stroke={ringColor}
                        strokeWidth="3.5"
                        strokeDasharray="6 4"
                        opacity="0.85"
                      />
                    )}
                    <rect
                      x={-pillWidth / 2}
                      y="-26"
                      width={pillWidth}
                      height="52"
                      rx="26"
                      fill="#0f172a"
                      fillOpacity="0.96"
                      stroke={ringColor}
                      strokeWidth="3"
                    />
                    <text
                      x="0"
                      y="10"
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="34"
                      fontFamily="monospace"
                      fontWeight="900"
                      letterSpacing="0.02em"
                    >
                      {capText}
                    </text>
                  </g>
                </g>
              );
            })}
        </g>
      )}

      {/* Dynamic Animated Overlays for AKP Thematic Groupings */}
      {showThematicOverlays && (
        <ThematicOverlaysLayer
          activeThematicTheme={activeThematicTheme}
          layerVisibility={layerVisibility}
          hoveredThematicItem={hoveredThematicItem}
          onHoverThematicItem={onHoverThematicItem}
          onClickThematicItem={onClickThematicItem}
        />
      )}

      {/* Togglable UNESCO World Heritage Sites Layer */}
      {showUnescoSites && unescoSites && unescoSites.length > 0 && (
        <UnescoHeritageMapLayer
          sites={unescoSites}
          selectedSite={selectedUnescoSite}
          hoveredSite={hoveredUnescoSite}
          onHoverSite={onHoverUnescoSite || (() => {})}
          onSelectSite={onSelectUnescoSite || (() => {})}
        />
      )}

      {/* Intertropical Convergence Zone (ITCZ) Seasonal Oscillation Overlay */}
      {showItcz && (
        <g id="itcz-oscillation-layer" className="pointer-events-none select-none">
          {/* July Boreal Summer Monsoon Ingress Band */}
          <path
            d="M 100 2150 C 600 2050, 1200 1850, 1800 1800 C 2400 1750, 3100 1950, 3800 2300 C 4400 2600, 5000 2400, 5600 2200 L 5600 2350 C 5000 2550, 4400 2750, 3800 2450 C 3100 2100, 2400 1900, 1800 1950 C 1200 2000, 600 2200, 100 2300 Z"
            fill="#06b6d4"
            fillOpacity="0.14"
          />
          <path
            d="M 100 2150 C 600 2050, 1200 1850, 1800 1800 C 2400 1750, 3100 1950, 3800 2300 C 4400 2600, 5000 2400, 5600 2200"
            fill="none"
            stroke="#0891b2"
            strokeWidth="5"
            strokeDasharray="24 14"
            opacity="0.85"
          />
          <g transform="translate(1820, 1720)">
            <rect x="0" y="0" width="480" height="52" rx="12" fill="#ffffff" stroke="#0891b2" strokeWidth="2" opacity="0.96" />
            <circle cx="28" cy="26" r="7" fill="#0891b2" />
            <text x="252" y="32" textAnchor="middle" fill="#0e7490" fontSize="22" fontFamily="monospace" fontWeight="900">
              ITCZ JULY REACH · BOREAL MONSOON
            </text>
          </g>

          {/* January Austral Summer Convergence Band */}
          <path
            d="M 400 3100 C 1000 3150, 1600 3300, 2200 3600 C 2800 3900, 3400 4250, 4000 4400 C 4600 4550, 5100 4500, 5600 4400 L 5600 4550 C 5100 4650, 4600 4700, 4000 4550 C 3400 4400, 2800 4050, 2200 3750 C 1600 3450, 1000 3300, 400 3250 Z"
            fill="#3b82f6"
            fillOpacity="0.14"
          />
          <path
            d="M 400 3100 C 1000 3150, 1600 3300, 2200 3600 C 2800 3900, 3400 4250, 4000 4400 C 4600 4550, 5100 4500, 5600 4400"
            fill="none"
            stroke="#2563eb"
            strokeWidth="5"
            strokeDasharray="24 14"
            opacity="0.85"
          />
          <g transform="translate(2520, 4050)">
            <rect x="0" y="0" width="490" height="52" rx="12" fill="#ffffff" stroke="#2563eb" strokeWidth="2" opacity="0.96" />
            <circle cx="28" cy="26" r="7" fill="#2563eb" />
            <text x="256" y="32" textAnchor="middle" fill="#1d4ed8" fontSize="22" fontFamily="monospace" fontWeight="900">
              ITCZ JAN REACH · AUSTRAL FRONT
            </text>
          </g>
        </g>
      )}

      {/* Solar Terminator Twilight Isochron Curve */}
      {showSolarTerminator && (
        <g id="solar-terminator-layer" className="pointer-events-none select-none">
          <path
            d="M 1800 -1000 C 2200 500, 2600 1800, 2900 2933 C 3200 4100, 3600 5200, 4000 7000 L 7000 7000 L 7000 -1000 Z"
            fill="#0f172a"
            fillOpacity="0.22"
          />
          <path
            d="M 1800 -1000 C 2200 500, 2600 1800, 2900 2933 C 3200 4100, 3600 5200, 4000 7000"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="4"
            strokeDasharray="18 10"
            opacity="0.9"
          />
          <g transform="translate(2620, 2890)">
            <rect x="0" y="0" width="540" height="52" rx="12" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" opacity="0.96" />
            <circle cx="30" cy="26" r="9" fill="none" stroke="#fbbf24" strokeWidth="2.5" />
            <path d="M 30 17 A 9 9 0 0 1 30 35 Z" fill="#fbbf24" />
            <text x="284" y="33" textAnchor="middle" fill="#fbbf24" fontSize="22" fontFamily="monospace" fontWeight="900">
              SOLAR TERMINATOR · TWILIGHT ISOCHRON
            </text>
          </g>
        </g>
      )}

      {/* Official Afriata Cartographic Cartouche (Title, Scale Bar, Geodesy, and Copyright Line) */}
      {showCartouche && (
        <CartographicCartouche
          x={50}
          y={4700}
          scale={1.14}
          activeMetricName={activeMetricName}
          onOpenModal={onOpenColophonModal}
        />
      )}
    </>
  );
});

export default AfricaMapFinalLayer;
