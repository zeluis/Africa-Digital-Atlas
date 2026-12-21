// Guard unit tests against accidentally hitting a live local dev server (e.g. port 3000)
// that exists in local development but never exists in GitHub Actions CI.
const originalFetch = globalThis.fetch;

if (typeof originalFetch === 'function') {
  const guardedFetch: typeof fetch = async (input, init) => {
    const url =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.href
          : typeof input === 'object' && input !== null && 'url' in input
            ? String((input as Request).url)
            : '';

    if (/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\//i.test(url)) {
      throw new TypeError(
        `Unmocked localhost fetch in unit test: ${url}. Use mockLocalJsonFetch() or vi.spyOn(globalThis, 'fetch').`
      );
    }
    return originalFetch(input, init);
  };

  globalThis.fetch = guardedFetch;
}

// Pre-seed English content namespace overlays so Vitest renders extracted prose
// synchronously without attempting localhost asset fetches.
import { seedContentNamespaceForTest } from '../i18n/contentLoader';
import indicatorsEn from '../i18n/content/indicators/en.json';
import reportsEn from '../i18n/content/reports/en.json';
import editorialEn from '../i18n/content/editorial/en.json';

seedContentNamespaceForTest('indicators', 'en', indicatorsEn);
seedContentNamespaceForTest('reports', 'en', reportsEn);
seedContentNamespaceForTest('editorial', 'en', editorialEn);

import { seedMethodologyDetailsForTest } from '../data/methodologyDossierData';
import methodologyDossierDetails from '../data/methodologyDossierDetails.json';
seedMethodologyDetailsForTest(methodologyDossierDetails as Parameters<typeof seedMethodologyDetailsForTest>[0]);

import { seedStaticAudioClipsForTest } from '../data/staticAfricanAudioClips';
import staticAudioClipsJson from '../data/staticAfricanAudioClips.json';
seedStaticAudioClipsForTest(staticAudioClipsJson as Parameters<typeof seedStaticAudioClipsForTest>[0]);

import { seedNauticalPortsForTest } from '../components/cartography/nauticalPortsData';
import nauticalPortsJson from '../components/cartography/nauticalPortsData.json';
seedNauticalPortsForTest(nauticalPortsJson as Parameters<typeof seedNauticalPortsForTest>[0]);

import { seedReportSummariesForTest } from '../data/reportsData';
import reportSummariesJson from '../data/reportsDataSummaries.json';
seedReportSummariesForTest(reportSummariesJson as Record<string, string>);

