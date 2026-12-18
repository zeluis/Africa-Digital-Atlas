// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve as pathResolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LanguageProvider } from '../i18n/LanguageContext';
import { DensityProvider, useDensity } from '../contexts/DensityContext';
import { PreferencesDropdown } from '../components/PreferencesDropdown';
import { FiftyFourNationMosaic } from '../components/FiftyFourNationMosaic';
import { UnifiedInspectorDrawer } from '../components/UnifiedInspectorDrawer';
import { CountryHeaderInfo } from '../components/CountryHeaderInfo';
import ActualSvgOverlayViewerDefault, { ActualSvgOverlayViewer } from '../components/ethnicTree/ActualSvgOverlayViewer';
import EthnicTreeCanvasDefault, { EthnicTreeCanvas } from '../components/ethnicTree/EthnicTreeCanvas';
import { AfcftaTradeCorridorSimulator } from '../components/afcfta/AfcftaTradeCorridorSimulator';
import { sanitizeSvgMarkup } from '../utils/sanitizeSvg';
import {
  AFCFTA_COMMODITIES,
  AFCFTA_CORRIDOR_PRESETS,
  ensureAfcftaSimulatorDataLoaded,
  runAfcftaSimulation,
} from '../data/afcftaSimulatorData';
import {
  IBD_GENOMIC_CONCORDANCE,
  MOLECULAR_RESEARCH_CITATIONS,
  ensureMolecularLegaciesLoaded,
} from '../data/molecularLegaciesData';
import {
  AFRICAN_MOTHER_TONGUES,
  ensureMotherTonguesAudioLoaded,
} from '../data/motherTonguesAudioData';
import {
  isPrivateOrReservedIp,
  isBlockedConnectorUrl,
  normalizeConnectorIso3,
} from '../server/serverValidation';

function resolveTestJsonPath(rawUrl: string): string | null {
  const cleanUrl = rawUrl.split('?')[0].split('#')[0];
  if (!cleanUrl.endsWith('.json')) return null;
  if (cleanUrl.startsWith('file://')) {
    return fileURLToPath(cleanUrl);
  }
  if (cleanUrl.startsWith('/@fs/')) {
    return cleanUrl.slice(4);
  }
  if (cleanUrl.startsWith('/src/')) {
    return pathResolve(process.cwd(), cleanUrl.slice(1));
  }
  if (/^https?:\/\/[^/]+\/@fs\//.test(cleanUrl)) {
    return new URL(cleanUrl).pathname.slice(4);
  }
  if (/^https?:\/\/[^/]+\/src\//.test(cleanUrl)) {
    return pathResolve(process.cwd(), new URL(cleanUrl).pathname.slice(1));
  }
  return null;
}

