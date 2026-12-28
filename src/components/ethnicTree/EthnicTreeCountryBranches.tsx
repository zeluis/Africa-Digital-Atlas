import React from 'react';
import type { CountryBranch, EthnicNode } from '../../data/ethnicTreeData';
import { svgButtonProps } from '../../utils/a11y';

export interface EthnicTreeCountryBranchesProps {
  branches: CountryBranch[];
  centerX: number;
  centerY: number;
  radiusCountry: number;
  isMolecularOverlayOpen: boolean;
  selectedNode: EthnicNode | null;
  activeCountryFilter: string | null;
  showNodes: boolean;
  showLabels: boolean;
  onToggleCountryFilter: (branchName: string) => void;
}

export const EthnicTreeCountryBranches: React.FC<EthnicTreeCountryBranchesProps> = ({
  branches,
  centerX,
  centerY,
  radiusCountry,
  isMolecularOverlayOpen,
  selectedNode,
  activeCountryFilter,
  showNodes,
  showLabels,
  onToggleCountryFilter,
}) => (
  <g id="country-branches-group" opacity={isMolecularOverlayOpen ? 0.2 : 1}>
    {branches.map((branch) => {
      const angleRad = (branch.meanAngle * Math.PI) / 180;
      const x2 = centerX + radiusCountry * Math.cos(angleRad);
      const y2 = centerY + radiusCountry * Math.sin(angleRad);

      // Connect to nearest core cluster
      const originX =
        branch.meanAngle > 180 && branch.meanAngle < 300
          ? 820
          : branch.meanAngle >= 300 || branch.meanAngle <= 30
            ? 1180
            : 1010;
      const originY =
        branch.meanAngle > 180 && branch.meanAngle < 300
          ? 1100
          : branch.meanAngle >= 300 || branch.meanAngle <= 30
            ? 880
            : 960;

      const isBranchActive =
        selectedNode?.country === branch.name || activeCountryFilter === branch.name;

      // Rotate text cleanly along radius
      const isFlipped = branch.meanAngle > 90 && branch.meanAngle < 270;
      const textAngle = isFlipped ? branch.meanAngle + 180 : branch.meanAngle;

      return (
        <g
          key={branch.name}
          {...(!isMolecularOverlayOpen
            ? svgButtonProps(branch.name, () => onToggleCountryFilter(branch.name), true)
            : {})}
          className={isMolecularOverlayOpen ? 'pointer-events-none' : 'cursor-pointer group'}
          opacity={selectedNode && !isBranchActive ? 0.35 : 1}
        >
          {/* Curved trunk conduit */}
          <path
            d={`M ${originX} ${originY} Q ${centerX + 220 * Math.cos(angleRad)} ${centerY + 220 * Math.sin(angleRad)} ${x2} ${y2}`}
            fill="none"
            stroke={branch.color}
            strokeWidth={isBranchActive ? 3.5 : 1.75}
            strokeOpacity={isBranchActive ? 0.95 : 0.65}
            className="transition-all duration-300"
          />

          {/* Country Anchor Node Circle */}
          {showNodes && (
            <circle
              cx={x2}
              cy={y2}
              r={isBranchActive ? 6 : 4}
              fill={branch.color}
              stroke="#18181b"
              strokeWidth="2"
              className="transition-all duration-300 group-hover:scale-125 [transform-box:fill-box] origin-center"
            />
          )}

          {/* Country Name Tag Along Branch */}
          {showLabels && (
            <g transform={`translate(${x2}, ${y2}) rotate(${textAngle})`}>
              <text
                x={isFlipped ? -12 : 12}
                y={3}
                textAnchor={isFlipped ? 'end' : 'start'}
                fill={isBranchActive ? '#FFFFFF' : branch.color}
                fontSize="11"
                fontWeight={isBranchActive ? 'bold' : '600'}
                fontFamily="system-ui, -apple-system, sans-serif"
                className="select-none tracking-tight drop-shadow-sm transition-all duration-200 group-hover:fill-white"
              >
                {branch.name}
              </text>
            </g>
          )}
        </g>
      );
    })}
  </g>
);

export default EthnicTreeCountryBranches;
