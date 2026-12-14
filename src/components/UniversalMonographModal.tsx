import React, { useState } from 'react';
import { usePrefersReducedMotion } from '../utils/motion';
import { AtlasDialog } from './common/AtlasDialog';
import { AtlasTabList } from './common/AtlasTabList';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { resolveDocsPath } from '../utils/assetPath';
import { 
  Palette, 
  Map as MapIcon, 
  Database, 
  ShieldCheck, 
  BookOpen, 
  FileText, 
  Copy, 
  Check, 
  ExternalLink, 
  Sparkles, 
  Layers, 
  Award,
  X,
  ScrollText,
  Bookmark,
  CheckCircle2
} from 'lucide-react';
import { CanonicalNavTab } from './NavigationDrawer';
import { UN_GEOSCHEME_TONAL_PALETTES as UN_M49_REGIONAL_PALETTES } from '../data/unGeoschemeColors';
import './reports/editorialReport.css';

interface UniversalMonographModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tab: CanonicalNavTab) => void;
}

type GuideSection = 'all' | 'identity' | 'design-system' | 'cartography' | 'assets' | 'multilateral-apis' | 'ethics-governance';

export const UniversalMonographModal: React.FC<UniversalMonographModalProps> = ({
  isOpen,
  onClose,
  onNavigateTab
}) => {
  const [activeSection, setActiveSection] = useState<GuideSection>('all');
  const { copiedKey, liveAnnouncement, copyToClipboard } = useCopyToClipboard();
  const reducedMotion = usePrefersReducedMotion();

  const handleCopy = (text: string, key: string) => {
    void copyToClipboard(text, key, 'Copied monograph snippet to clipboard');
  };

  const navSections: { id: GuideSection; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: 'Full Monograph', icon: <ScrollText className="w-4 h-4" /> },
    { id: 'identity', label: '1. Charter & IP', icon: <Award className="w-4 h-4" /> },
    { id: 'design-system', label: '2. Japandi-Sahel UI', icon: <Palette className="w-4 h-4" /> },
    { id: 'cartography', label: '3. Cartography & Geodesy', icon: <MapIcon className="w-4 h-4" /> },
    { id: 'assets', label: '4. Assets & Seals', icon: <Layers className="w-4 h-4" /> },
    { id: 'multilateral-apis', label: '5. 17 Multilateral APIs', icon: <Database className="w-4 h-4" /> },
    { id: 'ethics-governance', label: '6. Privacy & Citations', icon: <ShieldCheck className="w-4 h-4" /> }
  ];

  if (!isOpen) return null;

  return (
    <AtlasDialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="universal-monograph-modal-title"
      overlayClassName="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-stone-950/75 backdrop-blur-md overflow-hidden"
      motionProps={{
        initial: reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 20 },
        animate: reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 },
        transition: reducedMotion ? { duration: 0.01 } : { duration: 0.25, ease: [0.16, 1, 0.3, 1] }
      }}
      className="relative w-full max-w-6xl max-h-[92dvh] bg-parchment dark:bg-stone-950 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 overflow-hidden flex flex-col z-10"
    >
          {/* Modal Header Bar */}
          <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 sm:p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 id="universal-monograph-modal-title" className="text-sm font-extrabold text-stone-900 dark:text-stone-100 font-serif truncate">
                  Afriata Universal Monograph &amp; Architectural Constitution
                </h2>
                <p className="text-2xs text-stone-500 dark:text-stone-400 font-mono truncate">
                  Complete Reference Text · ZéLuis F. Correia · CC-BY 4.0 Observatory Edition
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={resolveDocsPath('UNIVERSAL_STYLE_GUIDE.html')}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 text-xs font-semibold transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Raw Markdown File</span>
                <ExternalLink className="w-3 h-3 opacity-60" />
              </a>
              <button
                type="button"
                onClick={onClose}
                className="min-touch-target flex items-center justify-center p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500 transition-colors cursor-pointer"
                title="Close Monograph"
                aria-label="Close Universal Monograph modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Modal Section Tabs Selector - Horizontally scrollable on mobile */}
          <div className="bg-white/95 dark:bg-stone-900/95 border-b border-stone-200 dark:border-stone-800 px-4 sm:px-6 py-2.5 shrink-0 shadow-xs">
            <AtlasTabList
              ariaLabel="Universal Monograph Sections"
              value={activeSection}
              onChange={setActiveSection}
              className="p-1.5 rounded-2xl bg-stone-100 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 flex flex-nowrap overflow-x-auto no-scrollbar scroll-shadow-x items-center gap-1.5"
              items={navSections.map(tab => ({
                id: tab.id,
                icon: tab.icon,
                label: tab.label,
              }))}
              getTabClassName={(_item, isActive) =>
                `flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  isActive
                    ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-sm font-bold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-200 dark:hover:bg-stone-800'
                }`
              }
            />
          </div>

          {/* Modal Scrollable Content Body - Complete Editorial Typography & Markdown Text */}
          <div className="density-card density-section flex-1 min-h-0 overflow-y-auto overscroll-contain sleek-scrollbar p-4 sm:p-10 space-y-8 sm:space-y-10 bg-[#FBFBF9] dark:bg-[#0F1218] font-serif text-stone-800 dark:text-stone-200">
            {/* Masthead Banner */}
            <div className="density-card rounded-3xl p-5 sm:p-8 border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm space-y-4">
              <div className="inline-flex items-center gap-2 text-amber-800 dark:text-amber-300 text-xs font-mono font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Permanent Scholarly Reference · Observatory Edition 2026.1</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight font-serif">
                AFRIATA UNIVERSAL STYLE GUIDE & LIVING ARCHITECTURAL MONOGRAPH
              </h1>
              <p className="text-stone-600 dark:text-stone-300 text-sm sm:text-base font-sans leading-relaxed">
                The Sovereign Design System, Cartographic Geodesy, and Technical Architecture of the Africa Data Atlas. Under the scientific direction and cartographic curation of <strong className="text-stone-900 dark:text-stone-100 font-semibold">ZéLuis F. Correia</strong>.
              </p>
            </div>

            {/* SECTION I */}
            {(activeSection === 'all' || activeSection === 'identity') && (
              <section className="density-card space-y-6 bg-white dark:bg-stone-900/70 p-6 sm:p-8 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xs">
                <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                  <span className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold block mb-1">Section I</span>
                  <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 font-serif">
                    Institutional Mission & Intellectual Property Charter
                  </h2>
                </div>

                <div className="editorial-reading-lane !mx-0 density-prose space-y-4 font-sans text-stone-700 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">1.1 Institutional Identity & Purpose</h3>
                  <p>
                    <strong>Afriata</strong> is an independent, non-partisan cartographic and econometric research observatory founded by <strong>ZéLuis F. Correia</strong>. The <strong>Africa Data Atlas</strong> serves as a digital public good and scientific synthesis platform bridging the gap between fragmented multilateral statistics, deep ancestral phylogenetic lineages, historical trade extractions, and contemporary geopolitical transformations across all 54 sovereign African nations.
                  </p>

                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">1.2 Dual Licensing &amp; Creative Assets Authorship</h3>
                  <p>
                    The Africa Data Atlas applies explicit dual licensing across its repository root (<code className="bg-stone-200 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">LICENSE-CODE</code> and <code className="bg-stone-200 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">LICENSE-ASSETS</code>):
                  </p>

                  <div className="my-4 p-5 rounded-2xl bg-amber-500/[0.06] dark:bg-amber-500/[0.1] border-l-4 border-amber-600 dark:border-amber-500 text-xs sm:text-sm font-sans space-y-2">
                    <strong className="block text-amber-900 dark:text-amber-300 font-bold">AUTHORSHIP &amp; DUAL-LICENSING DECLARATION</strong>
                    <p className="text-stone-700 dark:text-stone-300">
                      <strong>ZéLuis F. Correia is the author of all SVG maps and the Ethnic Tree Visualization and SVG. Unless stated otherwise, all graphics and visualizations have the same author.</strong>
                    </p>
                    <p className="text-stone-600 dark:text-stone-400 text-xs leading-relaxed">
                      The $5796 \times 5867$ High-Precision Vector Continental Map (<code className="bg-stone-200 dark:bg-stone-800 px-1 py-0.5 rounded">africa-final.svg</code> / <code className="bg-stone-200 dark:bg-stone-800 px-1 py-0.5 rounded">AfricaMapFinalLayer.tsx</code>), the 1,017 Admin-1 provincial subdivision boundaries, the Geodesic SIDS Coordinate Callout Arrays, and the Ethnic Tree Visualization and SVG (<code className="bg-stone-200 dark:bg-stone-800 px-1 py-0.5 rounded">authenticEthnicTreeSvg.ts</code>) are licensed under <strong>Creative Commons Attribution 4.0 International (CC BY 4.0)</strong> (<code className="bg-stone-200 dark:bg-stone-800 px-1 py-0.5 rounded">LICENSE-ASSETS</code>). Application source code is licensed under the <strong>MIT License</strong> (<code className="bg-stone-200 dark:bg-stone-800 px-1 py-0.5 rounded">LICENSE-CODE</code>).
                    </p>
                  </div>

                  <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">License Terms &amp; Attribution:</h4>
                  <ul className="list-disc pl-5 space-y-2">
                    <li><strong>Creative Assets (<code className="font-mono text-xs">LICENSE-ASSETS</code> — CC BY 4.0)</strong>: You are free to share and adapt the SVG maps, Ethnic Tree Visualization and SVG, and graphics for any purpose, provided you give appropriate credit to <strong>ZéLuis F. Correia</strong>, link to the CC BY 4.0 license, and indicate if changes were made.</li>
                    <li><strong>Required Attribution</strong>: <br/>
                    <em className="text-amber-800 dark:text-amber-300 font-medium">"Cartographic visualization by ZéLuis F. Correia (Afriata: Africa Data Atlas, CC BY 4.0, https://doi.org/10.6084/m9.figshare.34065711)."</em></li>
                    <li><strong>Source Code (<code className="font-mono text-xs">LICENSE-CODE</code> — MIT License)</strong>: The software codebase is released under the standard MIT License (`Copyright (c) 2026 ZéLuis F. Correia`).</li>
                  </ul>
                </div>
              </section>
            )}

            {/* SECTION II */}
            {(activeSection === 'all' || activeSection === 'design-system') && (
              <section className="density-card space-y-6 bg-white dark:bg-stone-900/70 p-6 sm:p-8 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xs">
                <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                  <span className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold block mb-1">Section II</span>
                  <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 font-serif">
                    Visual Constitution & Japandi-Sahel Design System
                  </h2>
                </div>

                <div className="editorial-reading-lane !mx-0 density-prose space-y-4 font-sans text-stone-700 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">2.1 Aesthetic Philosophy</h3>
                  <p>
                    The visual architecture of Afriata departs from generic tech-startup conventions (&quot;AI slop&quot;, neon purple gradients, floating glassmorphism). Instead, it adopts a <strong>Japandi-Sahel Synthesis</strong>—blending Japanese minimalism (<i>wabi-sabi</i>, optical breathing room, respect for negative space) with Scandinavian functionalism (<i>lagom</i>, ergonomic typography) and warm, dignified African earthen pigmentations.
                  </p>

                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">2.2 Color Constellation & Curated Palettes</h3>
                  <p><strong>Canvas Foundations:</strong></p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li><strong>Light Canvas (Primary Default)</strong>: <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">#FBFBF9</code> over <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">#F6F4EE</code> warm parchment base</li>
                    <li><strong>Dark Slate Canvas</strong>: <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">#0F1218</code> (Deep slate canvas; avoids harsh #000000)</li>
                    <li><strong>Card &amp; Surface Background (Light)</strong>: <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">#FFFFFF</code> with hairline border <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">#C8C2B3</code></li>
                    <li><strong>Card &amp; Surface Background (Dark)</strong>: <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">#181D26</code> with hairline border <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">#3D475C</code></li>
                  </ul>

                  <p className="pt-2"><strong>United Nations M49 Geoscheme Cartographic Scale:</strong></p>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-2">
                    {Object.values(UN_M49_REGIONAL_PALETTES).map(palette => (
                      <div key={palette.id} className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-stone-900 dark:text-stone-100">{palette.shortName}</span>
                          <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 14 14" aria-hidden="true">
                            <circle cx="7" cy="7" r="6" fill={palette.unBaseColor} stroke="#d6d3d1" strokeWidth="1" />
                          </svg>
                        </div>
                        <div className="text-3xs font-mono text-stone-500">
                          <div>M49: {palette.m49Code}</div>
                          <div>{palette.unBaseColor}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-4">2.3 Typographic Hierarchy &amp; Density Switching</h3>
                  <p>
                    The platform employs a multi-script typographic pairing (Plus Jakarta Sans, Noto Serif Display, Noto Serif, JetBrains Mono) with Noto Sans Arabic and Noto Sans Ethiopic extensions. Furthermore, users can toggle between Standard, Analytical, and Editorial density modes instantly.
                  </p>
                </div>
              </section>
            )}

            {/* SECTION III */}
            {(activeSection === 'all' || activeSection === 'cartography') && (
              <section className="density-card space-y-6 bg-white dark:bg-stone-900/70 p-6 sm:p-8 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xs">
                <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                  <span className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold block mb-1">Section III</span>
                  <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 font-serif">
                    Cartographic Engines & Geodetic Specifications
                  </h2>
                </div>

                <div className="editorial-reading-lane !mx-0 density-prose space-y-4 font-sans text-stone-700 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">3.1 The $5796 \times 5867$ High-Precision Vector Engine</h3>
                  <ul className="list-disc pl-5 space-y-2">
                    <li><strong>Source Baseline</strong>: <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">africa-final.svg</code> streaming into <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">AfricaMapFinalLayer.tsx</code>.</li>
                    <li><strong>Coordinate Space</strong>: Exact Cartesian bounding box of <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">0 0 5796 5867</code>.</li>
                    <li><strong>Sub-National Granularity</strong>: 1,017 Admin-1 provincial, state, and regional internal boundary paths.</li>
                    <li><strong>Hairline Precision Standards</strong>: Coastlines and national boundaries (<code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">2.8px</code> - <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">4.5px</code>), Admin-1 subdivisions (<code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">0.4px</code> - <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">1.2px</code>).</li>
                  </ul>

                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">3.2 Gesture & Scroll-Isolation Protocol</h3>
                  <p>
                    Replaces passive defaults with strict native <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">{`{ passive: false }`}</code> listeners on <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">containerRef</code>, intercepting <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">e.preventDefault()</code>. Pinch-to-zoom and touch-action isolation prevent page bounces.
                  </p>
                </div>
              </section>
            )}

            {/* SECTION IV */}
            {(activeSection === 'all' || activeSection === 'assets') && (
              <section className="density-card space-y-6 bg-white dark:bg-stone-900/70 p-6 sm:p-8 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xs">
                <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                  <span className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold block mb-1">Section IV</span>
                  <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 font-serif">
                    Asset Inventory & Institutional Emblem Catalog
                  </h2>
                </div>

                <div className="editorial-reading-lane !mx-0 density-prose space-y-4 font-sans text-stone-700 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">4.1 Scalable Pure SVG Institutional Emblems</h3>
                  <p>
                    All multilateral emblems are embedded as mathematical inline vector components requiring zero HTTP requests with infinite retina sharpness:
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-xs font-mono">
                    <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">1. World Bank Group</div>
                    <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">2. United Nations</div>
                    <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">3. UNESCO</div>
                    <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">4. IMF</div>
                    <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">5. African Union</div>
                    <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">6. AfDB</div>
                    <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">7. AfCFTA Secretariat</div>
                    <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">8. WHO</div>
                  </div>

                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-4">4.2 Archival Iconography & Castas Series (1,252 Visual Plates)</h3>
                  <p>
                    Includes 1,220 Middle Passage naval architectural illustrations and 32 colonial Castas paintings cataloging 18th-century racial classifications in the Hispanic Atlantic.
                  </p>
                </div>
              </section>
            )}

            {/* SECTION V */}
            {(activeSection === 'all' || activeSection === 'multilateral-apis') && (
              <section className="density-card space-y-6 bg-white dark:bg-stone-900/70 p-6 sm:p-8 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xs">
                <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                  <span className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold block mb-1">Section V</span>
                  <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 font-serif">
                    Multilateral Data Architecture & API Repository
                  </h2>
                </div>

                <div className="editorial-reading-lane !mx-0 density-prose space-y-4 font-sans text-stone-700 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">5.1 The 17 Multilateral &amp; Specialized Connectors</h3>
                  <p>The platform harmonizes curated snapshot datasets with on-demand API handshake checks across 17 international institutions and knowledge platforms (<code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded font-mono text-xs">externalApisIngestion.json</code>):</p>
                  <ol className="list-decimal pl-5 space-y-1.5 text-xs sm:text-sm">
                    <li><strong>Freedom House (FH_FIW)</strong>: Political rights (0–40) and civil liberties (0–60).</li>
                    <li><strong>World Bank WGI</strong>: Rule of Law, Control of Corruption, and Governance dimensions.</li>
                    <li><strong>Africa Integrity Indicators (AII)</strong>: Judicial autonomy and public budget transparency.</li>
                    <li><strong>World Bank Gender Statistics</strong>: WBL equality index, female labor participation, parliamentary seats.</li>
                    <li><strong>WBG Corporate Scorecard</strong>: Climate-resilient services, private capital mobilized, jobs supported.</li>
                    <li><strong>Gender &amp; Social Accountability (GSAP)</strong>: Citizen engagement and grievance redress.</li>
                    <li><strong>Social Protection &amp; Labor (SPID)</strong>: Safety net coverage and cash transfers.</li>
                    <li><strong>WHO Global Health Observatory (GHO)</strong>: UHC index, physician/nursing density, NCD &amp; malaria rates.</li>
                    <li><strong>UNESCO Institute for Statistics (UNESCO)</strong>: Learning poverty, out-of-school rates, STEM graduates.</li>
                    <li><strong>Poverty &amp; Inequality Platform (PIP)</strong>: $2.15 / $3.65 / $6.85 PPP poverty and Palma ratio.</li>
                    <li><strong>Atlas of Social Protection (ASPIRE)</strong>: Transfer adequacy, Q1 targeting, social insurance.</li>
                    <li><strong>International Debt Statistics (IDS)</strong>: External PPG debt stocks and debt service-to-exports.</li>
                    <li><strong>UN Comtrade Database</strong>: Intra-African AfCFTA trade flows and diversification.</li>
                    <li><strong>IMF World Economic Outlook (WEO)</strong>: Real GDP growth forecasts, gross debt, CPI inflation.</li>
                    <li><strong>Country Policy &amp; Institutional Assessment (WB CPIA)</strong>: IDA policy cluster ratings (1–6).</li>
                    <li><strong>World Bank Climate CCKP</strong>: CMIP6 warming anomalies, precipitation variability, ND-GAIN index.</li>
                    <li><strong>Africa Knowledge Platform (EC JRC AKP)</strong>: 241-dataset spatial and continental registry.</li>
                  </ol>
                </div>
              </section>
            )}

            {/* SECTION VI */}
            {(activeSection === 'all' || activeSection === 'ethics-governance') && (
              <section className="density-card space-y-6 bg-white dark:bg-stone-900/70 p-6 sm:p-8 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xs">
                <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                  <span className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold block mb-1">Section VI</span>
                  <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 font-serif">
                    Zero-Surveillance Privacy & Fair Scholarly Charter
                  </h2>
                </div>

                <div className="editorial-reading-lane !mx-0 density-prose space-y-4 font-sans text-stone-700 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">6.1 Privacy & Sovereign Data Governance</h3>
                  <p>
                    100% free of advertising cookies, Google Analytics, or third-party tracking pixels. Fully compliant with GDPR and the African Union Malabo Convention.
                  </p>

                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-4">6.2 Standardized Academic Citations</h3>
                  
                  {/* APA Citation box */}
                  <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-stone-700 dark:text-stone-300">APA 7th Edition Citation</span>
                      <button
                        onClick={() => handleCopy('Correia, Z. F. (2026). Africa Data Atlas & Cartographic Observatory: An interactive atlas of geography, indicators and historical trade flows. Afriata. https://doi.org/10.6084/m9.figshare.34065711', 'apa-cite')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-200 dark:bg-stone-800 hover:bg-stone-300 text-2xs font-medium transition-colors cursor-pointer"
                      >
                        {copiedKey === 'apa-cite' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'apa-cite' ? 'Copied' : 'Copy APA'}</span>
                      </button>
                    </div>
                    <p className="text-xs font-serif text-stone-600 dark:text-stone-400 italic">
                      Correia, Z. F. (2026). Africa Data Atlas &amp; Cartographic Observatory: An interactive atlas of geography, indicators and historical trade flows. Afriata. https://doi.org/10.6084/m9.figshare.34065711
                    </p>
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* Modal Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3.5 sm:py-4 safe-pb bg-white dark:bg-stone-900 border-t border-stone-200 dark:border-stone-800 shrink-0">
            <span className="text-2xs sm:text-xs text-stone-500 font-mono">
              Africa Data Atlas · Portable Monograph Specification v2.4
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 hover:bg-stone-800 text-white dark:text-stone-900 text-xs font-bold transition-colors cursor-pointer"
            >
              Close Monograph
            </button>
          </div>
    </AtlasDialog>
  );
};

export default UniversalMonographModal;
