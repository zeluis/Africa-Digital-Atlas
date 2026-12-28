import React, { useState, useEffect, useMemo, useRef } from 'react';
import { extractCspSafeSvg, CspSafeSvgResult } from '../../utils/sanitizeSvg';
import { useAdoptedCssStyleSheet } from '../../hooks/useAdoptedCssStyleSheet';
import {
  getCachedEthnicTreeSvg,
  loadSharedEthnicTreeSvg,
} from './afriataExplorerMaps';
import { ATLAS_DOI } from '../../data/platformMetadata';

export interface UseAfriataSvgAssetsParams {
  silhouetteGlowEnabled: boolean;
  activeGeoCountryId: string | null;
  activeCountrySlug: string | null;
  selectedEntityId?: string;
}

export function useAfriataSvgAssets({
  silhouetteGlowEnabled,
  activeGeoCountryId,
  activeCountrySlug,
  selectedEntityId,
}: UseAfriataSvgAssetsParams) {
  const [customSvgAsset, setCustomSvgAsset] = useState<CspSafeSvgResult | null>(() => getCachedEthnicTreeSvg());
  const [isSvgLoading, setIsSvgLoading] = useState<boolean>(() => !getCachedEthnicTreeSvg());
  const svgCanvasHostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cached = getCachedEthnicTreeSvg();
    if (cached) {
      setCustomSvgAsset(prev => prev || cached);
      setIsSvgLoading(false);
      return;
    }

    let isMounted = true;
    const loadingTimer = setTimeout(() => {
      if (isMounted) setIsSvgLoading(false);
    }, 6000);

    loadSharedEthnicTreeSvg()
      .then(svgResult => {
        if (isMounted && svgResult) {
          setCustomSvgAsset(svgResult);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsSvgLoading(false);
        }
      });

    return () => {
      isMounted = false;
      clearTimeout(loadingTimer);
    };
  }, []);

  const { rawSvgToDisplay, svgCssText } = useMemo(() => {
    if (!customSvgAsset?.svgMarkup) {
      return { rawSvgToDisplay: '', svgCssText: '' };
    }
    let svg = customSvgAsset.svgMarkup;
    if (!svg.includes('id="afriata-master-sovereign-svg"')) {
      svg = svg.replace(/<svg(?=[\s>])/i, '<svg id="afriata-master-sovereign-svg"');
    }
    if (!svg.includes('data-author=')) {
      svg = svg.replace(
        /<svg(?=[\s>])/i,
        `<svg data-author="ZéLuis F. Correia" data-curator="Afriata" data-license="CC BY 4.0 (LICENSE-ASSETS)" data-copyright="© 2024-2026 ZéLuis F. Correia (Afriata). Licensed under CC BY 4.0." data-doi="${ATLAS_DOI}"`
      );
    }
    return {
      rawSvgToDisplay: svg,
      svgCssText: customSvgAsset.cssText,
    };
  }, [customSvgAsset]);

  const svgHtml = useMemo(() => ({ __html: rawSvgToDisplay }), [rawSvgToDisplay]);
  const isCssReady = useAdoptedCssStyleSheet(svgCssText);
  const isSvgReady = Boolean(rawSvgToDisplay) && isCssReady;

  useEffect(() => {
    const host = svgCanvasHostRef.current;
    if (!host) return;

    const clearClasses = ['afriata-geo-active', 'afriata-tree-active', 'afriata-entity-active'];
    clearClasses.forEach((cls) => {
      host.querySelectorAll(`.${cls}`).forEach((el) => el.classList.remove(cls));
    });

    if (!silhouetteGlowEnabled || !activeGeoCountryId) {
      return;
    }

    const escapeCssValue = (val: string) =>
      typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
        ? CSS.escape(val)
        : val.replace(/[^a-zA-Z0-9_-]/g, '\\$&');

    const safeGeoCountryId = escapeCssValue(activeGeoCountryId);
    const geoEl = host.querySelector(`[id="${safeGeoCountryId}"]`);
    if (geoEl) {
      geoEl.classList.add('afriata-geo-active');
    }

    if (activeCountrySlug) {
      const safeCountrySlug = escapeCssValue(activeCountrySlug);
      try {
        host
          .querySelectorAll(
            `[id="TREE"] [id*="${safeCountrySlug}" i],` +
              `[id="LABELS"] [id*="${safeCountrySlug}" i],` +
              `[id*="branch--country--${safeCountrySlug}" i],` +
              `[id*="branches--country--${safeCountrySlug}" i],` +
              `[id*="label--country--${safeCountrySlug}" i]`
          )
          .forEach((el) => el.classList.add('afriata-tree-active'));
      } catch {
        // Ignore case-insensitive selector engine edge cases
      }
    }

    if (selectedEntityId) {
      const safeSelectedId = escapeCssValue(selectedEntityId);
      const selectedEl = host.querySelector(`[id="${safeSelectedId}"]`);
      if (selectedEl) {
        selectedEl.classList.add('afriata-entity-active');
      }
    }
  }, [rawSvgToDisplay, silhouetteGlowEnabled, activeGeoCountryId, activeCountrySlug, selectedEntityId]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const { readUploadedTextFile } = await import('../../utils/fileUpload');
      const content = await readUploadedTextFile(file);
      if (!content) return;
      if (/<svg(?=[\s>])/i.test(content)) {
        const match = content.match(/<svg[\s\S]*?<\/svg>/i);
        const extracted = extractCspSafeSvg(match ? match[0] : content);
        if (/<svg(?=[\s>])/i.test(extracted.svgMarkup)) {
          setCustomSvgAsset(extracted);
        }
      }
    } catch (err) {
      console.warn('Custom SVG upload failed:', err instanceof Error ? err.message : 'File upload error');
    }
  };

  return {
    svgCanvasHostRef,
    rawSvgToDisplay,
    svgHtml,
    isSvgLoading,
    isSvgReady,
    handleFileUpload,
  };
}

export default useAfriataSvgAssets;
