import React from 'react';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface OnboardingCorridorOverlaysProps {
  theme: 'history' | 'economy' | 'future';
}

export const OnboardingCorridorOverlays: React.FC<OnboardingCorridorOverlaysProps> = ({ theme }) => {
  const ed = useLocaleNamespace('editorial');
  if (theme === 'economy') {
    return (
      <g className="animate-in fade-in duration-500">
        {/* Multilateral High-Contrast UN Geoscheme Trade Arteries */}
        {/* Lagos (2250, 2600) <-> Nairobi (4540, 3250) <-> Cairo (4130, 720) */}
        <path
          d="M 2250,2600 L 4540,3250 L 4130,720 Z"
          fill="none"
          stroke="#059669"
          strokeWidth="42"
          strokeDasharray="70,38"
          strokeLinecap="round"
        >
          <animate attributeName="stroke-dashoffset" values="432;0" dur="2.8s" repeatCount="indefinite" />
        </path>
        {/* Glowing Inner Core */}
        <path
          d="M 2250,2600 L 4540,3250 L 4130,720 Z"
          fill="none"
          stroke="#fef08a"
          strokeWidth="18"
          strokeDasharray="40,70"
          strokeLinecap="round"
        >
          <animate attributeName="stroke-dashoffset" values="440;0" dur="2.2s" repeatCount="indefinite" />
        </path>

        {/* Nairobi (4540, 3250) <-> Johannesburg (3770, 5200) <-> Lagos (2250, 2600) */}
        <path
          d="M 4540,3250 L 3770,5200 L 2250,2600"
          fill="none"
          stroke="#d97706"
          strokeWidth="42"
          strokeDasharray="70,38"
          strokeLinecap="round"
        >
          <animate attributeName="stroke-dashoffset" values="432;0" dur="2.8s" repeatCount="indefinite" />
        </path>
        {/* Glowing Inner Core */}
        <path
          d="M 4540,3250 L 3770,5200 L 2250,2600"
          fill="none"
          stroke="#6ee7b7"
          strokeWidth="18"
          strokeDasharray="40,70"
          strokeLinecap="round"
        >
          <animate attributeName="stroke-dashoffset" values="440;0" dur="2.2s" repeatCount="indefinite" />
        </path>

        {/* Traveling Energy Photons along Trade Corridors */}
        <circle r="32" fill="#fef08a" stroke="#047857" strokeWidth="12">
          <animateMotion path="M 2250,2600 L 4540,3250 L 4130,720 Z" dur="4.2s" repeatCount="indefinite" />
        </circle>
        <circle r="32" fill="#fde68a" stroke="#b45309" strokeWidth="12">
          <animateMotion path="M 4540,3250 L 3770,5200 L 2250,2600" dur="4.2s" repeatCount="indefinite" />
        </circle>

        {/* Economic Hub Beacons & Radar Pulses */}
        {/* Lagos Hub (2250, 2600) */}
        <circle cx="2250" cy="2600" r="110" fill="none" stroke="#059669" strokeWidth="13" opacity="0.85">
          <animate attributeName="r" values="40;150" dur="2.2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.95;0" dur="2.2s" repeatCount="indefinite" />
        </circle>
        <circle cx="2250" cy="2600" r="52" fill="#059669" stroke="#ffffff" strokeWidth="15" />
        <text x="1450" y="2630" fill="#0f172a" fontSize="96" fontWeight="800" fontFamily="sans-serif">
          {ed('onb_cor.lagos')}
        </text>

        {/* Nairobi Hub (4540, 3250) */}
        <circle cx="4540" cy="3250" r="110" fill="none" stroke="#d97706" strokeWidth="13" opacity="0.85">
          <animate attributeName="r" values="40;150" dur="2.4s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.95;0" dur="2.4s" repeatCount="indefinite" />
        </circle>
        <circle cx="4540" cy="3250" r="52" fill="#d97706" stroke="#ffffff" strokeWidth="15" />
        <text x="4640" y="3280" fill="#0f172a" fontSize="96" fontWeight="800" fontFamily="sans-serif">
          {ed('onb_cor.nairobi')}
        </text>

        {/* Cairo Hub (4130, 720) */}
        <circle cx="4130" cy="720" r="110" fill="none" stroke="#2563eb" strokeWidth="13" opacity="0.85">
          <animate attributeName="r" values="40;150" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.95;0" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx="4130" cy="720" r="52" fill="#2563eb" stroke="#ffffff" strokeWidth="15" />
        <text x="4240" y="750" fill="#0f172a" fontSize="96" fontWeight="800" fontFamily="sans-serif">
          {ed('onb_cor.cairo')}
        </text>

        {/* Johannesburg (3770, 5200) */}
        <circle cx="3770" cy="5200" r="110" fill="none" stroke="#dc2626" strokeWidth="13" opacity="0.85">
          <animate attributeName="r" values="40;150" dur="2.5s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.95;0" dur="2.5s" repeatCount="indefinite" />
        </circle>
        <circle cx="3770" cy="5200" r="52" fill="#dc2626" stroke="#ffffff" strokeWidth="15" />
        <text x="3880" y="5230" fill="#0f172a" fontSize="96" fontWeight="800" fontFamily="sans-serif">
          {ed('onb_cor.jhb')}
        </text>
      </g>
    );
  }

  if (theme === 'future') {
    return (
      <g className="animate-in fade-in duration-500">
        {/* 4IR Innovation Network Arches across UN Geoschemes */}
        {/* Yaba/Lagos (2250, 2600) -> Kigali Tech (4080, 3260) */}
        <path
          d="M 2250,2600 Q 3150,2850 4080,3260"
          fill="none"
          stroke="#7c3aed"
          strokeWidth="40"
          strokeDasharray="70,38"
          strokeLinecap="round"
        >
          <animate attributeName="stroke-dashoffset" values="432;0" dur="2.2s" repeatCount="indefinite" />
        </path>
        {/* Glowing Core */}
        <path
          d="M 2250,2600 Q 3150,2850 4080,3260"
          fill="none"
          stroke="#c4b5fd"
          strokeWidth="18"
          strokeDasharray="40,70"
          strokeLinecap="round"
        >
          <animate attributeName="stroke-dashoffset" values="440;0" dur="1.8s" repeatCount="indefinite" />
        </path>

        {/* Kigali Tech (4080, 3260) -> Cape Tech Hub (3200, 5750) */}
        <path
          d="M 4080,3260 Q 3950,4500 3200,5750"
          fill="none"
          stroke="#e11d48"
          strokeWidth="40"
          strokeDasharray="70,38"
          strokeLinecap="round"
        >
          <animate attributeName="stroke-dashoffset" values="432;0" dur="2.4s" repeatCount="indefinite" />
        </path>
        {/* Glowing Core */}
        <path
          d="M 4080,3260 Q 3950,4500 3200,5750"
          fill="none"
          stroke="#fecdd3"
          strokeWidth="18"
          strokeDasharray="40,70"
          strokeLinecap="round"
        >
          <animate attributeName="stroke-dashoffset" values="440;0" dur="2s" repeatCount="indefinite" />
        </path>

        {/* Yaba/Lagos (2250, 2600) -> Cairo AI (4130, 720) */}
        <path
          d="M 2250,2600 Q 3100,1500 4130,720"
          fill="none"
          stroke="#2563eb"
          strokeWidth="40"
          strokeDasharray="70,38"
          strokeLinecap="round"
        >
          <animate attributeName="stroke-dashoffset" values="432;0" dur="2.2s" repeatCount="indefinite" />
        </path>
        {/* Glowing Core */}
        <path
          d="M 2250,2600 Q 3100,1500 4130,720"
          fill="none"
          stroke="#93c5fd"
          strokeWidth="18"
          strokeDasharray="40,70"
          strokeLinecap="round"
        >
          <animate attributeName="stroke-dashoffset" values="440;0" dur="1.8s" repeatCount="indefinite" />
        </path>

        {/* Traveling High-Speed Data Packets */}
        <circle r="30" fill="#fef08a" stroke="#7c3aed" strokeWidth="12">
          <animateMotion path="M 2250,2600 Q 3150,2850 4080,3260" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle r="30" fill="#fef08a" stroke="#e11d48" strokeWidth="12">
          <animateMotion path="M 4080,3260 Q 3950,4500 3200,5750" dur="2.4s" repeatCount="indefinite" />
        </circle>
        <circle r="30" fill="#fef08a" stroke="#2563eb" strokeWidth="12">
          <animateMotion path="M 2250,2600 Q 3100,1500 4130,720" dur="2.2s" repeatCount="indefinite" />
        </circle>

        {/* Innovation Nodes & Pulsing Waves */}
        {/* Kigali Tech (4080, 3260) */}
        <circle cx="4080" cy="3260" r="110" fill="none" stroke="#7c3aed" strokeWidth="13" opacity="0.85">
          <animate attributeName="r" values="40;150" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.95;0" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx="4080" cy="3260" r="52" fill="#7c3aed" stroke="#ffffff" strokeWidth="15" />
        <text x="4190" y="3250" fill="#0f172a" fontSize="96" fontWeight="800" fontFamily="sans-serif">
          {ed('onb_cor.kigali')}
        </text>

        {/* Yaba FinTech (2250, 2600) */}
        <circle cx="2250" cy="2600" r="110" fill="none" stroke="#059669" strokeWidth="13" opacity="0.85">
          <animate attributeName="r" values="40;150" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.95;0" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx="2250" cy="2600" r="52" fill="#059669" stroke="#ffffff" strokeWidth="15" />
        <text x="1450" y="2580" fill="#0f172a" fontSize="96" fontWeight="800" fontFamily="sans-serif">
          {ed('onb_cor.yaba')}
        </text>

        {/* Cape Tech Hub (3200, 5750) */}
        <circle cx="3200" cy="5750" r="110" fill="none" stroke="#e11d48" strokeWidth="13" opacity="0.85">
          <animate attributeName="r" values="40;150" dur="2.4s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.95;0" dur="2.4s" repeatCount="indefinite" />
        </circle>
        <circle cx="3200" cy="5750" r="52" fill="#e11d48" stroke="#ffffff" strokeWidth="15" />
        <text x="2380" y="5830" fill="#0f172a" fontSize="96" fontWeight="800" fontFamily="sans-serif">
          {ed('onb_cor.cape')}
        </text>

        {/* Cairo AI Hub (4130, 720) */}
        <circle cx="4130" cy="720" r="110" fill="none" stroke="#2563eb" strokeWidth="13" opacity="0.85">
          <animate attributeName="r" values="40;150" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.95;0" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx="4130" cy="720" r="52" fill="#2563eb" stroke="#ffffff" strokeWidth="15" />
        <text x="4240" y="750" fill="#0f172a" fontSize="96" fontWeight="800" fontFamily="sans-serif">
          {ed('onb_cor.cairo_ai')}
        </text>
      </g>
    );
  }

  return null;
};

export default OnboardingCorridorOverlays;
