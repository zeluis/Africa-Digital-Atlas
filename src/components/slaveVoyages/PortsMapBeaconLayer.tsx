import React from 'react';
import {
  AfricanEmbarkationPort,
  projectPortToSvg,
} from '../../data/slaveVoyagesPorts';
import {
  BEACON_MICRO_OFFSETS,
  ZERO_COLLISION_LABEL_OFFSETS,
  getRegionColor,
} from './africanPortsConfig';
import { useLocaleNamespace } from '../../i18n/LanguageContext';
import { localizeFlowRegion } from './atlanticFlowMapConfig';

export interface PortsMapBeaconLayerProps {
  filteredPorts: AfricanEmbarkationPort[];
  activePort: AfricanEmbarkationPort | null;
  hoveredPortId: string | null;
  onSelectPort: (port: AfricanEmbarkationPort) => void;
  onHoverPort: (portId: string | null, region: string | null) => void;
}

export const PortsMapBeaconLayer: React.FC<PortsMapBeaconLayerProps> = ({
  filteredPorts,
  activePort,
  hoveredPortId,
  onSelectPort,
  onHoverPort,
}) => {
  const ed = useLocaleNamespace('editorial');
  const fl = (k: string) => ed(`flw.${k}`);
  return (
  <g id="african-coastal-ports-layer">
    {filteredPorts.map((port) => {
      const raw = projectPortToSvg(port.coordinates.lat, port.coordinates.lng, port.id);
      const micro = BEACON_MICRO_OFFSETS[port.id] || { x: 0, y: 0 };
      const x = raw.x + micro.x;
      const y = raw.y + micro.y;
      const isSelected = activePort?.id === port.id;
      const isItemHovered = hoveredPortId === port.id;
      const regionColor = getRegionColor(port.region);

      const baseRadius = Math.max(9, Math.min(18, Math.round(Math.sqrt(port.estimatedEmbarkations / 6500))));
      const beaconRadius = isSelected ? baseRadius + 4 : isItemHovered ? baseRadius + 2 : baseRadius;

      const labelConfig = ZERO_COLLISION_LABEL_OFFSETS[port.id] || {
        offsetX: x > 3500 ? 160 : -160,
        offsetY: isSelected ? -45 : 0
      };

      const portDisplayName = port.name.split(' (')[0];
      const volumeText = `${(port.estimatedEmbarkations / 1_000_000).toFixed(2)}M`;
      const plaqueWidth = Math.max(190, portDisplayName.length * 12.2 + 82);
      const plaqueHeight = 44;

      return (
        <g
          key={port.id}
          transform={`translate(${x}, ${y})`}
          tabIndex={0}
          role="button"
          aria-label={`${port.name}, ${localizeFlowRegion(port.region, fl)}`}
          className="cursor-pointer group pointer-events-auto focus:outline-none"
          onClick={(e) => {
            e.stopPropagation();
            onSelectPort(port);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              onSelectPort(port);
            }
          }}
          onMouseEnter={() => onHoverPort(port.id, port.region)}
          onMouseLeave={() => onHoverPort(null, null)}
        >
          <circle cx="0" cy="0" r={beaconRadius + 28} fill="transparent" className="cursor-pointer" />

          {(isSelected || isItemHovered) && (
            <circle
              cx="0"
              cy="0"
              r={beaconRadius}
              fill="none"
              stroke={isSelected ? '#d97706' : regionColor}
              strokeWidth={isSelected ? '4' : '2.5'}
              opacity="0.85"
            >
              <animate
                attributeName="r"
                values={`${beaconRadius};${beaconRadius * (isSelected ? 2.4 : 1.9)}`}
                dur={isSelected ? '1.8s' : '2.6s'}
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0.85;0"
                dur={isSelected ? '1.8s' : '2.6s'}
                repeatCount="indefinite"
              />
            </circle>
          )}

          {isSelected && (
            <circle
              cx="0"
              cy="0"
              r={beaconRadius + 8}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2.5"
              strokeDasharray="6 4"
              opacity="0.9"
            >
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0 0 0"
                to="360 0 0"
                dur="12s"
                repeatCount="indefinite"
              />
            </circle>
          )}

          <ellipse
            cx="0"
            cy={beaconRadius * 0.35}
            rx={beaconRadius * 0.8}
            ry={beaconRadius * 0.35}
            fill="#000000"
            fillOpacity="0.25"
          />

          <circle
            cx="0"
            cy="0"
            r={beaconRadius}
            fill={isSelected ? '#d97706' : regionColor}
            stroke="#ffffff"
            strokeWidth={isSelected ? '3.5' : '2.2'}
            className="transition-all duration-200 cursor-pointer"
          />

          {port.fortOrType === 'Masonry Castle / Fort' ? (
            <path
              d="M -5 -6 L -5 -2 L -2.5 -2 L -2.5 -6 L -1 -6 L -1 -2 L 1 -2 L 1 -6 L 2.5 -6 L 2.5 -2 L 5 -2 L 5 -6 L 6 -6 L 6 6 L -6 6 L -6 -6 Z M -1.5 6 L -1.5 2 L 1.5 2 L 1.5 6 Z"
              fill="#ffffff"
              transform={`scale(${beaconRadius >= 14 ? 0.9 : 0.7})`}
            />
          ) : port.fortOrType === 'Island Entrepôt' ? (
            <circle cx="0" cy="0" r={beaconRadius * 0.35} fill="#ffffff" />
          ) : (
            <path
              d="M 0 -6 L 0 4 M -3 1 L 3 1 M -4 2.5 C -1.5 6, 1.5 6, 4 2.5"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.8"
              strokeLinecap="round"
              transform={`scale(${beaconRadius >= 14 ? 0.9 : 0.7})`}
            />
          )}

          <g
            transform={`translate(${labelConfig.offsetX}, ${labelConfig.offsetY})`}
            tabIndex={0}
            role="button"
            aria-label={`${port.name} (${volumeText})`}
            className="cursor-pointer pointer-events-auto transition-transform focus:outline-none"
            onClick={(e) => {
              e.stopPropagation();
              onSelectPort(port);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                onSelectPort(port);
              }
            }}
            onMouseEnter={() => onHoverPort(port.id, port.region)}
            onMouseLeave={() => onHoverPort(null, null)}
          >
            <line
              x1={-labelConfig.offsetX * 0.8}
              y1={-labelConfig.offsetY * 0.8}
              x2={0}
              y2={0}
              stroke={isSelected ? '#d97706' : regionColor}
              strokeWidth={isSelected ? '3.2' : isItemHovered ? '2.8' : '2.0'}
              strokeDasharray={isSelected ? undefined : '5 3'}
              opacity={isSelected || isItemHovered ? 1 : 0.85}
            />
            <circle cx="0" cy="0" r="4" fill={isSelected ? '#d97706' : regionColor} />

            <rect
              x={-plaqueWidth / 2}
              y={-plaqueHeight / 2}
              width={plaqueWidth}
              height={plaqueHeight}
              rx="8"
              fill={isSelected ? '#1c1917' : isItemHovered ? '#292524' : '#1c1917'}
              fillOpacity={isSelected ? 0.98 : 0.94}
              stroke={isSelected ? '#f59e0b' : isItemHovered ? '#fbbf24' : regionColor}
              strokeWidth={isSelected ? 3.0 : isItemHovered ? 2.6 : 1.8}
              className="transition-colors duration-150"
            />

            <line
              x1={-plaqueWidth / 2 + 4}
              y1={-plaqueHeight / 2 + 8}
              x2={-plaqueWidth / 2 + 4}
              y2={plaqueHeight / 2 - 8}
              stroke={regionColor}
              strokeWidth="5"
              strokeLinecap="round"
            />

            <text
              x={-plaqueWidth / 2 + 16}
              y="6"
              fill="#f8fafc"
              fontSize={isSelected ? '18' : isItemHovered ? '17.5' : '16.5'}
              fontFamily="sans-serif"
              fontWeight={isSelected ? '800' : '700'}
            >
              {isSelected && <tspan fill="#f59e0b">★ </tspan>}
              {portDisplayName}{' '}
              <tspan fill={isSelected ? '#fde047' : '#94a3b8'} fontWeight="700" fontFamily="monospace" fontSize={isSelected ? '15.5' : '14'}>
                · {volumeText}
              </tspan>
            </text>
          </g>
        </g>
      );
    })}
  </g>
  );
};

export default PortsMapBeaconLayer;
