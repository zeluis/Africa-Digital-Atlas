// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, cleanup, screen, fireEvent } from '@testing-library/react';
import { LazyMotion, domAnimation } from 'motion/react';
import { DollarSign } from 'lucide-react';
import { readFileSync } from 'node:fs';
import { resolve as pathResolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { LanguageProvider } from '../i18n/LanguageContext';
import { ActiveFocusProvider, useActiveFocus } from '../contexts/ActiveFocusContext';
import { SavedEntitiesProvider, useSavedEntities } from '../contexts/SavedEntitiesContext';
import { resolvePageText } from '../utils/navigationTitles';
import {
  INDICATOR_CATALOG,
  ATLAS_ENTITIES,
  ALL_ENTITIES_DATA,
  SOVEREIGN_CODES,
  getInitialEntities,
} from '../data/atlas-raw-data';
import { RegionalView } from '../views/RegionalView';
import { CurtainTopBar } from '../components/cartography/CurtainTopBar';
import { ArchivalImageViewer } from '../components/common/ArchivalImageViewer';
import { SavedWorkspaceSection } from '../components/navigation/SavedWorkspaceSection';
import { AfricaMapHeaderToolbar } from '../components/africaMap/AfricaMapHeaderToolbar';
import { AfricaMapFloatingCards } from '../components/africaMap/AfricaMapFloatingCards';
import { AfricaMapFinalLayer } from '../components/AfricaMapFinalLayer';
import type { HistoricalMapPlate } from '../data/archivalCartographyData';
import type { SlaveTradeIllustration } from '../data/slaveTradeIllustrations';
import type { AfricanRegion, AtlasEntity } from '../data/types';

function makePlate(id: string): HistoricalMapPlate {
  return {
    id,
    title: `Test Plate ${id}`,
    shortTitle: `Plate ${id}`,
    cartographer: 'J.B.B. d’Anville',
    year: '1749',
    century: '18th',
    region: 'Continental Africa',
    imageUrl: 'https://example.org/plate.jpg',
    thumbnailUrl: 'https://example.org/plate-thumb.jpg',
    source: 'Archive',
    institution: 'BnF',
    description: 'Cartographic plate test fixture.',
    historicalSignificance: 'Fixture significance.',
    toponymsToObserve: ['Timbuktu'],
    homographyBounds: { north: 37, south: -35, west: -18, east: 52 },
  };
}

function makeIllustration(overrides: Partial<SlaveTradeIllustration>): SlaveTradeIllustration {
  return {
    objectId: 4242,
    sourceFile: 'fixture.json',
    sourceSha256: 'abc123',
    title: 'Fixture Archival Plate',
    regId: 'SI-OB-0042',
    source: 'Slavery Images',
    itemSets: ['Slavery Images Archive'],
    researchers: ['Research Team'],
    identifier: 'id-4242',
    imageUrls: ['https://example.org/img.jpg'],
    collectionIds: [1],
    collectionNames: ['Fixture'],
    ...overrides,
  };
}

function FocusProbe() {
  const { focus } = useActiveFocus();
  return <div data-testid="active-focus-probe">{focus ? JSON.stringify(focus) : 'none'}</div>;
}

function SavedProbe() {
  const { savedCountries, savedRegions, savedPlates } = useSavedEntities();
  return (
    <div data-testid="saved-probe">
      {JSON.stringify({ savedCountries, savedRegions, savedPlates })}
    </div>
  );
}

function resolveLocalAssetPath(rawUrl: string): string | null {
  const cleanUrl = rawUrl.split('?')[0].split('#')[0];
  if (!cleanUrl.endsWith('.json')) return null;
  if (cleanUrl.startsWith('file://')) return fileURLToPath(cleanUrl);
  if (cleanUrl.startsWith('/@fs/')) return cleanUrl.slice(4);
  if (cleanUrl.startsWith('/src/')) return pathResolve(process.cwd(), cleanUrl.slice(1));
  if (/^https?:\/\/[^/]+\/@fs\//.test(cleanUrl)) return new URL(cleanUrl).pathname.slice(4);
  if (/^https?:\/\/[^/]+\/src\//.test(cleanUrl)) {
    return pathResolve(process.cwd(), new URL(cleanUrl).pathname.slice(1));
  }
  return null;
}

function mockLocalJsonFetch() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const diskPath = resolveLocalAssetPath(url);
    if (diskPath) {
      return new Response(readFileSync(diskPath, 'utf8'), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(JSON.stringify({}), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });
}

describe('Wave 21 cross-view synergies & compacted atlas data', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('resolves localized page titles, regional aliases, reports, and working paper categories via resolvePageText', () => {
    const edDict: Record<string, string> = {
      'nav_page.map.t': 'Carte interactive',
      'nav_page.region-western.t': 'Afrique de l’Ouest',
      'nav_page.region-western.cat': 'Sous-région ONU M49',
    };
    const repDict: Record<string, string> = {
      'rd.report-genetic-linguistic-blueprints.t': 'Modèles génétiques et linguistiques',
      'rd.wkp-economics-europe-atlantic-2026.t': 'Extraction atlantique (1500–1850)',
      'wp.type.working_paper': 'Document de travail',
      'ra.cat.monograph': 'Monographie de recherche',
    };
    const ed = (k: string, fb = '') => edDict[k] ?? fb;
    const rep = (k: string, fb = '') => repDict[k] ?? fb;

    expect(resolvePageText('map', 't', 'Interactive Atlas Map', ed, rep)).toBe('Carte interactive');
    expect(resolvePageText('regions', 't', 'Western Africa', ed, rep, 'Western Africa')).toBe('Afrique de l’Ouest');
    expect(resolvePageText('regions', 'cat', 'UN M49', ed, rep, 'Western Africa')).toBe('Sous-région ONU M49');
    expect(resolvePageText('report-genetic-linguistic-blueprints', 't', 'Fallback', ed, rep)).toBe(
      'Modèles génétiques et linguistiques'
    );
    expect(resolvePageText('report-genetic-linguistic-blueprints', 'cat', 'Fallback', ed, rep)).toBe(
      'Monographie de recherche'
    );
    expect(resolvePageText('rep-economics-europe-atlantic-2026', 't', 'Fallback', ed, rep)).toBe(
      'Extraction atlantique (1500–1850)'
    );
    expect(resolvePageText('rep-economics-europe-atlantic-2026', 'cat', 'Fallback', ed, rep)).toBe(
      'Document de travail'
    );
    expect(resolvePageText('unknown-tab', 't', 'Fallback Title', ed, rep)).toBe('Fallback Title');
  });

  it('wires ActiveFocus region updates and SavedEntities region bookmarking in RegionalView without root animate-in', async () => {
    mockLocalJsonFetch();
    const { container } = render(
      <LazyMotion features={domAnimation}>
        <LanguageProvider>
          <SavedEntitiesProvider>
            <ActiveFocusProvider>
              <FocusProbe />
              <SavedProbe />
              <RegionalView
                onSelectCountry={vi.fn()}
                initialRegion="Western Africa"
                initialViewMode="region-dossier"
              />
            </ActiveFocusProvider>
          </SavedEntitiesProvider>
        </LanguageProvider>
      </LazyMotion>
    );

    const rootSection = container.querySelector('section');
    expect(rootSection).not.toBeNull();
    expect(rootSection?.className).not.toContain('animate-in');

    const focusProbe = screen.getByTestId('active-focus-probe');
    expect(focusProbe.textContent).toContain('"region":"Western Africa"');
    expect(focusProbe.textContent).toContain('"sourceView":"regions"');

    const saveBtn = await screen.findByRole('button', { name: /Western Africa/i, pressed: false });
    fireEvent.click(saveBtn);
    expect(screen.getByTestId('saved-probe').textContent).toContain('Western Africa');
    expect(saveBtn.getAttribute('aria-pressed')).toBe('true');

    // Toggle back off
    fireEvent.click(saveBtn);
    expect(screen.getByTestId('saved-probe').textContent).not.toContain('Western Africa');
  });

  it('toggles historical map plate bookmarks in CurtainTopBar', () => {
    const plate = makePlate('homann-1737');
    render(
      <LanguageProvider>
        <SavedEntitiesProvider>
          <SavedProbe />
          <CurtainTopBar
            selectedPlate={plate}
            showPreColonialKingdoms={false}
            onTogglePreColonialKingdoms={vi.fn()}
            isChronologyOpen={false}
            onToggleChronologyOpen={vi.fn()}
            selectedChronologyYear={null}
            onSelectChronologyYear={vi.fn()}
            dimInactiveKingdoms={false}
            onToggleDimInactive={vi.fn()}
            isEntityActiveInChronology={() => true}
            showKingdomTerritoryPolygons={false}
            onToggleKingdomTerritoryPolygons={vi.fn()}
            showTradeCorridors={false}
            onToggleTradeCorridors={vi.fn()}
            activeCommodityFilter="all"
            onChangeCommodityFilter={vi.fn()}
            onOpenConcordanceModal={vi.fn()}
            showToponymPins={false}
            onToggleToponymPins={vi.fn()}
            showModernBorders={true}
            onToggleModernBorders={vi.fn()}
            comparisonMode="curtain"
            onChangeComparisonMode={vi.fn()}
            isSyncedPanZoom={true}
            onToggleSyncPanZoom={vi.fn()}
            zoomLevel={1}
            onZoomIn={vi.fn()}
            onZoomOut={vi.fn()}
            onResetZoom={vi.fn()}
            isFullscreen={false}
            onToggleFullscreen={vi.fn()}
            curtainPosition={50}
            onChangeCurtainPosition={vi.fn()}
            opacityLevel={100}
            onChangeOpacityLevel={vi.fn()}
            borderVibrancy="balanced"
            onChangeBorderVibrancy={vi.fn()}
          />
        </SavedEntitiesProvider>
      </LanguageProvider>
    );

    const savePlateBtn = screen.getByRole('button', { name: /Pin to Saved Workspace: Plate homann-1737/i });
    expect(savePlateBtn.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(savePlateBtn);
    expect(screen.getByTestId('saved-probe').textContent).toContain('homann-1737');
    expect(savePlateBtn.getAttribute('aria-pressed')).toBe('true');
  });

  it('bookmarks canonical WHC-* and SI-OB-* plate IDs in ArchivalImageViewer', () => {
    const unescoItem = makeIllustration({
      objectId: 901,
      title: 'Timbuktu Site',
      regId: 'WHC-119',
      itemSets: ['UNESCO World Heritage Registry'],
      unescoMeta: {
        idNumber: 119,
        site: 'Timbuktu',
        category: 'Cultural',
        criteriaTxt: '(ii)(iv)(v)',
        dateInscribed: 1988,
        danger: false,
        states: 'Mali',
        latitude: 16.77,
        longitude: -3.0,
        region: 'Africa',
        isoCode: 'MLI',
      },
    });

    render(
      <LanguageProvider>
        <SavedEntitiesProvider>
          <SavedProbe />
          <ArchivalImageViewer illustration={unescoItem} mode="embedded" showThumbnails={false} />
        </SavedEntitiesProvider>
      </LanguageProvider>
    );

    const unescoBtn = screen.getByRole('button', { name: /Pin to Saved Workspace: Timbuktu Site/i });
    fireEvent.click(unescoBtn);
    expect(screen.getByTestId('saved-probe').textContent).toContain('WHC-119');
    cleanup();

    const siItem = makeIllustration({ objectId: 777, title: 'Gorée Engraving', regId: 'SI-OB-0777' });
    render(
      <LanguageProvider>
        <SavedEntitiesProvider>
          <SavedProbe />
          <ArchivalImageViewer illustration={siItem} mode="embedded" showThumbnails={false} />
        </SavedEntitiesProvider>
      </LanguageProvider>
    );

    const siBtn = screen.getByRole('button', { name: /Pin to Saved Workspace: Gorée Engraving/i });
    fireEvent.click(siBtn);
    expect(screen.getByTestId('saved-probe').textContent).toContain('SI-OB-0777');
  });

  it('routes saved plates accurately by prefix inside SavedWorkspaceSection', () => {
    window.localStorage.setItem(
      'atlas_saved_plates',
      JSON.stringify(['WHC-119', 'SI-OB-0042', 'C-12', 'danville-1749'])
    );
    window.localStorage.setItem('atlas_saved_countries', JSON.stringify([]));
    window.localStorage.setItem('atlas_saved_regions', JSON.stringify([]));

    const onSelectTab = vi.fn();
    render(
      <LanguageProvider>
        <SavedEntitiesProvider>
          <SavedWorkspaceSection onSelectTab={onSelectTab} isMobile={false} onCloseMobile={vi.fn()} />
        </SavedEntitiesProvider>
      </LanguageProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Saved Workspace/i }));
    fireEvent.click(screen.getByRole('button', { name: 'WHC-119' }));
    expect(onSelectTab).toHaveBeenLastCalledWith('heritage?id=119');

    fireEvent.click(screen.getByRole('button', { name: 'SI-OB-0042' }));
    expect(onSelectTab).toHaveBeenLastCalledWith('iconography?plate=SI-OB-0042');

    fireEvent.click(screen.getByRole('button', { name: 'C-12' }));
    expect(onSelectTab).toHaveBeenLastCalledWith('iconography?plate=C-12');

    fireEvent.click(screen.getByRole('button', { name: 'danville-1749' }));
    expect(onSelectTab).toHaveBeenLastCalledWith('archival-cartography?plate=danville-1749');
  });

  it('toggles saved-country filter, resets scope, and pins countries from AfricaMap floating tooltip', () => {
    const onToggleSavedOnly = vi.fn();
    const onResetSavedOnly = vi.fn();
    const onResetZoom = vi.fn();
    const exportMenuRef = { current: null };

    render(
      <LanguageProvider>
        <AfricaMapHeaderToolbar
          isFinalMode={true}
          mapMode="authentic_palette"
          onSelectMode={vi.fn()}
          zoomLevel={1}
          setZoomLevel={vi.fn()}
          onResetZoom={onResetZoom}
          geoCoordinatesHud={null}
          exportMenuRef={exportMenuRef}
          isExportMenuOpen={false}
          setIsExportMenuOpen={vi.fn()}
          isExporting={false}
          isExportingSvg={false}
          exportSuccess={false}
          exportSvgSuccess={false}
          onDownloadPng={vi.fn()}
          onDownloadSvg={vi.fn()}
          isUnifiedDeckOpen={false}
          unifiedDeckTab="regions"
          onToggleUnifiedDeck={vi.fn()}
          selectedBlocId="ALL"
          setSelectedBlocId={vi.fn()}
          visibleRegions={new Set<AfricanRegion>(['Northern Africa', 'Western Africa', 'Central Africa', 'Eastern Africa', 'Southern Africa'])}
          atlasActiveCount={0}
          flowsPowerActiveCount={0}
          currentCountryAdmin1Length={0}
          thematicActiveCount={0}
          unescoSitesCount={100}
          onShowAllRegions={vi.fn()}
          activeAkpCategory="all"
          setActiveAkpCategory={vi.fn()}
          activeMetric="NY.GDP.MKTP.CD"
          setActiveMetric={vi.fn()}
          currentMetricDef={{
            id: 'NY.GDP.MKTP.CD',
            label: 'GDP',
            shortLabel: 'GDP',
            unit: 'USD B',
            category: 'economic',
            color: '#059669',
            icon: DollarSign,
            source: 'World Bank',
            description: 'GDP',
          }}
          choroplethYear={2024}
          setChoroplethYear={vi.fn()}
          isPlayingChoroplethTimeline={false}
          setIsPlayingChoroplethTimeline={vi.fn()}
          continentalMean={0}
          modeledEntityIdsSize={0}
          totalMappedCount={54}
          selectedBivariatePresetId="gdp_vs_life"
          setSelectedBivariatePresetId={vi.fn()}
          customBivariateVars={null}
          setCustomBivariateVars={vi.fn()}
          hoveredBivariateCell={null}
          setHoveredBivariateCell={vi.fn()}
          lockedBivariateCell={null}
          setLockedBivariateCell={vi.fn()}
          bivariateData={{
            cellCounts: [[0, 0, 0], [0, 0, 0], [0, 0, 0]],
            cutoffs: { x1: 1, x2: 2, y1: 1, y2: 2 },
            pearsonR: null,
            sampleSize: 0,
            countryRows: [],
          }}
          bivariateThresholds={{ pX1: 33, pX2: 67, pY1: 33, pY2: 67 }}
          setBivariateThresholds={vi.fn()}
          savedCount={3}
          showSavedOnly={true}
          onToggleSavedOnly={onToggleSavedOnly}
          onResetSavedOnly={onResetSavedOnly}
        />
      </LanguageProvider>
    );

    const savedFilterBtn = screen.getByRole('button', { name: /Saved · 3/i });
    expect(savedFilterBtn.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(savedFilterBtn);
    expect(onToggleSavedOnly).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Reset Scope/i }));
    expect(onResetSavedOnly).toHaveBeenCalledTimes(1);
    expect(onResetZoom).toHaveBeenCalledTimes(1);
    cleanup();

    const ghana = ATLAS_ENTITIES.find((e) => e.id === 'GHA') as AtlasEntity;
    render(
      <LazyMotion features={domAnimation}>
        <LanguageProvider>
          <SavedEntitiesProvider>
            <SavedProbe />
            <AfricaMapFloatingCards
              containerRef={{ current: null }}
              cursorPos={{ x: 100, y: 100 }}
              hoveredThematicItem={null}
              selectedThematicItem={null}
              setSelectedThematicItem={vi.fn()}
              hoveredAkpNode={null}
              hoveredUnescoSite={null}
              selectedUnescoSite={null}
              activeTooltipEntityId={null}
              setActiveTooltipEntityId={vi.fn()}
              setFixedTooltipCoords={vi.fn()}
              displayEntityId="GHA"
              hoveredCountryData={{ id: 'GHA' }}
              hoveredEntity={ghana}
              hoveredAdmin1={null}
              selectedAdmin1={null}
              getTooltipPosition={() => ({ left: 40, top: 40 })}
              handleTooltipMouseEnter={vi.fn()}
              handleTooltipMouseLeave={vi.fn()}
              mapMode="authentic"
              metricValues={{}}
              currentMetricDef={{
                id: 'NY.GDP.MKTP.CD',
                label: 'GDP',
                shortLabel: 'GDP',
                unit: 'USD B',
                category: 'economic',
                color: '#059669',
                icon: DollarSign,
                source: 'World Bank',
                description: 'GDP',
              }}
              choroplethYear={2024}
              modeledEntityIds={new Set()}
              bivariateData={{ countryCoords: {} }}
              activeBivariateMeta={{ labelX: 'X', labelY: 'Y', unitX: '', unitY: '' }}
              isolatedCountryId={null}
              setIsolatedCountryId={vi.fn()}
              zoomToCountry={vi.fn()}
              setShowAdmin1Borders={vi.fn()}
              handleSelectCountry={vi.fn()}
            />
          </SavedEntitiesProvider>
        </LanguageProvider>
      </LazyMotion>
    );

    const pinBtn = screen.getByRole('button', { name: /Pin to Saved Workspace: Ghana/i });
    fireEvent.click(pinBtn);
    expect(screen.getByTestId('saved-probe').textContent).toContain('GHA');
    expect(pinBtn.getAttribute('aria-pressed')).toBe('true');
  });

  it('dims non-saved countries and hides their labels in AfricaMapFinalLayer when showSavedOnly is active', () => {
    const mockMap = {
      NGA: {
        id: 'NGA',
        groupId: 'grp-nga',
        m49: '566',
        name: 'Nigeria',
        unRegion: 'Western Africa' as AfricanRegion,
        originalColor: '#22c55e',
        originalClass: 'cls-nga',
        admin1: [],
        centroid: { x: 110, y: 110 },
        area: 1500000,
      },
      KEN: {
        id: 'KEN',
        groupId: 'grp-ken',
        m49: '404',
        name: 'Kenya',
        unRegion: 'Eastern Africa' as AfricanRegion,
        originalColor: '#f59e0b',
        originalClass: 'cls-ken',
        admin1: [],
        centroid: { x: 210, y: 210 },
        area: 1500000,
      },
    };

    const { container } = render(
      <svg>
        <AfricaMapFinalLayer
          mapData={mockMap}
          selectedEntityId={null}
          activeTooltipEntityId={null}
          hoveredEntityId={null}
          visibleRegions={new Set<AfricanRegion>(['Western Africa', 'Eastern Africa'])}
          activeRegionFilter="All"
          blocMemberSet={null}
          isolatedCountryId={null}
          showAdmin1Borders={false}
          hoveredAdmin1={null}
          selectedAdmin1={null}
          getCountryFill={(c) => c.originalColor || '#cbd5e1'}
          handleCountryHover={vi.fn()}
          handleCountryLeave={vi.fn()}
          handleCountryClick={vi.fn()}
          handleAdmin1Click={vi.fn()}
          setHoveredAdmin1={vi.fn()}
          savedCountrySet={new Set(['NGA'])}
          showSavedOnly={true}
        />
      </svg>
    );

    const labelsLayer = container.querySelector('#africa-labels-layer-final');
    expect(labelsLayer?.textContent).toContain('NIGERIA');
    expect(labelsLayer?.textContent).not.toContain('KENYA');
  });

  it('preserves full runtime fidelity after compacting atlas-raw-data tuples', () => {
    expect(INDICATOR_CATALOG).toHaveLength(61);
    expect(SOVEREIGN_CODES).toHaveLength(54);
    expect(ATLAS_ENTITIES).toHaveLength(28);
    expect(Object.keys(ALL_ENTITIES_DATA)).toHaveLength(27);

    const entities = getInitialEntities();
    expect(entities.length).toBeGreaterThanOrEqual(55);

    const gdpCap = INDICATOR_CATALOG.find((i) => i.id === 'NY.GDP.PCAP.CD');
    expect(gdpCap?.isDerived).toBe(true);
    expect(gdpCap?.derivedFormula).toBe('NY.GDP.MKTP.CD / SP.POP.TOTL');
    expect(gdpCap?.dependencies).toEqual(['NY.GDP.MKTP.CD', 'SP.POP.TOTL']);

    for (const neutralId of ['SP.DYN.TFRT.IN', 'SP.POP.GROW', 'SP.POP.MEDN.AGE']) {
      const def = INDICATOR_CATALOG.find((i) => i.id === neutralId);
      expect(def).toBeDefined();
      expect('higherIsBetter' in def!).toBe(false);
    }

    const esh = ATLAS_ENTITIES.find((e) => e.id === 'ESH');
    expect(esh?.sovereign).toBe(false);
    expect(esh?.type).toBe('disputed_territory');
  });
});