function mockLocalJsonFetch() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (url.startsWith('data:application/json')) {
      const commaIdx = url.indexOf(',');
      const meta = url.slice(0, commaIdx);
      const body = url.slice(commaIdx + 1);
      const jsonText = meta.includes(';base64')
        ? Buffer.from(body, 'base64').toString('utf8')
        : decodeURIComponent(body);
      return new Response(jsonText, {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    const diskPath = resolveTestJsonPath(url);
    if (diskPath) {
      const jsonText = readFileSync(diskPath, 'utf8');
      return new Response(jsonText, {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(JSON.stringify({ error: `Unexpected fetch in jsdom test: ${url}` }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  });
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
  document.documentElement.classList.remove('density-standard', 'density-analytical', 'density-editorial');
  delete document.documentElement.dataset.density;
});

describe('Track 4 & Track 2 & API Validation Regression Suite', () => {
  describe('ActualSvgOverlayViewer & SVG Sanitization', () => {
    it('strips dangerous SVG elements and event/javascript attributes while preserving safe <style> blocks', () => {
      const malicious =
        `<svg viewBox="0 0 100 100" onerror="alert(1)">` +
        `<style>.safe{fill:#10b981}</style>` +
        `<script>window.pwn=1</script>` +
        `<foreignObject><iframe src="https://example.com"/></foreignObject>` +
        `<a href="javascript:alert(3)"><circle cx="50" cy="50" r="10" onload="alert(2)"/></a>` +
        `</svg>`;
      const cleaned = sanitizeSvgMarkup(malicious, { preserveStyleElement: true });
      expect(cleaned).toContain('<style>');
      expect(cleaned).not.toContain('<script');
      expect(cleaned).not.toContain('<foreignObject');
      expect(cleaned).not.toContain('onerror');
      expect(cleaned).not.toContain('onload');
      expect(cleaned).not.toContain('javascript:');
    });

    it('rejects non-SVG pasted markup and mounts sanitized custom <svg> markup', async () => {
      mockLocalJsonFetch();
      const { container } = render(<ActualSvgOverlayViewer />);

      expect(container.querySelector('#authentic-ethnic-tree-svg')).toBeTruthy();

      fireEvent.click(screen.getByRole('button', { name: /Load Custom SVG/i }));
      const textarea = screen.getByPlaceholderText(/<svg xmlns=/i);
      const applyBtn = screen.getByRole('button', { name: /Apply & Mount Overlay/i }) as HTMLButtonElement;

      fireEvent.change(textarea, { target: { value: '<div><svg_fake>not real svg</svg_fake></div>' } });
      expect(applyBtn.disabled).toBe(true);

      fireEvent.change(textarea, {
        target: {
          value:
            `<svg id="custom-test-tree" viewBox="0 0 100 100">` +
            `<style>.node{fill:#f59e0b}</style>` +
            `<script>alert(1)</script>` +
            `<circle cx="50" cy="50" r="12" onclick="alert(2)"/>` +
            `</svg>`,
        },
      });
      expect(applyBtn.disabled).toBe(false);
      fireEvent.click(applyBtn);

      await waitFor(() => {
        const customSvg = container.querySelector('#custom-test-tree');
        expect(customSvg).toBeTruthy();
        expect(customSvg?.innerHTML).not.toContain('<script');
        expect(customSvg?.innerHTML).not.toContain('onclick');
        expect(customSvg?.innerHTML).not.toContain('<style');
        expect(customSvg?.querySelector('circle')).toBeTruthy();
      });
    });

    it('supports usePanZoomViewport keyboard zoom/reset and exposes dual exports on EthnicTreeCanvas and ActualSvgOverlayViewer', () => {
      mockLocalJsonFetch();
      expect(ActualSvgOverlayViewerDefault).toBe(ActualSvgOverlayViewer);
      expect(EthnicTreeCanvasDefault).toBe(EthnicTreeCanvas);

      const overlayRender = render(<ActualSvgOverlayViewer />);
      const overlayViewport = overlayRender.getByRole('region', { name: 'Authentic SVG overlay inspection canvas' });
      expect(overlayViewport).toBeTruthy();
      expect(screen.getByText('Zoom: 95%')).toBeTruthy();

      fireEvent.keyDown(overlayViewport, { key: '+' });
      expect(screen.getByText('Zoom: 120%')).toBeTruthy();

      fireEvent.keyDown(overlayViewport, { key: '0' });
      expect(screen.getByText('Zoom: 95%')).toBeTruthy();
      overlayRender.unmount();

      const treeRender = render(<EthnicTreeCanvas />);
      const treeViewport = treeRender.container.querySelector('#ethnic-tree-canvas-viewport') as HTMLElement;
      const treeSvg = treeViewport.querySelector('svg[viewBox="0 0 2000 2000"]') as SVGSVGElement;
      expect(treeSvg).toBeTruthy();
      expect(treeSvg.style.transform).toContain('scale(0.92)');

      fireEvent.keyDown(treeViewport, { key: '+' });
      expect(treeSvg.style.transform).toContain('scale(1.17)');

      fireEvent.keyDown(treeViewport, { key: 'ArrowRight' });
      expect(treeSvg.style.transform).toContain('translate(-48px');

      fireEvent.keyDown(treeViewport, { key: '0' });
      expect(treeSvg.style.transform).toContain('translate(0px');
      expect(treeSvg.style.transform).toContain('scale(0.92)');
    });
  });

  describe('CountryHeaderInfo Epistemic Climate Labeling', () => {
    it('displays modeled diurnal climatology framing, disclaimer, and toggles °C / °F', async () => {
      mockLocalJsonFetch();
      render(
        <LanguageProvider>
          <CountryHeaderInfo entityId="NGA" />
        </LanguageProvider>
      );

      expect(screen.getByText(/Capital Climatology · Modeled Diurnal/i)).toBeTruthy();
      expect(screen.getByText(/Estimated from base climate regime · not a live sensor/i)).toBeTruthy();

      const cBtn = screen.getByRole('button', { name: '°C' });
      const fBtn = screen.getByRole('button', { name: '°F' });
      fireEvent.click(fBtn);
      await waitFor(() => {
        expect(screen.getAllByText(/\d+°F/).length).toBeGreaterThanOrEqual(1);
      });
      fireEvent.click(cBtn);
      await waitFor(() => {
        expect(screen.getAllByText(/\d+°C/).length).toBeGreaterThanOrEqual(1);
      });
    });
  });

  describe('Lazy JSON Data Stores & AfCFTA Simulator', () => {
    it('hydrates Track 2 lazy JSON stores in-place with reference identity preserved', async () => {
      mockLocalJsonFetch();
      const commoditiesRef = AFCFTA_COMMODITIES;
      const corridorsRef = AFCFTA_CORRIDOR_PRESETS;
      const ibdRef = IBD_GENOMIC_CONCORDANCE;
      const citationsRef = MOLECULAR_RESEARCH_CITATIONS;
      const tonguesRef = AFRICAN_MOTHER_TONGUES;

      await Promise.all([
        ensureAfcftaSimulatorDataLoaded(),
        ensureMolecularLegaciesLoaded(),
        ensureMotherTonguesAudioLoaded(),
      ]);

      expect(AFCFTA_COMMODITIES).toBe(commoditiesRef);
      expect(AFCFTA_CORRIDOR_PRESETS).toBe(corridorsRef);
      expect(IBD_GENOMIC_CONCORDANCE).toBe(ibdRef);
      expect(MOLECULAR_RESEARCH_CITATIONS).toBe(citationsRef);
      expect(AFRICAN_MOTHER_TONGUES).toBe(tonguesRef);

      expect(AFCFTA_COMMODITIES.length).toBeGreaterThan(0);
      expect(AFCFTA_CORRIDOR_PRESETS.length).toBeGreaterThan(0);
      expect(IBD_GENOMIC_CONCORDANCE.length).toBeGreaterThan(0);
      expect(MOLECULAR_RESEARCH_CITATIONS.length).toBeGreaterThan(0);
      expect(Object.keys(AFRICAN_MOTHER_TONGUES).length).toBeGreaterThan(0);

      const simResult = runAfcftaSimulation({
        corridor: AFCFTA_CORRIDOR_PRESETS[0],
        commodity: AFCFTA_COMMODITIES[0],
        consignmentValueUSD: 100_000,
        containerCount: 2,
        regime: 'afcfta_cat_a',
        usePapss: true,
        useSingleWindow: true,
        useGreenLane: false,
      });
      expect(simResult.totalLandedSavingsUSD).toBeGreaterThanOrEqual(0);
      expect(simResult.papssFxSavingsUSD).toBeCloseTo(3800, 1);

      render(<AfcftaTradeCorridorSimulator />);
      await waitFor(() => {
        expect(screen.getByText(/AfCFTA Trade Corridor & Tariff Impact Simulator/i)).toBeTruthy();
      });
    });
  });

  describe('Server API Validation & SSRF Guards', () => {
    it('blocks private, loopback, link-local, metadata, and invalid IP addresses', () => {
      expect(isPrivateOrReservedIp('127.0.0.1')).toBe(true);
      expect(isPrivateOrReservedIp('10.12.0.5')).toBe(true);
      expect(isPrivateOrReservedIp('172.16.0.1')).toBe(true);
      expect(isPrivateOrReservedIp('192.168.1.10')).toBe(true);
      expect(isPrivateOrReservedIp('169.254.169.254')).toBe(true);
      expect(isPrivateOrReservedIp('100.64.0.1')).toBe(true);
      expect(isPrivateOrReservedIp('::1')).toBe(true);
      expect(isPrivateOrReservedIp('::ffff:127.0.0.1')).toBe(true);
      expect(isPrivateOrReservedIp('fe80::1')).toBe(true);
      expect(isPrivateOrReservedIp('fc00::1')).toBe(true);

      expect(isPrivateOrReservedIp('8.8.8.8')).toBe(false);
      expect(isPrivateOrReservedIp('1.1.1.1')).toBe(false);
      expect(isPrivateOrReservedIp('2606:4700:4700::1111')).toBe(false);
    });

    it('rejects unsafe connector URLs and normalizes ISO3 codes', () => {
      expect(isBlockedConnectorUrl(new URL('http://api.worldbank.org/v2'))).toBe(true);
      expect(isBlockedConnectorUrl(new URL('https://localhost/api'))).toBe(true);
      expect(isBlockedConnectorUrl(new URL('https://service.internal/probe'))).toBe(true);
      expect(isBlockedConnectorUrl(new URL('https://user:pass@api.worldbank.org/v2'))).toBe(true);
      expect(isBlockedConnectorUrl(new URL('https://169.254.169.254/latest'))).toBe(true);
      expect(isBlockedConnectorUrl(new URL('https://api.worldbank.org/v2/country/GHA'))).toBe(false);

      expect(normalizeConnectorIso3('nga')).toBe('NGA');
      expect(normalizeConnectorIso3('gh-a/1')).toBe('GHA');
      expect(normalizeConnectorIso3('')).toBe('GHA');
    });
  });

  describe('Information Density System', () => {
    it('syncs html class, dataset, localStorage, and aria-pressed via PreferencesDropdown', async () => {
      render(
        <DensityProvider>
          <LanguageProvider>
            <PreferencesDropdown theme="light" onSelectTab={vi.fn()} />
          </LanguageProvider>
        </DensityProvider>
      );

      expect(document.documentElement.classList.contains('density-standard')).toBe(true);
      expect(document.documentElement.dataset.density).toBe('standard');

      fireEvent.click(screen.getByRole('button', { name: /Application Preferences & Display Settings/i }));

      const standardBtn = await screen.findByRole('button', { name: /Standard/i });
      const analyticalBtn = screen.getByRole('button', { name: /Analytical/i });
      const editorialBtn = screen.getByRole('button', { name: /Editorial/i });

      expect(standardBtn.getAttribute('aria-pressed')).toBe('true');
      expect(analyticalBtn.getAttribute('aria-pressed')).toBe('false');

      fireEvent.click(analyticalBtn);
      expect(document.documentElement.classList.contains('density-analytical')).toBe(true);
      expect(document.documentElement.classList.contains('density-standard')).toBe(false);
      expect(document.documentElement.dataset.density).toBe('analytical');
      expect(localStorage.getItem('atlas_density')).toBe('analytical');
      expect(analyticalBtn.getAttribute('aria-pressed')).toBe('true');
      expect(standardBtn.getAttribute('aria-pressed')).toBe('false');

      fireEvent.click(editorialBtn);
      expect(document.documentElement.classList.contains('density-editorial')).toBe(true);
      expect(document.documentElement.classList.contains('density-analytical')).toBe(false);
      expect(document.documentElement.dataset.density).toBe('editorial');
      expect(localStorage.getItem('atlas_density')).toBe('editorial');
      expect(editorialBtn.getAttribute('aria-pressed')).toBe('true');
    });

    it('adapts FiftyFourNationMosaic grid columns, tile heights, and editorial subtitles by density mode', () => {
      const DensityHarness: React.FC = () => {
        const { setDensity } = useDensity();
        return (
          <>
            <button type="button" onClick={() => setDensity('editorial')}>
              Switch Editorial
            </button>
            <FiftyFourNationMosaic onSelectCountry={vi.fn()} />
          </>
        );
      };

      localStorage.setItem('atlas_density', 'analytical');
      render(
        <DensityProvider>
          <DensityHarness />
        </DensityProvider>
      );

      const grid = screen.getByRole('region', { name: /54 Sovereign Nations Mosaic Grid/i });
      expect(grid.className).toContain('xl:grid-cols-11');
      const nigeriaTile = screen.getByTitle(/Nigeria \(Western Africa\)/i);
      expect(nigeriaTile.className).toContain('h-[70px]');
      expect(screen.queryByText(/Abuja · Western/i)).toBeNull();

      fireEvent.click(screen.getByRole('button', { name: 'Switch Editorial' }));

      expect(grid.className).toContain('xl:grid-cols-6');
      expect(nigeriaTile.className).toContain('h-[116px]');
      expect(screen.getByText(/Abuja · Western/i)).toBeTruthy();
    });

    it('adapts UnifiedInspectorDrawer width and citation verbosity between analytical and editorial modes', () => {
      const InspectorHarness: React.FC = () => {
        const { setDensity } = useDensity();
        return (
          <>
            <button type="button" onClick={() => setDensity('editorial')}>
              Switch Editorial
            </button>
            <UnifiedInspectorDrawer
              entityId="NGA"
              isOpen={true}
              onClose={vi.fn()}
              onOpenDossier={vi.fn()}
            />
          </>
        );
      };

      localStorage.setItem('atlas_density', 'analytical');
      render(
        <DensityProvider>
          <InspectorHarness />
        </DensityProvider>
      );

      const drawer = screen.getByRole('region', { name: /Tactical Inspector for Nigeria/i });
      expect(drawer.className).toContain('md:w-[420px]');
      expect(screen.getByText('UN DESA · World Bank · IMF · UNESCO (2024)')).toBeTruthy();
      expect(screen.queryByText(/Population Division \(2024 Revision\)/i)).toBeNull();

      fireEvent.click(screen.getByRole('button', { name: 'Switch Editorial' }));

      expect(drawer.className).toContain('md:w-[500px]');
      expect(screen.getByText(/Population Division \(2024 Revision\)/i)).toBeTruthy();
    });
  });
});
