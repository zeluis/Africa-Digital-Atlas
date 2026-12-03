// @vitest-environment jsdom
import React, { useRef } from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve as pathResolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  isPrivateOrReservedIp,
  isBlockedConnectorUrl,
  buildConnectorHostAllowlist,
  isAllowedConnectorHost,
} from '../server/serverValidation';
import { computeLinearRegression, buildRegressionTrendline } from '../utils/statistics';
import SplitViewerShellDefault, {
  SplitViewerShell,
  getSplitViewerMinimapBottomClass,
} from '../components/common/SplitViewerShell';
import { useTransformPanZoom, useSvgViewBoxPanZoom } from '../hooks/usePanZoomViewport';
import { SearchModal } from '../components/SearchModal';
import { SavedEntitiesProvider } from '../contexts/SavedEntitiesContext';
import { ensureEthnicTreeDataLoaded } from '../data/ethnicTreeData';
import { ensureSlaveVoyagesPortsLoaded } from '../data/slaveVoyagesPorts';
import {
  OFFLINE_ARCHIVE_TIERS,
  getExtendedArchivePinStatus,
  pinOfflineArchiveTier,
  unpinOfflineArchiveTier,
  type OfflinePinProgress,
} from '../utils/offlineArchivePin';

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
});

describe('Refinements Verification Suite (Sections 2–4)', () => {
  describe('Server SSRF Allowlist & Extended IP Hardening', () => {
    it('blocks NAT64, Discard-Only, TEST-NET-2/3, and non-443 connector ports', () => {
      expect(isPrivateOrReservedIp('64:ff9b::127.0.0.1')).toBe(true);
      expect(isPrivateOrReservedIp('100::1')).toBe(true);
      expect(isPrivateOrReservedIp('198.51.100.12')).toBe(true);
      expect(isPrivateOrReservedIp('203.0.113.45')).toBe(true);

      expect(isBlockedConnectorUrl(new URL('https://api.worldbank.org:8443/v2/country/GHA'))).toBe(true);
      expect(isBlockedConnectorUrl(new URL('https://api.worldbank.org:443/v2/country/GHA'))).toBe(false);

      const allowlist = buildConnectorHostAllowlist([
        { sampleEndpoint: 'https://api.worldbank.org/v2/country/{iso3}' },
        { sampleEndpoint: 'https://www.imf.org/external/datamapper/api/v1/NGDP_RPCH/{iso3}' },
        { sampleEndpoint: 'http://insecure.example.org/api' },
      ]);
      expect(allowlist.has('api.worldbank.org')).toBe(true);
      expect(allowlist.has('www.imf.org')).toBe(true);
      expect(allowlist.has('insecure.example.org')).toBe(false);

      expect(isAllowedConnectorHost('API.WORLDBANK.ORG', allowlist)).toBe(true);
      expect(isAllowedConnectorHost('evil-metadata.example.com', allowlist)).toBe(false);
    });
  });

  describe('OLS Linear Regression & Statistics Utility', () => {
    it('computes exact slope, intercept, Pearson r, and trendline endpoints for linear series', () => {
      const points = [
        { x: 1, y: 3 },
        { x: 2, y: 5 },
        { x: 3, y: 7 },
        { x: 4, y: 9 },
      ];
      const stats = computeLinearRegression(points);
      expect(stats.slope).toBeCloseTo(2, 6);
      expect(stats.intercept).toBeCloseTo(1, 6);
      expect(stats.r).toBeCloseTo(1, 6);
      expect(stats.r2).toBeCloseTo(1, 6);
      expect(stats.strength).toBe('Strong Positive Linear Relationship');

      const trend = buildRegressionTrendline(points, stats);
      expect(trend).toEqual([
        { x: 1, y: 3 },
        { x: 4, y: 9 },
      ]);
    });

    it('handles inverse correlations and degenerate zero-variance / single-point inputs safely', () => {
      const inverse = computeLinearRegression([
        { x: 0, y: 10 },
        { x: 5, y: 5 },
        { x: 10, y: 0 },
      ]);
      expect(inverse.slope).toBeCloseTo(-1, 6);
      expect(inverse.r).toBeCloseTo(-1, 6);
      expect(inverse.strength).toBe('Strong Inverse Linear Relationship');

      const single = computeLinearRegression([{ x: 1, y: 2 }]);
      expect(single.strength).toBe('Insufficient Data');
      expect(buildRegressionTrendline([{ x: 1, y: 2 }], single)).toEqual([]);

      const flatX = computeLinearRegression([
        { x: 5, y: 1 },
        { x: 5, y: 4 },
      ]);
      expect(flatX.slope).toBe(0);
      expect(flatX.r).toBe(0);
    });
  });

  describe('Shared Spatial Engine & SplitViewerShell Proportions', () => {
    it('exports SplitViewerShell with lg:w-7/12 xl:w-2/3 vs lg:w-5/12 xl:w-1/3 proportions and minimap offset helper', () => {
      expect(SplitViewerShellDefault).toBe(SplitViewerShell);
      expect(getSplitViewerMinimapBottomClass(true)).toBe('bottom-[102px]');
      expect(getSplitViewerMinimapBottomClass(false)).toBe('bottom-4');

      const { container } = render(
        <SplitViewerShell
          isInspectorOpen={true}
          canvas={<div data-testid="canvas-slot">Canvas</div>}
          inspector={<div data-testid="inspector-slot">Inspector</div>}
        />
      );

      const canvasSlot = screen.getByTestId('canvas-slot').parentElement!;
      const aside = container.querySelector('aside')!;
      expect(canvasSlot.className).toContain('lg:w-7/12');
      expect(canvasSlot.className).toContain('xl:w-2/3');
      expect(aside.className).toContain('lg:w-5/12');
      expect(aside.className).toContain('xl:w-1/3');
    });

    it('supports bounded transform zoom/pan and SVG viewBox zoom/reset in shared hooks', async () => {
      const TransformHarness: React.FC = () => {
        const ref = useRef<HTMLDivElement>(null);
        const { zoomLevel, panOffset, zoomIn, zoomOut, reset } = useTransformPanZoom(ref, {
          minZoom: 1,
          maxZoom: 3,
          zoomStep: 1,
        });
        return (
          <div ref={ref}>
            <span data-testid="t-zoom">{zoomLevel}</span>
            <span data-testid="t-pan">{`${panOffset.x},${panOffset.y}`}</span>
            <button type="button" onClick={zoomIn}>ZoomIn</button>
            <button type="button" onClick={zoomOut}>ZoomOut</button>
            <button type="button" onClick={reset}>ResetT</button>
          </div>
        );
      };

      const SvgHarness: React.FC = () => {
        const ref = useRef<HTMLDivElement>(null);
        const { viewBox, stepZoom, resetViewBox } = useSvgViewBoxPanZoom(ref, {
          initialViewBox: { x: 0, y: 0, w: 1000, h: 1000 },
          minWidth: 250,
          maxWidth: 1000,
        });
        const zoomPercent = Math.round((1000 / viewBox.w) * 100);
        return (
          <div ref={ref}>
            <span data-testid="s-pct">{zoomPercent}</span>
            <span data-testid="s-vb">{Math.round(viewBox.w)}</span>
            <button type="button" onClick={() => stepZoom(0.5)}>StepIn</button>
            <button type="button" onClick={() => resetViewBox()}>ResetS</button>
          </div>
        );
      };

      render(
        <>
          <TransformHarness />
          <SvgHarness />
        </>
      );

      expect(screen.getByTestId('t-zoom').textContent).toBe('1');
      fireEvent.click(screen.getByRole('button', { name: 'ZoomIn' }));
      expect(screen.getByTestId('t-zoom').textContent).toBe('2');
      fireEvent.click(screen.getByRole('button', { name: 'ZoomIn' }));
      fireEvent.click(screen.getByRole('button', { name: 'ZoomIn' }));
      expect(screen.getByTestId('t-zoom').textContent).toBe('3');
      fireEvent.click(screen.getByRole('button', { name: 'ResetT' }));
      expect(screen.getByTestId('t-zoom').textContent).toBe('1');

      expect(screen.getByTestId('s-pct').textContent).toBe('100');
      fireEvent.click(screen.getByRole('button', { name: 'StepIn' }));
      await waitFor(() => {
        expect(Number(screen.getByTestId('s-vb').textContent)).toBe(500);
        expect(screen.getByTestId('s-pct').textContent).toBe('200');
      });
      fireEvent.click(screen.getByRole('button', { name: 'ResetS' }));
      await waitFor(() => {
        expect(Number(screen.getByTestId('s-vb').textContent)).toBe(1000);
      });
    });
  });

  describe('Cross-Module Search & Deep Link Routing', () => {
    it('indexes Ethnic Groups and Embarkation Ports in SearchModal and routes to exact deep links', async () => {
      mockLocalJsonFetch();
      await Promise.all([ensureEthnicTreeDataLoaded(), ensureSlaveVoyagesPortsLoaded()]);

      const onClose = vi.fn();
      const onSelectTab = vi.fn();

      render(
        <SavedEntitiesProvider>
          <SearchModal
            isOpen={true}
            onClose={onClose}
            onSelectCountry={vi.fn()}
            onSelectIndicator={vi.fn()}
            onSelectTab={onSelectTab}
          />
        </SavedEntitiesProvider>
      );

      fireEvent.click(screen.getByRole('button', { name: 'Ports' }));
      const combobox = await screen.findByRole('combobox');
      fireEvent.change(combobox, { target: { value: 'Elmina' } });

      const elminaOption = await screen.findByRole('option', { name: /Elmina/i });
      fireEvent.click(elminaOption);
      expect(onSelectTab).toHaveBeenCalledWith(expect.stringMatching(/^slave-trade\?subtab=ports&port=/));
      expect(onClose).toHaveBeenCalledTimes(1);

      onClose.mockClear();
      onSelectTab.mockClear();

      fireEvent.click(screen.getByRole('button', { name: 'Ethnic Groups' }));
      fireEvent.change(combobox, { target: { value: 'Yoruba' } });

      const yorubaOption = await screen.findByRole('option', { name: /Yoruba/i });
      fireEvent.click(yorubaOption);
      expect(onSelectTab).toHaveBeenCalledWith(expect.stringMatching(/^ethnic-tree\?group=/));
    });
  });

  describe('Granular Offline Archive Pinning (Section 5)', () => {
    it('tracks per-tier pin status, pins selectively with progress callbacks, and unpins a single tier', async () => {
      const cacheEntries = new Map<string, Response>();
      const fakeCache = {
        match: vi.fn(async (key: string) => cacheEntries.get(key)),
        put: vi.fn(async (key: string, val: Response) => {
          cacheEntries.set(key, val);
        }),
        delete: vi.fn(async (key: string) => cacheEntries.delete(key)),
      };
      const origCaches = window.caches;
      Object.defineProperty(window, 'caches', {
        configurable: true,
        value: {
          open: vi.fn(async () => fakeCache),
          delete: vi.fn(async () => {
            cacheEntries.clear();
            return true;
          }),
        },
      });

      const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response('ok', { status: 200, headers: { 'Content-Type': 'text/plain' } })
      );

      try {
        expect(OFFLINE_ARCHIVE_TIERS.map((t) => t.id)).toEqual(['vectors', 'cartography', 'scholarly']);

        const initial = await getExtendedArchivePinStatus();
        expect(initial.supported).toBe(true);
        expect(initial.isPinned).toBe(false);
        expect(initial.tiers).toHaveLength(3);

        const progressEvents: OfflinePinProgress[] = [];
        const res = await pinOfflineArchiveTier('vectors', (p) => progressEvents.push(p));
        expect(res.pinnedCount).toBe(res.totalCount);
        expect(progressEvents.length).toBeGreaterThan(0);
        expect(progressEvents[progressEvents.length - 1].completed).toBe(res.totalCount);

        const afterPin = await getExtendedArchivePinStatus();
        const vectorsTier = afterPin.tiers.find((t) => t.id === 'vectors');
        const scholarlyTier = afterPin.tiers.find((t) => t.id === 'scholarly');
        expect(vectorsTier?.isPinned).toBe(true);
        expect(scholarlyTier?.isPinned).toBe(false);
        expect(afterPin.isPinned).toBe(true);
        expect(afterPin.tiers.every((t) => t.isPinned)).toBe(false);

        await unpinOfflineArchiveTier('vectors');
        const afterUnpin = await getExtendedArchivePinStatus();
        expect(afterUnpin.tiers.find((t) => t.id === 'vectors')?.isPinned).toBe(false);
        expect(fetchSpy).toHaveBeenCalled();
      } finally {
        Object.defineProperty(window, 'caches', {
          configurable: true,
          value: origCaches,
        });
      }
    });
  });
});
