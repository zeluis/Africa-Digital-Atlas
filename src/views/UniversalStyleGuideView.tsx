import React, { useState } from 'react';
import '../styles/lazyViews.css';
import { m } from 'motion/react';
import { SPRING_TACTILE, AnimatedTabPanel, usePrefersReducedMotion } from '../utils/motion';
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
  Compass, 
  Maximize2,
  Lock,
  Award
} from 'lucide-react';
import { CanonicalNavTab } from '../components/NavigationDrawer';
import { OrganizationLogo } from '../components/OrganizationLogo';
import { UN_GEOSCHEME_TONAL_PALETTES as UN_M49_REGIONAL_PALETTES } from '../data/unGeoschemeColors';
import { SAFE_EXTERNAL_LINK_PROPS } from '../data/externalLinksRegistry';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { resolveDocsPath } from '../utils/assetPath';
import { AtlasTabList } from '../components/common/AtlasTabList';
import { useDensity } from '../contexts/DensityContext';
import { useOptionalTranslation } from '../i18n/LanguageContext';
import '../components/reports/editorialReport.css';

interface UniversalStyleGuideViewProps {
  onNavigateTab: (tab: CanonicalNavTab) => void;
  onOpenMonographModal?: () => void;
}

type GuideTab = 'identity' | 'design-system' | 'cartography' | 'assets' | 'multilateral-apis' | 'ethics-governance';
type PrimarySection = 'identity' | 'design-system' | 'cartography-assets' | 'multilateral-apis' | 'ethics-governance';

const GUIDE_TAB_TO_SECTION: Record<GuideTab, PrimarySection> = {
  identity: 'identity',
  'design-system': 'design-system',
  cartography: 'cartography-assets',
  assets: 'cartography-assets',
  'multilateral-apis': 'multilateral-apis',
  'ethics-governance': 'ethics-governance',
};

const ACCENT_SWATCH_CLASSES: Record<string, string> = {
  eastern: 'bg-[#FFA500] text-zinc-950',
  middle: 'bg-[#FF55FE] text-zinc-950',
  northern: 'bg-[#4B5EFC] text-white',
  southern: 'bg-[#FF4D4D] text-zinc-950',
  western: 'bg-[#22C55E] text-zinc-950',
  'pan-african': 'bg-[#00C853] text-zinc-950',
};

