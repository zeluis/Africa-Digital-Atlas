import { useEffect } from 'react';

/**
 * Mounts sanitized CSS rules using W3C Constructable Stylesheets
 * (`CSSStyleSheet` + `document.adoptedStyleSheets`), avoiding `<style>`
 * DOM tags so strict CSP (`style-src 'self'`, `style-src-elem 'self'`) holds.
 */
export function useAdoptedCssStyleSheet(cssText: string | null | undefined): void {
  useEffect(() => {
    if (!cssText || !cssText.trim() || typeof document === 'undefined') {
      return;
    }

    const doc = document as Document & { adoptedStyleSheets?: CSSStyleSheet[] };
    if (typeof CSSStyleSheet === 'undefined' || !Array.isArray(doc.adoptedStyleSheets)) {
      return;
    }

    const sheet = new CSSStyleSheet();
    if (typeof sheet.replaceSync !== 'function') {
      return;
    }

    try {
      sheet.replaceSync(cssText);
    } catch {
      return;
    }

    doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
    return () => {
      doc.adoptedStyleSheets = (doc.adoptedStyleSheets || []).filter((entry) => entry !== sheet);
    };
  }, [cssText]);
}
