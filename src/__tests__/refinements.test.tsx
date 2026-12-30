// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup, screen, fireEvent, renderHook, act } from '@testing-library/react';
import { existsSync } from 'node:fs';
import { resolve as pathResolve } from 'node:path';

import { TOP_BAR_UI_GREETINGS } from '../data/topBarGreetings';
import { STATIC_AFRICAN_AUDIO_CLIPS } from '../data/staticAfricanAudioClips';
import { parseAtlasHash } from '../utils/urlRouting';
import { applyParsedRouteToState, type AtlasRouteState } from '../hooks/useAtlasRouter';
import { ActiveFocusProvider, useActiveFocus } from '../contexts/ActiveFocusContext';
import { ActiveFocusBanner } from '../components/common/ActiveFocusBanner';
import { OceanCurrentPortDossier } from '../components/cartography/OceanCurrentPortDossier';
import { NAUTICAL_PORTS } from '../components/cartography/nauticalPortsData';
import { PillarEditorialHeroCard } from '../components/thematicPillars/PillarEditorialHeroCard';

function makeBaseRouteState(): AtlasRouteState {
  return {
    currentTab: 'overview',
    selectedEntityId: 'NGA',
    overviewPerspective: 'mosaic',
    countryActiveTab: 'overview',
    activePillar: 'economy',
    activeRegion: 'Western Africa',
    regionalSection: 'overview',
    regionalMode: undefined,
    selectedIndicatorForAnalytics: 'gdpTotalBillions',
    activeAnalyticsTab: 'rankings',
    analyticsCorrX: 'gdpPerCapita',
    analyticsCorrY: 'lifeExpectancy',
    activeMapMetric: 'gdpTotalBillions',
    activeMapRegion: 'All',
    activeMapMode: undefined,
    activeMapCartographySource: undefined,
    activeMapBlocId: undefined,
    activeMapYear: undefined,
    activeMapCorrX: undefined,
    activeMapCorrY: undefined,
    activeMapFocusCountryId: undefined,
    activeMapAdmin1Name: undefined,
    activeMapCriticalMinerals: false,
    activeMapAkpCategory: undefined,
    activeIconographyPlateId: undefined,
    activeArchivalPlateId: undefined,
    activeArchivalKingdomId: undefined,
    activeArchivalToponym: undefined,
    activeArchivalTab: 'curtain',
    activeLanguageId: undefined,
    activeIconographySearchQuery: undefined,
    compareInitialCountries: undefined,
    selectedHeritageSiteId: undefined,
    slaveTradeSubTab: 'overview',
    activeSlaveTradePortId: undefined,
    activeEthnicGroupId: undefined,
    activeBlocId: undefined,
  };
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe('Refinements — Offline greeting audio coverage (all 15 UI locales)', () => {
  const expectedLocales = ['en', 'fr', 'pt', 'es', 'it', 'nl', 'de', 'ar', 'am', 'ha', 'ig', 'yo', 'wo', 'zu', 'xh'];

  it('maps every UI locale to an existing static audio file in public/', () => {
    for (const code of expectedLocales) {
      const greeting = TOP_BAR_UI_GREETINGS[code];
      expect(greeting, `Missing TOP_BAR_UI_GREETINGS entry for ${code}`).toBeDefined();
      expect(greeting.audioClipId, `Missing audioClipId for ${code}`).toBe(`ui-greeting-${code}`);

      const clip = STATIC_AFRICAN_AUDIO_CLIPS[greeting.audioClipId!];
      expect(clip, `Missing STATIC_AFRICAN_AUDIO_CLIPS entry for ${greeting.audioClipId}`).toBeDefined();

      const diskPath = pathResolve(process.cwd(), 'public', clip.file.replace(/^\//, ''));
      expect(existsSync(diskPath), `Missing MP3 asset on disk for ${code}: ${clip.file}`).toBe(true);
    }
  });
});

describe('Refinements — Declarative useAtlasRouter TAB_QUERY_CODECS', () => {
  it('applies map URL query params symmetrically and clears them on bare tab navigation', () => {
    const base = makeBaseRouteState();
    const parsedMap = parseAtlasHash({ hash: '#map?mode=choropleth&ind=lifeExpectancy&region=Eastern%20Africa&year=2022' });
    const entered = applyParsedRouteToState(base, parsedMap, {
      mode: 'url',
      queryString: 'mode=choropleth&ind=lifeExpectancy&region=Eastern%20Africa&year=2022',
    });
    expect(entered.currentTab).toBe('map');
    expect(entered.activeMapMode).toBe('choropleth');
    expect(entered.activeMapMetric).toBe('lifeExpectancy');
    expect(entered.activeMapRegion).toBe('Eastern Africa');
    expect(entered.activeMapYear).toBe(2022);

    const bareMap = parseAtlasHash({ hash: '#map' });
    const reset = applyParsedRouteToState(entered, bareMap, {
      mode: 'tab',
      queryString: '',
    });
    expect(reset.activeMapMode).toBeUndefined();
    expect(reset.activeMapYear).toBeUndefined();
    expect(reset.activeMapCriticalMinerals).toBe(false);
  });

  it('applies slave-trade port routing and resets to overview on bare tab select', () => {
    const base = makeBaseRouteState();
    const parsedPort = parseAtlasHash({ hash: '#slave-trade?port=whydah' });
    const entered = applyParsedRouteToState(base, parsedPort, {
      mode: 'url',
      queryString: 'port=whydah',
    });
    expect(entered.slaveTradeSubTab).toBe('ports');

    const bare = parseAtlasHash({ hash: '#slave-trade' });
    const reset = applyParsedRouteToState(entered, bare, {
      mode: 'tab',
      queryString: '',
    });
    expect(reset.slaveTradeSubTab).toBe('overview');
  });

  it('clears archival, language, and heritage entity IDs on bare URL back/forward navigation', () => {
    const base = makeBaseRouteState();

    const archEntered = applyParsedRouteToState(
      base,
      parseAtlasHash({ hash: '#archival-cartography?tab=kingdoms&kingdom=mali' }),
      { mode: 'url', queryString: 'tab=kingdoms&kingdom=mali' }
    );
    expect(archEntered.activeArchivalKingdomId).toBe('mali');
    const archBack = applyParsedRouteToState(
      archEntered,
      parseAtlasHash({ hash: '#archival-cartography' }),
      { mode: 'url', queryString: '' }
    );
    expect(archBack.activeArchivalKingdomId).toBeUndefined();
    expect(archBack.activeArchivalPlateId).toBeUndefined();

    const langEntered = applyParsedRouteToState(
      base,
      parseAtlasHash({ hash: '#languages?lang=yoruba' }),
      { mode: 'url', queryString: 'lang=yoruba' }
    );
    expect(langEntered.activeLanguageId).toBe('yoruba');
    const langBack = applyParsedRouteToState(
      langEntered,
      parseAtlasHash({ hash: '#languages' }),
      { mode: 'url', queryString: '' }
    );
    expect(langBack.activeLanguageId).toBeUndefined();

    const heritageEntered = applyParsedRouteToState(
      base,
      parseAtlasHash({ hash: '#heritage?id=42' }),
      { mode: 'url', queryString: 'id=42' }
    );
    expect(heritageEntered.selectedHeritageSiteId).toBe(42);
    const heritageBack = applyParsedRouteToState(
      heritageEntered,
      parseAtlasHash({ hash: '#heritage' }),
      { mode: 'url', queryString: '' }
    );
    expect(heritageBack.selectedHeritageSiteId).toBeUndefined();

    const compareEntered = applyParsedRouteToState(
      base,
      parseAtlasHash({ hash: '#compare?countries=SEN,GHA&tab=afcfta' }),
      { mode: 'url', queryString: 'countries=SEN,GHA&tab=afcfta' }
    );
    expect(compareEntered.compareInitialCountries).toEqual(['SEN', 'GHA']);
    expect(compareEntered.compareTab).toBe('afcfta');
    const compareBack = applyParsedRouteToState(
      compareEntered,
      parseAtlasHash({ hash: '#compare' }),
      { mode: 'url', queryString: '' }
    );
    expect(compareBack.compareInitialCountries).toBeUndefined();
    expect(compareBack.compareTab).toBeUndefined();
  });
});

describe('Refinements — ActiveFocusContext & ActiveFocusBanner', () => {
  it('persists country and region focus in localStorage and clears cleanly', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ActiveFocusProvider>{children}</ActiveFocusProvider>
    );
    const { result } = renderHook(() => useActiveFocus(), { wrapper });
    expect(result.current.focus).toBeNull();

    act(() => {
      result.current.setFocusCountry('nga', 'heritage', 'Nigeria');
    });
    expect(result.current.focus).toEqual({
      countryId: 'NGA',
      sourceView: 'heritage',
      label: 'Nigeria',
    });
    expect(JSON.parse(localStorage.getItem('atlas_active_focus') || 'null')).toEqual(result.current.focus);

    act(() => {
      result.current.setFocusRegion('Eastern Africa', 'languages');
    });
    expect(result.current.focus).toEqual({
      region: 'Eastern Africa',
      sourceView: 'languages',
    });

    act(() => {
      result.current.clearFocus();
    });
    expect(result.current.focus).toBeNull();
    expect(localStorage.getItem('atlas_active_focus')).toBeNull();
  });

  it('renders banner jump buttons and triggers callbacks', () => {
    localStorage.setItem(
      'atlas_active_focus',
      JSON.stringify({ countryId: 'GHA', sourceView: 'heritage' })
    );
    const onSelectCountry = vi.fn();
    const onSelectTab = vi.fn();

    render(
      <ActiveFocusProvider>
        <ActiveFocusBanner
          currentTab="overview"
          onSelectCountry={onSelectCountry}
          onSelectTab={onSelectTab}
        />
      </ActiveFocusProvider>
    );

    expect(screen.getByText(/Focus: Ghana/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Country' }));
    expect(onSelectCountry).toHaveBeenCalledWith('GHA');

    fireEvent.click(screen.getByRole('button', { name: 'Map' }));
    expect(onSelectTab).toHaveBeenCalledWith('map');

    fireEvent.click(screen.getByRole('button', { name: 'Clear active focus' }));
    expect(screen.queryByText(/Focus: Ghana/i)).toBeNull();
  });
});

describe('Refinements — Extracted module smoke checks', () => {
  it('renders OceanCurrentPortDossier without inline dot backgroundColor', () => {
    const port = NAUTICAL_PORTS[0];
    const onUnpin = vi.fn();
    const { container } = render(
      <OceanCurrentPortDossier
        activePort={port}
        isPinned
        isLight
        pctX={40}
        pctY={50}
        isLeftHalf
        onUnpin={onUnpin}
      />
    );
    expect(screen.getByText(port.name)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Unpin Port Dossier' }));
    expect(onUnpin).toHaveBeenCalledTimes(1);
    const swatch = container.querySelector('span[aria-hidden="true"].w-2.h-2');
    expect(swatch?.getAttribute('style')).toBeNull();
  });

  it('renders PillarEditorialHeroCard with caption toggle', () => {
    const onToggleCaption = vi.fn();
    render(
      <PillarEditorialHeroCard
        imageKey="test-key"
        imageUrl="/hero-preview.webp"
        title="Lagos Skyline"
        category="Economy"
        caption="A long editorial caption describing the coastal financial corridor across West Africa."
        credit="Atlas Archive"
        showFullCaption={false}
        onToggleCaption={onToggleCaption}
      />
    );
    expect(screen.getByText('Lagos Skyline')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Read more/i }));
    expect(onToggleCaption).toHaveBeenCalledTimes(1);
  });
});
