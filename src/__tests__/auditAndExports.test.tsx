// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve as pathResolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LanguageProvider } from '../i18n/LanguageContext';
import { LANGUAGE_OPTIONS } from '../i18n/languages';
import { loadLocaleTranslations } from '../i18n/translations';
import { DensityProvider } from '../contexts/DensityContext';
import { SavedEntitiesProvider } from '../contexts/SavedEntitiesContext';
import { PreferencesDropdown } from '../components/PreferencesDropdown';
import { NavigationDrawer } from '../components/NavigationDrawer';
import { UnifiedInspectorDrawer } from '../components/UnifiedInspectorDrawer';
import { UnescoSiteDetailModal } from '../components/cartography/UnescoSiteDetailModal';
import WorkingPapersModalDefault, { WorkingPapersModal } from '../components/WorkingPapersModal';
import AcademicExportModalDefault, { AcademicExportModal } from '../components/AcademicExportModal';
import AkpCatalogueModalDefault, { AkpCatalogueModal } from '../components/AkpCatalogueModal';
import { ProvenanceQualityView } from '../views/ProvenanceQualityView';
import { ResearchReportsDirectoryView } from '../views/ResearchReportsDirectoryView';
import { UniversalStyleGuideView } from '../views/UniversalStyleGuideView';
import { PrivacySectionView } from '../views/PrivacySectionView';
import { LanguagesView } from '../views/LanguagesView';
import {
  getAllReports,
  getCategorizedReports,
  getUnifiedWorkingPaperEntries,
} from '../data/reportsDataLoader';
import {
  ensureDoiConcordanceLoaded,
  getVerifiedPublicationUrl,
  importUserConcordanceJson,
  clearUserConcordanceOverrides,
} from '../data/reportDoiConcordance';
import type { UnescoSiteMetadata } from '../data/slaveTradeIllustrations';
import {
  extractDoiFromCitationOrFallback,
  formatLocalizedReportDate,
  localizeReportNavBadge,
  localizeSeriesNumber,
  toCanonicalReportId,
} from '../utils/reportLocalization';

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

beforeAll(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });
  }
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
  if (typeof globalThis.IntersectionObserver === 'undefined') {
    globalThis.IntersectionObserver = class IntersectionObserver {
      readonly root = null;
      readonly rootMargin = '0px';
      readonly thresholds: ReadonlyArray<number> = [0];
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    };
  }
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
  clearUserConcordanceOverrides();
  document.documentElement.classList.remove('density-standard', 'density-analytical', 'density-editorial');
  delete document.documentElement.dataset.density;
});

