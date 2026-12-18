import { AFRIATA_COUNTRY_CONDUITS } from '../../data/afriataMasterTreeData';
import { findWikipediaEntry } from '../../data/wikipediaEthnicAtlas';
import { getCanonicalCountryForEthnic } from '../../data/ethnicToCountryMap';
import { RAW_SVG_ENTITY_MAP, SelectedEntityData } from './afriataExplorerMaps';

export function resolveEntityFromSvgElementData(
  id: string,
  element: SVGElement | undefined,
  svgContainer: HTMLElement | null
): SelectedEntityData | null {
  // 0. Geo Country Silhouette match: e.g. geo--country--Nigeria--ng or geo--country--Cameroon--cm
  if (id.startsWith('geo--country--')) {
    const parts = id.replace('geo--country--', '').split('--');
    const countryRaw = parts[0]?.replace(/-/g, ' ');
    const conduit = AFRIATA_COUNTRY_CONDUITS.find(c =>
      c.name.toLowerCase() === countryRaw?.toLowerCase() ||
      c.id.toLowerCase() === countryRaw?.toLowerCase()
    );
    const name = conduit?.name || countryRaw || 'African Sovereign Territory';
    return {
      id,
      name,
      type: 'country',
      country: name,
      region: conduit?.region || 'UN GeoScheme African Nation',
      tastVolumeShare: conduit?.tastVolumeShare,
      color: conduit?.color,
      description: `Sovereign UN GeoScheme country silhouette for ${name}.`,
      coords: conduit ? { x: conduit.labelX, y: conduit.labelY, r: 18 } : undefined
    };
  }

  // 1. Direct match in raw SVG map
  if (RAW_SVG_ENTITY_MAP[id]) {
    const match = RAW_SVG_ENTITY_MAP[id];
    const wiki = findWikipediaEntry(match.name || id);
    return {
      id,
      name: match.name || id,
      type: match.type || 'central',
      region: match.region,
      count: match.count,
      tastVolumeShare: match.tastVolumeShare,
      linguisticFamily: wiki?.languages,
      description: match.description || wiki?.extract,
      coords: match.coords
    };
  }

  // 2. Pure Country match: e.g. branch--country--niger or node--country--mali or label--country--cameroon
  if (!id.includes('--ethnic--') && !id.startsWith('ethnic--')) {
    const countryMatch = id.match(/(?:branch|node|label)--country--([a-z0-9-]+)/);
    if (countryMatch) {
      const countryRawSlug = countryMatch[1];
      const countrySlug = countryRawSlug.replace(/-\d+$/, ''); // strip trailing numeric suffix like -2
      const conduit = AFRIATA_COUNTRY_CONDUITS.find(c =>
        c.id.toLowerCase() === countrySlug ||
        c.id.toLowerCase() === countryRawSlug ||
        c.name.toLowerCase().replace(/\s+/g, '-') === countrySlug ||
        (countrySlug === 'guinea-conacry' && c.id === 'guinea') ||
        (countrySlug === 'guinea-eq' && c.id === 'equatorial-guinea') ||
        (countrySlug === 'drc' && c.id === 'dr-congo') ||
        (countrySlug === 'rc' && c.id === 'republic-of-the-congo') ||
        (countrySlug === 'south-namibia' && c.id === 'namibia') ||
        (countrySlug === 'cape-verde' && c.name.toLowerCase().includes('verde'))
      );
      if (conduit) {
        return {
          id,
          name: conduit.name,
          type: 'country',
          country: conduit.name,
          region: conduit.region,
          tastVolumeShare: conduit.tastVolumeShare,
          color: conduit.color,
          description: `Sovereign conduit for ${conduit.name} carrying documented ethnic lineages and embarkation flows.`,
          coords: { x: conduit.labelX, y: conduit.labelY, r: 16 }
        };
      }
    }
  }

  // 3. Ethnic match: handles branch--ethnic--tuareg--country--niger, node--ethnic--dogon--country--mali,
  // branch--country--cameroon--ethnic--mafa, label--ethnic--mafa, assoc--ethnic--baga--country--cabo-verde, or ethnic--dogon
  const ethnicMatch = id.match(/(?:^|--)ethnic--([a-z0-9-]+?)(?=--|$)/);
  if (ethnicMatch) {
    const ethnicSlug = ethnicMatch[1];
    const countryInIdMatch = id.match(/(?:^|--)country--([a-z0-9-]+?)(?=--ethnic--|--|$)/);
    let countrySlug = countryInIdMatch?.[1]?.replace(/-\d+$/, '');

    const textContent = element?.textContent?.trim();
    const rawName = textContent || ethnicSlug.charAt(0).toUpperCase() + ethnicSlug.slice(1).replace(/-/g, ' ');
    const cleanName = rawName.replace(/([a-z])([A-Z])/g, '$1 $2').trim();
    const baseEthnicName = cleanName
      .replace(/\s+[NCESW]$/i, '')
      .replace(/[-_][ncesw]$/i, '')
      .replace(/\s+\d+$/, '')
      .replace(/[-_]\d+$/, '')
      .trim();

    const authorCountry = getCanonicalCountryForEthnic(ethnicSlug) ||
                          getCanonicalCountryForEthnic(cleanName) ||
                          getCanonicalCountryForEthnic(baseEthnicName);

    if (authorCountry && !countrySlug) {
      countrySlug = authorCountry.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }

    if (!countrySlug && svgContainer) {
      const branchEl = svgContainer.querySelector<SVGGraphicsElement>(`[id*="branch--ethnic--${ethnicSlug}--country--"]`) ||
                       svgContainer.querySelector<SVGGraphicsElement>(`[id*="--ethnic--${ethnicSlug}--country--"]`);
      if (branchEl) {
        const m = branchEl.id.match(/--country--([a-z0-9-]+)/i);
        if (m) countrySlug = m[1].replace(/-\d+$/, '');
      } else {
        const baseSlug = ethnicSlug.replace(/-(?:[ncesw]|\d+)$/i, '');
        const baseBranchEl = svgContainer.querySelector<SVGGraphicsElement>(`[id*="branch--ethnic--${baseSlug}--country--"]`);
        if (baseBranchEl) {
          const m = baseBranchEl.id.match(/--country--([a-z0-9-]+)/i);
          if (m) countrySlug = m[1].replace(/-\d+$/, '');
        }
      }
    }

    let conduit = (authorCountry || countrySlug) ? AFRIATA_COUNTRY_CONDUITS.find(c =>
      (authorCountry && c.name.toLowerCase() === authorCountry.toLowerCase()) ||
      (countrySlug && (
        c.id.toLowerCase() === countrySlug ||
        c.name.toLowerCase().replace(/\s+/g, '-') === countrySlug ||
        (countrySlug === 'cabo-verde' && (c.id === 'cape-verde' || c.name.toLowerCase().includes('verde'))) ||
        (countrySlug === 'guinea-conacry' && c.id === 'guinea') ||
        (countrySlug === 'guinea-eq' && c.id === 'equatorial-guinea') ||
        (countrySlug === 'drc' && c.id === 'dr-congo') ||
        (countrySlug === 'rc' && c.id === 'republic-of-the-congo')
      ))
    ) : undefined;

    const wiki = findWikipediaEntry(cleanName) || findWikipediaEntry(baseEthnicName);

    if (!conduit) {
      conduit = AFRIATA_COUNTRY_CONDUITS.find(c =>
        c.ethnicGroups.some(eg =>
          eg.name.toLowerCase() === cleanName.toLowerCase() ||
          eg.name.toLowerCase() === baseEthnicName.toLowerCase() ||
          baseEthnicName.toLowerCase().includes(eg.name.toLowerCase()) ||
          eg.name.toLowerCase().includes(baseEthnicName.toLowerCase()) ||
          eg.name.toLowerCase().includes(ethnicSlug)
        )
      );
    }

    let resolvedCountry = authorCountry || conduit?.name || (countrySlug === 'cabo-verde' ? 'Cabo Verde' : undefined);
    if (!resolvedCountry && wiki?.homeland) {
      const homelandCountry = wiki.homeland.split('(')[0].split(',')[0].trim();
      const matchingConduit = AFRIATA_COUNTRY_CONDUITS.find(c =>
        c.name.toLowerCase() === homelandCountry.toLowerCase()
      );
      resolvedCountry = matchingConduit?.name || homelandCountry;
    }

    let coords: { x: number; y: number; r: number } | undefined;
    if (conduit) {
      const matchedEg = conduit.ethnicGroups.find(eg =>
        eg.name.toLowerCase() === cleanName.toLowerCase() ||
        eg.name.toLowerCase() === baseEthnicName.toLowerCase() ||
        baseEthnicName.toLowerCase().includes(eg.name.toLowerCase())
      );
      if (matchedEg) {
        coords = { x: matchedEg.nodeX, y: matchedEg.nodeY, r: 14 };
      }
    }

    if (!coords && element && svgContainer) {
      const svgRoot = svgContainer.querySelector('svg');
      if (svgRoot && typeof (element as SVGGraphicsElement).getScreenCTM === 'function' && typeof (element as SVGGraphicsElement).getBBox === 'function') {
        try {
          const ctm = (element as SVGGraphicsElement).getScreenCTM();
          const rootCtm = svgRoot.getScreenCTM();
          if (ctm && rootCtm) {
            const bbox = (element as SVGGraphicsElement).getBBox();
            const p = svgRoot.createSVGPoint();
            p.x = bbox.x + bbox.width / 2;
            p.y = bbox.y + bbox.height / 2;
            const rootPoint = p.matrixTransform(rootCtm.inverse().multiply(ctm));
            if (rootPoint.x > 100 && rootPoint.y > 100 && rootPoint.x < 4250 && rootPoint.y < 4250) {
              coords = { x: rootPoint.x, y: rootPoint.y, r: 14 };
            }
          }
        } catch {
          // ignore
        }
      }
    }

    if (!coords && conduit) {
      coords = { x: conduit.labelX, y: conduit.labelY, r: 14 };
    }

    return {
      id,
      name: cleanName,
      type: 'ethnic',
      country: resolvedCountry || conduit?.name || 'Nigeria',
      region: conduit ? conduit.region : (countrySlug === 'cabo-verde' ? 'Western Africa' : wiki?.homeland || 'Western Africa'),
      tastVolumeShare: conduit ? conduit.tastVolumeShare : (countrySlug === 'cabo-verde' ? 8.5 : undefined),
      linguisticFamily: wiki?.languages || 'Niger-Congo / Atlantic Substrate',
      description: wiki?.extract || `Documented historical ethnic lineage for ${cleanName} preserved in African sovereign genealogical records.`,
      coords
    };
  }

  // 4. Cabo Verde transatlantic crucible ellipse & country node
  if (id === 'node--geo--country--cabo-verde' || id === 'geo--country--Cabo-Verde' || id === 'label--country--cabo-verde' || id === 'CABO-VERDE' || id.includes('cabo-verde')) {
    const conduit = AFRIATA_COUNTRY_CONDUITS.find(c => c.id === 'cape-verde' || c.name.toLowerCase().includes('verde'));
    return {
      id: 'node--geo--country--cabo-verde',
      name: conduit?.name || 'Cabo Verde',
      type: 'country',
      country: 'Cabo Verde',
      region: 'Western Africa',
      tastVolumeShare: conduit?.tastVolumeShare || 8.5,
      color: conduit?.color || '#E67E48',
      description: 'First transatlantic maritime creole crucible linking Senegambian and Upper Guinea lineages with the transatlantic diaspora.',
      coords: { x: 1188.4369, y: 2708.2075, r: 125 }
    };
  }

  // 5. Fallback if element has text content or data attributes
  if (element) {
    const textContent = element.textContent?.trim();
    if (textContent && textContent.length > 1 && textContent.length < 50 && !textContent.startsWith('100%') && !textContent.startsWith('TAST')) {
      const authorCountry = getCanonicalCountryForEthnic(textContent);

      const countryMatch = AFRIATA_COUNTRY_CONDUITS.find(c =>
        c.name.toLowerCase() === textContent.toLowerCase() ||
        c.id.toLowerCase() === textContent.toLowerCase().replace(/\s+/g, '-') ||
        (authorCountry && c.name.toLowerCase() === authorCountry.toLowerCase())
      );
      if (countryMatch && countryMatch.name.toLowerCase() === textContent.toLowerCase()) {
        return {
          id: id || `country--${countryMatch.id}`,
          name: countryMatch.name,
          type: 'country',
          country: countryMatch.name,
          region: countryMatch.region,
          tastVolumeShare: countryMatch.tastVolumeShare,
          color: countryMatch.color,
          description: `Sovereign conduit for ${countryMatch.name} carrying documented ethnic lineages and embarkation flows.`,
          coords: { x: countryMatch.labelX, y: countryMatch.labelY, r: 16 }
        };
      }

      const wiki = findWikipediaEntry(textContent);
      const conduit = countryMatch || AFRIATA_COUNTRY_CONDUITS.find(c =>
        (authorCountry && c.name.toLowerCase() === authorCountry.toLowerCase()) ||
        c.ethnicGroups.some(eg => eg.name.toLowerCase() === textContent.toLowerCase())
      );
      let resolvedCountry = authorCountry || conduit?.name;
      if (!resolvedCountry && wiki?.homeland) {
        const homelandCountry = wiki.homeland.split('(')[0].split(',')[0].trim();
        const matchingConduit = AFRIATA_COUNTRY_CONDUITS.find(c =>
          c.name.toLowerCase() === homelandCountry.toLowerCase()
        );
        resolvedCountry = matchingConduit?.name || homelandCountry;
      }

      let coords: { x: number; y: number; r: number } | undefined;
      if (conduit) {
        const matchedEg = conduit.ethnicGroups.find(eg => eg.name.toLowerCase() === textContent.toLowerCase());
        if (matchedEg) {
          coords = { x: matchedEg.nodeX, y: matchedEg.nodeY, r: 14 };
        } else {
          coords = { x: conduit.labelX, y: conduit.labelY, r: 14 };
        }
      }

      if (!coords && svgContainer) {
        const svgRoot = svgContainer.querySelector('svg');
        if (svgRoot && typeof (element as SVGGraphicsElement).getScreenCTM === 'function' && typeof (element as SVGGraphicsElement).getBBox === 'function') {
          try {
            const ctm = (element as SVGGraphicsElement).getScreenCTM();
            const rootCtm = svgRoot.getScreenCTM();
            if (ctm && rootCtm) {
              const bbox = (element as SVGGraphicsElement).getBBox();
              const p = svgRoot.createSVGPoint();
              p.x = bbox.x + bbox.width / 2;
              p.y = bbox.y + bbox.height / 2;
              const rootPoint = p.matrixTransform(rootCtm.inverse().multiply(ctm));
              if (rootPoint.x > 100 && rootPoint.y > 100 && rootPoint.x < 4250 && rootPoint.y < 4250) {
                coords = { x: rootPoint.x, y: rootPoint.y, r: 14 };
              }
            }
          } catch {
            // ignore
          }
        }
      }

      return {
        id: id || `ethnic--${textContent.toLowerCase().replace(/\s+/g, '-')}`,
        name: textContent,
        type: 'ethnic',
        country: resolvedCountry || 'Nigeria',
        region: conduit?.region || wiki?.homeland || 'Western Africa',
        linguisticFamily: wiki?.languages || 'Niger-Congo',
        description: wiki?.extract || `Historical ethnic lineage identified in sovereign vector cartography.`,
        coords
      };
    }
  }

  return null;
}
