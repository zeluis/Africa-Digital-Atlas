import { AFRIATA_COUNTRY_CONDUITS } from '../../data/afriataMasterTreeData';
import { findConduitForCountry, type SelectedEntityData } from './afriataExplorerMaps';
import { findWikipediaEntry } from '../../data/wikipediaEthnicAtlas';

export interface ResolveSvgClickParams {
  target: SVGElement;
  containerEl: HTMLDivElement;
  clientX: number;
  clientY: number;
  containerRect: { left: number; top: number; width: number; height: number } | null;
  pos: { x: number; y: number };
  scale: number;
  containerGroupIds: Set<string>;
  resolveEntityFromSvgElement: (id: string, element?: SVGElement) => SelectedEntityData | null;
}

export function resolveSvgClickEntity({
  target,
  containerEl,
  clientX,
  clientY,
  containerRect,
  pos,
  scale,
  containerGroupIds,
  resolveEntityFromSvgElement,
}: ResolveSvgClickParams): SelectedEntityData | null {
  const clickedText = target.closest('text') as SVGElement | null;
  const nearestIdEl = target.closest('[id]') as SVGElement | null;
  let identified: SVGElement | null = nearestIdEl;

  if (clickedText) {
    const nearestId = nearestIdEl?.id || '';
    const isNearestContainer =
      !nearestIdEl ||
      containerGroupIds.has(nearestId) ||
      nearestId.startsWith('assoc--ethnic--country--') ||
      nearestId.startsWith('branches--') ||
      nearestId.startsWith('nodes--') ||
      nearestId.startsWith('label--region--');
    if (clickedText.id || isNearestContainer) {
      identified = clickedText;
    }
  }

  let entity: SelectedEntityData | null = null;
  if (identified) {
    entity = resolveEntityFromSvgElement(identified.id || '', identified);
  }

  // Generous proximity fallback when clicking near thin SVG glyphs
  if (!entity) {
    if (!containerRect) return null;
    const svgX = (clientX - containerRect.left - pos.x) / scale;
    const svgY = (clientY - containerRect.top - pos.y) / scale;

    let closestConduit: (typeof AFRIATA_COUNTRY_CONDUITS)[0] | null = null;
    let minConduitDist = 140;
    for (const c of AFRIATA_COUNTRY_CONDUITS) {
      const d = Math.min(
        Math.hypot(svgX - c.labelX, svgY - c.labelY),
        Math.hypot(svgX - c.trunkEndX, svgY - c.trunkEndY)
      );
      if (d < minConduitDist) {
        minConduitDist = d;
        closestConduit = c;
      }
    }

    let closestEthnicGroup: {
      name: string;
      conduit: (typeof AFRIATA_COUNTRY_CONDUITS)[0];
      x: number;
      y: number;
    } | null = null;
    let minEthnicDist = 80;
    for (const c of AFRIATA_COUNTRY_CONDUITS) {
      for (const eg of c.ethnicGroups) {
        const d = Math.hypot(svgX - eg.nodeX, svgY - eg.nodeY);
        if (d < minEthnicDist) {
          minEthnicDist = d;
          closestEthnicGroup = { name: eg.name, conduit: c, x: eg.nodeX, y: eg.nodeY };
        }
      }
    }

    if (closestEthnicGroup) {
      const wiki = findWikipediaEntry(closestEthnicGroup.name);
      entity = {
        id: `node--ethnic--${closestEthnicGroup.name.toLowerCase().replace(/\s+/g, '-')}`,
        name: closestEthnicGroup.name,
        type: 'ethnic',
        country: closestEthnicGroup.conduit.name,
        region: closestEthnicGroup.conduit.region,
        tastVolumeShare: closestEthnicGroup.conduit.tastVolumeShare,
        linguisticFamily: wiki?.languages,
        description: wiki?.extract || `Documented historical ethnic lineage for ${closestEthnicGroup.name}.`,
        coords: { x: closestEthnicGroup.x, y: closestEthnicGroup.y, r: 14 },
      };
    } else if (closestConduit) {
      entity = {
        id: `country--${closestConduit.id}`,
        name: closestConduit.name,
        type: 'country',
        country: closestConduit.name,
        region: closestConduit.region,
        tastVolumeShare: closestConduit.tastVolumeShare,
        color: closestConduit.color,
        description: `Sovereign conduit for ${closestConduit.name} carrying documented ethnic lineages.`,
        coords: { x: closestConduit.labelX, y: closestConduit.labelY, r: 18 },
      };
    }
  }

  if (!entity) return null;

  if (!entity.coords && identified) {
    const svgRoot = containerEl.querySelector('svg');
    if (
      svgRoot &&
      typeof (identified as SVGGraphicsElement).getScreenCTM === 'function' &&
      typeof (identified as SVGGraphicsElement).getBBox === 'function'
    ) {
      try {
        const ctm = (identified as SVGGraphicsElement).getScreenCTM();
        const rootCtm = svgRoot.getScreenCTM();
        if (ctm && rootCtm) {
          const bbox = (identified as SVGGraphicsElement).getBBox();
          const p = svgRoot.createSVGPoint();
          p.x = bbox.x + bbox.width / 2;
          p.y = bbox.y + bbox.height / 2;
          const rootPoint = p.matrixTransform(rootCtm.inverse().multiply(ctm));
          if (rootPoint.x > 100 && rootPoint.y > 100 && rootPoint.x < 4250 && rootPoint.y < 4250) {
            entity.coords = {
              x: rootPoint.x,
              y: rootPoint.y,
              r: Math.max(bbox.width, bbox.height) / 2 + 10,
            };
          }
        }
      } catch {
        // ignore if inside container
      }
    }
  }

  if (!entity.coords && entity.country) {
    const cond = findConduitForCountry(entity.country);
    if (cond) {
      entity.coords = { x: cond.labelX, y: cond.labelY, r: 16 };
    }
  }

  return entity;
}
