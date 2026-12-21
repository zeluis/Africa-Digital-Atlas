import React, { useState } from 'react';
import { usePrefersReducedMotion } from '../utils/motion';
import { AtlasDialog } from './common/AtlasDialog';
import { AtlasTabList } from './common/AtlasTabList';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { resolveDocsPath } from '../utils/assetPath';
import { useTOr, useLocaleNamespace } from '../i18n/LanguageContext';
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
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');

  const handleCopy = (text: string, key: string) => {
    void copyToClipboard(text, key, tOr('monograph.copied_msg', 'Copied monograph snippet to clipboard'));
  };

  const navSections: { id: GuideSection; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: tOr('monograph.tab_all', 'Full Monograph'), icon: <ScrollText className="w-4 h-4" /> },
    { id: 'identity', label: tOr('monograph.tab_identity', '1. Charter & IP'), icon: <Award className="w-4 h-4" /> },
    { id: 'design-system', label: tOr('monograph.tab_design', '2. Japandi-Sahel UI'), icon: <Palette className="w-4 h-4" /> },
    { id: 'cartography', label: tOr('monograph.tab_cartography', '3. Cartography & Geodesy'), icon: <MapIcon className="w-4 h-4" /> },
    { id: 'assets', label: tOr('monograph.tab_assets', '4. Assets & Seals'), icon: <Layers className="w-4 h-4" /> },
    { id: 'multilateral-apis', label: tOr('monograph.tab_apis', '5. 17 Multilateral APIs'), icon: <Database className="w-4 h-4" /> },
    { id: 'ethics-governance', label: tOr('monograph.tab_ethics', '6. Privacy & Citations'), icon: <ShieldCheck className="w-4 h-4" /> }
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
                  {tOr('monograph.title', 'Afriata Universal Monograph & Architectural Constitution')}
                </h2>
                <p className="text-2xs text-stone-500 dark:text-stone-400 font-mono truncate">
                  {tOr('monograph.subtitle', 'Complete Reference Text · ZéLuis F. Correia · CC-BY 4.0 Observatory Edition')}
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
                <span>{tOr('monograph.raw_md', 'Raw Markdown File')}</span>
                <ExternalLink className="w-3 h-3 opacity-60" />
              </a>
              <button
                type="button"
                onClick={onClose}
                className="min-touch-target flex items-center justify-center p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500 transition-colors cursor-pointer"
                title={tOr('monograph.close_title', 'Close Monograph')}
                aria-label={tOr('monograph.close_aria', 'Close Universal Monograph modal')}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Modal Section Tabs Selector - Horizontally scrollable on mobile */}
          <div className="bg-white/95 dark:bg-stone-900/95 border-b border-stone-200 dark:border-stone-800 px-4 sm:px-6 py-2.5 shrink-0 shadow-xs">
            <AtlasTabList
              ariaLabel={tOr('monograph.tabs_aria', 'Universal Monograph Sections')}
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
                <span>{tOr('monograph.masthead_badge', 'Permanent Scholarly Reference · Observatory Edition 2026.1')}</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight font-serif">
                {tOr('monograph.masthead_h1', 'AFRIATA UNIVERSAL STYLE GUIDE & LIVING ARCHITECTURAL MONOGRAPH')}
              </h1>
              <p className="text-stone-600 dark:text-stone-300 text-sm sm:text-base font-sans leading-relaxed">
                {e('monograph.masthead_desc')}
              </p>
            </div>

            {/* SECTION I */}
            {(activeSection === 'all' || activeSection === 'identity') && (
              <section className="density-card space-y-6 bg-white dark:bg-stone-900/70 p-6 sm:p-8 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xs">
                <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                  <span className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold block mb-1">{tOr('monograph.sec1_eyebrow', 'Section I')}</span>
                  <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 font-serif">
                    {tOr('monograph.sec1_h2', 'Institutional Mission & Intellectual Property Charter')}
                  </h2>
                </div>

                <div className="editorial-reading-lane !mx-0 density-prose space-y-4 font-sans text-stone-700 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">{tOr('monograph.s1_1_h3', '1.1 Institutional Identity & Purpose')}</h3>
                  <p>{e('monograph.s1_p1')}</p>

                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">{tOr('monograph.s1_2_h3', '1.2 Dual Licensing & Creative Assets Authorship')}</h3>
                  <p>{e('monograph.s1_p2')}</p>

                  <div className="my-4 p-5 rounded-2xl bg-amber-500/[0.06] dark:bg-amber-500/[0.1] border-l-4 border-amber-600 dark:border-amber-500 text-xs sm:text-sm font-sans space-y-2">
                    <strong className="block text-amber-900 dark:text-amber-300 font-bold">{tOr('monograph.auth_decl_title', 'AUTHORSHIP & DUAL-LICENSING DECLARATION')}</strong>
                    <p className="text-stone-700 dark:text-stone-300 font-semibold">
                      {e('monograph.s1_auth_decl')}
                    </p>
                    <p className="text-stone-600 dark:text-stone-400 text-xs leading-relaxed">
                      {e('monograph.s1_auth_body')}
                    </p>
                  </div>

                  <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">{tOr('monograph.lic_terms_h4', 'License Terms & Attribution:')}</h4>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>{e('monograph.s1_lic_assets')}</li>
                    <li><strong>{tOr('monograph.req_attrib_label', 'Required Attribution')}</strong>: <br/>
                    <em className="text-amber-800 dark:text-amber-300 font-medium">&quot;Cartographic visualization by ZéLuis F. Correia (Afriata: Africa Data Atlas, CC BY 4.0, https://doi.org/10.6084/m9.figshare.34065711).&quot;</em></li>
                    <li>{e('monograph.s1_lic_code')}</li>
                  </ul>
                </div>
              </section>
            )}

            {/* SECTION II */}
            {(activeSection === 'all' || activeSection === 'design-system') && (
              <section className="density-card space-y-6 bg-white dark:bg-stone-900/70 p-6 sm:p-8 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xs">
                <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                  <span className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold block mb-1">{tOr('monograph.sec2_eyebrow', 'Section II')}</span>
                  <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 font-serif">
                    {tOr('monograph.sec2_h2', 'Visual Constitution & Japandi-Sahel Design System')}
                  </h2>
                </div>

                <div className="editorial-reading-lane !mx-0 density-prose space-y-4 font-sans text-stone-700 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">{tOr('monograph.s2_1_h3', '2.1 Aesthetic Philosophy')}</h3>
                  <p>{e('monograph.s2_p1')}</p>

                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">{tOr('monograph.s2_2_h3', '2.2 Color Constellation & Curated Palettes')}</h3>
                  <p><strong>{tOr('monograph.canvas_foundations', 'Canvas Foundations:')}</strong></p>
                  <ul className="list-disc pl-5 space-y-1 font-mono text-xs sm:text-sm">
                    <li><strong>{tOr('monograph.light_canvas_label', 'Light Canvas')}</strong>: <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded">#FBFBF9</code> / <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded">#F6F4EE</code></li>
                    <li><strong>{tOr('monograph.dark_canvas_label', 'Dark Slate Canvas')}</strong>: <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded">#0F1218</code></li>
                    <li><strong>{tOr('monograph.card_light_label', 'Card Surface (Light)')}</strong>: <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded">#FFFFFF</code> · <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded">#C8C2B3</code></li>
                    <li><strong>{tOr('monograph.card_dark_label', 'Card Surface (Dark)')}</strong>: <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded">#181D26</code> · <code className="bg-stone-100 dark:bg-stone-800 px-1 py-0.5 rounded">#3D475C</code></li>
                  </ul>

                  <p className="pt-2"><strong>{tOr('monograph.m49_scale_title', 'United Nations M49 Geoscheme Cartographic Scale:')}</strong></p>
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

                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-4">{tOr('monograph.s2_3_h3', '2.3 Typographic Hierarchy & Density Switching')}</h3>
                  <p>{e('monograph.s2_p3')}</p>
                </div>
              </section>
            )}

            {/* SECTION III */}
            {(activeSection === 'all' || activeSection === 'cartography') && (
              <section className="density-card space-y-6 bg-white dark:bg-stone-900/70 p-6 sm:p-8 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xs">
                <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                  <span className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold block mb-1">{tOr('monograph.sec3_eyebrow', 'Section III')}</span>
                  <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 font-serif">
                    {tOr('monograph.sec3_h2', 'Cartographic Engines & Geodetic Specifications')}
                  </h2>
                </div>

                <div className="editorial-reading-lane !mx-0 density-prose space-y-4 font-sans text-stone-700 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">{tOr('monograph.s3_1_h3', '3.1 The 5,796 × 5,867 High-Precision Vector Engine')}</h3>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>{e('monograph.s3_b1')}</li>
                    <li>{e('monograph.s3_b2')}</li>
                    <li>{e('monograph.s3_b3')}</li>
                    <li>{e('monograph.s3_b4')}</li>
                  </ul>

                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">{tOr('monograph.s3_2_h3', '3.2 Gesture & Scroll-Isolation Protocol')}</h3>
                  <p>{e('monograph.s3_p2')}</p>
                </div>
              </section>
            )}

            {/* SECTION IV */}
            {(activeSection === 'all' || activeSection === 'assets') && (
              <section className="density-card space-y-6 bg-white dark:bg-stone-900/70 p-6 sm:p-8 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xs">
                <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                  <span className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold block mb-1">{tOr('monograph.sec4_eyebrow', 'Section IV')}</span>
                  <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 font-serif">
                    {tOr('monograph.sec4_h2', 'Asset Inventory & Institutional Emblem Catalog')}
                  </h2>
                </div>

                <div className="editorial-reading-lane !mx-0 density-prose space-y-4 font-sans text-stone-700 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">{tOr('monograph.s4_1_h3', '4.1 Scalable Pure SVG Institutional Emblems')}</h3>
                  <p>{e('monograph.s4_p1')}</p>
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

                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-4">{tOr('monograph.s4_2_h3', '4.2 Archival Iconography & Castas Series (1,252 Visual Plates)')}</h3>
                  <p>{e('monograph.s4_p2')}</p>
                </div>
              </section>
            )}

            {/* SECTION V */}
            {(activeSection === 'all' || activeSection === 'multilateral-apis') && (
              <section className="density-card space-y-6 bg-white dark:bg-stone-900/70 p-6 sm:p-8 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xs">
                <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                  <span className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold block mb-1">{tOr('monograph.sec5_eyebrow', 'Section V')}</span>
                  <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 font-serif">
                    {tOr('monograph.sec5_h2', 'Multilateral Data Architecture & API Repository')}
                  </h2>
                </div>

                <div className="editorial-reading-lane !mx-0 density-prose space-y-4 font-sans text-stone-700 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">{tOr('monograph.s5_1_h3', '5.1 The 17 Multilateral & Specialized Connectors')}</h3>
                  <p>{e('monograph.s5_intro')}</p>
                  <ol className="list-decimal pl-5 space-y-1.5 text-xs sm:text-sm">
                    <li>{e('monograph.conn_1')}</li>
                    <li>{e('monograph.conn_2')}</li>
                    <li>{e('monograph.conn_3')}</li>
                    <li>{e('monograph.conn_4')}</li>
                    <li>{e('monograph.conn_5')}</li>
                    <li>{e('monograph.conn_6')}</li>
                    <li>{e('monograph.conn_7')}</li>
                    <li>{e('monograph.conn_8')}</li>
                    <li>{e('monograph.conn_9')}</li>
                    <li>{e('monograph.conn_10')}</li>
                    <li>{e('monograph.conn_11')}</li>
                    <li>{e('monograph.conn_12')}</li>
                    <li>{e('monograph.conn_13')}</li>
                    <li>{e('monograph.conn_14')}</li>
                    <li>{e('monograph.conn_15')}</li>
                    <li>{e('monograph.conn_16')}</li>
                    <li>{e('monograph.conn_17')}</li>
                  </ol>
                </div>
              </section>
            )}

            {/* SECTION VI */}
            {(activeSection === 'all' || activeSection === 'ethics-governance') && (
              <section className="density-card space-y-6 bg-white dark:bg-stone-900/70 p-6 sm:p-8 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xs">
                <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                  <span className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold block mb-1">{tOr('monograph.sec6_eyebrow', 'Section VI')}</span>
                  <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 font-serif">
                    {tOr('monograph.sec6_h2', 'Zero-Surveillance Privacy & Fair Scholarly Charter')}
                  </h2>
                </div>

                <div className="editorial-reading-lane !mx-0 density-prose space-y-4 font-sans text-stone-700 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-2">{tOr('monograph.s6_1_h3', '6.1 Privacy & Sovereign Data Governance')}</h3>
                  <p>{e('monograph.s6_p1')}</p>

                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif pt-4">{tOr('monograph.s6_2_h3', '6.2 Standardized Academic Citations')}</h3>
                  
                  {/* APA Citation box */}
                  <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-stone-700 dark:text-stone-300">{tOr('monograph.apa_label', 'APA 7th Edition Citation')}</span>
                      <button
                        onClick={() => handleCopy('Correia, Z. F. (2026). Africa Data Atlas & Cartographic Observatory: An interactive atlas of geography, indicators and historical trade flows. Afriata. https://doi.org/10.6084/m9.figshare.34065711', 'apa-cite')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-200 dark:bg-stone-800 hover:bg-stone-300 text-2xs font-medium transition-colors cursor-pointer"
                      >
                        {copiedKey === 'apa-cite' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'apa-cite' ? tOr('monograph.copied_apa', 'Copied') : tOr('monograph.copy_apa', 'Copy APA')}</span>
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
              {tOr('monograph.footer_spec', 'Africa Data Atlas · Portable Monograph Specification v2.4')}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 hover:bg-stone-800 text-white dark:text-stone-900 text-xs font-bold transition-colors cursor-pointer"
            >
              {tOr('monograph.close_title', 'Close Monograph')}
            </button>
          </div>
    </AtlasDialog>
  );
};

export default UniversalMonographModal;
