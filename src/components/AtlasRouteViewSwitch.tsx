import React, { type ComponentProps, type ComponentType, type LazyExoticComponent } from 'react';
import type { CanonicalNavTab } from './NavigationDrawer';
import type { MapDisplayMode } from './AfricaMap';
import type { SlaveTradeSubTab, SlaveTradeView as SlaveTradeViewType } from '../views/SlaveTradeView';
import type { OverviewPerspective, OverviewView as OverviewViewType } from '../views/OverviewView';
import type { ExploreView as ExploreViewType } from '../views/ExploreView';
import type { IconographyView as IconographyViewType } from '../views/IconographyView';
import type { ArchivalCartographyView as ArchivalCartographyViewType } from '../views/ArchivalCartographyView';
import type { MolecularLegaciesArticleView as MolecularLegaciesArticleViewType } from '../views/MolecularLegaciesArticleView';
import type { AfricanDevelopmentMasterReportView as AfricanDevelopmentMasterReportViewType } from '../views/AfricanDevelopmentMasterReportView';
import type { RegionalView as RegionalViewType } from '../views/RegionalView';
import type { ThematicPillarsView as ThematicPillarsViewType } from '../views/ThematicPillarsView';
import type { EntityBlocsBrowser as EntityBlocsBrowserType } from './EntityBlocsBrowser';
import type { AnalyticsView as AnalyticsViewType } from '../views/AnalyticsView';
import type { MapView as MapViewType } from '../views/MapView';
import type { LanguagesView as LanguagesViewType } from '../views/LanguagesView';
import type { HeritageView as HeritageViewType } from '../views/HeritageView';
import type { CountryView as CountryViewType } from '../views/CountryView';
import type { CompareView as CompareViewType } from '../views/CompareView';
import type { ProvenanceQualityView as ProvenanceQualityViewType } from '../views/ProvenanceQualityView';
import type { PrivacySectionView as PrivacySectionViewType } from '../views/PrivacySectionView';
import type { UniversalStyleGuideView as UniversalStyleGuideViewType } from '../views/UniversalStyleGuideView';
import type { EthnicTreeOfLifeView as EthnicTreeOfLifeViewType } from '../views/EthnicTreeOfLifeView';
import type { ResearchReportsDirectoryView as ResearchReportsDirectoryViewType } from '../views/ResearchReportsDirectoryView';
import type { ResearchReportArticleView as ResearchReportArticleViewType } from '../views/ResearchReportArticleView';
import type { AtlasRouteState } from '../hooks/useAtlasRouter';
import { atlasModalStore } from '../stores/useAtlasModalStore';
import { isReportOrPaperTab } from '../utils/navigationTitles';

