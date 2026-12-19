// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { ProgressiveImage } from '../components/common/ProgressiveImage';
import { getAssetCandidateUrls } from '../utils/assetPath';
import en from '../i18n/locales/en';
import fr from '../i18n/locales/fr';
import pt from '../i18n/locales/pt';
import es from '../i18n/locales/es';
import de from '../i18n/locales/de';
import itDict from '../i18n/locales/it';
import nl from '../i18n/locales/nl';
import ar from '../i18n/locales/ar';
import am from '../i18n/locales/am';
import ha from '../i18n/locales/ha';
import ig from '../i18n/locales/ig';
import yo from '../i18n/locales/yo';
import wo from '../i18n/locales/wo';
import zu from '../i18n/locales/zu';
import xh from '../i18n/locales/xh';

const LOCALE_DICTIONARIES: Record<string, Record<string, string>> = {
  en,
  fr,
  pt,
  es,
  de,
  it: itDict,
  nl,
  ar,
  am,
  ha,
  ig,
  yo,
  wo,
  zu,
  xh,
};

afterEach(() => {
  cleanup();
});

describe('15-locale i18n dictionary key parity', () => {
  const enKeys = Object.keys(en).sort();

  it('keeps identical key sets and non-empty strings across all 15 locales', () => {
    expect(Object.keys(LOCALE_DICTIONARIES)).toHaveLength(15);
    expect(enKeys.length).toBeGreaterThan(200);

    for (const [locale, dict] of Object.entries(LOCALE_DICTIONARIES)) {
      const keys = Object.keys(dict).sort();
      const missing = enKeys.filter((k) => !(k in dict));
      const extra = keys.filter((k) => !(k in en));
      const empty = keys.filter((k) => typeof dict[k] !== 'string' || dict[k].trim().length === 0);

      expect(missing, `${locale} missing keys`).toEqual([]);
      expect(extra, `${locale} extra orphan keys`).toEqual([]);
      expect(empty, `${locale} empty translation values`).toEqual([]);
    }
  });
});

describe('ProgressiveImage fallbackSrc retry chain', () => {
  it('switches to fallbackSrc candidates after primary candidates fail and reveals image on load', () => {
    const primary = 'https://example.org/primary-broken.jpg';
    const fallback = 'https://example.org/secondary-valid.jpg';
    const primaryCandidates = getAssetCandidateUrls(primary);
    const fallbackCandidates = getAssetCandidateUrls(fallback).filter(
      (url) => !primaryCandidates.includes(url)
    );

    const { container } = render(
      <ProgressiveImage
        src={primary}
        fallbackSrc={fallback}
        alt="Sample archival photograph"
      />
    );

    const img = container.querySelector('img') as HTMLImageElement;
    expect(img).not.toBeNull();
    expect(img.getAttribute('src')).toBe(primaryCandidates[0]);
    expect(img.className).toContain('opacity-0');

    for (let i = 0; i < primaryCandidates.length; i++) {
      fireEvent.error(img);
    }
    expect(fallbackCandidates.length).toBeGreaterThan(0);
    expect(img.getAttribute('src')).toBe(fallbackCandidates[0]);

    fireEvent.load(img);
    expect(img.className).toContain('opacity-100');
  });

  it('deduplicates identical primary and fallback URLs so each candidate is attempted only once', () => {
    const sameUrl = 'https://example.org/same-image.jpg';
    const primaryCandidates = getAssetCandidateUrls(sameUrl);

    const { container } = render(
      <ProgressiveImage
        src={sameUrl}
        fallbackSrc={sameUrl}
        alt="Deduplicated fallback test"
      />
    );

    const seen: string[] = [];
    for (let i = 0; i < primaryCandidates.length; i++) {
      const img = container.querySelector('img') as HTMLImageElement;
      expect(img).not.toBeNull();
      seen.push(img.getAttribute('src') || '');
      fireEvent.error(img);
    }

    expect(seen).toEqual(primaryCandidates);
    expect(container.querySelector('img')).toBeNull();
  });

  it('resets retry state when src or fallbackSrc changes', () => {
    const brokenA = 'https://example.org/broken-a.jpg';
    const brokenB = 'https://example.org/broken-b.jpg';
    const freshPrimary = 'https://example.org/fresh-primary.jpg';
    const freshFallback = 'https://example.org/fresh-fallback.jpg';
    const totalInitial = Array.from(
      new Set([...getAssetCandidateUrls(brokenA), ...getAssetCandidateUrls(brokenB)])
    ).length;

    const { container, rerender } = render(
      <ProgressiveImage
        src={brokenA}
        fallbackSrc={brokenB}
        alt="Reset retry test"
      />
    );

    let img = container.querySelector('img') as HTMLImageElement;
    for (let i = 0; i < totalInitial; i++) {
      fireEvent.error(img);
    }
    expect(container.querySelector('img')).toBeNull();

    rerender(
      <ProgressiveImage
        src={freshPrimary}
        fallbackSrc={freshFallback}
        alt="Reset retry test"
      />
    );

    img = container.querySelector('img') as HTMLImageElement;
    expect(img).not.toBeNull();
    expect(img.getAttribute('src')).toBe(getAssetCandidateUrls(freshPrimary)[0]);
  });
});