describe('Audit Specification, Density Wiring, i18n Parity & Scholarly Modals', () => {
  describe('Accessibility & Dialog/Menu Semantics', () => {
    it('renders localized French preferences dialog with aria-haspopup, theme & density pressed states', async () => {
      mockLocalJsonFetch();
      localStorage.setItem('atlas_language_v1', 'fr');
      const onToggleTheme = vi.fn();

      render(
        <DensityProvider>
          <LanguageProvider>
            <PreferencesDropdown
              theme="light"
              onToggleTheme={onToggleTheme}
              onSelectTab={vi.fn()}
            />
          </LanguageProvider>
        </DensityProvider>
      );

      const trigger = screen.getByRole('button');
      expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
      fireEvent.click(trigger);

      await waitFor(() => {
        const dialog = screen.getByRole('dialog', { name: "Préférences de l'Atlas" });
        expect(dialog.textContent).toContain("Densité d'information");
      });

      const analyticalBtn = screen.getByRole('button', { name: /Analytique/i });
      fireEvent.click(analyticalBtn);
      expect(analyticalBtn.getAttribute('aria-pressed')).toBe('true');
      expect(localStorage.getItem('atlas_density')).toBe('analytical');

      const darkBtn = screen.getByRole('button', { name: /Mode Nuit/i });
      expect(darkBtn.getAttribute('aria-pressed')).toBe('false');
      fireEvent.click(darkBtn);
      expect(onToggleTheme).toHaveBeenCalledTimes(1);
    });

    it('renders mobile NavigationDrawer as modal dialog and dismisses on Escape', () => {
      mockLocalJsonFetch();
      const onCloseMobile = vi.fn();
      render(
        <LanguageProvider>
          <NavigationDrawer
            currentTab="overview"
            onSelectTab={vi.fn()}
            isDesktopOpen={true}
            isMobileOpen={true}
            onCloseMobile={onCloseMobile}
          />
        </LanguageProvider>
      );

      const mobileDialog = screen.getByRole('dialog', { name: 'Navigation Menu' });
      expect(mobileDialog.getAttribute('aria-modal')).toBe('true');

      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCloseMobile).toHaveBeenCalledTimes(1);
    });

    it('renders UnifiedInspectorDrawer with selectable region semantics and Escape dismissal', () => {
      mockLocalJsonFetch();
      const onClose = vi.fn();
      render(
        <UnifiedInspectorDrawer
          entityId="GHA"
          isOpen={true}
          onClose={onClose}
          onOpenDossier={vi.fn()}
        />
      );

      const drawer = screen.getByRole('region', { name: /Tactical Inspector for Ghana/i });
      expect(drawer.getAttribute('tabindex')).toBe('-1');
      expect(drawer.className).toContain('select-text');

      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('renders UnescoSiteDetailModal with async image decoding and zero-pill header metadata', () => {
      const sampleSite: UnescoSiteMetadata = {
        idNumber: 34,
        site: 'Forts and Castles, Volta, Greater Accra, Central and Western Regions',
        category: 'Cultural',
        criteriaTxt: '(vi)',
        dateInscribed: 1979,
        states: 'Ghana',
        region: 'Africa',
        entityId: 'GHA',
        imageUrl: 'https://whc.unesco.org/uploads/sites/site_34.jpg',
        shortDescription: 'Coastal trading forts constructed along the Gold Coast.',
      };

      render(<UnescoSiteDetailModal site={sampleSite} onClose={vi.fn()} />);

      const dialog = screen.getByRole('dialog', { name: sampleSite.site });
      expect(dialog).toBeTruthy();

      const img = screen.getByAltText(sampleSite.site) as HTMLImageElement;
      expect(img.getAttribute('decoding')).toBe('async');

      const whcLabel = screen.getByText('UNESCO WHC #34');
      expect(whcLabel.parentElement?.className).not.toContain('rounded-full');
    });
  });

  describe('Density-Wired Views', () => {
    it.each([
      ['standard'],
      ['analytical'],
      ['editorial'],
    ] as const)('applies data-density="%s" across views and languages observatory', (mode) => {
      mockLocalJsonFetch();
      localStorage.setItem('atlas_density', mode);

      const { unmount } = render(
        <DensityProvider>
          <LanguageProvider>
            <ProvenanceQualityView />
            <ResearchReportsDirectoryView onSelectReport={vi.fn()} />
            <UniversalStyleGuideView onNavigateTab={vi.fn()} />
            <PrivacySectionView onBackToOverview={vi.fn()} onNavigateTab={vi.fn()} />
            <LanguagesView onSelectCountry={vi.fn()} />
          </LanguageProvider>
        </DensityProvider>
      );

      const sections = [
        screen.getByRole('region', { name: 'Data Pipeline Provenance and Methodology Subsystem' }),
        screen.getByRole('region', { name: 'African Research and Analytical Reports Directory' }),
        screen.getByRole('region', { name: 'Universal Style Guide and Living Systems Matrix' }),
        screen.getByRole('region', { name: 'Legal Governance Privacy and Academic Protocol' }),
        screen.getByRole('region', { name: 'Languages and Linguistics of Africa Observatory' }),
      ];

      for (const section of sections) {
        expect(section.getAttribute('data-density')).toBe(mode);
        expect(section.className).toContain('density-section');
      }

      unmount();
    });
  });

  describe('15-Locale Parity & French Lexicon Polish', () => {
    it('maintains 100% translation key parity and prefs.* coverage across all 15 supported locales', async () => {
      const fetchSpy = mockLocalJsonFetch();
      try {
        expect(LANGUAGE_OPTIONS).toHaveLength(15);
        const enDict = await loadLocaleTranslations('en');
        const enKeys = Object.keys(enDict).sort();

        const requiredPrefsKeys = [
          'prefs.aria_label',
          'prefs.title',
          'prefs.subtitle',
          'prefs.theme',
          'prefs.theme_light',
          'prefs.theme_dark',
          'prefs.density',
          'prefs.density_standard',
          'prefs.density_standard_desc',
          'prefs.density_analytical',
          'prefs.density_analytical_desc',
          'prefs.density_editorial',
          'prefs.density_editorial_desc',
        ] as const;

        for (const option of LANGUAGE_OPTIONS) {
          const dict = await loadLocaleTranslations(option.code);
          expect(Object.keys(dict).sort(), `Key parity mismatch for locale ${option.code}`).toEqual(enKeys);

          for (const prefKey of requiredPrefsKeys) {
            expect(typeof dict[prefKey]).toBe('string');
            expect(dict[prefKey].trim().length, `Empty ${prefKey} in ${option.code}`).toBeGreaterThan(0);
          }
        }

        const frDict = await loadLocaleTranslations('fr');
        expect(frDict['nav.docs']).toBe('Documentation et Guides');
        expect(frDict['tab.provenance']).toBe('Provenance et Sources');
      } finally {
        fetchSpy.mockRestore();
      }
    });
  });

  describe('Scholarly Modals, Concordance Registry & Zero-Pill Checks', () => {
    it('loads categorized reports, working papers, and resolves curated DOI concordance URLs', async () => {
      const fetchSpy = mockLocalJsonFetch();
      try {
        await ensureDoiConcordanceLoaded();
        const allReports = getAllReports();
        const categories = getCategorizedReports();
        const papers = getUnifiedWorkingPaperEntries();

        expect(Object.keys(allReports).length).toBeGreaterThanOrEqual(10);
        expect(categories.length).toBe(5);
        expect(papers.length).toBeGreaterThan(0);

        const verified = getVerifiedPublicationUrl('report-ancestry-ideology-underdevelopment');
        expect(verified.isVerified).toBe(true);
        expect(verified.doi).toBe('10.1257/aer.101.7.3221');
        expect(verified.source).toBe('Curated Concordance');

        const imported = importUserConcordanceJson(
          JSON.stringify([{ id: 'custom-test-paper', title: 'Test Synthesis', doi: '10.1000/test-doi' }])
        );
        expect(imported.success).toBe(true);
        expect(getVerifiedPublicationUrl('custom-test-paper').doi).toBe('10.1000/test-doi');
      } finally {
        fetchSpy.mockRestore();
      }
    });

    it('renders dual-exported WorkingPapersModal, AcademicExportModal, and AkpCatalogueModal with density classes and zero static metadata pills', () => {
      mockLocalJsonFetch();

      expect(WorkingPapersModalDefault).toBe(WorkingPapersModal);
      expect(AcademicExportModalDefault).toBe(AcademicExportModal);
      expect(AkpCatalogueModalDefault).toBe(AkpCatalogueModal);

      render(
        <DensityProvider>
          <SavedEntitiesProvider>
            <WorkingPapersModal isOpen={true} onClose={vi.fn()} />
            <AcademicExportModal isOpen={true} onClose={vi.fn()} />
            <AkpCatalogueModal isOpen={true} onClose={vi.fn()} />
          </SavedEntitiesProvider>
        </DensityProvider>
      );

      expect(screen.getByRole('heading', { name: /Afriata Working Paper & Policy Brief Series/i })).toBeTruthy();
      expect(screen.getByRole('heading', { name: /Cite this Research Platform & Cartography/i })).toBeTruthy();
      expect(screen.getByRole('heading', { name: /European Commission AKP Data Registry/i })).toBeTruthy();

      const datasetsMeta = screen.getByText(/241 Datasets/);
      expect(datasetsMeta.className).not.toContain('rounded-full');

      expect(document.querySelector('.density-prose')).toBeTruthy();
      expect(document.querySelector('.density-card')).toBeTruthy();
      expect(document.querySelector('.density-grid')).toBeTruthy();
    });

    it('localizes report metadata, Figshare paper DOIs, ISO/month dates, and canonical aliases cleanly', () => {
      expect(toCanonicalReportId('report-bantu-expansion-genomics')).toBe('rep-bantu-expansion-genomics');
      expect(toCanonicalReportId('rep-economics-europe-atlantic-2026')).toBe('wkp-economics-europe-atlantic-2026');

      expect(
        extractDoiFromCitationOrFallback(
          'Correia, Z. F. (2026). Atlantic Slavery, European Development. https://doi.org/10.6084/m9.figshare.34063314.'
        )
      ).toBe('10.6084/m9.figshare.34063314');
      expect(extractDoiFromCitationOrFallback('No external identifier present')).toBe('10.6084/m9.figshare.34065711');

      const frIsoDate = formatLocalizedReportDate('2026-03-15', 'fr');
      expect(frIsoDate).toContain('2026');
      expect(frIsoDate).not.toBe('2026-03-15');

      const ptMonthYear = formatLocalizedReportDate('October 2025', 'pt');
      expect(ptMonthYear.toLowerCase()).toContain('outubro');

      const lookupMock = (key: string, fb?: string | Record<string, string | number>, params?: Record<string, string | number>) => {
        const dict: Record<string, string> = {
          'wp.series.working_paper': 'Document de travail Afriata n° {n}',
          'wp.series.wp_badge': 'Doc. de travail n° {n}',
          'nav_badge.archaeogenomics': 'Archéogénomique',
        };
        let out = dict[key] || (typeof fb === 'string' ? fb : key);
        const vars = typeof fb === 'object' ? fb : params;
        if (vars) {
          for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v));
        }
        return out;
      };

      expect(localizeSeriesNumber('Afriata Working Paper No. 08', lookupMock)).toBe('Document de travail Afriata n° 08');
      expect(localizeReportNavBadge('Working Paper No. 08', lookupMock)).toBe('Doc. de travail n° 08');
      expect(localizeReportNavBadge('Archaeogenomics', lookupMock)).toBe('Archéogénomique');
    });
  });
});
