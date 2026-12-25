// @vitest-environment jsdom
import { useRef } from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup, screen, fireEvent, act, renderHook } from '@testing-library/react';
import { LazyMotion, domAnimation } from 'motion/react';
import { readFileSync } from 'node:fs';
import { resolve as pathResolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { LanguageProvider } from '../i18n/LanguageContext';
import { SavedEntitiesProvider } from '../contexts/SavedEntitiesContext';
import { parseAtlasHash, serializeAtlasRoute } from '../utils/urlRouting';
import { ensureDetailedKingdomsLoaded } from '../data/preColonialKingdomsDetailed';
import { ensureMotherTonguesAudioLoaded } from '../data/motherTonguesAudioData';
import { resolveModernCountryIso3 } from '../data/atlasCrossLinks';
import type { AfricanEmbarkationPort } from '../data/slaveVoyagesPorts';

import NavigationAccordionSectionDefault, {
  NavigationAccordionSection,
} from '../components/navigation/NavigationAccordionSection';
import { NavigationDrawer } from '../components/NavigationDrawer';
import useAfricaMapAnalyticsDefault, {
  useAfricaMapAnalytics,
} from '../components/africaMap/useAfricaMapAnalytics';
import {
  BEACON_MICRO_OFFSETS,
  ZERO_COLLISION_LABEL_OFFSETS,
  COASTAL_REGIONS_META,
  getRegionColor,
} from '../components/slaveVoyages/africanPortsConfig';
import { AfricanPortInspectorDrawer } from '../components/slaveVoyages/AfricanPortInspectorDrawer';
import { AnalyticsView } from '../views/AnalyticsView';
import { CompareView } from '../views/CompareView';
import { WikipediaEthnicDossier } from '../components/ethnicTree/WikipediaEthnicDossier';
import { useFocalCanvasPanZoom } from '../hooks/usePanZoomViewport';
import { useCanvasViewport } from '../hooks/useCanvasViewport';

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

describe('Passes A-D modularization, pan/zoom unification, and cross-view synergies', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    window.location.hash = '';
  });

  it('exports dual named and default modules for NavigationAccordionSection and useAfricaMapAnalytics', () => {
    expect(NavigationAccordionSection).toBeDefined();
    expect(NavigationAccordionSectionDefault).toBe(NavigationAccordionSection);
    expect(useAfricaMapAnalytics).toBeDefined();
    expect(useAfricaMapAnalyticsDefault).toBe(useAfricaMapAnalytics);
    expect(useCanvasViewport).toBe(useFocalCanvasPanZoom);
  });

  it('renders consolidated NavigationDrawer accordions with exclusive toggling and data-region CSS tokens', async () => {
    mockLocalJsonFetch();
    const onSelectTab = vi.fn();
    const { container } = render(
      <LazyMotion features={domAnimation}>
        <LanguageProvider>
          <SavedEntitiesProvider>
            <NavigationDrawer
              currentTab="region-western"
              activeRegion="Western Africa"
              onSelectTab={onSelectTab}
              isDesktopOpen={true}
              isMobileOpen={false}
              onCloseMobile={vi.fn()}
            />
          </SavedEntitiesProvider>
        </LanguageProvider>
      </LazyMotion>
    );

    // Pre-hydration fallback still preserves .region-active-box with data-region token
    const activeRegionBox = container.querySelector('.region-active-box[data-region="Western Africa"]');
    expect(activeRegionBox).not.toBeNull();

    // After hydrating unRegionalSilhouettes.json, the full SVG silhouette path renders inside the active box
    const { ensureRegionalSilhouettesLoaded } = await import('../data/svgGeographySystem');
    await act(async () => {
      await ensureRegionalSilhouettesLoaded();
    });
    const hydratedBox = container.querySelector('.region-active-box[data-region="Western Africa"]');
    expect(hydratedBox?.querySelector('svg path')).not.toBeNull();

    const expandExploreBtn = screen.getByRole('button', { name: /Expand Explore submenu/i });
    fireEvent.click(expandExploreBtn);

    const pillarsBtn = screen.getByRole('button', { name: /Thematic Pillars/i });
    fireEvent.click(pillarsBtn);
    expect(onSelectTab).toHaveBeenCalledWith('pillars');
  });

  it('computes bivariate Pearson r, tertiles, and 1990-2024 choropleth scales in useAfricaMapAnalytics', () => {
    const { result, rerender } = renderHook(
      ({ mode, year }: { mode: 'choropleth' | 'bivariate' | 'authentic_palette'; year: number }) =>
        useAfricaMapAnalytics({
          mapMode: mode,
          cartographySource: 'authentic_final',
          activeMetric: 'NY.GDP.MKTP.CD',
          choroplethYear: year,
          selectedBivariatePresetId: 'gdp_vs_life',
          customBivariateVars: { varX: 'NY.GDP.PCAP.CD', varY: 'SP.DYN.LE00.IN' },
          bivariateThresholds: { pX1: 33, pX2: 67, pY1: 33, pY2: 67 },
          hoveredBivariateCell: null,
          lockedBivariateCell: null,
          activeRegionHover: null,
          svgMapLoaded: true,
          akpDatasetsLoaded: true,
          extendedCatalogLoaded: true,
          obsRevision: 0,
        }),
      { initialProps: { mode: 'bivariate' as 'choropleth' | 'bivariate' | 'authentic_palette', year: 2024 } }
    );

    expect(result.current.bivariateData.sampleSize).toBeGreaterThan(20);
    expect(result.current.bivariateData.pearsonR).not.toBeNull();
    expect(result.current.totalMappedCount).toBeGreaterThan(40);
    const bivFill = result.current.getCountryFill({ id: 'NGA', unRegion: 'Western Africa' }, false, false);
    expect(bivFill.startsWith('#')).toBe(true);

    rerender({ mode: 'choropleth', year: 2005 });
    expect(result.current.metricValues.NGA).toBeGreaterThan(0);
    const choroFill = result.current.getCountryFill({ id: 'NGA', unRegion: 'Western Africa' }, false, false);
    expect(choroFill).not.toBe('#cbd5e1');
  });

  it('exposes extracted africanPortsConfig and links AfricanPortInspectorDrawer to archival toponyms', async () => {
    mockLocalJsonFetch();
    await ensureDetailedKingdomsLoaded();

    expect(COASTAL_REGIONS_META).toHaveLength(8);
    expect(getRegionColor('Gold Coast')).toBe('#d97706');
    expect(BEACON_MICRO_OFFSETS['port-elmina']).toBeDefined();
    expect(ZERO_COLLISION_LABEL_OFFSETS['port-elmina']).toBeDefined();
    expect(resolveModernCountryIso3('Ghana')).toBe('GHA');

    const samplePort: AfricanEmbarkationPort = {
      id: 'port-elmina',
      name: 'Elmina Castle (São Jorge da Mina)',
      historicalAliases: ['A Mina', 'Castelo da Mina'],
      region: 'Gold Coast',
      countryModern: 'Ghana',
      coordinates: { lat: 5.083, lng: -1.348 },
      fortOrType: 'Masonry Castle / Fort',
      europeanPowers: ['Portugal', 'Netherlands'],
      indigenousPolity: 'Efutu / Akan Coastal Confederation',
      activeCentury: ['16th', '17th', '18th'],
      estimatedEmbarkations: 420000,
      primaryEthnicGroups: ['Akan', 'Fante'],
      primaryDestinations: ['Brazil', 'Caribbean'],
      historicalDescription: 'Built in 1482 on the Gold Coast.',
      unescoWorldHeritage: true,
    };

    const onNavigateTab = vi.fn();
    render(
      <AfricanPortInspectorDrawer
        activePort={samplePort}
        activeTab="dossier"
        onTabChange={vi.fn()}
        onCloseDossier={vi.fn()}
        onNavigateTab={onNavigateTab}
        activeCitationStyle="chicago"
        onCitationStyleChange={vi.fn()}
        generateCitation={() => 'Citation'}
        hasCopiedCitation={false}
        onCopyCitation={vi.fn()}
        nearbyPorts={[]}
        onSelectPort={vi.fn()}
        onHoverRegion={vi.fn()}
        getRegionColor={getRegionColor}
      />
    );

    const toponymBtn = screen.getByRole('button', { name: /Archival Toponyms/i });
    fireEvent.click(toponymBtn);
    expect(onNavigateTab).toHaveBeenCalledWith(expect.stringContaining('archival-cartography?tab=curtain&toponym='));
  });

  it('round-trips bivariate map mode and correlation variables through urlRouting', () => {
    const parsed = parseAtlasHash({
      hash: '#map?mode=bivariate&corrX=NY.GDP.PCAP.CD&corrY=SP.DYN.LE00.IN&region=Western%20Africa',
    });
    expect(parsed.tab).toBe('map');
    expect(parsed.mapMode).toBe('bivariate');
    expect(parsed.corrX).toBe('NY.GDP.PCAP.CD');
    expect(parsed.corrY).toBe('SP.DYN.LE00.IN');
    expect(parsed.mapRegion).toBe('Western Africa');

    const serialized = serializeAtlasRoute({
      currentTab: 'map',
      activeMapMode: 'bivariate',
      activeMapCorrX: 'NY.GDP.PCAP.CD',
      activeMapCorrY: 'SP.DYN.LE00.IN',
      activeMapRegion: 'Western Africa',
    });
    expect(serialized).toContain('mode=bivariate');
    expect(serialized).toContain('corrX=NY.GDP.PCAP.CD');
    expect(serialized).toContain('corrY=SP.DYN.LE00.IN');
  });

  it('wires cross-view CTAs from AnalyticsView, CompareView, and WikipediaEthnicDossier', async () => {
    mockLocalJsonFetch();
    await ensureMotherTonguesAudioLoaded();

    const onNavigateAnalytics = vi.fn();
    render(
      <LazyMotion features={domAnimation}>
        <LanguageProvider>
          <SavedEntitiesProvider>
            <AnalyticsView
              onSelectCountry={vi.fn()}
              initialTab="correlation"
              initialCorrX="NY.GDP.PCAP.CD"
              initialCorrY="SP.DYN.LE00.IN"
              onNavigateTab={onNavigateAnalytics}
            />
          </SavedEntitiesProvider>
        </LanguageProvider>
      </LazyMotion>
    );

    const bivMapBtn = await screen.findByRole('button', { name: /Visualize on Map/i });
    fireEvent.click(bivMapBtn);
    expect(onNavigateAnalytics).toHaveBeenCalledWith(
      'map?mode=bivariate&corrX=NY.GDP.PCAP.CD&corrY=SP.DYN.LE00.IN'
    );
    cleanup();

    const onNavigateCompare = vi.fn();
    render(
      <LazyMotion features={domAnimation}>
        <LanguageProvider>
          <SavedEntitiesProvider>
            <CompareView
              onSelectCountry={vi.fn()}
              initialCountries={['NGA', 'GHA']}
              onNavigateTab={onNavigateCompare}
            />
          </SavedEntitiesProvider>
        </LanguageProvider>
      </LazyMotion>
    );

    const compareMapBtn = screen.getByRole('button', { name: /Visualize Metric on Map/i });
    fireEvent.click(compareMapBtn);
    expect(onNavigateCompare).toHaveBeenCalledWith(expect.stringMatching(/^map\?metric=.*&country=NGA$/));
    cleanup();

    const onNavigateToLanguages = vi.fn();
    render(
      <LazyMotion features={domAnimation}>
        <LanguageProvider>
          <WikipediaEthnicDossier
            ethnicName="Yoruba"
            countryName="Nigeria"
            onClose={vi.fn()}
            onNavigateToLanguages={onNavigateToLanguages}
          />
        </LanguageProvider>
      </LazyMotion>
    );

    const langBtn = document.getElementById('dossier-languages-page-link') as HTMLButtonElement;
    expect(langBtn).not.toBeNull();
    fireEvent.click(langBtn);
    expect(onNavigateToLanguages).toHaveBeenCalledWith('yoruba');
  });

  it('supports native wheel zoom and keyboard shortcuts inside useFocalCanvasPanZoom', () => {
    const onEscape = vi.fn();
    const onReset = vi.fn();
    let api: ReturnType<typeof useFocalCanvasPanZoom> | null = null;

    function TestCanvas() {
      const containerRef = useRef<HTMLDivElement>(null);
      api = useFocalCanvasPanZoom(containerRef, {
        initialZoom: 1,
        minZoom: 0.5,
        maxZoom: 4,
        panStep: 40,
        onEscape,
        onReset,
      });
      return <div ref={containerRef} data-testid="focal-canvas" />;
    }

    render(<TestCanvas />);
    const el = screen.getByTestId('focal-canvas');
    Object.defineProperty(el, 'getBoundingClientRect', {
      value: () => ({ left: 0, top: 0, width: 800, height: 600, right: 800, bottom: 600 }),
    });
    Object.defineProperty(el, 'clientWidth', { value: 800 });
    Object.defineProperty(el, 'clientHeight', { value: 600 });

    act(() => {
      el.dispatchEvent(new WheelEvent('wheel', { deltaY: -120, clientX: 400, clientY: 300, cancelable: true }));
    });
    expect(api!.zoom).toBeGreaterThan(1);

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    });
    expect(api!.pos.x).toBeLessThan(0);

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '0' }));
    });
    expect(onReset).toHaveBeenCalledTimes(1);

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(onEscape).toHaveBeenCalledTimes(1);
  });
});
