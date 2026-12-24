import React from 'react';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface OnboardingCorridorOverlaysProps {
  theme: 'history' | 'economy' | 'future';
}

type CorridorPath = {
  d: string;
  outerColor: string;
  outerWidth: number;
  outerDur: string;
  innerColor: string;
  innerDur: string;
  packetStroke: string;
  packetFill: string;
  packetR: number;
  packetDur: string;
};

type HubBeacon = {
  cx: number;
  cy: number;
  color: string;
  dur: string;
  labelKey: string;
  lx: number;
  ly: number;
};

const ECONOMY_PATHS: readonly CorridorPath[] = [
  { d: 'M 2250,2600 L 4540,3250 L 4130,720 Z', outerColor: '#059669', outerWidth: 42, outerDur: '2.8s', innerColor: '#fef08a', innerDur: '2.2s', packetStroke: '#047857', packetFill: '#fef08a', packetR: 32, packetDur: '4.2s' },
  { d: 'M 4540,3250 L 3770,5200 L 2250,2600', outerColor: '#d97706', outerWidth: 42, outerDur: '2.8s', innerColor: '#6ee7b7', innerDur: '2.2s', packetStroke: '#b45309', packetFill: '#fde68a', packetR: 32, packetDur: '4.2s' },
];

const ECONOMY_HUBS: readonly HubBeacon[] = [
  { cx: 2250, cy: 2600, color: '#059669', dur: '2.2s', labelKey: 'onb_cor.lagos', lx: 1450, ly: 2630 },
  { cx: 4540, cy: 3250, color: '#d97706', dur: '2.4s', labelKey: 'onb_cor.nairobi', lx: 4640, ly: 3280 },
  { cx: 4130, cy: 720, color: '#2563eb', dur: '2s', labelKey: 'onb_cor.cairo', lx: 4240, ly: 750 },
  { cx: 3770, cy: 5200, color: '#dc2626', dur: '2.5s', labelKey: 'onb_cor.jhb', lx: 3880, ly: 5230 },
];

const FUTURE_PATHS: readonly CorridorPath[] = [
  { d: 'M 2250,2600 Q 3150,2850 4080,3260', outerColor: '#7c3aed', outerWidth: 40, outerDur: '2.2s', innerColor: '#c4b5fd', innerDur: '1.8s', packetStroke: '#7c3aed', packetFill: '#fef08a', packetR: 30, packetDur: '2s' },
  { d: 'M 4080,3260 Q 3950,4500 3200,5750', outerColor: '#e11d48', outerWidth: 40, outerDur: '2.4s', innerColor: '#fecdd3', innerDur: '2s', packetStroke: '#e11d48', packetFill: '#fef08a', packetR: 30, packetDur: '2.4s' },
  { d: 'M 2250,2600 Q 3100,1500 4130,720', outerColor: '#2563eb', outerWidth: 40, outerDur: '2.2s', innerColor: '#93c5fd', innerDur: '1.8s', packetStroke: '#2563eb', packetFill: '#fef08a', packetR: 30, packetDur: '2.2s' },
];

const FUTURE_HUBS: readonly HubBeacon[] = [
  { cx: 4080, cy: 3260, color: '#7c3aed', dur: '2s', labelKey: 'onb_cor.kigali', lx: 4190, ly: 3250 },
  { cx: 2250, cy: 2600, color: '#059669', dur: '2s', labelKey: 'onb_cor.yaba', lx: 1450, ly: 2580 },
  { cx: 3200, cy: 5750, color: '#e11d48', dur: '2.4s', labelKey: 'onb_cor.cape', lx: 2380, ly: 5830 },
  { cx: 4130, cy: 720, color: '#2563eb', dur: '2s', labelKey: 'onb_cor.cairo_ai', lx: 4240, ly: 750 },
];

export const OnboardingCorridorOverlays: React.FC<OnboardingCorridorOverlaysProps> = ({ theme }) => {
  const ed = useLocaleNamespace('editorial');
  const paths = theme === 'economy' ? ECONOMY_PATHS : theme === 'future' ? FUTURE_PATHS : null;
  const hubs = theme === 'economy' ? ECONOMY_HUBS : theme === 'future' ? FUTURE_HUBS : null;
  if (!paths || !hubs) return null;

  return (
    <g className="animate-in fade-in duration-500">
      {paths.map((p) => (
        <React.Fragment key={p.d}>
          <path d={p.d} fill="none" stroke={p.outerColor} strokeWidth={p.outerWidth} strokeDasharray="70,38" strokeLinecap="round">
            <animate attributeName="stroke-dashoffset" values="432;0" dur={p.outerDur} repeatCount="indefinite" />
          </path>
          <path d={p.d} fill="none" stroke={p.innerColor} strokeWidth="18" strokeDasharray="40,70" strokeLinecap="round">
            <animate attributeName="stroke-dashoffset" values="440;0" dur={p.innerDur} repeatCount="indefinite" />
          </path>
        </React.Fragment>
      ))}
      {paths.map((p) => (
        <circle key={`pkt-${p.d}`} r={p.packetR} fill={p.packetFill} stroke={p.packetStroke} strokeWidth="12">
          <animateMotion path={p.d} dur={p.packetDur} repeatCount="indefinite" />
        </circle>
      ))}
      {hubs.map((h) => (
        <React.Fragment key={h.labelKey}>
          <circle cx={h.cx} cy={h.cy} r="110" fill="none" stroke={h.color} strokeWidth="13" opacity="0.85">
            <animate attributeName="r" values="40;150" dur={h.dur} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.95;0" dur={h.dur} repeatCount="indefinite" />
          </circle>
          <circle cx={h.cx} cy={h.cy} r="52" fill={h.color} stroke="#ffffff" strokeWidth="15" />
          <text x={h.lx} y={h.ly} fill="#0f172a" fontSize="96" fontWeight="800" fontFamily="sans-serif">
            {ed(h.labelKey)}
          </text>
        </React.Fragment>
      ))}
    </g>
  );
};

export default OnboardingCorridorOverlays;
