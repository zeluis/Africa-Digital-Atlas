// @vitest-environment jsdom
import React, { Suspense } from 'react';
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, cleanup, act, waitFor } from '@testing-library/react';
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import { readFileSync, existsSync } from 'node:fs';
import { resolve as pathResolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { LanguageProvider } from '../i18n/LanguageContext';
import { DensityProvider } from '../contexts/DensityContext';
import { SavedEntitiesProvider } from '../contexts/SavedEntitiesContext';
import { ViewErrorBoundary } from '../utils/lazyWithRetry';

import OverviewView from '../views/OverviewView';
import ExploreView from '../views/ExploreView';
import SlaveTradeView from '../views/SlaveTradeView';
import IconographyView from '../views/IconographyView';
import ArchivalCartographyView from '../views/ArchivalCartographyView';
import MolecularLegaciesArticleView from '../views/MolecularLegaciesArticleView';
import AfricanDevelopmentMasterReportView from '../views/AfricanDevelopmentMasterReportView';
import RegionalView from '../views/RegionalView';
import ThematicPillarsView from '../views/ThematicPillarsView';
import AnalyticsView from '../views/AnalyticsView';
import CompareView from '../views/CompareView';
import MapView from '../views/MapView';
import LanguagesView from '../views/LanguagesView';
import HeritageView from '../views/HeritageView';
import CountryView from '../views/CountryView';
import ProvenanceQualityView from '../views/ProvenanceQualityView';
import PrivacySectionView from '../views/PrivacySectionView';
import UniversalStyleGuideView from '../views/UniversalStyleGuideView';
import EthnicTreeOfLifeView from '../views/EthnicTreeOfLifeView';
import ResearchReportsDirectoryView from '../views/ResearchReportsDirectoryView';
import ResearchReportArticleView from '../views/ResearchReportArticleView';

import EntityBlocsBrowser from '../components/EntityBlocsBrowser';
import SearchModal from '../components/SearchModal';
import MultiSourceApiHubModal from '../components/MultiSourceApiHubModal';
import OnboardingModal from '../components/OnboardingModal';
import KeyboardShortcutsModal from '../components/KeyboardShortcutsModal';
import UniversalMonographModal from '../components/UniversalMonographModal';
import CartographicColophonModal from '../components/CartographicColophonModal';
import WorkingPapersModal from '../components/WorkingPapersModal';
import AcademicExportModal from '../components/AcademicExportModal';
import MethodologyAuditModal from '../components/MethodologyAuditModal';
import AfcftaSimulatorModal from '../components/afcfta/AfcftaSimulatorModal';
import CitePublicationModal from '../components/CitePublicationModal';
import DoiVerificationModal from '../components/DoiVerificationModal';
import App from '../App';
import { RESEARCH_REPORTS } from '../data/reportsData';
import { CANONICAL_VOYAGES } from '../data/slaveVoyagesData';
import {
  ensureDetailedKingdomsLoaded,
  DETAILED_KINGDOMS_DATA,
} from '../data/preColonialKingdomsDetailed';
import {
  ensureSlaveTradeIllustrationsHydrated,
  SLAVE_TRADE_ILLUSTRATIONS,
  UnescoSiteMetadata,
} from '../data/slaveTradeIllustrations';
import { CountryFactsheetModal } from '../components/CountryFactsheetModal';
import { VoyageDossierModal } from '../components/slaveVoyages/VoyageDossierModal';
import { ArchivalLoupeModal } from '../components/slaveVoyages/ArchivalLoupeModal';
import { CompareCountrySelectorModal } from '../components/compare/CompareCountrySelectorModal';
import { AkpCatalogueModal } from '../components/AkpCatalogueModal';
import { NotebookIngestionModal } from '../components/NotebookIngestionModal';
import { HaplogroupMapperModal } from '../components/cartography/HaplogroupMapperModal';
import { KingdomDynasticTreeModal } from '../components/cartography/KingdomDynasticTreeModal';
import { KingdomArtifact3DViewerModal } from '../components/cartography/KingdomArtifact3DViewerModal';
import { ToponymConcordanceModal } from '../components/cartography/ToponymConcordanceModal';
import { UnescoSiteDetailModal } from '../components/cartography/UnescoSiteDetailModal';

function resolveLocalAssetPath(rawUrl: string): string | null {
  const cleanUrl = rawUrl.split('?')[0].split('#')[0];
  if (!cleanUrl.endsWith('.json')) return null;
  if (cleanUrl.startsWith('file://')) return fileURLToPath(cleanUrl);
  if (cleanUrl.startsWith('/@fs/')) return cleanUrl.slice(4);
  if (cleanUrl.startsWith('/src/') || cleanUrl.startsWith('/public/') || cleanUrl.startsWith('/audio/')) {
    const rel = cleanUrl.startsWith('/audio/') ? `public${cleanUrl}` : cleanUrl.slice(1);
    const full = pathResolve(process.cwd(), rel);
    return existsSync(full) ? full : null;
  }
  const baseName = cleanUrl.split('/').pop() || '';
  const dataPath = pathResolve(process.cwd(), 'src', 'data', baseName);
  if (existsSync(dataPath)) return dataPath;
  const publicDataPath = pathResolve(process.cwd(), 'public', 'data', baseName);
  if (existsSync(publicDataPath)) return publicDataPath;
  return null;
}

function Harness({ children }: { children: React.ReactNode }) {
  return (
    <ViewErrorBoundary fallbackTitle="Module Unavailable">
      <LanguageProvider>
        <MotionConfig reducedMotion="user">
          <LazyMotion features={domAnimation} strict>
            <DensityProvider>
              <SavedEntitiesProvider>
                <Suspense fallback={<div>Loading...</div>}>{children}</Suspense>
              </SavedEntitiesProvider>
            </DensityProvider>
          </LazyMotion>
        </MotionConfig>
      </LanguageProvider>
    </ViewErrorBoundary>
  );
}

describe('All Views and Modals Render Verification', () => {
  beforeEach(() => {
    if (typeof globalThis.ResizeObserver === 'undefined') {
      globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      } as unknown as typeof ResizeObserver;
    }
    if (typeof globalThis.IntersectionObserver === 'undefined') {
      globalThis.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      } as unknown as typeof IntersectionObserver;
    }
    if (typeof window.scrollTo !== 'function') {
      Object.defineProperty(window, 'scrollTo', {
        writable: true,
        configurable: true,
        value: () => {},
      });
    }
    if (typeof window.matchMedia !== 'function') {
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        configurable: true,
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
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input: RequestInfo | URL) => {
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
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    window.location.hash = '';
  });

  const noop = () => {};
  const firstReport = Object.values(RESEARCH_REPORTS)[0];

  const views: Array<[string, React.ReactNode]> = [
    ['OverviewView', <OverviewView onSelectCountry={noop} onNavigateTab={noop} />],
    ['ExploreView', <ExploreView onSelectCountry={noop} onNavigateTab={noop} />],
    ['SlaveTradeView', <SlaveTradeView onSelectCountry={noop} onNavigateTab={noop} />],
    ['SlaveTradeView (flow-map)', <SlaveTradeView initialSubTab="flow-map" onSelectCountry={noop} onNavigateTab={noop} />],
    ['SlaveTradeView (ports)', <SlaveTradeView initialSubTab="ports" onSelectCountry={noop} onNavigateTab={noop} />],
    ['SlaveTradeView (voyages)', <SlaveTradeView initialSubTab="voyages" onSelectCountry={noop} onNavigateTab={noop} />],
    ['SlaveTradeView (analytics)', <SlaveTradeView initialSubTab="analytics" onSelectCountry={noop} onNavigateTab={noop} />],
    ['SlaveTradeView (query)', <SlaveTradeView initialSubTab="query" onSelectCountry={noop} onNavigateTab={noop} />],
    ['SlaveTradeView (essays)', <SlaveTradeView initialSubTab="essays" onSelectCountry={noop} onNavigateTab={noop} />],
    ['SlaveTradeView (methodology)', <SlaveTradeView initialSubTab="methodology" onSelectCountry={noop} onNavigateTab={noop} />],
    ['IconographyView', <IconographyView onClearInitialPlate={noop} onIngestionModeChange={noop} />],
    ['ArchivalCartographyView', <ArchivalCartographyView onNavigateTab={noop} onSelectCountry={noop} />],
    ['MolecularLegaciesArticleView', <MolecularLegaciesArticleView onNavigateTab={noop} />],
    ['AfricanDevelopmentMasterReportView', <AfricanDevelopmentMasterReportView onNavigateTab={noop} />],
    ['RegionalView', <RegionalView onSelectCountry={noop} onNavigateTab={noop} />],
    ['ThematicPillarsView', <ThematicPillarsView onSelectCountry={noop} onNavigateTab={noop} />],
    ['EntityBlocsBrowser', <EntityBlocsBrowser onSelectCountry={noop} onNavigateTab={noop} />],
    ['AnalyticsView', <AnalyticsView onSelectCountry={noop} onNavigateTab={noop} />],
    ['CompareView', <CompareView onSelectCountry={noop} onNavigateTab={noop} />],
    ['MapView', <MapView onSelectCountry={noop} onNavigateTab={noop} />],
    ['LanguagesView', <LanguagesView onSelectCountry={noop} onNavigateTab={noop} />],
    ['HeritageView', <HeritageView onSelectCountry={noop} onNavigateTab={noop} />],
    ['CountryView', <CountryView entityId="NGA" onSelectCountry={noop} onSelectIndicator={noop} onNavigateTab={noop} />],
    ['ProvenanceQualityView', <ProvenanceQualityView onSelectCountry={noop} onNavigateTab={noop} />],
    ['PrivacySectionView', <PrivacySectionView onBackToOverview={noop} onNavigateTab={noop} />],
    ['UniversalStyleGuideView', <UniversalStyleGuideView onNavigateTab={noop} onOpenMonographModal={noop} />],
    ['EthnicTreeOfLifeView', <EthnicTreeOfLifeView onSelectReport={noop} />],
    ['ResearchReportsDirectoryView', <ResearchReportsDirectoryView onSelectReport={noop} />],
    ['ResearchReportArticleView', <ResearchReportArticleView reportId={firstReport.id} onBackToDirectory={noop} />],
  ];

  for (const [name, element] of views) {
    it(`renders ${name} without throwing into ViewErrorBoundary`, async () => {
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      let utils!: ReturnType<typeof render>;
      await act(async () => {
        utils = render(<Harness>{element}</Harness>);
        await new Promise((r) => setTimeout(r, 90));
      });
      const text = utils.container.textContent || '';
      const errDetail = errorSpy.mock.calls.map(c => c.map(a => a instanceof Error ? `${a.message}\n${a.stack}` : String(a)).join(' ')).join(' | ');
      expect(text, `${name} hit ViewErrorBoundary: ${errDetail}`).not.toContain('Module Unavailable');
      expect(text).not.toContain('Application Updated / Connection Interrupted');
      expect(errDetail).not.toContain('Maximum update depth exceeded');
    });
  }

  const modals: Array<[string, React.ReactNode]> = [
    ['SearchModal', <SearchModal isOpen={true} onClose={noop} onSelectCountry={noop} onSelectIndicator={noop} onSelectTab={noop} onToggleTheme={noop} />],
    ['MultiSourceApiHubModal', <MultiSourceApiHubModal isOpen={true} onClose={noop} onSelectIndicator={noop} />],
    ['OnboardingModal', <OnboardingModal isOpen={true} onClose={noop} onNavigate={noop} />],
    ['KeyboardShortcutsModal', <KeyboardShortcutsModal isOpen={true} onClose={noop} onNavigateTab={noop} onToggleTheme={noop} />],
    ['UniversalMonographModal', <UniversalMonographModal isOpen={true} onClose={noop} onNavigateTab={noop} />],
    ['CartographicColophonModal', <CartographicColophonModal isOpen={true} onClose={noop} onOpenCitationModal={noop} onOpenMethodologyAudit={noop} />],
    ['WorkingPapersModal', <WorkingPapersModal isOpen={true} onClose={noop} onOpenCitationModal={noop} onSelectReport={noop} />],
    ['AcademicExportModal', <AcademicExportModal isOpen={true} onClose={noop} title="Test" sourceContext="Test" />],
    ['MethodologyAuditModal', <MethodologyAuditModal isOpen={true} onClose={noop} onOpenCitationModal={noop} />],
    ['AfcftaSimulatorModal', <AfcftaSimulatorModal isOpen={true} onClose={noop} onSelectCountry={noop} />],
    ['CitePublicationModal (valid report)', <CitePublicationModal report={firstReport} isOpen={true} onClose={noop} />],
    ['DoiVerificationModal', <DoiVerificationModal isOpen={true} onClose={noop} />],
    ['CountryFactsheetModal', <CountryFactsheetModal entityId="NGA" isOpen={true} onClose={noop} />],
    ['VoyageDossierModal', <VoyageDossierModal voyage={CANONICAL_VOYAGES[0]} onClose={noop} />],
    ['CompareCountrySelectorModal', <CompareCountrySelectorModal isOpen={true} onClose={noop} selectedIds={['NGA', 'ZAF']} swapTargetIndex={null} onSelectCountry={noop} reducedMotion={true} />],
    ['AkpCatalogueModal', <AkpCatalogueModal isOpen={true} onClose={noop} onSelectMetric={noop} onNavigateRoute={noop} />],
    ['NotebookIngestionModal', <NotebookIngestionModal isOpen={true} onClose={noop} onIngestComplete={noop} />],
    ['HaplogroupMapperModal', <HaplogroupMapperModal isOpen={true} onClose={noop} />],
    ['ToponymConcordanceModal', <ToponymConcordanceModal onClose={noop} onLocateToponym={noop} onSelectCountry={noop} />],
  ];

  for (const [name, element] of modals) {
    it(`renders ${name} without throwing into ViewErrorBoundary`, async () => {
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      let utils!: ReturnType<typeof render>;
      await act(async () => {
        utils = render(<Harness>{element}</Harness>);
        await new Promise((r) => setTimeout(r, 60));
      });
      const text = utils.container.textContent || '';
      const errDetail = errorSpy.mock.calls.map(c => c.map(a => a instanceof Error ? `${a.message}\n${a.stack}` : String(a)).join(' ')).join(' | ');
      expect(text, `${name} hit ViewErrorBoundary: ${errDetail}`).not.toContain('Module Unavailable');
      expect(text).not.toContain('Application Updated / Connection Interrupted');
      expect(errDetail).not.toContain('Maximum update depth exceeded');
    });
  }

  it('highlights and focuses the target report card when DoiVerificationModal receives initialReportId', async () => {
    const view = render(
      <Harness>
        <DoiVerificationModal isOpen={true} onClose={noop} initialReportId={firstReport.id} />
      </Harness>
    );
    const highlighted = await waitFor(() => {
      const el = document.querySelector('[data-highlighted-report="true"]');
      expect(el).not.toBeNull();
      return el!;
    });
    expect(highlighted.getAttribute('data-report-id')).toBe(firstReport.id);
    expect(highlighted.getAttribute('aria-current')).toBe('true');
    expect(highlighted.getAttribute('tabindex')).toBe('-1');
    await waitFor(() => {
      expect(document.activeElement).toBe(highlighted);
    });

    // Simulate navigating Back from ?modal=doiVerification&report=<id> to ?modal=doiVerification
    view.rerender(
      <Harness>
        <DoiVerificationModal isOpen={true} onClose={noop} initialReportId={undefined} />
      </Harness>
    );
    await waitFor(() => {
      expect(document.querySelector('[data-highlighted-report="true"]')).toBeNull();
    });

    // Move focus elsewhere, then simulate navigating Forward back to the same report ID
    (document.activeElement as HTMLElement | null)?.blur?.();
    view.rerender(
      <Harness>
        <DoiVerificationModal isOpen={true} onClose={noop} initialReportId={firstReport.id} />
      </Harness>
    );
    const rehighlighted = await waitFor(() => {
      const el = document.querySelector('[data-highlighted-report="true"]');
      expect(el).not.toBeNull();
      return el!;
    });
    await waitFor(() => {
      expect(document.activeElement).toBe(rehighlighted);
    });
  });

  it('focuses the search input via AtlasDialog initialFocusRef in CompareCountrySelectorModal', async () => {
    render(
      <Harness>
        <CompareCountrySelectorModal
          isOpen={true}
          onClose={noop}
          selectedIds={['NGA', 'ZAF']}
          swapTargetIndex={null}
          onSelectCountry={noop}
          reducedMotion={true}
        />
      </Harness>
    );
    await waitFor(() => {
      const active = document.activeElement;
      expect(active?.tagName).toBe('INPUT');
      expect(active?.getAttribute('type')).toBe('text');
    });
  });

  it('renders hydrated ArchivalLoupeModal, KingdomDynasticTreeModal, KingdomArtifact3DViewerModal, and UnescoSiteDetailModal cleanly', async () => {
    await ensureDetailedKingdomsLoaded();
    await ensureSlaveTradeIllustrationsHydrated();
    const kingdom = Object.values(DETAILED_KINGDOMS_DATA)[0];
    const illustration = SLAVE_TRADE_ILLUSTRATIONS[0];
    const sampleUnescoSite: UnescoSiteMetadata = {
      idNumber: 26,
      site: 'Island of Gorée',
      category: 'Cultural',
      criteriaTxt: '(vi)',
      dateInscribed: 1978,
      states: 'Senegal',
      region: 'Africa',
      entityId: 'SEN',
      latitude: 14.667,
      longitude: -17.398,
    };

    expect(kingdom).toBeDefined();
    expect(illustration).toBeDefined();

    const hydratedModals: Array<[string, React.ReactNode]> = [
      ['ArchivalLoupeModal', <ArchivalLoupeModal illustration={illustration} illustrationsList={SLAVE_TRADE_ILLUSTRATIONS.slice(0, 5)} onClose={noop} />],
      ['KingdomDynasticTreeModal', <KingdomDynasticTreeModal kingdom={kingdom} onClose={noop} />],
      ['KingdomArtifact3DViewerModal', <KingdomArtifact3DViewerModal kingdom={kingdom} onClose={noop} />],
      ['UnescoSiteDetailModal', <UnescoSiteDetailModal site={sampleUnescoSite} onClose={noop} onSelectCountry={noop} />],
    ];

    for (const [name, element] of hydratedModals) {
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      let utils!: ReturnType<typeof render>;
      await act(async () => {
        utils = render(<Harness>{element}</Harness>);
        await new Promise((r) => setTimeout(r, 60));
      });
      const text = utils.container.textContent || '';
      const errDetail = errorSpy.mock.calls.map(c => c.map(a => a instanceof Error ? `${a.message}\n${a.stack}` : String(a)).join(' ')).join(' | ');
      expect(text, `${name} hit ViewErrorBoundary: ${errDetail}`).not.toContain('Module Unavailable');
      cleanup();
      errorSpy.mockRestore();
    }
  });

  const appHashes = [
    '#overview',
    '#slave-trade',
    '#slave-trade?sub=flow-map',
    '#slave-trade?sub=voyages',
    '#compare',
    '#compare?countries=NGA,GHA,KEN',
    '#analytics',
    '#countries/NGA',
    '#map',
    '#heritage',
    '#ethnic-tree',
    '#archival-cartography',
    '#languages',
    '#reports',
    '#thematic',
    '#explore',
    '#iconography',
    '#provenance',
    '#privacy',
    '#style-guide',
  ];

  for (const hash of appHashes) {
    it(`renders full <App /> cleanly at route ${hash}`, async () => {
      window.location.hash = hash;
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      let utils!: ReturnType<typeof render>;
      await act(async () => {
        utils = render(<App />);
        await new Promise((r) => setTimeout(r, 140));
      });
      const text = utils.container.textContent || '';
      const errDetail = errorSpy.mock.calls.map(c => c.map(a => a instanceof Error ? `${a.message}\n${a.stack}` : String(a)).join(' ')).join(' | ');
      expect(text, `Route ${hash} hit ViewErrorBoundary: ${errDetail}`).not.toContain('Module Unavailable');
      expect(text, `Route ${hash} hit root ErrorBoundary`).not.toContain('Unable to Initialize Atlas');
      expect(text).not.toContain('Application Updated / Connection Interrupted');
      expect(errDetail, `Route ${hash} triggered Maximum update depth`).not.toContain('Maximum update depth exceeded');
    });
  }
});
