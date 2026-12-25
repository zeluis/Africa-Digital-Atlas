// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { normalizeSearchText, tokenizeSearchText } from '../utils/textNormalize';
import {
  escapeBibtexValue,
  sanitizeRisValue,
  buildReportCitation,
} from '../utils/citationFormatter';
import {
  buildDatasetSliceBibTeX,
  buildDatasetSliceRIS,
  buildDatasetSliceCSLJSON,
} from '../utils/academicExport';
import { sanitizeSvgMarkup } from '../utils/sanitizeSvg';
import {
  parseOpenMeteoResponse,
  parseWikipediaSummaryResponse,
  parseCrossrefWorkResponse,
} from '../utils/apiSchemas';
import { AtlasDialog } from '../components/common/AtlasDialog';
import { JapandiTooltip } from '../components/JapandiTooltip';
import { OfflineIndicator } from '../components/OfflineIndicator';
import { SearchModal } from '../components/SearchModal';
import { SavedEntitiesProvider } from '../contexts/SavedEntitiesContext';
import { readFileSync } from 'node:fs';
import { resolve as pathResolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ResearchReport } from '../data/reportsData';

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

describe('Search Normalization, Diacritics & Validation', () => {
  it('folds Latin diacritics and apostrophes consistently for African toponyms', () => {
    expect(normalizeSearchText("Côte d'Ivoire")).toBe("cote d'ivoire");
    expect(tokenizeSearchText("Côte d'Ivoire")).toEqual(['cote', 'd', 'ivoire']);
    expect(tokenizeSearchText('São Tomé & Príncipe')).toEqual(['sao', 'tome', '&', 'principe']);
    expect(tokenizeSearchText('Yaoundé / Lomé')).toEqual(['yaounde', 'lome']);
  });

  it('escapes BibTeX special characters and flattens RIS newlines cleanly', () => {
    expect(escapeBibtexValue('Trade & Debt: 50% _2026_')).toBe('Trade \\& Debt: 50\\% \\_2026\\_');
    expect(escapeBibtexValue('Already \\& Escaped')).toBe('Already \\& Escaped');
    expect(sanitizeRisValue('Line 1\nLine 2\r\nLine 3')).toBe('Line 1 Line 2 Line 3');

    const mockReport: ResearchReport = {
      id: 'wp-escape-check',
      title: 'Debt & Growth: 100% Synthesis',
      subtitle: 'Line A\nLine B',
      category: 'development-sociology',
      categoryLabel: 'Economics',
      categoryColor: '#10b981',
      authors: ['Correia, ZéLuis F. & Co.'],
      institutions: ['Afriata'],
      publicationDate: '2026',
      readingTimeMinutes: 10,
      doi: '10.6084/m9.figshare.34065711',
      classification: 'Economics',
      executiveSummary: 'Summary.',
      sections: [],
      citations: [],
      isWorkingPaper: true,
    };

    const bib = buildReportCitation(mockReport, 'bibtex');
    expect(bib).toContain('title={Debt \\& Growth: 100\\% Synthesis}');
    expect(bib).toContain('author={Correia, ZéLuis F. \\& Co.}');

    const ris = buildReportCitation(mockReport, 'ris');
    expect(ris).toContain('TI  - Debt & Growth: 100% Synthesis: Line A Line B');
  });

  it('validates external API payloads with Valibot and rejects malformed shapes', () => {
    expect(
      parseOpenMeteoResponse({
        current: { temperature_2m: 28.4, relative_humidity_2m: 62, weather_code: 1 },
      }).success
    ).toBe(true);
    expect(parseOpenMeteoResponse({ current: { temperature_2m: 'hot' } }).success).toBe(false);

    expect(
      parseWikipediaSummaryResponse({
        title: 'Abomey',
        extract: 'Historic Kingdom of Dahomey capital.',
      }).success
    ).toBe(true);
    expect(parseWikipediaSummaryResponse({ extract: 123 }).success).toBe(false);

    expect(
      parseCrossrefWorkResponse({
        message: { title: ['Empirical Evidence'], DOI: '10.1000/test' },
      }).success
    ).toBe(true);
    expect(parseCrossrefWorkResponse({ message: null }).success).toBe(false);
  });
});

