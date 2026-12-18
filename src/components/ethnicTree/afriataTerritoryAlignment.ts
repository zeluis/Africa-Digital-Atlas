import {
  findConduitForCountry,
  getGeoCountryId,
  normalizeCountrySlug,
} from './afriataExplorerMaps';

export interface DisplacedGeoElement {
  element: SVGGraphicsElement;
  originalTransform: string;
}

export function resetDisplacedTerritories(displacedElements: DisplacedGeoElement[]): DisplacedGeoElement[] {
  if (displacedElements.length > 0) {
    displacedElements.forEach(({ element, originalTransform }) => {
      if (originalTransform) {
        element.setAttribute('transform', originalTransform);
      } else {
        element.removeAttribute('transform');
      }
      element.removeAttribute('data-displaced-territory');
    });
  }
  return [];
}

interface AlignCountryGeometryParams {
  containerEl: HTMLDivElement | null;
  countryName: string;
  isEnabled: boolean;
  displacedElements: DisplacedGeoElement[];
}

export function alignCountryGeometryToLabel({
  containerEl,
  countryName,
  isEnabled,
  displacedElements,
}: AlignCountryGeometryParams): DisplacedGeoElement[] {
  if (!containerEl || !isEnabled || !countryName) {
    return displacedElements;
  }

  const nextDisplaced = resetDisplacedTerritories(displacedElements);

  const cleanSlug = normalizeCountrySlug(countryName);
  const conduit = findConduitForCountry(countryName);

  if (!conduit) {
    return nextDisplaced;
  }

  // Direct curated lookup of the country polygon group in #geo--Africa--un-geoscheme
  const targetGeoId = getGeoCountryId(countryName) || getGeoCountryId(conduit.name);

  let targetEl: SVGGraphicsElement | null = null;
  if (targetGeoId) {
    targetEl = containerEl.querySelector<SVGGraphicsElement>(`#${targetGeoId}`);
  }
  if (!targetEl) {
    const slugVariants = [
      cleanSlug,
      cleanSlug === 'cabo-verde' ? 'cape-verde' : '',
      cleanSlug === 'cape-verde' ? 'cabo-verde' : '',
      cleanSlug === 'cote-d-ivoire' ? 'ivory-coast' : '',
      cleanSlug === 'ivory-coast' ? 'cote-d-ivoire' : '',
      cleanSlug === 'dr-congo' ? 'democratic-republic-of-the-congo' : '',
      cleanSlug === 'republic-of-the-congo' ? 'congo' : '',
    ].filter(Boolean);

    for (const v of slugVariants) {
      targetEl =
        containerEl.querySelector<SVGGraphicsElement>(`#geo--Africa--un-geoscheme g[id*="${v}" i]`) ||
        containerEl.querySelector<SVGGraphicsElement>(`g[id*="geo--country--${v}" i]`);
      if (targetEl) break;
    }
  }

  if (!targetEl || typeof targetEl.getBBox !== 'function') {
    return nextDisplaced;
  }

  try {
    const bbox = targetEl.getBBox();
    if (bbox && bbox.width > 5 && bbox.height > 5) {
      const geoCenterX = bbox.x + bbox.width / 2;
      const geoCenterY = bbox.y + bbox.height / 2;

      const deltaX = Math.round(conduit.labelX - geoCenterX);
      const deltaY = Math.round(conduit.labelY - geoCenterY);

      nextDisplaced.push({
        element: targetEl,
        originalTransform: targetEl.getAttribute('transform') || '',
      });

      targetEl.setAttribute('transform', `translate(${deltaX} ${deltaY})`);
      targetEl.setAttribute('data-displaced-territory', 'true');
    }
  } catch {
    // ignore getBBox calculation errors
  }

  return nextDisplaced;
}
