import React from 'react';
import { svgButtonProps } from '../../utils/a11y';
import type { PreColonialEntity } from '../../data/archivalCartographyData';
import { AFRICA_FINAL_TRANSFORM } from '../../data/africaFinalGeometry';

export type ComparisonMode = 'curtain' | 'opacity' | 'sideBySide';
export type BorderVibrancy = 'vibrant' | 'balanced' | 'subdued' | 'contrast';

export interface PreColonialKingdomBeaconsLayerProps {
  id: string;
  keyPrefix: string;
  variant: 'compact' | 'detailed';
  entities: PreColonialEntity[];
  selectedEntityId: string | null;
  hoveredEntityId: string | null;
  selectedTradeCorridorKingdomId: string | null;
  dimInactiveKingdoms: boolean;
  isEntityActiveInChronology: (entityId: string) => boolean;
  onSelectEntity: (entity: PreColonialEntity) => void;
  onHoverEntity: (entity: PreColonialEntity | null) => void;
}

export const PreColonialKingdomBeaconsLayer: React.FC<PreColonialKingdomBeaconsLayerProps> = ({
  id,
  keyPrefix,
  variant,
  entities,
  selectedEntityId,
  hoveredEntityId,
  selectedTradeCorridorKingdomId,
  dimInactiveKingdoms,
  isEntityActiveInChronology,
  onSelectEntity,
  onHoverEntity,
}) => (
  <g id={id} transform={AFRICA_FINAL_TRANSFORM} className="pointer-events-auto">
    {entities.map(entity => {
      const [x, y] = entity.svgCoordinates;
      const isSelected = selectedEntityId === entity.id;
      const isHovered = hoveredEntityId === entity.id;
      const isChronologyActive = isEntityActiveInChronology(entity.id);
      if (!isChronologyActive && !dimInactiveKingdoms) return null;

      let beaconOpacity = 1.0;
      if (selectedEntityId) {
        beaconOpacity = isSelected ? 1.0 : 0.04;
      } else if (selectedTradeCorridorKingdomId) {
        beaconOpacity = selectedTradeCorridorKingdomId === entity.id ? 0.9 : 0.04;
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
          key={`${keyPrefix}-${entity.id}`}
          data-pan-ignore="true"
          transform={`translate(${x}, ${y})`}
          className="cursor-pointer group transition-opacity duration-300 ease-out"
          opacity={beaconOpacity}
          onMouseDown={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          {...svgButtonProps(entity.name, () => onSelectEntity(entity), true)}
          onMouseEnter={() => onHoverEntity(entity)}
          onMouseLeave={() => onHoverEntity(null)}
        >
          {isChronologyActive && (isSelected || isHovered) && (
            <>
              <circle cx="0" cy="0" r="100" fill={entity.color}>
                <animate attributeName="r" values="90;480" dur="2.6s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.85;0;0" dur="2.6s" repeatCount="indefinite" />
              </circle>
              {variant === 'detailed' && (
                <>
                  <circle cx="0" cy="0" r="100" fill={entity.color}>
                    <animate attributeName="r" values="90;480" dur="2.6s" begin="1.3s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.85;0;0" dur="2.6s" begin="1.3s" repeatCount="indefinite" />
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
                    <animate attributeName="r" values="120;175;120" dur="2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.9;0.5;0.9" dur="2s" repeatCount="indefinite" />
                  </circle>
                </>
              )}
            </>
          )}

          <circle cx="0" cy="0" r="75" fill={entity.color} stroke="#ffffff" strokeWidth="18" className="drop-shadow-2xl" />
          <circle cx="0" cy="0" r="26" fill="#ffffff" />

          <g
            data-pan-ignore="true"
            transform={`translate(${labelOffsetX}, ${labelOffsetY})`}
            className="cursor-pointer pointer-events-auto"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onSelectEntity(entity);
            }}
          >
            {variant === 'detailed' && (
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
            )}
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
);

export default PreColonialKingdomBeaconsLayer;
