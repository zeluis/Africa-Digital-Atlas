import React from 'react';
import {
  Castle,
  Shield,
  Compass,
  Info,
  ExternalLink,
  Copy,
  Check,
  BookOpen,
  PanelRightClose,
  Crown,
  Dna,
  Volume2,
} from 'lucide-react';
import { AtlasTabList } from '../common/AtlasTabList';
import { AfricanEmbarkationPort } from '../../data/slaveVoyagesPorts';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import { atlas } from '../../data/atlas-store';
import {
  resolveModernCountryIso3,
  getCountryToponymMatches,
  getCountryKingdomMatches,
  getCountryMotherTongueMatches,
  buildEntityToponymsRoute,
  buildEntityKingdomsRoute,
  buildEntityEthnicTreeRoute,
  buildEntityLanguagesRoute,
} from '../../data/atlasCrossLinks';
import { useLocaleNamespace, useFormatNumber } from '../../i18n/LanguageContext';

export type AfricanPortTabType = 'dossier' | 'citation' | 'network';
export type AfricanPortCitationStyle = 'chicago' | 'apa' | 'harvard' | 'bibtex';

const PORT_UNESCO_ID_MAP: Record<string, number> = {
  'port-goree-island': 26,
  'port-james-island': 761,
  'port-elmina': 34,
  'port-cape-coast': 34,
  'port-accra': 34,
  'port-anashan': 34,
  'port-komenda': 34,
  'port-shama': 34,
  'port-mozambique-island': 599,
};

export interface NearbyPortItem {
  port: AfricanEmbarkationPort;
  dist: number;
}

export interface AfricanPortInspectorDrawerProps {
  activePort: AfricanEmbarkationPort | null;
  activeTab: AfricanPortTabType;
  onTabChange: (tab: AfricanPortTabType) => void;
  onCloseDossier: () => void;
  onSelectCountry?: (entityId: string) => void;
  onNavigateTab?: (tab: string) => void;
  activeCitationStyle: AfricanPortCitationStyle;
  onCitationStyleChange: (style: AfricanPortCitationStyle) => void;
  generateCitation: (style: AfricanPortCitationStyle) => string;
  hasCopiedCitation: boolean;
  onCopyCitation: () => void;
  nearbyPorts: NearbyPortItem[];
  onSelectPort: (port: AfricanEmbarkationPort) => void;
  onHoverRegion: (region: string | null) => void;
  getRegionColor: (region: string) => string;
}

