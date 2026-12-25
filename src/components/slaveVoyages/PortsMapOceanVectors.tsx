import React from 'react';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface PortsMapOceanVectorsProps {
  showOceanVectors: boolean;
}

export const PortsMapOceanVectors: React.FC<PortsMapOceanVectorsProps> = ({
  showOceanVectors,
}) => {
  const ed = useLocaleNamespace('editorial');
  return (
  <>
    {/* Nautical Compass Rose */}
    <g transform="translate(650, 3950) scale(2.8)" className="pointer-events-none select-none">
      <circle cx="0" cy="0" r="48" fill="#ffffff" fillOpacity="0.94" stroke="#0284c7" strokeWidth="0.8" strokeOpacity="0.6" />
      <circle cx="0" cy="0" r="44" fill="none" stroke="#94a3b8" strokeWidth="0.4" strokeDasharray="1 2" opacity="0.8" />
      <circle cx="0" cy="0" r="38" fill="none" stroke="#cbd5e1" strokeWidth="0.5" />
      <polygon points="0,-42 5,-8 0,0" fill="#0284c7" />
      <polygon points="0,-42 -5,-8 0,0" fill="#0369a1" />
      <polygon points="0,42 5,8 0,0" fill="#0284c7" />
      <polygon points="0,42 -5,8 0,0" fill="#0369a1" />
      <polygon points="42,0 8,5 0,0" fill="#0284c7" />
      <polygon points="42,0 8,-5 0,0" fill="#0369a1" />
      <polygon points="-42,0 -8,5 0,0" fill="#0284c7" />
      <polygon points="-42,0 -8,-5 0,0" fill="#0369a1" />
      <circle cx="0" cy="0" r="3.5" fill="#f59e0b" />
      <text x="0" y="-48" textAnchor="middle" fill="#0369a1" fontSize="11" fontWeight="900" fontFamily="sans-serif">N</text>
    </g>

    {/* Historical Ocean Currents & Seasonal Trade Wind Vectors Layer */}
    {showOceanVectors && (
      <g id="ocean-currents-and-winds" className="pointer-events-none select-none">
        {/* 1. Canary Current */}
        <path
          d="M 220,1100 C 200,1500 240,1950 340,2400"
          fill="none"
          stroke="#0284c7"
          strokeWidth="12"
          strokeOpacity="0.16"
          strokeLinecap="round"
        />
        <path
          d="M 220,1100 C 200,1500 240,1950 340,2400"
          fill="none"
          stroke="#0284c7"
          strokeWidth="6"
          strokeDasharray="24 16"
          strokeOpacity="0.85"
          strokeLinecap="round"
        >
          <animate attributeName="stroke-dashoffset" from="0" to="-80" dur="2.4s" repeatCount="indefinite" />
        </path>
        <polygon points="340,2430 326,2395 348,2400" fill="#0284c7" opacity="0.85" />
        <text x="240" y="1750" fill="#0369a1" fontSize="24" fontFamily="monospace" fontWeight="bold" opacity="0.8" transform="rotate(-78 240,1750)">
          {ed('ports_map.vec_canary', 'Canary Current ➔ (Southwest Drift)')}
        </text>

        {/* 2. Guinea Current */}
        <path
          d="M 650,3180 C 1100,3220 1600,3240 2050,3360"
          fill="none"
          stroke="#0d9488"
          strokeWidth="12"
          strokeOpacity="0.16"
          strokeLinecap="round"
        />
        <path
          d="M 650,3180 C 1100,3220 1600,3240 2050,3360"
          fill="none"
          stroke="#0d9488"
          strokeWidth="6"
          strokeDasharray="24 16"
          strokeOpacity="0.85"
          strokeLinecap="round"
        >
          <animate attributeName="stroke-dashoffset" from="0" to="-80" dur="2.6s" repeatCount="indefinite" />
        </path>
        <polygon points="2080,3370 2045,3350 2055,3375" fill="#0d9488" opacity="0.85" />
        <text x="1250" y="3290" fill="#0f766e" fontSize="24" fontFamily="monospace" fontWeight="bold" opacity="0.8">
          {ed('ports_map.vec_guinea', 'Guinea Current ➔ (Eastward Gulf Flow)')}
        </text>

        {/* 3. Benguela Current */}
        <path
          d="M 2150,5300 C 1850,4700 1780,4100 1900,3420"
          fill="none"
          stroke="#4338ca"
          strokeWidth="12"
          strokeOpacity="0.16"
          strokeLinecap="round"
        />
        <path
          d="M 2150,5300 C 1850,4700 1780,4100 1900,3420"
          fill="none"
          stroke="#4338ca"
          strokeWidth="6"
          strokeDasharray="24 16"
          strokeOpacity="0.85"
          strokeLinecap="round"
        >
          <animate attributeName="stroke-dashoffset" from="0" to="-80" dur="2.5s" repeatCount="indefinite" />
        </path>
        <polygon points="1900,3390 1888,3425 1912,3422" fill="#4338ca" opacity="0.85" />
        <text x="1750" y="4400" fill="#3730a3" fontSize="24" fontFamily="monospace" fontWeight="bold" opacity="0.8" transform="rotate(-84 1750,4400)">
          {ed('ports_map.vec_benguela', 'Benguela Current ➔ (Northward Drift)')}
        </text>

        {/* 4. Agulhas Current */}
        <path
          d="M 4780,3600 C 4780,4200 4680,4600 4450,5050 C 4250,5400 3800,5750 3300,5820"
          fill="none"
          stroke="#dc2626"
          strokeWidth="12"
          strokeOpacity="0.16"
          strokeLinecap="round"
        />
        <path
          d="M 4780,3600 C 4780,4200 4680,4600 4450,5050 C 4250,5400 3800,5750 3300,5820"
          fill="none"
          stroke="#dc2626"
          strokeWidth="6"
          strokeDasharray="24 16"
          strokeOpacity="0.85"
          strokeLinecap="round"
        >
          <animate attributeName="stroke-dashoffset" from="0" to="-80" dur="2.4s" repeatCount="indefinite" />
        </path>
        <polygon points="3270,5825 3310,5805 3305,5835" fill="#dc2626" opacity="0.85" />
        <text x="4730" y="4200" fill="#b91c1c" fontSize="24" fontFamily="monospace" fontWeight="bold" opacity="0.8" transform="rotate(78 4730,4200)">
          {ed('ports_map.vec_agulhas', 'Agulhas Current ➔ (Mozambique Channel Flow)')}
        </text>

        {/* 5. Transatlantic Trade Wind Corridor */}
        <g opacity="0.6" stroke="#d97706" strokeWidth="3" strokeDasharray="20 14" strokeLinecap="round">
          <line x1="400" y1="2100" x2="-400" y2="2450">
            <animate attributeName="stroke-dashoffset" from="0" to="-68" dur="2.2s" repeatCount="indefinite" />
          </line>
          <line x1="450" y1="2400" x2="-350" y2="2750">
            <animate attributeName="stroke-dashoffset" from="0" to="-68" dur="2.2s" repeatCount="indefinite" />
          </line>
          <line x1="550" y1="2700" x2="-250" y2="3050">
            <animate attributeName="stroke-dashoffset" from="0" to="-68" dur="2.2s" repeatCount="indefinite" />
          </line>
        </g>
        <text x="50" y="2550" fill="#b45309" fontSize="22" fontFamily="monospace" fontWeight="bold" opacity="0.75" transform="rotate(22 50,2550)">
          {ed('ports_map.vec_ne_trades', '⇦ Northeast Trade Winds (Middle Passage Vector)')}
        </text>
      </g>
    )}
  </>
  );
};

export default PortsMapOceanVectors;
