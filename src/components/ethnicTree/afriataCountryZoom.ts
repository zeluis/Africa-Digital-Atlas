import { findConduitForCountry, getGeoCountryId } from './afriataExplorerMaps';

export interface CountryRegionBoundsResult {
  conduit: ReturnType<typeof findConduitForCountry>;
  bounds: { minX: number; minY: number; maxX: number; maxY: number } | null;
}

interface ComputeCountryRegionBoundsParams {
  containerEl: HTMLDivElement;
  canonicalCountry: string;
  cleanSlug: string;
  entityFallbackCoords?: { x: number; y: number };
}

export function computeCountryRegionBounds({
  containerEl,
  canonicalCountry,
  cleanSlug,
  entityFallbackCoords,
}: ComputeCountryRegionBoundsParams): CountryRegionBoundsResult {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let foundPoints = 0;

  // Gather all conduit geometric coordinates from AFRIATA_COUNTRY_CONDUITS
  const conduit = findConduitForCountry(canonicalCountry);

  if (conduit) {
    // Include country label
    minX = Math.min(minX, conduit.labelX - 100);
    maxX = Math.max(maxX, conduit.labelX + 100);
    minY = Math.min(minY, conduit.labelY - 50);
    maxY = Math.max(maxY, conduit.labelY + 50);

    // Include trunk start and end
    minX = Math.min(minX, conduit.trunkEndX - 40, conduit.trunkStartX - 40);
    maxX = Math.max(maxX, conduit.trunkEndX + 40, conduit.trunkStartX + 40);
    minY = Math.min(minY, conduit.trunkEndY - 40, conduit.trunkStartY - 40);
    maxY = Math.max(maxY, conduit.trunkEndY + 40, conduit.trunkStartY + 40);

    // Include all ethnic group coordinates
    if (conduit.ethnicGroups && conduit.ethnicGroups.length > 0) {
      conduit.ethnicGroups.forEach((eg) => {
        minX = Math.min(minX, eg.nodeX - 70);
        maxX = Math.max(maxX, eg.nodeX + 70);
        minY = Math.min(minY, eg.nodeY - 40);
        maxY = Math.max(maxY, eg.nodeY + 40);
      });
    }
    foundPoints += 1;
  }

  // Include entity fallback coordinates if valid in root SVG coordinates
  if (entityFallbackCoords && entityFallbackCoords.x > 100 && entityFallbackCoords.y > 100) {
    minX = Math.min(minX, entityFallbackCoords.x - 70);
    maxX = Math.max(maxX, entityFallbackCoords.x + 70);
    minY = Math.min(minY, entityFallbackCoords.y - 40);
    maxY = Math.max(maxY, entityFallbackCoords.y + 40);
    foundPoints += 1;
  }

  // Include the country's actual geographic silhouette from #geo--Africa--un-geoscheme
  const geoId = getGeoCountryId(canonicalCountry);
  if (geoId) {
    const geoEl = containerEl.querySelector<SVGGraphicsElement>(`#${geoId}`);
    if (geoEl && typeof geoEl.getBBox === 'function') {
      try {
        const b = geoEl.getBBox();
        if (b && b.width > 2 && b.height > 2 && b.width < 3800 && b.height < 3800) {
          let dx = 0;
          let dy = 0;
          const transformAttr = geoEl.getAttribute('transform');
          if (transformAttr) {
            const transMatch = transformAttr.match(/translate\(\s*([-\d.]+)[,\s]+([-\d.]+)\s*\)/i);
            if (transMatch) {
              dx = parseFloat(transMatch[1]) || 0;
              dy = parseFloat(transMatch[2]) || 0;
            }
          }
          const gX = b.x + dx;
          const gY = b.y + dy;
          minX = Math.min(minX, gX);
          minY = Math.min(minY, gY);
          maxX = Math.max(maxX, gX + b.width);
          maxY = Math.max(maxY, gY + b.height);
          foundPoints += 1;
        }
      } catch {
        // ignore getBBox error
      }
    }
  }

  // Query branch and node elements in the SVG DOM belonging to this country
  const slugVariants = [
    cleanSlug,
    cleanSlug === 'cabo-verde' ? 'cape-verde' : '',
    cleanSlug === 'cape-verde' ? 'cabo-verde' : '',
    cleanSlug === 'cote-d-ivoire' ? 'ivory-coast' : '',
    cleanSlug === 'ivory-coast' ? 'cote-d-ivoire' : '',
    cleanSlug === 'dr-congo' ? 'drc' : '',
    cleanSlug === 'republic-of-the-congo' ? 'rc' : '',
    cleanSlug === 'equatorial-guinea' ? 'guine-eq' : '',
    cleanSlug === 'guinea-bissau' ? 'guine-bissau' : '',
    cleanSlug === 'guinea' ? 'guinea-conacry' : '',
    cleanSlug === 'south-sudan' ? 'nubia--south-sudan' : '',
  ].filter(Boolean);

  const branchSelectors = slugVariants
    .flatMap((v) => [
      `[id*="branch--ethnic--"][id*="${v}"]`,
      `[id*="branch--country--${v}"]`,
      `[id*="--country--${v}"]`,
      `[id="branches--country--${v}"]`,
      `[id="nodes--ethnic--country--${v}"]`,
    ])
    .join(',');

  try {
    const elements = containerEl.querySelectorAll(branchSelectors);
    elements.forEach((node) => {
      const svgEl = node as SVGGraphicsElement;
      if (typeof svgEl.getBBox === 'function') {
        const b = svgEl.getBBox();
        if (b && b.x > 100 && b.y > 100 && b.width > 2 && b.height > 2 && b.width < 3500 && b.height < 3500) {
          minX = Math.min(minX, b.x);
          minY = Math.min(minY, b.y);
          maxX = Math.max(maxX, b.x + b.width);
          maxY = Math.max(maxY, b.y + b.height);
          foundPoints += 1;
        }
      }
    });
  } catch {
    // querySelector error fallback
  }

  const hasValidBounds =
    foundPoints > 0 &&
    isFinite(minX) &&
    isFinite(minY) &&
    isFinite(maxX) &&
    isFinite(maxY) &&
    maxX - minX > 20;

  return {
    conduit,
    bounds: hasValidBounds ? { minX, minY, maxX, maxY } : null,
  };
}