export interface AtlasViewComponents {
  OverviewView: LazyExoticComponent<ComponentType<ComponentProps<typeof OverviewViewType>>>;
  ExploreView: LazyExoticComponent<ComponentType<ComponentProps<typeof ExploreViewType>>>;
  SlaveTradeView: LazyExoticComponent<ComponentType<ComponentProps<typeof SlaveTradeViewType>>>;
  IconographyView: LazyExoticComponent<ComponentType<ComponentProps<typeof IconographyViewType>>>;
  ArchivalCartographyView: LazyExoticComponent<ComponentType<ComponentProps<typeof ArchivalCartographyViewType>>>;
  MolecularLegaciesArticleView: LazyExoticComponent<ComponentType<ComponentProps<typeof MolecularLegaciesArticleViewType>>>;
  AfricanDevelopmentMasterReportView: LazyExoticComponent<ComponentType<ComponentProps<typeof AfricanDevelopmentMasterReportViewType>>>;
  RegionalView: LazyExoticComponent<ComponentType<ComponentProps<typeof RegionalViewType>>>;
  ThematicPillarsView: LazyExoticComponent<ComponentType<ComponentProps<typeof ThematicPillarsViewType>>>;
  EntityBlocsBrowser: LazyExoticComponent<ComponentType<ComponentProps<typeof EntityBlocsBrowserType>>>;
  AnalyticsView: LazyExoticComponent<ComponentType<ComponentProps<typeof AnalyticsViewType>>>;
  MapView: LazyExoticComponent<ComponentType<ComponentProps<typeof MapViewType>>>;
  LanguagesView: LazyExoticComponent<ComponentType<ComponentProps<typeof LanguagesViewType>>>;
  HeritageView: LazyExoticComponent<ComponentType<ComponentProps<typeof HeritageViewType>>>;
  CountryView: LazyExoticComponent<ComponentType<ComponentProps<typeof CountryViewType>>>;
  CompareView: LazyExoticComponent<ComponentType<ComponentProps<typeof CompareViewType>>>;
  ProvenanceQualityView: LazyExoticComponent<ComponentType<ComponentProps<typeof ProvenanceQualityViewType>>>;
  PrivacySectionView: LazyExoticComponent<ComponentType<ComponentProps<typeof PrivacySectionViewType>>>;
  UniversalStyleGuideView: LazyExoticComponent<ComponentType<ComponentProps<typeof UniversalStyleGuideViewType>>>;
  EthnicTreeOfLifeView: LazyExoticComponent<ComponentType<ComponentProps<typeof EthnicTreeOfLifeViewType>>>;
  ResearchReportsDirectoryView: LazyExoticComponent<ComponentType<ComponentProps<typeof ResearchReportsDirectoryViewType>>>;
  ResearchReportArticleView: LazyExoticComponent<ComponentType<ComponentProps<typeof ResearchReportArticleViewType>>>;
}

export interface AtlasRouteViewSwitchProps {
  views: AtlasViewComponents;
  route: AtlasRouteState;
  patchRoute: (
    patch: Partial<AtlasRouteState> | ((prev: AtlasRouteState) => AtlasRouteState),
    options?: { pushHistory?: boolean }
  ) => void;
  isRegionalTab: boolean;
  onSelectTab: (tab: CanonicalNavTab | string) => void;
  onSelectCountry: (entityId: string) => void;
  onSelectIndicator: (indicatorId: string) => void;
  onIngestionModeChange: (isIngestion: boolean) => void;
}

/**
 * Returns true when the active view uses edge-to-edge full-bleed layout
 * (suppressing container padding, expanding ActiveFocusBanner compact mode, and hiding Footer).
 */
export function isFullBleedAtlasTab(
  currentTab: CanonicalNavTab | string,
  isIconographyIngestion: boolean,
  slaveTradeSubTab?: SlaveTradeSubTab
): boolean {
  return (
    currentTab === 'map' ||
    currentTab === 'ethnic-tree' ||
    currentTab === 'archival-cartography' ||
    currentTab === 'heritage' ||
    (currentTab === 'iconography' && isIconographyIngestion) ||
    (currentTab === 'slave-trade' && (slaveTradeSubTab === 'flow-map' || slaveTradeSubTab === 'ports'))
  );
}