export const AfricanPortInspectorDrawer: React.FC<AfricanPortInspectorDrawerProps> = ({
  activePort,
  activeTab,
  onTabChange,
  onCloseDossier,
  onSelectCountry,
  onNavigateTab,
  activeCitationStyle,
  onCitationStyleChange,
  generateCitation,
  hasCopiedCitation,
  onCopyCitation,
  nearbyPorts,
  onSelectPort,
  onHoverRegion,
  getRegionColor,
}) => {
  const _er = useLocaleNamespace('editorial');
  const ed = (k: string, f?: string) => _er(`slave_trade.${k}`, f);
  const fmtNum = useFormatNumber();
  return (
    <>
      {/* Drawer Tab Headers with Dedicated Collapse Toggle */}
      <div className="flex items-center justify-between border-b border-stone-200/90 dark:border-stone-800 bg-parchment-muted/90 dark:bg-stone-950/80 px-3 pt-2 gap-1 shrink-0">
        <AtlasTabList<AfricanPortTabType>
          ariaLabel={ed('port_tab_aria', 'Port dossier sections')}
          className="flex items-center gap-1 flex-1"
          value={activeTab}
          onChange={onTabChange}
          items={[
            { id: 'dossier', label: _er('cartography.dossier_short', 'Dossier'), tabId: 'tab-port-dossier', controlsId: 'panel-port-dossier', icon: <Castle className="w-3.5 h-3.5" /> },
            { id: 'citation', label: ed('port_tab_cite', 'Cite'), tabId: 'tab-port-citation', controlsId: 'panel-port-citation', icon: <BookOpen className="w-3.5 h-3.5" /> },
            { id: 'network', label: ed('port_tab_nearby', 'Nearby'), tabId: 'tab-port-network', controlsId: 'panel-port-network', icon: <Compass className="w-3.5 h-3.5" /> },
          ]}
          getTabClassName={(_item, isSelected) =>
            `flex-1 py-2 text-xs font-mono font-bold border-b-2 transition-all flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              isSelected
                ? 'border-amber-700 text-amber-900 dark:text-amber-300 dark:border-amber-400 bg-white dark:bg-stone-900 rounded-t-xl'
                : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-300'
            }`
          }
          renderItem={({ item }) => (
            <>
              {item.icon}
              <span>{item.label}</span>
            </>
          )}
        />

        {/* Dedicated Close/Collapse Toggle on Dossier Drawer */}
        <button
          type="button"
          onClick={onCloseDossier}
          className="p-1.5 rounded-xl hover:bg-stone-200 dark:hover:bg-stone-800 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 transition-colors ml-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          title={ed('port_close_title')}
          aria-label={ed('port_close_title')}
        >
          <PanelRightClose className="w-4 h-4 text-amber-800 dark:text-amber-400" />
        </button>
      </div>

      {/* Drawer Scrollable Content */}
      <div
        role="tabpanel"
        id={`panel-port-${activeTab}`}
        aria-labelledby={`tab-port-${activeTab}`}
        className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4 scrollbar-thin scrollbar-thumb-stone-300 dark:scrollbar-thumb-stone-700"
      >
        {activePort ? (
          <>
            {/* TAB 1: PORT DOSSIER & HISTORICAL CONTEXT */}
            {activeTab === 'dossier' && (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 mb-1">
                    <span className="font-semibold text-amber-800 dark:text-amber-400 uppercase tracking-widest text-3xs">
                      {activePort.region}
                    </span>
                    {(() => {
                      const iso3 = resolveModernCountryIso3(activePort.countryModern);
                      if (!iso3) return <span>{activePort.countryModern}</span>;
                      return (
                        <button
                          type="button"
                          onClick={() => {
                            if (onSelectCountry) {
                              onSelectCountry(iso3);
                            } else {
                              navigateToAtlasRoute(`countries/${iso3}`, onNavigateTab);
                            }
                          }}
                          className="inline-flex items-center gap-1 font-medium text-stone-700 dark:text-stone-300 hover:text-amber-800 dark:hover:text-amber-300 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                          title={ed('port_open_country', 'Open {name} ({iso3}) Country Dossier').replace('{name}', activePort.countryModern).replace('{iso3}', iso3)}
                        >
                          <span>{activePort.countryModern}</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      );
                    })()}
                  </div>
                  <h3 className="text-lg font-serif font-bold text-stone-900 dark:text-stone-100 leading-snug">
                    {activePort.name}
                  </h3>
                  {activePort.historicalAliases.length > 0 && (
                    <p className="text-xs font-serif italic text-stone-500 mt-0.5">
                      {ed('port_aliases', 'Aliases')}: {activePort.historicalAliases.join(', ')}
                    </p>
                  )}
                </div>

                {/* UNESCO World Heritage Tag (Deep-Links to Heritage Archive) */}
                {activePort.unescoWorldHeritage && (
                  <button
                    type="button"
                    onClick={() => {
                      const whcId = PORT_UNESCO_ID_MAP[activePort.id];
                      const target = whcId ? `heritage?id=${whcId}` : 'heritage';
                      navigateToAtlasRoute(target, onNavigateTab);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50 text-amber-900 dark:text-amber-300 text-xs font-medium border border-amber-300 dark:border-amber-800/60 shadow-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    title={ed('port_unesco_title')}
                  >
                    <Shield className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                    <span>{ed('port_unesco_badge', 'UNESCO World Heritage Site')}</span>
                    <ExternalLink className="w-3 h-3 opacity-75" />
                  </button>
                )}

                {/* Archival Toponym & Pre-Colonial Kingdom Cross-Links */}
                {(() => {
                  const iso3 = resolveModernCountryIso3(activePort.countryModern);
                  const modernEntity = iso3 ? atlas.getEntity(iso3) : undefined;
                  const matchedToponyms = modernEntity ? getCountryToponymMatches(modernEntity) : [];
                  const matchedKingdoms = modernEntity ? getCountryKingdomMatches(modernEntity) : [];
                  const matchedTongues = modernEntity ? getCountryMotherTongueMatches(modernEntity) : [];
                  if (!modernEntity || (matchedToponyms.length === 0 && matchedKingdoms.length === 0 && matchedTongues.length === 0)) return null;
                  return (
                    <div className="flex flex-wrap gap-2">
                      {matchedToponyms.length > 0 && (
                        <button
                          type="button"
                          onClick={() => navigateToAtlasRoute(buildEntityToponymsRoute(modernEntity), onNavigateTab)}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-stone-100 dark:bg-stone-800/80 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-stone-700 dark:text-stone-300 hover:text-amber-900 dark:hover:text-amber-300 text-xs font-medium border border-stone-200 dark:border-stone-700 hover:border-amber-300 dark:hover:border-amber-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                          title={ed('port_topo_title').replace('{country}', modernEntity.name).replace('{name}', matchedToponyms[0].antiqueName)}
                        >
                          <Compass className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                          <span>{ed('port_topo_badge', 'Archival Toponyms ({count}): {name}').replace('{count}', String(matchedToponyms.length)).replace('{name}', matchedToponyms[0].antiqueName)}</span>
                          <ExternalLink className="w-3 h-3 opacity-75" />
                        </button>
                      )}
                      {matchedKingdoms.length > 0 && (
                        <button
                          type="button"
                          onClick={() => navigateToAtlasRoute(buildEntityKingdomsRoute(modernEntity), onNavigateTab)}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 hover:bg-amber-100 dark:hover:bg-amber-900/40 text-amber-900 dark:text-amber-300 text-xs font-medium border border-amber-200/80 dark:border-amber-800/50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                          title={ed('port_kingdom_title').replace('{name}', matchedKingdoms[0].name)}
                        >
                          <Crown className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                          <span>{ed('port_kingdom_badge').replace('{count}', String(matchedKingdoms.length)).replace('{name}', matchedKingdoms[0].name)}</span>
                          <ExternalLink className="w-3 h-3 opacity-75" />
                        </button>
                      )}
                      {matchedTongues.length > 0 && (
                        <button
                          type="button"
                          onClick={() => navigateToAtlasRoute(buildEntityLanguagesRoute(modernEntity), onNavigateTab)}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-teal-50/70 dark:bg-teal-950/30 hover:bg-teal-100 dark:hover:bg-teal-900/40 text-teal-900 dark:text-teal-300 text-xs font-medium border border-teal-200/80 dark:border-teal-800/50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                          title={ed('port_lang_title', 'Listen to {lang} in Languages & Audio').replace('{lang}', matchedTongues[0].language)}
                        >
                          <Volume2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                          <span>{matchedTongues[0].language}</span>
                          <ExternalLink className="w-3 h-3 opacity-75" />
                        </button>
                      )}
                    </div>
                  );
                })()}

                {/* Metric Highlights Grid */}
                <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">
                  <div>
                    <div className="text-3xs uppercase tracking-wider font-sans text-stone-500">{ed('port_captives_label')}</div>
                    <div className="text-base font-mono font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                      {fmtNum(activePort.estimatedEmbarkations)}
                    </div>
                  </div>
                  <div>
                    <div className="text-3xs uppercase tracking-wider font-sans text-stone-500">{ed('port_typology_label', 'Typology')}</div>
                    <div className="text-xs font-serif font-semibold text-stone-800 dark:text-stone-200 mt-0.5">
                      {activePort.fortOrType}
                    </div>
                  </div>
                </div>

                {/* Historical Narrative */}
                <div className="space-y-1.5">
                  <h4 className="text-xs font-sans font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                    {ed('port_record_heading')}
                  </h4>
                  <p className="text-xs font-serif text-stone-600 dark:text-stone-300 leading-relaxed bg-parchment dark:bg-stone-950 p-3 rounded-xl border border-stone-200/80 dark:border-stone-800">
                    {activePort.historicalDescription}
                  </p>
                </div>

                {/* Indigenous Polity & Active Centuries */}
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 space-y-1">
                    <span className="text-3xs font-sans uppercase tracking-wider text-stone-500 block">{ed('port_polity_label')}</span>
                    <span className="font-semibold text-stone-900 dark:text-stone-100">{activePort.indigenousPolity}</span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 space-y-1">
                    <span className="text-3xs font-sans uppercase tracking-wider text-stone-500 block">{ed('port_powers_label')}</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {activePort.europeanPowers.map((pow) => (
                        <span key={pow} className="px-2 py-0.5 rounded-md bg-stone-200/70 dark:bg-stone-800 text-3xs font-medium text-stone-700 dark:text-stone-300">
                          {pow}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-3xs font-sans uppercase tracking-wider text-stone-500">{ed('port_ethnic_label')}</span>
                      {(() => {
                        const iso3 = resolveModernCountryIso3(activePort.countryModern);
                        const modernEntity = iso3 ? atlas.getEntity(iso3) : undefined;
                        if (!modernEntity) return null;
                        return (
                          <button
                            type="button"
                            onClick={() => navigateToAtlasRoute(buildEntityEthnicTreeRoute(modernEntity), onNavigateTab)}
                            className="inline-flex items-center gap-1 text-3xs font-mono font-semibold text-amber-800 dark:text-amber-300 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                            title={ed('port_tree_title').replace('{country}', modernEntity.name)}
                          >
                            <Dna className="w-3 h-3" />
                            <span>{ed('port_tree_btn').replace('{country}', modernEntity.name)}</span>
                          </button>
                        );
                      })()}
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {activePort.primaryEthnicGroups.map((eth) => (
                        <button
                          key={eth}
                          type="button"
                          onClick={() => {
                            navigateToAtlasRoute(`ethnic-tree?group=${encodeURIComponent(eth)}`, onNavigateTab);
                          }}
                          className="px-2 py-0.5 rounded-md bg-amber-500/10 hover:bg-amber-500/20 text-amber-900 dark:text-amber-300 text-3xs font-medium border border-amber-500/20 hover:border-amber-500/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                          title={ed('port_eth_title').replace('{name}', eth)}
                        >
                          {eth}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 space-y-1">
                    <span className="text-3xs font-sans uppercase tracking-wider text-stone-500 block">{ed('port_dest_label')}</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {activePort.primaryDestinations.map((dest) => (
                        <span key={dest} className="px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-900 dark:text-blue-300 text-3xs font-medium border border-blue-500/20">
                          {dest}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: SCHOLARLY CITATION & PROVENANCE */}
            {activeTab === 'citation' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-stone-800">
                  <span className="text-xs font-mono font-bold uppercase text-stone-700 dark:text-stone-300">
                    {ed('port_cite_heading')}
                  </span>
                  <div className="flex items-center gap-1">
                    {(['chicago', 'apa', 'harvard', 'bibtex'] as AfricanPortCitationStyle[]).map((style) => (
                      <button
                        key={style}
                        type="button"
                        onClick={() => onCitationStyleChange(style)}
                        className={`px-2 py-0.5 rounded-md text-3xs font-mono uppercase font-bold cursor-pointer transition-colors ${
                          activeCitationStyle === style
                            ? 'bg-amber-900 text-amber-50 dark:bg-amber-500 dark:text-stone-950'
                            : 'bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                        }`}
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Formatted Citation Block */}
                <div className="relative p-3.5 rounded-2xl bg-parchment dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs font-serif leading-relaxed text-stone-800 dark:text-stone-200">
                  <p className="select-all whitespace-pre-wrap">{generateCitation(activeCitationStyle)}</p>
                </div>

                <button
                  type="button"
                  onClick={onCopyCitation}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-amber-900 hover:bg-amber-800 text-amber-50 dark:bg-amber-500 dark:hover:bg-amber-400 dark:text-stone-950 text-xs font-mono font-bold transition-all shadow-sm cursor-pointer"
                >
                  {hasCopiedCitation ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-950" />
                      <span>{ed('port_cite_copied')}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>{ed('port_cite_copy').replace('{style}', activeCitationStyle.toUpperCase())}</span>
                    </>
                  )}
                </button>

                <div className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs space-y-2">
                  <span className="font-mono text-3xs uppercase tracking-wider text-stone-500 block font-bold">
                    {ed('port_prov_heading')}
                  </span>
                  <p className="text-stone-600 dark:text-stone-400 text-2xs leading-relaxed">
                    {ed('port_prov_body')}
                  </p>
                  <a
                    href="https://www.slavevoyages.org/voyage/database"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-amber-800 dark:text-amber-400 text-xs font-bold hover:underline"
                  >
                    <span>{ed('port_open_sv')}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            )}

            {/* TAB 3: COASTAL LITTORAL NETWORK (NEARBY PORTS) */}
            {activeTab === 'network' && (
              <div className="space-y-3">
                <div className="pb-2 border-b border-stone-200 dark:border-stone-800">
                  <h4 className="text-xs font-mono font-bold uppercase text-stone-700 dark:text-stone-300">
                    {ed('port_nearby_heading').replace('{count}', String(nearbyPorts.length))}
                  </h4>
                  <p className="text-2xs text-stone-500 mt-0.5">
                    {ed('port_nearby_sub').replace('{region}', activePort.region)}
                  </p>
                </div>

                {nearbyPorts.length === 0 ? (
                  <div className="p-6 text-center text-xs text-stone-400">
                    {ed('port_nearby_empty')}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {nearbyPorts.map(({ port: np, dist }) => {
                      const regionColor = getRegionColor(np.region);
                      return (
                        <div
                          key={`net-${np.id}`}
                          role="button"
                          tabIndex={0}
                          onClick={() => onSelectPort(np)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onSelectPort(np);
                            }
                          }}
                          onMouseEnter={() => onHoverRegion(np.region)}
                          onMouseLeave={() => onHoverRegion(null)}
                          className="p-3 rounded-2xl bg-stone-50 hover:bg-amber-50 dark:bg-stone-950 dark:hover:bg-amber-950/30 border border-stone-200 dark:border-stone-800 hover:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 transition-all cursor-pointer flex items-center justify-between gap-3 group"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <svg width="10" height="10" viewBox="0 0 10 10" className="shrink-0" aria-hidden="true">
                              <circle cx="5" cy="5" r="5" fill={regionColor} />
                            </svg>
                            <div className="min-w-0">
                              <div className="text-xs font-serif font-bold text-stone-900 dark:text-stone-100 group-hover:text-amber-800 dark:group-hover:text-amber-300 truncate">
                                {np.name.split(' (')[0]}
                              </div>
                              <div className="text-3xs text-stone-500 font-mono">
                                {np.countryModern} · {np.fortOrType}
                              </div>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <div className="text-xs font-mono font-bold text-amber-800 dark:text-amber-400">
                              {(np.estimatedEmbarkations / 1_000_000).toFixed(2)}M
                            </div>
                            <div className="text-4xs text-stone-400 font-mono">
                              ~{Math.round(dist * 0.8)} km
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="p-8 text-center text-stone-400 text-xs">
            {ed('port_select_prompt')}
          </div>
        )}
      </div>

      {/* Drawer Footer CTA */}
      <div className="p-3.5 border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 flex items-center justify-between shrink-0">
        <span className="text-3xs font-mono text-stone-500">
          {ed('port_coords_label')}: {activePort ? `${activePort.coordinates.lat.toFixed(2)}°, ${activePort.coordinates.lng.toFixed(2)}°` : 'N/A'}
        </span>
        <a
          href="https://www.slavevoyages.org/voyage/database"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-stone-200 hover:bg-stone-300 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 text-xs font-semibold transition-colors cursor-pointer"
        >
          <span>{ed('port_registry_btn')}</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </>
  );
};

export default AfricanPortInspectorDrawer;