export const UniversalStyleGuideView: React.FC<UniversalStyleGuideViewProps> = ({ onNavigateTab, onOpenMonographModal }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { density } = useDensity();
  const [activeTab, setActiveTab] = useState<GuideTab>('identity');
  const [lastCartographyTab, setLastCartographyTab] = useState<'cartography' | 'assets'>('cartography');
  const { copiedKey, liveAnnouncement, copyToClipboard } = useCopyToClipboard();
  const i18n = useOptionalTranslation();
  const tOr = (key: string, fallback: string) => {
    if (!i18n || i18n.language === 'en') return fallback;
    const translated = i18n.t(key);
    return translated === key ? fallback : translated;
  };

  const handleCopy = (text: string, key: string) => {
    void copyToClipboard(text, key, 'Copied token value to clipboard');
  };

  const activeSection = GUIDE_TAB_TO_SECTION[activeTab];

  const selectSection = (section: PrimarySection) => {
    if (section === 'cartography-assets') {
      setActiveTab(lastCartographyTab);
    } else {
      setActiveTab(section);
    }
  };

  const selectCartographySubTab = (sub: 'cartography' | 'assets') => {
    setLastCartographyTab(sub);
    setActiveTab(sub);
  };

  const primarySections: { id: PrimarySection; label: string; icon: React.ReactNode }[] = [
    { id: 'identity', label: tOr('style_guide.tab.identity', '1. Identity & Charter'), icon: <Award className="w-4 h-4" /> },
    { id: 'design-system', label: tOr('style_guide.tab.design_system', '2. Design System'), icon: <Palette className="w-4 h-4" /> },
    { id: 'cartography-assets', label: tOr('style_guide.tab.cartography_assets', '3. Cartography & Seals'), icon: <MapIcon className="w-4 h-4" /> },
    { id: 'multilateral-apis', label: tOr('style_guide.tab.multilateral_apis', '4. 17 Multilateral APIs'), icon: <Database className="w-4 h-4" /> },
    { id: 'ethics-governance', label: tOr('style_guide.tab.ethics_governance', '5. Governance & Citations'), icon: <ShieldCheck className="w-4 h-4" /> }
  ];

  return (
    <section aria-label={tOr('style_guide.aria_label', 'Universal Style Guide and Living Systems Matrix')} className="density-section w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8" data-density={density}>
      {/* Editorial Header Masthead */}
      <header className="density-card rounded-3xl p-6 sm:p-10 border border-stone-200/90 dark:border-stone-800/90 bg-gradient-to-br from-parchment via-white to-ink-warm-light dark:from-stone-950 dark:via-stone-900 dark:to-[#1A1816] shadow-sm relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-mono font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              {tOr('style_guide.eyebrow', 'Afriata Architectural Monograph · Living Design Constitution')}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-stone-900 dark:text-stone-100 font-serif text-balance">
              {tOr('style_guide.title', 'Universal Style Guide & Living Systems Matrix')}
            </h1>
            <p className="editorial-reading-lane !mx-0 density-prose text-stone-600 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
              A curated architectural manual unifying cartographic coordinate standards, the Japandi-Sahel visual design system, the 17 multilateral &amp; specialized API ingestion pipeline, and scholarly attribution frameworks curated by <strong className="text-stone-900 dark:text-stone-100 font-semibold">ZéLuis F. Correia</strong>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
            {onOpenMonographModal && (
              <button
                type="button"
                onClick={onOpenMonographModal}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition-all shadow-sm cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
              >
                <BookOpen className="w-4 h-4" />
                <span>{tOr('style_guide.open_monograph', 'Open Interactive Monograph')}</span>
                <Maximize2 className="w-3.5 h-3.5 opacity-80" />
              </button>
            )}
            <a
              href={resolveDocsPath('UNIVERSAL_STYLE_GUIDE.html')}
              {...SAFE_EXTERNAL_LINK_PROPS}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-900 dark:bg-stone-100 hover:bg-stone-800 dark:hover:bg-white text-white dark:text-stone-900 text-xs font-bold transition-all shadow-sm cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
            >
              <FileText className="w-4 h-4" />
              <span>{tOr('style_guide.read_markdown', 'Read Markdown Monograph')}</span>
              <ExternalLink className="w-3 h-3 opacity-60" />
            </a>
          </div>
        </div>
      </header>

      {/* Consolidated 5-Section WAI-ARIA Navigation Bar */}
      <div className="space-y-3">
        <AtlasTabList
          ariaLabel={tOr('style_guide.chapters_aria', 'Universal style guide chapters')}
          value={activeSection}
          onChange={selectSection}
          className="p-1.5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shadow-sm flex flex-nowrap lg:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar"
          items={primarySections.map(sec => ({
            id: sec.id,
            tabId: `style-guide-tab-${sec.id}`,
            controlsId: `style-guide-panel-${sec.id}`,
            icon: sec.icon,
            label: sec.label,
          }))}
          getTabClassName={(_item, isActive) =>
            `relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              isActive
                ? 'text-white font-bold'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`
          }
          renderActiveIndicator={() => (
            <m.div
              layoutId="styleGuidePrimaryTab"
              className="absolute inset-0 rounded-xl bg-amber-700 shadow-sm"
              transition={prefersReducedMotion ? { duration: 0 } : SPRING_TACTILE}
            />
          )}
          renderItem={({ item, activeIndicator }) => (
            <>
              {activeIndicator}
              <span className="relative z-10">{item.icon}</span>
              <span className="relative z-10">{item.label}</span>
            </>
          )}
        />

        {/* Contextual In-Panel Sub-Switcher for Cartography & Vector Seals */}
        {activeSection === 'cartography-assets' && (
          <AtlasTabList
            ariaLabel={tOr('style_guide.registries_aria', 'Cartography and visual asset registries')}
            value={activeTab === 'assets' ? 'assets' : 'cartography'}
            onChange={selectCartographySubTab}
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800"
            items={[
              { id: 'cartography' as const, tabId: 'style-guide-subtab-cartography', controlsId: 'style-guide-subpanel-cartography', label: tOr('style_guide.subtab.cartography', 'Cartography & Geodesy'), icon: <MapIcon className="w-3.5 h-3.5" /> },
              { id: 'assets' as const, tabId: 'style-guide-subtab-assets', controlsId: 'style-guide-subpanel-assets', label: tOr('style_guide.subtab.assets', 'Vector Seals & Archives'), icon: <Layers className="w-3.5 h-3.5" /> },
            ]}
            getTabClassName={(_item, isSelected) =>
              `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                isSelected
                  ? 'bg-white dark:bg-stone-800 text-amber-700 dark:text-amber-300 shadow-2xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
              }`
            }
          />
        )}
      </div>

      {/* Main Content Showcase Panel */}
      <div
        id={`style-guide-panel-${activeSection}`}
        role="tabpanel"
        aria-labelledby={`style-guide-tab-${activeSection}`}
      >
      <AnimatedTabPanel tabKey={activeTab} className="space-y-8">
        {/* TAB 1: IDENTITY & LEGAL CHARTER */}
        {activeTab === 'identity' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Mission Statement */}
              <div className="density-card p-6 rounded-3xl bg-white dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400">
                    <Compass className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">{tOr('style_guide.mandate_title', 'Institutional Mandate')}</h2>
                    <p className="text-xs text-stone-500 dark:text-stone-400">{tOr('style_guide.mandate_sub', 'Pan-African Sovereign Data Good')}</p>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                  The Africa Data Atlas exists to dismantle pan-African data asymmetries. By harmonizing 17 multilateral reporting bodies into an open, offline-resilient Progressive Web Application, Afriata provides planning ministries, university lecture halls, and global scholars with an unassailable evidentiary baseline.
                </p>
                <div className="p-3 rounded-2xl bg-[#FBFBF9] dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 text-2xs text-stone-600 dark:text-stone-400">
                  <strong className="text-stone-900 dark:text-stone-200">Editorial Voice:</strong> Rigorous, measured, and dignified. We reject techno-solutionist buzzwords in favor of empirical historiography and econometric precision.
                </div>
              </div>

              {/* Legal Copyright Declaration */}
              <div className="density-card p-6 rounded-3xl bg-white dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">{tOr('style_guide.licensing_title', 'Dual Licensing: CC BY 4.0 & MIT')}</h2>
                      <p className="text-xs text-stone-500 dark:text-stone-400 font-mono">LICENSE-ASSETS (CC BY 4.0) · LICENSE-CODE (MIT)</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs font-mono text-stone-700 dark:text-stone-300 space-y-2">
                  <p className="font-bold text-emerald-800 dark:text-emerald-300">
                    ZéLuis F. Correia is the author of all SVG maps and the Ethnic Tree Visualization and SVG. Unless stated otherwise, all graphics and visualizations have the same author.
                  </p>
                  <p className="text-2xs text-stone-500 dark:text-stone-400 leading-relaxed font-sans">
                    Creative assets (SVG maps, Admin-1 boundary topologies, Ethnic Tree Visualization &amp; SVG, and visualizations) are licensed under <strong>CC BY 4.0</strong> (<code>LICENSE-ASSETS</code>). Source code is licensed under the <strong>MIT License</strong> (<code>LICENSE-CODE</code>).
                  </p>
                </div>
                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="text-stone-600 dark:text-stone-400">{tOr('style_guide.required_attribution', 'Required Attribution Form:')}</span>
                  <button
                    onClick={() => handleCopy('Cartographic visualization by ZéLuis F. Correia (Afriata: Africa Data Atlas, CC BY 4.0, https://doi.org/10.6084/m9.figshare.34065711).', 'legal-cite')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 text-stone-700 dark:text-stone-300 text-2xs font-medium transition-colors cursor-pointer"
                  >
                    {copiedKey === 'legal-cite' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'legal-cite' ? tOr('slave_trade.qb_copied', 'Copied') : tOr('style_guide.copy_attribution', 'Copy Attribution')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: JAPANDI DESIGN SYSTEM */}
        {activeTab === 'design-system' && (
          <div className="space-y-6">
            <div className="density-card p-6 rounded-3xl bg-white dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 space-y-4">
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <Palette className="w-4 h-4 text-amber-500" />
                <span>{tOr('style_guide.palette_title', 'UN M49 Macro-Geoscheme Curated Regional Palette')}</span>
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                To preserve geopolitical neutrality and eliminate projection bias, the five UN M49 macro-regions are strictly mapped to distinct, calm regional hues:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {Object.entries(UN_M49_REGIONAL_PALETTES).map(([region, palette]) => (
                  <div key={region} className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 space-y-2.5 bg-stone-50/50 dark:bg-stone-950/50">
                    <div className={`w-full h-12 rounded-xl shadow-inner flex items-center justify-center ${ACCENT_SWATCH_CLASSES[palette.cssVarKey] || 'bg-emerald-600 text-white'}`}>
                      <span className="text-2xs font-mono font-bold">Accent {palette.warmAccent}</span>
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate">{region}</h3>
                      <p className="text-3xs text-stone-500 font-mono truncate">M49 {palette.m49Code} · UN Base {palette.unBaseColor}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Typography & Density Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="density-card p-6 rounded-3xl bg-white dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 space-y-4">
                <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">{tOr('style_guide.type_title', 'Typographic Polyphony (Self-Hosted Variable WOFF2)')}</h2>
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">
                    <span className="text-3xs font-mono uppercase text-stone-400 block mb-1">{tOr('style_guide.type_display', 'Display & Headings')}</span>
                    <p className="text-base font-extrabold tracking-tight text-stone-900 dark:text-stone-100 font-serif">
                      Noto Serif Display Variable &amp; Plus Jakarta Sans Variable
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">
                    <span className="text-3xs font-mono uppercase text-stone-400 block mb-1">Body, Latin-Ext (Yorùbá/Igbo) &amp; Deferred Script Faces</span>
                    <p className="text-xs font-normal text-stone-700 dark:text-stone-300 leading-relaxed">
                      Plus Jakarta Sans Variable &amp; Noto Serif Variable (U+1EA0–1EF9 underdots built in) · Noto Sans Arabic &amp; Noto Sans Ethiopic cached on demand.
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">
                    <span className="text-3xs font-mono uppercase text-stone-400 block mb-1">{tOr('style_guide.type_mono', 'Econometric Series & Coordinates')}</span>
                    <p className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      JetBrains Mono • 5796 x 5867 px • $6,842 GDP
                    </p>
                  </div>
                </div>
              </div>

              <div className="density-card p-6 rounded-3xl bg-white dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 space-y-4">
                <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">{tOr('style_guide.density_title', 'Information Density Tokens')} (<span className="font-mono text-amber-700 dark:text-amber-300">{density}</span> {tOr('style_guide.density_active', 'active')})</h2>
                <div className="space-y-2.5 text-xs text-stone-600 dark:text-stone-300">
                  <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">
                    <div>
                      <strong className="block text-stone-900 dark:text-stone-100">{tOr('style_guide.density_analytical', 'Analytical (Compact Density)')}</strong>
                      <span className="text-2xs text-stone-500">0.76rem cells · 0.4×0.7rem rows · 72ch / 1.58 lane for multi-column workstation audits.</span>
                    </div>
                    <span className="font-mono text-2xs text-stone-500 dark:text-stone-400 shrink-0">{tOr('style_guide.density_workstation', 'Workstation')}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">
                    <div>
                      <strong className="block text-stone-900 dark:text-stone-100">{tOr('style_guide.density_standard', 'Standard Density (Default)')}</strong>
                      <span className="text-2xs text-stone-500">1.5rem section gaps · 0.75×1rem rows · 0.9375rem / 1.7 balanced reading flow.</span>
                    </div>
                    <span className="font-mono text-2xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">{tOr('style_guide.density_default', 'Default')}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">
                    <div>
                      <strong className="block text-stone-900 dark:text-stone-100">{tOr('style_guide.density_editorial', 'Editorial (Spacious Density)')}</strong>
                      <span className="text-2xs text-stone-500">2.25rem section gaps · 0.9×1.25rem rows · 1.0625rem Noto Serif in 62ch / 1.92 lane.</span>
                    </div>
                    <span className="font-mono text-2xs text-stone-500 dark:text-stone-400 shrink-0">{tOr('style_guide.density_scholarly', 'Scholarly')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CARTOGRAPHY & GEODESY */}
        {activeTab === 'cartography' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="density-card p-6 rounded-3xl bg-white dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 space-y-3">
                <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">{tOr('style_guide.cart_spec_label', 'ENGINE SPECIFICATION')}</span>
                <h2 className="text-xl font-extrabold text-stone-900 dark:text-stone-100">{tOr('style_guide.cart_grid_title', '5796 × 5867 Grid')}</h2>
                <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                  Cartesian bounding box calibrated directly from `public/africa-final.svg` preserving true spatial integrity and sub-pixel coastline curvatures across the Atlantic and Indian Oceans.
                </p>
              </div>

              <div className="density-card p-6 rounded-3xl bg-white dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 space-y-3">
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">{tOr('style_guide.cart_topo_label', 'SUB-NATIONAL TOPOLOGY')}</span>
                <h2 className="text-xl font-extrabold text-stone-900 dark:text-stone-100">{tOr('style_guide.cart_borders_title', '1,017 Admin-1 Borders')}</h2>
                <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                  Provincial, state, and county boundary paths dynamically rendered with hairline non-scaling strokes (0.4px to 1.2px) supporting sub-national data inspection.
                </p>
              </div>

              <div className="density-card p-6 rounded-3xl bg-white dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 space-y-3">
                <span className="text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400">{tOr('style_guide.cart_gesture_label', 'SCRUTINY ENGINE')}</span>
                <h2 className="text-xl font-extrabold text-stone-900 dark:text-stone-100">{tOr('style_guide.cart_gesture_title', 'Gesture Isolation')}</h2>
                <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                  Non-passive wheel interceptor (`passive: false`) and two-finger mobile Euclidean touch distance calculations eliminate page bouncing during deep plate inspection.
                </p>
              </div>
            </div>

            <div className="density-card p-6 rounded-3xl bg-white dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">{tOr('style_guide.cart_nav_title', 'Direct Navigation & Visualizers')}</h2>
                  <p className="text-xs text-stone-500">Explore live cartographic engines implemented across the platform</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  onClick={() => onNavigateTab('map')}
                  className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 hover:border-amber-500 text-left transition-all cursor-pointer group"
                >
                  <MapIcon className="w-5 h-5 text-amber-500 mb-2 group-hover:scale-110 transition-transform" />
                  <strong className="block text-xs font-bold text-stone-900 dark:text-stone-100">{tOr('style_guide.cart_map_card', 'Continental Vector Map')}</strong>
                  <span className="text-2xs text-stone-500">Authentic SVG with 1,017 Admin-1 boundaries</span>
                </button>

                <button
                  onClick={() => onNavigateTab('archival-cartography')}
                  className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 hover:border-cyan-500 text-left transition-all cursor-pointer group"
                >
                  <Compass className="w-5 h-5 text-cyan-500 mb-2 group-hover:scale-110 transition-transform" />
                  <strong className="block text-xs font-bold text-stone-900 dark:text-stone-100">{tOr('style_guide.cart_curtain_card', 'Curtain & Ocean Winds')}</strong>
                  <span className="text-2xs text-stone-500">Antique plate slider & 8 ocean currents</span>
                </button>

                <button
                  onClick={() => onNavigateTab('ethnic-tree')}
                  className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 hover:border-emerald-500 text-left transition-all cursor-pointer group"
                >
                  <Sparkles className="w-5 h-5 text-emerald-500 mb-2 group-hover:scale-110 transition-transform" />
                  <strong className="block text-xs font-bold text-stone-900 dark:text-stone-100">{tOr('style_guide.cart_tree_card', 'Ethnic Tree of Life')}</strong>
                  <span className="text-2xs text-stone-500">Phylogenetic deep-time lineages vector canvas</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: ASSETS & SEALS REGISTRY */}
        {activeTab === 'assets' && (
          <div className="space-y-6">
            <div className="density-card p-6 rounded-3xl bg-white dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 space-y-4">
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                {tOr('style_guide.assets_emblems_title', 'Mathematical Pure Vector Emblems Catalog')}
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                All institutional marks are pure inline SVG elements rendered locally with zero network latency:
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {[
                  { code: 'WB', name: 'World Bank Group' },
                  { code: 'UN', name: 'United Nations' },
                  { code: 'UNESCO', name: 'UNESCO' },
                  { code: 'IMF', name: 'IMF' },
                  { code: 'AU', name: 'African Union' },
                  { code: 'AfDB', name: 'African Dev. Bank' },
                  { code: 'WHO', name: 'World Health Org' },
                  { code: 'FAO', name: 'FAO' },
                  { code: 'ECOWAS', name: 'ECOWAS' },
                  { code: 'EAC', name: 'East African Comm.' },
                  { code: 'SADC', name: 'SADC' },
                  { code: 'COMESA', name: 'COMESA' }
                ].map(item => (
                  <div key={item.code} className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 flex flex-col items-center text-center space-y-2">
                    <OrganizationLogo org={item.code} size={36} />
                    <span className="text-xs font-bold text-stone-800 dark:text-stone-200">{item.code}</span>
                    <span className="text-3xs text-stone-500 truncate w-full">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="density-card p-6 rounded-3xl bg-white dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 space-y-3">
              <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100">{tOr('style_guide.assets_collections_title', 'Archival Visual Collections')}</h2>
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                The platform indexes <strong className="text-stone-900 dark:text-stone-100">1,252 high-resolution historical plates</strong>, including 1,220 documented visual records from the Middle Passage and 32 colonial <em>Pintura de Castas</em> series preserved at the <em>Museo Nacional del Virreinato</em>.
              </p>
              <button
                onClick={() => onNavigateTab('iconography')}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>{tOr('style_guide.assets_launch_loupe', 'Launch Archival Loupe Studio')}</span>
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* TAB 5: MULTILATERAL APIS */}
        {activeTab === 'multilateral-apis' && (
          <div className="space-y-6">
            <div className="density-card p-6 rounded-3xl bg-white dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">17 Harmonized Multilateral Data Connectors (Representative Sample)</h2>
                  <p className="text-xs text-stone-500">Live API ingestion, fallback caches, and deterministic SHA-256 checksum verification</p>
                </div>
                <button
                  onClick={() => onNavigateTab('provenance')}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {tOr('style_guide.apis_open_console', 'Open Integrity Console')}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                {[
                  { name: 'World Bank WDI', category: 'Macro & Debt', records: '48 Indicators' },
                  { name: 'IMF WEO', category: 'Fiscal Outlook', records: '14 Series' },
                  { name: 'UN Comtrade', category: 'Bilateral Trade', records: '54 Trade Flows' },
                  { name: 'WHO Global Observatory', category: 'Health & Vital', records: '12 Metrics' },
                  { name: 'UNESCO UIS', category: 'Education Equity', records: '9 Metrics' },
                  { name: 'Freedom House FIW', category: 'Civil Liberties', records: 'Global Status' },
                  { name: 'World Bank WGI', category: 'Governance Index', records: '6 Dimensions' },
                  { name: 'Mo Ibrahim IIAG', category: 'Security & Rule', records: 'Continental Index' }
                ].map((item, idx) => (
                  <div key={idx} className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 space-y-1">
                    <strong className="block text-stone-900 dark:text-stone-100 text-xs">{item.name}</strong>
                    <div className="flex justify-between text-2xs text-stone-500">
                      <span>{item.category}</span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{item.records}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: GOVERNANCE & CITATIONS */}
        {activeTab === 'ethics-governance' && (
          <div className="space-y-6">
            <div className="density-card p-6 rounded-3xl bg-white dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 space-y-4">
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
                <span>{tOr('style_guide.gov_title', 'Zero-Surveillance Standard & Academic Independence')}</span>
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                Afriata adheres strictly to the EU General Data Protection Regulation (GDPR) and the African Union Malabo Convention on Personal Data Protection. We operate zero commercial advertising cookies, zero third-party tracking scripts, and zero speech-recording storage.
              </p>

              <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-stone-700 dark:text-stone-300">{tOr('style_guide.gov_apa_label', 'APA 7th Edition Citation')}</span>
                  <button
                    onClick={() => handleCopy('Correia, Z. F. (2026). Africa Data Atlas & Cartographic Observatory: An interactive atlas of geography, indicators and historical trade flows. Afriata. https://doi.org/10.6084/m9.figshare.34065711', 'apa-cite')}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-stone-200 dark:bg-stone-800 hover:bg-stone-300 text-3xs font-medium transition-colors cursor-pointer"
                  >
                    {copiedKey === 'apa-cite' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'apa-cite' ? tOr('slave_trade.qb_copied', 'Copied') : tOr('style_guide.gov_copy_apa', 'Copy APA')}</span>
                  </button>
                </div>
                <p className="text-xs font-serif text-stone-600 dark:text-stone-400 italic">
                  Correia, Z. F. (2026). Africa Data Atlas &amp; Cartographic Observatory: An interactive atlas of geography, indicators and historical trade flows. Afriata. https://doi.org/10.6084/m9.figshare.34065711
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-stone-700 dark:text-stone-300">{tOr('style_guide.gov_bibtex_label', 'BibTeX Citation Entry')}</span>
                  <button
                    onClick={() => handleCopy(`@software{correia_africa_atlas_2026,
  author = {Correia, Z{\\'e}Luis F.},
  title = {Africa Data Atlas \\& Cartographic Observatory: An interactive atlas of geography, indicators and historical trade flows},
  year = {2026},
  publisher = {Afriata},
  doi = {10.6084/m9.figshare.34065711},
  url = {https://doi.org/10.6084/m9.figshare.34065711},
  note = {ORCID: 0000-0001-9421-6555}
}`, 'bibtex-cite')}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-stone-200 dark:bg-stone-800 hover:bg-stone-300 text-3xs font-medium transition-colors cursor-pointer"
                  >
                    {copiedKey === 'bibtex-cite' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'bibtex-cite' ? tOr('slave_trade.qb_copied', 'Copied') : tOr('style_guide.gov_copy_bibtex', 'Copy BibTeX')}</span>
                  </button>
                </div>
                <pre className="text-2xs font-mono text-stone-600 dark:text-stone-400 overflow-x-auto p-2 bg-stone-100 dark:bg-stone-900 rounded-xl">
{`@software{correia_africa_atlas_2026,
  author = {Correia, Z{\\'e}Luis F.},
  title = {Africa Data Atlas & Cartographic Observatory: An interactive atlas of geography, indicators and historical trade flows},
  year = {2026},
  publisher = {Afriata},
  doi = {10.6084/m9.figshare.34065711},
  url = {https://doi.org/10.6084/m9.figshare.34065711},
  note = {ORCID: 0000-0001-9421-6555}
}`}
                </pre>
              </div>
            </div>
          </div>
        )}
      </AnimatedTabPanel>
      </div>
    </section>
  );
};

export default UniversalStyleGuideView;
