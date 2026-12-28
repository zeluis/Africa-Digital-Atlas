import { useEffect, useLayoutEffect, useState } from 'react';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Mounts sanitized CSS rules using W3C Constructable Stylesheets
 * (`CSSStyleSheet` + `document.adoptedStyleSheets`), avoiding `<style>`
 * DOM tags so strict CSP (`style-src 'self'`, `style-src-elem 'self'`) holds.
 *
 * Uses layout effect so adopted rules are active synchronously before the
 * browser paints freshly inserted SVG markup (preventing unstyled `#000`
 * default-fill flashes). Returns `true` when `cssText` is empty or adopted.
 */
export function useAdoptedCssStyleSheet(cssText: string | null | undefined): boolean {
  const normalized = cssText?.trim() || '';
  const [adoptedCss, setAdoptedCss] = useState<string>('');

  useIsomorphicLayoutEffect(() => {
    if (!normalized || typeof document === 'undefined') {
      setAdoptedCss('');
      return;
    }

    const doc = document as Document & { adoptedStyleSheets?: CSSStyleSheet[] };
    if (typeof CSSStyleSheet === 'undefined' || !Array.isArray(doc.adoptedStyleSheets)) {
      setAdoptedCss(normalized);
      return;
    }

    const sheet = new CSSStyleSheet();
    if (typeof sheet.replaceSync !== 'function') {
      setAdoptedCss(normalized);
      return;
    }

    try {
      sheet.replaceSync(normalized);
    } catch {
      setAdoptedCss(normalized);
      return;
    }

    doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
    setAdoptedCss(normalized);
    return () => {
      doc.adoptedStyleSheets = (doc.adoptedStyleSheets || []).filter((entry) => entry !== sheet);
    };
  }, [normalized]);

  return !normalized || adoptedCss === normalized;
}
