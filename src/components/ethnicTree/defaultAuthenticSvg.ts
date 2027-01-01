import type { useLocaleNamespace } from '../../i18n/LanguageContext';

export const escapeSvgXml = (raw: string): string =>
  raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function buildDefaultAuthenticSvg(ed: ReturnType<typeof useLocaleNamespace>): string {
  const tx = (k: string) => escapeSvgXml(ed(k));
  const volFmt = (pct: string) => escapeSvgXml(ed('et_svg.volume_fmt', { pct }) || `${pct} Volume`);
  return `
<svg id="authentic-ethnic-tree-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 2000" width="100%" height="100%">
  <defs>
    <radialGradient id="auth-grad-bg" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#18181b" />
      <stop offset="60%" stop-color="#09090b" />
      <stop offset="100%" stop-color="#000000" />
    </radialGradient>
    <linearGradient id="auth-flow-bight" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F59E0B" />
      <stop offset="100%" stop-color="#D97706" />
    </linearGradient>
    <linearGradient id="auth-flow-westcentral" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#10B981" />
      <stop offset="100%" stop-color="#059669" />
    </linearGradient>
    <linearGradient id="auth-flow-capeverde" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8B5CF6" />
      <stop offset="100%" stop-color="#6D28D9" />
    </linearGradient>
  </defs>

  <!-- Base Grid Rings -->
  <g id="grid-rings" stroke="#27272a" stroke-width="1.2" stroke-dasharray="4 8" fill="none">
    <circle cx="1000" cy="1000" r="280" opacity="0.3" />
    <circle cx="1000" cy="1000" r="460" opacity="0.35" />
    <circle cx="1000" cy="1000" r="650" opacity="0.4" />
    <circle cx="1000" cy="1000" r="880" opacity="0.5" />
  </g>

  <!-- Historical Embarkation Flow Trunks -->
  <g id="flow-trunks" stroke-linecap="round" fill="none" opacity="0.65">
    <path id="path-west-central" d="M1000,1000 Q1250,950 1480,1180" stroke="url(#auth-flow-westcentral)" stroke-width="6" />
    <path id="path-bight-biafra" d="M1000,1000 Q1180,1200 1340,1420" stroke="url(#auth-flow-bight)" stroke-width="8" />
    <path id="path-bight-benin" d="M1000,1000 Q920,1250 820,1520" stroke="url(#auth-flow-bight)" stroke-width="7" />
    <path id="path-gold-coast" d="M1000,1000 Q780,1180 580,1320" stroke="#EAB308" stroke-width="6" />
    <path id="path-windward-coast" d="M1000,1000 Q700,980 440,1080" stroke="#F97316" stroke-width="5" />
    <path id="path-sierra-leone" d="M1000,1000 Q680,820 420,840" stroke="#EF4444" stroke-width="5" />
    <path id="path-senegambia" d="M1000,1000 Q740,680 520,560" stroke="#EC4899" stroke-width="6" />
    <path id="path-cape-verde" d="M1000,1000 Q880,580 820,410" stroke="url(#auth-flow-capeverde)" stroke-width="6" />
    <path id="path-sudanic-chadic" d="M1000,1000 Q1120,620 1280,480" stroke="#06B6D4" stroke-width="4.5" />
    <path id="path-southeast-africa" d="M1000,1000 Q1350,780 1560,780" stroke="#3B82F6" stroke-width="5" />
  </g>

  <!-- Core Embarkation Regional Clusters -->
  <g id="core-clusters">
    <!-- West Central Africa -->
    <g id="cluster-west-central" data-cluster="west-central" transform="translate(1180, 920)">
      <circle r="72" fill="#065F46" fill-opacity="0.4" stroke="#10B981" stroke-width="3" />
      <text y="-6" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, sans-serif" font-weight="700" font-size="14">${tx('et_svg.cluster_wca')}</text>
      <text y="14" text-anchor="middle" fill="#A7F3D0" font-family="monospace" font-size="11">${volFmt('45.0%')}</text>
    </g>

    <!-- Bight of Benin & Biafra -->
    <g id="cluster-bights" data-cluster="bight-coastal" transform="translate(1080, 1160)">
      <circle r="84" fill="#78350F" fill-opacity="0.4" stroke="#F59E0B" stroke-width="3" />
      <text y="-8" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, sans-serif" font-weight="700" font-size="14">${tx('et_svg.cluster_bights')}</text>
      <text y="12" text-anchor="middle" fill="#FDE68A" font-family="monospace" font-size="11">${volFmt('32.6%')}</text>
    </g>

    <!-- Senegambia & Cabo Verde Crucible -->
    <g id="cluster-senegambia" data-cluster="creole-sudanic" transform="translate(820, 780)">
      <circle r="65" fill="#4C1D95" fill-opacity="0.4" stroke="#8B5CF6" stroke-width="3" />
      <text y="-6" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, sans-serif" font-weight="700" font-size="13">${tx('et_svg.cluster_creole')}</text>
      <text y="14" text-anchor="middle" fill="#DDD6FE" font-family="monospace" font-size="11">${volFmt('12.4%')}</text>
    </g>
  </g>

  <!-- Central Transatlantic Hub -->
  <circle id="center-hub" cx="1000" cy="1000" r="32" fill="#18181B" stroke="#F59E0B" stroke-width="3" />
  <circle cx="1000" cy="1000" r="10" fill="#F59E0B" />

  <!-- Peripheral Country Nodes -->
  <g id="country-perimeter-nodes" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="12" font-weight="600">
    <text x="1560" y="1190" fill="#34D399">${tx('et_svg.node_angola')}</text>
    <text x="1420" y="1460" fill="#FBBF24">${tx('et_svg.node_nigeria')}</text>
    <text x="760" y="1580" fill="#F59E0B">${tx('et_svg.node_benin')}</text>
    <text x="460" y="1360" fill="#FACC15">${tx('et_svg.node_ghana')}</text>
    <text x="320" y="1100" fill="#FB923C">${tx('et_svg.node_liberia')}</text>
    <text x="310" y="850" fill="#F87171">${tx('et_svg.node_sierra')}</text>
    <text x="410" y="550" fill="#F472B6">${tx('et_svg.node_senegambia')}</text>
    <text x="760" y="380" fill="#A78BFA">${tx('et_svg.node_caboverde')}</text>
    <text x="1310" y="460" fill="#38BDF8">${tx('et_svg.node_chad')}</text>
    <text x="1620" y="790" fill="#60A5FA">${tx('et_svg.node_mozambique')}</text>
  </g>
</svg>
`;
}
