import React from 'react';
import type { SocialInfrastructureFacility } from '../../data/akpSocialInfrastructure';
import type { HeritageSanctuarySite } from '../../data/akpCulturalReserves';
import type { ThematicPulseNode } from '../../data/akpThematicOverlays';
import type { AnyThematicItem } from '../ThematicOverlaysLayer';

export interface ThematicPointOverlaysGroupProps {
  filteredHospitals: SocialInfrastructureFacility[];
  filteredSchools: SocialInfrastructureFacility[];
  filteredCultural: HeritageSanctuarySite[];
  filteredNatural: HeritageSanctuarySite[];
  filteredNodes: ThematicPulseNode[];
  hoveredThematicItem?: AnyThematicItem | null;
  onHoverThematicItem?: (item: AnyThematicItem | null, event?: React.MouseEvent) => void;
  onClickThematicItem?: (item: AnyThematicItem, event?: React.MouseEvent) => void;
}

export const ThematicPointOverlaysGroup: React.FC<ThematicPointOverlaysGroupProps> = React.memo(({
  filteredHospitals,
  filteredSchools,
  filteredCultural,
  filteredNatural,
  filteredNodes,
  hoveredThematicItem,
  onHoverThematicItem,
  onClickThematicItem,
}) => (
  <>
    {/* ---------------------------------------------------- */}
    {/* 6. SOCIAL INFRASTRUCTURE: HOSPITALS & UNIVERSITIES */}
    {/* ---------------------------------------------------- */}
    <g id="thematic-social-facilities-group">
      {/* Hospitals (Cyan Proportional Bubbles) */}
      {filteredHospitals.map((hosp) => {
        const isHovered = hoveredThematicItem?.id === hosp.id;
        const offsetX = hosp.labelOffset?.x ?? 0;
        const offsetY = hosp.labelOffset?.y ?? 130;
        const hasOffset = Math.abs(offsetX) > 40 || Math.abs(offsetY) > 50;
        const labelText = `🏥 ${hosp.name} (${hosp.capacityValue} Beds)`;
        const pillWidth = Math.max(360, labelText.length * 24 + 80);

        return (
          <g
            key={`hosp-${hosp.id}`}
            transform={`translate(${hosp.x}, ${hosp.y})`}
            className="cursor-pointer group"
            onMouseEnter={(e) => {
              e.stopPropagation();
              onHoverThematicItem?.(hosp, e);
            }}
            onMouseLeave={(e) => {
              e.stopPropagation();
              onHoverThematicItem?.(null);
            }}
            onClick={(e) => {
              e.stopPropagation();
              onClickThematicItem?.(hosp, e);
            }}
          >
            <circle cx="0" cy="0" r="140" fill="transparent" />

            {/* Hospital Pulse Ring */}
            <circle cx="0" cy="0" r={hosp.radius} fill="none" stroke="#06b6d4" strokeWidth="5" opacity="0.8">
              <animate attributeName="r" values={`${hosp.radius};${hosp.radius * 2.8}`} dur="2.6s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.8;0" dur="2.6s" repeatCount="indefinite" />
            </circle>

            {/* Core Hospital Node */}
            <circle
              cx="0"
              cy="0"
              r={isHovered ? hosp.radius + 6 : hosp.radius}
              fill="#06b6d4"
              stroke="#ffffff"
              strokeWidth="5"
              className="transition-all duration-200"
            />
            {/* Cross Glyph */}
            <path
              d="M -5 -15 L 5 -15 L 5 -5 L 15 -5 L 15 5 L 5 5 L 5 15 L -5 15 L -5 5 L -15 5 L -15 -5 L -5 -5 Z"
              fill="#ffffff"
              transform="scale(1.2)"
            />

            <g transform={`translate(${offsetX}, ${offsetY})`} className="cursor-pointer">
              {hasOffset && (
                <line
                  x1={-offsetX * 0.7}
                  y1={-offsetY * 0.7}
                  x2={0}
                  y2={0}
                  stroke="#0891b2"
                  strokeWidth="3.5"
                  strokeDasharray="6 4"
                  opacity="0.85"
                />
              )}
              <rect
                x={-pillWidth / 2}
                y="-30"
                width={pillWidth}
                height="60"
                rx="30"
                fill="#ffffff"
                fillOpacity="0.98"
                stroke={isHovered ? '#0f172a' : '#0891b2'}
                strokeWidth={isHovered ? '4.5' : '3'}
              />
              <text
                x="0"
                y="11"
                textAnchor="middle"
                fill="#0f172a"
                fontSize="36"
                fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
                fontWeight="800"
                letterSpacing="0.01em"
              >
                {labelText}
              </text>
            </g>
          </g>
        );
      })}

      {/* Universities & Mega Schools (Amber / Gold Bubbles) */}
      {filteredSchools.map((univ) => {
        const isHovered = hoveredThematicItem?.id === univ.id;
        const offsetX = univ.labelOffset?.x ?? 0;
        const offsetY = univ.labelOffset?.y ?? 130;
        const hasOffset = Math.abs(offsetX) > 40 || Math.abs(offsetY) > 50;
        const labelText = `🎓 ${univ.name} (${(univ.capacityValue / 1000).toFixed(0)}k Enrolled)`;
        const pillWidth = Math.max(360, labelText.length * 24 + 80);

        return (
          <g
            key={`univ-${univ.id}`}
            transform={`translate(${univ.x}, ${univ.y})`}
            className="cursor-pointer group"
            onMouseEnter={(e) => {
              e.stopPropagation();
              onHoverThematicItem?.(univ, e);
            }}
            onMouseLeave={(e) => {
              e.stopPropagation();
              onHoverThematicItem?.(null);
            }}
            onClick={(e) => {
              e.stopPropagation();
              onClickThematicItem?.(univ, e);
            }}
          >
            <circle cx="0" cy="0" r="140" fill="transparent" />

            <circle cx="0" cy="0" r={univ.radius} fill="none" stroke="#d97706" strokeWidth="5" opacity="0.8">
              <animate attributeName="r" values={`${univ.radius};${univ.radius * 2.8}`} dur="2.6s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.8;0" dur="2.6s" repeatCount="indefinite" />
            </circle>

            <circle
              cx="0"
              cy="0"
              r={isHovered ? univ.radius + 6 : univ.radius}
              fill="#d97706"
              stroke="#ffffff"
              strokeWidth="5"
              className="transition-all duration-200"
            />
            <circle cx="0" cy="0" r={isHovered ? 14 : 9} fill="#ffffff" />

            <g transform={`translate(${offsetX}, ${offsetY})`} className="cursor-pointer">
              {hasOffset && (
                <line
                  x1={-offsetX * 0.7}
                  y1={-offsetY * 0.7}
                  x2={0}
                  y2={0}
                  stroke="#d97706"
                  strokeWidth="3.5"
                  strokeDasharray="6 4"
                  opacity="0.85"
                />
              )}
              <rect
                x={-pillWidth / 2}
                y="-30"
                width={pillWidth}
                height="60"
                rx="30"
                fill="#ffffff"
                fillOpacity="0.98"
                stroke={isHovered ? '#0f172a' : '#d97706'}
                strokeWidth={isHovered ? '4.5' : '3'}
              />
              <text
                x="0"
                y="11"
                textAnchor="middle"
                fill="#0f172a"
                fontSize="36"
                fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
                fontWeight="800"
                letterSpacing="0.01em"
              >
                {labelText}
              </text>
            </g>
          </g>
        );
      })}
    </g>

    {/* ---------------------------------------------------- */}
    {/* 7. UNESCO CULTURAL HERITAGE & EXPANDED SANCTUARIES */}
    {/* ---------------------------------------------------- */}
    <g id="thematic-heritage-reserves-group">
      {/* Cultural Monuments (Lalibela, Giza, Djenné, Great Zimbabwe, Axum) */}
      {filteredCultural.map((monument) => {
        const isHovered = hoveredThematicItem?.id === monument.id;
        const offsetX = monument.labelOffset?.x ?? 0;
        const offsetY = monument.labelOffset?.y ?? 130;
        const hasOffset = Math.abs(offsetX) > 40 || Math.abs(offsetY) > 50;
        const labelText = `🏛️ ${monument.name}`;
        const pillWidth = Math.max(360, labelText.length * 24 + 80);

        return (
          <g
            key={`cultural-${monument.id}`}
            transform={`translate(${monument.x}, ${monument.y})`}
            className="cursor-pointer group"
            onMouseEnter={(e) => {
              e.stopPropagation();
              onHoverThematicItem?.(monument, e);
            }}
            onMouseLeave={(e) => {
              e.stopPropagation();
              onHoverThematicItem?.(null);
            }}
            onClick={(e) => {
              e.stopPropagation();
              onClickThematicItem?.(monument, e);
            }}
          >
            <circle cx="0" cy="0" r="140" fill="transparent" />

            {/* Cultural Gold Starburst Pulse */}
            <circle cx="0" cy="0" r={monument.radius} fill="none" stroke="#ca8a04" strokeWidth="5.5" opacity="0.85">
              <animate attributeName="r" values={`${monument.radius};${monument.radius * 2.8}`} dur="2.8s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.85;0" dur="2.8s" repeatCount="indefinite" />
            </circle>

            <polygon
              points="0,-36 28,-18 28,18 0,36 -28,18 -28,-18"
              fill="#ca8a04"
              stroke="#ffffff"
              strokeWidth="5"
              className="transition-all duration-200"
            />
            <circle cx="0" cy="0" r="9" fill="#ffffff" />

            <g transform={`translate(${offsetX}, ${offsetY})`} className="cursor-pointer">
              {hasOffset && (
                <line
                  x1={-offsetX * 0.7}
                  y1={-offsetY * 0.7}
                  x2={0}
                  y2={0}
                  stroke="#ca8a04"
                  strokeWidth="3.5"
                  strokeDasharray="6 4"
                  opacity="0.85"
                />
              )}
              <rect
                x={-pillWidth / 2}
                y="-30"
                width={pillWidth}
                height="60"
                rx="30"
                fill="#ffffff"
                fillOpacity="0.98"
                stroke={isHovered ? '#0f172a' : '#ca8a04'}
                strokeWidth={isHovered ? '4.5' : '3'}
              />
              <text
                x="0"
                y="11"
                textAnchor="middle"
                fill="#0f172a"
                fontSize="36"
                fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
                fontWeight="800"
                letterSpacing="0.01em"
              >
                {labelText}
              </text>
            </g>
          </g>
        );
      })}

      {/* Natural Sanctuaries (Kruger, Kilimanjaro, Victoria Falls, Virunga, Okavango) */}
      {filteredNatural.map((reserve) => {
        const isHovered = hoveredThematicItem?.id === reserve.id;
        const offsetX = reserve.labelOffset?.x ?? 0;
        const offsetY = reserve.labelOffset?.y ?? 130;
        const hasOffset = Math.abs(offsetX) > 40 || Math.abs(offsetY) > 50;
        const labelText = `🌿 ${reserve.name}`;
        const pillWidth = Math.max(360, labelText.length * 24 + 80);

        return (
          <g
            key={`natural-${reserve.id}`}
            transform={`translate(${reserve.x}, ${reserve.y})`}
            className="cursor-pointer group"
            onMouseEnter={(e) => {
              e.stopPropagation();
              onHoverThematicItem?.(reserve, e);
            }}
            onMouseLeave={(e) => {
              e.stopPropagation();
              onHoverThematicItem?.(null);
            }}
            onClick={(e) => {
              e.stopPropagation();
              onClickThematicItem?.(reserve, e);
            }}
          >
            <circle cx="0" cy="0" r="140" fill="transparent" />

            <circle cx="0" cy="0" r={reserve.radius} fill="none" stroke="#059669" strokeWidth="5.5" opacity="0.85">
              <animate attributeName="r" values={`${reserve.radius};${reserve.radius * 2.8}`} dur="2.8s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.85;0" dur="2.8s" repeatCount="indefinite" />
            </circle>

            <circle
              cx="0"
              cy="0"
              r={isHovered ? reserve.radius + 6 : reserve.radius}
              fill="#059669"
              stroke="#ffffff"
              strokeWidth="5"
              className="transition-all duration-200"
            />
            {/* Tree / Leaf Icon */}
            <path
              d="M 0 -14 L 10 0 L 4 0 L 11 11 L -11 11 L -4 0 L -10 0 Z M -2 11 L -2 16 L 2 16 L 2 11 Z"
              fill="#ffffff"
              transform="scale(1.2)"
            />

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
                y="-30"
                width={pillWidth}
                height="60"
                rx="30"
                fill="#ffffff"
                fillOpacity="0.98"
                stroke={isHovered ? '#0f172a' : '#059669'}
                strokeWidth={isHovered ? '4.5' : '3'}
              />
              <text
                x="0"
                y="11"
                textAnchor="middle"
                fill="#0f172a"
                fontSize="36"
                fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
                fontWeight="800"
                letterSpacing="0.01em"
              >
                {labelText}
              </text>
            </g>
          </g>
        );
      })}
    </g>

    {/* ---------------------------------------------------- */}
    {/* 8. CONTINENTAL GROWTH NODES & MEGA-URBAN POLES */}
    {/* ---------------------------------------------------- */}
    <g id="thematic-nodes-group">
      {filteredNodes.map((node) => {
        const isHovered = hoveredThematicItem?.id === node.id;
        const offsetX = node.labelOffset?.x ?? 0;
        const offsetY = node.labelOffset?.y ?? (node.radius + 140);
        const hasSignificantOffset = Math.abs(offsetX) > 40 || Math.abs(offsetY) > 80;
        const pillWidth = Math.max(300, node.label.length * 26 + 80);

        return (
          <g
            key={`node-${node.id}`}
            transform={`translate(${node.x}, ${node.y})`}
            className="cursor-pointer group"
            onMouseEnter={(e) => {
              e.stopPropagation();
              onHoverThematicItem?.(node, e);
            }}
            onMouseLeave={(e) => {
              e.stopPropagation();
              onHoverThematicItem?.(null);
            }}
            onClick={(e) => {
              e.stopPropagation();
              onClickThematicItem?.(node, e);
            }}
          >
            {/* Large Invisible Hitbox (Radius 160) */}
            <circle cx="0" cy="0" r="160" fill="transparent" />

            {/* Radiating Ripple Wave 1 */}
            <circle cx="0" cy="0" r="28" fill="none" stroke={node.pulseColor} strokeWidth="8" opacity="0.85">
              <animate attributeName="r" values="28;130" dur="2.8s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.85;0" dur="2.8s" repeatCount="indefinite" />
              <animate attributeName="stroke-width" values="8;0.8" dur="2.8s" repeatCount="indefinite" />
            </circle>

            {/* Radiating Ripple Wave 2 */}
            <circle cx="0" cy="0" r="28" fill="none" stroke={node.pulseColor} strokeWidth="8" opacity="0.85">
              <animate attributeName="r" values="28;130" dur="2.8s" begin="1.4s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.85;0" dur="2.8s" begin="1.4s" repeatCount="indefinite" />
              <animate attributeName="stroke-width" values="8;0.8" dur="2.8s" begin="1.4s" repeatCount="indefinite" />
            </circle>

            <circle
              cx="0"
              cy="0"
              r={isHovered ? node.radius + 22 : node.radius + 10}
              fill={node.pulseColor}
              fillOpacity={isHovered ? 0.55 : 0.30}
              stroke={node.color}
              strokeWidth="5"
              className="transition-all duration-200"
            />

            <circle
              cx="0"
              cy="0"
              r={isHovered ? node.radius + 8 : node.radius}
              fill={node.color}
              stroke="#ffffff"
              strokeWidth="6"
              className="transition-all duration-200 shadow-2xl"
            />

            <circle
              cx="0"
              cy="0"
              r={isHovered ? 14 : 9}
              fill="#ffffff"
              className="transition-all duration-200"
            />

            {/* High-Legibility Scaled Pill Label */}
            <g transform={`translate(${offsetX}, ${offsetY})`} className="cursor-pointer">
              {hasSignificantOffset && (
                <line
                  x1={-offsetX * 0.75}
                  y1={-offsetY * 0.75}
                  x2={0}
                  y2={0}
                  stroke={node.color}
                  strokeWidth="4"
                  strokeDasharray="8 6"
                  opacity="0.85"
                />
              )}

              <rect
                x={-pillWidth / 2}
                y="-32"
                width={pillWidth}
                height="64"
                rx="32"
                fill="#ffffff"
                fillOpacity="0.98"
                stroke={isHovered ? '#0f172a' : node.color}
                strokeWidth={isHovered ? '4.5' : '3'}
              />

              <text
                x="0"
                y="12"
                textAnchor="middle"
                fill="#0f172a"
                fontSize="38"
                fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
                fontWeight="800"
                letterSpacing="0.01em"
              >
                {node.label}
              </text>
            </g>
          </g>
        );
      })}
    </g>
  </>
));

export default ThematicPointOverlaysGroup;