export const AtlasRouteViewSwitch: React.FC<AtlasRouteViewSwitchProps> = ({
  views,
  route,
  patchRoute,
  isRegionalTab,
  onSelectTab,
  onSelectCountry,
  onSelectIndicator,
  onIngestionModeChange,
}) => {
  const {
    OverviewView,
    ExploreView,
    SlaveTradeView,
    IconographyView,
    ArchivalCartographyView,
    MolecularLegaciesArticleView,
    AfricanDevelopmentMasterReportView,
    RegionalView,
    ThematicPillarsView,
    EntityBlocsBrowser,
    AnalyticsView,
    MapView,
    LanguagesView,
    HeritageView,
    CountryView,
    CompareView,
    ProvenanceQualityView,
    PrivacySectionView,
    UniversalStyleGuideView,
    EthnicTreeOfLifeView,
    ResearchReportsDirectoryView,
    ResearchReportArticleView,
  } = views;

  const {
    currentTab,
    selectedEntityId,
    overviewPerspective,
    countryActiveTab,
    activePillar,
    activeRegion,
    regionalSection,
    regionalMode,
    selectedIndicatorForAnalytics,
    activeAnalyticsTab,
    analyticsCorrX,
    analyticsCorrY,
    activeMapMetric,
    activeMapRegion,
    activeMapMode,
    activeMapCartographySource,
    activeMapBlocId,
    activeMapYear,
    activeMapCorrX,
    activeMapCorrY,
    activeMapFocusCountryId,
    activeMapAdmin1Name,
    activeMapCriticalMinerals,
    activeMapAkpCategory,
    activeIconographyPlateId,
    activeIconographySearchQuery,
    iconographyTab,
    iconographyCollection,
    iconographyLanguage,
    iconographyView,
    activeArchivalPlateId,
    activeArchivalKingdomId,
    activeArchivalToponym,
    activeArchivalTab,
    activeLanguageId,
    langTab,
    langFamilyId,
    compareInitialCountries,
    compareTab,
    provenanceSection,
    ethnicPanelOpen,
    ethnicMolecular,
    ethnicTastLayer,
    selectedHeritageSiteId,
    heritageViewMode,
    heritageRegion,
    heritageCategory,
    heritageBiome,
    slaveTradeSubTab,
    activeSlaveTradePortId,
    activeEthnicGroupId,
    activeBlocId,
  } = route;

  return (
    <>
      {currentTab === 'overview' && (
        <OverviewView
          initialPerspective={overviewPerspective}
          onPerspectiveChange={(perspective: OverviewPerspective) =>
            patchRoute({ overviewPerspective: perspective }, { pushHistory: true })
          }
          onSelectCountry={onSelectCountry}
          onNavigateTab={(tab: string) => onSelectTab(tab as CanonicalNavTab)}
        />
      )}

      {currentTab === 'explore' && (
        <ExploreView
          onSelectCountry={onSelectCountry}
          onNavigateTab={(tab: string) => onSelectTab(tab as CanonicalNavTab)}
        />
      )}

      {currentTab === 'slave-trade' && (
        <SlaveTradeView
          initialSubTab={slaveTradeSubTab}
          initialPortId={activeSlaveTradePortId}
          onSelectCountry={onSelectCountry}
          onNavigateTab={onSelectTab}
          onNavigateToMolecular={() => onSelectTab('molecular-legacies')}
          onNavigateToFoundations={() => onSelectTab('african-development-foundations')}
          onNavigateToIconography={() => onSelectTab('iconography')}
          onNavigateToCartography={() => onSelectTab('archival-cartography')}
          onSubTabChange={(sub: SlaveTradeSubTab) =>
            patchRoute(
              {
                slaveTradeSubTab: sub,
                activeSlaveTradePortId: sub !== 'ports' ? undefined : activeSlaveTradePortId,
              },
              { pushHistory: true }
            )
          }
        />
      )}

      {currentTab === 'iconography' && (
        <IconographyView
          initialPlateId={activeIconographyPlateId}
          initialSearchQuery={activeIconographySearchQuery}
          initialTab={iconographyTab}
          initialCollection={iconographyCollection}
          initialLanguage={iconographyLanguage}
          initialViewMode={iconographyView}
          onTabChange={(tab) => patchRoute({ iconographyTab: tab === 'registry' ? undefined : tab }, { pushHistory: true })}
          onCollectionChange={(col) => patchRoute({ iconographyCollection: col === 'all' ? undefined : col }, { pushHistory: true })}
          onLanguageChange={(lang) => patchRoute({ iconographyLanguage: lang === 'all' ? undefined : lang }, { pushHistory: true })}
          onViewModeChange={(view) => patchRoute({ iconographyView: view === 'grid' ? undefined : view }, { pushHistory: true })}
          onClearInitialPlate={() => patchRoute({ activeIconographyPlateId: undefined })}
          onIngestionModeChange={onIngestionModeChange}
        />
      )}

      {currentTab === 'archival-cartography' && (
        <ArchivalCartographyView
          initialPlateId={activeArchivalPlateId}
          initialKingdomId={activeArchivalKingdomId}
          initialToponym={activeArchivalToponym}
          initialTab={activeArchivalTab}
          onTabChange={(tab) => patchRoute({ activeArchivalTab: tab }, { pushHistory: true })}
          onToponymChange={(toponym) => patchRoute({ activeArchivalToponym: toponym })}
          onNavigateTab={onSelectTab}
          onSelectCountry={onSelectCountry}
          onOpenColophon={() => atlasModalStore.openColophon()}
          onOpenCitationModal={() => atlasModalStore.openAcademicExport()}
          onOpenWorkingPapers={() => atlasModalStore.openWorkingPapers()}
          onOpenMethodologyAudit={() => atlasModalStore.openMethodologyAudit()}
        />
      )}

      {currentTab === 'molecular-legacies' && (
        <MolecularLegaciesArticleView
          onNavigateToAtlas={() => onSelectTab('slave-trade')}
          onNavigateToFoundations={() => onSelectTab('african-development-foundations')}
          onNavigateTab={onSelectTab}
        />
      )}

      {currentTab === 'african-development-foundations' && (
        <AfricanDevelopmentMasterReportView
          onNavigateToAtlas={() => onSelectTab('slave-trade')}
          onNavigateToMolecular={() => onSelectTab('molecular-legacies')}
          onNavigateTab={onSelectTab}
        />
      )}

      {isRegionalTab && (
        <RegionalView
          onSelectCountry={onSelectCountry}
          initialRegion={activeRegion}
          initialSection={regionalSection}
          initialViewMode={regionalMode}
          onSelectRegion={(region) => patchRoute({ activeRegion: region }, { pushHistory: true })}
          onSectionChange={(section) => patchRoute({ regionalSection: section }, { pushHistory: true })}
          onViewModeChange={(mode) => patchRoute({ regionalMode: mode }, { pushHistory: true })}
          onNavigateTab={(tab: string) => onSelectTab(tab as CanonicalNavTab)}
        />
      )}

      {currentTab === 'pillars' && (
        <ThematicPillarsView
          initialEntityId={selectedEntityId}
          initialPillar={activePillar}
          onPillarChange={(pillar) => patchRoute({ activePillar: pillar }, { pushHistory: true })}
          onSelectCountry={onSelectCountry}
          onNavigateTab={(tab: string) => onSelectTab(tab as CanonicalNavTab)}
        />
      )}

      {currentTab === 'blocs' && (
        <EntityBlocsBrowser
          onSelectCountry={onSelectCountry}
          initialBlocId={activeBlocId || 'ECOWAS'}
          onSelectBloc={(blocId) => patchRoute({ activeBlocId: blocId }, { pushHistory: true })}
          onNavigateTab={(tab: string) => onSelectTab(tab as CanonicalNavTab)}
        />
      )}

      {currentTab === 'analytics' && (
        <AnalyticsView
          onSelectCountry={onSelectCountry}
          initialIndicatorId={selectedIndicatorForAnalytics}
          initialTab={activeAnalyticsTab}
          initialCorrX={analyticsCorrX}
          initialCorrY={analyticsCorrY}
          onSelectIndicator={(indicator) =>
            patchRoute({ selectedIndicatorForAnalytics: indicator }, { pushHistory: true })
          }
          onSelectTabMode={(tab) => patchRoute({ activeAnalyticsTab: tab }, { pushHistory: true })}
          onSelectCorrAxes={(x, y) => patchRoute({ analyticsCorrX: x, analyticsCorrY: y })}
          onNavigateTab={onSelectTab}
        />
      )}

      {currentTab === 'map' && (
        <MapView
          onSelectCountry={onSelectCountry}
          selectedEntityId={selectedEntityId}
          focusCountryId={activeMapFocusCountryId}
          initialAdmin1Name={activeMapAdmin1Name}
          initialMetric={activeMapMetric}
          onMetricChange={(metric) => patchRoute({ activeMapMetric: metric })}
          initialMapMode={activeMapMode}
          onMapModeChange={(mode: MapDisplayMode) => patchRoute({ activeMapMode: mode }, { pushHistory: true })}
          initialCartographySource={activeMapCartographySource}
          onCartographySourceChange={(source) =>
            patchRoute({ activeMapCartographySource: source }, { pushHistory: true })
          }
          initialBlocId={activeMapBlocId}
          onBlocChange={(blocId) => patchRoute({ activeMapBlocId: blocId }, { pushHistory: true })}
          initialYear={activeMapYear}
          onYearChange={(year) => patchRoute({ activeMapYear: year })}
          initialCorrX={activeMapCorrX}
          initialCorrY={activeMapCorrY}
          onBivariateVarsChange={(varX, varY) =>
            patchRoute({ activeMapCorrX: varX, activeMapCorrY: varY })
          }
          initialRegionFilter={activeMapRegion}
          onRegionFilterChange={(region) => patchRoute({ activeMapRegion: region }, { pushHistory: true })}
          initialShowCriticalMinerals={activeMapCriticalMinerals}
          onCriticalMineralsChange={(show) =>
            patchRoute({ activeMapCriticalMinerals: show }, { pushHistory: true })
          }
          initialAkpCategory={activeMapAkpCategory}
          onAkpCategoryChange={(category) => patchRoute({ activeMapAkpCategory: category }, { pushHistory: true })}
          onOpenCompare={(entityId: string) => {
            const upper = entityId.toUpperCase();
            const merged = [upper, ...(compareInitialCountries || []).filter(id => id !== upper)].slice(0, 4);
            onSelectTab(`compare?countries=${merged.join(',')}`);
          }}
          onNavigateToHeritage={(siteId: number) => {
            patchRoute({ selectedHeritageSiteId: siteId });
            onSelectTab(`heritage?id=${siteId}`);
          }}
          onOpenAnalyticsCorrelation={(varX: string, varY: string) => {
            onSelectTab(`analytics?tab=correlation&x=${encodeURIComponent(varX)}&y=${encodeURIComponent(varY)}`);
          }}
          onNavigateTab={onSelectTab}
        />
      )}

      {currentTab === 'languages' && (
        <LanguagesView
          onSelectCountry={onSelectCountry}
          onNavigateTab={onSelectTab}
          initialLanguageId={activeLanguageId}
          initialTab={langTab}
          initialFamilyId={langFamilyId}
          onSelectLanguage={(langId) => patchRoute({ activeLanguageId: langId }, { pushHistory: true })}
          onTabChange={(tab) => patchRoute({ langTab: tab }, { pushHistory: true })}
          onFamilyChange={(familyId) => patchRoute({ langFamilyId: familyId }, { pushHistory: true })}
        />
      )}

      {currentTab === 'heritage' && (
        <HeritageView
          onSelectCountry={onSelectCountry}
          onNavigateTab={onSelectTab}
          initialSiteId={selectedHeritageSiteId}
          initialViewMode={heritageViewMode}
          initialRegion={heritageRegion}
          initialCategory={heritageCategory}
          initialBiome={heritageBiome}
          onSelectSite={(siteId) => patchRoute({ selectedHeritageSiteId: siteId }, { pushHistory: true })}
          onViewModeChange={(view) => patchRoute({ heritageViewMode: view }, { pushHistory: true })}
          onRegionChange={(region) => patchRoute({ heritageRegion: region }, { pushHistory: true })}
          onCategoryChange={(cat) => patchRoute({ heritageCategory: cat }, { pushHistory: true })}
          onBiomeChange={(biome) => patchRoute({ heritageBiome: biome }, { pushHistory: true })}
        />
      )}

      {currentTab === 'countries' && (
        <CountryView
          entityId={selectedEntityId}
          initialTab={countryActiveTab}
          onTabChange={(tab) => patchRoute({ countryActiveTab: tab }, { pushHistory: true })}
          onSelectCountry={onSelectCountry}
          onSelectIndicator={onSelectIndicator}
          onNavigateTab={onSelectTab}
        />
      )}

      {currentTab === 'compare' && (
        <CompareView
          onSelectCountry={onSelectCountry}
          initialCountries={compareInitialCountries}
          initialTab={compareTab}
          onCountriesChange={(countries) =>
            patchRoute({ compareInitialCountries: countries }, { pushHistory: true })
          }
          onTabChange={(tab) => patchRoute({ compareTab: tab }, { pushHistory: true })}
          onNavigateTab={onSelectTab}
        />
      )}

      {currentTab === 'provenance' && (
        <ProvenanceQualityView
          initialSection={provenanceSection}
          onSectionChange={(section) => patchRoute({ provenanceSection: section }, { pushHistory: true })}
          onSelectCountry={onSelectCountry}
          onNavigateTab={onSelectTab}
        />
      )}

      {currentTab === 'privacy' && (
        <PrivacySectionView
          onBackToOverview={() => onSelectTab('overview')}
          onNavigateTab={(tab: CanonicalNavTab) => onSelectTab(tab)}
        />
      )}

      {currentTab === 'style-guide' && (
        <UniversalStyleGuideView
          onNavigateTab={(tab: CanonicalNavTab) => onSelectTab(tab)}
          onOpenMonographModal={() => atlasModalStore.openMonograph()}
        />
      )}

      {currentTab === 'ethnic-tree' && (
        <EthnicTreeOfLifeView
          initialEthnicGroupId={activeEthnicGroupId}
          initialPanelOpen={ethnicPanelOpen}
          initialMolecularOpen={ethnicMolecular}
          initialTastLayer={ethnicTastLayer}
          onPanelOpenChange={(open) => patchRoute({ ethnicPanelOpen: open }, { pushHistory: true })}
          onMolecularOpenChange={(open) => patchRoute({ ethnicMolecular: open }, { pushHistory: true })}
          onTastLayerChange={(layer) => patchRoute({ ethnicTastLayer: layer }, { pushHistory: true })}
          onSelectReport={(reportId: string) => onSelectTab(reportId as CanonicalNavTab)}
          onNavigateToSlaveTrade={() => onSelectTab('slave-trade')}
          onNavigateToMolecular={() => onSelectTab('molecular-legacies')}
          onNavigateToFoundations={() => onSelectTab('african-development-foundations')}
          onNavigateToLanguages={(langId?: string) =>
            onSelectTab(langId ? `languages?lang=${encodeURIComponent(langId)}` : 'languages')
          }
        />
      )}

      {currentTab === 'research-directory' && (
        <ResearchReportsDirectoryView
          onSelectReport={(reportId: string) => onSelectTab(reportId as CanonicalNavTab)}
          onNavigateToEthnicTree={() => onSelectTab('ethnic-tree')}
          onNavigateToSlaveTrade={() => onSelectTab('slave-trade')}
          onNavigateToMolecular={() => onSelectTab('molecular-legacies')}
          onNavigateToFoundations={() => onSelectTab('african-development-foundations')}
        />
      )}

      {typeof currentTab === 'string' && isReportOrPaperTab(currentTab) && (
        <ResearchReportArticleView
          reportId={currentTab}
          onBackToDirectory={() => onSelectTab('research-directory')}
          onNavigateToEthnicTree={() => onSelectTab('ethnic-tree')}
          onNavigateToSlaveTrade={() => onSelectTab('slave-trade')}
          onSelectOtherReport={(otherId: string) => onSelectTab(otherId as CanonicalNavTab)}
        />
      )}
    </>
  );
};

export default AtlasRouteViewSwitch;