describe('Interactive UI Components & Accessibility', () => {
  beforeEach(() => {
    delete (window as Window & { __afriataSwUpdatePending?: boolean }).__afriataSwUpdatePending;
  });

  it('renders JapandiTooltip on hover/focus with ARIA role="tooltip" and aria-describedby', async () => {
    render(
      <JapandiTooltip title="ECOWAS Bloc" content="15 West African member states" position="bottom">
        <button type="button">Inspect Bloc</button>
      </JapandiTooltip>
    );

    const trigger = screen.getByRole('button', { name: 'Inspect Bloc' });
    fireEvent.focus(trigger);

    const tooltip = await screen.findByRole('tooltip');
    expect(tooltip.textContent).toContain('ECOWAS Bloc');
    expect(tooltip.textContent).toContain('15 West African member states');

    fireEvent.blur(trigger);
    await waitFor(() => {
      expect(screen.queryByRole('tooltip')).toBeNull();
    });
  });

  it('surfaces SW update toast even when pending flag was set prior to OfflineIndicator mount', async () => {
    (window as Window & { __afriataSwUpdatePending?: boolean }).__afriataSwUpdatePending = true;

    render(<OfflineIndicator />);

    const toast = await screen.findByText('New Atlas version ready');
    expect(toast).toBeTruthy();

    const applyListener = vi.fn();
    window.addEventListener('afriata-sw-apply-update', applyListener);
    fireEvent.click(screen.getByRole('button', { name: 'Reload' }));
    expect(applyListener).toHaveBeenCalledTimes(1);
    window.removeEventListener('afriata-sw-apply-update', applyListener);
  });

  it('ignores Escape inside AtlasDialog while IME composition is active', async () => {
    const onClose = vi.fn();
    render(
      <AtlasDialog isOpen={true} onClose={onClose} label="IME Guard Dialog">
        <input aria-label="Dialog Input" />
      </AtlasDialog>
    );

    const input = await screen.findByLabelText('Dialog Input');

    // Escape with isComposing: true on child input must not close dialog
    fireEvent.keyDown(input, { key: 'Escape', isComposing: true });
    expect(onClose).not.toHaveBeenCalled();

    // Legacy keyCode 229 IME composition event must not close dialog
    fireEvent.keyDown(input, { key: 'Escape', keyCode: 229 });
    expect(onClose).not.toHaveBeenCalled();

    // Normal Escape closes dialog
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('finds accented countries via ASCII queries in SearchModal and respects IME composition & button Enter', async () => {
    mockLocalJsonFetch();
    const onClose = vi.fn();
    const onSelectCountry = vi.fn();
    const onSelectIndicator = vi.fn();
    const onSelectTab = vi.fn();

    render(
      <SavedEntitiesProvider>
        <SearchModal
          isOpen={true}
          onClose={onClose}
          onSelectCountry={onSelectCountry}
          onSelectIndicator={onSelectIndicator}
          onSelectTab={onSelectTab}
        />
      </SavedEntitiesProvider>
    );

    const input = await screen.findByRole('combobox');
    expect(screen.getByRole('listbox')).toBeTruthy();

    fireEvent.change(input, { target: { value: 'cote d ivoire' } });
    const ivoryMatches = await screen.findAllByText(/Côte d['’]Ivoire/i);
    expect(ivoryMatches.length).toBeGreaterThan(0);

    // Pressing Enter on a category filter button must not execute the active search result
    const nationsBtn = screen.getByRole('button', { name: 'Nations' });
    fireEvent.keyDown(nationsBtn, { key: 'Enter' });
    expect(onClose).not.toHaveBeenCalled();
    expect(onSelectTab).not.toHaveBeenCalled();

    // IME Escape should not close modal while composing
    fireEvent.keyDown(input, { key: 'Escape', isComposing: true });
    expect(onClose).not.toHaveBeenCalled();

    // Real Escape closes modal
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('sanitizes unsafe inline styles and SMIL style/url animations while preserving local url(#id) fragments', async () => {
    const { sanitizeSvgMarkup } = await import('../utils/sanitizeSvg');

    const maliciousSvg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <defs><linearGradient id="sahelGrad"><stop offset="0%" stop-color="#d97706"/></linearGradient></defs>
        <rect
          width="50"
          height="50"
          fill="url(#sahelGrad)"
          style="fill: url(#sahelGrad); background: url(https://tracker.example/leak.png); width: expression(alert(1)); -moz-binding: url(https://evil.example/xbl.xml#x); stroke: #111"
        />
        <circle cx="20" cy="20" r="10">
          <animate attributeName="style" from="fill:red" to="background:url(https://evil.example/a)" />
          <animate attributeName="fill" values="url(https://evil.example/b);#000" />
          <set attributeName="href" to="javascript:alert(1)" />
        </circle>
      </svg>
    `;

    const clean = sanitizeSvgMarkup(maliciousSvg);
    expect(clean).toContain('url(#sahelGrad)');
    expect(clean).toContain('stroke: #111');
    expect(clean).not.toContain('tracker.example');
    expect(clean).not.toContain('evil.example');
    expect(clean).not.toContain('expression(');
    expect(clean).not.toContain('-moz-binding');
    expect(clean).not.toContain('attributeName="style"');
    expect(clean).not.toContain('attributeName="href"');
    expect(clean).not.toContain('javascript:');
  });

  it('supports WAI-ARIA roving keyboard navigation in AtlasTabList', async () => {
    const { AtlasTabList } = await import('../components/common/AtlasTabList');

    const Wrapper = () => {
      const [active, setActive] = React.useState('overview');
      return (
        <AtlasTabList
          ariaLabel="Dossier Sections"
          items={[
            { id: 'overview', label: 'Overview' },
            { id: 'economy', label: 'Economy' },
            { id: 'heritage', label: 'Heritage' },
          ]}
          value={active}
          onChange={setActive}
          getTabClassName={(_item, isSelected) => (isSelected ? 'active-tab' : 'idle-tab')}
        />
      );
    };

    render(<Wrapper />);
    const overviewTab = screen.getByRole('tab', { name: 'Overview' });
    const economyTab = screen.getByRole('tab', { name: 'Economy' });
    const heritageTab = screen.getByRole('tab', { name: 'Heritage' });

    expect(overviewTab.getAttribute('aria-selected')).toBe('true');
    expect(overviewTab.getAttribute('tabindex')).toBe('0');
    expect(economyTab.getAttribute('tabindex')).toBe('-1');

    fireEvent.keyDown(overviewTab, { key: 'ArrowRight' });
    expect(economyTab.getAttribute('aria-selected')).toBe('true');
    expect(economyTab.getAttribute('tabindex')).toBe('0');

    fireEvent.keyDown(economyTab, { key: 'End' });
    expect(heritageTab.getAttribute('aria-selected')).toBe('true');

    fireEvent.keyDown(heritageTab, { key: 'Home' });
    expect(overviewTab.getAttribute('aria-selected')).toBe('true');
  });

  it('supports Escape dismissal and keyboard-accessible Peek/Half/Full snap tiers in MobileCountryPeekSheet', async () => {
    const { MobileCountryPeekSheet } = await import('../components/MobileCountryPeekSheet');
    const onClose = vi.fn();
    const onOpenDossier = vi.fn();

    render(
      <MobileCountryPeekSheet
        countryId="NGA"
        isOpen={true}
        onClose={onClose}
        onOpenDossier={onOpenDossier}
      />
    );

    const peekBtn = await screen.findByRole('button', { name: /Snap sheet to Peek height/i });
    const halfBtn = screen.getByRole('button', { name: /Snap sheet to Half height/i });
    const fullBtn = screen.getByRole('button', { name: /Snap sheet to Full height/i });

    expect(halfBtn.getAttribute('aria-pressed')).toBe('true');
    expect(peekBtn.getAttribute('aria-pressed')).toBe('false');

    fireEvent.click(fullBtn);
    expect(fullBtn.getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(peekBtn);
    expect(peekBtn.getAttribute('aria-pressed')).toBe('true');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('indexes Pre-Colonial Kingdoms, Mother Tongues, Working Papers, and Utility Commands in SearchModal', async () => {
    mockLocalJsonFetch();
    const onClose = vi.fn();
    const onSelectCountry = vi.fn();
    const onSelectIndicator = vi.fn();
    const onSelectTab = vi.fn();
    const onToggleTheme = vi.fn();

    render(
      <SavedEntitiesProvider>
        <SearchModal
          isOpen={true}
          onClose={onClose}
          onSelectCountry={onSelectCountry}
          onSelectIndicator={onSelectIndicator}
          onSelectTab={onSelectTab}
          onToggleTheme={onToggleTheme}
        />
      </SavedEntitiesProvider>
    );

    const input = await screen.findByRole('combobox');

    // 1. Pre-colonial kingdom search -> deep links to kingdoms tab
    fireEvent.click(screen.getByRole('button', { name: 'Kingdoms' }));
    fireEvent.change(input, { target: { value: 'Kingdom of Kongo' } });
    const kongoOption = await screen.findByRole('option', { name: /Kingdom of Kongo/i });
    fireEvent.click(kongoOption);
    expect(onSelectTab).toHaveBeenCalledWith('archival-cartography?tab=kingdoms&kingdom=kongo-kingdom');

    // 2. Mother Tongue audio search -> deep links to languages waveform lab
    fireEvent.click(screen.getByRole('button', { name: 'Languages' }));
    fireEvent.change(input, { target: { value: 'Yoruba' } });
    const yorubaOption = await screen.findByRole('option', { name: /Yorùbá \(Èdè Yorùbá\)/i });
    fireEvent.click(yorubaOption);
    expect(onSelectTab).toHaveBeenCalledWith('languages?lang=yoruba');

    // 3. Utility Command execution -> toggles theme directly
    fireEvent.click(screen.getByRole('button', { name: 'Commands' }));
    fireEvent.change(input, { target: { value: 'Toggle Light / Dark Theme' } });
    const themeOption = await screen.findByRole('option', { name: /Toggle Light \/ Dark Theme/i });
    fireEvent.click(themeOption);
    expect(onToggleTheme).toHaveBeenCalledTimes(1);
  });

  it('pauses canvas animation loop state when document is hidden or reduced motion is preferred', async () => {
    const { useAnimationActive } = await import('../hooks/useAnimationActive');

    const origMatchMedia = window.matchMedia;
    let reducedMotionMatches = true;
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes('prefers-reduced-motion') ? reducedMotionMatches : false,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
      })),
    });

    const Probe = () => {
      const ref = React.useRef<HTMLCanvasElement>(null);
      const state = useAnimationActive(ref, { enabled: true });
      return (
        <div>
          <canvas ref={ref} />
          <span data-testid="anim-active">{String(state.isActive)}</span>
          <span data-testid="anim-reduced">{String(state.prefersReducedMotion)}</span>
        </div>
      );
    };

    try {
      render(<Probe />);
      expect(screen.getByTestId('anim-reduced').textContent).toBe('true');
      expect(screen.getByTestId('anim-active').textContent).toBe('false');
    } finally {
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        value: origMatchMedia,
      });
    }
  });

  it('recovers when clicking Dismiss & Retry after a dynamic import failure in ViewErrorBoundary', async () => {
    const { lazyWithRetry, ViewErrorBoundary } = await import('../utils/lazyWithRetry');
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    let shouldFail = true;
    let attempts = 0;
    const RecoverableView = lazyWithRetry(async () => {
      attempts += 1;
      if (shouldFail) {
        throw new TypeError('Failed to fetch dynamically imported module');
      }
      return { default: () => <div>Recovered Ethnic Tree Module</div> };
    }, 'RecoverableView');

    try {
      render(
        <ViewErrorBoundary fallbackTitle="Module Unavailable">
          <React.Suspense fallback={<div>Loading...</div>}>
            <RecoverableView />
          </React.Suspense>
        </ViewErrorBoundary>
      );

      const retryBtn = await screen.findByRole('button', { name: /Dismiss & Retry/i }, { timeout: 10000 });
      shouldFail = false;
      fireEvent.click(retryBtn);

      expect(await screen.findByText('Recovered Ethnic Tree Module', {}, { timeout: 5000 })).toBeTruthy();
      expect(attempts).toBeGreaterThanOrEqual(7);
    } finally {
      warnSpy.mockRestore();
      errSpy.mockRestore();
    }
  }, 15000);

  it('preserves safe SVG class styles when preserveStyleElement is true while stripping scripts, handlers, and CSS @import/url()', async () => {
    const { sanitizeSvgMarkup } = await import('../utils/sanitizeSvg');
    const dirtySvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <style>
        @import url('https://evil.example/a.css');
        .cls-1 { fill: #2d5a27; }
        .cls-2 { background-image: url(https://evil.example/track.png); }
      </style>
      <script>alert(1)</script>
      <path class="cls-1" d="M0 0h10v10z" onclick="alert(2)" />
    </svg>`;

    const trustedSanitized = sanitizeSvgMarkup(dirtySvg, { preserveStyleElement: true });
    expect(trustedSanitized).toContain('.cls-1 { fill: #2d5a27; }');
    expect(trustedSanitized).not.toContain('@import');
    expect(trustedSanitized).not.toContain('https://evil.example');
    expect(trustedSanitized).not.toContain('<script');
    expect(trustedSanitized).not.toContain('onclick');

    const strictSanitized = sanitizeSvgMarkup(dirtySvg);
    expect(strictSanitized).not.toContain('<style');
    expect(strictSanitized).toContain('class="cls-1"');
  });

  it('handles offline archive status inspection and OfflineIndicator rendering safely when Cache API is unavailable', async () => {
    const { getExtendedArchivePinStatus } = await import('../utils/offlineArchivePin');
    const status = await getExtendedArchivePinStatus();
    expect(status.supported).toBe(false);
    expect(status.isPinned).toBe(false);
    expect(status.totalCount).toBe(3);

    const origOnLine = navigator.onLine;
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    try {
      render(<OfflineIndicator />);
      expect(await screen.findByText('Offline Research Active')).toBeTruthy();
      expect(screen.getByText('Vector Atlas 100% Primed')).toBeTruthy();
    } finally {
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: origOnLine });
    }
  });
});

describe('LazyAssetStore & Hydration Edge Cases', () => {
  it('deduplicates concurrent ensureLoaded() calls and caches hydrated payloads', async () => {
    const { createLazyAssetStore, resolveLazyAssetUrl } = await import('../utils/lazyDataLoader');
    expect(resolveLazyAssetUrl(() => 'https://example.test/data.json')).toBe('https://example.test/data.json');
    expect(
      resolveLazyAssetUrl(() => {
        throw new Error('CJS environment error');
      })
    ).toBe('');

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      await new Promise((r) => setTimeout(r, 15));
      return new Response(JSON.stringify({ items: ['a', 'b'] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const target: string[] = [];
    const store = createLazyAssetStore<string[]>(
      ['https://example.test/items.json'],
      ([payload]) => {
        target.splice(0, target.length, ...(payload?.items ?? []));
        return target;
      },
      () => target
    );

    const [res1, res2, res3] = await Promise.all([
      store.ensureLoaded(),
      store.ensureLoaded(),
      store.ensureLoaded(),
    ]);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(store.isLoaded()).toBe(true);
    expect(store.getError()).toBeNull();
    expect(res1).toBe(target);
    expect(res2).toEqual(['a', 'b']);
    expect(res3).toEqual(['a', 'b']);

    // Already loaded -> should not re-fetch
    await store.ensureLoaded();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('rejects non-OK HTTP responses and null payloads without latching loaded=true, then recovers on retry', async () => {
    const { createLazyAssetStore } = await import('../utils/lazyDataLoader');

    let phase: 'http-503' | 'null-json' | 'ok' = 'http-503';
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      if (phase === 'http-503') {
        return new Response('Service Unavailable', { status: 503, statusText: 'Service Unavailable' });
      }
      if (phase === 'null-json') {
        return new Response('null', {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify([{ id: 'kongo' }]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const items: Array<{ id: string }> = [];
    const store = createLazyAssetStore(
      ['https://example.test/resilient.json'],
      ([payload]) => {
        items.splice(0, items.length, ...payload);
        return items;
      },
      () => items
    );

    // 1. Non-OK HTTP 503
    await store.ensureLoaded();
    expect(store.isLoaded()).toBe(false);
    expect(store.getError()?.message).toContain('503');
    expect(items).toHaveLength(0);

    // 2. Null JSON payload
    phase = 'null-json';
    await store.ensureLoaded();
    expect(store.isLoaded()).toBe(false);
    expect(store.getError()?.message).toContain('null');

    // 3. Recovery via retry()
    phase = 'ok';
    const recovered = await store.retry();
    expect(fetchSpy).toHaveBeenCalledTimes(3);
    expect(store.isLoaded()).toBe(true);
    expect(store.getError()).toBeNull();
    expect(recovered).toEqual([{ id: 'kongo' }]);
  });

  it('updates useLoaded() and useStatus() subscribers across failure and retry recovery', async () => {
    const { createLazyAssetStore } = await import('../utils/lazyDataLoader');

    let shouldFail = true;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      if (shouldFail) {
        return new Response('Not Found', { status: 404, statusText: 'Not Found' });
      }
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    let state = { ok: false };
    const store = createLazyAssetStore(
      ['https://example.test/status-hook.json'],
      ([payload]) => {
        state = payload;
        return state;
      },
      () => state
    );

    const HookProbe = () => {
      const loaded = store.useLoaded();
      const status = store.useStatus();
      return (
        <div>
          <span data-testid="hook-loaded">{String(loaded)}</span>
          <span data-testid="status-loaded">{String(status.loaded)}</span>
          <span data-testid="status-error">{status.error ? status.error.message : 'none'}</span>
          <button type="button" onClick={() => void status.retry()}>
            Retry Asset
          </button>
        </div>
      );
    };

    render(<HookProbe />);

    await waitFor(() => {
      expect(screen.getByTestId('status-error').textContent).toContain('404');
    });
    expect(screen.getByTestId('hook-loaded').textContent).toBe('false');
    expect(screen.getByTestId('status-loaded').textContent).toBe('false');

    shouldFail = false;
    fireEvent.click(screen.getByRole('button', { name: 'Retry Asset' }));

    await waitFor(() => {
      expect(screen.getByTestId('status-loaded').textContent).toBe('true');
      expect(screen.getByTestId('hook-loaded').textContent).toBe('true');
      expect(screen.getByTestId('status-error').textContent).toBe('none');
    });
  });

  it('preserves exported container references when externalized JSON stores hydrate', async () => {
    mockLocalJsonFetch();

    const archival = await import('../data/archivalCartographyData');
    const castas = await import('../data/castasArchive');
    const landmarks = await import('../data/countryLandmarkImages');
    const onboarding = await import('../data/onboardingTranslations');

    const platesRef = archival.HISTORICAL_MAP_PLATES;
    const entitiesRef = archival.PRE_COLONIAL_ENTITIES;
    const castasRef = castas.CASTAS_ARCHIVE_ITEMS;
    const landmarksRef = landmarks.COUNTRY_LANDMARK_IMAGES;
    const onboardingRef = onboarding.ONBOARDING_TRANSLATIONS;

    await Promise.all([
      archival.ensureArchivalCartographyLoaded(),
      castas.ensureCastasArchiveLoaded(),
      landmarks.ensureCountryLandmarkImagesLoaded(),
      onboarding.ensureOnboardingTranslationsLoaded(),
    ]);

    expect(archival.isArchivalCartographyLoaded()).toBe(true);
    expect(archival.HISTORICAL_MAP_PLATES).toBe(platesRef);
    expect(archival.HISTORICAL_MAP_PLATES.length).toBeGreaterThanOrEqual(15);
    expect(archival.PRE_COLONIAL_ENTITIES).toBe(entitiesRef);
    expect(archival.PRE_COLONIAL_ENTITIES.length).toBeGreaterThanOrEqual(10);

    expect(castas.isCastasArchiveLoaded()).toBe(true);
    expect(castas.CASTAS_ARCHIVE_ITEMS).toBe(castasRef);
    expect(castas.CASTAS_ARCHIVE_ITEMS.length).toBeGreaterThanOrEqual(30);

    expect(landmarks.isCountryLandmarkImagesLoaded()).toBe(true);
    expect(landmarks.COUNTRY_LANDMARK_IMAGES).toBe(landmarksRef);
    expect(landmarks.getCountryLandmarkImage('NGA').country).toBeTruthy();

    expect(onboarding.isOnboardingTranslationsLoaded()).toBe(true);
    expect(onboarding.ONBOARDING_TRANSLATIONS).toBe(onboardingRef);
    expect(onboarding.ONBOARDING_TRANSLATIONS.en).toBeTruthy();
  });

  it('hydrates externalized slaveTradeIllustrationsBase, unescoHeritageRegistry, and atlanticNaturalEarthPaths stores and prefers WebP archive fallbacks', async () => {
    mockLocalJsonFetch();

    const illustrations = await import('../data/slaveTradeIllustrations');
    const unesco = await import('../data/unescoHeritageRegistry');
    const atlantic = await import('../components/slaveVoyages/atlanticNaturalEarthPaths');
    const { getAssetCandidateUrls } = await import('../utils/assetPath');

    const baseRef = illustrations.BASE_SLAVE_TRADE_ILLUSTRATIONS;
    const allRef = illustrations.SLAVE_TRADE_ILLUSTRATIONS;
    const unescoRef = unesco.INITIAL_UNESCO_HERITAGE_SITES;
    const atlanticRef = atlantic.ATLANTIC_NATURAL_EARTH_PATHS;

    await Promise.all([
      illustrations.ensureSlaveTradeIllustrationsHydrated(),
      unesco.ensureUnescoHeritageSitesLoaded(),
      atlantic.ensureAtlanticPathsLoaded(),
    ]);

    expect(illustrations.isSlaveTradeIllustrationsHydrated()).toBe(true);
    expect(illustrations.BASE_SLAVE_TRADE_ILLUSTRATIONS).toBe(baseRef);
    expect(illustrations.BASE_SLAVE_TRADE_ILLUSTRATIONS).toHaveLength(15);
    expect(illustrations.SLAVE_TRADE_ILLUSTRATIONS).toBe(allRef);
    expect(illustrations.SLAVE_TRADE_ILLUSTRATIONS.length).toBeGreaterThanOrEqual(1220);

    expect(unesco.isUnescoHeritageSitesLoaded()).toBe(true);
    expect(unesco.INITIAL_UNESCO_HERITAGE_SITES).toBe(unescoRef);
    expect(unesco.INITIAL_UNESCO_HERITAGE_SITES.length).toBeGreaterThan(50);

    expect(atlantic.isAtlanticPathsLoaded()).toBe(true);
    expect(atlantic.ATLANTIC_NATURAL_EARTH_PATHS).toBe(atlanticRef);
    expect(atlantic.NATURAL_EARTH_SOUTH_AMERICA_PATH).toBeTruthy();

    const candidates = getAssetCandidateUrls('https://si.regeneratedidentities.org/project/DataFiles/SI-OB-7/7-4.jpg');
    expect(candidates.some((u) => u.endsWith('/assets/archives/SI-OB-7.webp'))).toBe(true);
  });

  it('scales UnifiedInspectorDrawer GDP per capita cleanly and refuses fabricated metric defaults when null', async () => {
    const { UnifiedInspectorDrawer } = await import('../components/UnifiedInspectorDrawer');
    const { atlas } = await import('../data/atlas-store');

    const getEntitySpy = vi.spyOn(atlas, 'getEntity').mockReturnValue({
      id: 'TST',
      iso2: 'TS',
      name: 'Testlandia',
      officialName: 'Republic of Testlandia',
      capital: 'Test City',
      region: 'Western Africa',
      subregion: 'Western Africa',
      landAreaKm2: 0,
      incomeLevel: '',
      governmentType: '',
      languages: { official: [] },
      currency: { code: 'TST', name: 'Test', symbol: 'T' },
      coordinates: [0, 0],
      blocs: [],
      facts: {}
    } as unknown as ReturnType<typeof atlas.getEntity>);

    const getValSpy = vi.spyOn(atlas, 'getIndicatorValue').mockImplementation((_id, indId) => {
      if (indId === 'SP.POP.TOTL') return 10; // 10 million
      if (indId === 'NY.GDP.MKTP.CD') return 25; // $25 billion -> $2,500 per capita
      return null;
    });

    try {
      render(
        <UnifiedInspectorDrawer
          entityId="TST"
          isOpen={true}
          onClose={vi.fn()}
          onOpenDossier={vi.fn()}
        />
      );

      expect(screen.getByText('$2,500')).toBeTruthy();
      expect(screen.getAllByText('N/A').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('Undocumented').length).toBeGreaterThanOrEqual(1);
      expect(screen.queryByText('64.2 yrs')).toBeNull();
      expect(screen.queryByText('0.540')).toBeNull();
    } finally {
      getEntitySpy.mockRestore();
      getValSpy.mockRestore();
    }
  });

  it('supports unpinExtendedOfflineArchive and getStorageEstimate resilience cleanly', async () => {
    const {
      getExtendedArchivePinStatus,
      unpinExtendedOfflineArchive,
      getStorageEstimate
    } = await import('../utils/offlineArchivePin');

    const origCaches = window.caches;
    const deleteSpy = vi.fn().mockResolvedValue(true);
    const openSpy = vi.fn().mockResolvedValue({
      match: vi.fn().mockResolvedValue(undefined),
      put: vi.fn().mockResolvedValue(undefined)
    });

    Object.defineProperty(window, 'caches', {
      configurable: true,
      value: { open: openSpy, delete: deleteSpy }
    });

    const origEstimate = navigator.storage?.estimate;
    Object.defineProperty(navigator, 'storage', {
      configurable: true,
      value: {
        estimate: vi.fn().mockResolvedValue({ usage: 10 * 1024 * 1024, quota: 256 * 1024 * 1024 })
      }
    });

    try {
      const status = await getExtendedArchivePinStatus();
      expect(status.supported).toBe(true);
      expect(status.isPinned).toBe(false);

      const deleted = await unpinExtendedOfflineArchive();
      expect(deleted).toBe(true);
      expect(deleteSpy).toHaveBeenCalledWith('afriata-pinned-archive');

      const est = await getStorageEstimate();
      expect(est).toEqual({ usageMB: 10, quotaMB: 256 });
    } finally {
      Object.defineProperty(window, 'caches', { configurable: true, value: origCaches });
      if (origEstimate) {
        Object.defineProperty(navigator, 'storage', { configurable: true, value: { estimate: origEstimate } });
      }
    }
  });

  it('filters invalid URL ISO3 codes with visible alert banner and surfaces PPP ICP attribution in CompareView', async () => {
    const { CompareView } = await import('../views/CompareView');

    render(
      <CompareView
        onSelectCountry={vi.fn()}
        initialCountries={['NGA', 'BADISO', 'EGY']}
      />
    );

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain('BADISO');

    const pppBtn = screen.getByRole('button', { name: /PPP Int'l/i });
    fireEvent.click(pppBtn);

    expect(screen.getAllByText(/Derived \(World Bank ICP 2021\)/i).length).toBeGreaterThanOrEqual(1);
  });

  it('exports pure numeric cells paired with companion *_Status columns in exportCountriesToCsv', async () => {
    const { exportCountriesToCsv } = await import('../utils/exportUtils');
    let capturedBlob: Blob | null = null;
    const origCreateObjectUrl = URL.createObjectURL;
    const origRevokeObjectUrl = URL.revokeObjectURL;

    URL.createObjectURL = vi.fn((blob: Blob | MediaSource) => {
      if (blob instanceof Blob) {
        capturedBlob = blob;
      }
      return 'blob:afriata-test-csv';
    });
    URL.revokeObjectURL = vi.fn();

    const origCreateElement = document.createElement.bind(document);
    const createSpy = vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
      const el = origCreateElement(tagName);
      if (tagName.toLowerCase() === 'a') {
        vi.spyOn(el as HTMLAnchorElement, 'click').mockImplementation(() => {});
      }
      return el;
    });

    try {
      exportCountriesToCsv(['SP.POP.TOTL']);
      expect(capturedBlob).not.toBeNull();
      const capturedCsv = await (capturedBlob as unknown as Blob).text();
      expect(capturedCsv).toContain('# Epistemic Flags: Numeric values remain pure floats; companion *_Status columns');
      expect(capturedCsv).toContain('"SP.POP.TOTL_Status"');
      expect(capturedCsv).toMatch(/\[SP\.POP\.TOTL\][^"]*","SP\.POP\.TOTL_Status"/);
      expect(capturedCsv).not.toMatch(/\[(?:estimated|derived|forecast)\]/i);
    } finally {
      createSpy.mockRestore();
      URL.createObjectURL = origCreateObjectUrl;
      URL.revokeObjectURL = origRevokeObjectUrl;
    }
  });

  it('builds escaped BibTeX, RIS, and CSL-JSON citations for analytical dataset slices', () => {
    const slice = {
      id: 'NY.GDP.MKTP.CD_2024',
      title: 'GDP & Trade: 50% Coverage',
      indicatorCodes: ['NY.GDP.MKTP.CD', 'SP.POP.TOTL'],
      entityIds: ['NGA', 'KEN'],
      preferredSource: 'World Bank WDI',
      sourceDataset: 'WDI_2024',
      hashFragment: 'analytics',
      accessYear: 2026,
    };

    const bib = buildDatasetSliceBibTeX(slice);
    expect(bib).toContain('@dataset{afriata_ny_gdp_mktp_cd_2024_2026');
    expect(bib).toContain('GDP \\& Trade: 50\\% Coverage');
    expect(bib).toContain('10.6084/m9.figshare.34065711');

    const ris = buildDatasetSliceRIS(slice);
    expect(ris).toContain('TY  - DATA');
    expect(ris).toContain('TI  - GDP & Trade: 50% Coverage');
    expect(ris).toContain('DO  - 10.6084/m9.figshare.34065711');

    const csl = buildDatasetSliceCSLJSON(slice);
    expect(csl).toHaveLength(1);
    expect(csl[0].DOI).toBe('10.6084/m9.figshare.34065711');
    expect(csl[0].issued['date-parts']).toEqual([[2026]]);
  });

  it('omits synthetic fallback literals in ThematicPillarBottomSection when entity facts are absent', async () => {
    mockLocalJsonFetch();
    const { ThematicPillarBottomSection } = await import('../components/ThematicPillarBottomSection');
    const { LanguageProvider } = await import('../i18n/LanguageContext');
    const minimalEntity = {
      id: 'ZZZ_UNINDEXED',
      iso2: 'ZZ',
      name: 'Testlandia',
      region: 'Western Africa' as const,
      subregion: 'Western Africa',
      capital: '',
      landAreaKm2: 0,
      geographicType: 'coastal' as const,
      blocs: [],
      languages: { official: ['English'], major: ['English'], count: 1 },
      flagUrl: '',
      governmentType: '',
      independenceYear: '',
    };

    const { rerender } = render(
      <LanguageProvider>
        <ThematicPillarBottomSection
          activePillar="geography"
          currentEntity={minimalEntity as any}
          onSelectCountry={vi.fn()}
        />
      </LanguageProvider>
    );
    await screen.findByText(/Geography, Borders & Spatial Profile of Testlandia/i);
    expect(screen.queryByText('28.5%')).toBeNull();
    expect(screen.queryByText('38.2%')).toBeNull();

    rerender(
      <LanguageProvider>
        <ThematicPillarBottomSection
          activePillar="climate"
          currentEntity={minimalEntity as any}
          onSelectCountry={vi.fn()}
        />
      </LanguageProvider>
    );
    expect(await screen.findByText(/Mean Temp —/i)).toBeTruthy();
    expect(screen.queryByText(/27°C/i)).toBeNull();

    rerender(
      <LanguageProvider>
        <ThematicPillarBottomSection
          activePillar="people"
          currentEntity={minimalEntity as any}
          onSelectCountry={vi.fn()}
        />
      </LanguageProvider>
    );
    await screen.findByText(/Demographics, Youth & Human Capital in Testlandia/i);
    expect(screen.queryByText('52.0%')).toBeNull();
    expect(screen.queryByText('65.8 Years')).toBeNull();
    expect(screen.queryByText('74.2%')).toBeNull();
  });

  it('traps Tab focus inside MobileCountryPeekSheet when active', async () => {
    const { MobileCountryPeekSheet } = await import('../components/MobileCountryPeekSheet');
    render(
      <div>
        <button type="button" data-testid="outside-trigger">Outside</button>
        <MobileCountryPeekSheet
          countryId="NGA"
          isOpen={true}
          onClose={vi.fn()}
          onOpenDossier={vi.fn()}
        />
      </div>
    );

    const dialog = screen.getByRole('dialog');
    const buttons = Array.from(dialog.querySelectorAll<HTMLButtonElement>('button:not([disabled])'));
    expect(buttons.length).toBeGreaterThanOrEqual(2);
    // jsdom reports getClientRects().length === 0 unless mocked, so verify keydown listener wires cleanly
    const rectSpy = vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue([{ width: 10, height: 10 }] as unknown as DOMRectList);
    try {
      const lastBtn = buttons[buttons.length - 1];
      lastBtn.focus();
      expect(document.activeElement).toBe(lastBtn);
      fireEvent.keyDown(document, { key: 'Tab', bubbles: true });
      expect(dialog.contains(document.activeElement)).toBe(true);
      expect(document.activeElement).toBe(buttons[0]);
    } finally {
      rectSpy.mockRestore();
    }
  });

  it('sanitizes unsafe SVG scripts and event attributes while preserving style blocks when requested', () => {
    const dirtySvg = `<svg viewBox="0 0 100 100" onload="alert(1)"><style>.c{fill:red}</style><script>alert(2)</script><circle cx="50" cy="50" r="10" onclick="alert(3)"/></svg>`;
    const cleanSvg = sanitizeSvgMarkup(dirtySvg, { preserveStyleElement: true });
    expect(cleanSvg).toContain('<style>');
    expect(cleanSvg).not.toContain('<script');
    expect(cleanSvg).not.toContain('onload');
    expect(cleanSvg).not.toContain('onclick');
  });
});




